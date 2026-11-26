import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import type { Category } from '@/features/categories/types';
import type { Collection } from '@/features/collections/types';
import { useCreateProduct, useUpdateProduct } from '../hooks';
import {
  PRODUCT_GENDERS,
  PRODUCT_TYPES,
  type ProductFormValues,
  buildProductPayload,
  productFormSchema,
  toProductFormDefaults,
} from '../schemas';
import type {
  AdminProduct,
  ProductGender,
  ProductImage,
  ProductSpec,
  ProductType,
} from '../types';
import { ProductMediaTab } from './ProductMediaTab';
import { ProductSpecsTab } from './ProductSpecsTab';

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: AdminProduct | null;
  categories: Category[];
  collections: Collection[];
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  categories,
  collections,
}: ProductFormDialogProps) {
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();
  const isEditing = Boolean(product);

  const [images, setImages] = useState<ProductImage[]>([]);
  const [specs, setSpecs] = useState<ProductSpec[]>([]);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toProductFormDefaults(null),
  });

  useEffect(() => {
    form.reset(toProductFormDefaults(product, categories[0]?.id ?? ''));
    if (product) {
      setImages(product.images ?? []);
      setSpecs(Array.isArray(product.specs) ? product.specs : []);
    } else {
      setImages([]);
      setSpecs([]);
    }
  }, [product, open, categories, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = buildProductPayload(values, images, specs);

    if (product) {
      await updateMut.mutateAsync({ id: product.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  });

  const pending = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            {isEditing ? `Modifier « ${product?.nom} »` : 'Nouveau produit'}
          </DialogTitle>
          <DialogDescription>
            En V1, activez simplement la disponibilité sans saisir de quantité.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-5">
          <Tabs defaultValue="general">
            <TabsList className="w-full">
              <TabsTrigger value="general">Général</TabsTrigger>
              <TabsTrigger value="pricing">Prix &amp; Dispo</TabsTrigger>
              <TabsTrigger value="media">Médias R2</TabsTrigger>
              <TabsTrigger value="specs">Specs &amp; 3D</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 pt-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pr-nom">Nom *</Label>
                  <Input id="pr-nom" {...form.register('nom')} />
                  {form.formState.errors.nom && (
                    <p className="text-xs text-danger">
                      {form.formState.errors.nom.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pr-slug">Slug (auto si vide)</Label>
                  <Input id="pr-slug" {...form.register('slug')} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pr-sku">SKU (optionnel)</Label>
                  <Input id="pr-sku" {...form.register('sku')} />
                </div>

                <div className="space-y-1.5">
                  <Label>Catégorie *</Label>
                  <Select
                    value={form.watch('categorieId')}
                    onValueChange={(v) => form.setValue('categorieId', v)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choisir…" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nom}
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

                <div className="space-y-1.5">
                  <Label>Collection</Label>
                  <Select
                    value={form.watch('collectionId') || 'NONE'}
                    onValueChange={(v) =>
                      form.setValue('collectionId', v === 'NONE' ? '' : v)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Aucune" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">Aucune collection</SelectItem>
                      {collections.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select
                    value={form.watch('type')}
                    onValueChange={(v) => form.setValue('type', v as ProductType)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Genre</Label>
                  <Select
                    value={form.watch('gender')}
                    onValueChange={(v) =>
                      form.setValue('gender', v as ProductGender)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_GENDERS.map((g) => (
                        <SelectItem key={g} value={g}>
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pr-desc">Description</Label>
                  <Textarea
                    id="pr-desc"
                    rows={3}
                    {...form.register('description')}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4 pt-2">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="pr-prix">Prix de vente (FCFA) *</Label>
                  <Input
                    id="pr-prix"
                    type="number"
                    min={0}
                    {...form.register('prix')}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pr-reg">Prix barré catalogue</Label>
                  <Input
                    id="pr-reg"
                    type="number"
                    min={0}
                    placeholder="Optionnel"
                    {...form.register('regularPrice')}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pr-cost">Coût d’achat (optionnel V1)</Label>
                  <Input
                    id="pr-cost"
                    type="number"
                    min={0}
                    placeholder="Laisser vide si inconnu"
                    {...form.register('coutAchat')}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-line p-3.5">
                  <div>
                    <Label htmlFor="pr-avail" className="cursor-pointer">
                      Produit disponible
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Contrôle l’achat immédiat sur la boutique
                    </p>
                  </div>
                  <Switch
                    id="pr-avail"
                    checked={form.watch('estDisponible')}
                    onCheckedChange={(v) => form.setValue('estDisponible', v)}
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line p-3.5">
                  <div>
                    <Label htmlFor="pr-hidden" className="cursor-pointer">
                      Masquer (brouillon)
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Invisible pour les clientes
                    </p>
                  </div>
                  <Switch
                    id="pr-hidden"
                    checked={form.watch('estCache')}
                    onCheckedChange={(v) => form.setValue('estCache', v)}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="media">
              <ProductMediaTab images={images} onChange={setImages} />
            </TabsContent>

            <TabsContent value="specs">
              <ProductSpecsTab
                is3dEnabled={form.watch('is3dEnabled')}
                model3dUrl={form.watch('model3dUrl') ?? ''}
                onToggle3d={(v) => form.setValue('is3dEnabled', v)}
                onChangeModel3dUrl={(url) => form.setValue('model3dUrl', url)}
                specs={specs}
                onChangeSpecs={setSpecs}
              />
            </TabsContent>
          </Tabs>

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
