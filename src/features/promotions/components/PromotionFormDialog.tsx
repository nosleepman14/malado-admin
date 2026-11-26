import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { Category } from '@/features/categories/types';
import type { Collection } from '@/features/collections/types';
import type { AdminProduct } from '@/features/products/types';
import { toDateInputValue } from '@/lib/format';
import { useCreatePromotion, useUpdatePromotion } from '../hooks';
import {
  type PromotionFormValues,
  SEASONAL_PRESETS,
  addDaysIsoDate,
  promotionFormSchema,
} from '../schemas';
import type { Promotion, PromotionPayload, PromotionScope } from '../types';

interface PromotionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  promotion: Promotion | null;
  categories: Category[];
  collections: Collection[];
  products: AdminProduct[];
  defaultEventLabel?: string;
}

export function PromotionFormDialog({
  open,
  onOpenChange,
  promotion,
  categories,
  collections,
  products,
  defaultEventLabel,
}: PromotionFormDialogProps) {
  const createMut = useCreatePromotion();
  const updateMut = useUpdatePromotion();
  const isEditing = Boolean(promotion);

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionFormSchema),
    defaultValues: {
      nom: '',
      eventLabel: '',
      percent: 15,
      scope: 'ALL',
      categorieId: '',
      collectionId: '',
      produitId: '',
      startsAt: addDaysIsoDate(0),
      endsAt: addDaysIsoDate(7),
      isActive: true,
    },
  });

  useEffect(() => {
    if (promotion) {
      form.reset({
        nom: promotion.nom,
        eventLabel: promotion.eventLabel ?? '',
        percent: promotion.percent,
        scope: promotion.scope,
        categorieId: promotion.categorieId ?? '',
        collectionId: promotion.collectionId ?? '',
        produitId: promotion.produitId ?? '',
        startsAt: toDateInputValue(promotion.startsAt),
        endsAt: toDateInputValue(promotion.endsAt),
        isActive: promotion.isActive,
      });
    } else {
      const preset = defaultEventLabel
        ? SEASONAL_PRESETS.find((p) => p.eventLabel === defaultEventLabel)
        : undefined;
      form.reset({
        nom: preset?.nom ?? '',
        eventLabel: preset?.eventLabel ?? '',
        percent: preset?.percent ?? 15,
        scope: 'ALL',
        categorieId: '',
        collectionId: '',
        produitId: '',
        startsAt: addDaysIsoDate(0),
        endsAt: addDaysIsoDate(preset?.days ?? 7),
        isActive: true,
      });
    }
  }, [promotion, open, defaultEventLabel, form]);

  const scope = form.watch('scope');
  const categorieId = form.watch('categorieId');
  const collectionId = form.watch('collectionId');
  const produitId = form.watch('produitId');

  const targetedCount = useMemo(() => {
    if (scope === 'ALL') return products.length;
    if (scope === 'CATEGORY') {
      return categorieId
        ? products.filter((p) => p.categorieId === categorieId).length
        : 0;
    }
    if (scope === 'COLLECTION') {
      return collectionId
        ? products.filter((p) => p.collectionId === collectionId).length
        : 0;
    }
    return produitId ? 1 : 0;
  }, [scope, categorieId, collectionId, produitId, products]);

  const applyPreset = (preset: (typeof SEASONAL_PRESETS)[number]) => {
    form.setValue('nom', preset.nom, { shouldValidate: true });
    form.setValue('eventLabel', preset.eventLabel);
    form.setValue('percent', preset.percent, { shouldValidate: true });
    form.setValue('startsAt', addDaysIsoDate(0), { shouldValidate: true });
    form.setValue('endsAt', addDaysIsoDate(preset.days), {
      shouldValidate: true,
    });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    const payload: PromotionPayload = {
      nom: values.nom.trim(),
      eventLabel: values.eventLabel?.trim() || undefined,
      percent: values.percent,
      scope: values.scope,
      categorieId:
        values.scope === 'CATEGORY' ? values.categorieId || undefined : undefined,
      collectionId:
        values.scope === 'COLLECTION'
          ? values.collectionId || undefined
          : undefined,
      produitId:
        values.scope === 'PRODUCT' ? values.produitId || undefined : undefined,
      startsAt: `${values.startsAt}T00:00:00.000Z`,
      endsAt: `${values.endsAt}T23:59:59.999Z`,
      isActive: values.isActive,
    };

    if (promotion) {
      await updateMut.mutateAsync({ id: promotion.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  });

  const busy = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Modifier la promotion' : 'Nouvelle promotion'}
          </DialogTitle>
          <DialogDescription>
            Définissez une remise automatique applicable sur le catalogue
            MALADO.
          </DialogDescription>
        </DialogHeader>

        {!isEditing && (
          <div className="space-y-2 rounded-lg border border-line bg-surface-2/60 p-3">
            <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.18em] text-gold">
              <Sparkles className="size-3.5" /> Modèles saisonniers rapides
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SEASONAL_PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => applyPreset(preset)}
                >
                  {preset.label} (−{preset.percent}%)
                </Button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="promo-nom">Nom de la campagne *</Label>
              <Input
                id="promo-nom"
                placeholder="Ex : Édition Tabaski — Montres"
                {...form.register('nom')}
              />
              {form.formState.errors.nom && (
                <p className="text-xs text-danger">
                  {form.formState.errors.nom.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="promo-event">Badge événement (optionnel)</Label>
              <Input
                id="promo-event"
                placeholder="Ex : Korité, Flash 48h…"
                {...form.register('eventLabel')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="promo-percent">Pourcentage (1–90 %) *</Label>
              <Input
                id="promo-percent"
                type="number"
                min={1}
                max={90}
                {...form.register('percent')}
              />
              {form.formState.errors.percent && (
                <p className="text-xs text-danger">
                  {form.formState.errors.percent.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-line bg-surface-2/40 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="promo-scope">Périmètre d&apos;application *</Label>
              <Badge variant="outline" className="text-gold border-gold/40">
                {targetedCount} produit(s) ciblé(s)
              </Badge>
            </div>

            <Select
              value={scope}
              onValueChange={(value) =>
                form.setValue('scope', value as PromotionScope, {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger id="promo-scope">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tout le catalogue</SelectItem>
                <SelectItem value="CATEGORY">Une catégorie</SelectItem>
                <SelectItem value="COLLECTION">Une collection</SelectItem>
                <SelectItem value="PRODUCT">Un produit précis</SelectItem>
              </SelectContent>
            </Select>

            {scope === 'CATEGORY' && (
              <div className="space-y-1">
                <Label>Catégorie cible *</Label>
                <Select
                  value={categorieId || ''}
                  onValueChange={(v) =>
                    form.setValue('categorieId', v, { shouldValidate: true })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.categorieId && (
                  <p className="text-xs text-danger">
                    {form.formState.errors.categorieId.message}
                  </p>
                )}
              </div>
            )}

            {scope === 'COLLECTION' && (
              <div className="space-y-1">
                <Label>Collection cible *</Label>
                <Select
                  value={collectionId || ''}
                  onValueChange={(v) =>
                    form.setValue('collectionId', v, { shouldValidate: true })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir une collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.collectionId && (
                  <p className="text-xs text-danger">
                    {form.formState.errors.collectionId.message}
                  </p>
                )}
              </div>
            )}

            {scope === 'PRODUCT' && (
              <div className="space-y-1">
                <Label>Produit cible *</Label>
                <Select
                  value={produitId || ''}
                  onValueChange={(v) =>
                    form.setValue('produitId', v, { shouldValidate: true })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un produit" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((prod) => (
                      <SelectItem key={prod.id} value={prod.id}>
                        {prod.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.produitId && (
                  <p className="text-xs text-danger">
                    {form.formState.errors.produitId.message}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="promo-start">Date de début *</Label>
              <Input
                id="promo-start"
                type="date"
                {...form.register('startsAt')}
              />
              {form.formState.errors.startsAt && (
                <p className="text-xs text-danger">
                  {form.formState.errors.startsAt.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="promo-end">Date de fin *</Label>
              <Input
                id="promo-end"
                type="date"
                {...form.register('endsAt')}
              />
              {form.formState.errors.endsAt && (
                <p className="text-xs text-danger">
                  {form.formState.errors.endsAt.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5">
            <div>
              <Label htmlFor="promo-active">Campagne activée</Label>
              <p className="text-xs text-muted-foreground">
                S&apos;applique automatiquement pendant la période définie
              </p>
            </div>
            <Switch
              id="promo-active"
              checked={form.watch('isActive')}
              onCheckedChange={(v) => form.setValue('isActive', v)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? 'Enregistrement…'
                : isEditing
                  ? 'Mettre à jour'
                  : 'Créer la promotion'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
