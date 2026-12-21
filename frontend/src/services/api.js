import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4500,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('bookbridge_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Checks if the live Spring Boot backend is reachable.
 * Never throws; returns true only if /listings responds cleanly.
 */
export async function checkBackendHealth() {
  if (!import.meta.env.VITE_API_BASE_URL && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return false;
  }
  try {
    await apiClient.get('/listings', { timeout: 2200 });
    return true;
  } catch {
    return false;
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
