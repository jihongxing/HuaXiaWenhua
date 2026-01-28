import apiClient from './client';
import type { ApiResponse } from './client';
import type { LoginRequest, RegisterRequest, AuthResponse } from './types';

export const authApi = {
  // Register
  register: (data: RegisterRequest): Promise<ApiResponse<AuthResponse>> => {
    return apiClient.post('/auth/register', data);
  },

  // Login
  login: (data: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    return apiClient.post('/auth/login', data);
  },

  // Logout
  logout: (): Promise<ApiResponse<void>> => {
    return apiClient.post('/auth/logout');
  },

  // Refresh token
  refreshToken: (): Promise<ApiResponse<{ token: string; expiresIn: number }>> => {
    return apiClient.post('/auth/refresh');
  },

  // Forgot password
  forgotPassword: (phone: string): Promise<ApiResponse<void>> => {
    return apiClient.post('/auth/forgot-password', { phone });
  },

  // Reset password
  resetPassword: (token: string, password: string): Promise<ApiResponse<void>> => {
    return apiClient.post('/auth/reset-password', { token, password });
  },
};
