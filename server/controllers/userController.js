const User = require('../models/user');
const Article = require('../models/article');

const PUBLISHED_ARTICLES = {
  path: 'articles',
  match: { status: 'Published' },
};

//Profile User //
/**
 * Load user and append to req.
 */
exports.userByID = async (req, res, next, id) => {
  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        message: { msgBody: 'User not found', msgError: true },
      });
    }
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

    let avatarPath = null;
    if (req.file) {
      avatarPath = req.file.path;
    }

    const existingUser = await User.findOne({
      username: req.body.username,
    });
    if (existingUser && existingUser.id !== ReqUser.id) {
      return res.status(400).json({
        message: {
          msgBody: 'Username already exist',
          msgError: true,
        },
      });
    }

    if (req.body.username === '') {
      return res.status(400).json({
        message: { msgBody: 'Username is required', msgError: true },
      });
    }

    const updatedUser = {
      avatar: avatarPath,
      username: req.body.username,
      about: req.body.about,
    };
    Object.keys(updatedUser).forEach(
      (k) =>
        !updatedUser[k] &&
        updatedUser[k] !== undefined &&
        delete updatedUser[k]
    );
    const user = await User.findByIdAndUpdate(
      ReqUser.id,
      { $set: updatedUser },
      { returnDocument: 'after' }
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

    await Promise.all([
      Article.deleteMany({ author: req.user.id }),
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
 * Add Following to user profile.
 */
exports.addFollowing = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { following: req.body.followId },
    });

    next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Add Follower to user profile.
 */
exports.addFollower = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.body.followId,
      { $addToSet: { followers: req.user._id } },
      { returnDocument: 'after' }
    )
      .select(User.PUBLIC_FIELDS)
      .populate(PUBLISHED_ARTICLES)
      .exec();

    return res.status(201).json({
      userId: req.user.id,
      followId: req.body.followId,
      user,
      message: {
        msgBody: `${req.user.id} start following ${req.body.followId} `,
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Remove Following to user profile.
 */
exports.removeFollowing = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { following: req.body.unfollowId },
    });
    next();
  } catch (error) {
    return next(error);
  }
};
/**
 * Remove Follower to user profile.
 */
exports.removeFollower = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.body.unfollowId,
      { $pull: { followers: req.user._id } },
      { returnDocument: 'after' }
    )
      .select(User.PUBLIC_FIELDS)
      .populate(PUBLISHED_ARTICLES)
      .exec();

    return res.status(201).json({
      userId: req.user.id,
      unfollowId: req.body.unfollowId,
      user,
      message: {
        msgBody: `${req.user.id} unfollowed ${req.body.unfollowId} `,
        msgError: false,
      },
    });
  } catch (error) {
    return next(error);
  }
};

//add topic of interest
//remove topic of interest
