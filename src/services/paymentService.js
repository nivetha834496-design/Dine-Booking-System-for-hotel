import axios from 'axios';
import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/payments/`;

const getHeaders = () => {
  const token = localStorage.getItem('userToken');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const createOrder = async (orderData) => {
  const response = await axios.post(API_URL + 'order', orderData, getHeaders());
  return response.data;
};

const verifyPayment = async (verificationData) => {
  const response = await axios.post(API_URL + 'verify', verificationData, getHeaders());
  return response.data;
};

const paymentService = {
  createOrder,
  verifyPayment,
};

export default paymentService;
