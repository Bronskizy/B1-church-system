import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword } from '@/lib/auth/password';
import { signJwtToken } from '@/lib/auth/jwt';
import { generateMemberNumber } from '@/lib/utils';
import { recordAuditLog } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, phone, password } = body;

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'First name, last name, email, and password are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'An account with this email address already exists.' },
        { status: 409 }
      );
    }

    // Find default church
    const church = await prisma.church.findFirst();
    if (!church) {
      return NextResponse.json(
        { success: false, message: 'No active church found' },
        { status: 500 }
      );
    }

    // Find MEMBER role
    const memberRole = await prisma.role.findUnique({
      where: { name: 'MEMBER' },
    });

    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        churchId: church.id,
        email: normalizedEmail,
        passwordHash,
        firstName,
        lastName,
        phone,
      },
    });

    // Assign Member role
    if (memberRole) {
      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: memberRole.id,
        },
      });
    }

    // Count existing members to generate member number
    const memberCount = await prisma.member.count({ where: { churchId: church.id } });
    const memberNumber = generateMemberNumber(memberCount + 1);

    // Create linked member profile
    const member = await prisma.member.create({
      data: {
        churchId: church.id,
        userId: user.id,
        memberNumber,
        firstName,
        lastName,
        email: normalizedEmail,
        phone,
        membershipStatus: 'ACTIVE',
        membershipDate: new Date(),
      },
    });

    const token = signJwtToken({
      userId: user.id,
      email: user.email,
      churchId: user.churchId,
      roles: ['MEMBER'],
    });

    await recordAuditLog({
      churchId: church.id,
      userId: user.id,
      userEmail: user.email,
      action: 'USER_REGISTERED',
      entity: 'User',
      entityId: user.id,
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    const response = NextResponse.json({
      success: true,
      message: 'Account registered successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          roles: ['MEMBER'],
          memberId: member.id,
        },
        token,
      },
    });

    response.cookies.set('b1_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
