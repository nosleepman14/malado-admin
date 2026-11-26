import { useMemo, useState } from 'react';
import { Check, Minus, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { AdminProduct } from '@/features/products/types';
import { formatFCFA } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface SelectedCoffretItem {
  produitId: string;
  quantite: number;
}

interface CoffretProductPickerProps {
  products: AdminProduct[];
  selected: SelectedCoffretItem[];
  onChange: (next: SelectedCoffretItem[]) => void;
}

export function CoffretProductPicker({
  products,
  selected,
  onChange,
}: CoffretProductPickerProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          p.type !== 'COFFRET' &&
          (!q || p.nom.toLowerCase().includes(q)),
      )
      .slice(0, 40);
  }, [products, query]);

  const byId = new Map(selected.map((s) => [s.produitId, s]));

  const toggleProduct = (produitId: string) => {
    if (byId.has(produitId)) {
      onChange(selected.filter((s) => s.produitId !== produitId));
    } else {
      onChange([...selected, { produitId, quantite: 1 }]);
    }
  };

  const setQty = (produitId: string, delta: number) => {
    onChange(
      selected.map((s) =>
        s.produitId === produitId
          ? { ...s, quantite: Math.min(20, Math.max(1, s.quantite + delta)) }
          : s,
      ),
    );
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un produit à inclure…"
          className="pl-9"
        />
      </div>

      <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {filtered.map((p) => {
          const entry = byId.get(p.id);
          const isSelected = Boolean(entry);

          return (
            <div
              key={p.id}
              className={cn(
                'flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition',
                isSelected
                  ? 'border-gold bg-surface-2'
                  : 'border-line hover:border-gold/50',
                !p.estDisponible && 'opacity-65',
              )}
            >
              <button
                type="button"
                onClick={() => toggleProduct(p.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <span
                  className={cn(
                    'grid size-5 shrink-0 place-items-center rounded border',
                    isSelected
                      ? 'border-gold bg-gold text-ebene'
                      : 'border-line',
                  )}
                >
                  {isSelected && <Check className="size-3.5" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{p.nom}</span>
                  <span className="text-muted-foreground">
                    {formatFCFA(p.prix)}
                    {!p.estDisponible && ' · indispo'}
                  </span>
                </span>
              </button>

              {entry && (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => setQty(p.id, -1)}
                    aria-label="Diminuer quantité"
                  >
                    <Minus className="size-3" />
                  </Button>
                  <span className="w-5 text-center font-medium">
                    {entry.quantite}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => setQty(p.id, 1)}
                    aria-label="Augmenter quantité"
                  >
                    <Plus className="size-3" />
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
