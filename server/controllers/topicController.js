const mongoose = require('mongoose');
const Topic = require('../models/topic');
const Article = require('../models/article');
const User = require('../models/user');

// GET request for list of all Topic.

exports.topic_list = async (req, res, next) => {
  try {
    const topics = await Topic.find();
    return res.status(200).json({
      topics,
      message: {
        msgBody: 'topics succesfully fetched',
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// GET request for one Topic.

exports.topic_detail = async (req, res, next) => {
  try {
    const topic = mongoose.isValidObjectId(req.params.id)
      ? await Topic.findById(req.params.id)
      : null;
    if (!topic) {
      return res.status(404).json({
        message: { msgBody: 'Topic not found', msgError: true },
      });
    }
    const articlesByTopic = await Article.find({
      topic: topic._id,
      status: 'Published',
    })
      .sort({ publishedDate: -1 })
      .populate('author', User.PUBLIC_FIELDS);

    return res.status(200).json({
      topic: {
        topic: topic,
        articles: articlesByTopic,
      },
      message: {
        msgBody: 'topic succesfully fetched',
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

//POST request for creating Topic. Only for admins.
exports.topic_create = async (req, res, next) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({
        message: { msgBody: 'Authorization denied', msgError: true },
      });
    }

    const topic = new Topic({ name: req.body.name });
    await topic.validate();
    if (await Topic.exists({ name: topic.name })) {
      return res.status(400).json({
        message: { msgBody: 'Topic already exist', msgError: true },
      });
    }
    await topic.save();
    return res.status(201).json({
      topic,
      message: {
        msgBody: 'topic succesfully created',
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};
