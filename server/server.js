//Import Package
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const passport = require('passport');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ quiet: true });
require('./controllers/authController'); // Passport Strategy
const { notFound, errorHandler } = require('./Middleware/ErrorHandler');

const PORT = process.env.PORT || 5000;

const app = express();

// On the hosting platform requests come through a proxy. Trusting it gives the
// visitor's own address, which the login limit needs.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// CORS Configuration
const corsOptions = {
  origin: process.env.URL_FRONTEND,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

//Sending static files requests to the client
app.use(express.static(path.resolve(__dirname, './client/build')));

// Routes Configuration
const indexRouter = require('./routes/index');
const authRouter = require('./routes/auth');
const protectedRouteUser = require('./routes/user');
const ProtectedRouteArticle = require('./routes/article');

// API Configuration
app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/user', protectedRouteUser);
app.use('/dashboard', ProtectedRouteArticle);

app.use(notFound);
app.use(errorHandler);

// Connect and listen only when run directly, so tests can import the app
if (require.main === module) {
  mongoose
    .connect(process.env.DB)
    .then(() => console.log(`Database connected successfully`))
    .catch((err) => console.log(err));

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
