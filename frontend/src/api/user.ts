import apiClient from './client';
import type { ApiResponse, PaginatedResponse } from './client';
import type { User, Entry, Notification } from './types';

export const userApi = {
  // Get current user info
  getMe: (): Promise<ApiResponse<User>> => {
    return apiClient.get('/users/me');
  },

  // Update user info
  updateMe: (data: Partial<User>): Promise<ApiResponse<User>> => {
    return apiClient.put('/users/me', data);
  },

  // Update avatar
  updateAvatar: (file: File): Promise<ApiResponse<{ avatar: string }>> => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Update password
  updatePassword: (oldPassword: string, newPassword: string): Promise<ApiResponse<void>> => {
    return apiClient.put('/users/me/password', { oldPassword, newPassword });
  },

  // Get user public info
  getUser: (id: number): Promise<ApiResponse<User>> => {
    return apiClient.get(`/users/${id}`);
  },

  // Get my entries
  getMyEntries: (params?: {
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<PaginatedResponse<Entry>>> => {
    return apiClient.get('/users/me/entries', { params });
  },

  // Get my favorites
  getMyFavorites: (params?: {
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<PaginatedResponse<Entry>>> => {
    return apiClient.get('/users/me/favorites', { params });
  },

  // Get my notifications
  getMyNotifications: (params?: {
    isRead?: boolean;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<PaginatedResponse<Notification> & { unreadCount: number }>> => {
    return apiClient.get('/users/me/notifications', { params });
  },

  // Mark notifications as read
  markNotificationsRead: (ids?: number[]): Promise<ApiResponse<void>> => {
    return apiClient.put('/users/me/notifications/read', { ids });
  },
};
