import { Writable } from "stream"
import { v2 as cloudinary } from "cloudinary"
import request from "supertest"

import {
  app,
  createAccount,
  startDatabase,
  stopDatabase,
} from "./helpers.js"
import User from "../models/user.js"
import Article from "../models/article.js"

const IMAGE_URL = "https://res.cloudinary.com/demo/image.png"
let alice
let uploaded

beforeAll(startDatabase, 60000)
afterAll(stopDatabase)

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Article.deleteMany({})])
  alice = await createAccount("alice")

  // Fake Cloudinary: record the bytes instead of sending them
  uploaded = []
  vi
    .spyOn(cloudinary.uploader, "upload_stream")
    .mockImplementation((options, done) => {
      return new Writable({
        write(chunk, encoding, next) {
          uploaded.push(chunk)
          next()
        },
        final(next) {
          next()
          done(null, { secure_url: IMAGE_URL, public_id: "id", bytes: 5 })
        },
      })
    })
})

afterEach(() => vi.restoreAllMocks())

test("an article image is sent to Cloudinary and its URL is saved", async () => {
  const res = await request(app)
    .post(`/dashboard/${alice.id}`)
    .set("Authorization", alice.auth)
    .field("title", "With image")
    .attach("img", Buffer.from("image"), "photo.jpg")
    .expect(201)

  expect(res.body.article.title).toBe("With image")
  expect(res.body.article.img).toBe(IMAGE_URL)
  expect(Buffer.concat(uploaded).toString()).toBe("image")
})

test("a failed upload returns an error and saves nothing", async () => {
  cloudinary.uploader.upload_stream.mockImplementation((options, done) => {
    return new Writable({
      write: (chunk, encoding, next) => next(),
      final(next) {
        next()
        done(new Error("Upload failed"))
      },
    })
  })
  await request(app)
    .post(`/dashboard/${alice.id}`)
    .set("Authorization", alice.auth)
    .field("title", "With image")
    .attach("img", Buffer.from("image"), "photo.jpg")
    .expect(500)
  expect(await Article.countDocuments()).toBe(0)
})

test("an image placed inside an article is uploaded for logged-in users only", async () => {
  const upload = () =>
    request(app)
      .post("/dashboard/article/image")
      .attach("image", Buffer.from("image"), "photo.jpg")
  await upload().expect(401)
  expect(uploaded).toHaveLength(0)

  const res = await upload().set("Authorization", alice.auth).expect(201)
  expect(res.body).toEqual({ url: IMAGE_URL })

  await request(app)
    .post("/dashboard/article/image")
    .set("Authorization", alice.auth)
    .expect(400)
})

test("updating an article without a new image keeps the old one", async () => {
  const article = await Article.create({
    title: "Before",
    img: IMAGE_URL,
    author: alice.id,
  })
  const res = await request(app)
    .put(`/dashboard/${article.id}`)
    .set("Authorization", alice.auth)
    .field("title", "After")
    .field("status", "Published")
    .expect(201)
  expect(res.body.article.title).toBe("After")
  expect(res.body.article.img).toBe(IMAGE_URL)
})

test("a user can update their profile and still log in", async () => {
  const res = await request(app)
    .put(`/user/${alice.id}`)
    .set("Authorization", alice.auth)
    .field("username", "alicia")
    .field("about", "Hello")
    .attach("avatar", Buffer.from("image"), "me.png")
    .expect(200)
  expect(res.body.user).toMatchObject({
    username: "alicia",
    about: "Hello",
    avatar: IMAGE_URL,
  })
  expect(res.body.user).not.toHaveProperty("password")

  await request(app)
    .post("/login")
    .send({ email: "alice@example.com", password: "password1" })
    .expect(200)
  await request(app)
    .post("/login")
    .send({ email: "alice@example.com", password: "wrong-password1" })
    .expect(401)
})

test("deleting an account removes the user and their articles", async () => {
  await Article.create({ title: "Mine", author: alice.id })
  const bob = await createAccount("bob")

  await request(app)
    .delete(`/user/${alice.id}`)
    .set("Authorization", bob.auth)
    .expect(400)
  await request(app)
    .delete(`/user/${alice.id}`)
    .set("Authorization", alice.auth)
    .expect(200)

  expect(await User.findById(alice.id)).toBeNull()
  expect(await Article.countDocuments()).toBe(0)
})
