import apiClient from './client';
import type { ApiResponse } from './client';
import type { SolarTerm, Category, Region } from './types';

export const baseDataApi = {
  // Solar Terms
  getSolarTerms: (): Promise<ApiResponse<SolarTerm[]>> => {
    return apiClient.get('/solar-terms');
  },

  getCurrentSolarTerm: (): Promise<ApiResponse<{ current: SolarTerm; next: SolarTerm }>> => {
    return apiClient.get('/solar-terms/current');
  },

  getSolarTermById: (id: number): Promise<ApiResponse<SolarTerm>> => {
    return apiClient.get(`/solar-terms/${id}`);
  },

  // Regions
  getRegions: (params?: { parentId?: number; level?: number }): Promise<ApiResponse<Region[]>> => {
    return apiClient.get('/regions', { params });
  },

  getRegionTree: (): Promise<ApiResponse<Region[]>> => {
    return apiClient.get('/regions/tree');
  },

  getRegionById: (id: number): Promise<ApiResponse<Region>> => {
    return apiClient.get(`/regions/${id}`);
  },

  // Categories
  getCategories: (): Promise<ApiResponse<Category[]>> => {
    return apiClient.get('/categories');
  },

  getCategoryById: (id: number): Promise<ApiResponse<Category>> => {
    return apiClient.get(`/categories/${id}`);
  },
};
