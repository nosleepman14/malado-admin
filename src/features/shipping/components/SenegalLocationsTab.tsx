import { useState } from 'react';
import { DatabaseZap, Plus } from 'lucide-react';
import { RoleGate } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/features/auth/useAuth';
import {
  useCitiesQuery,
  useCreateLocationItem,
  useDepartmentsQuery,
  useRegionsQuery,
  useSeedSenegalLocations,
  useToggleLocationItem,
} from '../hooks';

export function SenegalLocationsTab() {
  const { isAdmin } = useAuth();
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    string | null
  >(null);

  const [newRegCode, setNewRegCode] = useState('');
  const [newRegName, setNewRegName] = useState('');
  const [newDeptCode, setNewDeptCode] = useState('');
  const [newDeptName, setNewDeptName] = useState('');
  const [newCityName, setNewCityName] = useState('');

  const { data: regions = [], isLoading: loadingRegions } =
    useRegionsQuery(true);
  const activeRegionId = selectedRegionId ?? regions[0]?.id ?? null;

  const { data: departments = [], isLoading: loadingDepts } =
    useDepartmentsQuery(activeRegionId, true);
  const activeDepartmentId = selectedDepartmentId ?? departments[0]?.id ?? null;

  const { data: cities = [], isLoading: loadingCities } = useCitiesQuery(
    activeDepartmentId,
    true,
  );

  const seedMut = useSeedSenegalLocations();
  const createMut = useCreateLocationItem();
  const toggleMut = useToggleLocationItem();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/40 p-4">
        <div>
          <p className="font-medium">
            Hiérarchie officielle du Sénégal (14 régions, 46 départements &
            communes)
          </p>
          <p className="text-xs text-muted-foreground">
            Activez/désactivez ou enrichissez les villes disponibles au checkout.
          </p>
        </div>

        <RoleGate allow={['ADMIN']}>
          <Button
            type="button"
            variant="outline"
            disabled={seedMut.isPending}
            onClick={() => seedMut.mutate()}
          >
            <DatabaseZap className="size-4" />
            {seedMut.isPending
              ? 'Synchronisation…'
              : 'Synchroniser le référentiel officiel'}
          </Button>
        </RoleGate>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Regions Column */}
        <div className="luxe-card flex flex-col gap-3 p-4">
          <p className="eyebrow">1. Régions ({regions.length})</p>
          {isAdmin && (
            <div className="flex gap-1.5">
              <Input
                placeholder="Code (SN-XX)"
                className="w-24"
                value={newRegCode}
                onChange={(e) => setNewRegCode(e.target.value.toUpperCase())}
              />
              <Input
                placeholder="Nouvelle région"
                value={newRegName}
                onChange={(e) => setNewRegName(e.target.value)}
              />
              <Button
                type="button"
                size="icon"
                disabled={
                  !newRegCode.trim() || !newRegName.trim() || createMut.isPending
                }
                onClick={async () => {
                  await createMut.mutateAsync({
                    kind: 'region',
                    code: newRegCode.trim(),
                    name: newRegName.trim(),
                  });
                  setNewRegCode('');
                  setNewRegName('');
                }}
                aria-label="Ajouter une région"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          )}
          <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
            {loadingRegions ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              regions.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                    activeRegionId === r.id
                      ? 'border-gold bg-surface-2/80'
                      : 'border-line hover:bg-surface-2/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRegionId(r.id);
                      setSelectedDepartmentId(null);
                    }}
                    className="flex-1 text-left font-medium"
                  >
                    {r.name}{' '}
                    <span className="text-xs text-muted-foreground">
                      ({r.code})
                    </span>
                  </button>
                  {isAdmin && (
                    <Switch
                      checked={r.isActive}
                      onCheckedChange={(v) =>
                        toggleMut.mutate({
                          kind: 'region',
                          id: r.id,
                          isActive: v,
                        })
                      }
                      aria-label={`Activer ${r.name}`}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Departments Column */}
        <div className="luxe-card flex flex-col gap-3 p-4">
          <p className="eyebrow">2. Départements ({departments.length})</p>
          {isAdmin && activeRegionId && (
            <div className="flex gap-1.5">
              <Input
                placeholder="Code"
                className="w-24"
                value={newDeptCode}
                onChange={(e) => setNewDeptCode(e.target.value.toUpperCase())}
              />
              <Input
                placeholder="Nouveau département"
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
              />
              <Button
                type="button"
                size="icon"
                disabled={
                  !newDeptCode.trim() ||
                  !newDeptName.trim() ||
                  createMut.isPending
                }
                onClick={async () => {
                  await createMut.mutateAsync({
                    kind: 'department',
                    code: newDeptCode.trim(),
                    name: newDeptName.trim(),
                    regionId: activeRegionId,
                  });
                  setNewDeptCode('');
                  setNewDeptName('');
                }}
                aria-label="Ajouter un département"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          )}
          <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
            {loadingDepts ? (
              <Skeleton className="h-40 w-full" />
            ) : departments.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted-foreground">
                Sélectionnez une région.
              </p>
            ) : (
              departments.map((d) => (
                <div
                  key={d.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                    activeDepartmentId === d.id
                      ? 'border-gold bg-surface-2/80'
                      : 'border-line hover:bg-surface-2/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDepartmentId(d.id)}
                    className="flex-1 text-left font-medium"
                  >
                    {d.name}
                  </button>
                  {isAdmin && (
                    <Switch
                      checked={d.isActive}
                      onCheckedChange={(v) =>
                        toggleMut.mutate({
                          kind: 'department',
                          id: d.id,
                          isActive: v,
                        })
                      }
                      aria-label={`Activer ${d.name}`}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Cities Column */}
        <div className="luxe-card flex flex-col gap-3 p-4">
          <p className="eyebrow">3. Villes & Communes ({cities.length})</p>
          {isAdmin && activeDepartmentId && (
            <div className="flex gap-1.5">
              <Input
                placeholder="Ajouter ville / commune…"
                value={newCityName}
                onChange={(e) => setNewCityName(e.target.value)}
              />
              <Button
                type="button"
                size="icon"
                disabled={!newCityName.trim() || createMut.isPending}
                onClick={async () => {
                  await createMut.mutateAsync({
                    kind: 'city',
                    name: newCityName.trim(),
                    departmentId: activeDepartmentId,
                  });
                  setNewCityName('');
                }}
                aria-label="Ajouter une ville"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          )}
          <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
            {loadingCities ? (
              <Skeleton className="h-40 w-full" />
            ) : cities.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted-foreground">
                Aucune commune enregistrée dans ce département (la livraison
                utilise le département parent).
              </p>
            ) : (
              cities.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-sm"
                >
                  <span className="truncate font-medium">{c.name}</span>
                  {isAdmin && (
                    <Switch
                      checked={c.isActive}
                      onCheckedChange={(v) =>
                        toggleMut.mutate({
                          kind: 'city',
                          id: c.id,
                          isActive: v,
                        })
                      }
                      aria-label={`Activer ${c.name}`}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
