import request from 'supertest';

import { app, createAccount, startDatabase, stopDatabase } from './helpers.js';
import User from '../models/user.js';
import Article from '../models/article.js';

const UNKNOWN_ID = '507f1f77bcf86cd799439011';

beforeAll(startDatabase, 60000);
afterAll(stopDatabase);
beforeEach(() => Promise.all([User.deleteMany({}), Article.deleteMany({})]));
afterEach(() => vi.restoreAllMocks());

describe('signup rules', () => {
  const signup = (fields) =>
    request(app)
      .post('/signup')
      .send({
        email: 'alice@example.com',
        username: 'alice',
        password: 'password1',
        passwordConfirmation: 'password1',
        ...fields,
      });

  test('accepts addresses with a long ending', async () => {
    await signup({ email: 'alice@my.studio' }).expect(201);
  });

  test('removes the spaces around a username', async () => {
    await signup({ username: ' alice ' }).expect(201);
    expect(await User.exists({ username: 'alice' })).toBeTruthy();
  });

  test.each([
    [{ username: undefined }, 'Not all fields have been entered.'],
    [{ username: '  ' }, 'Not all fields have been entered.'],
    [{ username: { $ne: 'x' } }, 'Not all fields have been entered.'],
    [{ email: '' }, 'Not all fields have been entered.'],
    [{ email: ['alice@example.com'] }, 'Not all fields have been entered.'],
    [{ email: 'alice' }, 'Enter a valid email address'],
    [{ password: 'abc1' }, 'The password must be at least 8 characters long'],
    [{ password: 'password' }, 'The password must contain a number'],
    [{ password: '12345678' }, 'The password must contain a letter'],
  ])('explains what is wrong with %j', async (fields, text) => {
    const res = await signup(fields).expect(422);
    expect(res.body.message).toEqual({ msgBody: text, msgError: true });
    expect(await User.countDocuments()).toBe(0);
  });
});

describe('ids that do not exist', () => {
  test('are not found, whether or not they look like an id', async () => {
    const { auth } = await createAccount('alice');
    for (const id of ['nonsense', UNKNOWN_ID]) {
      await request(app).get(`/dashboard/${id}`).expect(404);
      await request(app).get(`/user/${id}`).expect(404);
      for (const action of ['like', 'unlike']) {
        await request(app)
          .put(`/dashboard/article/${action}`)
          .set('Authorization', auth)
          .send({ articleId: id })
          .expect(404);
      }
    }
  });

  test("can't be followed, and neither can you", async () => {
    const alice = await createAccount('alice');
    const follow = (followId) =>
      request(app)
        .put('/user/user/follow')
        .set('Authorization', alice.auth)
        .send({ followId });

    await follow('nonsense').expect(404);
    await follow(undefined).expect(404);
    await follow(UNKNOWN_ID).expect(404);
    await follow(alice.id).expect(400);

    const { followers, following } = await User.findById(alice.id);
    expect([...followers, ...following]).toEqual([]);
  });
});

describe('login limit', () => {
  const login = (email, password) =>
    request(app).post('/login').send({ email, password });

  test('stops guessing after 10 wrong passwords, for that account only', async () => {
    await createAccount('carol');
    await createAccount('dave');
    for (let i = 0; i < 10; i++) {
      await login('carol@example.com', `wrong${i}`).expect(401);
    }
    const res = await login('Carol@Example.com', 'password1').expect(429);
    expect(res.body.message.msgBody).toMatch('Too many failed attempts');

    await login('dave@example.com', 'password1').expect(200);
  });

  test('successful logins are not counted', async () => {
    await createAccount('erin');
    for (let i = 0; i < 12; i++) {
      await login('erin@example.com', 'password1').expect(200);
    }
  });
});

describe('responses', () => {
  test('have security headers and do not name the framework', async () => {
    const { headers } = await request(app).get('/dashboard').expect(200);
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['strict-transport-security']).toBeDefined();
    expect(headers['x-powered-by']).toBeUndefined();
  });

  test('keep the details of an unexpected error on the server', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Article, 'find').mockImplementation(() => {
      throw new Error('secret connection string');
    });
    const res = await request(app).get('/dashboard').expect(500);
    expect(JSON.stringify(res.body)).not.toMatch('secret');
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'secret connection string' }),
    );
  });

  test('use the same format for an unknown address and broken JSON', async () => {
    const missing = await request(app).get('/a/b/c').expect(404);
    expect(missing.body.message).toEqual({
      msgBody: 'Not found',
      msgError: true,
    });
    const broken = await request(app)
      .post('/login')
      .set('Content-Type', 'application/json')
      .send('{oops')
      .expect(400);
    expect(broken.body.message.msgError).toBe(true);
  });
});
