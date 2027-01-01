const mongoose = require('mongoose');
const User = require('../models/user');
const Article = require('../models/article');

const PUBLISHED_ARTICLES = {
  path: 'articles',
  match: { status: 'Published' },
};

const userNotFound = (res) =>
  res.status(404).json({
    message: { msgBody: 'User not found', msgError: true },
  });

const badRequest = (res, msgBody) =>
  res.status(400).json({ message: { msgBody, msgError: true } });

//Profile User //
/**
 * Load user and append to req.
 */
exports.userByID = async (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return userNotFound(res);

  try {
    const user = await User.findById(id);
    if (!user) return userNotFound(res);
    req.profile = user;
    next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Get user profile.
 */
exports.read = async (req, res, next) => {
  try {
    const isOwner =
      Boolean(req.user) && req.profile._id.equals(req.user._id);
    // Only the owner sees their email and drafts
    const user = isOwner
      ? await User.findById(req.profile._id).populate('articles')
      : await User.findById(req.profile._id)
          .select(User.PUBLIC_FIELDS)
          .populate(PUBLISHED_ARTICLES);
    return res.status(201).json(user);
  } catch (error) {
    return next(error);
  }
};

/**
 * Update user profile.
 */

exports.update = async (req, res, next) => {
  try {
    let ReqUser = req.profile;
    if (ReqUser.id !== req.user.id)
      return res.status(400).json({
        message: { msgBody: 'Authorization denied', msgError: true },
      });

    // Fields that were not sent are undefined, and keep their current value
    const { username, about } = req.body;
    const updatedUser = {
      avatar: req.file?.path,
      username: typeof username === 'string' ? username.trim() : username,
      // Forms send a line break as two characters, which would count twice
      about:
        typeof about === 'string' ? about.replace(/\r\n/g, '\n') : about,
    };

    if (username !== undefined) {
      if (typeof username !== 'string' || !updatedUser.username) {
        return badRequest(res, 'Username is required');
      }
      const existingUser = await User.exists({
        username: updatedUser.username,
        _id: { $ne: ReqUser._id },
      });
      if (existingUser) return badRequest(res, 'Username already exist');
    }

    const user = await User.findByIdAndUpdate(
      ReqUser.id,
      { $set: updatedUser },
      { returnDocument: 'after', runValidators: true }
    );

    res.status(200).json({
      user,
      message: {
        msgBody: 'user profile edited successfully',
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Delete user profile.
 */
exports.remove = async (req, res, next) => {
  try {
    let ReqUser = req.profile;
    if (ReqUser.id !== req.user.id)
      return res.status(400).json({
        message: { msgBody: 'Authorization denied', msgError: true },
      });

    const id = req.user._id;
    await Promise.all([
      Article.deleteMany({ author: id }),
      // Other people's follows and likes should not count a deleted account
      Article.updateMany({ likes: id }, { $pull: { likes: id } }),
      User.updateMany(
        { $or: [{ followers: id }, { following: id }] },
        { $pull: { followers: id, following: id } }
      ),
      User.findOneAndDelete({ _id: ReqUser.id }),
    ]);
    return res.status(200).json({
      user: '',
      message: {
        msgBody: 'user profile deleted successfully',
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Follow a user: updates both their followers and the user's following.
 */
exports.follow = async (req, res, next) => {
  const { followId } = req.body;
  if (!mongoose.isObjectIdOrHexString(followId)) return userNotFound(res);
  if (req.user._id.equals(followId)) {
    return badRequest(res, 'You cannot follow yourself');
  }

  try {
    const user = await User.findByIdAndUpdate(
      followId,
      { $addToSet: { followers: req.user._id } },
      { returnDocument: 'after' }
    )
      .select(User.PUBLIC_FIELDS)
      .populate(PUBLISHED_ARTICLES);
    if (!user) return userNotFound(res);

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { following: followId },
    });

    return res.status(201).json({
      userId: req.user.id,
      followId,
      user,
      message: {
        msgBody: `${req.user.id} start following ${followId} `,
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Unfollow a user. Also works when their account no longer exists.
 */
exports.unfollow = async (req, res, next) => {
  const { unfollowId } = req.body;
  if (!mongoose.isObjectIdOrHexString(unfollowId)) return userNotFound(res);

  try {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { following: unfollowId },
    });
    const user = await User.findByIdAndUpdate(
      unfollowId,
      { $pull: { followers: req.user._id } },
      { returnDocument: 'after' }
    )
      .select(User.PUBLIC_FIELDS)
      .populate(PUBLISHED_ARTICLES);

    return res.status(201).json({
      userId: req.user.id,
      unfollowId,
      user,
      message: {
        msgBody: `${req.user.id} unfollowed ${unfollowId} `,
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

//add topic of interest
//remove topic of interest
