import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q')?.trim();

    if (!query) {
      return NextResponse.json({
        success: true,
        data: { members: [], events: [], sermons: [], groups: [] },
      });
    }

    const [members, events, sermons, groups] = await Promise.all([
      prisma.member.findMany({
        where: {
          isArchived: false,
          OR: [
            { firstName: { contains: query } },
            { lastName: { contains: query } },
            { email: { contains: query } },
            { phone: { contains: query } },
            { memberNumber: { contains: query } },
          ],
        },
        take: 5,
      }),
      prisma.event.findMany({
        where: {
          isPublished: true,
          OR: [{ title: { contains: query } }, { location: { contains: query } }],
        },
        take: 5,
      }),
      prisma.sermon.findMany({
        where: {
          isPublished: true,
          OR: [{ title: { contains: query } }, { speaker: { contains: query } }, { scripture: { contains: query } }],
        },
        take: 5,
      }),
      prisma.group.findMany({
        where: {
          isActive: true,
          OR: [{ name: { contains: query } }, { description: { contains: query } }],
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { members, events, sermons, groups },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
