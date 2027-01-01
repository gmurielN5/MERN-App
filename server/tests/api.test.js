const request = require("supertest")

const {
  app,
  createAccount,
  startDatabase,
  stopDatabase,
} = require("./helpers")
const User = require("../models/user")
const Topic = require("../models/topic")

beforeAll(startDatabase, 60000)
afterAll(stopDatabase)

beforeEach(() => Promise.all([User.deleteMany({}), Topic.deleteMany({})]))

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

describe("topics", () => {
  test("anyone can list topics", async () => {
    await Topic.create({ name: "News" })
    const res = await request(app).get("/dashboard/topic").expect(200)
    expect(res.body.topics.map((topic) => topic.name)).toEqual(["News"])
  })

  test("only logged-in users can create a topic", async () => {
    const create = () =>
      request(app).post("/dashboard/topic/create").send({ name: "News" })

    await create().expect(401)
    expect(await Topic.countDocuments()).toBe(0)

    const alice = await createAccount("alice")
    await create().set("Authorization", alice.auth).expect(201)
    expect(await Topic.countDocuments()).toBe(1)
  })
})
