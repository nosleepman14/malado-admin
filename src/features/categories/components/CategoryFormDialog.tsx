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
import { useCreateCategory, useUpdateCategory } from '../hooks';
import type { Category } from '../types';

const schema = z.object({
  nom: z.string().min(2, 'Nom requis (min 2 caractères)').max(80),
  slug: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  imageUrl: z.string().optional(),
  position: z.coerce.number().int().min(0),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
}: CategoryFormDialogProps) {
  const createMut = useCreateCategory();
  const updateMut = useUpdateCategory();
  const isEditing = Boolean(category);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nom: '',
      slug: '',
      description: '',
      imageUrl: '',
      position: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (category) {
      form.reset({
        nom: category.nom,
        slug: category.slug,
        description: category.description ?? '',
        imageUrl: category.imageUrl ?? '',
        position: category.position,
        isActive: category.isActive,
      });
    } else {
      form.reset({
        nom: '',
        slug: '',
        description: '',
        imageUrl: '',
        position: 0,
        isActive: true,
      });
    }
  }, [category, open, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      nom: values.nom.trim(),
      slug: values.slug?.trim() || undefined,
      description: values.description?.trim() || undefined,
      imageUrl: values.imageUrl?.trim() || undefined,
      position: values.position,
      isActive: values.isActive,
    };

    if (category) {
      await updateMut.mutateAsync({ id: category.id, payload });
    } else {
      await createMut.mutateAsync(payload);
    }
    onOpenChange(false);
  });

  const pending = createMut.isPending || updateMut.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            {isEditing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
          </DialogTitle>
          <DialogDescription>
            Organisez les univers du catalogue (Montres, Sacs, Bijoux…).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-nom">Nom *</Label>
              <Input id="cat-nom" {...form.register('nom')} />
              {form.formState.errors.nom && (
                <p className="text-xs text-danger">
                  {form.formState.errors.nom.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-slug">Slug (auto si vide)</Label>
              <Input id="cat-slug" {...form.register('slug')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea id="cat-desc" rows={2} {...form.register('description')} />
          </div>

          <div className="space-y-1.5">
            <Label>Image</Label>
            <MediaUploader
              folder="categories"
              value={form.watch('imageUrl')}
              onChange={(url) => form.setValue('imageUrl', url)}
              onClear={() => form.setValue('imageUrl', '')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <div className="space-y-1.5">
              <Label htmlFor="cat-pos">Ordre d’affichage</Label>
              <Input
                id="cat-pos"
                type="number"
                min={0}
                {...form.register('position')}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5">
              <Label htmlFor="cat-active" className="cursor-pointer">
                Catégorie active
              </Label>
              <Switch
                id="cat-active"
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
