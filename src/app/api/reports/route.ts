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

    if (!hasPermission(user.roles, user.permissions, PERMISSIONS.REPORTS_VIEW)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const startDateParam = searchParams.get('startDate')?.trim();
    const endDateParam = searchParams.get('endDate')?.trim();
    const campusId = searchParams.get('campusId')?.trim();

    // Fetch Church Info
    const church = await prisma.church.findUnique({
      where: { id: user.churchId },
      select: { name: true, currency: true, timezone: true },
    });

    // Build Date Filter
    const dateWhere: any = {};
    if (startDateParam || endDateParam) {
      dateWhere.createdAt = {};
      if (startDateParam) dateWhere.createdAt.gte = new Date(startDateParam);
      if (endDateParam) {
        const end = new Date(endDateParam);
        end.setHours(23, 59, 59, 999);
        dateWhere.createdAt.lte = end;
      }
    }

    const memberWhere: any = { churchId: user.churchId, isArchived: false };
    if (campusId && campusId !== 'ALL') memberWhere.campusId = campusId;

    const donationWhere: any = { churchId: user.churchId, status: 'COMPLETED', ...dateWhere };
    const attendanceWhere: any = { churchId: user.churchId };
    if (campusId && campusId !== 'ALL') attendanceWhere.campusId = campusId;
    if (startDateParam || endDateParam) {
      attendanceWhere.sessionDate = {};
      if (startDateParam) attendanceWhere.sessionDate.gte = new Date(startDateParam);
      if (endDateParam) {
        const end = new Date(endDateParam);
        end.setHours(23, 59, 59, 999);
        attendanceWhere.sessionDate.lte = end;
      }
    }

    // Execute queries concurrently
    const [
      totalMembers,
      activeMembers,
      prospectMembers,
      inactiveMembers,
      genderStats,
      maritalStats,
      membershipStats,
      totalDonationsAgg,
      donationsCount,
      donationsByFund,
      fundsList,
      recentDonations,
      attendanceSessions,
      totalAttendanceAgg,
      eventsCount,
      groupsCount,
      volunteersCount,
    ] = await Promise.all([
      prisma.member.count({ where: memberWhere }),
      prisma.member.count({ where: { ...memberWhere, membershipStatus: 'ACTIVE' } }),
      prisma.member.count({ where: { ...memberWhere, membershipStatus: 'PROSPECT' } }),
      prisma.member.count({ where: { ...memberWhere, membershipStatus: 'INACTIVE' } }),
      prisma.member.groupBy({
        by: ['gender'],
        where: memberWhere,
        _count: { gender: true },
      }),
      prisma.member.groupBy({
        by: ['maritalStatus'],
        where: memberWhere,
        _count: { maritalStatus: true },
      }),
      prisma.member.groupBy({
        by: ['membershipStatus'],
        where: memberWhere,
        _count: { membershipStatus: true },
      }),
      prisma.donation.aggregate({
        where: donationWhere,
        _sum: { amount: true },
      }),
      prisma.donation.count({ where: donationWhere }),
      prisma.donation.groupBy({
        by: ['fundId'],
        where: donationWhere,
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.givingFund.findMany({ where: { churchId: user.churchId } }),
      prisma.donation.findMany({
        where: donationWhere,
        include: { fund: true, member: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.attendanceSession.findMany({
        where: attendanceWhere,
        include: { service: true, campus: true },
        orderBy: { sessionDate: 'desc' },
        take: 50,
      }),
      prisma.attendanceSession.aggregate({
        where: attendanceWhere,
        _sum: { totalCount: true, adultCount: true, childCount: true, visitorCount: true },
        _count: { id: true },
      }),
      prisma.event.count({ where: { churchId: user.churchId } }),
      prisma.group.count({ where: { churchId: user.churchId, isActive: true } }),
      prisma.volunteerProfile.count({ where: { isActive: true } }),
    ]);

    // Format Fund map
    const fundMap = new Map(fundsList.map((f) => [f.id, f.name]));
    const totalGiven = totalDonationsAgg._sum.amount || 0;

    const givingDistribution = donationsByFund.map((d) => ({
      fundId: d.fundId,
      name: fundMap.get(d.fundId) || 'General Fund',
      amount: d._sum.amount || 0,
      count: d._count.id,
      percentage: totalGiven > 0 ? (((d._sum.amount || 0) / totalGiven) * 100).toFixed(1) : '0.0',
    }));

    // Format Attendance Sessions
    const formattedAttendanceSessions = attendanceSessions.map((att) => ({
      id: att.id,
      sessionDate: att.sessionDate,
      serviceName: att.service?.name || 'Worship Service',
      campusName: att.campus?.name || 'Main Campus',
      adultCount: att.adultCount,
      childCount: att.childCount,
      visitorCount: att.visitorCount,
      totalCount: att.totalCount,
      topic: att.topic,
    }));

    // Format Giving Ledger
    const givingLedger = recentDonations.map((d) => ({
      id: d.id,
      receiptNumber: d.receiptNumber,
      donorName: d.member ? `${d.member.firstName} ${d.member.lastName}` : d.guestName || 'Anonymous',
      donorEmail: d.member?.email || d.guestEmail || '-',
      fundName: d.fund?.name || 'General Fund',
      amount: d.amount,
      currency: d.currency || church?.currency || 'USD',
      paymentMethod: d.paymentMethod,
      transactionRef: d.transactionRef,
      status: d.status,
      createdAt: d.createdAt,
    }));

    const totalAttendanceCount = totalAttendanceAgg._sum.totalCount || 0;
    const totalSessionsCount = totalAttendanceAgg._count.id || 0;
    const avgAttendance = totalSessionsCount > 0 ? Math.round(totalAttendanceCount / totalSessionsCount) : 0;

    return NextResponse.json({
      success: true,
      data: {
        church: {
          name: church?.name || 'B1 Church',
          currency: church?.currency || 'USD',
          timezone: church?.timezone || 'UTC',
        },
        kpis: {
          totalMembers,
          activeMembers,
          prospectMembers,
          inactiveMembers,
          totalGiven,
          donationsCount,
          averageDonation: donationsCount > 0 ? totalGiven / donationsCount : 0,
          totalAttendanceCount,
          totalSessionsCount,
          avgAttendance,
          adultsTotal: totalAttendanceAgg._sum.adultCount || 0,
          childrenTotal: totalAttendanceAgg._sum.childCount || 0,
          visitorsTotal: totalAttendanceAgg._sum.visitorCount || 0,
          eventsCount,
          groupsCount,
          volunteersCount,
        },
        givingDistribution,
        givingLedger,
        attendanceSessions: formattedAttendanceSessions,
        demographics: {
          gender: genderStats.map((g) => ({ gender: g.gender || 'UNSPECIFIED', count: g._count.gender })),
          maritalStatus: maritalStats.map((m) => ({ status: m.maritalStatus || 'UNSPECIFIED', count: m._count.maritalStatus })),
          membershipStatus: membershipStats.map((ms) => ({ status: ms.membershipStatus, count: ms._count.membershipStatus })),
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
