import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const contacts = await prisma.user.findMany({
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
        roles: {
          include: {
            role: true,
          },
        },
      },
      orderBy: { firstName: 'asc' },
    });

    const formattedContacts = contacts.map((c) => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      email: c.email,
      avatarUrl: c.avatarUrl,
      roleTitle: c.roles.map((r) => r.role.displayName).join(', ') || 'Church Leader',
    }));

    return NextResponse.json({ success: true, data: formattedContacts });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
