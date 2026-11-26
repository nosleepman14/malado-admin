import { useMemo, useState } from 'react';
import { CalendarClock, Percent, Plus, Sparkles, Ticket } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ConfirmDialog, KpiCard, PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { useCategoriesQuery } from '@/features/categories/hooks';
import { useCollectionsQuery } from '@/features/collections/hooks';
import { useProductsQuery } from '@/features/products/hooks';
import {
  useDeletePromotion,
  usePromotionsQuery,
  useTogglePromotion,
} from '../hooks';
import type { Promotion } from '../types';
import { PromotionFormDialog } from '../components/PromotionFormDialog';
import { PromotionTable } from '../components/PromotionTable';

export function PromotionsPage() {
  const [searchParams] = useSearchParams();
  const initialEvent = searchParams.get('event') ?? undefined;

  const { data: promotions = [], isLoading } = usePromotionsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const { data: collections = [] } = useCollectionsQuery();
  const { data: productsData } = useProductsQuery({ page: 1, limit: 100 });
  const products = productsData?.items ?? [];

  const toggleMut = useTogglePromotion();
  const deleteMut = useDeletePromotion();

  const [formOpen, setFormOpen] = useState(Boolean(initialEvent));
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [toDelete, setToDelete] = useState<Promotion | null>(null);

  const stats = useMemo(() => {
    const now = Date.now();
    const live = promotions.filter(
      (p) =>
        p.isActive &&
        new Date(p.startsAt).getTime() <= now &&
        new Date(p.endsAt).getTime() >= now,
    ).length;
    const scheduled = promotions.filter(
      (p) => p.isActive && new Date(p.startsAt).getTime() > now,
    ).length;
    const maxPercent = promotions.reduce(
      (max, p) => Math.max(max, p.percent),
      0,
    );
    return { total: promotions.length, live, scheduled, maxPercent };
  }, [promotions]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (promo: Promotion) => {
    setEditing(promo);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Opérations commerciales"
        title="Promotions catalogue"
        description="Orchestrer vos remises automatiques par collection, catégorie, produit ou sur toute la maison MALADO."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/codes-promo">
                <Ticket className="size-4" /> Codes promo
              </Link>
            </Button>
            <Button onClick={openCreate}>
              <Plus className="size-4" /> Nouvelle promotion
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Campagnes" value={stats.total} icon={Percent} />
        <KpiCard
          label="En ligne"
          value={stats.live}
          tone="success"
          icon={Sparkles}
        />
        <KpiCard
          label="Programmées"
          value={stats.scheduled}
          tone="gold"
          icon={CalendarClock}
        />
        <KpiCard
          label="Remise max"
          value={stats.maxPercent > 0 ? `−${stats.maxPercent} %` : '—'}
          accent
        />
      </div>

      <PromotionTable
        promotions={promotions}
        categories={categories}
        collections={collections}
        products={products}
        isLoading={isLoading}
        onEdit={openEdit}
        onToggleActive={(promo, isActive) =>
          toggleMut.mutate({ id: promo.id, isActive })
        }
        onDelete={setToDelete}
        onCreateNew={openCreate}
      />

      <PromotionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        promotion={editing}
        categories={categories}
        collections={collections}
        products={products}
        defaultEventLabel={!editing ? initialEvent : undefined}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer cette promotion ?"
        description={`La campagne « ${toDelete?.nom ?? ''} » sera définitivement retirée et les prix effectifs seront recalculés.`}
        loading={deleteMut.isPending}
        onConfirm={async () => {
          if (!toDelete) return;
          await deleteMut.mutateAsync(toDelete.id);
          setToDelete(null);
        }}
      />
    </div>
  );
}
