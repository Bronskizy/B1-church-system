import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const { searchParams } = new URL(req.url);

    const category = searchParams.get('category')?.trim();
    const status = searchParams.get('status')?.trim();
    const visibility = searchParams.get('visibility')?.trim();
    const search = searchParams.get('search')?.trim();
    const my = searchParams.get('my') === 'true';
    const all = searchParams.get('all') === 'true';

    const where: any = {};

    if (user?.churchId) {
      where.churchId = user.churchId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    } else if (!all) {
      where.status = { in: ['PENDING', 'PRAYING', 'ANSWERED'] };
    }

    if (category && category !== 'ALL') {
      where.category = category;
    }

    if (visibility && visibility !== 'ALL') {
      where.visibility = visibility;
    }

    if (my && user?.memberId) {
      where.memberId = user.memberId;
    } else if (!user) {
      where.visibility = 'PUBLIC';
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { submitterName: { contains: search } },
        { submitterEmail: { contains: search } },
      ];
    }

    const prayerRequests = await prisma.prayerRequest.findMany({
      where,
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            profilePictureUrl: true,
          },
        },
        _count: { select: { interactions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: prayerRequests });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const body = await req.json();
    const { title, description, category, visibility, isAnonymous, submitterName, submitterEmail } = body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, message: 'Title and description are required' },
        { status: 400 }
      );
    }

    const churchId = user?.churchId || (await prisma.church.findFirst())?.id;
    if (!churchId) {
      return NextResponse.json({ success: false, message: 'No church found' }, { status: 404 });
    }

    const prayer = await prisma.prayerRequest.create({
      data: {
        churchId,
        memberId: user?.memberId || undefined,
        submitterName: isAnonymous ? 'Anonymous' : (submitterName || (user ? `${user.firstName} ${user.lastName}` : 'Guest')),
        submitterEmail: isAnonymous ? undefined : (submitterEmail || user?.email),
        title: title.trim(),
        description: description.trim(),
        category: category || 'GENERAL',
        visibility: visibility || 'PUBLIC',
        isAnonymous: Boolean(isAnonymous),
        status: user ? 'PRAYING' : 'PENDING',
        prayerCount: 1,
      },
    });

    if (user) {
      await recordAuditLog({
        churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'PRAYER_REQUEST_SUBMITTED',
        entity: 'PrayerRequest',
        entityId: prayer.id,
        details: { title: prayer.title, category: prayer.category },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Prayer request submitted. Our church family will be praying with you!',
      data: prayer,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
