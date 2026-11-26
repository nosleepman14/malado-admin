import { RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ReviewsQueryParams, ReviewStatus } from '../types';

interface ReviewsFiltersBarProps {
  filters: ReviewsQueryParams;
  onChange: (next: ReviewsQueryParams) => void;
  onReset: () => void;
}

export function ReviewsFiltersBar({
  filters,
  onChange,
  onReset,
}: ReviewsFiltersBarProps) {
  return (
    <div className="luxe-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="space-y-1 lg:col-span-2">
        <Label htmlFor="rev-search" className="text-xs">
          Recherche
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="rev-search"
            className="pl-9"
            placeholder="Auteur, titre ou commentaire…"
            value={filters.search ?? ''}
            onChange={(e) =>
              onChange({ ...filters, search: e.target.value, page: 1 })
            }
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Statut</Label>
        <Select
          value={filters.status || 'ALL'}
          onValueChange={(v) =>
            onChange({
              ...filters,
              status: v === 'ALL' ? '' : (v as ReviewStatus),
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous</SelectItem>
            <SelectItem value="PENDING">En attente</SelectItem>
            <SelectItem value="APPROVED">Approuvés</SelectItem>
            <SelectItem value="REJECTED">Rejetés</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Note & sélection</Label>
        <Select
          value={
            filters.isFeatured === true
              ? 'FEATURED'
              : filters.rating
                ? String(filters.rating)
                : 'ALL'
          }
          onValueChange={(v) => {
            if (v === 'ALL') {
              onChange({
                ...filters,
                rating: '',
                isFeatured: undefined,
                page: 1,
              });
            } else if (v === 'FEATURED') {
              onChange({
                ...filters,
                rating: '',
                isFeatured: true,
                page: 1,
              });
            } else {
              onChange({
                ...filters,
                rating: Number(v),
                isFeatured: undefined,
                page: 1,
              });
            }
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Toutes notes</SelectItem>
            <SelectItem value="FEATURED">Mis en avant vitrine</SelectItem>
            <SelectItem value="5">5 étoiles</SelectItem>
            <SelectItem value="4">4 étoiles</SelectItem>
            <SelectItem value="3">3 étoiles</SelectItem>
            <SelectItem value="2">2 étoiles</SelectItem>
            <SelectItem value="1">1 étoile</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onReset}
        >
          <RotateCcw className="size-4" /> Réinitialiser
        </Button>
      </div>
    </div>
  );
}
