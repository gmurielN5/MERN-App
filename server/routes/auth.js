const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user');
const {
  signupValidation,
  loginValidation,
  validate,
} = require('../Middleware/ValidationSchema');
const loginLimiter = require('../Middleware/LoginLimiter');

const AuthRouter = express.Router();

const duplicateAccount = (res, field) =>
  res.status(400).json({
    message: {
      msgBody: `An account with this ${field} already exists.`,
      msgError: true,
    },
  });

// add a logout route

AuthRouter.post(
  '/signup',
  signupValidation(),
  validate,
  async (req, res, next) => {
    try {
      const { email, username, password, passwordConfirmation } =
        req.body;
      if (password !== passwordConfirmation)
        return res.status(400).json({
          message: {
            msgBody: 'Passwords do not match',
            msgError: true,
          },
        });

      const existing = await UserModel.findOne({
        $or: [{ email }, { username }],
      });
      if (existing) {
        const sameEmail = existing.email === email.toLowerCase();
        return duplicateAccount(res, sameEmail ? 'email' : 'username');
      }

      await new UserModel({ email, password, username }).save();
      return res.status(201).json({
        message: {
          msgBody: 'account succesfully created',
          msgError: false,
        },
      });
    } catch (error) {
      // Two identical signups at the same time: the unique index rejects one
      if (error.code === 11000) {
        return duplicateAccount(
          res,
          error.keyPattern?.email ? 'email' : 'username'
        );
      }
      return next(error);
    }
  }
);

AuthRouter.post(
  '/login',
  loginValidation(),
  validate,
  loginLimiter,
  async (req, res, next) => {
    passport.authenticate('local', async (err, user, info) => {
      try {
        if (err) {
          res.status(500).json({
            message: {
              msgBody: 'Authentication failed',
              msgError: true,
            },
          });
        }
        if (!user) {
          res.status(401).json({
            message: {
              msgBody: 'Email or Password is wrong',
              msgError: true,
            },
          });
        }
        req.login(user, { session: false }, async (error) => {
          if (error) return next(error);
          if (req.isAuthenticated()) {
            const data = { _id: user._id, email: user.email };
            const token = jwt.sign(
              { user: data },
              process.env.JWT_SECRET,
              {
                expiresIn: 86400 * 30,
              }
            );
            return res.status(200).json({
              token,
              isAuthenticated: true,
              user: {
                email: req.body.email,
                username: user.username,
                _id: user._id,
                avatar: user.avatar,
              },
              message: {
                msgBody: 'Logged in Successfully',
                msgError: false,
              },
            });
          }
        });
      } catch (error) {
        return next(error);
      }
    })(req, res, next);
  }
);

AuthRouter.get('/user/profile', async (req, res, next) => {
  passport.authenticate(
    'jwt',
    { session: false },
    async (err, user, info) => {
      try {
        if (err) {
          res.status(500).json({
            message: {
              msgBody: 'Error has occured',
              msgError: true,
            },
          });
        }
        if (!user) {
          res.status(401).json({
            isAuthenticated: false,
            user: {},
            message: { msgBody: 'user not found', msgError: true },
          });
        } else {
          res.status(200).json({
            isAuthenticated: true,
            user: {
              email: user.email,
              _id: user._id,
              username: user.username,
              avatar: user.avatar,
            },
            message: {
              msgBody: 'user authenticated successfully',
              msgError: false,
            },
          });
        }
      } catch (error) {
        return next(error);
      }
    }
  )(req, res, next);
});

module.exports = AuthRouter;
