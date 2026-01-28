import apiClient from './client';
import type { ApiResponse, PaginatedResponse } from './client';
import type { Entry, Comment } from './types';

export interface EntryListParams {
  keyword?: string;
  solarTermId?: number;
  provinceId?: number;
  cityId?: number;
  countyId?: number;
  townId?: number;
  categoryId?: number;
  heritageStatus?: string;
  sortBy?: 'heat' | 'approval' | 'newest' | 'views';
  page?: number;
  pageSize?: number;
}

export interface CreateEntryData {
  title: string;
  categoryId: number;
  aliases?: string[];
  summary?: string;
  solarTermId?: number;
  lunarDate?: string;
  duration?: string;
  frequency?: string;
  provinceId?: number;
  cityId?: number;
  countyId?: number;
  townId?: number;
  specificLocation?: string;
  latitude?: number;
  longitude?: number;
  subCategoryId?: number;
  description?: string;
  process?: { step: number; title: string; content: string }[];
  culturalMeaning?: string;
  historicalOrigin?: string;
  relatedLegends?: string;
  taboos?: string;
  sources?: { type: string; content: string }[];
  heritageStatus?: string;
  lastHeldYear?: number;
  participantScale?: string;
  protectionLevel?: string;
  coverImageId?: number;
  mediaIds?: number[];
  tagNames?: string[];
}

export const entryApi = {
  // Get entry list
  getEntries: (params?: EntryListParams): Promise<ApiResponse<PaginatedResponse<Entry>>> => {
    return apiClient.get('/entries', { params });
  },

  // Get entry detail
  getEntry: (id: number): Promise<ApiResponse<Entry>> => {
    return apiClient.get(`/entries/${id}`);
  },

  // Create entry
  createEntry: (data: CreateEntryData): Promise<ApiResponse<{ id: number; reviewStatus: string }>> => {
    return apiClient.post('/entries', data);
  },

  // Update entry
  updateEntry: (id: number, data: CreateEntryData & { editSummary?: string }): Promise<ApiResponse<{ id: number; version: number; reviewStatus: string }>> => {
    return apiClient.put(`/entries/${id}`, data);
  },

  // Delete entry
  deleteEntry: (id: number): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/entries/${id}`);
  },

  // Get entry revisions
  getRevisions: (id: number, params?: { page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<unknown>>> => {
    return apiClient.get(`/entries/${id}/revisions`, { params });
  },

  // Vote entry
  vote: (id: number, voteType: 1 | -1): Promise<ApiResponse<{ upvoteCount: number; downvoteCount: number; approvalRate: number; userVote: number }>> => {
    return apiClient.post(`/entries/${id}/vote`, { voteType });
  },

  // Cancel vote
  cancelVote: (id: number): Promise<ApiResponse<{ upvoteCount: number; downvoteCount: number; approvalRate: number; userVote: null }>> => {
    return apiClient.delete(`/entries/${id}/vote`);
  },

  // Favorite entry
  addFavorite: (id: number): Promise<ApiResponse<{ favorited: boolean; favoriteCount: number }>> => {
    return apiClient.post(`/entries/${id}/favorite`);
  },

  // Cancel favorite
  removeFavorite: (id: number): Promise<ApiResponse<{ favorited: boolean; favoriteCount: number }>> => {
    return apiClient.delete(`/entries/${id}/favorite`);
  },

  // Report entry
  report: (id: number, reason: string, description?: string): Promise<ApiResponse<void>> => {
    return apiClient.post(`/entries/${id}/report`, { reason, description });
  },

  // Get entry comments
  getComments: (id: number, params?: { sortBy?: 'newest' | 'hot'; page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<Comment>>> => {
    return apiClient.get(`/entries/${id}/comments`, { params });
  },

  // Create comment
  createComment: (id: number, data: { content: string; parentId?: number; replyToUserId?: number }): Promise<ApiResponse<Comment>> => {
    return apiClient.post(`/entries/${id}/comments`, data);
  },

  // Delete comment
  deleteComment: (commentId: number): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/comments/${commentId}`);
  },

  // Like comment
  likeComment: (commentId: number): Promise<ApiResponse<{ likeCount: number }>> => {
    return apiClient.post(`/comments/${commentId}/like`);
  },

  // Unlike comment
  unlikeComment: (commentId: number): Promise<ApiResponse<{ likeCount: number }>> => {
    return apiClient.delete(`/comments/${commentId}/like`);
  },

  // Get hot entries
  getHotEntries: (period?: 'week' | 'month' | 'year', limit?: number): Promise<ApiResponse<Entry[]>> => {
    return apiClient.get('/entries/hot', { params: { period, limit } });
  },

  // Get entries by solar term
  getEntriesBySolarTerm: (solarTermId: number, params?: { page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<Entry>>> => {
    return apiClient.get(`/entries/by-solar-term/${solarTermId}`, { params });
  },

  // Get lunar festivals (entries with lunar dates)
  getLunarFestivals: (params?: { page?: number; pageSize?: number }): Promise<ApiResponse<PaginatedResponse<Entry & { lunarDate: string; timeType: string }>>> => {
    return apiClient.get('/entries/lunar-festivals', { params });
  },

  // Get nearby entries based on IP location
  getNearbyEntries: (limit?: number): Promise<ApiResponse<{
    located: boolean;
    provinceName: string | null;
    provinceId: number | null;
    entries: Entry[];
  }>> => {
    return apiClient.get('/entries/nearby', { params: { limit } });
  },

  // Get entries by province
  getEntriesByProvince: (provinceId: number, limit?: number): Promise<ApiResponse<Entry[]>> => {
    return apiClient.get(`/entries/by-province/${provinceId}`, { params: { limit } });
  },
};
