import { Percent, Pencil, Sparkles, Trash2 } from 'lucide-react';
import {
  EmptyState,
  PromotionStatusBadge,
  RoleGate,
} from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Category } from '@/features/categories/types';
import type { Collection } from '@/features/collections/types';
import type { AdminProduct } from '@/features/products/types';
import { formatDate } from '@/lib/format';
import type { Promotion } from '../types';

interface PromotionTableProps {
  promotions: Promotion[];
  categories: Category[];
  collections: Collection[];
  products: AdminProduct[];
  isLoading: boolean;
  onEdit: (promotion: Promotion) => void;
  onToggleActive: (promotion: Promotion, isActive: boolean) => void;
  onDelete: (promotion: Promotion) => void;
  onCreateNew: () => void;
}

function resolveScopeLabel(
  promo: Promotion,
  categories: Category[],
  collections: Collection[],
  products: AdminProduct[],
): { badge: string; detail: string } {
  switch (promo.scope) {
    case 'ALL':
      return { badge: 'Tout le catalogue', detail: 'Tous les articles' };
    case 'CATEGORY': {
      const cat = categories.find((c) => c.id === promo.categorieId);
      return { badge: 'Catégorie', detail: cat?.nom ?? promo.categorieId ?? '—' };
    }
    case 'COLLECTION': {
      const col = collections.find((c) => c.id === promo.collectionId);
      return { badge: 'Collection', detail: col?.nom ?? promo.collectionId ?? '—' };
    }
    case 'PRODUCT': {
      const prod = products.find((p) => p.id === promo.produitId);
      return { badge: 'Produit', detail: prod?.nom ?? promo.produitId ?? '—' };
    }
  }
}

export function PromotionTable({
  promotions,
  categories,
  collections,
  products,
  isLoading,
  onEdit,
  onToggleActive,
  onDelete,
  onCreateNew,
}: PromotionTableProps) {
  if (isLoading) {
    return (
      <div className="luxe-card space-y-3 p-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (promotions.length === 0) {
    return (
      <EmptyState
        icon={Percent}
        title="Aucune campagne promotionnelle"
        description="Créez une remise globale, par catégorie, collection ou pièce d'exception pour vos temps forts."
        action={
          <Button onClick={onCreateNew}>Créer une promotion</Button>
        }
      />
    );
  }

  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Campagne</TableHead>
            <TableHead>Remise</TableHead>
            <TableHead>Périmètre</TableHead>
            <TableHead>Période</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {promotions.map((promo) => {
            const target = resolveScopeLabel(
              promo,
              categories,
              collections,
              products,
            );
            return (
              <TableRow key={promo.id}>
                <TableCell>
                  <div className="space-y-0.5">
                    <p className="font-medium">{promo.nom}</p>
                    {promo.eventLabel && (
                      <p className="inline-flex items-center gap-1 text-xs text-gold">
                        <Sparkles className="size-3" />
                        {promo.eventLabel}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className="bg-rubis/20 text-danger border-rubis/40 font-semibold">
                    −{promo.percent} %
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="space-y-0.5">
                    <Badge variant="outline" className="text-[0.65rem]">
                      {target.badge}
                    </Badge>
                    <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                      {target.detail}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(promo.startsAt)} → {formatDate(promo.endsAt)}
                </TableCell>
                <TableCell>
                  <PromotionStatusBadge
                    isActive={promo.isActive}
                    startsAt={promo.startsAt}
                    endsAt={promo.endsAt}
                  />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={promo.isActive}
                    onCheckedChange={(checked) =>
                      onToggleActive(promo, checked)
                    }
                    aria-label={`Activer ou désactiver ${promo.nom}`}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => onEdit(promo)}
                      aria-label={`Modifier ${promo.nom}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <RoleGate allow={['ADMIN']}>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-danger hover:bg-rubis/15"
                        onClick={() => onDelete(promo)}
                        aria-label={`Supprimer ${promo.nom}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </RoleGate>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
