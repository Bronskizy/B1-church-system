import { IPaymentGateway, PaymentProvider, MobileMoneyProvider } from './types';
import { StripeGateway } from './stripe';
import { PayPalGateway } from './paypal';
import { MobileMoneyGateway } from './mobile-money';

export function getPaymentGateway(
  provider: PaymentProvider,
  mobileNetwork?: MobileMoneyProvider
): IPaymentGateway {
  switch (provider) {
    case 'STRIPE':
      return new StripeGateway();
    case 'PAYPAL':
      return new PayPalGateway();
    case 'MOBILE_MONEY':
      return new MobileMoneyGateway(mobileNetwork || 'MPESA');
    case 'MANUAL':
    default:
      return new StripeGateway();
  }
}
