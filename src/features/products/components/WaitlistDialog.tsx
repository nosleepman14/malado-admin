import { useMemo } from 'react';
import { BellRing, CheckCircle2, Clock, ExternalLink, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/format';
import { useNotifyProductWaitlist, useProductWaitlistQuery } from '../hooks';
import type { AdminProduct } from '../types';

interface WaitlistDialogProps {
  product: AdminProduct | null;
  onClose: () => void;
}

export function WaitlistDialog({ product, onClose }: WaitlistDialogProps) {
  const { data: entries = [], isLoading } = useProductWaitlistQuery(
    product?.id ?? null,
  );
  const notifyMut = useNotifyProductWaitlist();

  const pendingEntries = useMemo(
    () => entries.filter((e) => !e.notifiedAt),
    [entries],
  );
  const notifiedCount = entries.length - pendingEntries.length;

  return (
    <Dialog open={Boolean(product)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            Liste d’attente — {product?.nom}
          </DialogTitle>
          <DialogDescription>
            Clientes souhaitant être prévenues dès le retour en disponibilité.
          </DialogDescription>
        </DialogHeader>

        {!isLoading && entries.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-or/20 text-gold border-or/40">
                <Clock className="size-3" /> {pendingEntries.length} en attente
              </Badge>
              <Badge className="bg-emeraude/20 text-success border-emeraude/40">
                <CheckCircle2 className="size-3" /> {notifiedCount} déjà
                relancé(s)
              </Badge>
            </div>

            {product && (
              <Button
                type="button"
                size="sm"
                disabled={
                  !product.estDisponible ||
                  pendingEntries.length === 0 ||
                  notifyMut.isPending
                }
                onClick={() => notifyMut.mutate(product.id)}
              >
                <BellRing className="size-3.5" />
                {notifyMut.isPending
                  ? 'Envoi en cours…'
                  : 'Relancer les contacts en attente'}
              </Button>
            )}
          </div>
        )}

        {product && !product.estDisponible && pendingEntries.length > 0 && (
          <p className="rounded-lg border border-or/30 bg-or/10 px-3 py-2 text-xs text-gold">
            Marquez d’abord cette pièce comme disponible pour envoyer les
            notifications e-mail et SMS automatiques.
          </p>
        )}

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : entries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted-foreground">
            Aucune demande en attente pour ce produit.
          </p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {entries.map((entry) => {
              const digits = entry.phone?.replace(/\D/g, '');
              const msg = encodeURIComponent(
                `Bonjour ! Bonne nouvelle : « ${product?.nom ?? ''} » est de nouveau disponible sur MALADO.`,
              );
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/40 px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate font-medium">
                      {entry.phone || entry.email || 'Contact anonyme'}
                    </p>
                    {entry.phone && entry.email && (
                      <p className="truncate text-xs text-muted-foreground">
                        {entry.email}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Inscrit le {formatDateTime(entry.createdAt)}
                      {entry.notifiedAt
                        ? ` · Relancé le ${formatDateTime(entry.notifiedAt)}`
                        : ' · En attente'}
                    </p>
                  </div>
                  {digits && (
                    <a
                      href={`https://wa.me/${digits}?text=${msg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-wa px-3 py-1.5 text-xs font-medium text-[#06281a] hover:brightness-105"
                    >
                      <MessageCircle className="size-3.5" />
                      WhatsApp
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
