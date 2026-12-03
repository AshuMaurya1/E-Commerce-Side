
import { api } from './api';

const handleError = (error) => {
  const message =
    error.response?.data?.message ||
    error.message ||
    'Something went wrong';

  throw new Error(message);
};

export const authService = {
  async login(payload) {
    try {
      const res = await api.post('/auth/login', payload);
      return res.data?.data ?? res.data;
    } catch (error) {
      handleError(error);
    }
  },

  async register(payload) {
    try {
      const res = await api.post('/auth/register', payload);
      return res.data?.data ?? res.data;
    } catch (error) {
      handleError(error);
    }
  },

  async refresh() {
    try {
      const res = await api.post('/auth/refresh');
      return res.data?.data ?? null;
    } catch (error) {
      handleError(error);
    }
  },

  async resetPassword(payload) {
    try {
      const res = await api.post('/auth/reset-password', payload);
      return res.data;
    } catch (error) {
      handleError(error);
    }
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      handleError(error);
    }
  },
};
