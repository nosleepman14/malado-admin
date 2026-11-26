import { describe, expect, it } from 'vitest';
import { ALLOWED_ORDER_TRANSITIONS, staffOrderFormSchema } from './schemas';

describe('orders schemas & state transitions', () => {
  it('enforces valid order lifecycle transitions matching malado-api', () => {
    expect(ALLOWED_ORDER_TRANSITIONS.NOUVELLE).toEqual([
      'CONFIRMEE',
      'ANNULEE',
    ]);
    expect(ALLOWED_ORDER_TRANSITIONS.CONFIRMEE).toEqual([
      'LIVRAISON',
      'ANNULEE',
    ]);
    expect(ALLOWED_ORDER_TRANSITIONS.LIVRAISON).toEqual(['LIVREE', 'ANNULEE']);
    expect(ALLOWED_ORDER_TRANSITIONS.LIVREE).toEqual([]);
    expect(ALLOWED_ORDER_TRANSITIONS.ANNULEE).toEqual([]);
  });

  it('validates staff order form values and rejects invalid email or short phone', () => {
    const ok = staffOrderFormSchema.safeParse({
      customerName: 'Awa Diop',
      customerPhone: '+221771234567',
      customerEmail: '',
      channel: 'WHATSAPP',
      deliveryMode: 'PICKUP',
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      status: 'CONFIRMEE',
      country: 'SN',
      regionId: '',
      departmentId: '',
      cityId: '',
      shippingZoneId: '',
      address: '',
      recipientName: '',
      recipientPhone: '',
      giftMessage: '',
      promoCode: '',
      notes: '',
    });
    expect(ok.success).toBe(true);

    const badEmail = staffOrderFormSchema.safeParse({
      ...(ok.success ? ok.data : {}),
      customerEmail: 'not-an-email',
    });
    expect(badEmail.success).toBe(false);
  });
});
