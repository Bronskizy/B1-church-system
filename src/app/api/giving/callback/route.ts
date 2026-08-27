import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { recordAuditLog } from '@/lib/audit/logger';
import { NotificationService } from '@/lib/notifications/service';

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
        include: { fund: true, member: true },
        orderBy: { createdAt: 'desc' },
      });

      if (donation) {
        const newStatus = resultCode === 0 ? 'COMPLETED' : 'FAILED';
        await prisma.donation.update({
          where: { id: donation.id },
          data: {
            status: newStatus,
            notes: `M-Pesa Result: ${callback.ResultDesc} (Code: ${resultCode})`,
          },
        });

        await recordAuditLog({
          churchId: donation.churchId,
          action: 'PAYMENT_CALLBACK',
          entity: 'Donation',
          entityId: donation.id,
          details: {
            gateway: 'M-PESA',
            resultCode,
            resultDesc: callback.ResultDesc,
            amount: donation.amount,
            status: newStatus,
          },
        });

        // Trigger Instant Device Notification upon M-Pesa Callback Confirmation
        if (newStatus === 'COMPLETED') {
          const donorPhone = donation.guestPhone || donation.member?.phone;
          const donorEmail = donation.guestEmail || donation.member?.email;

          if (donorPhone) {
            await NotificationService.sendDonationConfirmationSMS({
              to: donorPhone,
              amount: donation.amount,
              currency: donation.currency,
              fundName: donation.fund?.name || 'General Fund',
              receiptNo: donation.receiptNumber,
              network: 'M-Pesa',
            });
          }

          if (donorEmail && !donation.isAnonymous) {
            const displayName = donation.isAnonymous
              ? 'Friend'
              : donation.guestName || (donation.member ? `${donation.member.firstName} ${donation.member.lastName}` : 'Valued Giver');

            await NotificationService.sendDonationReceipt(
              donorEmail,
              displayName,
              donation.amount,
              donation.currency,
              donation.receiptNumber
            );
          }

          if (donation.member?.userId) {
            await prisma.notification.create({
              data: {
                userId: donation.member.userId,
                title: 'Donation Confirmed via M-Pesa',
                message: `Your donation of ${donation.currency} ${donation.amount.toLocaleString()} to ${donation.fund?.name || 'General Fund'} was confirmed. Receipt #: ${donation.receiptNumber}.`,
                type: 'GIVING',
                linkUrl: '/portal/giving',
              },
            });
          }
        }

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
          include: { fund: true, member: true },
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

          await recordAuditLog({
            churchId: donation.churchId,
            action: 'PAYMENT_CALLBACK',
            entity: 'Donation',
            entityId: donation.id,
            details: {
              gateway: 'STRIPE',
              eventType,
              amount: donation.amount,
              status: 'COMPLETED',
            },
          });

          // Trigger Instant Device Notification upon Stripe Webhook Confirmation
          const donorPhone = donation.guestPhone || donation.member?.phone;
          const donorEmail = donation.guestEmail || donation.member?.email;

          if (donorPhone) {
            await NotificationService.sendDonationConfirmationSMS({
              to: donorPhone,
              amount: donation.amount,
              currency: donation.currency,
              fundName: donation.fund?.name || 'General Fund',
              receiptNo: donation.receiptNumber,
              network: 'Stripe Card',
            });
          }

          if (donorEmail && !donation.isAnonymous) {
            const displayName = donation.isAnonymous
              ? 'Friend'
              : donation.guestName || (donation.member ? `${donation.member.firstName} ${donation.member.lastName}` : 'Valued Giver');

            await NotificationService.sendDonationReceipt(
              donorEmail,
              displayName,
              donation.amount,
              donation.currency,
              donation.receiptNumber
            );
          }

          if (donation.member?.userId) {
            await prisma.notification.create({
              data: {
                userId: donation.member.userId,
                title: 'Donation Confirmed via Card',
                message: `Your donation of ${donation.currency} ${donation.amount.toLocaleString()} to ${donation.fund?.name || 'General Fund'} was confirmed. Receipt #: ${donation.receiptNumber}.`,
                type: 'GIVING',
                linkUrl: '/portal/giving',
              },
            });
          }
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
