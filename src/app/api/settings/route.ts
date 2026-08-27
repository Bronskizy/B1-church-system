import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const churchWhere = user?.churchId ? { id: user.churchId } : {};

    let church = await prisma.church.findFirst({
      where: churchWhere,
      include: {
        campuses: { orderBy: { isMain: 'desc' } },
        services: { orderBy: { createdAt: 'desc' } },
        siteSettings: true,
      },
    });

    if (!church) {
      church = await prisma.church.findFirst({
        include: {
          campuses: { orderBy: { isMain: 'desc' } },
          services: { orderBy: { createdAt: 'desc' } },
          siteSettings: true,
        },
      });
    }

    if (!church) {
      return NextResponse.json({ success: false, message: 'Church record not found' }, { status: 404 });
    }

    const settingsMap: Record<string, string> = {};
    if (church.siteSettings) {
      church.siteSettings.forEach((setting) => {
        settingsMap[setting.settingKey] = setting.settingValue;
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...church,
        settingsMap,
      },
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.SETTINGS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, logoUrl, motto, address, phone, email, website, currency, timezone, settings = {} } = body;

    const church = await prisma.church.findFirst({
      where: { id: user.churchId },
    });
    if (!church) {
      return NextResponse.json({ success: false, message: 'Church not found' }, { status: 404 });
    }

    const updated = await prisma.church.update({
      where: { id: church.id },
      data: {
        name,
        logoUrl,
        motto,
        address,
        phone,
        email,
        website,
        currency,
        timezone,
      },
    });

    // Update individual site settings
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined && value !== null) {
        await prisma.siteSetting.upsert({
          where: {
            churchId_settingKey: {
              churchId: church.id,
              settingKey: key,
            },
          },
          update: { settingValue: String(value) },
          create: {
            churchId: church.id,
            settingKey: key,
            settingValue: String(value),
          },
        });
      }
    }

    await recordAuditLog({
      churchId: church.id,
      userId: user.id,
      userEmail: user.email,
      action: 'CHURCH_SETTINGS_UPDATED',
      entity: 'Church',
      entityId: church.id,
      details: { name: updated.name, settingsCount: Object.keys(settings).length },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

