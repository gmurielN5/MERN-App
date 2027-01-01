const mongoose = require('mongoose');
const { Schema } = mongoose;

const articleSchema = new Schema({
  title: String,
  subtitle: String,
  body: String,
  // Plain text version of an HTML body. Missing when the body is plain text.
  bodyText: String,
  img: {
    type: String,
  },
  publishedDate: { type: Date, default: Date.now },
  status: {
    type: String,
    required: true,
    enum: ['Draft', 'Published'],
    default: 'Draft',
  },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  topic: [{ type: Schema.Types.ObjectId, ref: 'Topic' }],
});

// The lists of articles: everyone's, by writer and by topic
articleSchema.index({ status: 1, publishedDate: -1, _id: -1 });
articleSchema.index({ author: 1, status: 1, publishedDate: -1, _id: -1 });
articleSchema.index({ topic: 1, status: 1, publishedDate: -1 });

module.exports = mongoose.model('Article', articleSchema);
