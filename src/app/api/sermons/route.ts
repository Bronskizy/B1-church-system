import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const speaker = searchParams.get('speaker');
    const seriesId = searchParams.get('seriesId');
    const search = searchParams.get('search');

    const where: any = { isPublished: true };
    if (speaker) where.speaker = { contains: speaker };
    if (seriesId && seriesId !== 'ALL') where.seriesId = seriesId;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { speaker: { contains: search } },
        { scripture: { contains: search } },
      ];
    }

    const [sermons, series] = await Promise.all([
      prisma.sermon.findMany({
        where,
        include: { series: true },
        orderBy: { sermonDate: 'desc' },
      }),
      prisma.sermonSeries.findMany({
        include: {
          _count: { select: { sermons: true } },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { sermons, series },
    });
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.SERMONS_CREATE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      speaker,
      scripture,
      sermonDate,
      videoUrl,
      audioUrl,
      thumbnailUrl,
      summary,
      notes,
      seriesId,
    } = body;

    if (!title || !speaker || !sermonDate) {
      return NextResponse.json(
        { success: false, message: 'Title, speaker, and date are required' },
        { status: 400 }
      );
    }

    const sermon = await prisma.sermon.create({
      data: {
        churchId: user.churchId,
        seriesId: seriesId || undefined,
        title,
        speaker,
        scripture,
        sermonDate: new Date(sermonDate),
        videoUrl,
        audioUrl,
        thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
        summary,
        notes,
        isPublished: true,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'SERMON_CREATED',
      entity: 'Sermon',
      entityId: sermon.id,
      details: { title, speaker },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Sermon published successfully',
      data: sermon,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
