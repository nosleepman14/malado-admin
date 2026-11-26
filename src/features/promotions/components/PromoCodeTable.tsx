import { Copy, Handshake, Pencil, Ticket, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  EmptyState,
  PromotionStatusBadge,
  RoleGate,
} from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, formatFCFA } from '@/lib/format';
import type { PromoCode } from '../types';

interface PromoCodeTableProps {
  promoCodes: PromoCode[];
  isLoading: boolean;
  onEdit: (code: PromoCode) => void;
  onToggleActive: (code: PromoCode, isActive: boolean) => void;
  onDelete: (code: PromoCode) => void;
  onCreateNew: () => void;
}

export function PromoCodeTable({
  promoCodes,
  isLoading,
  onEdit,
  onToggleActive,
  onDelete,
  onCreateNew,
}: PromoCodeTableProps) {
  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Code « ${code} » copié dans le presse-papiers`);
    } catch {
      toast.error('Impossible de copier automatiquement le code');
    }
  };

  if (isLoading) {
    return (
      <div className="luxe-card space-y-3 p-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (promoCodes.length === 0) {
    return (
      <EmptyState
        icon={Ticket}
        title="Aucun code promotionnel"
        description="Créez des codes exclusifs pour vos clientes VIP, campagnes influenceuses ou partenaires."
        action={
          <Button onClick={onCreateNew}>Créer un code promo</Button>
        }
      />
    );
  }

  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Avantage</TableHead>
            <TableHead>Partenaire</TableHead>
            <TableHead>Utilisations</TableHead>
            <TableHead>Validité</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Actif</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {promoCodes.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <code className="rounded border border-gold/40 bg-or/15 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-gold">
                    {item.code}
                  </code>
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    onClick={() => copyCode(item.code)}
                    aria-label={`Copier ${item.code}`}
                  >
                    <Copy className="size-3.5" />
                  </Button>
                </div>
                {item.description && (
                  <p className="mt-1 max-w-[200px] truncate text-xs text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </TableCell>
              <TableCell>
                <div className="space-y-0.5">
                  <span className="font-semibold text-foreground">
                    {item.type === 'PERCENT'
                      ? `−${item.value} %`
                      : `−${formatFCFA(item.value)}`}
                  </span>
                  {item.minOrderAmount !== null && (
                    <p className="text-[0.7rem] text-muted-foreground">
                      Min. {formatFCFA(item.minOrderAmount)}
                    </p>
                  )}
                  {item.maxDiscount !== null && (
                    <p className="text-[0.7rem] text-muted-foreground">
                      Plafond {formatFCFA(item.maxDiscount)}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {item.partnerName ? (
                  <div className="space-y-0.5">
                    <Badge variant="outline" className="gap-1">
                      <Handshake className="size-3 text-gold" />
                      {item.partnerName}
                    </Badge>
                    {item.partnerCommissionPercent !== null && (
                      <p className="text-[0.7rem] text-muted-foreground">
                        Comm. {item.partnerCommissionPercent} %
                      </p>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-xs">
                <span className="font-medium">{item.currentUses}</span>
                <span className="text-muted-foreground">
                  {' '}
                  / {item.maxUses ?? '∞'}
                </span>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {formatDate(item.startsAt)} → {formatDate(item.endsAt)}
              </TableCell>
              <TableCell>
                <PromotionStatusBadge
                  isActive={item.isActive}
                  startsAt={item.startsAt}
                  endsAt={item.endsAt}
                />
              </TableCell>
              <TableCell>
                <Switch
                  checked={item.isActive}
                  onCheckedChange={(checked) => onToggleActive(item, checked)}
                  aria-label={`Activer ou désactiver ${item.code}`}
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => onEdit(item)}
                    aria-label={`Modifier ${item.code}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <RoleGate allow={['ADMIN']}>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-danger hover:bg-rubis/15"
                      onClick={() => onDelete(item)}
                      aria-label={`Supprimer ${item.code}`}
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
