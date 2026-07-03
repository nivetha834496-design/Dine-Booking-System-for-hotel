import axios from 'axios';
import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/restaurants/`;

const getRestaurants = async (filters = {}) => {
  const { location, cuisine, rating, search } = filters;
  const queryParams = [];
  if (location) queryParams.push(`location=${encodeURIComponent(location)}`);
  if (cuisine) queryParams.push(`cuisine=${encodeURIComponent(cuisine)}`);
  if (rating) queryParams.push(`rating=${encodeURIComponent(rating)}`);
  if (search) queryParams.push(`search=${encodeURIComponent(search)}`);

  const queryStr = queryParams.length ? `?${queryParams.join('&')}` : '';
  const response = await axios.get(API_URL + queryStr);
  return response.data;
};

const getRestaurant = async (id) => {
  const response = await axios.get(API_URL + id);
  return response.data;
};

const restaurantService = {
  getRestaurants,
  getRestaurant,
};

export default restaurantService;
