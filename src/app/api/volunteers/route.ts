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

    const [volunteers, assignments] = await Promise.all([
      prisma.volunteerProfile.findMany({
        include: {
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              profilePictureUrl: true,
            },
          },
        },
      }),
      prisma.volunteerAssignment.findMany({
        include: {
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          ministry: true,
          event: true,
        },
        orderBy: { scheduledDate: 'asc' },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { volunteers, assignments },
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.VOLUNTEERS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { memberId, ministryId, eventId, roleTitle, scheduledDate, startTime, endTime, notes } = body;

    if (!memberId || !roleTitle || !scheduledDate) {
      return NextResponse.json(
        { success: false, message: 'Member, role title, and scheduled date are required' },
        { status: 400 }
      );
    }

    const assignment = await prisma.volunteerAssignment.create({
      data: {
        churchId: user.churchId,
        memberId,
        ministryId: ministryId || undefined,
        eventId: eventId || undefined,
        roleTitle,
        scheduledDate: new Date(scheduledDate),
        startTime,
        endTime,
        notes,
        status: 'CONFIRMED',
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'VOLUNTEER_ASSIGNED',
      entity: 'VolunteerAssignment',
      entityId: assignment.id,
      details: { roleTitle, scheduledDate },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Volunteer scheduled successfully',
      data: assignment,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
