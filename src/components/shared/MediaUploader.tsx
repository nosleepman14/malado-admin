import { type ChangeEvent, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import { extractApiError } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type MediaFolder =
  | 'products'
  | 'coffrets'
  | 'categories'
  | 'collections'
  | 'models-3d';

export interface UploadedMediaResult {
  key: string;
  url: string;
  contentType: string;
  size: number;
}

interface MediaUploaderProps {
  folder: MediaFolder;
  value?: string;
  onChange: (url: string, key?: string) => void;
  onClear?: () => void;
  accept?: string;
  placeholder?: string;
}

export function MediaUploader({
  folder,
  value,
  onChange,
  onClear,
  accept = 'image/jpeg,image/png,image/webp,image/avif',
  placeholder = 'https://cdn.malado.fr/...',
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const res = await apiClient.upload<UploadedMediaResult>(
        `/media/upload?folder=${folder}`,
        file,
      );
      onChange(res.url, res.key);
      toast.success('Média envoyé sur Cloudflare R2');
    } catch (err) {
      toast.error(
        extractApiError(
          err,
          'Impossible d’envoyer le fichier (vérifiez la configuration R2)',
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-surface"
        />
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-gold">
          {uploading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <ImagePlus className="size-3.5 text-gold" />
          )}
          <span>{uploading ? 'Envoi…' : 'Uploader R2'}</span>
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            className="sr-only"
            onChange={handleFile}
          />
        </label>
        {value && onClear && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClear}
            aria-label="Retirer le média"
          >
            <Trash2 className="size-3.5 text-danger" />
          </Button>
        )}
      </div>

      {value && folder !== 'models-3d' && (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 p-2">
          <img
            src={value}
            alt="Aperçu"
            className="size-12 rounded-lg object-cover bg-surface"
          />
          <span className="truncate text-xs text-muted-foreground">{value}</span>
        </div>
      )}
    </div>
  );
}
