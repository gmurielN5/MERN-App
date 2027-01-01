const Article = require("../models/article")
const User = require("../models/user")
const Topic = require("../models/topic")
const { bodyFields } = require("../utils/articleBody")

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

exports.articleByID = async (req, res, next, id) => {
  try {
    const article = await Article.findById(id)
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
  const newArticle = new Article({
    title,
    subtitle,
    status,
    topic,
    ...bodyFields(body),
  })
  let imgPath = null
  if (req.file) {
    imgPath = req.file.path
  }
  newArticle.img = imgPath
  newArticle.author = req.user._id

  try {
    await User.findByIdAndUpdate(req.user._id, {
      $push: { articles: newArticle },
    })
    const article = await newArticle.save()
    return res.status(201).json({
      article,
      message: { msgBody: "article succesfully created", msgError: false },
    })
  } catch (error) {
    return next(error)
  }
}

exports.listNewsFeed = async (req, res, next) => {
  try {
    // retrieve most popular and addField
    const articles = await Article.find({ status: "Published" })
      .sort({ publishedDate: -1 })
      .limit(6)
      .populate("author", User.PUBLIC_FIELDS)
      .exec()
    //aggregate thought User to get only user who published and sort most liked limit to 8
    const users = await User.find().select(User.PUBLIC_FIELDS)

    //aggregate thought Topic to get only topics with most articles
    const topics = await Topic.find()

    return res.status(200).json({
      articles,
      topics,
      users,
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
    const articles = await Article.find({
      author: { $in: req.profile.following },
      status: "Published",
    })
      .sort({ publishedDate: -1 })
      .populate("author", User.PUBLIC_FIELDS)
      .exec()

    return res.status(200).json({
      articles,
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
    // Fields that were not sent are undefined, and keep their current value
    const updatedArticle = {
      title: req.body.title,
      subtitle: req.body.subtitle,
      status: req.body.status || undefined,
      img: req.file?.path,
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
    )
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

    const updatedUser = await User.findByIdAndUpdate(
      user,
      { $pull: { articles: id } },
      { returnDocument: "after" }
    )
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
  try {
    let article = await Article.findOneAndUpdate(
      visibleTo(req.user, req.body.articleId),
      { $addToSet: { likes: req.user._id } },
      { returnDocument: "after" }
    )
      .populate("author", User.PUBLIC_FIELDS)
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
  try {
    let article = await Article.findOneAndUpdate(
      visibleTo(req.user, req.body.articleId),
      { $pull: { likes: req.user._id } },
      { returnDocument: "after" }
    )
      .populate("author", User.PUBLIC_FIELDS)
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
