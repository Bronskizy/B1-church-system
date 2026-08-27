export type PaymentProvider = 'STRIPE' | 'PAYPAL' | 'MOBILE_MONEY' | 'MANUAL';

export type MobileMoneyProvider = 'MPESA' | 'TIGO_PESA' | 'AIRTEL_MONEY' | 'HALOPESA';

export interface ChargeRequest {
  amount: number;
  currency: string;
  fundId?: string;
  donorName?: string;
  donorEmail?: string;
  donorPhone?: string;
  paymentMethod?: string;
  description?: string;
  metadata?: Record<string, any>;
  // For mobile money
  mobileNetwork?: MobileMoneyProvider;
  mobileNumber?: string;
  // For cards
  paymentToken?: string;
}

export interface ChargeResponse {
  success: boolean;
  transactionRef: string;
  gatewayReference?: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  receiptNumber: string;
  message?: string;
  checkoutUrl?: string; // For redirect-based flows (PayPal, Stripe Hosted)
}

export interface SubscriptionRequest {
  amount: number;
  currency: string;
  frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'ANNUAL';
  fundId: string;
  donorName: string;
  donorEmail: string;
}

export interface SubscriptionResponse {
  success: boolean;
  subscriptionId: string;
  status: 'ACTIVE' | 'PENDING' | 'FAILED';
  nextBillingDate: Date;
  message?: string;
}

export interface IPaymentGateway {
  charge(request: ChargeRequest): Promise<ChargeResponse>;
  createSubscription?(request: SubscriptionRequest): Promise<SubscriptionResponse>;
  verifyTransaction(transactionRef: string): Promise<{ status: string; amount: number }>;
}
