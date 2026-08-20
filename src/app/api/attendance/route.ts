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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ATTENDANCE_VIEW)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const serviceId = searchParams.get('serviceId');

    const where: any = { churchId: user.churchId };
    if (serviceId) where.serviceId = serviceId;

    const [sessions, services] = await Promise.all([
      prisma.attendanceSession.findMany({
        where,
        include: {
          service: true,
          campus: true,
          records: {
            include: {
              member: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  memberNumber: true,
                  profilePictureUrl: true,
                },
              },
            },
          },
        },
        orderBy: { sessionDate: 'desc' },
        take: 30,
      }),
      prisma.service.findMany({
        where: { churchId: user.churchId },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { sessions, services },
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ATTENDANCE_CREATE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const {
      serviceId,
      campusId,
      sessionDate,
      topic,
      notes,
      totalCount,
      adultCount,
      childCount,
      visitorCount,
      attendeeMemberIds = [],
    } = body;

    if (!serviceId || !sessionDate) {
      return NextResponse.json(
        { success: false, message: 'Service ID and date are required' },
        { status: 400 }
      );
    }

    const session = await prisma.attendanceSession.create({
      data: {
        churchId: user.churchId,
        campusId: campusId || undefined,
        serviceId,
        sessionDate: new Date(sessionDate),
        topic,
        notes,
        totalCount: Number(totalCount) || attendeeMemberIds.length,
        adultCount: Number(adultCount) || 0,
        childCount: Number(childCount) || 0,
        visitorCount: Number(visitorCount) || 0,
        recordedByUserId: user.id,
      },
    });

    if (attendeeMemberIds.length > 0) {
      await prisma.attendanceRecord.createMany({
        data: attendeeMemberIds.map((memberId: string) => ({
          sessionId: session.id,
          memberId,
          status: 'PRESENT',
          checkinMethod: 'MANUAL',
        })),
      });
    }

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'ATTENDANCE_SESSION_CREATED',
      entity: 'AttendanceSession',
      entityId: session.id,
      details: { totalCount: session.totalCount, topic },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Attendance session recorded successfully',
      data: session,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
