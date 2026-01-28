import axios from 'axios';
import type { AxiosInstance, AxiosError } from 'axios';
import type { ApiResponse } from './client';

// Cookie版本的API客户端
const cookieClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 重要：允许发送Cookie
});

// Request interceptor
cookieClient.interceptors.request.use(
  (config) => {
    // Cookie会自动发送，无需手动添加
    // 可以添加CSRF Token
    const csrfToken = sessionStorage.getItem('csrf_token');
    if (csrfToken && config.headers) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
cookieClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error: AxiosError<ApiResponse>) => {
    const { response, config } = error;
    
    if (response) {
      const { status, data } = response;
      
      switch (status) {
        case 401:
          console.warn('API returned 401 Unauthorized for:', config?.url);
          // Cookie过期，可以尝试刷新
          break;
        case 403:
          console.error('No permission');
          break;
        case 404:
          console.error('Resource not found');
          break;
        case 429:
          console.error('Too many requests');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error(data?.message || 'Unknown error');
      }
    } else {
      console.error('Network error');
    }
    
    return Promise.reject(error);
  }
);

export default cookieClient;
