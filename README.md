# Voice

A blogging platform inspired by Medium, built with MongoDB, Express, React and Node.js. Write stories, save them as drafts or publish them, follow other writers and like their posts.

![Voice home page for a logged-in user](docs/screenshots/dashboard.png)

| Public home page | Article |
| --- | --- |
| ![Public home page](docs/screenshots/home.png) | ![Article page](docs/screenshots/article.png) |

## Features

- **Accounts:** sign up, log in, edit your profile and avatar, delete your account
- **Stories:** write, edit and delete articles with a cover image, as drafts or published
- **Social:** follow writers, like articles, and filter your feed to the people you follow
- **Search:** find published articles by title, text or author
- **Responsive layout** for desktop and mobile

## Tech stack

| | |
| --- | --- |
| **Client** | React 19 (hooks, context and a reducer), React Router 7, Reactstrap / Bootstrap 5, Axios, Vite |
| **Server** | Node.js, Express, Mongoose, Passport (local and JWT strategies), express-validator |
| **Storage** | MongoDB for data, Cloudinary for images |
| **Tests** | Vitest, with Supertest and an in-memory MongoDB for the API and React Testing Library for the client |

## Getting started

You need Node.js 22.22 or later and a MongoDB database, either local or on [MongoDB Atlas](https://www.mongodb.com/atlas). A [Cloudinary](https://cloudinary.com/) account is only needed to upload images.

**1. Start the API**

```sh
cd server
npm install
cp .env.example .env   # then set JWT_SECRET, and DB if needed
npm start
```

The API runs on http://localhost:8000.

**2. Start the client** in a second terminal

```sh
cd client
npm install
cp .env.example .env
npm start
```

The app opens on http://localhost:3000.

## Tests

```sh
cd server && npm test   # downloads a temporary MongoDB on the first run
cd client && npm test
```

The API tests focus on authorization: for example, that users cannot edit each other's articles, act on someone else's behalf, or see someone else's drafts, email or password hash.

## Project structure

```
client/src
├── Components/    Reusable UI, grouped by feature
├── Context/       Session and global state
├── Pages/         One component per route
├── Reducers/      State updates
├── Routes/        Route definitions and protected routes
└── Services/      API calls

server
├── Middleware/    JWT authentication, validation, image upload
├── controllers/   Request handling
├── models/        Mongoose schemas
├── routes/        Express routes
└── tests/         API tests
```

## License

[MIT](https://choosealicense.com/licenses/mit/)
