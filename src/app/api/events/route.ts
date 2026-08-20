import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const upcoming = searchParams.get('upcoming') === 'true';

    const where: any = { isPublished: true };
    if (category && category !== 'ALL') where.category = category;
    if (upcoming) {
      where.startDate = { gte: new Date() };
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        campus: true,
        registrations: {
          take: 5,
        },
      },
      orderBy: { startDate: 'asc' },
    });

    return NextResponse.json({ success: true, data: events });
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.EVENTS_CREATE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      description,
      bannerUrl,
      location,
      category,
      startDate,
      endDate,
      registrationRequired,
      maxCapacity,
      price,
      organizerName,
      organizerEmail,
      campusId,
    } = body;

    if (!title || !startDate || !endDate || !location) {
      return NextResponse.json(
        { success: false, message: 'Title, start date, end date, and location are required' },
        { status: 400 }
      );
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`;

    const event = await prisma.event.create({
      data: {
        churchId: user.churchId,
        campusId: campusId || undefined,
        title,
        slug,
        description: description || '',
        bannerUrl,
        location,
        category: category || 'WORSHIP',
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        registrationRequired: Boolean(registrationRequired),
        maxCapacity: maxCapacity ? Number(maxCapacity) : null,
        price: price ? Number(price) : 0,
        organizerName: organizerName || `${user.firstName} ${user.lastName}`,
        organizerEmail: organizerEmail || user.email,
        isPublished: true,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'EVENT_CREATED',
      entity: 'Event',
      entityId: event.id,
      details: { title: event.title, startDate: event.startDate },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
