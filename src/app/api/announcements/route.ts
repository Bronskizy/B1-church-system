import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const { searchParams } = new URL(req.url);

    const search = searchParams.get('search')?.trim();
    const priority = searchParams.get('priority')?.trim();
    const targetAudience = searchParams.get('targetAudience')?.trim();
    const isPublishedParam = searchParams.get('isPublished')?.trim();
    const all = searchParams.get('all') === 'true';

    const where: any = {};

    if (user?.churchId) {
      where.churchId = user.churchId;
    }

    if (!all && (!user || !hasPermission(user.roles, user.permissions, PERMISSIONS.ANNOUNCEMENTS_MANAGE))) {
      where.isPublished = true;
    } else if (isPublishedParam !== undefined && isPublishedParam !== null && isPublishedParam !== 'ALL') {
      where.isPublished = isPublishedParam === 'true';
    }

    if (priority && priority !== 'ALL') {
      where.priority = priority;
    }

    if (targetAudience && targetAudience !== 'ALL') {
      where.targetAudience = targetAudience;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
        { authorName: { contains: search } },
      ];
    }

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: announcements });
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ANNOUNCEMENTS_CREATE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { title, content, imageUrl, priority, targetAudience, expireDate, isPublished = true } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: 'Title and content are required' },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.create({
      data: {
        churchId: user.churchId,
        title: title.trim(),
        content: content.trim(),
        imageUrl: imageUrl?.trim() || null,
        priority: priority || 'NORMAL',
        targetAudience: targetAudience || 'EVERYONE',
        isPublished: Boolean(isPublished),
        expireDate: expireDate ? new Date(expireDate) : undefined,
        authorName: `${user.firstName} ${user.lastName}`,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'ANNOUNCEMENT_CREATED',
      entity: 'Announcement',
      entityId: announcement.id,
      details: { title: announcement.title, priority: announcement.priority, audience: announcement.targetAudience },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Announcement broadcasted successfully',
      data: announcement,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
