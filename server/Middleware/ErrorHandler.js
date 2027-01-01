const multer = require('multer');

const UPLOAD_ERRORS = {
  LIMIT_FILE_SIZE: 'The image must be smaller than 10 MB',
};

// Finds the status and the message to send. Anything unexpected is a 500, and
// its details stay on the server.
const describe = (err) => {
  if (err.name === 'ValidationError') {
    const [first] = Object.values(err.errors);
    return first.name === 'CastError'
      ? describe(first)
      : { status: 400, text: first.message };
  }
  if (err.name === 'CastError') {
    return { status: 400, text: `The ${err.path} is not valid` };
  }
  if (err instanceof multer.MulterError) {
    return { status: 400, text: UPLOAD_ERRORS[err.code] || err.message };
  }
  if (err.status >= 400 && err.status < 500) {
    return { status: err.status, text: err.message };
  }
  return { status: 500, text: 'Something went wrong. Please try again.' };
};

const notFound = (req, res) =>
  res
    .status(404)
    .json({ message: { msgBody: 'Not found', msgError: true } });

// Express recognises an error handler by its four parameters
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const { status, text } = describe(err);
  if (status === 500) console.error(err);
  return res
    .status(status)
    .json({ message: { msgBody: text, msgError: true } });
};

module.exports = { notFound, errorHandler };
