import { Plus } from 'lucide-react';
import { MediaUploader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import type { ProductImage } from '../types';

interface ProductMediaTabProps {
  images: ProductImage[];
  onChange: (next: ProductImage[]) => void;
}

export function ProductMediaTab({ images, onChange }: ProductMediaTabProps) {
  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Uploadez vos photos sur Cloudflare R2 ou collez une URL directe.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...images, { url: '', altText: '' }])}
        >
          <Plus className="size-3.5" /> Ajouter une image
        </Button>
      </div>

      {images.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-xs text-muted-foreground">
          Aucune image ajoutée pour ce produit.
        </p>
      ) : (
        <div className="space-y-3">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-line bg-surface-2/40 p-3"
            >
              <MediaUploader
                folder="products"
                value={img.url}
                onChange={(url, storageKey) =>
                  onChange(
                    images.map((item, i) =>
                      i === idx
                        ? {
                            ...item,
                            url,
                            storageKey: storageKey ?? item.storageKey,
                          }
                        : item,
                    ),
                  )
                }
                onClear={() => onChange(images.filter((_, i) => i !== idx))}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
