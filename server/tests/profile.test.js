import { Writable } from 'stream';
import { v2 as cloudinary } from 'cloudinary';
import request from 'supertest';

import { app, createAccount, startDatabase, stopDatabase } from './helpers.js';
import User from '../models/user.js';
import Article from '../models/article.js';

const IMAGE_URL = 'https://res.cloudinary.com/demo/image.png';
let alice;
let uploaded;

beforeAll(startDatabase, 60000);
afterAll(stopDatabase);

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Article.deleteMany({})]);
  alice = await createAccount('alice');

  // Fake Cloudinary: record the bytes instead of sending them
  uploaded = [];
  vi.spyOn(cloudinary.uploader, 'upload_stream').mockImplementation(
    (options, done) => {
      return new Writable({
        write(chunk, encoding, next) {
          uploaded.push(chunk);
          next();
        },
        final(next) {
          next();
          done(null, { secure_url: IMAGE_URL, public_id: 'id', bytes: 5 });
        },
      });
    },
  );
});

afterEach(() => vi.restoreAllMocks());

test('an article image is sent to Cloudinary and its URL is saved', async () => {
  const res = await request(app)
    .post(`/dashboard/${alice.id}`)
    .set('Authorization', alice.auth)
    .field('title', 'With image')
    .attach('img', Buffer.from('image'), 'photo.jpg')
    .expect(201);

  expect(res.body.article.title).toBe('With image');
  expect(res.body.article.img).toBe(IMAGE_URL);
  expect(Buffer.concat(uploaded).toString()).toBe('image');
});

test('a failed upload returns an error and saves nothing', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  cloudinary.uploader.upload_stream.mockImplementation((options, done) => {
    return new Writable({
      write: (chunk, encoding, next) => next(),
      final(next) {
        next();
        done(new Error('Upload failed'));
      },
    });
  });
  await request(app)
    .post(`/dashboard/${alice.id}`)
    .set('Authorization', alice.auth)
    .field('title', 'With image')
    .attach('img', Buffer.from('image'), 'photo.jpg')
    .expect(500);
  expect(log).toHaveBeenCalled();
  expect(await Article.countDocuments()).toBe(0);
});

test('an image placed inside an article is uploaded for logged-in users only', async () => {
  const upload = () =>
    request(app)
      .post('/dashboard/article/image')
      .attach('image', Buffer.from('image'), 'photo.jpg');
  await upload().expect(401);
  expect(uploaded).toHaveLength(0);

  const res = await upload().set('Authorization', alice.auth).expect(201);
  expect(res.body).toEqual({ url: IMAGE_URL });

  await request(app)
    .post('/dashboard/article/image')
    .set('Authorization', alice.auth)
    .expect(400);
});

test('files that are not images, or are too big, are refused', async () => {
  const destroy = vi
    .spyOn(cloudinary.uploader, 'destroy')
    .mockImplementation((id, done) => done(null));
  const upload = (content, name) =>
    request(app)
      .post('/dashboard/article/image')
      .set('Authorization', alice.auth)
      .attach('image', content, name)
      .expect(400);

  const script = await upload(Buffer.from('echo hi'), 'run.sh');
  expect(script.body.message.msgBody).toMatch('Choose a JPG');
  await upload(Buffer.from('<svg/>'), 'drawing.svg');
  expect(uploaded).toHaveLength(0);

  const big = await upload(Buffer.alloc(10 * 1024 * 1024 + 1), 'big.png');
  expect(big.body.message.msgBody).toBe('The image must be smaller than 10 MB');
  expect(destroy).toHaveBeenCalledTimes(1); // nothing stays on Cloudinary

  // A script renamed to .png: Cloudinary finds out when it reads the file
  cloudinary.uploader.upload_stream.mockImplementation((options, done) => {
    expect(options.allowed_formats).toContain('png');
    return new Writable({
      write: (chunk, encoding, next) => next(),
      final(next) {
        next();
        done({ message: 'Invalid image file', http_code: 400 });
      },
    });
  });
  const renamed = await upload(Buffer.from('echo hi'), 'run.png');
  expect(renamed.body.message.msgBody).toMatch('Choose a JPG');
});

test('updating an article without a new image keeps the old one', async () => {
  const article = await Article.create({
    title: 'Before',
    img: IMAGE_URL,
    author: alice.id,
  });
  const res = await request(app)
    .put(`/dashboard/${article.id}`)
    .set('Authorization', alice.auth)
    .field('title', 'After')
    .field('status', 'Published')
    .expect(200);
  expect(res.body.article.title).toBe('After');
  expect(res.body.article.img).toBe(IMAGE_URL);
});

test('a user can update their profile and still log in', async () => {
  const res = await request(app)
    .put(`/user/${alice.id}`)
    .set('Authorization', alice.auth)
    .field('username', 'alicia')
    .field('about', 'Hello')
    .attach('avatar', Buffer.from('image'), 'me.png')
    .expect(200);
  expect(res.body.user).toMatchObject({
    username: 'alicia',
    about: 'Hello',
    avatar: IMAGE_URL,
  });
  expect(res.body.user).not.toHaveProperty('password');

  await request(app)
    .post('/login')
    .send({ email: 'alice@example.com', password: 'password1' })
    .expect(200);
  await request(app)
    .post('/login')
    .send({ email: 'alice@example.com', password: 'wrong-password1' })
    .expect(401);
});

test('saving a user again keeps their password', async () => {
  const user = await User.findById(alice.id);
  user.about = 'Hello';
  await user.save();
  const login = (password) =>
    request(app).post('/login').send({ email: 'alice@example.com', password });
  await login('password1').expect(200);

  user.password = 'new-password2';
  await user.save();
  await login('password1').expect(401);
  await login('new-password2').expect(200);
});

test('deleting an account removes the user and their articles', async () => {
  await Article.create({ title: 'Mine', author: alice.id });
  const bob = await createAccount('bob');

  await request(app)
    .delete(`/user/${alice.id}`)
    .set('Authorization', bob.auth)
    .expect(400);
  await request(app)
    .delete(`/user/${alice.id}`)
    .set('Authorization', alice.auth)
    .expect(200);

  expect(await User.findById(alice.id)).toBeNull();
  expect(await Article.countDocuments()).toBe(0);
});

test('a deleted account disappears from follows and likes', async () => {
  const bob = await createAccount('bob');
  const follow = (user, followId) =>
    request(app)
      .put('/user/user/follow')
      .set('Authorization', user.auth)
      .send({ followId })
      .expect(200);
  await follow(alice, bob.id);
  await follow(bob, alice.id);
  const article = await Article.create({
    author: bob.id,
    likes: [alice.id, bob.id],
  });

  await request(app)
    .delete(`/user/${alice.id}`)
    .set('Authorization', alice.auth)
    .expect(200);

  const { followers, following } = await User.findById(bob.id);
  expect([...followers, ...following]).toEqual([]);
  expect((await Article.findById(article.id)).likes.map(String)).toEqual([
    bob.id,
  ]);
});

describe('profile rules', () => {
  const update = (fields) =>
    request(app)
      .put(`/user/${alice.id}`)
      .set('Authorization', alice.auth)
      .send(fields);

  test('the bio can be cleared, and has at most 160 characters', async () => {
    await update({ about: 'x'.repeat(160) }).expect(200);
    const res = await update({ about: 'x'.repeat(161) }).expect(400);
    expect(res.body.message.msgBody).toBe(
      'The bio can have up to 160 characters',
    );
    expect((await User.findById(alice.id)).about).toHaveLength(160);

    // Forms send each line break as two characters
    await update({ about: 'x\r\n'.repeat(80) }).expect(200);

    const cleared = await update({ about: '' }).expect(200);
    expect(cleared.body.user).toMatchObject({ about: '', username: 'alice' });
  });

  test("the username can't be blank or taken", async () => {
    await createAccount('bob');
    for (const username of ['', '   ', 'bob', ' bob ', { $ne: 'x' }]) {
      await update({ username }).expect(400);
    }
    expect((await User.findById(alice.id)).username).toBe('alice');

    const res = await update({ username: '  alicia ' }).expect(200);
    expect(res.body.user.username).toBe('alicia');
  });
});
