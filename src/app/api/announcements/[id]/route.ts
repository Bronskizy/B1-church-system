import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ANNOUNCEMENTS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();
    const { title, content, imageUrl, priority, targetAudience, expireDate, isPublished } = body;

    const existing = await prisma.announcement.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Announcement not found' }, { status: 404 });
    }

    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        title: title !== undefined ? title.trim() : existing.title,
        content: content !== undefined ? content.trim() : existing.content,
        imageUrl: imageUrl !== undefined ? imageUrl.trim() || null : existing.imageUrl,
        priority: priority !== undefined ? priority : existing.priority,
        targetAudience: targetAudience !== undefined ? targetAudience : existing.targetAudience,
        isPublished: isPublished !== undefined ? Boolean(isPublished) : existing.isPublished,
        expireDate: expireDate ? new Date(expireDate) : expireDate === null ? null : existing.expireDate,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'ANNOUNCEMENT_UPDATED',
      entity: 'Announcement',
      entityId: updated.id,
      details: { title: updated.title, priority: updated.priority },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Announcement updated successfully',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ANNOUNCEMENTS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();
    const { isPublished } = body;

    const existing = await prisma.announcement.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Announcement not found' }, { status: 404 });
    }

    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        isPublished: isPublished !== undefined ? Boolean(isPublished) : !existing.isPublished,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'ANNOUNCEMENT_STATUS_TOGGLED',
      entity: 'Announcement',
      entityId: updated.id,
      details: { title: updated.title, isPublished: updated.isPublished },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: `Announcement ${updated.isPublished ? 'published' : 'unpublished'} successfully`,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ANNOUNCEMENTS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const existing = await prisma.announcement.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Announcement not found' }, { status: 404 });
    }

    await prisma.announcement.delete({
      where: { id },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'ANNOUNCEMENT_DELETED',
      entity: 'Announcement',
      entityId: id,
      details: { title: existing.title },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
