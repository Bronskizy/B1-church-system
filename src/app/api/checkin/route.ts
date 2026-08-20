import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateSecurityCode } from '@/lib/utils';
import { recordAuditLog } from '@/lib/audit/logger';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q')?.trim();

    if (!query) {
      return NextResponse.json(
        { success: false, message: 'Please provide a phone number, name, or member ID to search' },
        { status: 400 }
      );
    }

    const church = await prisma.church.findFirst();
    if (!church) {
      return NextResponse.json({ success: false, message: 'No church found' }, { status: 404 });
    }

    // Search members matching phone or name
    const members = await prisma.member.findMany({
      where: {
        churchId: church.id,
        isArchived: false,
        OR: [
          { phone: { contains: query } },
          { lastName: { contains: query } },
          { firstName: { contains: query } },
          { memberNumber: { contains: query } },
        ],
      },
      include: {
        childProfile: {
          include: {
            authorizedPickups: true,
          },
        },
        familyMemberships: {
          include: {
            family: {
              include: {
                members: {
                  include: {
                    member: {
                      include: {
                        childProfile: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    // If matching member has a family, extract the whole family group
    const familiesFound = new Map<string, any>();

    members.forEach((m) => {
      if (m.familyMemberships.length > 0) {
        const fam = m.familyMemberships[0].family;
        if (!familiesFound.has(fam.id)) {
          familiesFound.set(fam.id, {
            familyId: fam.id,
            familyName: fam.name,
            members: fam.members.map((fm) => ({
              id: fm.member.id,
              name: `${fm.member.firstName} ${fm.member.lastName}`,
              role: fm.roleInFamily,
              isChild: fm.roleInFamily === 'CHILD' || (fm.member.dateOfBirth ? (new Date().getFullYear() - new Date(fm.member.dateOfBirth).getFullYear()) < 13 : false),
              allergies: fm.member.childProfile?.allergyNotes || null,
              photoUrl: fm.member.profilePictureUrl,
            })),
          });
        }
      } else {
        // Individual
        if (!familiesFound.has(m.id)) {
          familiesFound.set(m.id, {
            familyId: null,
            familyName: `${m.firstName} ${m.lastName} (Individual)`,
            members: [
              {
                id: m.id,
                name: `${m.firstName} ${m.lastName}`,
                role: 'MEMBER',
                isChild: false,
                allergies: m.childProfile?.allergyNotes || null,
                photoUrl: m.profilePictureUrl,
              },
            ],
          });
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: Array.from(familiesFound.values()),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { serviceId, familyId, checkedInMembers = [] } = body;
    // checkedInMembers = [{ memberId, isChild, classroom }]

    if (!serviceId || checkedInMembers.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Service and at least one member selection are required' },
        { status: 400 }
      );
    }

    const church = await prisma.church.findFirst();
    if (!church) {
      return NextResponse.json({ success: false, message: 'No church found' }, { status: 404 });
    }

    const securityCode = generateSecurityCode();
    const checkinRecords = [];

    for (const item of checkedInMembers) {
      const record = await prisma.checkinSession.create({
        data: {
          churchId: church.id,
          serviceId,
          familyId: familyId || undefined,
          memberId: item.memberId,
          securityCode,
          isChild: Boolean(item.isChild),
          classroom: item.classroom || (item.isChild ? "Children's Church Room" : 'Main Sanctuary'),
          pickupCode: item.isChild ? securityCode : undefined,
          status: 'ACTIVE',
        },
        include: {
          member: true,
          service: true,
        },
      });
      checkinRecords.push(record);
    }

    await recordAuditLog({
      churchId: church.id,
      action: 'KIOSK_SELF_CHECKIN',
      entity: 'CheckinSession',
      details: { securityCode, count: checkedInMembers.length },
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
    });

    return NextResponse.json({
      success: true,
      message: 'Check-in completed successfully',
      data: {
        securityCode,
        checkedInAt: new Date(),
        records: checkinRecords,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
