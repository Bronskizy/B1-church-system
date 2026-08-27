import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const members = await prisma.user.findMany({
      where: {
        churchId: user.churchId,
        id: { not: user.id },
        isActive: true,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        avatarUrl: true,
        memberProfile: {
          select: {
            memberNumber: true,
            membershipStatus: true,
          },
        },
      },
      orderBy: { firstName: 'asc' },
    });

    const formattedMembers = members.map((m) => ({
      id: m.id,
      name: `${m.firstName} ${m.lastName}`,
      email: m.email,
      avatarUrl: m.avatarUrl,
      memberNumber: m.memberProfile?.memberNumber || 'N/A',
      membershipStatus: m.memberProfile?.membershipStatus || 'MEMBER',
    }));

    return NextResponse.json({ success: true, data: formattedMembers });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
