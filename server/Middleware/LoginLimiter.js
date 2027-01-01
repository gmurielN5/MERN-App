const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

// Slows down password guessing: 10 failed logins per account and address every
// 15 minutes. Counting both means nobody can lock someone else out.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)} ${req.body.email.toLowerCase()}`,
  message: {
    message: {
      msgBody: 'Too many failed attempts. Try again in 15 minutes.',
      msgError: true,
    },
  },
});

module.exports = loginLimiter;
