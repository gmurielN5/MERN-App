const crypto = require('crypto');
const Article = require('../models/article');
const Topic = require('../models/topic');
const User = require('../models/user');
const content = require('./content');

const DAY = 24 * 60 * 60 * 1000;

/**
 * Add the sample writers and articles. Running it again resets them;
 * accounts and articles created by other people are never touched.
 */
const seed = async ({ password } = {}) => {
  const emails = content.writers.map((w) => `${w.username}@example.com`);
  const previous = await User.find({ email: { $in: emails } }).distinct('_id');
  await Article.deleteMany({ author: { $in: previous } });
  await User.deleteMany({ _id: { $in: previous } });
  await User.updateMany(
    {},
    { $pull: { following: { $in: previous }, followers: { $in: previous } } },
  );
  await Article.updateMany({}, { $pull: { likes: { $in: previous } } });

  const topics = {};
  for (const name of content.topics) {
    topics[name] =
      (await Topic.findOne({ name })) || (await Topic.create({ name }));
  }

  const writers = {};
  for (const { username, about, avatar } of content.writers) {
    writers[username] = new User({
      username,
      about,
      avatar,
      email: `${username}@example.com`,
      // Random unless one is given, so nobody can log in as a sample writer
      password: password || `a1${crypto.randomBytes(24).toString('hex')}`,
    });
  }
  for (const { username, follows } of content.writers) {
    for (const followed of follows) {
      writers[username].following.push(writers[followed]._id);
      writers[followed].followers.push(writers[username]._id);
    }
  }

  const articles = content.articles.map(
    ({ author, topic, likedBy, ...fields }, index) => {
      const article = new Article({
        ...fields,
        status: 'Published',
        author: writers[author]._id,
        topic: [topics[topic]._id],
        likes: likedBy.map((username) => writers[username]._id),
        publishedDate: new Date(Date.now() - (index * 3 + 1) * DAY),
      });
      writers[author].articles.push(article._id);
      return article;
    },
  );

  for (const writer of Object.values(writers)) await writer.save();
  await Article.insertMany(articles);
  return { writers: content.writers.length, articles: articles.length };
};

module.exports = seed;
