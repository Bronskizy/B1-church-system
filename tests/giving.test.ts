import { describe, it, expect } from 'vitest';
import { getPaymentGateway } from '../src/lib/payment/factory';
import { generatePrintableReceiptHTML } from '../src/lib/export/pdf';

describe('Giving & Payment Gateway Tests', () => {
  it('should instantiate Mobile Money Gateway and process STK Push request', async () => {
    const gateway = getPaymentGateway('MOBILE_MONEY', 'MPESA');
    const response = await gateway.charge({
      amount: 5000,
      currency: 'KES',
      paymentMethod: 'MPESA',
      donorName: 'John Doe',
      donorPhone: '+254712345678',
      mobileNumber: '+254712345678',
      mobileNetwork: 'MPESA',
    });

    expect(response.success).toBe(true);
    expect(response.status).toBe('COMPLETED');
    expect(response.transactionRef).toContain('MPESA');
    expect(response.receiptNumber).toContain('REC-MPE');
  });

  it('should fail mobile money charge if phone number is missing', async () => {
    const gateway = getPaymentGateway('MOBILE_MONEY', 'MPESA');
    const response = await gateway.charge({
      amount: 1000,
      currency: 'KES',
      paymentMethod: 'MPESA',
      donorName: 'Anonymous',
    });

    expect(response.success).toBe(false);
    expect(response.status).toBe('FAILED');
    expect(response.message).toContain('valid mobile money phone number is required');
  });

  it('should generate printable HTML donation tax receipt', () => {
    const html = generatePrintableReceiptHTML({
      receiptNumber: 'REC-2026-001',
      donorName: 'Grace Hopper',
      donorEmail: 'grace@example.com',
      amount: 250,
      currency: 'USD',
      fundName: 'Building Fund',
      paymentMethod: 'CARD',
      transactionRef: 'STRIPE_TX_998811',
      date: new Date('2026-08-20'),
      churchName: 'B1 Grace Community Church',
    });

    expect(html).toContain('B1 Grace Community Church');
    expect(html).toContain('REC-2026-001');
    expect(html).toContain('Grace Hopper');
    expect(html).toContain('USD 250.00');
  });
});
