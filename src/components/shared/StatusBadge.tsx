import { Badge } from '@/components/ui/badge';
import type { UserRole } from '@/stores/useAuthStore';

export function AvailabilityBadge({
  available,
  hidden,
}: {
  available: boolean;
  hidden?: boolean;
}) {
  if (hidden) {
    return (
      <Badge variant="outline" className="border-line text-muted-foreground">
        Masqué
      </Badge>
    );
  }
  return available ? (
    <Badge className="bg-emeraude/20 text-success border-emeraude/40">
      Disponible
    </Badge>
  ) : (
    <Badge className="bg-rubis/20 text-danger border-rubis/40">
      Indisponible
    </Badge>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === 'ADMIN') {
    return (
      <Badge className="bg-or/20 text-gold border-or/40">Admin</Badge>
    );
  }
  if (role === 'AGENT') {
    return (
      <Badge className="bg-saphir/25 text-fg border-saphir/50">Agent</Badge>
    );
  }
  return <Badge variant="secondary">Client</Badge>;
}

export function PromotionStatusBadge({
  isActive,
  startsAt,
  endsAt,
}: {
  isActive: boolean;
  startsAt: string;
  endsAt: string;
}) {
  if (!isActive) {
    return <Badge variant="outline">Désactivée</Badge>;
  }
  const now = Date.now();
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();

  if (now >= start && now <= end) {
    return (
      <Badge className="bg-emeraude/20 text-success border-emeraude/40">
        En ligne
      </Badge>
    );
  }
  if (start > now) {
    return (
      <Badge className="bg-or/20 text-gold border-or/40">Programmée</Badge>
    );
  }
  return <Badge variant="secondary">Terminée</Badge>;
}

export function AuditActionBadge({ action }: { action: string }) {
  switch (action) {
    case 'CREATE':
    case 'UPLOAD_MEDIA':
    case 'NOTIFY_WAITLIST':
      return (
        <Badge className="bg-emeraude/20 text-success border-emeraude/40">
          {action}
        </Badge>
      );
    case 'DELETE':
    case 'DELETE_MEDIA':
    case 'REFUND':
      return (
        <Badge className="bg-rubis/20 text-danger border-rubis/40">
          {action}
        </Badge>
      );
    case 'TOGGLE_AVAILABILITY':
    case 'TOGGLE_ACTIVE':
    case 'STATUS_CHANGE':
    case 'PAYMENT_UPDATE':
    case 'MODERATE':
      return (
        <Badge className="bg-or/20 text-gold border-or/40">{action}</Badge>
      );
    default:
      return <Badge variant="secondary">{action}</Badge>;
  }
}

export function OrderStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'NOUVELLE':
      return (
        <Badge className="bg-or/20 text-gold border-or/40">Nouvelle</Badge>
      );
    case 'CONFIRMEE':
      return (
        <Badge className="bg-saphir/25 text-fg border-saphir/50">
          Confirmée
        </Badge>
      );
    case 'LIVRAISON':
      return (
        <Badge className="bg-imperial/25 text-fg border-imperial/50">
          En livraison
        </Badge>
      );
    case 'LIVREE':
      return (
        <Badge className="bg-emeraude/20 text-success border-emeraude/40">
          Livrée
        </Badge>
      );
    case 'ANNULEE':
      return (
        <Badge className="bg-rubis/20 text-danger border-rubis/40">
          Annulée
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export function PaymentStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'PENDING':
      return (
        <Badge className="bg-or/20 text-gold border-or/40">En attente</Badge>
      );
    case 'PAID':
      return (
        <Badge className="bg-emeraude/20 text-success border-emeraude/40">
          Payé
        </Badge>
      );
    case 'FAILED':
      return (
        <Badge className="bg-rubis/20 text-danger border-rubis/40">Échoué</Badge>
      );
    case 'REFUNDED':
      return (
        <Badge variant="outline" className="border-line text-muted-foreground">
          Remboursé
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export function ReviewStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'PENDING':
      return (
        <Badge className="bg-or/20 text-gold border-or/40">En attente</Badge>
      );
    case 'APPROVED':
      return (
        <Badge className="bg-emeraude/20 text-success border-emeraude/40">
          Approuvé
        </Badge>
      );
    case 'REJECTED':
      return (
        <Badge className="bg-rubis/20 text-danger border-rubis/40">
          Rejeté
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}
