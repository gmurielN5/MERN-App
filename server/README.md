# MERN-App

### A replica application of a social blogging site (i.e a Medium clone) built with a local passportJS/JWT user authentication and the latest React hooks on the client side.

## Features

## Server

- Full CRUD REST API operations for both User and Content Models
- User authentication setup with PassportJs and JWT.
- Image upload with Cloudinary and Mutler

## Client

- Client side build with the latest Hook
- Protected routes with Higher order components
- Different views for unauthenticated, authenticated user
- User : Login, Register, User profile and setting pages
- Content : Create, View/Edit/Delete user’s content pages
- Bootstrap framework for a responsive layout on all devices

## Demo
[Visit site](https://mg-voice.herokuapp.com/)

[Visit site](https://mg-voice.herokuapp.com/)

## Installation

Clone repo

**Server Side**

```
$ cd server
$ npm install
$ npm start
```

Server will run on https://localhost:8000

Run the API tests (they use a temporary in-memory MongoDB, downloaded on the first run)

```
$ cd server
$ npm test
```

**Client side**

```
$ cd client
$ npm install
$ npm start
```

App will load on https://localhost:3000

## License

[MIT](https://choosealicense.com/licenses/mit/)
