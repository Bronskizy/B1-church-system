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
  HeartHandshake,
  Calendar,
  Sparkles,
  Layers,
  CheckCircle2,
  Clock,
  ArrowRight,
  Shield,
  BookOpen,
} from 'lucide-react';

export default function MemberDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [givingData, setGivingData] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [prayers, setPrayers] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => {});

    fetch('/api/giving?my=true')
      .then((res) => res.json())
      .then((d) => setGivingData(d.data || null))
      .catch(() => {});

    fetch('/api/events?upcoming=true')
      .then((res) => res.json())
      .then((d) => setEvents(d.data?.slice(0, 3) || []))
      .catch(() => {});

    fetch('/api/prayer?my=true')
      .then((res) => res.json())
      .then((d) => setPrayers(d.data?.slice(0, 3) || []))
      .catch(() => {});

    fetch('/api/groups')
      .then((res) => res.json())
      .then((d) => setGroups(d.data?.slice(0, 2) || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Banner */}
      <div
        style={{
          padding: '2rem',
          borderRadius: 'var(--radius-xl)',
          backgroundColor: 'var(--brand-primary)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <Avatar
            name={user ? `${user.firstName} ${user.lastName}` : 'Member'}
            src={user?.avatarUrl}
            size="xl"
            className="border-2 border-white/30"
          />
          <div>
            <span style={{ fontSize: '0.8125rem', color: '#FCD34D', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              MEMBER PORTAL
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', marginTop: '0.125rem' }}>
              Welcome back, {user?.firstName || 'Member'}!
            </h1>
            <p style={{ color: '#BFDBFE', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              B1APP • Main Campus
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link href="/portal/profile">
            <Button variant="secondary" size="sm" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.3)' }}>
              Edit Profile & Privacy
            </Button>
          </Link>
          <Link href="/give">
            <Button variant="accent" size="sm" leftIcon={<HeartHandshake size={16} />}>
              Give Online
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Contributions"
          value={
            givingData?.stats?.totalsByCurrency?.length > 0
              ? givingData.stats.totalsByCurrency.map((item: any) => formatCurrency(item.totalGiven, item.currency)).join(' • ')
              : formatCurrency(givingData?.stats?.totalGiven || 0)
          }
          icon={<HeartHandshake size={20} />}
          subtitle="Tax-deductible gifts recorded"
        />
        <StatCard
          title="Registered Events"
          value={events.length}
          icon={<Calendar size={20} />}
          subtitle="Active reservations"
        />
        <StatCard
          title="Prayer Requests"
          value={prayers.length}
          icon={<Sparkles size={20} />}
          subtitle="In church prayer queue"
        />
        <StatCard
          title="Active Fellowships"
          value={groups.length}
          icon={<Layers size={20} />}
          subtitle="Enrolled small groups"
        />
      </div>

      {/* Grid: Events & Giving */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="lg:grid-cols-2">
        {/* Upcoming Registered Events */}
        <Card className="flex flex-col justify-between">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={20} color="var(--brand-primary)" />
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Upcoming Events</h3>
              </div>
              <Link href="/portal/events" style={{ fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                View All →
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {events.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 700 }}>{ev.title}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {formatDate(ev.startDate)} • {ev.location}
                    </span>
                  </div>
                  <Badge variant="primary" size="sm">{ev.category}</Badge>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Recent Giving */}
        <Card className="flex flex-col justify-between">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HeartHandshake size={20} color="var(--brand-primary)" />
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Recent Giving Records</h3>
              </div>
              <Link href="/portal/giving" style={{ fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                Tax Statements →
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {givingData?.donations?.slice(0, 3).map((don: any) => (
                <div
                  key={don.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 700 }}>{don.fund?.name || 'General Fund'}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Receipt #{don.receiptNumber} • {formatDate(don.createdAt)}
                    </span>
                  </div>
                  <strong style={{ fontSize: '1rem', color: 'var(--brand-primary)' }}>
                    {formatCurrency(don.amount, don.currency)}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
