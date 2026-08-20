import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET() {
  try {
    const ministries = await prisma.ministry.findMany({
      where: { isActive: true },
      include: {
        leader: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profilePictureUrl: true,
            email: true,
          },
        },
        members: {
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profilePictureUrl: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: ministries });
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.MINISTRIES_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, bannerUrl, schedule, meetingLocation, contactEmail, leaderMemberId } = body;

    if (!name) {
      return NextResponse.json({ success: false, message: 'Ministry name is required' }, { status: 400 });
    }

    const ministry = await prisma.ministry.create({
      data: {
        churchId: user.churchId,
        leaderMemberId: leaderMemberId || user.memberId || undefined,
        name,
        description,
        bannerUrl,
        schedule,
        meetingLocation,
        contactEmail: contactEmail || user.email,
      },
    });

    if (ministry.leaderMemberId) {
      await prisma.ministryMember.create({
        data: {
          ministryId: ministry.id,
          memberId: ministry.leaderMemberId,
          role: 'LEADER',
        },
      });
    }

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'MINISTRY_CREATED',
      entity: 'Ministry',
      entityId: ministry.id,
      details: { name: ministry.name },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Ministry created successfully',
      data: ministry,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
