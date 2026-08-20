import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const my = searchParams.get('my') === 'true';

    const where: any = {
      status: { in: ['PENDING', 'PRAYING', 'ANSWERED'] },
    };

    if (category && category !== 'ALL') where.category = category;

    if (my && user?.memberId) {
      where.memberId = user.memberId;
    } else if (!user) {
      where.visibility = 'PUBLIC';
    }

    const prayerRequests = await prisma.prayerRequest.findMany({
      where,
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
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

    const church = await prisma.church.findFirst();
    if (!church) {
      return NextResponse.json({ success: false, message: 'No church found' }, { status: 404 });
    }

    const prayer = await prisma.prayerRequest.create({
      data: {
        churchId: church.id,
        memberId: user?.memberId || undefined,
        submitterName: isAnonymous ? 'Anonymous' : (submitterName || (user ? `${user.firstName} ${user.lastName}` : 'Guest')),
        submitterEmail: isAnonymous ? undefined : (submitterEmail || user?.email),
        title,
        description,
        category: category || 'GENERAL',
        visibility: visibility || 'PUBLIC',
        isAnonymous: Boolean(isAnonymous),
        status: 'PRAYING',
        prayerCount: 1,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Prayer request submitted. Our church family will be praying with you!',
      data: prayer,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
