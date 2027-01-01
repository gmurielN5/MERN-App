const express = require('express');
const ContentRouter = express.Router();
const requireJwtAuth = require('../Middleware/RequireJWAuth');
const optionalJwtAuth = require('../Middleware/OptionalJwtAuth');
const parser = require('../Middleware/Cloudinary');

const articleCtrl = require('../controllers/articleController');
const topicCtrl = require('../controllers/topicController');
const userCtrl = require('../controllers/userController');

//TOPICS ROUTES
// Declared before "/:articleId", which would otherwise match "/topic"

//POST request for creating Topic.
ContentRouter.post('/topic/create', requireJwtAuth, topicCtrl.topic_create);
// GET request for one Topic.
ContentRouter.get('/topic/:id', topicCtrl.topic_detail);

// GET request for list of all Topic.
ContentRouter.get('/topic', topicCtrl.topic_list);

//ARTICLES ROUTES

// Search published articles. Declared before "/:articleId", like the topics
ContentRouter.get('/search', articleCtrl.search);

// More published articles, for the pages after the first
ContentRouter.get('/articles', articleCtrl.listArticles);

// Upload an image to place inside an article
ContentRouter.post(
  '/article/image',
  requireJwtAuth,
  parser.single('image'),
  articleCtrl.upload_image,
);

//Create
ContentRouter.route('/:userId').post(
  requireJwtAuth,
  parser.single('img'),
  articleCtrl.create,
);

//todo
// Pivate homepage : list NewsFeed for user
ContentRouter.route('/').get(articleCtrl.listNewsFeed);

ContentRouter.route('/following/:userId').get(
  requireJwtAuth,
  articleCtrl.listFollowing,
);

//Get/Update/Delete article by id
ContentRouter.route('/:articleId')
  .get(optionalJwtAuth, articleCtrl.read_article)
  .put(requireJwtAuth, parser.single('img'), articleCtrl.update_article)
  .delete(requireJwtAuth, articleCtrl.delete_article);

//Articles likes
ContentRouter.route('/article/like').put(requireJwtAuth, articleCtrl.like);

ContentRouter.route('/article/unlike').put(requireJwtAuth, articleCtrl.unlike);

ContentRouter.param('articleId', articleCtrl.articleByID);
ContentRouter.param('userId', userCtrl.userByID);

module.exports = ContentRouter;
