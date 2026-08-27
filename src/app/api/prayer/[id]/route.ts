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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.PRAYER_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();
    const { title, description, category, visibility, status, answerNotes, isAnonymous } = body;

    const existing = await prisma.prayerRequest.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Prayer request not found' }, { status: 404 });
    }

    const updated = await prisma.prayerRequest.update({
      where: { id },
      data: {
        title: title !== undefined ? title.trim() : existing.title,
        description: description !== undefined ? description.trim() : existing.description,
        category: category !== undefined ? category : existing.category,
        visibility: visibility !== undefined ? visibility : existing.visibility,
        status: status !== undefined ? status : existing.status,
        answerNotes: answerNotes !== undefined ? answerNotes?.trim() || null : existing.answerNotes,
        isAnonymous: isAnonymous !== undefined ? Boolean(isAnonymous) : existing.isAnonymous,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'PRAYER_REQUEST_UPDATED',
      entity: 'PrayerRequest',
      entityId: updated.id,
      details: { title: updated.title, status: updated.status, category: updated.category },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Prayer request updated successfully',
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.PRAYER_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();
    const { status, answerNotes } = body;

    if (!status) {
      return NextResponse.json({ success: false, message: 'Status is required' }, { status: 400 });
    }

    const existing = await prisma.prayerRequest.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Prayer request not found' }, { status: 404 });
    }

    const updated = await prisma.prayerRequest.update({
      where: { id },
      data: {
        status,
        answerNotes: answerNotes !== undefined ? answerNotes?.trim() || null : existing.answerNotes,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'PRAYER_MODERATED',
      entity: 'PrayerRequest',
      entityId: updated.id,
      details: { title: updated.title, newStatus: status, answerNotesProvided: Boolean(answerNotes) },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: `Prayer request status updated to ${status}`,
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.PRAYER_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const existing = await prisma.prayerRequest.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Prayer request not found' }, { status: 404 });
    }

    await prisma.prayerRequest.delete({
      where: { id },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'PRAYER_REQUEST_DELETED',
      entity: 'PrayerRequest',
      entityId: id,
      details: { title: existing.title },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Prayer request deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
