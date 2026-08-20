import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';
import { hasPermission, PERMISSIONS } from '@/lib/rbac/permissions';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const member = await prisma.member.findUnique({
      where: { id: params.id },
      include: {
        campus: true,
        familyMemberships: {
          include: {
            family: {
              include: {
                members: {
                  include: {
                    member: true,
                  },
                },
              },
            },
          },
        },
        childProfile: {
          include: {
            authorizedPickups: true,
          },
        },
        volunteerProfile: true,
        donations: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { fund: true },
        },
        attendanceRecords: {
          take: 10,
          orderBy: { checkedInAt: 'desc' },
          include: { session: { include: { service: true } } },
        },
        groupMemberships: {
          include: { group: true },
        },
        ministryMemberships: {
          include: { ministry: true },
        },
      },
    });

    if (!member || member.churchId !== user.churchId) {
      return NextResponse.json({ success: false, message: 'Member not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: member });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    // Allow user to edit their own profile or if they have permission
    const isOwnProfile = user.memberId === params.id;
    if (!isOwnProfile && !hasPermission(user.roles, user.permissions, PERMISSIONS.MEMBERS_EDIT)) {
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
      isDirectoryVisible,
      showEmailInDirectory,
      showPhoneInDirectory,
      showAddressInDirectory,
      notes,
      campusId,
    } = body;

    const updated = await prisma.member.update({
      where: { id: params.id },
      data: {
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
        membershipStatus: isOwnProfile ? undefined : membershipStatus,
        membershipDate: membershipDate ? new Date(membershipDate) : undefined,
        baptismStatus,
        baptismDate: baptismDate ? new Date(baptismDate) : undefined,
        emergencyContactName,
        emergencyContactPhone,
        emergencyContactRelation,
        isDirectoryVisible: isDirectoryVisible !== undefined ? Boolean(isDirectoryVisible) : undefined,
        showEmailInDirectory: showEmailInDirectory !== undefined ? Boolean(showEmailInDirectory) : undefined,
        showPhoneInDirectory: showPhoneInDirectory !== undefined ? Boolean(showPhoneInDirectory) : undefined,
        showAddressInDirectory: showAddressInDirectory !== undefined ? Boolean(showAddressInDirectory) : undefined,
        notes: isOwnProfile ? undefined : notes,
        campusId: isOwnProfile ? undefined : campusId,
      },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'MEMBER_UPDATED',
      entity: 'Member',
      entityId: updated.id,
      details: { memberNumber: updated.memberNumber },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Member updated successfully',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.MEMBERS_DELETE)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    // Soft delete / archive
    const archived = await prisma.member.update({
      where: { id: params.id },
      data: { isArchived: true, membershipStatus: 'ARCHIVED' },
    });

    await recordAuditLog({
      churchId: user.churchId,
      userId: user.id,
      userEmail: user.email,
      action: 'MEMBER_ARCHIVED',
      entity: 'Member',
      entityId: archived.id,
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Member archived successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
