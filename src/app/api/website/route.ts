import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug');

    if (slug) {
      const page = await prisma.websitePage.findFirst({
        where: { slug },
      });
      return NextResponse.json({ success: true, data: page });
    }

    const pages = await prisma.websitePage.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ success: true, data: pages });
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.WEBSITE_EDIT)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { title, slug, contentJson, isPublished, isHomepage, metaTitle, metaDescription } = body;

    if (!title || !slug) {
      return NextResponse.json({ success: false, message: 'Title and slug are required' }, { status: 400 });
    }

    const page = await prisma.websitePage.upsert({
      where: {
        churchId_slug: {
          churchId: user.churchId,
          slug,
        },
      },
      update: {
        title,
        contentJson: typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        isHomepage: Boolean(isHomepage),
        metaTitle,
        metaDescription,
      },
      create: {
        churchId: user.churchId,
        title,
        slug,
        contentJson: typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson || {}),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        isHomepage: Boolean(isHomepage),
        metaTitle,
        metaDescription,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'PAGE_UPDATED',
      entity: 'WebsitePage',
      entityId: page.id,
      details: { title: page.title, slug: page.slug },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Website page saved successfully',
      data: page,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
