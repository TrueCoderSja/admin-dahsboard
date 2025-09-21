// apiHooks.js
import { useCallback } from "react";
import axios from "axios";

// 🔹 Replace with your server IP or domain
const API_BASE = "http://127.0.0.1:3000/api"; 

// ✅ Function to set Authorization header
export function setAuthToken(token) {
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common["Authorization"];
  }
}

// ✅ POST Hook
export function useApiPost() {
  const post = useCallback(async (path, options = {}) => {
    try {
      const res = await axios.post(`${API_BASE}${path}`, options);
      return res.data;
    } catch (err) {
      console.error("POST error:", err);
      throw err;
    }
  }, []);

  return post;
}

// ✅ GET Hook
export function useApiGet() {
  const get = useCallback(async (path, params = {}) => {
    try {
      const res = await axios.get(`${API_BASE}${path}`, { params });
      return res.data;
    } catch (err) {
      console.error("GET error:", err);
      throw err;
    }
  }, []);

  return get;
}

// ✅ PUT Hook
export function useApiPut() {
  const put = useCallback(async (path, options = {}) => {
    try {
      const res = await axios.put(`${API_BASE}${path}`, options);
      return res.data;
    } catch (err) {
      console.error("PUT error:", err);
      throw err;
    }
  }, []);

  return put;
}
