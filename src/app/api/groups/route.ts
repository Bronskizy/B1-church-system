import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    const where: any = { isActive: true };
    if (category && category !== 'ALL') where.category = category;

    const groups = await prisma.group.findMany({
      where,
      include: {
        leader: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profilePictureUrl: true,
            email: true,
            phone: true,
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

    return NextResponse.json({ success: true, data: groups });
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.GROUPS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, category, description, meetingSchedule, location, isOnline, meetingUrl, maxMembers, leaderMemberId } = body;

    if (!name) {
      return NextResponse.json({ success: false, message: 'Group name is required' }, { status: 400 });
    }

    const group = await prisma.group.create({
      data: {
        churchId: user.churchId,
        leaderMemberId: leaderMemberId || user.memberId || undefined,
        name,
        category: category || 'SMALL_GROUP',
        description,
        meetingSchedule,
        location,
        isOnline: Boolean(isOnline),
        meetingUrl,
        maxMembers: maxMembers ? Number(maxMembers) : null,
      },
    });

    if (group.leaderMemberId) {
      await prisma.groupMember.create({
        data: {
          groupId: group.id,
          memberId: group.leaderMemberId,
          role: 'LEADER',
        },
      });
    }

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'GROUP_CREATED',
      entity: 'Group',
      entityId: group.id,
      details: { name: group.name },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Small group created successfully',
      data: group,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
