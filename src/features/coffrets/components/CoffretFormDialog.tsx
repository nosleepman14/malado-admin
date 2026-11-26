import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { MediaUploader } from '@/components/shared';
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
import { Textarea } from '@/components/ui/textarea';
import type { AdminProduct } from '@/features/products/types';
import { useCreateCoffret, useUpdateCoffret } from '../hooks';
import type { AdminCoffret, CoffretPricingMode, CoffretTier } from '../types';
import { CoffretPreviewCard } from './CoffretPreviewCard';
import {
  CoffretProductPicker,
  type SelectedCoffretItem,
} from './CoffretProductPicker';

const optionalInt = z
  .string()
  .optional()
  .refine(
    (v) => !v?.trim() || (/^\d+$/.test(v.trim()) && Number(v.trim()) >= 1),
    'Entier supérieur ou égal à 1 requis',
  );

const schema = z.object({
  nom: z.string().min(2, 'Nom requis').max(140),
  description: z.string().max(2000).optional(),
  image: z.string().optional(),
  tier: z.enum(['ESSENTIEL', 'PREMIUM', 'PRESTIGE']),
  pricingMode: z.enum(['AUTO_DISCOUNT', 'FIXED_PRICE']),
  discountPercent: z.coerce.number().int().min(0).max(90),
  fixedPrice: optionalInt,
  estDisponible: z.boolean(),
  estCache: z.boolean(),
  isFeatured: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface CoffretFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coffret: AdminCoffret | null;
  products: AdminProduct[];
}

export function CoffretFormDialog({
  open,
  onOpenChange,
  coffret,
  products,
}: CoffretFormDialogProps) {
  const createMut = useCreateCoffret();
  const updateMut = useUpdateCoffret();
  const isEditing = Boolean(coffret);

  const [selectedItems, setSelectedItems] = useState<SelectedCoffretItem[]>([]);
  const [imageKey, setImageKey] = useState<string | undefined>();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nom: '',
      description: '',
      image: '',
      tier: 'PREMIUM',
      pricingMode: 'AUTO_DISCOUNT',
      discountPercent: 10,
      fixedPrice: '',
      estDisponible: true,
      estCache: false,
      isFeatured: false,
    },
  });

  useEffect(() => {
    if (coffret) {
      form.reset({
        nom: coffret.nom,
        description: coffret.description ?? '',
        image: coffret.image ?? '',
        tier: coffret.tier,
        pricingMode: coffret.pricingMode,
        discountPercent: coffret.discountPercent,
        fixedPrice:
          coffret.fixedPrice != null ? String(coffret.fixedPrice) : '',
        estDisponible: coffret.estDisponible,
        estCache: coffret.estCache,
        isFeatured: coffret.isFeatured,
      });
      setSelectedItems(
        coffret.items.map((i) => ({ produitId: i.id, quantite: i.quantite })),
      );
      setImageKey(coffret.imageStorageKey ?? undefined);
    } else {
      form.reset({
        nom: '',
        description: '',
        image: '',
        tier: 'PREMIUM',
        pricingMode: 'AUTO_DISCOUNT',
        discountPercent: 10,
        fixedPrice: '',
        estDisponible: true,
        estCache: false,
        isFeatured: false,
      });
      setSelectedItems([]);
      setImageKey(undefined);
    }
  }, [coffret, open, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (selectedItems.length === 0) {
      toast.error('Sélectionnez au moins 1 produit dans le coffret');
      return;
    }
    const parsedFixedPrice = values.fixedPrice?.trim()
      ? Number(values.fixedPrice.trim())
      : undefined;
    if (values.pricingMode === 'FIXED_PRICE' && !parsedFixedPrice) {
      toast.error('Indiquez un prix fixe positif');
      return;
    }

    const payload = {
      nom: values.nom.trim(),
      description: values.description?.trim() || undefined,
      image: values.image?.trim() || undefined,
      imageStorageKey: imageKey,
      tier: values.tier,
      pricingMode: values.pricingMode,
      discountPercent:
        values.pricingMode === 'AUTO_DISCOUNT' ? values.discountPercent : 0,
      fixedPrice:
        values.pricingMode === 'FIXED_PRICE' ? parsedFixedPrice ?? null : null,
      estDisponible: values.estDisponible,
      estCache: values.estCache,
      isFeatured: values.isFeatured,
      items: selectedItems.map((item, idx) => ({
        produitId: item.produitId,
        quantite: item.quantite,
        position: idx,
      })),
    };

    if (coffret) {
      await updateMut.mutateAsync({ id: coffret.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  });

  const pending = createMut.isPending || updateMut.isPending;
  const pricingMode = form.watch('pricingMode');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            {isEditing ? `Modifier « ${coffret?.nom} »` : 'Nouveau coffret'}
          </DialogTitle>
          <DialogDescription>
            Composez un coffret cadeau avec remise automatique ou prix fixe.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cf-nom">Nom du coffret *</Label>
              <Input id="cf-nom" {...form.register('nom')} />
              {form.formState.errors.nom && (
                <p className="text-xs text-danger">
                  {form.formState.errors.nom.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Écrin</Label>
              <Select
                value={form.watch('tier')}
                onValueChange={(v) => form.setValue('tier', v as CoffretTier)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ESSENTIEL">Essentiel (+0 F)</SelectItem>
                  <SelectItem value="PREMIUM">Premium (+5 000 F)</SelectItem>
                  <SelectItem value="PRESTIGE">Prestige (+12 000 F)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cf-desc">Description</Label>
            <Textarea id="cf-desc" rows={2} {...form.register('description')} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Mode tarifaire</Label>
              <Select
                value={pricingMode}
                onValueChange={(v) =>
                  form.setValue('pricingMode', v as CoffretPricingMode)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AUTO_DISCOUNT">
                    Remise automatique (%)
                  </SelectItem>
                  <SelectItem value="FIXED_PRICE">Prix fixe (FCFA)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {pricingMode === 'AUTO_DISCOUNT' ? (
              <div className="space-y-1.5">
                <Label htmlFor="cf-disc">Remise coffret (%)</Label>
                <Input
                  id="cf-disc"
                  type="number"
                  min={0}
                  max={90}
                  {...form.register('discountPercent')}
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="cf-fix">Prix fixe (FCFA)</Label>
                <Input
                  id="cf-fix"
                  type="number"
                  min={1}
                  {...form.register('fixedPrice')}
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Image du coffret</Label>
            <MediaUploader
              folder="coffrets"
              value={form.watch('image')}
              onChange={(url, key) => {
                form.setValue('image', url);
                if (key) setImageKey(key);
              }}
              onClear={() => {
                form.setValue('image', '');
                setImageKey(undefined);
              }}
            />
          </div>

          <div className="space-y-2">
            <Label>Produits inclus ({selectedItems.length})</Label>
            <CoffretProductPicker
              products={products}
              selected={selectedItems}
              onChange={setSelectedItems}
            />
          </div>

          <CoffretPreviewCard
            tier={form.watch('tier')}
            pricingMode={pricingMode}
            discountPercent={Number(form.watch('discountPercent')) || 0}
            fixedPrice={
              form.watch('fixedPrice')?.trim()
                ? Number(form.watch('fixedPrice')?.trim())
                : undefined
            }
            selected={selectedItems}
            products={products}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2">
              <Label htmlFor="cf-av" className="text-xs cursor-pointer">
                Disponible
              </Label>
              <Switch
                id="cf-av"
                checked={form.watch('estDisponible')}
                onCheckedChange={(v) => form.setValue('estDisponible', v)}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2">
              <Label htmlFor="cf-hid" className="text-xs cursor-pointer">
                Masqué
              </Label>
              <Switch
                id="cf-hid"
                checked={form.watch('estCache')}
                onCheckedChange={(v) => form.setValue('estCache', v)}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2">
              <Label htmlFor="cf-feat" className="text-xs cursor-pointer">
                Mis en avant
              </Label>
              <Switch
                id="cf-feat"
                checked={form.watch('isFeatured')}
                onCheckedChange={(v) => form.setValue('isFeatured', v)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Enregistrement…' : isEditing ? 'Enregistrer' : 'Créer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
