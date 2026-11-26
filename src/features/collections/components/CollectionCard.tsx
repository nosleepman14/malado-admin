import { Pencil, Trash2 } from 'lucide-react';
import { RoleGate } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Collection } from '../types';

interface CollectionCardProps {
  collection: Collection;
  onEdit: (c: Collection) => void;
  onDelete: (c: Collection) => void;
}

export function CollectionCard({
  collection,
  onEdit,
  onDelete,
}: CollectionCardProps) {
  return (
    <div className="luxe-card flex flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="size-8 shrink-0 rounded-full border border-line"
              style={{
                backgroundColor: collection.accentColor || '#C08A4F',
              }}
              aria-hidden
            />
            <div>
              <h3 className="display text-2xl">{collection.nom}</h3>
              <p className="font-mono text-xs text-muted-foreground">
                {collection.slug}
              </p>
            </div>
          </div>
          {collection.isActive ? (
            <Badge className="bg-emeraude/20 text-success border-emeraude/40">
              Active
            </Badge>
          ) : (
            <Badge variant="outline">Inactive</Badge>
          )}
        </div>

        {collection.description && (
          <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
            {collection.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <span className="text-xs text-muted-foreground">
          Ordre : {collection.position}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(collection)}
            aria-label={`Modifier ${collection.nom}`}
          >
            <Pencil className="size-4" />
          </Button>
          <RoleGate allow={['ADMIN']}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(collection)}
              aria-label={`Supprimer ${collection.nom}`}
            >
              <Trash2 className="size-4 text-danger" />
            </Button>
          </RoleGate>
        </div>
      </div>
    </div>
  );
}
