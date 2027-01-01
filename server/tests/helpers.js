import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../server.js';
import User from '../models/user.js';

let mongo;

const startDatabase = async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  // Wait for the unique indexes on email and username
  await User.init();
};

const stopDatabase = async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
};

const createAccount = async (username) => {
  const email = `${username}@example.com`;
  const password = 'password1';
  await request(app)
    .post('/signup')
    .send({ email, username, password, passwordConfirmation: password })
    .expect(201);
  const res = await request(app)
    .post('/login')
    .send({ email, password })
    .expect(200);
  return { id: res.body.user._id, auth: `Bearer ${res.body.token}` };
};

export { app, createAccount, startDatabase, stopDatabase };
