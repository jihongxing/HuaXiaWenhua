import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

// API Response Type
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// Pagination Response Type
export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// 从 zustand store 或旧存储获取 token 的函数
const getToken = (): string | null => {
  try {
    // 优先从 zustand persist storage 获取
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      const token = parsed?.state?.token;
      if (token) return token;
    }
    
    // 兼容：从 login 时同步写入的备份获取
    const accessToken = localStorage.getItem('access_token');
    if (accessToken) return accessToken;
    
    const authToken = localStorage.getItem('auth_token');
    if (authToken) return authToken;
    
  } catch (e) {
    console.error('Failed to parse auth storage:', e);
  }
  return null;
};

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 从 zustand persist storage 获取 token
    const token = getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error: AxiosError<ApiResponse>) => {
    const { response, config } = error;
    
    if (response) {
      const { status, data } = response;
      
      switch (status) {
        case 401:
          // 不自动登出，让组件自己处理
          // 只在控制台记录警告
          console.warn('API returned 401 Unauthorized for:', config?.url);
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

export default apiClient;
