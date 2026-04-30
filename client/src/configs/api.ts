import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL || "http://localhost:3000",
  withCredentials: true/* cause we will send the sessions over http requests */
});

export default api;

/* this is used to make a api call */