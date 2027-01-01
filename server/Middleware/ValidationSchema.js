const { body, validationResult } = require('express-validator');

const MISSING = 'Not all fields have been entered.';

const required = (field) =>
  body(field, MISSING).isString().bail().trim().notEmpty().bail();

// Not trimmed: a space can be part of a password
const requiredPassword = () =>
  body('password', MISSING).isString().bail().notEmpty().bail();

const signupValidation = () => [
  required('email').isEmail().withMessage('Enter a valid email address'),
  required('username'),
  requiredPassword()
    .isLength({ min: 8 })
    .withMessage('The password must be at least 8 characters long')
    .matches(/[a-zA-Z]/)
    .withMessage('The password must contain a letter')
    .matches(/\d/)
    .withMessage('The password must contain a number'),
];

// The password rules are for new passwords: here it is either right or wrong
const loginValidation = () => [required('email'), requiredPassword()];

const validate = (req, res, next) => {
  const [error] = validationResult(req).array();
  if (!error) return next();
  return res.status(422).json({
    message: { msgBody: error.msg, msgError: true },
  });
};

module.exports = {
  signupValidation,
  loginValidation,
  validate,
};
