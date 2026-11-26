import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useCreateCollection, useUpdateCollection } from '../hooks';
import type { Collection } from '../types';

const schema = z.object({
  nom: z.string().min(2, 'Nom requis').max(80),
  slug: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Code couleur hex (#RRGGBB) requis')
    .or(z.literal(''))
    .optional(),
  imageUrl: z.string().optional(),
  position: z.coerce.number().int().min(0),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface CollectionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection: Collection | null;
}

export function CollectionFormDialog({
  open,
  onOpenChange,
  collection,
}: CollectionFormDialogProps) {
  const createMut = useCreateCollection();
  const updateMut = useUpdateCollection();
  const isEditing = Boolean(collection);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nom: '',
      slug: '',
      description: '',
      accentColor: '#C08A4F',
      imageUrl: '',
      position: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (collection) {
      form.reset({
        nom: collection.nom,
        slug: collection.slug,
        description: collection.description ?? '',
        accentColor: collection.accentColor ?? '#C08A4F',
        imageUrl: collection.imageUrl ?? '',
        position: collection.position,
        isActive: collection.isActive,
      });
    } else {
      form.reset({
        nom: '',
        slug: '',
        description: '',
        accentColor: '#C08A4F',
        imageUrl: '',
        position: 0,
        isActive: true,
      });
    }
  }, [collection, open, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      nom: values.nom.trim(),
      slug: values.slug?.trim() || undefined,
      description: values.description?.trim() || undefined,
      accentColor: values.accentColor?.trim() || undefined,
      imageUrl: values.imageUrl?.trim() || undefined,
      position: values.position,
      isActive: values.isActive,
    };

    if (collection) {
      await updateMut.mutateAsync({ id: collection.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  });

  const pending = createMut.isPending || updateMut.isPending;
  const accent = form.watch('accentColor') || '#C08A4F';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            {isEditing ? 'Modifier la collection' : 'Nouvelle collection'}
          </DialogTitle>
          <DialogDescription>
            Identité visuelle et couleur d’accentuation (Fusion, Empreinte, Rubis…).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="col-nom">Nom *</Label>
              <Input id="col-nom" {...form.register('nom')} />
              {form.formState.errors.nom && (
                <p className="text-xs text-danger">
                  {form.formState.errors.nom.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-color">Couleur signature</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(accent) ? accent : '#C08A4F'}
                  onChange={(e) =>
                    form.setValue('accentColor', e.target.value.toUpperCase())
                  }
                  className="h-8 w-10 cursor-pointer rounded-md border border-line bg-transparent p-0.5"
                />
                <Input
                  id="col-color"
                  placeholder="#C08A4F"
                  {...form.register('accentColor')}
                />
              </div>
              {form.formState.errors.accentColor && (
                <p className="text-xs text-danger">
                  {form.formState.errors.accentColor.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="col-desc">Histoire / description</Label>
            <Textarea id="col-desc" rows={2} {...form.register('description')} />
          </div>

          <div className="space-y-1.5">
            <Label>Visuel</Label>
            <MediaUploader
              folder="collections"
              value={form.watch('imageUrl')}
              onChange={(url) => form.setValue('imageUrl', url)}
              onClear={() => form.setValue('imageUrl', '')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <div className="space-y-1.5">
              <Label htmlFor="col-pos">Position</Label>
              <Input
                id="col-pos"
                type="number"
                min={0}
                {...form.register('position')}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5">
              <Label htmlFor="col-active" className="cursor-pointer">
                Collection active
              </Label>
              <Switch
                id="col-active"
                checked={form.watch('isActive')}
                onCheckedChange={(v) => form.setValue('isActive', v)}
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
