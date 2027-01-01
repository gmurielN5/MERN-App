import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';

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

// What the server answers when the token is no longer valid
const expired = () =>
  Promise.reject({ response: { status: 401, data: 'Unauthorized' } });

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
    </MemoryRouter>,
  );

const logIn = async () => {
  await userEvent.type(
    await screen.findByPlaceholderText('Enter email'),
    'alice@example.com',
  );
  await userEvent.type(
    screen.getByPlaceholderText('Enter password'),
    'password1',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Login' }));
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
  vi.spyOn(userAxios, 'get').mockImplementation(call('GET'));
  vi.spyOn(userAxios, 'post').mockImplementation(call('POST'));
  vi.spyOn(userAxios, 'put').mockImplementation(call('PUT'));
  vi.spyOn(userAxios, 'delete').mockImplementation(call('DELETE'));
});

afterEach(() => vi.restoreAllMocks());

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
    await userEvent.click(
      await screen.findByRole('button', { name: 'Follow' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Unfollow' }),
    ).toBeInTheDocument();
  });

  test('an expired token is removed and the login page is shown', async () => {
    api['GET /user/profile'] = () => fail(401, 'user not found');
    openApp('/dashboard');
    expect(await screen.findByText('Welcome Back.')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('a server outage does not delete the token', async () => {
    api['GET /user/profile'] = () => Promise.reject(new Error('Network Error'));
    openApp('/dashboard');
    await screen.findByText('Welcome Back.');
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
      await screen.findByText('Email or Password is wrong'),
    ).toBeInTheDocument();

    api['POST /login'] = success;
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Who to follow')).toBeInTheDocument();
    expect(
      screen.queryByText('Email or Password is wrong'),
    ).not.toBeInTheDocument();
    expect(localStorage.getItem('token')).toBe('valid');
  });

  test('shows a message when the server is unreachable', async () => {
    api['POST /login'] = () => Promise.reject(new Error('Network Error'));
    openApp('/login');
    await logIn();
    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument();
  });
});

describe('pages that need an account', () => {
  test('open after logging in', async () => {
    openApp('/dashboard/settings');
    await logIn();
    expect(await screen.findByText('About You')).toBeInTheDocument();
  });

  test.each(['/login', '/signup'])(
    '%s goes to the dashboard when already logged in',
    async (path) => {
      localStorage.setItem('token', 'valid');
      openApp(path);
      expect(await screen.findByText('Who to follow')).toBeInTheDocument();
    },
  );

  test('signing out goes to the homepage, not to the login page', async () => {
    localStorage.setItem('token', 'valid');
    openApp('/dashboard/settings');
    await screen.findByText('About You');
    await userEvent.click(screen.getAllByText(/^Sign out$/i)[0]);
    expect(await screen.findByText('Tell the story.')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});

describe('deleting asks first', () => {
  beforeEach(() => localStorage.setItem('token', 'valid'));

  test('an account', async () => {
    const remove = vi.fn(() => ok({ user: '', message: null }));
    api['DELETE /user/alice-id'] = remove;
    openApp('/dashboard/settings');
    const button = await screen.findByRole('button', { name: 'Delete' });
    await userEvent.click(button);
    const dialog = await screen.findByRole('dialog', {
      name: 'Delete your account?',
    });
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    );
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(remove).not.toHaveBeenCalled();

    await userEvent.click(button);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Delete account' }),
    );
    expect(await screen.findByText('Tell the story.')).toBeInTheDocument();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test('a story', async () => {
    const own = { ...post, author: alice._id };
    const remove = vi.fn(() => ok({ article: own }));
    api['GET /user/alice-id'] = () => ok({ ...alice, articles: [own] });
    api['DELETE /dashboard/post-id'] = remove;
    openApp('/dashboard/stories');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Delete' }),
    );
    expect(
      await screen.findByText(/“Hello world” will be deleted/),
    ).toBeInTheDocument();
    expect(remove).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Delete story' }));
    await waitFor(() =>
      expect(screen.queryByText('Hello world')).not.toBeInTheDocument(),
    );
    expect(remove).toHaveBeenCalledTimes(1);
  });
});

describe('settings', () => {
  const photo = new File(['x'], 'me.png', { type: 'image/png' });
  let save;

  beforeEach(() => {
    localStorage.setItem('token', 'valid');
    save = vi.fn(() => ok({ user: alice, message: null }));
    api['PUT /user/alice-id'] = save;
  });

  test('each field has its own description', async () => {
    openApp('/dashboard/settings');
    expect(await screen.findByText(/^Your username appears/)).toBeVisible();
    expect(screen.getAllByText(/^Your bio appears/)).toHaveLength(1);
  });

  test('cancelling the file window keeps the photo chosen before', async () => {
    openApp('/dashboard/settings');
    const input = await screen.findByLabelText('Edit');
    await userEvent.upload(input, photo);
    expect(await screen.findByAltText('preview')).toBeInTheDocument();

    fireEvent.change(input, { target: { files: [] } });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(save.mock.calls[0][0].get('avatar')).toEqual(photo);
  });

  test('no photo is sent when none was chosen, or it is not an image', async () => {
    openApp('/dashboard/settings');
    fireEvent.change(await screen.findByLabelText('Edit'), {
      target: {
        files: [new File(['x'], 'cv.pdf', { type: 'application/pdf' })],
      },
    });
    expect(await screen.findByText(/^Choose a JPG/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(save.mock.calls[0][0].has('avatar')).toBe(false);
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
    await userEvent.click(save);
    expect(await screen.findByText('Save failed')).toHaveClass('alert-danger');
    // Still on the form, so nothing is lost
    expect(save).toBeInTheDocument();

    api['POST /dashboard/alice-id'] = () => ok(created);
    await userEvent.click(save);
    expect(await screen.findByText('Who to follow')).toBeInTheDocument();
    expect(screen.getByText('article created')).not.toHaveClass('alert-danger');
  });
});

describe('publishing', () => {
  beforeEach(() => localStorage.setItem('token', 'valid'));

  test('Publish saves a new article as published in one click', async () => {
    const create = vi.fn(() => ok({ article: post, message: null }));
    api['POST /dashboard/alice-id'] = create;
    openApp('/dashboard/new');
    const publish = await screen.findByRole('button', { name: 'Publish' });
    expect(publish).toBeDisabled(); // an article needs a title
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Title' }),
      'Hello',
    );
    await userEvent.click(publish);
    expect(await screen.findByText('Who to follow')).toBeInTheDocument();
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].get('status')).toBe('Published');
  });

  test('an existing draft stays a draft until it is published', async () => {
    const draft = { ...post, status: 'Draft', author: alice._id };
    const update = vi.fn((form) =>
      ok({ article: { ...draft, status: form.get('status') }, message: null }),
    );
    api['GET /dashboard/post-id'] = () => ok({ article: draft, user: alice });
    api['PUT /dashboard/post-id'] = update;
    openApp('/post-id');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Update' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: 'Publish' }),
      ).not.toBeInTheDocument(),
    );
    expect(update.mock.calls.map(([form]) => form.get('status'))).toEqual([
      'Draft',
      'Published',
    ]);
  });
});

test('the selected feed tab is marked as active', async () => {
  localStorage.setItem('token', 'valid');
  api['GET /dashboard/following/alice-id'] = () => ok({ articles: [] });
  openApp('/dashboard');
  const forYou = await screen.findByRole('button', { name: 'For You' });
  const following = screen.getByRole('button', { name: 'Following' });
  expect(forYou).toHaveAttribute('aria-pressed', 'true');
  expect(following).toHaveAttribute('aria-pressed', 'false');

  await userEvent.click(following);
  expect(forYou).toHaveAttribute('aria-pressed', 'false');
  expect(following).toHaveAttribute('aria-pressed', 'true');
});

test('the empty Following feed explains itself and fills after a follow', async () => {
  localStorage.setItem('token', 'valid');
  let followed = false;
  api['GET /dashboard/following/alice-id'] = () =>
    ok({ articles: followed ? [post] : [] });
  api['PUT /user/user/follow'] = () => {
    followed = true;
    return ok({ userId: alice._id, followId: bob._id, user: bob });
  };
  openApp('/dashboard');
  const hint = 'Follow some writers to see their stories here.';
  await screen.findByText('Hello world');
  expect(screen.queryByText(hint)).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Following' }));
  expect(await screen.findByText(hint)).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Follow' }));
  expect(await screen.findByText('Hello world')).toBeInTheDocument();
  expect(screen.queryByText(hint)).not.toBeInTheDocument();
});

test('the sidebar marks the current page and names its icons on hover', async () => {
  localStorage.setItem('token', 'valid');
  openApp('/dashboard');
  const home = await screen.findByRole('link', { name: 'Home' });
  const write = screen.getByRole('link', { name: 'Write a story' });
  expect(home).toHaveAttribute('aria-current', 'page');
  expect(write).not.toHaveAttribute('aria-current');

  await userEvent.hover(write.querySelector('svg'));
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Write a story');

  await userEvent.click(write);
  expect(write).toHaveAttribute('aria-current', 'page');
  expect(home).not.toHaveAttribute('aria-current');
});

describe('reading your own article', () => {
  const own = { ...post, author: alice._id, body: 'First version' };

  beforeEach(() => {
    localStorage.setItem('token', 'valid');
    api['GET /dashboard/post-id'] = () => ok({ article: own, user: alice });
  });

  test('shows the article first, and Edit opens the form', async () => {
    openApp('/post-id');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    expect(screen.getByRole('button', { name: 'Update' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(
      screen.queryByRole('button', { name: 'Update' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('First version')).toBeInTheDocument();
  });

  test('saving goes back to the updated article', async () => {
    api['PUT /dashboard/post-id'] = () =>
      ok({ article: { ...own, body: 'Second version' }, message: null });
    openApp('/post-id');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(await screen.findByText('Second version')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Update' }),
    ).not.toBeInTheDocument();
  });

  test('stays in the form when saving fails', async () => {
    api['PUT /dashboard/post-id'] = () => fail(500, 'Save failed');
    openApp('/post-id');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(await screen.findByText('Save failed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Update' })).toBeInTheDocument();
  });

  test('can still be edited after liking it', async () => {
    api['PUT /dashboard/article/like'] = () =>
      ok({
        userId: alice._id,
        article: { ...own, author: alice, likes: [alice._id] },
      });
    openApp('/post-id');
    await screen.findByRole('button', { name: 'Edit' });
    const text = screen.getByText('First version').parentElement;
    await userEvent.click([...text.querySelectorAll('button')].at(-1));
    expect(await screen.findByText('1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
  });

  test('does not offer to follow yourself', async () => {
    openApp('/post-id');
    await screen.findByRole('button', { name: 'Edit' });
    expect(
      screen.queryByRole('button', { name: 'Follow' }),
    ).not.toBeInTheDocument();
  });

  test('other people do not get an Edit button', async () => {
    api['GET /dashboard/post-id'] = () =>
      ok({ article: { ...own, author: bob._id }, user: bob });
    openApp('/post-id');
    await screen.findByRole('button', { name: 'Follow' });
    expect(
      screen.queryByRole('button', { name: 'Edit' }),
    ).not.toBeInTheDocument();
  });
});

describe('the article editor', () => {
  const own = { ...post, author: alice._id };
  const edit = async (article) => {
    api['GET /dashboard/post-id'] = () => ok({ article, user: alice });
    openApp('/post-id');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    return screen.findByRole('textbox', { name: 'Story' });
  };

  beforeEach(() => localStorage.setItem('token', 'valid'));

  test('opens older plain text articles as paragraphs', async () => {
    const story = await edit({ ...own, body: 'One\n\nTwo <b>\nThree' });
    expect([...story.querySelectorAll('p')].map((p) => p.innerHTML)).toEqual([
      'One',
      'Two &lt;b&gt;<br>Three',
    ]);
  });

  test('sends only what changed: the text is left alone when the title is edited', async () => {
    const update = vi.fn(() => ok({ article: own, message: null }));
    api['PUT /dashboard/post-id'] = update;
    await edit({ ...own, body: 'Plain text' });
    const title = screen.getByRole('textbox', { name: 'Title' });
    await userEvent.clear(title);
    await userEvent.type(title, 'New{enter} title');
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    await screen.findByRole('button', { name: 'Edit' });

    const form = update.mock.calls[0][0];
    expect(form.get('title')).toBe('New title');
    expect(form.has('body')).toBe(false);
  });

  test('another block can be added after an image', async () => {
    const story = await edit({
      ...own,
      body: '<p>Intro</p>',
      bodyText: 'Intro',
    });
    api['POST /dashboard/article/image'] = () =>
      ok({ url: 'https://example.com/a.png' });
    const addImage = () =>
      userEvent.upload(
        screen.getByLabelText('Image for the article'),
        new File(['x'], 'a.png', { type: 'image/png' }),
      );
    await addImage();
    await waitFor(() => expect(story.querySelectorAll('img')).toHaveLength(1));
    await addImage();
    await waitFor(() => expect(story.querySelectorAll('img')).toHaveLength(2));
    // The menu is drawn just after the image
    expect(
      await screen.findAllByRole('button', {
        name: 'Add an image, video or code',
      }),
    ).not.toHaveLength(0);
  });

  test('a failed upload is shown next to the buttons', async () => {
    await edit({ ...own, body: '<p>Intro</p>', bodyText: 'Intro' });
    api['POST /dashboard/article/image'] = () => fail(500, 'Upload failed');
    await userEvent.upload(
      screen.getByLabelText('Image for the article'),
      new File(['x'], 'a.png', { type: 'image/png' }),
    );
    expect(
      await screen.findByText('Image not uploaded. Try again.'),
    ).toBeInTheDocument();
  });

  test('a file that is too big is refused before it is sent', async () => {
    const upload = vi.fn();
    api['POST /dashboard/article/image'] = upload;
    await edit({ ...own, body: '<p>Intro</p>', bodyText: 'Intro' });
    const big = new File(['x'], 'a.png', { type: 'image/png' });
    Object.defineProperty(big, 'size', { value: 10 * 1024 * 1024 + 1 });
    for (const label of ['Image for the article', 'Cover image']) {
      await userEvent.upload(screen.getByLabelText(label), big);
      expect(
        await screen.findByText('The image must be smaller than 10 MB.'),
      ).toBeInTheDocument();
    }
    expect(upload).not.toHaveBeenCalled();
    expect(screen.queryByAltText('Cover')).not.toBeInTheDocument();
  });

  test('a code block can be turned back into normal text', async () => {
    const story = await edit({
      ...own,
      body: '<p>Intro</p><pre><code>one\ntwo</code></pre><p>End</p>',
      bodyText: 'Intro one two End',
    });
    await userEvent.click(
      await screen.findByRole('button', { name: 'Turn back into text' }),
    );
    await waitFor(() =>
      expect(story.querySelector('pre')).not.toBeInTheDocument(),
    );
    expect([...story.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'Intro',
      'one',
      'two',
      'End',
    ]);
  });

  test('readers see the formatting', async () => {
    api['GET /dashboard/post-id'] = () =>
      ok({
        article: {
          ...post,
          author: bob._id,
          body: '<h2>Part one</h2><p>Hi</p>',
          bodyText: 'Part one Hi',
        },
        user: bob,
      });
    openApp('/post-id');
    expect(
      await screen.findByRole('heading', { name: 'Part one' }),
    ).toBeInTheDocument();
  });

  test('unsafe HTML is removed even if the server lets it through', async () => {
    const video = 'https://www.youtube-nocookie.com/embed/abc';
    api['GET /dashboard/post-id'] = () =>
      ok({
        article: {
          ...post,
          author: bob._id,
          bodyText: 'Safe text',
          body: `<p onclick="alert(1)" style="position:fixed">Safe text</p>
            <script>alert(1)</script><svg onload="alert(1)"></svg>
            <img src="x" onerror="alert(1)">
            <a href="javascript:alert(1)">bad</a>
            <a href="https://example.com">good</a>
            <iframe src="https://evil.example/embed/"></iframe>
            <iframe srcdoc="<script>alert(1)</script>"></iframe>
            <form action="https://evil.example"><input name="password"></form>
            <div data-youtube-video><iframe allowfullscreen="true" src="${video}"></iframe></div>`,
        },
        user: bob,
      });
    openApp('/post-id');
    const text = (await screen.findByText('Safe text')).parentElement;

    expect(text.innerHTML).not.toMatch(
      /script|onclick|onerror|onload|style|svg|evil|srcdoc|form|input/i,
    );
    expect(screen.getByText('bad')).not.toHaveAttribute('href');
    expect(screen.getByText('good')).toHaveAttribute(
      'href',
      'https://example.com',
    );
    const frames = [...text.querySelectorAll('iframe')];
    expect(frames.map((frame) => frame.src)).toEqual([video]);
    expect(frames[0]).toHaveAttribute('allowfullscreen');
  });

  test('previews show text without tags', async () => {
    api['GET /public'] = () =>
      ok({
        articles: [
          { ...post, body: '<p>Hi <em>you</em></p>', bodyText: 'Hi you' },
        ],
        users: [],
        topics: [],
      });
    openApp('/dashboard');
    expect(await screen.findByText('Hi you')).toBeInTheDocument();
  });
});

describe('autosave', () => {
  const typeTitle = async (text) =>
    userEvent.type(await screen.findByRole('textbox', { name: 'Title' }), text);
  const titles = (fn) => fn.mock.calls.map(([form]) => form.get('title'));

  beforeEach(() => localStorage.setItem('token', 'valid'));

  test('a new story becomes one draft, then is updated and published', async () => {
    const draft = { ...post, status: 'Draft', author: alice._id };
    const create = vi.fn(() => ok({ article: draft, message: null }));
    const update = vi.fn(() => ok({ article: draft, message: null }));
    api['POST /dashboard/alice-id'] = create;
    api['PUT /dashboard/post-id'] = update;
    openApp('/dashboard/new');
    await typeTitle('Hi');
    expect(await screen.findByText('Draft saved')).toBeInTheDocument();
    // Still the same form, with what was typed
    await typeTitle(' you');
    await waitFor(() => expect(update).toHaveBeenCalled());
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }));
    expect(await screen.findByText('Who to follow')).toBeInTheDocument();

    expect(titles(create)).toEqual(['Hi']);
    expect(create.mock.calls[0][0].get('status')).toBe('Draft');
    expect(titles(update).at(-1)).toBe('Hi you');
    expect(update.mock.calls.at(-1)[0].get('status')).toBe('Published');
  });

  test('leaving the page saves straight away', async () => {
    const create = vi.fn(() => ok({ article: post, message: null }));
    api['POST /dashboard/alice-id'] = create;
    openApp('/dashboard/new');
    await typeTitle('Hi');
    await userEvent.click(screen.getByRole('link', { name: 'Home' }));
    await screen.findByText('Who to follow');
    await waitFor(() => expect(titles(create)).toEqual(['Hi']));
    // and stays on the page that was opened
    expect(screen.getByText('Who to follow')).toBeInTheDocument();
  });

  test('an untouched new story is not saved', async () => {
    const create = vi.fn(() => ok({ article: post, message: null }));
    api['POST /dashboard/alice-id'] = create;
    openApp('/dashboard/new');
    await screen.findByRole('textbox', { name: 'Title' });
    await userEvent.click(screen.getByRole('link', { name: 'Home' }));
    await screen.findByText('Who to follow');
    expect(create).not.toHaveBeenCalled();
  });

  test('says when a draft could not be saved', async () => {
    api['POST /dashboard/alice-id'] = () => fail(500, 'Save failed');
    openApp('/dashboard/new');
    await typeTitle('Hi');
    expect(
      await screen.findByText('Not saved. Trying again soon…'),
    ).toBeInTheDocument();
  });

  test('asks to log in again when the session has ended', async () => {
    api['POST /dashboard/alice-id'] = expired;
    openApp('/dashboard/new');
    await typeTitle('Hi');
    const link = await screen.findByRole('link', { name: 'Log in again' });
    // In a new tab, so nothing that was written is lost
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Hi');
  });

  test('also asks when a button was clicked, until it is saved', async () => {
    const draft = { ...post, status: 'Draft', author: alice._id };
    api['POST /dashboard/alice-id'] = expired;
    openApp('/dashboard/new');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Save Draft' }),
    );
    await screen.findByRole('link', { name: 'Log in again' });
    expect(
      screen.getByText('Your session has ended. Please log in again.'),
    ).toBeInTheDocument();

    // Logged in again in the other tab: the next automatic save works
    api['POST /dashboard/alice-id'] = () =>
      ok({ article: draft, message: null });
    await typeTitle('Hi');
    expect(await screen.findByText('Draft saved')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Log in again' }),
    ).not.toBeInTheDocument();
  });

  test('changes to a published article are kept, but not published', async () => {
    const own = { ...post, author: alice._id, body: 'Text' };
    const update = vi.fn(() => ok({ article: own, message: null }));
    api['GET /dashboard/post-id'] = () => ok({ article: own, user: alice });
    api['PUT /dashboard/post-id'] = update;

    const first = openApp('/post-id');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    await typeTitle('!');
    first.unmount();
    await waitFor(() =>
      expect(localStorage.getItem('changes:post-id')).not.toBeNull(),
    );
    expect(update).not.toHaveBeenCalled();

    // Back later: the changes are there, until they are cancelled
    openApp('/post-id');
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    expect(
      await screen.findByText('Changes not published yet'),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue(
      'Hello world!',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    expect(await screen.findByRole('textbox', { name: 'Title' })).toHaveValue(
      'Hello world',
    );
    expect(localStorage.getItem('changes:post-id')).toBeNull();
  });
});

describe('likes, follows and missing articles', () => {
  test('liking while logged out goes to login without calling the API', async () => {
    openApp('/post-id');
    const title = await screen.findByText('Hello world');
    const likeButton = title.parentElement.querySelector('button');
    // React Router ignores navigation until its effects have run, so retry
    await waitFor(async () => {
      await userEvent.click(likeButton);
      expect(screen.getByText('Welcome Back.')).toBeInTheDocument();
    });
    expect(userAxios.put).not.toHaveBeenCalled();
  });

  test('a like shows at once, without a loading screen, and only counts once', async () => {
    localStorage.setItem('token', 'valid');
    let answer;
    const like = vi.fn(() => new Promise((resolve) => (answer = resolve)));
    api['PUT /dashboard/article/like'] = like;
    openApp('/post-id');
    await screen.findByRole('button', { name: 'Follow' });
    const count = screen.getByText('0');
    const button = count.parentElement.querySelector('button');
    await userEvent.dblClick(button);
    expect(count).toHaveTextContent('1');
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
    expect(like).toHaveBeenCalledTimes(1);

    await act(async () =>
      answer({
        data: {
          userId: alice._id,
          article: { ...post, likes: [alice._id, 'someone-else'] },
        },
      }),
    );
    expect(count).toHaveTextContent('2');
  });

  test('a like that fails is taken back', async () => {
    localStorage.setItem('token', 'valid');
    api['PUT /dashboard/article/like'] = () => fail(500, 'Like failed');
    openApp('/post-id');
    await screen.findByRole('button', { name: 'Follow' });
    const count = screen.getByText('0');
    await userEvent.click(count.parentElement.querySelector('button'));
    expect(await screen.findByText('Like failed')).toBeInTheDocument();
    expect(count).toHaveTextContent('0');
  });

  test('following from the homepage updates the button', async () => {
    localStorage.setItem('token', 'valid');
    api['PUT /user/user/follow'] = () =>
      ok({ userId: alice._id, followId: bob._id, user: bob });
    openApp('/dashboard');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Follow' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Unfollow' }),
    ).toBeInTheDocument();
  });

  test('the homepage does not suggest following yourself', async () => {
    localStorage.setItem('token', 'valid');
    api['GET /public'] = () =>
      ok({ articles: [], users: [alice, bob], topics: [] });
    openApp('/dashboard');
    expect(await screen.findByText('bob')).toBeInTheDocument();
    expect(screen.queryByText('alice')).not.toBeInTheDocument();
  });

  test.each(['/post-id', '/some/unknown/page'])(
    '%s shows the "not found" page when there is nothing there',
    async (path) => {
      api['GET /dashboard/post-id'] = () => fail(404, 'Article not found');
      openApp(path);
      expect(
        await screen.findByRole('heading', { name: 'Page not found' }),
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(document.title).toBe('Page not found – Voice'),
      );
      expect(screen.queryByText('Loading')).not.toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Back to the homepage' }),
      ).toHaveAttribute('href', '/');
    },
  );

  test('an article that could not be loaded shows a message', async () => {
    api['GET /dashboard/post-id'] = () =>
      Promise.reject(new Error('Network Error'));
    openApp('/post-id');
    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument();
  });
});

describe('while stories are loading', () => {
  const pending = () => {
    let finish;
    const promise = new Promise((resolve) => {
      finish = (data) => resolve({ data });
    });
    return [() => promise, (data) => act(async () => finish(data))];
  };

  test('the homepage shows the hero first, and Loading below it', async () => {
    const [request, finish] = pending();
    api['GET /public'] = request;
    openApp('/home');
    const loading = await screen.findByText('Loading');
    const hero = screen.getByText('Tell the story.');
    expect(
      hero.compareDocumentPosition(loading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.queryByText(/Trending/)).not.toBeInTheDocument();

    await finish({ articles: [post], trending: [], users: [], topics: [] });
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.getByText(/Trending/)).toBeInTheDocument();
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
  });

  test.each([
    ['/home', false],
    ['/dashboard', true],
  ])('%s says when they could not be loaded', async (path, loggedIn) => {
    if (loggedIn) localStorage.setItem('token', 'valid');
    api['GET /public'] = () => fail(500, 'No database');
    openApp(path);
    expect(
      await screen.findByText(/The stories could not be loaded/),
    ).toBeInTheDocument();
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
  });

  test('a slow feed does not replace the one opened after it', async () => {
    localStorage.setItem('token', 'valid');
    const [request, finish] = pending();
    api['GET /public'] = request;
    api['GET /dashboard/following/alice-id'] = () =>
      ok({ articles: [{ ...post, _id: 'followed', title: 'Followed' }] });
    openApp('/dashboard');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Following' }),
    );
    expect(await screen.findByText('Followed')).toBeInTheDocument();

    await finish({ articles: [post], users: [bob], topics: [] });
    expect(screen.queryByText('Hello world')).not.toBeInTheDocument();
    expect(screen.getByText('Followed')).toBeInTheDocument();
    // The people to follow come with the first feed, and are still shown
    expect(screen.getByRole('button', { name: 'Follow' })).toBeInTheDocument();
  });
});

describe('showing more stories', () => {
  const second = { ...post, _id: 'second-id', title: 'Second page' };
  const firstPage = () =>
    ok({ articles: [post], nextCursor: 'c1', users: [], topics: [] });
  const more = () => screen.findByRole('button', { name: 'Show more' });

  test.each([
    ['/home', false],
    ['/dashboard', true],
  ])('%s adds the next page, until the last one', async (path, loggedIn) => {
    if (loggedIn) localStorage.setItem('token', 'valid');
    api['GET /public'] = firstPage;
    api['GET /dashboard/articles?cursor=c1'] = () =>
      ok({ articles: [second], nextCursor: null });
    openApp(path);
    await userEvent.click(await more());
    expect(await screen.findByText('Second page')).toBeInTheDocument();
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Show more' }),
    ).not.toBeInTheDocument();
  });

  test('the Following tab continues its own list', async () => {
    localStorage.setItem('token', 'valid');
    api['GET /dashboard/following/alice-id'] = firstPage;
    api['GET /dashboard/following/alice-id?cursor=c1'] = () =>
      ok({ articles: [second], nextCursor: null });
    openApp('/dashboard');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Following' }),
    );
    await userEvent.click(await more());
    expect(await screen.findByText('Second page')).toBeInTheDocument();
  });

  test('a page that arrives after changing tab is ignored', async () => {
    localStorage.setItem('token', 'valid');
    let finish;
    api['GET /public'] = firstPage;
    api['GET /dashboard/articles?cursor=c1'] = () =>
      new Promise((resolve) => {
        finish = () =>
          resolve({ data: { articles: [second], nextCursor: null } });
      });
    // Even when both lists end with the same story
    api['GET /dashboard/following/alice-id'] = firstPage;
    openApp('/dashboard');
    await userEvent.click(await more());
    await userEvent.click(screen.getByRole('button', { name: 'Following' }));
    await more();
    await act(async () => finish());
    expect(screen.queryByText('Second page')).not.toBeInTheDocument();
  });

  test('can be tried again after an error', async () => {
    api['GET /public'] = firstPage;
    openApp('/home');
    await userEvent.click(await more());
    expect(
      await screen.findByText('The stories could not be loaded. Try again.'),
    ).toBeInTheDocument();
    api['GET /dashboard/articles?cursor=c1'] = () =>
      ok({ articles: [second], nextCursor: null });
    await userEvent.click(await more());
    expect(await screen.findByText('Second page')).toBeInTheDocument();
  });
});

describe('design and accessibility', () => {
  test('trending articles are not repeated in the list below', async () => {
    const other = { ...post, _id: 'other-id', title: 'Another story' };
    api['GET /public'] = () =>
      ok({ articles: [other, post], trending: [post], users: [], topics: [] });
    openApp('/home');
    expect(await screen.findAllByText('Another story')).toHaveLength(1);
    expect(screen.getAllByText('Hello world')).toHaveLength(1);
  });

  test('form fields can be found by their label', async () => {
    const { unmount } = openApp('/login');
    for (const label of ['Your email', 'Password']) {
      expect(await screen.findByLabelText(label)).toBeRequired();
    }
    unmount();
    openApp('/signup');
    for (const label of [
      'Your email',
      'Your username',
      'Password',
      'Confirm Password',
    ]) {
      expect(await screen.findByLabelText(label)).toBeRequired();
    }
  });

  test('the Like button says what it does and whether it is on', async () => {
    localStorage.setItem('token', 'valid');
    api['PUT /dashboard/article/like'] = () =>
      ok({ article: { ...post, likes: [alice._id] }, userId: alice._id });
    openApp('/post-id');
    const button = await screen.findByRole('button', { name: 'Like' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  test('the browser tab is named after the page', async () => {
    openApp('/post-id');
    await screen.findByText('Hello world');
    await waitFor(() => expect(document.title).toBe('Hello world – Voice'));
    await userEvent.click(screen.getByRole('link', { name: 'Sign in' }));
    await waitFor(() => expect(document.title).toBe('Sign in – Voice'));
  });
});

describe('topics', () => {
  const art = { _id: 'art-id', name: 'Art' };
  const film = { _id: 'film-id', name: 'Film' };

  test('a topic on the homepage opens its articles', async () => {
    api['GET /public'] = () =>
      ok({ articles: [], users: [], topics: [art, film] });
    api['GET /dashboard/topic/film-id'] = () =>
      ok({ topic: { topic: film, articles: [post] } });
    openApp('/home');
    const link = await screen.findByRole('link', { name: 'Film' });
    await waitFor(async () => {
      await userEvent.click(link);
      expect(screen.queryByText('Tell the story.')).not.toBeInTheDocument();
    });
    expect(
      await screen.findByRole('heading', { name: 'Film' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.getByText('bob')).toBeInTheDocument();
  });

  test('writers choose topics, and readers see them', async () => {
    localStorage.setItem('token', 'valid');
    const own = { ...post, author: alice._id, topic: [film] };
    const others = ['Food', 'Music'].map((name) => ({ _id: name, name }));
    const update = vi.fn(() =>
      ok({ article: { ...own, topic: [film, art] }, message: null }),
    );
    api['GET /dashboard/topic'] = () => ok({ topics: [art, film, ...others] });
    api['GET /dashboard/post-id'] = () => ok({ article: own, user: alice });
    api['PUT /dashboard/post-id'] = update;
    openApp('/post-id');
    expect(await screen.findByRole('link', { name: 'Film' })).toHaveAttribute(
      'href',
      '/topic/film-id',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const button = (name) => screen.findByRole('button', { name });
    expect(await button('Film')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(await button('Art'));
    await userEvent.click(await button('Food'));
    expect(await button('Music')).toBeDisabled(); // three at most
    await userEvent.click(await button('Food'));
    expect(await button('Music')).toBeEnabled();

    await userEvent.click(await button('Update'));
    expect(
      await screen.findByRole('link', { name: 'Art' }),
    ).toBeInTheDocument();
    expect(update.mock.calls[0][0].getAll('topic')).toEqual([
      'film-id',
      'art-id',
    ]);
  });

  test('says when a topic has no articles, or does not exist', async () => {
    api['GET /dashboard/topic/art-id'] = () =>
      ok({ topic: { topic: art, articles: [] } });
    const page = openApp('/topic/art-id');
    expect(
      await screen.findByText('No stories about this topic yet.'),
    ).toBeInTheDocument();
    page.unmount();

    api['GET /dashboard/topic/gone'] = () => fail(404, 'Topic not found');
    openApp('/topic/gone');
    expect(await screen.findByText('Topic not found')).toBeInTheDocument();
  });
});

test('your stories can be filtered', async () => {
  localStorage.setItem('token', 'valid');
  const draft = {
    ...post,
    _id: 'draft-id',
    title: 'My draft',
    status: 'Draft',
  };
  api['GET /user/alice-id'] = () => ok({ ...alice, articles: [post, draft] });
  openApp('/dashboard/stories');
  await screen.findByText('My draft');
  expect(screen.getByText('Hello world')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /drafts/i }));
  expect(screen.getByText('My draft')).toBeInTheDocument();
  expect(screen.queryByText('Hello world')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /published/i }));
  expect(screen.getByText('Hello world')).toBeInTheDocument();
  expect(screen.queryByText('My draft')).not.toBeInTheDocument();
});

describe('search', () => {
  const searchFor = async (text) => {
    const input = await screen.findByLabelText('Search articles');
    await userEvent.clear(input);
    await userEvent.type(input, `${text}{enter}`);
  };

  test('shows matching articles from the dashboard search bar', async () => {
    localStorage.setItem('token', 'valid');
    api['GET /dashboard/search?q=C%2B%2B%20%26%20you'] = () =>
      ok({ articles: [{ ...post, _id: 'found', title: 'C++ & you' }] });
    openApp('/dashboard');
    await screen.findByText('Hello world');
    await searchFor('C++ & you');

    expect(
      await screen.findByText('Results for “C++ & you”'),
    ).toBeInTheDocument();
    expect(await screen.findByText('C++ & you')).toBeInTheDocument();
    expect(screen.queryByText('Hello world')).not.toBeInTheDocument();
  });

  test('works from a link and says when nothing matches', async () => {
    api['GET /dashboard/search?q=nothing'] = () => ok({ articles: [] });
    openApp('/search?q=nothing');
    expect(await screen.findByText(/No articles found/)).toBeInTheDocument();
    expect(screen.getByLabelText('Search articles')).toHaveValue('nothing');
  });

  test('the search box follows the back button', async () => {
    api['GET /dashboard/search?q=one'] = () => ok({ articles: [] });
    api['GET /dashboard/search?q=two'] = () => ok({ articles: [] });
    const BackButton = () => {
      const navigate = useNavigate();
      return <button onClick={() => navigate(-1)}>Back</button>;
    };
    render(
      <MemoryRouter initialEntries={['/search?q=one']}>
        <AuthContextProvider>
          <App />
          <BackButton />
        </AuthContextProvider>
      </MemoryRouter>,
    );
    await searchFor('two');
    await screen.findByText('Results for “two”');

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    await screen.findByText('Results for “one”');
    expect(screen.getByLabelText('Search articles')).toHaveValue('one');
  });

  test('ignores a slow response from an earlier search', async () => {
    let finishSlowSearch;
    api['GET /dashboard/search?q=slow'] = () =>
      new Promise((resolve) => {
        finishSlowSearch = () =>
          resolve({
            data: { articles: [{ ...post, title: 'Slow result' }] },
          });
      });
    api['GET /dashboard/search?q=fast'] = () =>
      ok({ articles: [{ ...post, title: 'Fast result' }] });
    openApp('/search?q=slow');
    await searchFor('fast');
    await screen.findByText('Fast result');

    await act(async () => finishSlowSearch());
    expect(screen.getByText('Fast result')).toBeInTheDocument();
    expect(screen.queryByText('Slow result')).not.toBeInTheDocument();
  });

  test('shows an error when the search fails', async () => {
    api['GET /dashboard/search?q=react'] = () =>
      Promise.reject(new Error('Network Error'));
    openApp('/search?q=react');
    expect(
      await screen.findByText('Something went wrong. Please try again.'),
    ).toBeInTheDocument();
  });
});
