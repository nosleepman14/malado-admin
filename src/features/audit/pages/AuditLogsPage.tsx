import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { PageHeader, PaginationBar } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { useAuditLogsQuery } from '../hooks';
import type { AuditLogEntry, AuditLogsQueryParams } from '../types';
import { AuditDetailDialog } from '../components/AuditDetailDialog';
import { AuditFiltersBar } from '../components/AuditFiltersBar';
import { AuditTable } from '../components/AuditTable';

const DEFAULT_FILTERS: AuditLogsQueryParams = {
  actorRole: '',
  entityType: '',
  action: '',
  from: '',
  to: '',
  page: 1,
  limit: 20,
};

export function AuditLogsPage() {
  const [filters, setFilters] = useState<AuditLogsQueryParams>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<AuditLogEntry | null>(null);

  const { data, isLoading } = useAuditLogsQuery(filters, true);
  const items = data?.items ?? [];
  const meta = data?.meta ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Traçabilité & gouvernance"
        title="Journal d'audit"
        description="Historique immuable de toutes les actions effectuées par les agents et administrateurs sur le catalogue, les promos et les médias."
        actions={
          <Badge className="gap-1.5 bg-or/20 text-gold border-or/40 px-3 py-1">
            <ShieldAlert className="size-3.5" /> Réservé Admin
          </Badge>
        }
      />

      <AuditFiltersBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <AuditTable
        entries={items}
        isLoading={isLoading}
        onInspect={setSelected}
      />

      <PaginationBar
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        label="événement(s)"
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
      />

      <AuditDetailDialog
        entry={selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </div>
  );
}
