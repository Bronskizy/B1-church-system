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
    const type = searchParams.get('type') || 'overview';

    // 1. Core KPIs
    const [
      totalMembers,
      activeMembers,
      totalDonations,
      eventsCount,
      groupsCount,
      volunteersCount,
      recentDonations,
      recentAttendance,
      membersByMonth,
    ] = await Promise.all([
      prisma.member.count({ where: { churchId: user.churchId, isArchived: false } }),
      prisma.member.count({ where: { churchId: user.churchId, membershipStatus: 'ACTIVE', isArchived: false } }),
      prisma.donation.aggregate({
        where: { churchId: user.churchId, status: 'COMPLETED' },
        _sum: { amount: true },
      }),
      prisma.event.count({ where: { churchId: user.churchId } }),
      prisma.group.count({ where: { churchId: user.churchId, isActive: true } }),
      prisma.volunteerProfile.count({ where: { isActive: true } }),
      prisma.donation.findMany({
        where: { churchId: user.churchId, status: 'COMPLETED' },
        include: { fund: true, member: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.attendanceSession.findMany({
        where: { churchId: user.churchId },
        include: { service: true },
        orderBy: { sessionDate: 'asc' },
        take: 12,
      }),
      prisma.member.findMany({
        where: { churchId: user.churchId, isArchived: false },
        select: { createdAt: true, membershipStatus: true },
      }),
    ]);

    // Format Attendance Trend
    const attendanceTrend = recentAttendance.map((att) => ({
      date: new Date(att.sessionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      total: att.totalCount,
      adults: att.adultCount,
      children: att.childCount,
      visitors: att.visitorCount,
    }));

    // Format Giving by Fund
    const donationsByFund = await prisma.donation.groupBy({
      by: ['fundId'],
      where: { churchId: user.churchId, status: 'COMPLETED' },
      _sum: { amount: true },
    });

    const funds = await prisma.givingFund.findMany();
    const fundMap = new Map(funds.map((f) => [f.id, f.name]));

    const givingDistribution = donationsByFund.map((d) => ({
      name: fundMap.get(d.fundId) || 'General',
      amount: d._sum.amount || 0,
    }));

    return NextResponse.json({
      success: true,
      data: {
        kpis: {
          totalMembers,
          activeMembers,
          totalGiven: totalDonations._sum.amount || 0,
          eventsCount,
          groupsCount,
          volunteersCount,
        },
        attendanceTrend,
        givingDistribution,
        recentDonations,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
