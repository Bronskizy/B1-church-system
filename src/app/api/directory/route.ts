import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';

    const where: any = {
      churchId: user.churchId,
      isArchived: false,
      isDirectoryVisible: true,
      membershipStatus: 'ACTIVE',
    };

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
      ];
    }

    const members = await prisma.member.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        address: true,
        city: true,
        state: true,
        profilePictureUrl: true,
        showEmailInDirectory: true,
        showPhoneInDirectory: true,
        showAddressInDirectory: true,
        familyMemberships: {
          include: {
            family: {
              include: {
                members: {
                  include: {
                    member: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        profilePictureUrl: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { lastName: 'asc' },
    });

    // Apply privacy masking
    const sanitized = members.map((m) => ({
      id: m.id,
      firstName: m.firstName,
      lastName: m.lastName,
      profilePictureUrl: m.profilePictureUrl,
      email: m.showEmailInDirectory ? m.email : null,
      phone: m.showPhoneInDirectory ? m.phone : null,
      address: m.showAddressInDirectory ? `${m.address || ''} ${m.city || ''} ${m.state || ''}`.trim() : null,
      family: m.familyMemberships?.[0]?.family?.name || null,
      familyMembers: m.familyMemberships?.[0]?.family?.members.map((fm) => ({
        id: fm.member.id,
        name: `${fm.member.firstName} ${fm.member.lastName}`,
        role: fm.roleInFamily,
        photo: fm.member.profilePictureUrl,
      })) || [],
    }));

    return NextResponse.json({
      success: true,
      data: sanitized,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
