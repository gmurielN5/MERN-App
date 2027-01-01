import { userAxios } from './AuthService';
import { getErrorMessage } from '../util';

const apiURL = import.meta.env.VITE_API_URL;

// GET REQUEST : '/public' get all articles
export const listNewsFeed = async (dispatch) => {
  dispatch({ type: 'LOADING_FEED', payload: 'newsfeeds' });
  try {
    const response = await userAxios.get(`${apiURL}/public`);
    dispatch({
      type: 'GET_INITIAL_CONTENT_SUCCESS',
      payload: {
        feed: 'newsfeeds',
        articles: response.data.articles,
        nextCursor: response.data.nextCursor,
        trending: response.data.trending,
        users: response.data.users,
        topics: response.data.topics,
      },
    });
  } catch {
    dispatch({ type: 'FEED_FAILED', payload: 'newsfeeds' });
  }
};

// GET : '/dashboard/feed/:userId' get news feed by user
export const listFollowing = async (userId, dispatch) => {
  dispatch({ type: 'LOADING_FEED', payload: 'following' });
  try {
    const response = await userAxios.get(
      `${apiURL}/dashboard/following/${userId}`,
    );

    dispatch({
      type: 'GET_CONTENT_SUCCESS',
      payload: {
        feed: 'following',
        articles: response.data.articles,
        nextCursor: response.data.nextCursor,
      },
    });
  } catch {
    dispatch({ type: 'FEED_FAILED', payload: 'following' });
  }
};

// The pages after the first. They return { articles, nextCursor }
export const getMoreArticles = async (cursor) => {
  const response = await userAxios.get(
    `${apiURL}/dashboard/articles?cursor=${cursor}`,
  );
  return response.data;
};

export const getMoreFollowing = async (userId, cursor) => {
  const response = await userAxios.get(
    `${apiURL}/dashboard/following/${userId}?cursor=${cursor}`,
  );
  return response.data;
};

// GET : '/dashboard/search' published articles matching a text
export const searchArticles = async (query) => {
  const response = await userAxios.get(
    `${apiURL}/dashboard/search?q=${encodeURIComponent(query)}`,
  );
  return response.data.articles;
};

// add article
export const addPost = async (userId, newitem, dispatch) => {
  dispatch({ type: 'LOADING' });
  try {
    const response = await userAxios.post(
      `${apiURL}/dashboard/${userId}`,
      newitem,
    );
    dispatch({
      type: 'ADD_CONTENT_SUCCESS',
      payload: {
        article: response.data.article,
        message: response.data.message,
      },
    });
    return response;
  } catch (error) {
    dispatch({
      type: 'ERROR_MSG',
      payload: getErrorMessage(error),
    });
  }
};

// POST : '/dashboard/article/image' returns the address of the uploaded image
export const uploadImage = async (file, dispatch) => {
  const formdata = new FormData();
  formdata.append('image', file);
  try {
    const response = await userAxios.post(
      `${apiURL}/dashboard/article/image`,
      formdata,
    );
    return response.data.url;
  } catch (error) {
    dispatch({ type: 'ERROR_MSG', payload: getErrorMessage(error) });
  }
};

// Saves a draft in the background: no loading screen and no message.
// Throws when it fails. Returns the saved article.
export const autosaveDraft = async ({ _id, userId }, formdata, dispatch) => {
  const response = _id
    ? await userAxios.put(`${apiURL}/dashboard/${_id}`, formdata)
    : await userAxios.post(`${apiURL}/dashboard/${userId}`, formdata);
  const { article } = response.data;
  dispatch({
    type: _id ? 'EDIT_CONTENT_SUCCESS' : 'ADD_CONTENT_SUCCESS',
    payload: { id: article._id, article, message: null },
  });
  return article;
};

// Update article
export const updatePost = async (articleId, newInput, dispatch) => {
  dispatch({
    type: 'LOADING',
  });
  try {
    const response = await userAxios.put(
      `${apiURL}/dashboard/${articleId}`,
      newInput,
    );
    dispatch({
      type: 'EDIT_CONTENT_SUCCESS',
      payload: {
        id: response.data.article._id,
        article: response.data.article,
        message: response.data.message,
      },
    });
    return response;
  } catch (error) {
    dispatch({
      type: 'ERROR_MSG',
      payload: getErrorMessage(error),
    });
  }
};

// Delete article
export const deletePost = async (articleId, dispatch) => {
  dispatch({
    type: 'LOADING',
  });
  try {
    const response = await userAxios.delete(`${apiURL}/dashboard/${articleId}`);
    dispatch({
      type: 'DELETE_CONTENT_SUCCESS',
      payload: response.data.article._id,
    });
  } catch (error) {
    dispatch({
      type: 'ERROR_MSG',
      payload: getErrorMessage(error),
    });
  }
};

// Add likes
export const addLike = async (userId, articleId, dispatch) => {
  try {
    const response = await userAxios.put(`${apiURL}/dashboard/article/like`, {
      userId: userId,
      articleId: articleId,
    });
    dispatch({
      type: 'ADD_LIKE',
      payload: {
        userId: response.data.userId,
        id: response.data.article._id,
        article: response.data.article,
      },
    });
    return response;
  } catch (error) {
    dispatch({
      type: 'ERROR',
      payload: getErrorMessage(error),
    });
  }
};

// Unlikes
export const unLike = async (userId, articleId, dispatch) => {
  try {
    const response = await userAxios.put(`${apiURL}/dashboard/article/unlike`, {
      userId: userId,
      articleId: articleId,
    });
    dispatch({
      type: 'REMOVE_LIKE',
      payload: {
        userId: response.data.userId,
        id: response.data.article._id,
        article: response.data.article,
      },
    });
    return response;
  } catch (error) {
    dispatch({
      type: 'ERROR',
      payload: getErrorMessage(error),
    });
  }
};
