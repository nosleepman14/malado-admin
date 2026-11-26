import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {
  EmptyState,
  KpiCard,
  PageHeader,
  PaginationBar,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateStaffOrderDialog } from '../components/CreateStaffOrderDialog';
import { OrderDetailDialog } from '../components/OrderDetailDialog';
import { OrdersFiltersBar } from '../components/OrdersFiltersBar';
import { OrdersTable } from '../components/OrdersTable';
import { useOrdersQuery } from '../hooks';
import type { OrdersQueryParams } from '../types';

const INITIAL_FILTERS: OrdersQueryParams = {
  search: '',
  status: '',
  paymentStatus: '',
  channel: '',
  deliveryMode: '',
  page: 1,
  limit: 20,
};

export function OrdersPage() {
  const [filters, setFilters] = useState<OrdersQueryParams>(INITIAL_FILTERS);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading } = useOrdersQuery(filters);
  const items = useMemo(() => data?.items ?? [], [data]);
  const meta = data?.meta ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  const counts = useMemo(
    () => ({
      nouvelle: items.filter((o) => o.status === 'NOUVELLE').length,
      livraison: items.filter((o) => o.status === 'LIVRAISON').length,
      livree: items.filter((o) => o.status === 'LIVREE').length,
    }),
    [items],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ventes & Suivi"
        title="Commandes & Paiements"
        description="Suivez les commandes Site, WhatsApp et Boutique, mettez à jour la livraison et validez les paiements."
        actions={
          <Button
            className="rounded-full"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" /> Nouvelle commande
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Commandes (filtre)"
          value={meta.total}
          icon={ShoppingBag}
        />
        <KpiCard
          label="Nouvelles (page)"
          value={counts.nouvelle}
          icon={Clock}
          tone="gold"
        />
        <KpiCard
          label="En livraison (page)"
          value={counts.livraison}
          icon={Truck}
        />
        <KpiCard
          label="Livrées (page)"
          value={counts.livree}
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      <OrdersFiltersBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Aucune commande"
          description="Aucune commande ne correspond aux filtres sélectionnés."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" /> Créer une commande staff
            </Button>
          }
        />
      ) : (
        <>
          <OrdersTable
            orders={items}
            onSelect={(order) => setSelectedOrderId(order.id)}
          />
          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        </>
      )}

      <OrderDetailDialog
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />

      <CreateStaffOrderDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  );
}
