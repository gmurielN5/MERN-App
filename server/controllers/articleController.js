const mongoose = require("mongoose")
const Article = require("../models/article")
const User = require("../models/user")
const Topic = require("../models/topic")
const { bodyFields } = require("../utils/articleBody")
const { findPage } = require("../utils/articlePage")

const MAX_TOPICS = 3
const MAX_SUGGESTED_WRITERS = 5

const isAuthor = (article, user) =>
  Boolean(user) && article.author.equals(user._id)

// Articles a user may interact with: published ones and their own drafts
const visibleTo = (user, articleId) => ({
  _id: articleId,
  $or: [{ status: "Published" }, { author: user._id }],
})

const forbidden = (res) =>
  res
    .status(403)
    .json({ message: { msgBody: "Authorization denied", msgError: true } })

const notFound = (res) =>
  res
    .status(404)
    .json({ message: { msgBody: "Article not found", msgError: true } })

// Checks the topics sent with an article: one id, several, or "" for none.
// Returns undefined when they were not sent, and null when they are not valid.
const readTopics = async (input) => {
  if (input === undefined) return undefined
  const ids = [...new Set([input].flat().filter(Boolean))]
  if (ids.length > MAX_TOPICS || !ids.every(mongoose.isObjectIdOrHexString)) {
    return null
  }
  const found = await Topic.countDocuments({ _id: { $in: ids } })
  return found === ids.length ? ids : null
}

const invalidTopics = (res) =>
  res.status(400).json({
    message: {
      msgBody: `Choose up to ${MAX_TOPICS} topics from the list`,
      msgError: true,
    },
  })

exports.articleByID = async (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return notFound(res)

  try {
    const article = await Article.findById(id).populate("topic")
    if (!article) return notFound(res)

    req.article = article
    next()
  } catch (error) {
    return next(error)
  }
}

exports.create = async (req, res, next) => {
  if (!req.profile._id.equals(req.user._id)) return forbidden(res)

  const { title, subtitle, body, status, topic } = req.body

  try {
    const topics = await readTopics(topic)
    if (topics === null) return invalidTopics(res)

    const newArticle = new Article({
      title,
      subtitle,
      status,
      topic: topics,
      ...bodyFields(body),
      img: req.file ? req.file.path : null,
      author: req.user._id,
    })
    await User.findByIdAndUpdate(req.user._id, {
      $push: { articles: newArticle },
    })
    const article = await newArticle.save()
    await article.populate("topic")
    return res.status(201).json({
      article,
      message: { msgBody: "article succesfully created", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

// The published articles with the most likes, newest first when equal
const findTrending = async () => {
  const articles = await Article.aggregate([
    { $match: { status: "Published" } },
    { $addFields: { likeCount: { $size: { $ifNull: ["$likes", []] } } } },
    { $sort: { likeCount: -1, publishedDate: -1 } },
    { $limit: 3 },
    { $unset: "likeCount" },
  ])
  return User.populate(articles, {
    path: "author",
    select: User.PUBLIC_FIELDS,
  })
}

// A few people to follow: writers with a published article, most followed first
const findSuggestedWriters = async () => {
  const writers = await Article.distinct("author", { status: "Published" })
  const fields = User.PUBLIC_FIELDS.split(" ").map((field) => [field, 1])
  return User.aggregate([
    { $match: { _id: { $in: writers } } },
    { $addFields: { count: { $size: { $ifNull: ["$followers", []] } } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: MAX_SUGGESTED_WRITERS },
    { $project: Object.fromEntries(fields) },
  ])
}

exports.listNewsFeed = async (req, res, next) => {
  try {
    const [page, trending, users, topics] = await Promise.all([
      findPage({}),
      findTrending(),
      findSuggestedWriters(),
      //aggregate thought Topic to get only topics with most articles
      Topic.find(),
    ])

    return res.status(200).json({
      ...page,
      trending,
      topics,
      users,
      message: { msgBody: "articles succesfully fetched", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

// The next pages of the news feed
exports.listArticles = async (req, res, next) => {
  try {
    return res.status(200).json({
      ...(await findPage({}, req.query.cursor)),
      message: { msgBody: "articles succesfully fetched", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

// Search published articles by title, subtitle, text or author name
exports.search = async (req, res, next) => {
  try {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : ""
    if (!query || query.length > 100) {
      return res.status(400).json({
        message: {
          msgBody: "Enter between 1 and 100 characters to search",
          msgError: true,
        },
      })
    }

    // Escape special characters, so the text is matched literally
    const text = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    const authors = await User.find({ username: text }).distinct("_id")
    const articles = await Article.find({
      status: "Published",
      $or: [
        { title: text },
        { subtitle: text },
        { bodyText: text },
        { bodyText: { $exists: false }, body: text },
        { author: { $in: authors } },
      ],
    })
      .sort({ publishedDate: -1 })
      .limit(20)
      .populate("author", User.PUBLIC_FIELDS)
      .exec()

    return res.status(200).json({
      articles,
      message: { msgBody: "articles succesfully fetched", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

exports.listFollowing = async (req, res, next) => {
  try {
    const page = await findPage(
      { author: { $in: req.profile.following } },
      req.query.cursor
    )

    return res.status(200).json({
      ...page,
      message: {
        msgBody: "articles by user you follow succesfully fetched",
        msgError: false,
      },
    })
  } catch (error) {
    return next(error)
  }
}

exports.listByUser = async (req, res, next) => {
  try {
    const articles = await Article.find({ author: req.profile._id })
      .sort({
        publishedDate: -1,
      })
      .exec()

    return res.status(201).json({
      articles,
      message: { msgBody: "articles succesfully fetched", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

exports.read_article = async (req, res, next) => {
  const article = req.article
  try {
    const ownArticle = isAuthor(article, req.user)
    // 404 rather than 403, so the existence of a draft is not revealed
    if (article.status !== "Published" && !ownArticle) return notFound(res)

    const user = await User.findById(article.author)
      .select(User.PUBLIC_FIELDS)
      .populate({
        path: "articles",
        match: ownArticle ? {} : { status: "Published" },
      })
      .exec()

    return res.status(201).json({
      user,
      article,
      message: { msgBody: "article succesfully fetched", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

exports.update_article = async (req, res, next) => {
  if (!isAuthor(req.article, req.user)) return forbidden(res)

  const id = req.article._id
  try {
    const topics = await readTopics(req.body.topic)
    if (topics === null) return invalidTopics(res)

    // Fields that were not sent are undefined, and keep their current value
    const updatedArticle = {
      title: req.body.title,
      subtitle: req.body.subtitle,
      status: req.body.status || undefined,
      img: req.file?.path,
      topic: topics,
      ...bodyFields(req.body.body),
    }
    // The date readers see is when the article went live, not when the draft
    // was started
    if (
      req.article.status === "Draft" &&
      updatedArticle.status === "Published"
    ) {
      updatedArticle.publishedDate = new Date()
    }

    const article = await Article.findByIdAndUpdate(
      id,
      { $set: updatedArticle },
      { returnDocument: "after" }
    ).populate("topic")
    return res.status(201).json({
      article,
      message: { msgBody: "article succesfully updated", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

// Stores an image placed inside an article and returns its address
exports.upload_image = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: { msgBody: "Choose an image to upload", msgError: true },
    })
  }
  return res.status(201).json({ url: req.file.path })
}

exports.delete_article = async (req, res, next) => {
  const user = req.user.id
  const id = req.article.id

  try {
    if (!isAuthor(req.article, req.user)) return forbidden(res)

    await User.findByIdAndUpdate(user, { $pull: { articles: id } })
    const deletedArticle = await Article.findByIdAndDelete(id)

    return res.status(200).json({
      article: deletedArticle,
      message: {
        msgBody: "article deleted successfully",
        msgError: false,
      },
    })
  } catch (error) {
    return next(error)
  }
}

exports.like = async (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.body.articleId)) return notFound(res)

  try {
    let article = await Article.findOneAndUpdate(
      visibleTo(req.user, req.body.articleId),
      { $addToSet: { likes: req.user._id } },
      { returnDocument: "after" }
    )
      .populate("author", User.PUBLIC_FIELDS)
      .populate("topic")
      .exec()
    if (!article) return notFound(res)

    return res.status(201).json({
      userId: req.user.id,
      article,
      message: { msgBody: "article liked", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

exports.unlike = async (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.body.articleId)) return notFound(res)

  try {
    let article = await Article.findOneAndUpdate(
      visibleTo(req.user, req.body.articleId),
      { $pull: { likes: req.user._id } },
      { returnDocument: "after" }
    )
      .populate("author", User.PUBLIC_FIELDS)
      .populate("topic")
      .exec()
    if (!article) return notFound(res)

    return res.status(201).json({
      userId: req.user.id,
      article,
      message: { msgBody: "article unliked", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}
