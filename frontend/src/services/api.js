import axios from 'axios';

const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const handleResponse = (response) => response.data;

const handleError = (error) => {
  if (error.response) {
    throw error.response.data;
  }
  throw {
    success: false,
    message: 'Network error',
    data: null,
  };
};

export const createAccount = async (payload) => {
  try {
    const res = await apiClient.post('/accounts/create', payload);
    return handleResponse(res);
  } catch (err) {
    handleError(err);
  }
};

export const getAccounts = async () => {
  try {
    const res = await apiClient.get('/accounts');
    return handleResponse(res);
  } catch (err) {
    handleError(err);
  }
};

export const deposit = async (payload) => {
  try {
    const res = await apiClient.post('/accounts/deposit', payload);
    return handleResponse(res);
  } catch (err) {
    handleError(err);
  }
};

export const withdraw = async (payload) => {
  try {
    const res = await apiClient.post('/accounts/withdraw', payload);
    return handleResponse(res);
  } catch (err) {
    handleError(err);
  }
};

export const transfer = async (payload) => {
  try {
    const res = await apiClient.post('/accounts/transfer', payload);
    return handleResponse(res);
  } catch (err) {
    handleError(err);
  }
};


