import { IPaymentGateway, ChargeRequest, ChargeResponse, MobileMoneyProvider } from './types';

export class MobileMoneyGateway implements IPaymentGateway {
  private network: MobileMoneyProvider;

  constructor(network: MobileMoneyProvider = 'MPESA') {
    this.network = network;
  }

  async charge(request: ChargeRequest): Promise<ChargeResponse> {
    const timestamp = Date.now();
    const networkPrefix = (request.mobileNetwork || this.network).replace('_', '');
    const transactionRef = `${networkPrefix}_TX_${timestamp}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const receiptNumber = `REC-${networkPrefix.substring(0, 3)}-${timestamp.toString().slice(-6)}`;

    // Ensure phone number exists for mobile money push
    const phone = request.mobileNumber || request.donorPhone;
    if (!phone) {
      return {
        success: false,
        transactionRef,
        status: 'FAILED',
        receiptNumber,
        message: 'A valid mobile money phone number is required for USSD / STK Push.',
      };
    }

    // In real deployment, triggers M-Pesa Daraja API STK push / Tigo Pesa / Airtel Money API
    return {
      success: true,
      transactionRef,
      gatewayReference: `MM_RECEIPT_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      status: 'COMPLETED',
      receiptNumber,
      message: `Prompt sent to ${phone}. Mobile money donation of ${request.currency} ${request.amount} confirmed on ${request.mobileNetwork || this.network}.`,
    };
  }

  async verifyTransaction(transactionRef: string): Promise<{ status: string; amount: number }> {
    return { status: 'COMPLETED', amount: 10000 };
  }
}
