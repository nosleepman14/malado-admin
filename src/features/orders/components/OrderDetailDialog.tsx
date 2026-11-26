import { useState } from 'react';
import { ExternalLink, MessageCircle } from 'lucide-react';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/features/auth/useAuth';
import { formatDateTime, formatFCFA } from '@/lib/format';
import {
  useOrderDetailQuery,
  useUpdateOrderPaymentStatus,
  useUpdateOrderStatus,
} from '../hooks';
import {
  ALLOWED_ORDER_TRANSITIONS,
  ORDER_CHANNEL_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../schemas';
import type { AdminOrder, OrderStatus, PaymentStatus } from '../types';

interface OrderDetailDialogProps {
  orderId: string | null;
  onClose: () => void;
}

function OrderDetailContent({ order }: { order: AdminOrder }) {
  const { isAdmin } = useAuth();
  const statusMut = useUpdateOrderStatus();
  const paymentMut = useUpdateOrderPaymentStatus();

  const allowedNext = ALLOWED_ORDER_TRANSITIONS[order.status] ?? [];
  const [nextStatus, setNextStatus] = useState<string>(allowedNext[0] ?? '');
  const [statusNote, setStatusNote] = useState('');

  const [nextPaymentStatus, setNextPaymentStatus] = useState<PaymentStatus>(
    order.paymentStatus,
  );
  const [paymentNote, setPaymentNote] = useState('');

  const availablePaymentStatuses: PaymentStatus[] = isAdmin
    ? ['PENDING', 'PAID', 'FAILED', 'REFUNDED']
    : ['PENDING', 'PAID', 'FAILED'];

  const phoneDigits = order.customerPhone.replace(/\D/g, '');
  const waText = encodeURIComponent(
    `Bonjour ${order.customerName}, nous vous contactons au sujet de votre commande MALADO ${order.orderNumber}.`,
  );

  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
          <Badge variant="outline">
            {ORDER_CHANNEL_LABELS[order.channel]}
          </Badge>
          <Badge variant="outline">
            {PAYMENT_METHOD_LABELS[order.paymentMethod]} ({order.paymentProvider}
            )
          </Badge>
        </div>

        {phoneDigits && (
          <a
            href={`https://wa.me/${phoneDigits}?text=${waText}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-wa px-3 py-1.5 text-xs font-medium text-[#06281a] hover:brightness-105"
          >
            <MessageCircle className="size-3.5" />
            Contacter client
            <ExternalLink className="size-3" />
          </a>
        )}
      </div>

      {/* Customer & Delivery Info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1 rounded-xl border border-line p-3.5">
          <p className="eyebrow">Client</p>
          <p className="font-medium">{order.customerName}</p>
          <p className="text-muted-foreground">{order.customerPhone}</p>
          {order.customerEmail && (
            <p className="text-muted-foreground">{order.customerEmail}</p>
          )}
          {order.recipientName && (
            <p className="mt-2 text-xs text-gold">
              Destinataire cadeau : {order.recipientName} (
              {order.recipientPhone ?? 'tél. non précisé'})
            </p>
          )}
        </div>

        <div className="space-y-1 rounded-xl border border-line p-3.5">
          <p className="eyebrow">
            {order.deliveryMode === 'PICKUP'
              ? 'Retrait boutique'
              : 'Livraison'}
          </p>
          <p className="font-medium">
            {order.shippingZoneName ||
              (order.deliveryMode === 'PICKUP'
                ? 'Boutique Dakar'
                : 'Zone standard')}
          </p>
          {order.deliveryMode === 'DELIVERY' && (
            <p className="text-muted-foreground">
              {[order.address, order.cityName, order.departmentName, order.regionName, order.country]
                .filter(Boolean)
                .join(', ')}
            </p>
          )}
          {order.giftMessage && (
            <p className="mt-2 rounded bg-surface-2/60 p-2 text-xs italic">
              Mot cadeau : « {order.giftMessage} »
            </p>
          )}
        </div>
      </div>

      {/* Order Items */}
      <div className="space-y-2">
        <p className="eyebrow">Articles commandés</p>
        <div className="divide-y divide-line rounded-xl border border-line">
          {order.produits.map((line) => (
            <div
              key={line.id}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5"
            >
              <div>
                <p className="font-medium">
                  {line.quantite} × {line.productName}
                </p>
                {line.customization && (
                  <p className="mt-0.5 text-xs text-gold">
                    {[
                      line.customization.inscription
                        ? `Gravure : « ${line.customization.inscription} »`
                        : null,
                      line.customization.wristSizeCm
                        ? `Poignet : ${line.customization.wristSizeCm} cm`
                        : null,
                      line.customization.note ?? null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
                {line.unitCost !== null && (
                  <p className="text-xs text-muted-foreground">
                    Coût d’achat unitaire : {formatFCFA(line.unitCost)}
                  </p>
                )}
              </div>
              <span className="tabular-nums font-medium">
                {formatFCFA(line.unitPrice * line.quantite)}
              </span>
            </div>
          ))}
          {order.coffrets.map((line) => (
            <div
              key={line.id}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5"
            >
              <p className="font-medium">
                {line.quantite} × Coffret {line.coffretName}
              </p>
              <span className="tabular-nums font-medium">
                {formatFCFA(line.unitPrice * line.quantite)}
              </span>
            </div>
          ))}
          {order.customCoffrets.map((line) => (
            <div
              key={line.id}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5"
            >
              <p className="font-medium">
                {line.quantite} × Coffret sur mesure ({line.tier}, −
                {line.discountPercent}%)
              </p>
              <span className="tabular-nums font-medium">
                {formatFCFA(line.unitPrice * line.quantite)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Totals */}
      <div className="space-y-1.5 rounded-xl border border-gold/40 bg-surface-2/50 p-4">
        <div className="flex justify-between text-muted-foreground">
          <span>Sous-total articles</span>
          <span className="tabular-nums">{formatFCFA(order.subtotalAmount)}</span>
        </div>
        {order.discountAmount > 0 && (
          <div className="flex justify-between text-success">
            <span>
              Code promo{' '}
              {order.promoCodeSnapshot ? `(${order.promoCodeSnapshot})` : ''}
            </span>
            <span className="tabular-nums">
              −{formatFCFA(order.discountAmount)}
            </span>
          </div>
        )}
        {order.loyaltyDiscountAmount > 0 && (
          <div className="flex justify-between text-success">
            <span>
              Remise fidélité ({order.loyaltyPointsRedeemed} pts utilisés)
            </span>
            <span className="tabular-nums">
              −{formatFCFA(order.loyaltyDiscountAmount)}
            </span>
          </div>
        )}
        <div className="flex justify-between text-muted-foreground">
          <span>Livraison</span>
          <span className="tabular-nums">
            {order.shippingFee === 0
              ? 'Offerte'
              : formatFCFA(order.shippingFee)}
          </span>
        </div>
        <div className="hairline my-1" />
        <div className="flex justify-between text-base font-semibold">
          <span>Total commande</span>
          <span className="display text-2xl text-gold">
            {formatFCFA(order.totalAmount)}
          </span>
        </div>
        {order.loyaltyPointsEarned > 0 && (
          <p className="text-xs text-success">
            +{order.loyaltyPointsEarned} pts de fidélité crédités au client
          </p>
        )}
      </div>

      {/* Status & Payment Controls */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-line p-4">
          <p className="eyebrow">Faire évoluer le statut</p>
          {allowedNext.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Statut final atteint ({ORDER_STATUS_LABELS[order.status]}).
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs">Nouveau statut</Label>
                <Select value={nextStatus} onValueChange={setNextStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allowedNext.map((s) => (
                      <SelectItem key={s} value={s}>
                        {ORDER_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Textarea
                rows={2}
                placeholder="Note interne (optionnelle)…"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
              />
              <Button
                type="button"
                size="sm"
                className="w-full"
                disabled={!nextStatus || statusMut.isPending}
                onClick={async () => {
                  await statusMut.mutateAsync({
                    id: order.id,
                    payload: {
                      status: nextStatus as OrderStatus,
                      note: statusNote.trim() || undefined,
                    },
                  });
                  setStatusNote('');
                }}
              >
                {statusMut.isPending ? 'Mise à jour…' : 'Appliquer le statut'}
              </Button>
            </>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-line p-4">
          <p className="eyebrow">Règlement & Transactions</p>
          <div className="space-y-1.5">
            <Label className="text-xs">Statut paiement</Label>
            <Select
              value={nextPaymentStatus}
              onValueChange={(v) => setNextPaymentStatus(v as PaymentStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availablePaymentStatuses.map((s) => (
                  <SelectItem key={s} value={s}>
                    {PAYMENT_STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Textarea
            rows={2}
            placeholder="Référence / motif paiement (optionnel)…"
            value={paymentNote}
            onChange={(e) => setPaymentNote(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            disabled={
              nextPaymentStatus === order.paymentStatus || paymentMut.isPending
            }
            onClick={async () => {
              await paymentMut.mutateAsync({
                commandeId: order.id,
                payload: {
                  paymentStatus: nextPaymentStatus,
                  note: paymentNote.trim() || undefined,
                },
              });
              setPaymentNote('');
            }}
          >
            {paymentMut.isPending
              ? 'Enregistrement…'
              : 'Mettre à jour le paiement'}
          </Button>
          {order.payments.length > 0 && (
            <div className="space-y-1 pt-1 text-xs text-muted-foreground">
              {order.payments.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between border-t border-line/60 pt-1"
                >
                  <span>
                    {tx.provider} ({tx.method})
                  </span>
                  <span>
                    {PAYMENT_STATUS_LABELS[tx.status]} ·{' '}
                    {formatFCFA(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {order.notes && (
        <div className="rounded-xl border border-line bg-surface-2/30 p-3 text-xs whitespace-pre-line">
          <p className="eyebrow mb-1">Notes</p>
          {order.notes}
        </div>
      )}
    </div>
  );
}

export function OrderDetailDialog({ orderId, onClose }: OrderDetailDialogProps) {
  const { data: order, isLoading } = useOrderDetailQuery(orderId);

  return (
    <Dialog open={Boolean(orderId)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">
            {order ? `Commande ${order.orderNumber}` : 'Détail commande'}
          </DialogTitle>
          <DialogDescription>
            {order
              ? `Créée le ${formatDateTime(order.createdAt)}`
              : 'Chargement des informations…'}
          </DialogDescription>
        </DialogHeader>

        {isLoading || !order ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <OrderDetailContent
            key={`${order.id}-${order.status}-${order.paymentStatus}`}
            order={order}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
