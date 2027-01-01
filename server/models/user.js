const mongoose = require('mongoose');
const { Schema } = mongoose;
const bcrypt = require('bcrypt');

const userSchema = new Schema({
  email: {
    type: String,
    lowercase: true,
    required: true,
    unique: true,
    // Signup checks the address more closely
    match: /^\S+@\S+\.\S+$/,
  },
  password: {
    type: String,
    required: true,
    match: /(?=.*[a-zA-Z])(?=.*[0-9]+).*/,
    minlength: 8,
  },
  username: {
    type: String,
    required: true,
    unique: true,
  },
  about: {
    type: String,
    maxlength: [160, 'The bio can have up to 160 characters'],
  },
  avatar: {
    type: String,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  articles: [{ type: Schema.Types.ObjectId, ref: 'Article' }],
  following: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  topics: [{ type: Schema.Types.ObjectId, ref: 'Topic' }],
});

userSchema.methods.toJSON = function () {
  var obj = this.toObject();
  delete obj.password;
  return obj;
};

userSchema.pre('save', async function () {
  const user = this;
  // Hashing a hash would lock the user out
  if (!user.isModified('password')) return;

  const hash = await bcrypt.hash(user.password, 10);
  user.password = hash;
});

userSchema.methods.isValidPassword = async function (passwordAttempt) {
  const user = this;
  const compare = await bcrypt.compare(passwordAttempt, user.password);
  return compare;
};

// Fields that are safe to show to other users (no email, password or isAdmin)
userSchema.statics.PUBLIC_FIELDS =
  'username avatar about articles following followers topics';

module.exports = mongoose.model('User', userSchema);
