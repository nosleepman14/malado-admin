import { Plus, Trash2 } from 'lucide-react';
import { MediaUploader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { ProductSpec } from '../types';

interface ProductSpecsTabProps {
  is3dEnabled: boolean;
  model3dUrl: string;
  onToggle3d: (enabled: boolean) => void;
  onChangeModel3dUrl: (url: string) => void;
  specs: ProductSpec[];
  onChangeSpecs: (next: ProductSpec[]) => void;
}

export function ProductSpecsTab({
  is3dEnabled,
  model3dUrl,
  onToggle3d,
  onChangeModel3dUrl,
  specs,
  onChangeSpecs,
}: ProductSpecsTabProps) {
  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center justify-between rounded-xl border border-line p-3.5">
        <div>
          <Label htmlFor="pr-3d" className="cursor-pointer">
            Activer la vue 3D (Atelier)
          </Label>
          <p className="text-xs text-muted-foreground">
            Permet la personnalisation 3D sur la fiche
          </p>
        </div>
        <Switch
          id="pr-3d"
          checked={is3dEnabled}
          onCheckedChange={onToggle3d}
        />
      </div>

      {is3dEnabled && (
        <div className="space-y-1.5">
          <Label>Modèle 3D (.glb / .gltf) — Optionnel</Label>
          <p className="text-xs text-muted-foreground">
            Uploadez un fichier binaire <code>.glb</code> (recommandé, max 15 Mo)
            ou <code>.gltf</code>, ou laissez vide pour utiliser le rendu 3D
            procédural de l’Atelier.
          </p>
          <MediaUploader
            folder="models-3d"
            accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
            value={model3dUrl}
            onChange={onChangeModel3dUrl}
            onClear={() => onChangeModel3dUrl('')}
            placeholder="Optionnel : https://cdn.malado.fr/models-3d/fusion.glb"
          />
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <Label>Caractéristiques techniques</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChangeSpecs([...specs, { label: '', value: '' }])}
          >
            <Plus className="size-3.5" /> Ajouter
          </Button>
        </div>
        {specs.map((spec, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <Input
              placeholder="Ex : Boîtier"
              value={spec.label}
              onChange={(e) =>
                onChangeSpecs(
                  specs.map((s, i) =>
                    i === idx ? { ...s, label: e.target.value } : s,
                  ),
                )
              }
            />
            <Input
              placeholder="Ex : Acier 40mm"
              value={spec.value}
              onChange={(e) =>
                onChangeSpecs(
                  specs.map((s, i) =>
                    i === idx ? { ...s, value: e.target.value } : s,
                  ),
                )
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onChangeSpecs(specs.filter((_, i) => i !== idx))}
              aria-label="Supprimer la caractéristique"
            >
              <Trash2 className="size-4 text-danger" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
