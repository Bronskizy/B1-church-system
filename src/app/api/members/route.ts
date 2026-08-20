import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { generateMemberNumber } from '@/lib/utils';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.MEMBERS_VIEW)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const campusId = searchParams.get('campusId') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const skip = (page - 1) * limit;

    const where: any = {
      churchId: user.churchId,
      isArchived: false,
    };

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { memberNumber: { contains: search } },
      ];
    }

    if (status && status !== 'ALL') {
      where.membershipStatus = status;
    }

    if (campusId && campusId !== 'ALL') {
      where.campusId = campusId;
    }

    const [members, totalCount] = await Promise.all([
      prisma.member.findMany({
        where,
        include: {
          campus: { select: { id: true, name: true } },
          familyMemberships: {
            include: {
              family: true,
            },
          },
          childProfile: true,
          volunteerProfile: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.member.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        members,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
    });
  } catch (error: any) {
    console.error('Members GET error:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.MEMBERS_CREATE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const {
      firstName,
      lastName,
      middleName,
      email,
      phone,
      gender,
      dateOfBirth,
      maritalStatus,
      address,
      city,
      state,
      postalCode,
      country,
      membershipStatus,
      membershipDate,
      baptismStatus,
      baptismDate,
      emergencyContactName,
      emergencyContactPhone,
      emergencyContactRelation,
      campusId,
      notes,
      familyId,
      roleInFamily,
    } = body;

    if (!firstName || !lastName) {
      return NextResponse.json(
        { success: false, message: 'First and last name are required' },
        { status: 400 }
      );
    }

    const memberCount = await prisma.member.count({ where: { churchId: user.churchId } });
    const memberNumber = generateMemberNumber(memberCount + 1);

    const newMember = await prisma.member.create({
      data: {
        churchId: user.churchId,
        campusId: campusId || undefined,
        memberNumber,
        firstName,
        lastName,
        middleName,
        email: email ? email.toLowerCase().trim() : undefined,
        phone,
        gender,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        maritalStatus,
        address,
        city,
        state,
        postalCode,
        country,
        membershipStatus: membershipStatus || 'ACTIVE',
        membershipDate: membershipDate ? new Date(membershipDate) : new Date(),
        baptismStatus: baptismStatus || 'NO',
        baptismDate: baptismDate ? new Date(baptismDate) : undefined,
        emergencyContactName,
        emergencyContactPhone,
        emergencyContactRelation,
        notes,
      },
    });

    // If familyId was provided, link to family
    if (familyId) {
      await prisma.familyMember.create({
        data: {
          familyId,
          memberId: newMember.id,
          roleInFamily: roleInFamily || 'MEMBER',
        },
      });
    }

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'MEMBER_CREATED',
      entity: 'Member',
      entityId: newMember.id,
      details: { memberNumber, name: `${firstName} ${lastName}` },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Member created successfully',
      data: newMember,
    });
  } catch (error: any) {
    console.error('Member POST error:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
