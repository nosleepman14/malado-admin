import { Bell, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { PriceDisplay, RoleGate } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatFCFA, formatPercent } from '@/lib/format';
import type { AdminProduct } from '../types';

interface ProductTableProps {
  products: AdminProduct[];
  togglingId: string | null;
  onToggleAvailability: (product: AdminProduct, next: boolean) => void;
  onEdit: (product: AdminProduct) => void;
  onOpenWaitlist: (product: AdminProduct) => void;
  onDelete: (product: AdminProduct) => void;
}

export function ProductTable({
  products,
  togglingId,
  onToggleAvailability,
  onEdit,
  onOpenWaitlist,
  onDelete,
}: ProductTableProps) {
  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Produit</TableHead>
            <TableHead>Univers</TableHead>
            <TableHead className="text-right">Prix vente</TableHead>
            <TableHead className="text-right">Coût / Marge</TableHead>
            <TableHead className="text-center">Disponible (V1)</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((p) => (
            <TableRow key={p.id} className={p.estCache ? 'opacity-60' : ''}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {p.images[0]?.url ? (
                    <img
                      src={p.images[0].url}
                      alt={p.nom}
                      className="size-11 shrink-0 rounded-lg object-cover bg-surface-2"
                    />
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-medium text-gold">
                      {p.nom.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{p.nom}</span>
                      {p.estCache && (
                        <EyeOff
                          className="size-3.5 text-muted-foreground"
                          aria-label="Masqué"
                        />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {p.type} · {p.gender}
                      {p.sku ? ` · ${p.sku}` : ''}
                    </p>
                  </div>
                </div>
              </TableCell>

              <TableCell>
                <div className="flex flex-wrap gap-1.5">
                  {p.categorie && (
                    <Badge variant="secondary">{p.categorie.nom}</Badge>
                  )}
                  {p.collection && (
                    <Badge
                      variant="outline"
                      style={{
                        borderColor: p.collection.accentColor ?? undefined,
                      }}
                    >
                      {p.collection.nom}
                    </Badge>
                  )}
                </div>
              </TableCell>

              <TableCell className="text-right">
                <PriceDisplay
                  price={p.effectivePrice}
                  compareAt={p.compareAt}
                  promoPercent={p.appliedPromotion?.percent}
                />
              </TableCell>

              <TableCell className="text-right text-xs">
                {p.costSummary.hasCostData ? (
                  <div>
                    <span className="block tabular-nums text-muted-foreground">
                      {formatFCFA(p.costSummary.costPrice)}
                    </span>
                    <span className="font-medium text-success">
                      {formatPercent(p.costSummary.marginPercent)}
                    </span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">Non renseigné</span>
                )}
              </TableCell>

              <TableCell className="text-center">
                <div className="inline-flex items-center gap-2">
                  <Switch
                    checked={p.estDisponible}
                    disabled={togglingId === p.id}
                    onCheckedChange={(next) => onToggleAvailability(p, next)}
                    aria-label={`Disponibilité de ${p.nom}`}
                  />
                  <span className="text-xs text-muted-foreground">
                    {p.estDisponible ? 'Oui' : 'Non'}
                  </span>
                </div>
              </TableCell>

              <TableCell className="text-right">
                <div className="inline-flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onOpenWaitlist(p)}
                    title="Liste d'attente"
                    aria-label={`Liste d'attente de ${p.nom}`}
                    className="relative"
                  >
                    <Bell className="size-4 text-gold" />
                    {(p.pendingWaitlistCount ?? 0) > 0 && (
                      <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-[#0e0b08]">
                        {p.pendingWaitlistCount}
                      </span>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(p)}
                    aria-label={`Modifier ${p.nom}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <RoleGate allow={['ADMIN']}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(p)}
                      aria-label={`Supprimer ${p.nom}`}
                    >
                      <Trash2 className="size-4 text-danger" />
                    </Button>
                  </RoleGate>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
