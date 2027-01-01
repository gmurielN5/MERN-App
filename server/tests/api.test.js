import request from "supertest"

import {
  app,
  createAccount,
  startDatabase,
  stopDatabase,
} from "./helpers.js"
import User from "../models/user.js"
import Topic from "../models/topic.js"
import Article from "../models/article.js"

beforeAll(startDatabase, 60000)
afterAll(stopDatabase)

beforeEach(() =>
  Promise.all([
    User.deleteMany({}),
    Topic.deleteMany({}),
    Article.deleteMany({}),
  ])
)

describe("signup", () => {
  const signup = (fields) =>
    request(app)
      .post("/signup")
      .send({
        email: "alice@example.com",
        username: "alice",
        password: "password1",
        passwordConfirmation: "password1",
        ...fields,
      })

  test("explains that the email is already used, whatever its case", async () => {
    await signup().expect(201)
    for (const email of ["alice@example.com", "Alice@Example.com"]) {
      const res = await signup({ email, username: "someone" }).expect(400)
      expect(res.body.message.msgBody).toMatch("this email already exists")
    }
  })

  test("explains that the username is already used", async () => {
    await signup().expect(201)
    const res = await signup({ email: "other@example.com" }).expect(400)
    expect(res.body.message.msgBody).toMatch("this username already exists")
  })

  test("simultaneous signups create one account and never fail with a 500", async () => {
    const results = await Promise.all([signup(), signup(), signup()])
    expect(results.map((res) => res.status).sort()).toEqual([201, 400, 400])
    expect(await User.countDocuments()).toBe(1)
  })
})

describe("following feed", () => {
  test("includes each author's name and photo, but nothing private", async () => {
    const alice = await createAccount("alice")
    const bob = await createAccount("bob")
    await User.findByIdAndUpdate(alice.id, { avatar: "/alice.jpg" })
    await Article.create({
      title: "Hello",
      status: "Published",
      author: alice.id,
    })
    await request(app)
      .put("/user/user/follow")
      .set("Authorization", bob.auth)
      .send({ followId: alice.id })
      .expect(201)

    const res = await request(app)
      .get(`/dashboard/following/${bob.id}`)
      .set("Authorization", bob.auth)
      .expect(200)
    const { author } = res.body.articles[0]
    expect(author).toMatchObject({ username: "alice", avatar: "/alice.jpg" })
    expect(author).not.toHaveProperty("email")
    expect(author).not.toHaveProperty("password")
  })
})

describe("topics", () => {
  test("anyone can list topics", async () => {
    await Topic.create({ name: "News" })
    const res = await request(app).get("/dashboard/topic").expect(200)
    expect(res.body.topics.map((topic) => topic.name)).toEqual(["News"])
  })

  test("a topic lists its articles, newest first, with their authors", async () => {
    const alice = await createAccount("alice")
    const [news, other] = await Topic.create([{ name: "News" }, { name: "Other" }])
    const add = (title, day, topic) =>
      Article.create({
        title,
        topic: [topic._id],
        status: "Published",
        publishedDate: new Date(`2026-01-0${day}`),
        author: alice.id,
      })
    await add("Older", 1, news)
    await add("Newer", 2, news)
    await add("Elsewhere", 3, other)

    const res = await request(app)
      .get(`/dashboard/topic/${news._id}`)
      .expect(200)
    const { topic, articles } = res.body.topic
    expect(topic.name).toBe("News")
    expect(articles.map((article) => article.title)).toEqual(["Newer", "Older"])
    expect(articles[0].author.username).toBe("alice")
    expect(articles[0].author).not.toHaveProperty("email")
    expect(articles[0].author).not.toHaveProperty("password")
  })

  test("writers choose, change and remove the topics of an article", async () => {
    const alice = await createAccount("alice")
    const topics = await Topic.create(
      ["Art", "Film", "Food", "Music"].map((name) => ({ name }))
    )
    const [art, film, food, music] = topics.map((topic) => topic.id)
    const names = (res) => res.body.article.topic.map((topic) => topic.name)
    // Sent as a form, like the client does
    const send = (req, ids) =>
      ids.reduce(
        (form, id) => form.field("topic", id),
        req.set("Authorization", alice.auth).field("title", "Post")
      )

    const created = await send(
      request(app).post(`/dashboard/${alice.id}`),
      [art, film]
    ).expect(201)
    expect(names(created)).toEqual(["Art", "Film"])
    const url = `/dashboard/${created.body.article._id}`
    const update = (ids) => send(request(app).put(url), ids)

    expect(names(await update([food]).expect(201))).toEqual(["Food"])
    // Not sent: unchanged
    expect(names(await update([]).expect(201))).toEqual(["Food"])
    await update([art, film, food, music]).expect(400)
    await update(["a".repeat(24)]).expect(400)
    await update(["nonsense"]).expect(400)
    const read = await request(app).get(url).set("Authorization", alice.auth)
    expect(names(read)).toEqual(["Food"])
    expect(names(await update([""]).expect(201))).toEqual([])

    await send(request(app).post(`/dashboard/${alice.id}`), ["nonsense"]).expect(
      400
    )
    expect(await Article.countDocuments()).toBe(1)
    expect((await User.findById(alice.id)).articles).toHaveLength(1)
  })

  test("an unknown topic is not found", async () => {
    await request(app).get(`/dashboard/topic/${"a".repeat(24)}`).expect(404)
    await request(app).get("/dashboard/topic/nonsense").expect(404)
  })

  test("only admins can create a topic", async () => {
    const create = (name = "News") =>
      request(app).post("/dashboard/topic/create").send({ name })

    await create().expect(401)
    const alice = await createAccount("alice")
    await create().set("Authorization", alice.auth).expect(403)
    expect(await Topic.countDocuments()).toBe(0)

    await User.findByIdAndUpdate(alice.id, { isAdmin: true })
    await create().set("Authorization", alice.auth).expect(201)
    await create().set("Authorization", alice.auth).expect(400)
    for (const name of ["", "ab", { $ne: null }]) {
      await create(name).set("Authorization", alice.auth).expect(400)
    }
    expect(await Topic.countDocuments()).toBe(1)
  })
})

test("the feed has the newest articles and the most liked ones", async () => {
  const alice = await createAccount("alice")
  const bob = await createAccount("bob")
  const create = (title, day, fields) =>
    Article.create({
      title,
      author: alice.id,
      status: "Published",
      publishedDate: new Date(2026, 0, day),
      ...fields,
    })
  await create("Two likes", 1, { likes: [alice.id, bob.id] })
  await create("One like", 2, { likes: [bob.id] })
  await create("Older", 3)
  await create("Newer", 4)
  await create("Draft", 5, { status: "Draft", likes: [alice.id, bob.id] })

  const { body } = await request(app).get("/dashboard").expect(200)
  expect(body.articles.map(({ title }) => title)).toEqual([
    "Newer",
    "Older",
    "One like",
    "Two likes",
  ])
  expect(body.trending.map(({ title }) => title)).toEqual([
    "Two likes",
    "One like",
    "Newer",
  ])
  expect(body.trending[0].author.username).toBe("alice")
  expect(body.trending[0].author).not.toHaveProperty("email")
})

describe("search", () => {
  const search = (q) => request(app).get("/dashboard/search").query({ q })
  const titles = (res) => res.body.articles.map((article) => article.title)

  beforeEach(async () => {
    const alice = await createAccount("alice")
    const bob = await createAccount("bob")
    await Article.create([
      {
        title: "Learning React",
        subtitle: "Hooks first",
        body: "State and effects",
        status: "Published",
        author: alice.id,
      },
      { title: "C++ (basics)", status: "Published", author: bob.id },
      { title: "React secrets", status: "Draft", author: alice.id },
    ])
  })

  test.each([
    ["title", "react"],
    ["subtitle", "HOOKS"],
    ["text", "effects"],
    ["author", "alice"],
  ])("finds published articles by %s, but never drafts", async (_, q) => {
    const res = await search(q).expect(200)
    expect(titles(res)).toEqual(["Learning React"])
    expect(res.body.articles[0].author.username).toBe("alice")
    expect(res.body.articles[0].author).not.toHaveProperty("email")
    expect(res.body.articles[0].author).not.toHaveProperty("password")
  })

  test("treats special characters as plain text", async () => {
    expect(titles(await search("C++ (").expect(200))).toEqual(["C++ (basics)"])
    expect(titles(await search(".*").expect(200))).toEqual([])
  })

  test("rejects empty, too long or malformed searches", async () => {
    await search("  ").expect(400)
    await search("a".repeat(101)).expect(400)
    await request(app).get("/dashboard/search?q[$ne]=x").expect(400)
  })
})
