import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { getPaymentGateway } from '@/lib/payment/factory';
import { PaymentProvider, MobileMoneyProvider } from '@/lib/payment/types';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const { searchParams } = new URL(req.url);
    const myHistory = searchParams.get('my') === 'true';

    // 1. Always return active giving funds
    const funds = await prisma.givingFund.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { donations: true },
        },
      },
    });

    let donations: any[] = [];
    let stats = { totalGiven: 0, count: 0 };

    if (user) {
      const where: any = { churchId: user.churchId };
      if (myHistory || !user.roles.some((r) => ['SUPER_ADMIN', 'CHURCH_ADMIN', 'FINANCE_ADMIN'].includes(r))) {
        // Only own donations
        if (user.memberId) {
          where.memberId = user.memberId;
        } else {
          where.guestEmail = user.email;
        }
      }

      donations = await prisma.donation.findMany({
        where,
        include: {
          fund: true,
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              memberNumber: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });

      const aggregate = await prisma.donation.aggregate({
        where: { ...where, status: 'COMPLETED' },
        _sum: { amount: true },
        _count: { id: true },
      });

      stats = {
        totalGiven: aggregate._sum.amount || 0,
        count: aggregate._count.id || 0,
      };
    }

    return NextResponse.json({
      success: true,
      data: {
        funds,
        donations,
        stats,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const body = await req.json();
    const {
      fundId,
      amount,
      currency = 'USD',
      donorName,
      donorEmail,
      donorPhone,
      paymentMethod = 'CARD',
      paymentGateway = 'STRIPE',
      mobileNetwork,
      isAnonymous = false,
      isRecurring = false,
      frequency,
      notes,
    } = body;

    if (!fundId || !amount || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, message: 'Valid fund and donation amount are required' },
        { status: 400 }
      );
    }

    const church = await prisma.church.findFirst();
    if (!church) {
      return NextResponse.json({ success: false, message: 'No church found' }, { status: 404 });
    }

    // Resolve payment gateway adapter
    const gateway = getPaymentGateway(
      paymentGateway as PaymentProvider,
      mobileNetwork as MobileMoneyProvider
    );

    // Charge via gateway
    const chargeResult = await gateway.charge({
      amount: Number(amount),
      currency,
      fundId,
      donorName: donorName || (user ? `${user.firstName} ${user.lastName}` : 'Anonymous Giver'),
      donorEmail: donorEmail || user?.email || 'giver@gracecommunity.org',
      donorPhone,
      mobileNetwork: mobileNetwork as MobileMoneyProvider,
      mobileNumber: donorPhone,
    });

    if (!chargeResult.success) {
      return NextResponse.json(
        { success: false, message: chargeResult.message || 'Payment processing failed.' },
        { status: 400 }
      );
    }

    // Record completed donation in database
    const donation = await prisma.donation.create({
      data: {
        churchId: church.id,
        fundId,
        memberId: user?.memberId || undefined,
        guestName: isAnonymous ? 'Anonymous' : (donorName || (user ? `${user.firstName} ${user.lastName}` : undefined)),
        guestEmail: isAnonymous ? undefined : (donorEmail || user?.email || undefined),
        guestPhone: isAnonymous ? undefined : donorPhone,
        amount: Number(amount),
        currency,
        paymentMethod: paymentMethod.toUpperCase(),
        paymentGateway: paymentGateway.toUpperCase(),
        transactionRef: chargeResult.transactionRef,
        receiptNumber: chargeResult.receiptNumber,
        status: chargeResult.status,
        isAnonymous: Boolean(isAnonymous),
        isRecurring: Boolean(isRecurring),
        notes,
      },
      include: {
        fund: true,
      },
    });

    await recordAuditLog({
      churchId: church.id,
      userId: user?.id,
      userEmail: user?.email || donorEmail,
      action: 'DONATION_RECEIVED',
      entity: 'Donation',
      entityId: donation.id,
      details: {
        amount: donation.amount,
        fund: donation.fund.name,
        receiptNumber: donation.receiptNumber,
      },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: chargeResult.message || 'Thank you for your generous gift!',
      data: {
        donation,
        receiptNumber: chargeResult.receiptNumber,
        transactionRef: chargeResult.transactionRef,
      },
    });
  } catch (error: any) {
    console.error('Giving error:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
