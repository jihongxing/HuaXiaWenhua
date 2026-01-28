import apiClient from './client';
import type { ApiResponse, PaginatedResponse } from './client';

export type MediaType = 'image' | 'video' | 'audio';

export interface Media {
  id: number;
  entryId: number;
  type: MediaType;
  url: string;
  thumbnailUrl?: string;
  title?: string;
  description?: string;
  fileSize?: number;
  width?: number;
  height?: number;
  duration?: number;
  uploader?: {
    id: number;
    nickname: string;
    avatar?: string;
  };
  createdAt: string;
}

export const mediaApi = {
  // 上传媒体文件
  upload: (entryId: number, file: File, data?: { title?: string; description?: string }): Promise<ApiResponse<Media>> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('entryId', String(entryId));
    if (data?.title) formData.append('title', data.title);
    if (data?.description) formData.append('description', data.description);
    
    // 不设置 Content-Type，让浏览器自动设置 multipart/form-data 和 boundary
    return apiClient.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // 获取条目的媒体列表
  getByEntry: (entryId: number, type?: MediaType): Promise<ApiResponse<Media[]>> => {
    return apiClient.get(`/media/entry/${entryId}`, { params: { type } });
  },

  // 删除媒体
  delete: (id: number): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/media/${id}`);
  },

  // 更新媒体信息
  update: (id: number, data: { title?: string; description?: string }): Promise<ApiResponse<Media>> => {
    return apiClient.put(`/media/${id}`, data);
  },

  // 设置为封面
  setAsCover: (id: number): Promise<ApiResponse<void>> => {
    return apiClient.post(`/media/${id}/set-cover`);
  },
};
