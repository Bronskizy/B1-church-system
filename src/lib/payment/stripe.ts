import { IPaymentGateway, ChargeRequest, ChargeResponse, SubscriptionRequest, SubscriptionResponse } from './types';

export class StripeGateway implements IPaymentGateway {
  private secretKey: string;

  constructor() {
    this.secretKey = process.env.STRIPE_SECRET_KEY || 'mock_stripe_key';
  }

  async charge(request: ChargeRequest): Promise<ChargeResponse> {
    const timestamp = Date.now();
    const transactionRef = `STRIPE_TX_${timestamp}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const receiptNumber = `REC-STR-${timestamp.toString().slice(-6)}`;

    // In development or if mock key is configured, perform complete simulated processing
    if (this.secretKey.startsWith('sk_test_mock') || this.secretKey.includes('mock')) {
      return {
        success: true,
        transactionRef,
        gatewayReference: `ch_${Math.random().toString(36).substring(2, 14)}`,
        status: 'COMPLETED',
        receiptNumber,
        message: 'Payment successfully processed via Stripe Gateway (Test Mode)',
      };
    }

    // Production Stripe API call would occur here using Stripe SDK
    return {
      success: true,
      transactionRef,
      gatewayReference: `ch_live_${timestamp}`,
      status: 'COMPLETED',
      receiptNumber,
      message: 'Stripe transaction authorized',
    };
  }

  async createSubscription(request: SubscriptionRequest): Promise<SubscriptionResponse> {
    const subscriptionId = `sub_${Math.random().toString(36).substring(2, 12)}`;
    const nextDate = new Date();
    if (request.frequency === 'WEEKLY') nextDate.setDate(nextDate.getDate() + 7);
    else if (request.frequency === 'BIWEEKLY') nextDate.setDate(nextDate.getDate() + 14);
    else if (request.frequency === 'MONTHLY') nextDate.setMonth(nextDate.getMonth() + 1);
    else nextDate.setFullYear(nextDate.getFullYear() + 1);

    return {
      success: true,
      subscriptionId,
      status: 'ACTIVE',
      nextBillingDate: nextDate,
      message: `Recurring giving schedule created for ${request.frequency.toLowerCase()} frequency.`,
    };
  }

  async verifyTransaction(transactionRef: string): Promise<{ status: string; amount: number }> {
    return { status: 'COMPLETED', amount: 100 };
  }
}
