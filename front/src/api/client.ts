import axios from 'axios';
import { initDataRaw } from '@telegram-apps/sdk-react';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  try {
    const rawData = initDataRaw();
    if (rawData) {
      config.headers['X-Telegram-Init-Data'] = rawData;
    }
  } catch {
    // Outside Telegram context — no init data available
  }
  return config;
});

export default apiClient;
