import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, dayOfWeek, time, description, campusId, isActive = true } = body;

    if (!name?.trim() || !dayOfWeek?.trim() || !time?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Service name, day of week, and time are required' },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        churchId: user.churchId,
        campusId: campusId || null,
        name: name.trim(),
        dayOfWeek: dayOfWeek.trim().toUpperCase(),
        time: time.trim(),
        description: description?.trim() || null,
        isActive: Boolean(isActive),
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'SERVICE_SCHEDULE_CREATED',
      entity: 'Service',
      entityId: service.id,
      details: { name: service.name, dayOfWeek: service.dayOfWeek, time: service.time },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Service schedule created successfully',
      data: service,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { id, name, dayOfWeek, time, description, campusId, isActive } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: 'Service ID is required' }, { status: 400 });
    }

    const existing = await prisma.service.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Service schedule not found' }, { status: 404 });
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : existing.name,
        dayOfWeek: dayOfWeek !== undefined ? dayOfWeek.trim().toUpperCase() : existing.dayOfWeek,
        time: time !== undefined ? time.trim() : existing.time,
        description: description !== undefined ? description.trim() || null : existing.description,
        campusId: campusId !== undefined ? campusId || null : existing.campusId,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'SERVICE_SCHEDULE_UPDATED',
      entity: 'Service',
      entityId: updated.id,
      details: { name: updated.name, dayOfWeek: updated.dayOfWeek, time: updated.time },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Service schedule updated successfully',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, message: 'Service ID is required' }, { status: 400 });
    }

    const existing = await prisma.service.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Service schedule not found' }, { status: 404 });
    }

    await prisma.service.delete({
      where: { id },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'SERVICE_SCHEDULE_DELETED',
      entity: 'Service',
      entityId: id,
      details: { name: existing.name },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Service schedule deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
