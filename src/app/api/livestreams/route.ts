import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET() {
  try {
    const livestream = await prisma.livestream.findFirst({
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: livestream,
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.LIVESTREAM_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { title, platform, streamUrl, embedCode, isLive, scheduledStartTime, sermonNotes } = body;

    const existing = await prisma.livestream.findFirst();

    let stream;
    if (existing) {
      stream = await prisma.livestream.update({
        where: { id: existing.id },
        data: {
          title,
          platform: platform || 'YOUTUBE',
          streamUrl,
          embedCode,
          isLive: Boolean(isLive),
          scheduledStartTime: scheduledStartTime ? new Date(scheduledStartTime) : undefined,
          sermonNotes,
        },
      });
    } else {
      stream = await prisma.livestream.create({
        data: {
          churchId: user.churchId,
          title: title || 'Live Worship Service',
          platform: platform || 'YOUTUBE',
          streamUrl: streamUrl || 'https://www.youtube.com',
          embedCode,
          isLive: Boolean(isLive),
          sermonNotes,
        },
      });
    }

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'LIVESTREAM_CONFIG_UPDATED',
      entity: 'Livestream',
      entityId: stream.id,
      details: { isLive: stream.isLive, title: stream.title },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Livestream configuration updated',
      data: stream,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
