import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ROLES_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const [roles, permissions] = await Promise.all([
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

    return NextResponse.json({
      success: true,
      data: { roles, permissions },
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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.ROLES_MANAGE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { roleId, name, displayName, description, permissionCodes = [] } = body;

    let role;
    if (roleId) {
      role = await prisma.role.findUnique({ where: { id: roleId } });
      if (!role) {
        return NextResponse.json({ success: false, message: 'Role not found' }, { status: 404 });
      }

      if (displayName || description) {
        role = await prisma.role.update({
          where: { id: roleId },
          data: {
            displayName: displayName || role.displayName,
            description: description !== undefined ? description : role.description,
          },
        });
      }
    } else if (name && displayName) {
      const cleanName = name.trim().toUpperCase().replace(/\s+/g, '_');
      role = await prisma.role.create({
        data: {
          name: cleanName,
          displayName: displayName.trim(),
          description: description?.trim() || null,
          isSystem: false,
        },
      });
    } else {
      return NextResponse.json({ success: false, message: 'Role ID or name and display name are required' }, { status: 400 });
    }

    // Update role permissions mapping if provided
    if (permissionCodes.length > 0) {
      const perms = await prisma.permission.findMany({
        where: { code: { in: permissionCodes } },
      });

      await prisma.rolePermission.deleteMany({
        where: { roleId: role.id },
      });

      if (perms.length > 0) {
        await prisma.rolePermission.createMany({
          data: perms.map((p) => ({
            roleId: role.id,
            permissionId: p.id,
          })),
        });
      }
    }

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'ROLE_UPDATED',
      entity: 'Role',
      entityId: role.id,
      details: { roleName: role.name, permissionsCount: permissionCodes.length },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Role permissions updated successfully',
      data: role,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
