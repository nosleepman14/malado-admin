import { useMemo, useState } from 'react';
import { FolderTree, Plus } from 'lucide-react';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SearchFilterBar,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CategoryFormDialog } from '../components/CategoryFormDialog';
import { CategoryTable } from '../components/CategoryTable';
import { useCategoriesQuery, useDeleteCategory } from '../hooks';
import type { Category } from '../types';

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategoriesQuery();
  const deleteMut = useDeleteCategory();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? categories.filter(
          (c) =>
            c.nom.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
        )
      : categories;
  }, [categories, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Catégories"
        description="Structurez les rayons de la boutique Malado."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="rounded-full"
          >
            <Plus className="size-4" /> Nouvelle catégorie
          </Button>
        }
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Filtrer par nom ou slug…"
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="Aucune catégorie"
          description="Créez votre première catégorie (ex : Montres, Sacs, Accessoires)."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" /> Ajouter une catégorie
            </Button>
          }
        />
      ) : (
        <CategoryTable
          categories={filtered}
          onEdit={(cat) => {
            setEditing(cat);
            setFormOpen(true);
          }}
          onDelete={setDeleting}
        />
      )}

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer cette catégorie ?"
        description={`La catégorie « ${deleting?.nom ?? ''} » sera supprimée si aucun produit n’y est rattaché.`}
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
