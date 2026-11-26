import { Eye, Store, Truck } from 'lucide-react';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime, formatFCFA } from '@/lib/format';
import { ORDER_CHANNEL_LABELS, PAYMENT_METHOD_LABELS } from '../schemas';
import type { AdminOrder } from '../types';

interface OrdersTableProps {
  orders: AdminOrder[];
  onSelect: (order: AdminOrder) => void;
}

export function OrdersTable({ orders, onSelect }: OrdersTableProps) {
  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Commande</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Livraison / Retrait</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead>Paiement</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Détails</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow
              key={order.id}
              className="cursor-pointer hover:bg-surface-2/40"
              onClick={() => onSelect(order)}
            >
              <TableCell>
                <div>
                  <p className="font-mono text-xs font-semibold text-gold">
                    {order.orderNumber}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[0.65rem]">
                      {ORDER_CHANNEL_LABELS[order.channel]}
                    </Badge>
                    <span className="text-[0.7rem] text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                </div>
              </TableCell>

              <TableCell>
                <div>
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.customerPhone}
                  </p>
                </div>
              </TableCell>

              <TableCell>
                <div className="flex items-center gap-1.5 text-xs">
                  {order.deliveryMode === 'PICKUP' ? (
                    <>
                      <Store className="size-3.5 text-gold" />
                      <span>Retrait boutique</span>
                    </>
                  ) : (
                    <>
                      <Truck className="size-3.5 text-gold" />
                      <span>
                        {order.cityName ||
                          order.departmentName ||
                          order.regionName ||
                          order.shippingZoneName ||
                          order.country}
                      </span>
                    </>
                  )}
                </div>
              </TableCell>

              <TableCell className="tabular-nums font-semibold">
                {formatFCFA(order.totalAmount)}
              </TableCell>

              <TableCell>
                <div className="space-y-1">
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <p className="text-[0.7rem] text-muted-foreground">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </p>
                </div>
              </TableCell>

              <TableCell>
                <OrderStatusBadge status={order.status} />
              </TableCell>

              <TableCell
                className="text-right"
                onClick={(e) => e.stopPropagation()}
              >
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => onSelect(order)}
                  aria-label={`Ouvrir ${order.orderNumber}`}
                >
                  <Eye className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
