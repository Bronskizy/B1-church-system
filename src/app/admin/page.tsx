'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Users,
  HeartHandshake,
  UserCheck,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Plus,
  Radio,
  Clock,
  Shield,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports')
      .then((res) => res.json())
      .then((d) => {
        setReportData(d.data || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const kpis = reportData?.kpis || {};
  const attendance = reportData?.attendanceTrend || [];
  const donations = reportData?.recentDonations || [];
  const givingDistribution = reportData?.givingDistribution || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Top Banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            CHURCH MANAGEMENT OVERVIEW
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.125rem' }}>
            Executive Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Real-time congregation metrics, attendance trends, giving volume, and live ministry operations.
          </p>
        </div>

        {/* Quick Action Hub */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link href="/admin/members">
            <Button variant="primary" size="sm" leftIcon={<Plus size={16} />}>
              Add Member
            </Button>
          </Link>
          <Link href="/admin/attendance">
            <Button variant="secondary" size="sm" leftIcon={<UserCheck size={16} />}>
              Record Attendance
            </Button>
          </Link>
          <Link href="/admin/events">
            <Button variant="secondary" size="sm" leftIcon={<Calendar size={16} />}>
              New Event
            </Button>
          </Link>
          <Link href="/checkin">
            <Button variant="accent" size="sm" leftIcon={<UserCheck size={16} />}>
              Launch Kiosk
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Parishioners"
          value={kpis.totalMembers || 0}
          icon={<Users size={20} />}
          subtitle={`${kpis.activeMembers || 0} Active Members`}
        />
        <StatCard
          title="Total Giving (YTD)"
          value={formatCurrency(kpis.totalGiven || 0)}
          icon={<HeartHandshake size={20} />}
          trend={{ value: '+14% vs last mo', isPositive: true }}
        />
        <StatCard
          title="Upcoming Events"
          value={kpis.eventsCount || 0}
          icon={<Calendar size={20} />}
          subtitle="Scheduled across campuses"
        />
        <StatCard
          title="Small Groups"
          value={kpis.groupsCount || 0}
          icon={<Layers size={20} />}
          subtitle="Active fellowships"
        />
        <StatCard
          title="Volunteers Active"
          value={kpis.volunteersCount || 0}
          icon={<UserCheck size={20} />}
          subtitle="Ministry roster"
        />
      </div>

      {/* Attendance Trend and Giving Chart Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="lg:grid-cols-3">
        {/* Attendance Visual Bar Chart */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Attendance Trends</h3>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Historical weekend service count</p>
              </div>
              <Link href="/admin/attendance" style={{ fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                View Sessions →
              </Link>
            </div>

            {/* Attendance Bar Visualization */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {attendance.map((att: any, idx: number) => {
                const maxCount = 500;
                const percentage = Math.min(100, Math.round((att.total / maxCount) * 100));
                return (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.25rem' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>{att.date}</strong>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {att.total} Total ({att.adults} Adults, {att.children} Children, {att.visitors} Guests)
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '14px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden', display: 'flex' }}>
                      <div style={{ width: `${percentage}%`, backgroundColor: 'var(--brand-primary)', borderRadius: 'var(--radius-full)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Giving by Fund Breakdown */}
        <Card className="flex flex-col justify-between">
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.25rem' }}>Giving by Fund</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Donation allocation breakdown</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {givingDistribution.map((fund: any, idx: number) => (
                <div key={idx} style={{ padding: '0.875rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.375rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700 }}>{fund.name}</span>
                    <strong style={{ fontSize: '0.9375rem', color: 'var(--brand-primary)' }}>
                      {formatCurrency(fund.amount)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
            <Link href="/admin/giving">
              <Button variant="outline" size="sm" className="w-full">
                View Full Financial Ledger
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Recent Donations Activity Stream */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Recent Financial Contributions</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Real-time processed tithes & offerings</p>
          </div>
          <Link href="/admin/giving" style={{ fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
            All Transactions →
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Donor</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Fund</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Receipt #</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Gateway</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((don: any) => (
                <tr key={don.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {don.isAnonymous ? 'Anonymous' : (don.member ? `${don.member.firstName} ${don.member.lastName}` : (don.guestName || 'Online Giver'))}
                  </td>
                  <td style={{ padding: '0.875rem 1rem' }}>{don.fund?.name}</td>
                  <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{don.receiptNumber}</td>
                  <td style={{ padding: '0.875rem 1rem' }}>
                    <Badge variant="neutral" size="sm">{don.paymentGateway}</Badge>
                  </td>
                  <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{formatDate(don.createdAt)}</td>
                  <td style={{ padding: '0.875rem 1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)' }}>
                    {formatCurrency(don.amount, don.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
