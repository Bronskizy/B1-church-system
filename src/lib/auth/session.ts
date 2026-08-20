import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { verifyJwtToken, JwtPayload } from './jwt';
import prisma from '../prisma';

export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  churchId: string;
  roles: string[];
  permissions: string[];
  memberId?: string;
}

export async function getSessionUser(req?: NextRequest): Promise<AuthenticatedUser | null> {
  let token: string | undefined;

  if (req) {
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      const cookieStore = req.cookies;
      token = cookieStore.get('b1_token')?.value;
    }
  } else {
    const cookieStore = cookies();
    token = cookieStore.get('b1_token')?.value;
  }

  if (!token) return null;

  const payload = verifyJwtToken(token);
  if (!payload || !payload.userId) return null;

  // Retrieve user with roles and member profile
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
      memberProfile: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!user || !user.isActive) return null;

  const roles = user.roles.map((r) => r.role.name);
  const permissions = Array.from(
    new Set(
      user.roles.flatMap((r) =>
        r.role.permissions.map((rp) => rp.permission.code)
      )
    )
  );

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    churchId: user.churchId,
    roles,
    permissions,
    memberId: user.memberProfile?.id,
  };
}
