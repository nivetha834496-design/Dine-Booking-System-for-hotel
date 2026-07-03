import axios from 'axios';
import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/reservations/`;

const getHeaders = () => {
  const token = localStorage.getItem('userToken');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const createReservation = async (reservationData) => {
  const response = await axios.post(API_URL, reservationData, getHeaders());
  return response.data;
};

const getUserReservations = async () => {
  const response = await axios.get(API_URL + 'user', getHeaders());
  return response.data;
};

const getRestaurantReservations = async (restaurantId) => {
  const response = await axios.get(API_URL + `restaurant/${restaurantId}`, getHeaders());
  return response.data;
};

const updateReservationStatus = async (id, status) => {
  const response = await axios.put(API_URL + `${id}/status`, { status }, getHeaders());
  return response.data;
};

const cancelReservation = async (id) => {
  const response = await axios.post(API_URL + `${id}/cancel`, {}, getHeaders());
  return response.data;
};

const bookingService = {
  createReservation,
  getUserReservations,
  getRestaurantReservations,
  updateReservationStatus,
  cancelReservation,
};

export default bookingService;
