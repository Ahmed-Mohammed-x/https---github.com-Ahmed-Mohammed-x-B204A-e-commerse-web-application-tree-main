import axios from "axios";

// Create axios instance
export const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

// Add a request interceptor to add the token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage (or wherever you store it)
    const token = localStorage.getItem("token");

    // If we have the token, add it to the Authorization header
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);