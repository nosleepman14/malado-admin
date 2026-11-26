import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { auditApi } from './api';
import type { AuditLogsQueryParams } from './types';

export function useAuditLogsQuery(
  params: AuditLogsQueryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.auditLogs.list(params as Record<string, unknown>),
    enabled,
    queryFn: () => auditApi.list(params),
  });
}
