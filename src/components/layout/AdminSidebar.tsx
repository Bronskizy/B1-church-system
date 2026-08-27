'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  HeartHandshake,
  Video,
  Radio,
  BookOpen,
  Layers,
  Sparkles,
  Megaphone,
  MessageSquare,
  Shield,
  FileBarChart,
  Globe,
  Settings,
  Baby,
  Activity,
  LogOut,
  Church,
  Key,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const AdminSidebar: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const pathname = usePathname();

  const sections = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { label: 'Audit Logs', href: '/admin/audit', icon: Activity },
      ],
    },
    {
      title: 'People & Congregation',
      items: [
        { label: 'Members & Families', href: '/admin/members', icon: Users },
        { label: 'Pastoral Messaging', href: '/admin/messages', icon: MessageSquare },
        { label: "Children's Ministry", href: '/admin/children', icon: Baby },
        { label: 'Volunteers', href: '/admin/volunteers', icon: UserCheck },
      ],
    },
    {
      title: 'Worship & Ministries',
      items: [
        { label: 'Attendance Sessions', href: '/admin/attendance', icon: UserCheck },
        { label: 'Check-in Kiosk', href: '/checkin', icon: Key },
        { label: 'Events & Tickets', href: '/admin/events', icon: Calendar },
        { label: 'Sermons & Media', href: '/admin/sermons', icon: Video },
        { label: 'Livestream Scheduler', href: '/admin/livestream', icon: Radio },
        { label: 'Groups & Studies', href: '/admin/groups', icon: Layers },
        { label: 'Ministries', href: '/admin/ministries', icon: BookOpen },
        { label: 'Prayer Moderation', href: '/admin/prayer', icon: Sparkles },
      ],
    },
    {
      title: 'Finance & Content',
      items: [
        { label: 'Giving & Ledger', href: '/admin/giving', icon: HeartHandshake },
        { label: 'Announcements', href: '/admin/announcements', icon: Megaphone },
        { label: 'Pastoral Messaging', href: '/admin/messages', icon: MessageSquare },
        { label: 'Reports & Export', href: '/admin/reports', icon: FileBarChart },
      ],
    },
    {
      title: 'System',
      items: [
        { label: 'Users & Roles (RBAC)', href: '/admin/users', icon: Shield },
        { label: 'Church Settings', href: '/admin/settings', icon: Settings },
      ],
    },
  ];

  return (
    <aside
      style={{
        width: '270px',
        backgroundColor: '#0F172A',
        color: '#E2E8F0',
        borderRight: '1px solid #1E293B',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
      className={cn('hidden md:flex', isOpen && '!flex fixed inset-y-0 left-0 shadow-2xl')}
    >
      {/* Brand */}
      <div
        style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #1E293B',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <div
          style={{
            backgroundColor: '#3B82F6',
            color: '#FFFFFF',
            padding: '0.5rem',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Church size={20} />
        </div>
        <div>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#FFFFFF' }}>B1 Church Admin</h2>
          <span style={{ fontSize: '0.6875rem', color: '#F59E0B', fontWeight: 700, textTransform: 'uppercase' }}>
            Executive Console
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav
        style={{
          padding: '1rem 0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          flex: 1,
          overflowY: 'auto',
        }}
      >
        {sections.map((sec) => (
          <div key={sec.title}>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: '#64748B',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                paddingLeft: '0.75rem',
                display: 'block',
                marginBottom: '0.375rem',
              }}
            >
              {sec.title}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
              {sec.items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.5rem 0.75rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.8125rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#FFFFFF' : '#94A3B8',
                      backgroundColor: isActive ? '#1E293B' : 'transparent',
                      borderLeft: isActive ? '3px solid #3B82F6' : '3px solid transparent',
                      transition: 'all var(--transition-fast)',
                    }}
                    className="hover:bg-[#1E293B] hover:text-white"
                  >
                    <Icon size={17} color={isActive ? '#3B82F6' : 'currentColor'} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Bar */}
      <div
        style={{
          padding: '0.875rem 1rem',
          borderTop: '1px solid #1E293B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          href="/portal"
          style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 600 }}
          className="hover:text-white"
        >
          ← Member View
        </Link>
        <button
          onClick={async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
            window.location.href = '/login';
          }}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#EF4444',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
