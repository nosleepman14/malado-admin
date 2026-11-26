import { SearchFilterBar } from '@/components/shared';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Category } from '@/features/categories/types';
import type { Collection } from '@/features/collections/types';
import type { ProductQueryParams } from '../types';

interface ProductFiltersBarProps {
  params: ProductQueryParams;
  categories: Category[];
  collections: Collection[];
  onChange: (patch: Partial<ProductQueryParams>) => void;
}

export function ProductFiltersBar({
  params,
  categories,
  collections,
  onChange,
}: ProductFiltersBarProps) {
  return (
    <SearchFilterBar
      search={params.search ?? ''}
      onSearchChange={(search) => onChange({ search, page: 1 })}
      placeholder="Rechercher un produit par nom ou description…"
    >
      <Select
        value={params.category ?? 'ALL'}
        onValueChange={(v) =>
          onChange({ category: v === 'ALL' ? undefined : v, page: 1 })
        }
      >
        <SelectTrigger className="w-44 bg-surface">
          <SelectValue placeholder="Catégorie" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Toutes catégories</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.nom}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={params.collection ?? 'ALL'}
        onValueChange={(v) =>
          onChange({ collection: v === 'ALL' ? undefined : v, page: 1 })
        }
      >
        <SelectTrigger className="w-44 bg-surface">
          <SelectValue placeholder="Collection" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Toutes collections</SelectItem>
          {collections.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.nom}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        type="button"
        variant={params.estDisponible === false ? 'default' : 'outline'}
        size="sm"
        onClick={() =>
          onChange({
            estDisponible: params.estDisponible === false ? undefined : false,
            page: 1,
          })
        }
      >
        Indisponibles uniquement
      </Button>
    </SearchFilterBar>
  );
}
