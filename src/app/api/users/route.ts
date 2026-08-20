import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { hashPassword } from '@/lib/auth/password';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.USERS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const [users, roles, permissions] = await Promise.all([
      prisma.user.findMany({
        where: { churchId: user.churchId },
        include: {
          roles: {
            include: {
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.role.findMany({
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      }),
      prisma.permission.findMany(),
    ]);

    const sanitizedUsers = users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      roles: u.roles.map((r) => r.role.name),
    }));

    return NextResponse.json({
      success: true,
      data: { users: sanitizedUsers, roles, permissions },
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.USERS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { action, userId, roleNames = [], email, password, firstName, lastName, phone } = body;

    // Action: UPDATE_ROLES
    if (action === 'UPDATE_ROLES' && userId) {
      // Find role entities
      const roles = await prisma.role.findMany({
        where: { name: { in: roleNames } },
      });

      // Clear existing roles
      await prisma.userRole.deleteMany({ where: { userId } });

      // Add new roles
      await prisma.userRole.createMany({
        data: roles.map((r) => ({
          userId,
          roleId: r.id,
        })),
      });

      await recordAuditLog({
        churchId: user.churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'USER_ROLES_UPDATED',
        entity: 'User',
        entityId: userId,
        details: { newRoles: roleNames },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });

      return NextResponse.json({
        success: true,
        message: 'User roles updated successfully',
      });
    }

    // Action: CREATE_USER
    if (email && password && firstName && lastName) {
      const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
      if (existing) {
        return NextResponse.json({ success: false, message: 'Email already exists' }, { status: 409 });
      }

      const passwordHash = await hashPassword(password);
      const newUser = await prisma.user.create({
        data: {
          churchId: user.churchId,
          email: email.toLowerCase().trim(),
          passwordHash,
          firstName,
          lastName,
          phone,
        },
      });

      if (roleNames.length > 0) {
        const roles = await prisma.role.findMany({ where: { name: { in: roleNames } } });
        await prisma.userRole.createMany({
          data: roles.map((r) => ({ userId: newUser.id, roleId: r.id })),
        });
      }

      return NextResponse.json({
        success: true,
        message: 'User created successfully',
        data: newUser,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid payload' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
