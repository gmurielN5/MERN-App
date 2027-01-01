const passport = require('passport');

// Sets req.user when a valid token is sent, but lets anonymous requests through.
const optionalJwtAuth = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) return next(err);
    if (user) req.user = user;
    return next();
  })(req, res, next);
};

module.exports = optionalJwtAuth;
