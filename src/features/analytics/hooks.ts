import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { analyticsApi } from './api';
import type { AnalyticsQueryParams } from './types';

export function useAnalyticsDashboardQuery(params: AnalyticsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(
      params as Record<string, unknown>,
    ),
    queryFn: () => analyticsApi.getDashboard(params),
  });
}
