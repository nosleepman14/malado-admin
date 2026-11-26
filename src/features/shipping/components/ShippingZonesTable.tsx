import { Globe, MapPin, Pencil, Trash2 } from 'lucide-react';
import { RoleGate } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatFCFA } from '@/lib/format';
import { useToggleShippingZone } from '../hooks';
import type { ShippingZone } from '../types';

interface ShippingZonesTableProps {
  zones: ShippingZone[];
  onEdit: (zone: ShippingZone) => void;
  onDelete: (zone: ShippingZone) => void;
}

function summarizeCoverage(z: ShippingZone): string {
  if (z.scope === 'INTERNATIONAL') {
    return z.countries.length > 0
      ? z.countries.join(', ')
      : 'Reste du monde (fallback international)';
  }
  const parts: string[] = [];
  if (z.regions.length > 0) parts.push(`${z.regions.length} région(s)`);
  if (z.departments.length > 0) parts.push(`${z.departments.length} dépt.`);
  if (z.cities.length > 0) parts.push(`${z.cities.length} ville(s)`);
  return parts.length > 0
    ? parts.join(' · ')
    : 'Couverture Sénégal générale';
}

export function ShippingZonesTable({
  zones,
  onEdit,
  onDelete,
}: ShippingZonesTableProps) {
  const toggleMut = useToggleShippingZone();

  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Zone</TableHead>
            <TableHead>Portée & couverture</TableHead>
            <TableHead>Tarif</TableHead>
            <TableHead>Franco</TableHead>
            <TableHead>Délai</TableHead>
            <TableHead>COD</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {zones.map((zone) => (
            <TableRow key={zone.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{zone.name}</p>
                  {zone.description && (
                    <p className="max-w-xs truncate text-xs text-muted-foreground">
                      {zone.description}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <Badge variant="outline" className="gap-1 text-xs">
                    {zone.scope === 'INTERNATIONAL' ? (
                      <>
                        <Globe className="size-3" /> Diaspora / Intl
                      </>
                    ) : (
                      <>
                        <MapPin className="size-3" /> Sénégal
                      </>
                    )}
                  </Badge>
                  <p className="text-xs text-muted-foreground">
                    {summarizeCoverage(zone)}
                  </p>
                </div>
              </TableCell>
              <TableCell className="tabular-nums font-medium">
                {zone.fee === 0 ? 'Gratuit' : formatFCFA(zone.fee)}
              </TableCell>
              <TableCell className="tabular-nums text-xs text-muted-foreground">
                {zone.freeFrom ? `Dès ${formatFCFA(zone.freeFrom)}` : '—'}
              </TableCell>
              <TableCell className="text-xs">{zone.delayLabel}</TableCell>
              <TableCell>
                {zone.allowCod ? (
                  <Badge className="bg-emeraude/20 text-success border-emeraude/40">
                    Autorisé
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground">
                    Non
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <Switch
                  checked={zone.isActive}
                  disabled={toggleMut.isPending}
                  onCheckedChange={(v) =>
                    toggleMut.mutate({ id: zone.id, isActive: v })
                  }
                  aria-label={`Activer ${zone.name}`}
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => onEdit(zone)}
                    aria-label={`Modifier ${zone.name}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <RoleGate allow={['ADMIN']}>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-danger hover:text-danger"
                      onClick={() => onDelete(zone)}
                      aria-label={`Supprimer ${zone.name}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </RoleGate>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
