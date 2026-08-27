import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.AUDIT_VIEW)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.trim();
    const action = searchParams.get('action')?.trim();
    const entity = searchParams.get('entity')?.trim();
    const startDate = searchParams.get('startDate')?.trim();
    const endDate = searchParams.get('endDate')?.trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '20', 10)));

    const where: any = {
      churchId: user.churchId,
    };

    if (action && action !== 'ALL') {
      where.action = action;
    }

    if (entity && entity !== 'ALL') {
      where.entity = entity;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    if (search) {
      where.OR = [
        { userEmail: { contains: search } },
        { action: { contains: search } },
        { entity: { contains: search } },
        { entityId: { contains: search } },
        { detailsJson: { contains: search } },
        { ipAddress: { contains: search } },
      ];
    }

    const [total, auditLogs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
            },
          },
        },
      }),
    ]);

    // Statistics calculations
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [totalLogs, logsLast24h, distinctEntities, distinctActions, distinctUsers] = await Promise.all([
      prisma.auditLog.count({ where: { churchId: user.churchId } }),
      prisma.auditLog.count({ where: { churchId: user.churchId, createdAt: { gte: twentyFourHoursAgo } } }),
      prisma.auditLog.groupBy({
        by: ['entity'],
        where: { churchId: user.churchId },
      }),
      prisma.auditLog.groupBy({
        by: ['action'],
        where: { churchId: user.churchId },
      }),
      prisma.auditLog.groupBy({
        by: ['userEmail'],
        where: { churchId: user.churchId, userEmail: { not: null } },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        auditLogs,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        },
        stats: {
          totalLogs,
          logsLast24h,
          distinctUsersCount: distinctUsers.length,
          availableEntities: distinctEntities.map((e) => e.entity).filter(Boolean),
          availableActions: distinctActions.map((a) => a.action).filter(Boolean),
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

