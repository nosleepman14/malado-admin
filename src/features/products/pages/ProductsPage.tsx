import { useState } from 'react';
import { Package, Plus } from 'lucide-react';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  PaginationBar,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCategoriesQuery } from '@/features/categories/hooks';
import { useCollectionsQuery } from '@/features/collections/hooks';
import { ProductFiltersBar } from '../components/ProductFiltersBar';
import { ProductFormDialog } from '../components/ProductFormDialog';
import { ProductKpiRow } from '../components/ProductKpiRow';
import { ProductTable } from '../components/ProductTable';
import { WaitlistDialog } from '../components/WaitlistDialog';
import {
  useDeleteProduct,
  useProductsQuery,
  useToggleProductAvailability,
} from '../hooks';
import type { AdminProduct, ProductQueryParams } from '../types';

export default function ProductsPage() {
  const [params, setParams] = useState<ProductQueryParams>({
    page: 1,
    limit: 20,
    sort: 'newest',
  });

  const { data, isLoading } = useProductsQuery(params);
  const { data: categories = [] } = useCategoriesQuery();
  const { data: collections = [] } = useCollectionsQuery();
  const toggleMut = useToggleProductAvailability();
  const deleteMut = useDeleteProduct();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);
  const [waitlistProduct, setWaitlistProduct] = useState<AdminProduct | null>(
    null,
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const items = data?.items ?? [];
  const meta = data?.meta ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Produits & disponibilité"
        description="Basculez la disponibilité en un clic. Le coût d’achat reste optionnel en V1."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="rounded-full"
          >
            <Plus className="size-4" /> Nouveau produit
          </Button>
        }
      />

      <ProductKpiRow items={items} total={meta.total} />

      <ProductFiltersBar
        params={params}
        categories={categories}
        collections={collections}
        onChange={(patch) => setParams((cur) => ({ ...cur, ...patch }))}
      />

      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Aucun produit trouvé"
          description="Ajoutez un produit ou élargissez vos filtres de recherche."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" /> Créer un produit
            </Button>
          }
        />
      ) : (
        <>
          <ProductTable
            products={items}
            togglingId={togglingId}
            onToggleAvailability={async (product, estDisponible) => {
              setTogglingId(product.id);
              try {
                await toggleMut.mutateAsync({ id: product.id, estDisponible });
              } finally {
                setTogglingId(null);
              }
            }}
            onEdit={(p) => {
              setEditing(p);
              setFormOpen(true);
            }}
            onOpenWaitlist={setWaitlistProduct}
            onDelete={setDeleting}
          />
          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            label="produit(s)"
            onPageChange={(page) => setParams((cur) => ({ ...cur, page }))}
          />
        </>
      )}

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editing}
        categories={categories}
        collections={collections}
      />

      <WaitlistDialog
        product={waitlistProduct}
        onClose={() => setWaitlistProduct(null)}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer ce produit ?"
        description={`Le produit « ${deleting?.nom ?? ''} » sera supprimé définitivement s’il n’est inclus dans aucun coffret.`}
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
