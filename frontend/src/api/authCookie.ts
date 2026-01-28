import cookieClient from './cookieClient';
import type { ApiResponse } from './client';

export interface LoginData {
  phone: string;
  password: string;
}

export interface RegisterData {
  phone: string;
  password: string;
  nickname: string;
  email?: string;
}

export interface AuthResponse {
  code: number;
  message: string;
  data: {
    id: number;
    phone: string;
    email?: string;
    nickname: string;
    avatar: string;
    role: string;
    level?: number;
    points?: number;
  };
}

export const authCookieApi = {
  // 登录（使用Cookie）
  login: (data: LoginData): Promise<AuthResponse> => {
    return cookieClient.post('/auth/cookie/login', data);
  },

  // 注册（使用Cookie）
  register: (data: RegisterData): Promise<AuthResponse> => {
    return cookieClient.post('/auth/cookie/register', data);
  },

  // 登出（清除Cookie）
  logout: (): Promise<ApiResponse> => {
    return cookieClient.post('/auth/cookie/logout');
  },

  // 刷新Token
  refresh: (): Promise<ApiResponse> => {
    return cookieClient.post('/auth/cookie/refresh');
  },
};
