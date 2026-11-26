import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AuditActionBadge,
  AvailabilityBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
  PromotionStatusBadge,
  ReviewStatusBadge,
  RoleBadge,
} from './StatusBadge';

describe('StatusBadge components', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders AvailabilityBadge states', () => {
    render(
      <div>
        <AvailabilityBadge available={true} />
        <AvailabilityBadge available={false} />
        <AvailabilityBadge available={true} hidden />
      </div>,
    );
    expect(screen.getByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('Indisponible')).toBeInTheDocument();
    expect(screen.getByText('Masqué')).toBeInTheDocument();
  });

  it('renders RoleBadge labels', () => {
    render(
      <div>
        <RoleBadge role="ADMIN" />
        <RoleBadge role="AGENT" />
        <RoleBadge role="CLIENT" />
      </div>,
    );
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('Agent')).toBeInTheDocument();
    expect(screen.getByText('Client')).toBeInTheDocument();
  });

  it('renders PromotionStatusBadge states based on timestamps and active flag', () => {
    const past = '2020-01-01T00:00:00.000Z';
    const future = '2099-01-01T00:00:00.000Z';
    const farFuture = '2099-12-31T00:00:00.000Z';

    render(
      <div>
        <PromotionStatusBadge isActive={false} startsAt={past} endsAt={future} />
        <PromotionStatusBadge isActive={true} startsAt={past} endsAt={future} />
        <PromotionStatusBadge isActive={true} startsAt={future} endsAt={farFuture} />
        <PromotionStatusBadge isActive={true} startsAt={past} endsAt={past} />
      </div>,
    );

    expect(screen.getByText('Désactivée')).toBeInTheDocument();
    expect(screen.getByText('En ligne')).toBeInTheDocument();
    expect(screen.getByText('Programmée')).toBeInTheDocument();
    expect(screen.getByText('Terminée')).toBeInTheDocument();
  });

  it('renders AuditActionBadge action labels', () => {
    render(
      <div>
        <AuditActionBadge action="CREATE" />
        <AuditActionBadge action="DELETE" />
        <AuditActionBadge action="TOGGLE_AVAILABILITY" />
        <AuditActionBadge action="NOTIFY_WAITLIST" />
        <AuditActionBadge action="REFUND" />
        <AuditActionBadge action="MODERATE" />
      </div>,
    );
    expect(screen.getByText('CREATE')).toBeInTheDocument();
    expect(screen.getByText('DELETE')).toBeInTheDocument();
    expect(screen.getByText('TOGGLE_AVAILABILITY')).toBeInTheDocument();
    expect(screen.getByText('NOTIFY_WAITLIST')).toBeInTheDocument();
    expect(screen.getByText('REFUND')).toBeInTheDocument();
    expect(screen.getByText('MODERATE')).toBeInTheDocument();
  });

  it('renders OrderStatusBadge, PaymentStatusBadge, and ReviewStatusBadge labels', () => {
    render(
      <div>
        <OrderStatusBadge status="NOUVELLE" />
        <OrderStatusBadge status="LIVREE" />
        <PaymentStatusBadge status="PAID" />
        <PaymentStatusBadge status="REFUNDED" />
        <ReviewStatusBadge status="PENDING" />
        <ReviewStatusBadge status="APPROVED" />
      </div>,
    );
    expect(screen.getByText('Nouvelle')).toBeInTheDocument();
    expect(screen.getByText('Livrée')).toBeInTheDocument();
    expect(screen.getByText('Payé')).toBeInTheDocument();
    expect(screen.getByText('Remboursé')).toBeInTheDocument();
    expect(screen.getByText('En attente')).toBeInTheDocument();
    expect(screen.getByText('Approuvé')).toBeInTheDocument();
  });
});
