'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  User,
  Users,
  BookOpen,
  Calendar,
  HeartHandshake,
  MessageSquare,
  Sparkles,
  HelpCircle,
  LogOut,
  Church,
  Shield,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const MemberSidebar: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const pathname = usePathname();

  const menuItems = [
    { label: 'Dashboard', href: '/portal', icon: LayoutDashboard },
    { label: 'My Profile', href: '/portal/profile', icon: User },
    { label: 'Family Unit', href: '/portal/family', icon: Users },
    { label: 'Member Directory', href: '/portal/directory', icon: BookOpen },
    { label: 'My Events', href: '/portal/events', icon: Calendar },
    { label: 'Giving History', href: '/portal/giving', icon: HeartHandshake },
    { label: 'Groups & Studies', href: '/portal/groups', icon: Layers },
    { label: 'Prayer Wall', href: '/portal/prayer', icon: Sparkles },
    { label: 'Messages', href: '/portal/messages', icon: MessageSquare },
    { label: 'Volunteer Serving', href: '/portal/volunteer', icon: HelpCircle },
  ];

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-subtle)',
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
          padding: '1.5rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--brand-primary)',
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
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>B1 Church</h2>
          <span style={{ fontSize: '0.6875rem', color: 'var(--brand-accent)', fontWeight: 700, textTransform: 'uppercase' }}>
            Member Portal
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav
        style={{
          padding: '1rem 0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          flex: 1,
          overflowY: 'auto',
        }}
      >
        {menuItems.map((item) => {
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
                padding: '0.625rem 0.875rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--brand-primary)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--brand-primary-light)' : 'transparent',
                transition: 'all var(--transition-fast)',
              }}
              className="hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <Icon size={18} color={isActive ? 'var(--brand-primary)' : 'currentColor'} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Nav */}
      <div
        style={{
          padding: '1rem 0.75rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
        }}
      >
        <Link
          href="/admin"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.625rem 0.875rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'var(--brand-accent)',
          }}
          className="hover:bg-[var(--bg-subtle)]"
        >
          <Shield size={16} />
          <span>Switch to Admin</span>
        </Link>
        <button
          onClick={async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
            window.location.href = '/login';
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.625rem 0.875rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'var(--error)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            width: '100%',
            textAlign: 'left',
          }}
          className="hover:bg-[var(--error-bg)]"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
