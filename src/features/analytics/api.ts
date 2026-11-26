import { apiClient } from '@/lib/api-client';
import type {
  AnalyticsQueryParams,
  DashboardAnalyticsResponse,
} from './types';

export const analyticsApi = {
  getDashboard: (params: AnalyticsQueryParams = {}) => {
    const clean: Record<string, string> = {};
    if (params.from) clean.from = params.from;
    if (params.to) clean.to = params.to;
    return apiClient.get<DashboardAnalyticsResponse>('/analytics/dashboard', {
      params: clean,
    });
  },
};
