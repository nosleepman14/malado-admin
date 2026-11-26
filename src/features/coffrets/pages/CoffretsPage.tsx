import { useState } from 'react';
import { Gift, Plus } from 'lucide-react';
import { ConfirmDialog, EmptyState, PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useProductsQuery } from '@/features/products/hooks';
import { CoffretCard } from '../components/CoffretCard';
import { CoffretFormDialog } from '../components/CoffretFormDialog';
import {
  useCoffretsQuery,
  useDeleteCoffret,
  useToggleCoffretAvailability,
} from '../hooks';
import type { AdminCoffret } from '../types';

export default function CoffretsPage() {
  const { data: coffrets = [], isLoading } = useCoffretsQuery();
  const { data: productsRes } = useProductsQuery({ page: 1, limit: 100 });
  const toggleMut = useToggleCoffretAvailability();
  const deleteMut = useDeleteCoffret();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoffret | null>(null);
  const [deleting, setDeleting] = useState<AdminCoffret | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Cadeaux"
        title="Coffrets"
        description="Si un produit inclus devient indisponible, le coffret passe automatiquement indisponible sur la boutique."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="rounded-full"
          >
            <Plus className="size-4" /> Nouveau coffret
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : coffrets.length === 0 ? (
        <EmptyState
          icon={Gift}
          title="Aucun coffret"
          description="Composez des coffrets cadeaux prêts à offrir avec vos montres et accessoires."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" /> Créer un coffret
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {coffrets.map((coffret) => (
            <CoffretCard
              key={coffret.id}
              coffret={coffret}
              toggling={togglingId === coffret.id}
              onToggleAvailability={async (next) => {
                setTogglingId(coffret.id);
                try {
                  await toggleMut.mutateAsync({
                    id: coffret.id,
                    estDisponible: next,
                  });
                } finally {
                  setTogglingId(null);
                }
              }}
              onEdit={() => {
                setEditing(coffret);
                setFormOpen(true);
              }}
              onDelete={() => setDeleting(coffret)}
            />
          ))}
        </div>
      )}

      <CoffretFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        coffret={editing}
        products={productsRes?.items ?? []}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer ce coffret ?"
        description={`Le coffret « ${deleting?.nom ?? ''} » sera supprimé définitivement.`}
        loading={deleteMut.isPending}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteMut.mutateAsync(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
