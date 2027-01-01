const mongoose = require('mongoose');
const Article = require('../models/article');
const User = require('../models/user');

const PAGE_SIZE = 6;

// A cursor marks the last article of a page: its date and its id, for articles
// with the same date. Unlike a page number, it never repeats or skips an
// article when another one is published in the meantime.
const toCursor = ({ publishedDate, _id }) =>
  `${publishedDate.getTime()}-${_id}`;

const invalidCursor = () =>
  Object.assign(new Error('The page is not valid'), { status: 400 });

const after = (cursor) => {
  if (cursor === undefined) return {};
  const [, time, id] = /^(\d{1,15})-([0-9a-f]{24})$/.exec(cursor) ?? [];
  if (!id) throw invalidCursor();

  const publishedDate = new Date(Number(time));
  return {
    $or: [
      { publishedDate: { $lt: publishedDate } },
      { publishedDate, _id: { $lt: new mongoose.Types.ObjectId(id) } },
    ],
  };
};

// One page of published articles, newest first. nextCursor is null on the last.
const findPage = async (filter, cursor) => {
  const found = await Article.find({
    ...filter,
    status: 'Published',
    ...after(cursor),
  })
    .sort({ publishedDate: -1, _id: -1 })
    .limit(PAGE_SIZE + 1) // one more, to know whether there is a next page
    .populate('author', User.PUBLIC_FIELDS);

  const articles = found.slice(0, PAGE_SIZE);
  return {
    articles,
    nextCursor: found.length > PAGE_SIZE ? toCursor(articles.at(-1)) : null,
  };
};

module.exports = { findPage, PAGE_SIZE };
