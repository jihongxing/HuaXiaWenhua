import apiClient from './client';
import type { ApiResponse, PaginatedResponse } from './client';

export type ParticipationType = 'participated' | 'witnessed' | 'heard';

export interface Participation {
  id: number;
  type: ParticipationType;
  year?: number;
  note?: string;
  user: {
    id: number;
    nickname: string;
    avatar?: string;
  };
  province?: string;
  createdAt: string;
}

export interface ParticipationStats {
  participated: number;
  witnessed: number;
  heard: number;
  total: number;
}

export interface HeritageDetails {
  entryId: number;
  manualHeritageStatus: string;
  manualParticipantScale: string;
  manualDuration: string;
  manualProtectionLevel: string;
  computedHeritageStatus: string;
  computedScale: string;
  computedDuration: string;
  algorithmConfidence: number;
  lastComputedAt: string;
  stats: {
    participatedCount: number;
    witnessedCount: number;
    heardCount: number;
    contributorProvinceCount: number;
    latestParticipationYear: number;
    recentEditCount: number;
    recentMediaCount: number;
  };
  participationStats: { type: string; count: string }[];
  yearDistribution: { year: number; count: string }[];
  regionDistribution: { provinceName: string; count: string }[];
}

export const participationApi = {
  // 添加参与记录
  addParticipation: (data: {
    entryId: number;
    type: ParticipationType;
    year?: number;
    note?: string;
  }): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.post('/participation', data);
  },

  // 删除参与记录
  removeParticipation: (entryId: number): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.delete(`/participation/${entryId}`);
  },

  // 获取我的参与记录
  getMyParticipation: (entryId: number): Promise<ApiResponse<Participation | null>> => {
    return apiClient.get(`/participation/my/${entryId}`);
  },

  // 获取条目参与统计
  getStats: (entryId: number): Promise<ApiResponse<ParticipationStats>> => {
    return apiClient.get(`/participation/stats/${entryId}`);
  },

  // 获取参与者列表
  getParticipants: (
    entryId: number,
    params?: { type?: ParticipationType; page?: number; pageSize?: number }
  ): Promise<ApiResponse<PaginatedResponse<Participation>>> => {
    return apiClient.get(`/participation/list/${entryId}`, { params });
  },

  // 获取传承状态详情
  getHeritageDetails: (entryId: number): Promise<ApiResponse<HeritageDetails>> => {
    return apiClient.get(`/participation/heritage/${entryId}`);
  },
};
