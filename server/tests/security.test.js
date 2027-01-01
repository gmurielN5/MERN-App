process.env.JWT_SECRET = "test-secret"

const mongoose = require("mongoose")
const request = require("supertest")
const { MongoMemoryServer } = require("mongodb-memory-server")

const app = require("../server")
const User = require("../models/user")
const Article = require("../models/article")
const Topic = require("../models/topic")

const UNKNOWN_ID = "507f1f77bcf86cd799439011"

let mongo
let alice
let bob
let published
let draft

const createAccount = async (username) => {
  const email = `${username}@example.com`
  const password = "password1"
  await request(app)
    .post("/signup")
    .send({ email, username, password, passwordConfirmation: password })
    .expect(201)
  const res = await request(app)
    .post("/login")
    .send({ email, password })
    .expect(200)
  return { id: res.body.user._id, auth: `Bearer ${res.body.token}` }
}

const createArticle = async (user, fields) => {
  const res = await request(app)
    .post(`/dashboard/${user.id}`)
    .set("Authorization", user.auth)
    .send(fields)
    .expect(201)
  return res.body.article
}

const titles = (articles) => articles.map((a) => a.title)

beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri(), {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false,
  })
}, 60000)

afterAll(async () => {
  await mongoose.disconnect()
  if (mongo) await mongo.stop()
})

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Article.deleteMany({}),
    Topic.deleteMany({}),
  ])
  alice = await createAccount("alice")
  bob = await createAccount("bob")
  published = await createArticle(alice, {
    title: "Public post",
    status: "Published",
  })
  draft = await createArticle(alice, { title: "Secret draft", status: "Draft" })
})

describe("private user data", () => {
  test("the public feed exposes no password, email or admin flag", async () => {
    const res = await request(app).get("/public").redirects(1).expect(200)

    expect(res.body.articles).toHaveLength(1)
    expect(res.body.articles[0].author.username).toBe("alice")
    expect(res.body.users).toHaveLength(2)
    for (const user of [res.body.articles[0].author, ...res.body.users]) {
      expect(user).not.toHaveProperty("password")
      expect(user).not.toHaveProperty("email")
      expect(user).not.toHaveProperty("isAdmin")
    }
  })

  test("only the owner sees the email on a profile", async () => {
    const own = await request(app)
      .get(`/user/${alice.id}`)
      .set("Authorization", alice.auth)
    const other = await request(app)
      .get(`/user/${alice.id}`)
      .set("Authorization", bob.auth)

    expect(own.body.email).toBe("alice@example.com")
    expect(own.body).not.toHaveProperty("password")
    expect(other.body.username).toBe("alice")
    expect(other.body).not.toHaveProperty("email")
  })
})

describe("article ownership", () => {
  const changes = { title: "Changed", status: "Published" }

  test("another user cannot update an article", async () => {
    await request(app)
      .put(`/dashboard/${published._id}`)
      .set("Authorization", bob.auth)
      .send(changes)
      .expect(403)
    expect((await Article.findById(published._id)).title).toBe("Public post")
  })

  test("another user cannot delete an article", async () => {
    await request(app)
      .delete(`/dashboard/${published._id}`)
      .set("Authorization", bob.auth)
      .expect(403)
    expect(await Article.findById(published._id)).not.toBeNull()
  })

  test("the author can update and delete their article", async () => {
    const res = await request(app)
      .put(`/dashboard/${published._id}`)
      .set("Authorization", alice.auth)
      .send(changes)
      .expect(201)
    expect(res.body.article.title).toBe("Changed")

    await request(app)
      .delete(`/dashboard/${published._id}`)
      .set("Authorization", alice.auth)
      .expect(200)
    expect(await Article.findById(published._id)).toBeNull()
    const author = await User.findById(alice.id)
    expect(author.articles.map(String)).toEqual([draft._id])
  })
})

describe("impersonation", () => {
  test("a user cannot publish under someone else's name", async () => {
    await request(app)
      .post(`/dashboard/${alice.id}`)
      .set("Authorization", bob.auth)
      .send({ title: "Forged", status: "Published" })
      .expect(403)
    expect(await Article.findOne({ title: "Forged" })).toBeNull()
  })

  test("author and likes cannot be set from the request body", async () => {
    const article = await createArticle(bob, {
      title: "Mine",
      author: alice.id,
      likes: [alice.id],
    })
    expect(article.author).toBe(bob.id)
    expect(article.likes).toEqual([])
  })

  test("likes always count for the logged-in user, once", async () => {
    const send = (action) =>
      request(app)
        .put(`/dashboard/article/${action}`)
        .set("Authorization", bob.auth)
        .send({ articleId: published._id, userId: alice.id })
        .expect(201)

    await send("like")
    const liked = await send("like")
    expect(liked.body.article.likes).toEqual([bob.id])
    expect(liked.body.article.author).not.toHaveProperty("email")

    const unliked = await send("unlike")
    expect(unliked.body.article.likes).toEqual([])
  })

  test("follows always apply to the logged-in user", async () => {
    const carol = await createAccount("carol")

    await request(app)
      .put("/user/user/follow")
      .set("Authorization", bob.auth)
      .send({ userId: alice.id, followId: carol.id })
      .expect(201)
    expect((await User.findById(alice.id)).following).toHaveLength(0)
    expect((await User.findById(bob.id)).following.map(String)).toEqual([
      carol.id,
    ])
    expect((await User.findById(carol.id)).followers.map(String)).toEqual([
      bob.id,
    ])

    await request(app)
      .put("/user/user/unfollow")
      .set("Authorization", bob.auth)
      .send({ userId: alice.id, unfollowId: carol.id })
      .expect(201)
    expect((await User.findById(bob.id)).following).toHaveLength(0)
    expect((await User.findById(carol.id)).followers).toHaveLength(0)
  })
})

describe("unknown user", () => {
  // Before the fix, the handler kept running after the 404 and crashed Node.
  test("returns one 404 and never reaches the route handler", async () => {
    const { userByID } = require("../controllers/userController")
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() }
    const next = jest.fn()

    await userByID({}, res, next, UNKNOWN_ID)

    expect(res.status).toHaveBeenCalledWith(404)
    expect(next).not.toHaveBeenCalled()
  })

  test("the server keeps responding afterwards", async () => {
    await request(app).get(`/user/${UNKNOWN_ID}`).expect(404)
    await request(app).get(`/user/${alice.id}`).expect(201)
  })
})

describe("draft privacy", () => {
  test("only the author can read a draft", async () => {
    const url = `/dashboard/${draft._id}`
    await request(app).get(url).expect(404)
    await request(app).get(url).set("Authorization", bob.auth).expect(404)
    const res = await request(app)
      .get(url)
      .set("Authorization", alice.auth)
      .expect(201)
    expect(res.body.article.title).toBe("Secret draft")
  })

  test("published articles stay readable with a missing or invalid token", async () => {
    const url = `/dashboard/${published._id}`
    const res = await request(app).get(url).expect(201)
    expect(titles(res.body.user.articles)).toEqual(["Public post"])
    // The client sends "Bearer null" when logged out
    await request(app).get(url).set("Authorization", "Bearer null").expect(201)
  })

  test("profiles show drafts only to their owner", async () => {
    const url = `/user/${alice.id}`
    const anonymous = await request(app).get(url)
    const own = await request(app).get(url).set("Authorization", alice.auth)

    expect(titles(anonymous.body.articles)).toEqual(["Public post"])
    expect(titles(own.body.articles)).toEqual(["Public post", "Secret draft"])
  })

  test("following someone does not reveal their drafts", async () => {
    const follow = await request(app)
      .put("/user/user/follow")
      .set("Authorization", bob.auth)
      .send({ followId: alice.id })
      .expect(201)
    expect(titles(follow.body.user.articles)).toEqual(["Public post"])

    const feed = await request(app)
      .get(`/dashboard/following/${bob.id}`)
      .set("Authorization", bob.auth)
      .expect(200)
    expect(titles(feed.body.articles)).toEqual(["Public post"])
  })

  test("liking a draft does not reveal it", async () => {
    await request(app)
      .put("/dashboard/article/like")
      .set("Authorization", bob.auth)
      .send({ articleId: draft._id })
      .expect(404)
  })

  test("topic pages list only published articles", async () => {
    const topic = await Topic.create({ name: "News" })
    await Article.updateMany({}, { $set: { topic: [topic._id] } })
    const res = await request(app).get(`/dashboard/topic/${topic._id}`)
    expect(titles(res.body.topic.articles)).toEqual(["Public post"])
  })
})
