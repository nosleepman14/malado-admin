import { ArrowRight, CheckCircle2, PackageX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToggleProductAvailability } from '@/features/products/hooks';
import type { AdminProduct } from '@/features/products/types';
import { formatFCFA } from '@/lib/format';

interface UnavailableProductsCardProps {
  products: AdminProduct[];
}

export function UnavailableProductsCard({
  products,
}: UnavailableProductsCardProps) {
  const toggleMut = useToggleProductAvailability();
  const unavailable = products.filter((p) => !p.estDisponible);
  const preview = unavailable.slice(0, 6);

  return (
    <div className="luxe-card flex flex-col justify-between p-5">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Ruptures & retours</p>
            <h2 className="display text-2xl">Articles indisponibles</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/produits">
              Tout voir <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>

        {preview.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-emeraude/30 bg-emeraude/10 px-4 py-10 text-center">
            <CheckCircle2 className="size-8 text-success" />
            <p className="mt-3 font-medium">
              Tous les produits chargés sont disponibles
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Aucune alerte de disponibilité sur la vitrine en ce moment.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {preview.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.images[0]?.url ? (
                    <img
                      src={item.images[0].url}
                      alt={item.nom}
                      className="size-10 shrink-0 rounded-lg border border-line object-cover"
                    />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 text-muted-foreground">
                      <PackageX className="size-4" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.nom}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.categorie?.nom ?? item.type} ·{' '}
                      {formatFCFA(item.effectivePrice)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[0.7rem] text-muted-foreground">
                    Réactiver
                  </span>
                  <Switch
                    checked={item.estDisponible}
                    disabled={toggleMut.isPending}
                    onCheckedChange={(checked) =>
                      toggleMut.mutate({
                        id: item.id,
                        estDisponible: checked,
                      })
                    }
                    aria-label={`Marquer ${item.nom} disponible`}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {unavailable.length > 6 && (
        <p className="mt-3 border-t border-line pt-3 text-xs text-muted-foreground">
          + {unavailable.length - 6} autre(s) article(s) indisponible(s) dans le
          catalogue.
        </p>
      )}
    </div>
  );
}
