import apiClient from './client';
import type { ApiResponse, PaginatedResponse } from './client';
import type { Entry, User } from './types';

// Admin Types
export interface ReviewItem {
  id: number;
  type: 'new' | 'edit';
  entry: Entry;
  submitter: User;
  editSummary?: string;
  previousVersion?: number;
  createdAt: string;
}

export interface ReportItem {
  id: number;
  targetType: 'entry' | 'comment';
  targetId: number;
  reason: string;
  description?: string;
  reporter: User;
  status: 'pending' | 'processed' | 'dismissed';
  handledBy?: User;
  handleResult?: string;
  createdAt: string;
  handledAt?: string;
}

export interface AdminStats {
  totalEntries: number;
  totalUsers: number;
  totalComments: number;
  pendingReviews: number;
  pendingReports: number;
  todayNewEntries: number;
  todayNewUsers: number;
  weeklyActiveUsers: number;
}

export interface TrendData {
  date: string;
  entries: number;
  users: number;
  views: number;
}

export interface DistributionData {
  name: string;
  value: number;
}

export const adminApi = {
  // Statistics
  getStatistics: (): Promise<ApiResponse<AdminStats>> => {
    return apiClient.get('/admin/statistics');
  },

  getTrends: (params?: { startDate?: string; endDate?: string }): Promise<ApiResponse<TrendData[]>> => {
    return apiClient.get('/admin/statistics/trends', { params });
  },

  getDistribution: (type: 'category' | 'region' | 'solarTerm'): Promise<ApiResponse<DistributionData[]>> => {
    return apiClient.get('/admin/statistics/distribution', { params: { type } });
  },

  // Reviews
  getReviews: (params?: { type?: 'entry' | 'revision' | 'all'; page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<ReviewItem>>> => {
    return apiClient.get('/admin/reviews', { params });
  },

  getReviewDetail: (id: number): Promise<ApiResponse<ReviewItem>> => {
    return apiClient.get(`/admin/reviews/${id}`);
  },

  approveReview: (id: number, comment?: string): Promise<ApiResponse<void>> => {
    return apiClient.post(`/admin/reviews/${id}/approve`, { comment });
  },

  rejectReview: (id: number, reason: string): Promise<ApiResponse<void>> => {
    return apiClient.post(`/admin/reviews/${id}/reject`, { reason });
  },

  requestRevision: (id: number, feedback: string): Promise<ApiResponse<void>> => {
    return apiClient.post(`/admin/reviews/${id}/revision`, { feedback });
  },

  // Reports
  getReports: (params?: { status?: string; targetType?: string; page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<ReportItem>>> => {
    return apiClient.get('/admin/reports', { params });
  },

  getReportDetail: (id: number): Promise<ApiResponse<ReportItem>> => {
    return apiClient.get(`/admin/reports/${id}`);
  },

  handleReport: (id: number, data: { action: 'dismiss' | 'warn' | 'delete' | 'ban'; reason?: string }): Promise<ApiResponse<void>> => {
    return apiClient.post(`/admin/reports/${id}/handle`, data);
  },

  // Users
  getUsers: (params?: { keyword?: string; role?: string; status?: string; page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<User>>> => {
    // 后端参数名是 search
    const { keyword, ...rest } = params || {};
    return apiClient.get('/admin/users', { params: { search: keyword, ...rest } });
  },

  getUserDetail: (id: number): Promise<ApiResponse<User & { entries: Entry[]; recentActivity: unknown[] }>> => {
    return apiClient.get(`/admin/users/${id}`);
  },

  updateUserStatus: (id: number, status: 'active' | 'muted' | 'banned'): Promise<ApiResponse<void>> => {
    return apiClient.put(`/admin/users/${id}/status`, { status });
  },

  updateUserRole: (id: number, role: 'user' | 'reviewer' | 'admin'): Promise<ApiResponse<void>> => {
    return apiClient.put(`/admin/users/${id}/role`, { role });
  },
};
