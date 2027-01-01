# Voice

A blogging platform inspired by Medium, built with MongoDB, Express, React and Node.js. A home for stories about art, design, music, film, food and photography: write them, save them as drafts or publish them, follow other writers and like their posts.

![Voice home page for a logged-in user](docs/screenshots/dashboard.png)

![Writing an article in the editor](docs/screenshots/editor.png)

| Public home page | Article |
| --- | --- |
| ![Public home page](docs/screenshots/home.png) | ![Article page](docs/screenshots/article.png) |

## Features

- **Accounts:** sign up, log in, edit your profile and avatar, delete your account
- **Stories:** write, edit and delete articles with a cover image, as drafts or published
- **Autosave:** drafts are saved as you write, and changes to published articles wait until you publish them
- **Editor:** write the way it will be read, with headings, lists, quotes, links, images, YouTube videos and code blocks
- **Social:** follow writers, like articles, and filter your feed to the people you follow
- **Topics:** choose up to three for an article, and browse the articles about each one
- **Search:** find published articles by title, text or author
- **Responsive layout** for desktop and mobile

## Tech stack

| | |
| --- | --- |
| **Client** | React 19 (hooks, context and a reducer), React Router 7, Reactstrap / Bootstrap 5, Axios, Vite |
| **Server** | Node.js, Express, Mongoose, Passport (local and JWT strategies), express-validator |
| **Editor** | Tiptap, with the HTML cleaned on the server by sanitize-html |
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

To fill the database with sample articles, run `npm run seed`. It can be run again to reset them, and never changes other people's accounts or articles. Set `SEED_PASSWORD` in `.env` first if you want to log in as a sample writer, such as `maya@example.com`.

The sample data includes the topics. Only an admin can add more through the API: set `isAdmin` to `true` on a user in the database.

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

`npm run lint` checks the code with ESLint in either folder. GitHub Actions runs the linter, both test suites and the client build on every push.

The API tests focus on authorization: for example, that users cannot edit each other's articles, act on someone else's behalf, or see someone else's drafts, email or password hash. They also check that scripts cannot be hidden inside an article.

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
├── seed/          Sample articles
└── tests/         API tests
```

## Sample content

The writers and articles in the demo and screenshots are fictional, and their avatars are abstract drawings. The photos are free to use (CC0), with thanks to [Steve Johnson](https://stocksnap.io/photo/paint-supplies-0BDFNIEMFZ), [Dave Meier](https://stocksnap.io/photo/bikes-bicycles-B7EAB1A84F), [Travis Soule](https://stocksnap.io/photo/vinyl-record-55UE1YGUPU), [Foodie Girl](https://stocksnap.io/photo/bowl-soup-WOZ7PQGMMI), [Manolo Chrétien](https://stocksnap.io/photo/wall-poster-ZEDZNMLJ4G) and [rawpixel](https://www.rawpixel.com/image/5921030/photo-image-background-public-domain-red).

## License

[MIT](https://choosealicense.com/licenses/mit/)
