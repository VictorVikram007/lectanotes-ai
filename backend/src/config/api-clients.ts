// src/config/api-clients.ts
// Initialize API clients for external services (Whisper, Cerebras)

import axios from 'axios';
import { config } from './env';

export const whisperClient = axios.create({
  baseURL: 'https://api.openai.com/v1',
  headers: {
    'Authorization': `Bearer ${config.apis.openaiKey}`,
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export const cerebrasClient = axios.create({
  baseURL: 'https://api.cerebras.ai/v1',
  headers: {
    'Authorization': `Bearer ${config.apis.cerebrasKey}`,
    'Content-Type': 'application/json',
  },
  timeout: 35000,
});

// Add response interceptors for error handling
[whisperClient, cerebrasClient].forEach((client) => {
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error('[API Error]', {
        status: error.response?.status,
        message: error.response?.data?.error?.message || error.message,
      });
      return Promise.reject(error);
    }
  );
});

export default {
  whisperClient,
  cerebrasClient,
};
