import { useMemo, useState } from 'react';
import { Layers, Plus } from 'lucide-react';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SearchFilterBar,
} from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CollectionCard } from '../components/CollectionCard';
import { CollectionFormDialog } from '../components/CollectionFormDialog';
import { useCollectionsQuery, useDeleteCollection } from '../hooks';
import type { Collection } from '../types';

export default function CollectionsPage() {
  const { data: collections = [], isLoading } = useCollectionsQuery();
  const deleteMut = useDeleteCollection();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<Collection | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? collections.filter(
          (c) =>
            c.nom.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
        )
      : collections;
  }, [collections, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Collections"
        description="Gérez les histoires et couleurs signature des gammes Malado."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="rounded-full"
          >
            <Plus className="size-4" /> Nouvelle collection
          </Button>
        }
      />

      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        placeholder="Rechercher une collection…"
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Aucune collection"
          description="Ajoutez vos collections (Fusion, Empreinte, Aura, Dar es Salam…)."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" /> Ajouter une collection
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((collection) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              onEdit={(c) => {
                setEditing(c);
                setFormOpen(true);
              }}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <CollectionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        collection={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer cette collection ?"
        description={`La collection « ${deleting?.nom ?? ''} » sera supprimée si aucun produit n’y appartient.`}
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
