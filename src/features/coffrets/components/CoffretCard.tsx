import { AlertTriangle, Gift, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { AvailabilityBadge, PriceDisplay, RoleGate } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { formatPercent } from '@/lib/format';
import type { AdminCoffret } from '../types';

interface CoffretCardProps {
  coffret: AdminCoffret;
  toggling: boolean;
  onToggleAvailability: (next: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function CoffretCard({
  coffret,
  toggling,
  onToggleAvailability,
  onEdit,
  onDelete,
}: CoffretCardProps) {
  const unavailableItems = coffret.items.filter(
    (i) => !i.estDisponible || i.estCache,
  );

  return (
    <div className="luxe-card flex flex-col justify-between p-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {coffret.image ? (
              <img
                src={coffret.image}
                alt={coffret.nom}
                className="size-14 shrink-0 rounded-xl object-cover bg-surface-2"
              />
            ) : (
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-surface-2 text-gold">
                <Gift className="size-5" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="display truncate text-2xl">{coffret.nom}</h3>
                {coffret.isFeatured && (
                  <Sparkles className="size-4 shrink-0 text-gold" />
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Badge variant="outline">{coffret.tier}</Badge>
                <AvailabilityBadge
                  available={coffret.effectiveAvailability}
                  hidden={coffret.estCache}
                />
              </div>
            </div>
          </div>

          <PriceDisplay
            price={coffret.price}
            compareAt={coffret.compareAt}
            promoPercent={
              coffret.pricingMode === 'AUTO_DISCOUNT' &&
              coffret.discountPercent > 0
                ? coffret.discountPercent
                : null
            }
          />
        </div>

        {unavailableItems.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl border border-rubis/40 bg-rubis/10 p-2.5 text-xs text-danger">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Indisponible car {unavailableItems.map((i) => i.nom).join(', ')}{' '}
              est épuisé ou masqué.
            </span>
          </div>
        )}

        <div className="space-y-1 text-xs text-muted-foreground">
          <p className="font-medium uppercase tracking-wider text-foreground/80">
            Composition ({coffret.items.length} article(s))
          </p>
          <ul className="space-y-0.5">
            {coffret.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between">
                <span
                  className={
                    !item.estDisponible ? 'line-through text-danger' : ''
                  }
                >
                  {item.quantite}× {item.nom}
                </span>
                <span className="tabular-nums">
                  {item.prix.toLocaleString('fr-FR')} F
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <div className="flex items-center gap-2">
          <Switch
            checked={coffret.estDisponible}
            disabled={toggling}
            onCheckedChange={onToggleAvailability}
            aria-label={`Disponibilité coffret ${coffret.nom}`}
          />
          <span className="text-xs text-muted-foreground">
            Marge :{' '}
            <strong className="text-foreground">
              {coffret.costSummary.hasCostData
                ? formatPercent(coffret.costSummary.marginPercent)
                : '—'}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
            aria-label={`Modifier ${coffret.nom}`}
          >
            <Pencil className="size-4" />
          </Button>
          <RoleGate allow={['ADMIN']}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              aria-label={`Supprimer ${coffret.nom}`}
            >
              <Trash2 className="size-4 text-danger" />
            </Button>
          </RoleGate>
        </div>
      </div>
    </div>
  );
}
