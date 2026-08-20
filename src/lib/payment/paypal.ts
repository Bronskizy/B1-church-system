import { IPaymentGateway, ChargeRequest, ChargeResponse } from './types';

export class PayPalGateway implements IPaymentGateway {
  private clientId: string;

  constructor() {
    this.clientId = process.env.PAYPAL_CLIENT_ID || 'mock_paypal_client_id';
  }

  async charge(request: ChargeRequest): Promise<ChargeResponse> {
    const timestamp = Date.now();
    const transactionRef = `PP_TX_${timestamp}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const receiptNumber = `REC-PP-${timestamp.toString().slice(-6)}`;

    return {
      success: true,
      transactionRef,
      gatewayReference: `PAYID-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      status: 'COMPLETED',
      receiptNumber,
      message: 'Donation successfully authorized via PayPal',
    };
  }

  async verifyTransaction(transactionRef: string): Promise<{ status: string; amount: number }> {
    return { status: 'COMPLETED', amount: 50 };
  }
}
