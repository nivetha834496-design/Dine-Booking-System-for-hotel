import axios from 'axios';
import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/waitlist/`;

const getHeaders = () => {
  const token = localStorage.getItem('userToken');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const joinWaitlist = async (waitlistData) => {
  const response = await axios.post(API_URL + 'join', waitlistData, getHeaders());
  return response.data;
};

const getUserWaitlists = async () => {
  const response = await axios.get(API_URL + 'user', getHeaders());
  return response.data;
};

const getRestaurantWaitlist = async (restaurantId) => {
  const response = await axios.get(API_URL + `restaurant/${restaurantId}`, getHeaders());
  return response.data;
};

const notifyWaitlistedUser = async (id) => {
  const response = await axios.post(API_URL + `${id}/notify`, {}, getHeaders());
  return response.data;
};

const waitlistService = {
  joinWaitlist,
  getUserWaitlists,
  getRestaurantWaitlist,
  notifyWaitlistedUser,
};

export default waitlistService;
