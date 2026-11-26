import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { UserRole } from '@/stores/useAuthStore';
import type {
  AuditAction,
  AuditEntityType,
  AuditLogsQueryParams,
} from '../types';

const ENTITY_TYPES: AuditEntityType[] = [
  'ORDER',
  'PAYMENT',
  'SHIPPING_ZONE',
  'LOCATION',
  'SETTINGS',
  'REVIEW',
  'PRODUCT',
  'COFFRET',
  'CATEGORY',
  'COLLECTION',
  'PROMOTION',
  'PROMO_CODE',
  'WAITLIST',
  'MEDIA',
  'USER',
];

const ACTIONS: AuditAction[] = [
  'CREATE',
  'UPDATE',
  'DELETE',
  'STATUS_CHANGE',
  'PAYMENT_UPDATE',
  'REFUND',
  'MODERATE',
  'NOTIFY_WAITLIST',
  'TOGGLE_AVAILABILITY',
  'TOGGLE_ACTIVE',
  'UPLOAD_MEDIA',
  'DELETE_MEDIA',
];

interface AuditFiltersBarProps {
  filters: AuditLogsQueryParams;
  onChange: (next: AuditLogsQueryParams) => void;
  onReset: () => void;
}

export function AuditFiltersBar({
  filters,
  onChange,
  onReset,
}: AuditFiltersBarProps) {
  return (
    <div className="luxe-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="space-y-1">
        <Label className="text-xs">Rôle acteur</Label>
        <Select
          value={filters.actorRole || 'ALL'}
          onValueChange={(v) =>
            onChange({
              ...filters,
              actorRole: v === 'ALL' ? '' : (v as UserRole),
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous</SelectItem>
            <SelectItem value="ADMIN">ADMIN</SelectItem>
            <SelectItem value="AGENT">AGENT</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Ressource</Label>
        <Select
          value={filters.entityType || 'ALL'}
          onValueChange={(v) =>
            onChange({
              ...filters,
              entityType: v === 'ALL' ? '' : (v as AuditEntityType),
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Toutes</SelectItem>
            {ENTITY_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Action</Label>
        <Select
          value={filters.action || 'ALL'}
          onValueChange={(v) =>
            onChange({
              ...filters,
              action: v === 'ALL' ? '' : (v as AuditAction),
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Toutes</SelectItem>
            {ACTIONS.map((a) => (
              <SelectItem key={a} value={a}>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="audit-from" className="text-xs">
          Du
        </Label>
        <Input
          id="audit-from"
          type="date"
          value={filters.from ?? ''}
          onChange={(e) =>
            onChange({ ...filters, from: e.target.value, page: 1 })
          }
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="audit-to" className="text-xs">
          Au
        </Label>
        <Input
          id="audit-to"
          type="date"
          value={filters.to ?? ''}
          onChange={(e) =>
            onChange({ ...filters, to: e.target.value, page: 1 })
          }
        />
      </div>

      <div className="flex items-end">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onReset}
        >
          <RotateCcw className="size-4" /> Réinitialiser
        </Button>
      </div>
    </div>
  );
}
