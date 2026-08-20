import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { createAuditLog } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. M-PESA DARAJA STK PUSH CALLBACK STRUCTURE
    if (body.Body && body.Body.stkCallback) {
      const callback = body.Body.stkCallback;
      const resultCode = callback.ResultCode; // 0 = Success, else failed/cancelled
      const checkoutRequestId = callback.CheckoutRequestID;
      const merchantRequestId = callback.MerchantRequestID;

      // Locate donation by transactionRef or payment gateway metadata
      const donation = await prisma.donation.findFirst({
        where: {
          OR: [
            { transactionRef: { contains: checkoutRequestId } },
            { transactionRef: { contains: merchantRequestId } },
            { status: 'PENDING' },
          ],
        },
        orderBy: { createdAt: 'desc' },
      });

      if (donation) {
        const newStatus = resultCode === 0 ? 'COMPLETED' : 'FAILED';
        const updatedDonation = await prisma.donation.update({
          where: { id: donation.id },
          data: {
            status: newStatus,
            notes: `M-Pesa Result: ${callback.ResultDesc} (Code: ${resultCode})`,
          },
        });

        await createAuditLog({
          churchId: donation.churchId,
          action: 'PAYMENT_CALLBACK',
          entityType: 'Donation',
          entityId: donation.id,
          details: {
            gateway: 'M-PESA',
            resultCode,
            resultDesc: callback.ResultDesc,
            amount: donation.amount,
            status: newStatus,
          },
        });

        return NextResponse.json({ ResponseCode: '0', ResponseDesc: 'Success' });
      }
    }

    // 2. STRIPE WEBHOOK EVENT STRUCTURE
    if (body.type && body.data && body.data.object) {
      const eventType = body.type;
      const paymentIntent = body.data.object;

      if (eventType === 'payment_intent.succeeded' || eventType === 'charge.succeeded') {
        const txRef = paymentIntent.id || paymentIntent.payment_intent;
        const donation = await prisma.donation.findFirst({
          where: {
            OR: [{ transactionRef: txRef }, { status: 'PENDING' }],
          },
          orderBy: { createdAt: 'desc' },
        });

        if (donation) {
          await prisma.donation.update({
            where: { id: donation.id },
            data: {
              status: 'COMPLETED',
              notes: `Stripe Webhook Confirmed: ${paymentIntent.id}`,
            },
          });

          await createAuditLog({
            churchId: donation.churchId,
            action: 'PAYMENT_CALLBACK',
            entityType: 'Donation',
            entityId: donation.id,
            details: {
              gateway: 'STRIPE',
              eventType,
              amount: donation.amount,
              status: 'COMPLETED',
            },
          });
        }
      }
      return NextResponse.json({ received: true });
    }

    // Default acknowledgement
    return NextResponse.json({ status: 'PROCESSED' });
  } catch (error) {
    console.error('Payment callback error:', error);
    return NextResponse.json(
      { error: 'Callback processing failed' },
      { status: 500 }
    );
  }
}
