import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.CHILDREN_VIEW)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const [children, activeCheckins] = await Promise.all([
      prisma.childProfile.findMany({
        include: {
          member: {
            include: {
              familyMemberships: {
                include: {
                  family: {
                    include: {
                      members: {
                        include: { member: true },
                      },
                    },
                  },
                },
              },
            },
          },
          authorizedPickups: true,
        },
      }),
      prisma.checkinSession.findMany({
        where: { isChild: true, status: 'ACTIVE' },
        include: {
          member: {
            include: {
              childProfile: true,
            },
          },
          service: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        children,
        activeCheckins,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.CHILDREN_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { action, checkinSessionId, pickupSecurityCode, authorizedPickupPerson } = body;

    // Action: VERIFY_CHECKOUT
    if (action === 'CHECKOUT') {
      const checkin = await prisma.checkinSession.findUnique({
        where: { id: checkinSessionId },
      });

      if (!checkin) {
        return NextResponse.json({ success: false, message: 'Check-in session not found' }, { status: 404 });
      }

      if (checkin.securityCode !== pickupSecurityCode) {
        return NextResponse.json(
          { success: false, message: 'Invalid security pickup code. Child cannot be released.' },
          { status: 400 }
        );
      }

      const updated = await prisma.checkinSession.update({
        where: { id: checkinSessionId },
        data: {
          status: 'CHECKED_OUT',
          checkedOutAt: new Date(),
          checkedOutBy: authorizedPickupPerson || `${user.firstName} ${user.lastName}`,
        },
      });

      await recordAuditLog({
        churchId: user.churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'CHILD_CHECKOUT_VERIFIED',
        entity: 'CheckinSession',
        entityId: checkin.id,
        details: { checkedOutBy: authorizedPickupPerson },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });

      return NextResponse.json({
        success: true,
        message: 'Security pickup verified. Child successfully checked out.',
        data: updated,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
