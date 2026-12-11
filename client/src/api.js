import axios from "axios";

// In development CRA proxies "/api" to http://localhost:5000 (see "proxy" in package.json).
// In production set REACT_APP_API_URL to your deployed API, e.g. https://inkedinsights-api.onrender.com/api
const baseURL = (process.env.REACT_APP_API_URL || "/api").replace(/\/$/, "");

export const TOKEN_KEY = "inkedinsights_token";

const api = axios.create({ baseURL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) onUnauthorized();
    return Promise.reject(err);
  }
);

export const errorMessage = (err, fallback = "Something went wrong") => {
  if (axios.isCancel(err)) return null;
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === "ECONNABORTED") return "The server took too long to respond";
  if (!err.response) return "Can't reach the server. Check your connection and try again.";
  return fallback;
};

export default api;
