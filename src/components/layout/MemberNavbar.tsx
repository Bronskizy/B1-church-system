'use client';

import React, { useState, useEffect } from 'react';
import { Menu, Sun, Moon, Bell, LogOut, Shield } from 'lucide-react';
import Link from 'next/link';
import { useTheme } from '../theme/ThemeProvider';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

export const MemberNavbar: React.FC<{ onMobileMenuToggle?: () => void }> = ({
  onMobileMenuToggle,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  return (
    <header
      style={{
        height: '4.25rem',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onMobileMenuToggle}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
          }}
          className="md:hidden"
        >
          <Menu size={22} />
        </button>
        <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          Member Dashboard
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={toggleTheme}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.5rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem', borderLeft: '1px solid var(--border-subtle)' }}>
          <Avatar
            name={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Member'}
            src={currentUser?.avatarUrl}
            size="sm"
          />
          <div style={{ display: 'none' }} className="sm:block text-left">
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', lineHeight: 1.2 }}>
              {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Church Member'}
            </span>
            <span style={{ fontSize: '0.6875rem', color: 'var(--brand-accent)', fontWeight: 600 }}>
              Member Portal
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
