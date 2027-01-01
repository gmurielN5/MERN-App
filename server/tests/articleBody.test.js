import request from 'supertest';

import { app, createAccount, startDatabase, stopDatabase } from './helpers.js';
import User from '../models/user.js';
import Article from '../models/article.js';

let alice;

beforeAll(startDatabase, 60000);
afterAll(stopDatabase);

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Article.deleteMany({})]);
  alice = await createAccount('alice');
});

const publish = async (body) => {
  const res = await request(app)
    .post(`/dashboard/${alice.id}`)
    .set('Authorization', alice.auth)
    .send({ title: 'Post', body, status: 'Published' })
    .expect(201);
  return res.body.article;
};

const search = async (q) => {
  const res = await request(app).get('/dashboard/search').query({ q });
  return res.body.articles.length;
};

test('keeps the formatting the editor produces', async () => {
  const html =
    '<h2>Title</h2><p>Some <strong>bold</strong> and <em>italic</em> text</p>' +
    '<blockquote><p>Quote</p></blockquote><ul><li><p>One</p></li></ul>' +
    '<pre><code>a &lt; b</code></pre><hr />' +
    '<img src="https://example.com/a.png" alt="A" />' +
    '<div data-youtube-video><iframe src="https://www.youtube-nocookie.com/embed/abc"></iframe></div>';
  const article = await publish(html);
  expect(article.body).toBe(html);
  expect(article.bodyText).toBe(
    'Title Some bold and italic text Quote One a < b',
  );
});

test.each([
  ['a script', '<script>alert(1)</script>'],
  [
    'an event handler',
    '<img src="https://example.com/a.png" onerror="alert(1)">',
  ],
  ['a javascript link', '<a href="javascript:alert(1)">click</a>'],
  ['an obfuscated link', '<a href="java&#x09;script:alert(1)">click</a>'],
  ['an svg', '<svg onload="alert(1)"></svg>'],
  ['a style', '<p style="position:fixed">x</p>'],
  ['another website', '<iframe src="https://evil.example/"></iframe>'],
  [
    'an inline document',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
  ],
  ['a data image', '<img src="data:image/svg+xml,<svg onload=alert(1)>">'],
])('removes %s, on create and on update', async (name, bad) => {
  const dangerous = /script|onerror|onload|style|svg|evil|srcdoc|iframe|data:/i;
  const created = await publish(`<p>Safe</p>${bad}`);
  expect(created.body).toContain('<p>Safe</p>');
  expect(created.body).not.toMatch(dangerous);

  const res = await request(app)
    .put(`/dashboard/${created._id}`)
    .set('Authorization', alice.auth)
    .send({ body: `<p>Changed</p>${bad}` })
    .expect(200);
  expect(res.body.article.body).toContain('<p>Changed</p>');
  expect(res.body.article.body).not.toMatch(dangerous);
});

test('search reads the text, not the tags', async () => {
  await publish('<p>Some <strong>bold</strong> words</p>');
  expect(await search('some bold words')).toBe(1);
  expect(await search('strong')).toBe(0);
});

test('older plain text articles can still be found and are left alone', async () => {
  const old = await Article.create({
    title: 'Old',
    body: 'First line\n\nSecond <line>',
    status: 'Published',
    author: alice.id,
  });
  expect(await search('second <line>')).toBe(1);

  const res = await request(app)
    .put(`/dashboard/${old.id}`)
    .set('Authorization', alice.auth)
    .send({ title: 'New title' })
    .expect(200);
  expect(res.body.article.title).toBe('New title');
  expect(res.body.article.body).toBe('First line\n\nSecond <line>');
  expect(res.body.article).not.toHaveProperty('bodyText');
});

test('publishing a draft sets its date, and editing it later does not', async () => {
  const started = new Date('2020-01-01');
  const draft = await Article.create({
    title: 'Draft',
    publishedDate: started,
    author: alice.id,
  });
  const update = async (fields) => {
    const res = await request(app)
      .put(`/dashboard/${draft.id}`)
      .set('Authorization', alice.auth)
      .send(fields)
      .expect(200);
    return new Date(res.body.article.publishedDate);
  };
  expect(await update({ title: 'Autosaved', status: 'Draft' })).toEqual(
    started,
  );
  const published = await update({ status: 'Published' });
  expect(Date.now() - published).toBeLessThan(60000);
  expect(await update({ title: 'Edited', status: 'Published' })).toEqual(
    published,
  );
});

test('a subtitle and text can be cleared', async () => {
  const article = await publish('<p>Text</p>');
  const res = await request(app)
    .put(`/dashboard/${article._id}`)
    .set('Authorization', alice.auth)
    .send({ subtitle: '', body: '<p></p>' })
    .expect(200);
  expect(res.body.article).toMatchObject({
    title: 'Post',
    subtitle: '',
    body: '<p></p>',
    bodyText: '',
  });
});
