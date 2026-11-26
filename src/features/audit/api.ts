import { apiClient } from '@/lib/api-client';
import type {
  AuditLogEntry,
  AuditLogsQueryParams,
  PaginatedAuditLogsResponse,
} from './types';

function cleanParams(params: AuditLogsQueryParams): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (params.actorRole) out.actorRole = params.actorRole;
  if (params.entityType) out.entityType = params.entityType;
  if (params.action) out.action = params.action;
  if (params.from) {
    out.from = params.from.includes('T')
      ? params.from
      : `${params.from}T00:00:00.000Z`;
  }
  if (params.to) {
    out.to = params.to.includes('T')
      ? params.to
      : `${params.to}T23:59:59.999Z`;
  }
  out.page = params.page ?? 1;
  out.limit = params.limit ?? 20;
  return out;
}

export const auditApi = {
  list: (params: AuditLogsQueryParams = {}) =>
    apiClient.get<PaginatedAuditLogsResponse>('/audit-logs', {
      params: cleanParams(params),
    }),
  one: (id: string) => apiClient.get<AuditLogEntry>(`/audit-logs/${id}`),
};
