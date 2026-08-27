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
    const { name, address, phone, isMain = false } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, message: 'Campus name is required' }, { status: 400 });
    }

    if (isMain) {
      await prisma.campus.updateMany({
        where: { churchId: user.churchId },
        data: { isMain: false },
      });
    }

    const campus = await prisma.campus.create({
      data: {
        churchId: user.churchId,
        name: name.trim(),
        address: address?.trim() || null,
        phone: phone?.trim() || null,
        isMain: Boolean(isMain),
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'CAMPUS_CREATED',
      entity: 'Campus',
      entityId: campus.id,
      details: { name: campus.name, isMain: campus.isMain },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Campus created successfully',
      data: campus,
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
    const { id, name, address, phone, isMain } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: 'Campus ID is required' }, { status: 400 });
    }

    const existing = await prisma.campus.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Campus not found' }, { status: 404 });
    }

    if (isMain) {
      await prisma.campus.updateMany({
        where: { churchId: user.churchId, id: { not: id } },
        data: { isMain: false },
      });
    }

    const updated = await prisma.campus.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : existing.name,
        address: address !== undefined ? address.trim() || null : existing.address,
        phone: phone !== undefined ? phone.trim() || null : existing.phone,
        isMain: isMain !== undefined ? Boolean(isMain) : existing.isMain,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'CAMPUS_UPDATED',
      entity: 'Campus',
      entityId: updated.id,
      details: { name: updated.name, isMain: updated.isMain },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Campus updated successfully',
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
      return NextResponse.json({ success: false, message: 'Campus ID is required' }, { status: 400 });
    }

    const existing = await prisma.campus.findFirst({
      where: { id, churchId: user.churchId },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: 'Campus not found' }, { status: 404 });
    }

    await prisma.campus.delete({
      where: { id },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'CAMPUS_DELETED',
      entity: 'Campus',
      entityId: id,
      details: { name: existing.name },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Campus deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
