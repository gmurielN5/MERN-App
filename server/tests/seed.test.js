import { existsSync } from 'fs';
import request from 'supertest';

import { app, createAccount, startDatabase, stopDatabase } from './helpers.js';
import User from '../models/user.js';
import Article from '../models/article.js';
import seed from '../seed/index.js';
import content from '../seed/content.js';

beforeAll(startDatabase);
afterAll(stopDatabase);

test('sample content can be reset without touching other accounts', async () => {
  const alice = await createAccount('alice');
  await Article.create({
    title: 'Mine',
    status: 'Published',
    author: alice.id,
  });

  await seed();
  const maya = await User.findOne({ username: 'maya' });
  await User.findByIdAndUpdate(alice.id, { $push: { following: maya._id } });
  await seed({ password: 'password1' });

  expect(await User.countDocuments()).toBe(5);
  expect(await Article.countDocuments()).toBe(content.articles.length + 1);
  expect(await Article.findOne({ title: 'Mine' })).not.toBeNull();
  // No link is left to the sample writer that was replaced
  expect((await User.findById(alice.id)).following).toHaveLength(0);

  const feed = await request(app).get('/dashboard').expect(200);
  const samples = feed.body.articles.filter((a) => a.title !== 'Mine');
  expect(samples.every((a) => a.author.username && a.author.avatar)).toBe(true);
  await request(app)
    .post('/login')
    .send({ email: 'maya@example.com', password: 'password1' })
    .expect(200);
});

test('sample writers cannot be logged into without a chosen password', async () => {
  await seed();
  await request(app)
    .post('/login')
    .send({ email: 'maya@example.com', password: 'password1' })
    .expect(401);
});

test('every sample article is complete', () => {
  const usernames = content.writers.map((writer) => writer.username);
  for (const article of content.articles) {
    expect(content.topics).toContain(article.topic);
    expect(usernames).toContain(article.author);
    expect(article.likedBy).not.toContain(article.author);
    const image = new URL(`../../client/public${article.img}`, import.meta.url);
    expect(existsSync(image), article.img).toBe(true);
  }
  const titles = content.articles.map((article) => article.title);
  expect(new Set(titles).size).toBe(titles.length);
});
