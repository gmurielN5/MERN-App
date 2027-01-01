import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import App from './App';
import { AuthContextProvider } from './Context/AuthContext';
import { userAxios } from './Services/AuthService';

const alice = {
  _id: 'alice-id',
  username: 'alice',
  about: 'Writes about React',
  articles: [],
  following: [],
  followers: [],
  topics: [],
};
const bob = { ...alice, _id: 'bob-id', username: 'bob', about: '' };
const post = {
  _id: 'post-id',
  title: 'Hello world',
  status: 'Published',
  likes: [],
  author: bob,
};

const ok = (data) => Promise.resolve({ status: 200, data });
const fail = (status, msgBody) =>
  Promise.reject({
    response: { status, data: { message: { msgBody, msgError: true } } },
  });

// Fake API: "METHOD /path" -> handler. Tests override individual routes.
let api;
const call = (method) => (url, body) => {
  const key = `${method} ${url.replace(/^undefined|^https?:\/\/[^/]+/, '')}`;
  return api[key] ? api[key](body) : fail(404, `No fake for ${key}`);
};

const openApp = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthContextProvider>
        <App />
      </AuthContextProvider>
    </MemoryRouter>
  );

const logIn = async () => {
  userEvent.type(
    await screen.findByPlaceholderText('Enter email'),
    'alice@example.com'
  );
  userEvent.type(
    screen.getByPlaceholderText('Enter password'),
    'password1'
  );
  userEvent.click(screen.getByRole('button', { name: 'Login' }));
};

beforeEach(() => {
  localStorage.clear();
  api = {
    'GET /user/profile': () =>
      ok({ user: { _id: alice._id, username: 'alice' } }),
    'GET /user/alice-id': () => ok(alice),
    'GET /public': () => ok({ articles: [post], users: [bob], topics: [] }),
    'GET /dashboard/post-id': () =>
      ok({ article: { ...post, author: bob._id }, user: bob }),
    'POST /login': () =>
      ok({
        token: 'valid',
        isAuthenticated: true,
        user: { _id: alice._id, username: 'alice' },
      }),
  };
  jest.spyOn(userAxios, 'get').mockImplementation(call('GET'));
  jest.spyOn(userAxios, 'post').mockImplementation(call('POST'));
  jest.spyOn(userAxios, 'put').mockImplementation(call('PUT'));
});

afterEach(() => jest.restoreAllMocks());

describe('refreshing the page while logged in', () => {
  beforeEach(() => localStorage.setItem('token', 'valid'));

  test('stays on the same dashboard page', async () => {
    openApp('/dashboard/settings');
    expect(await screen.findByText('About You')).toBeInTheDocument();
    expect(screen.getByText('Writes about React')).toBeInTheDocument();
  });

  test('loads the home feed', async () => {
    openApp('/dashboard');
    expect(await screen.findByText('Hello world')).toBeInTheDocument();
  });

  test('keeps follow working on an article page', async () => {
    api['PUT /user/user/follow'] = () =>
      ok({
        userId: alice._id,
        followId: bob._id,
        user: { ...bob, followers: [alice._id] },
      });
    openApp('/post-id');
    userEvent.click(await screen.findByRole('button', { name: 'Follow' }));
    expect(
      await screen.findByRole('button', { name: 'Unfollow' })
    ).toBeInTheDocument();
  });

  test('an expired token is removed and the public page is shown', async () => {
    api['GET /user/profile'] = () => fail(401, 'user not found');
    openApp('/dashboard');
    expect(
      await screen.findByText('Start a blog for free')
    ).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('a server outage does not delete the token', async () => {
    api['GET /user/profile'] = () =>
      Promise.reject(new Error('Network Error'));
    openApp('/dashboard');
    await screen.findByText('Start a blog for free');
    expect(localStorage.getItem('token')).toBe('valid');
  });
});

describe('login', () => {
  test('shows an error, then lets the user retry', async () => {
    const success = api['POST /login'];
    api['POST /login'] = () => fail(401, 'Email or Password is wrong');
    openApp('/login');
    await logIn();
    expect(
      await screen.findByText('Email or Password is wrong')
    ).toBeInTheDocument();

    api['POST /login'] = success;
    userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Who to follow')).toBeInTheDocument();
    expect(
      screen.queryByText('Email or Password is wrong')
    ).not.toBeInTheDocument();
    expect(localStorage.getItem('token')).toBe('valid');
  });

  test('shows a message when the server is unreachable', async () => {
    api['POST /login'] = () => Promise.reject(new Error('Network Error'));
    openApp('/login');
    await logIn();
    expect(
      await screen.findByText('Something went wrong. Please try again.')
    ).toBeInTheDocument();
  });
});

describe('saving an article', () => {
  beforeEach(() => localStorage.setItem('token', 'valid'));

  test('returns to the dashboard with a success message, even after an earlier error', async () => {
    const created = {
      article: { ...post, _id: 'new-id' },
      message: { msgBody: 'article created', msgError: false },
    };
    api['POST /dashboard/alice-id'] = () => fail(500, 'Save failed');
    openApp('/dashboard/new');
    const save = await screen.findByRole('button', { name: 'Save Draft' });
    userEvent.click(save);
    expect(await screen.findByText('Save failed')).toHaveClass(
      'alert-danger'
    );
    // Still on the form, so nothing is lost
    expect(save).toBeInTheDocument();

    api['POST /dashboard/alice-id'] = () => ok(created);
    userEvent.click(save);
    expect(await screen.findByText('Who to follow')).toBeInTheDocument();
    expect(screen.getByText('article created')).not.toHaveClass(
      'alert-danger'
    );
  });
});

describe('likes, follows and missing articles', () => {
  test('liking while logged out goes to login without calling the API', async () => {
    openApp('/post-id');
    const title = await screen.findByText('Hello world');
    const likeButton = title.parentElement.querySelector('button');
    // React Router ignores navigation until its effects have run, so retry
    await waitFor(() => {
      userEvent.click(likeButton);
      expect(screen.getByText('Welcome Back.')).toBeInTheDocument();
    });
    expect(userAxios.put).not.toHaveBeenCalled();
  });

  test('following from the homepage updates the button', async () => {
    localStorage.setItem('token', 'valid');
    api['PUT /user/user/follow'] = () =>
      ok({ userId: alice._id, followId: bob._id, user: bob });
    openApp('/dashboard');
    userEvent.click(await screen.findByRole('button', { name: 'Follow' }));
    expect(
      await screen.findByRole('button', { name: 'Unfollow' })
    ).toBeInTheDocument();
  });

  test('a missing article shows a message instead of loading forever', async () => {
    api['GET /dashboard/post-id'] = () => fail(404, 'Article not found');
    openApp('/post-id');
    expect(
      await screen.findByText('Article not found')
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText('Loading')).not.toBeInTheDocument()
    );
  });
});
