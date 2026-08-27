import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS, SYSTEM_ROLES, ROLE_DEFAULT_PERMISSIONS } from '@/lib/rbac/permissions';
import { hashPassword } from '@/lib/auth/password';
import { recordAuditLog } from '@/lib/audit/logger';

// Helper to ensure base system roles exist in DB
async function ensureSystemRoles() {
  const existingCount = await prisma.role.count();
  if (existingCount === 0) {
    const rolesToCreate = [
      { name: SYSTEM_ROLES.SUPER_ADMIN, displayName: 'Super Administrator', description: 'Full un-restricted system access', isSystem: true },
      { name: SYSTEM_ROLES.CHURCH_ADMIN, displayName: 'Church Administrator', description: 'Executive administrative control over church operations', isSystem: true },
      { name: SYSTEM_ROLES.PASTOR, displayName: 'Pastor / Senior Leader', description: 'Pastoral care, preaching, member management, and services', isSystem: true },
      { name: SYSTEM_ROLES.STAFF, displayName: 'Church Staff', description: 'Day-to-day administrative and organizational operations', isSystem: true },
      { name: SYSTEM_ROLES.FINANCE_ADMIN, displayName: 'Financial Administrator', description: 'Giving, ledgers, tithes, funds, and financial reports', isSystem: true },
      { name: SYSTEM_ROLES.MEDIA_ADMIN, displayName: 'Media & Tech Director', description: 'Sermon media, livestreams, and website management', isSystem: true },
      { name: SYSTEM_ROLES.CHECKIN_OPERATOR, displayName: 'Check-in & Kiosk Operator', description: 'Child safety check-in and attendance recording', isSystem: true },
      { name: SYSTEM_ROLES.MINISTRY_LEADER, displayName: 'Ministry Leader', description: 'Overseeing specific church ministry departments', isSystem: true },
      { name: SYSTEM_ROLES.GROUP_LEADER, displayName: 'Small Group Leader', description: 'Managing small groups, rosters, and prayer requests', isSystem: true },
      { name: SYSTEM_ROLES.VOLUNTEER_COORDINATOR, displayName: 'Volunteer Coordinator', description: 'Roster scheduling and volunteer team coordination', isSystem: true },
      { name: SYSTEM_ROLES.MEMBER, displayName: 'Church Member', description: 'Standard member portal and directory access', isSystem: true },
    ];

    for (const r of rolesToCreate) {
      await prisma.role.upsert({
        where: { name: r.name },
        update: {},
        create: r,
      });
    }
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.USERS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    await ensureSystemRoles();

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
        orderBy: { name: 'asc' },
      }),
      prisma.permission.findMany({
        orderBy: { module: 'asc' },
      }),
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
      data: {
        users: sanitizedUsers,
        roles,
        permissions,
        systemRoles: SYSTEM_ROLES,
        roleDefaultPermissions: ROLE_DEFAULT_PERMISSIONS,
        allPermissions: Object.values(PERMISSIONS),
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.USERS_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    await ensureSystemRoles();

    const body = await req.json();
    const { action, userId, roleNames = [], email, password, firstName, lastName, phone, isActive } = body;

    // Action 1: UPDATE_ROLES
    if (action === 'UPDATE_ROLES' && userId) {
      const targetUser = await prisma.user.findFirst({
        where: { id: userId, churchId: user.churchId },
      });
      if (!targetUser) {
        return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
      }

      // Find role entities
      const roles = await prisma.role.findMany({
        where: { name: { in: roleNames } },
      });

      // Clear existing roles & recreate
      await prisma.userRole.deleteMany({ where: { userId } });
      if (roles.length > 0) {
        await prisma.userRole.createMany({
          data: roles.map((r) => ({
            userId,
            roleId: r.id,
          })),
        });
      }

      await recordAuditLog({
        churchId: user.churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'USER_ROLES_UPDATED',
        entity: 'User',
        entityId: userId,
        details: { targetEmail: targetUser.email, newRoles: roleNames },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });

      return NextResponse.json({
        success: true,
        message: 'User roles updated successfully',
      });
    }

    // Action 2: TOGGLE_STATUS
    if (action === 'TOGGLE_STATUS' && userId) {
      const targetUser = await prisma.user.findFirst({
        where: { id: userId, churchId: user.churchId },
      });
      if (!targetUser) {
        return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
      }

      const updated = await prisma.user.update({
        where: { id: userId },
        data: { isActive: isActive !== undefined ? Boolean(isActive) : !targetUser.isActive },
      });

      await recordAuditLog({
        churchId: user.churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'USER_STATUS_TOGGLED',
        entity: 'User',
        entityId: userId,
        details: { targetEmail: targetUser.email, isActive: updated.isActive },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });

      return NextResponse.json({
        success: true,
        message: `User status changed to ${updated.isActive ? 'Active' : 'Inactive'}`,
        data: updated,
      });
    }

    // Action 3: RESET_PASSWORD
    if (action === 'RESET_PASSWORD' && userId && password) {
      const targetUser = await prisma.user.findFirst({
        where: { id: userId, churchId: user.churchId },
      });
      if (!targetUser) {
        return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
      }

      const passwordHash = await hashPassword(password);
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      await recordAuditLog({
        churchId: user.churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'USER_PASSWORD_RESET',
        entity: 'User',
        entityId: userId,
        details: { targetEmail: targetUser.email },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });

      return NextResponse.json({
        success: true,
        message: 'User password reset successfully',
      });
    }

    // Action 4: CREATE_USER
    if (email && password && firstName && lastName) {
      const cleanEmail = email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (existing) {
        return NextResponse.json({ success: false, message: 'Email already exists' }, { status: 409 });
      }

      const passwordHash = await hashPassword(password);
      const newUser = await prisma.user.create({
        data: {
          churchId: user.churchId,
          email: cleanEmail,
          passwordHash,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone?.trim() || null,
          isActive: isActive !== undefined ? Boolean(isActive) : true,
        },
      });

      if (roleNames.length > 0) {
        const roles = await prisma.role.findMany({ where: { name: { in: roleNames } } });
        if (roles.length > 0) {
          await prisma.userRole.createMany({
            data: roles.map((r) => ({ userId: newUser.id, roleId: r.id })),
          });
        }
      }

      await recordAuditLog({
        churchId: user.churchId,
        userId: user.id,
        userEmail: user.email,
        action: 'USER_CREATED',
        entity: 'User',
        entityId: newUser.id,
        details: { email: newUser.email, roles: roleNames },
        ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      });

      return NextResponse.json({
        success: true,
        message: 'User account created successfully',
        data: newUser,
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid request payload' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
