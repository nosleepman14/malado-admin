import type { UserRole } from '@/stores/useAuthStore';

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'TOGGLE_AVAILABILITY'
  | 'TOGGLE_ACTIVE'
  | 'UPLOAD_MEDIA'
  | 'DELETE_MEDIA'
  | 'STATUS_CHANGE'
  | 'PAYMENT_UPDATE'
  | 'REFUND'
  | 'MODERATE'
  | 'NOTIFY_WAITLIST';

export type AuditEntityType =
  | 'CATEGORY'
  | 'COLLECTION'
  | 'PRODUCT'
  | 'COFFRET'
  | 'PROMOTION'
  | 'PROMO_CODE'
  | 'WAITLIST'
  | 'MEDIA'
  | 'USER'
  | 'SETTINGS'
  | 'SHIPPING_ZONE'
  | 'LOCATION'
  | 'ORDER'
  | 'PAYMENT'
  | 'REVIEW';

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  actorRole: UserRole | null;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string | null;
  summary: string;
  before: unknown;
  after: unknown;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface AuditLogsQueryParams {
  actorRole?: UserRole | '';
  entityType?: AuditEntityType | '';
  action?: AuditAction | '';
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedAuditLogsResponse {
  items: AuditLogEntry[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
