import axios from 'axios';
import { userAxios } from './AuthService';

const apiURL = import.meta.env.VITE_API_URL;

export const getTopicList = () => {
  return axios
    .get(`${apiURL}/dashboard/topic`)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      return error.response.data;
    });
};

export const getTopic = async (id) => {
  const response = await userAxios.get(`${apiURL}/dashboard/topic/${id}`);
  return response.data.topic; // { topic, articles }
};

export const postTopic = (newTopic) => {
  return userAxios
    .post(`${apiURL}/dashboard/topic/create`, { name: newTopic })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      return error.response.data;
    });
};
