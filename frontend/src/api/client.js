import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

/** Attach the JWT to every outgoing request. */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sr_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** If the token ever goes stale, log out cleanly instead of showing a broken page. */
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('sr_token');
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** Turns any axios error into a message we can show the user. */
export const errorMessage = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong.';

/** Field-level validation errors coming back from express-validator. */
export const fieldErrors = (err) => err?.response?.data?.errors || {};

export default api;
