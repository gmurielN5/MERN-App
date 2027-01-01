import axios from 'axios';
import { getErrorMessage, getToken, removeToken } from '../util';

export const userAxios = axios.create();

const apiURL = process.env.REACT_APP_API_URL;

// interceptor to attach token on request
userAxios.interceptors.request.use(
  (request) => {
    let token = getToken('token');
    if (
      request.url.includes('user') ||
      request.url.includes('dashboard')
    ) {
      request.headers.Authorization = `Bearer ${token}`;
    }
    return request;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const Register = (user) => {
  return userAxios
    .post(`${apiURL}/signup`, user)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      return { message: getErrorMessage(error) };
    });
};

export const Login = async (user, dispatch) => {
  dispatch({ type: 'LOADING' });
  try {
    const response = await userAxios.post(`${apiURL}/login`, user);
    dispatch({
      type: 'USER_SUCCESS',
      payload: {
        user: response.data.user,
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

// Log the user back in from a stored token. Returns true when it is valid.
export const restoreSession = async (dispatch) => {
  try {
    const session = await userAxios.get(`${apiURL}/user/profile`);
    // The session only has basic fields; the app also needs articles, following...
    const profile = await userAxios.get(
      `${apiURL}/user/${session.data.user._id}`
    );
    dispatch({ type: 'USER_SUCCESS', payload: { user: profile.data } });
    return true;
  } catch (error) {
    if (error.response?.status === 401) removeToken('token');
    return false;
  }
};
