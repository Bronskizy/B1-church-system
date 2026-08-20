'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Church,
  Menu,
  X,
  HeartHandshake,
  LogIn,
  Moon,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../ui/Button';

export const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Sermons', href: '/sermons' },
    { label: 'Events', href: '/events' },
    { label: 'Ministries', href: '/ministries' },
    { label: 'Groups', href: '/groups' },
    { label: 'Live', href: '/livestream' },
    { label: 'Prayer', href: '/prayer' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
      className="dark:bg-[rgba(17,24,39,0.85)]"
    >
      <div
        className="container-custom"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '4.5rem',
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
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
            <Church size={24} />
          </div>

          <div>
            <span
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
                display: 'block',
              }}
            >
              B1APP
            </span>

            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                color: 'var(--brand-accent)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                display: 'block',
                marginTop: '-2px',
              }}
            >
              CHURCH
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          style={{
            display: 'none',
            alignItems: 'center',
            gap: '1.5rem',
          }}
          className="md:flex"
        >
          {navLinks.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  fontSize: '0.9375rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive
                    ? 'var(--brand-primary)'
                    : 'var(--text-secondary)',
                  transition: 'color var(--transition-fast)',
                }}
                className="hover:text-[var(--brand-primary)]"
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title="Toggle theme"
            aria-label="Toggle theme"
            style={{
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.5rem',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            className="hover:bg-[var(--bg-subtle)]"
          >
            {theme === 'dark' ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </button>

          {/* Give Online */}
          <Link
            href="/give"
            style={{ display: 'none' }}
            className="sm:inline-flex"
          >
            <Button
              variant="accent"
              size="sm"
              leftIcon={<HeartHandshake size={16} />}
            >
              Give Online
            </Button>
          </Link>

          {/* Sign In */}
          <Link
            href="/login"
            style={{ display: 'none' }}
            className="sm:inline-flex"
          >
            <Button
              variant="outline"
              size="sm"
              leftIcon={<LogIn size={16} />}
            >
              Sign In
            </Button>
          </Link>

          {/* Check-In Kiosk */}
          <Link
            href="/checkin"
            style={{ display: 'none' }}
            className="lg:inline-flex"
          >
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<UserCheck size={16} />}
            >
              Check-In Kiosk
            </Button>
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            title="Open menu"
            aria-label="Toggle mobile menu"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
            }}
            className="md:hidden"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
          className="md:hidden animate-fade-in"
        >
          {/* Mobile Navigation */}
          {navLinks.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: isActive
                    ? 'var(--brand-primary)'
                    : 'var(--text-primary)',
                  padding: '0.5rem 0',
                }}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Mobile Action Buttons */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              marginTop: '0.5rem',
            }}
          >
            {/* Give Online */}
            <Link
              href="/give"
              onClick={() => setMobileOpen(false)}
            >
              <Button
                variant="accent"
                size="md"
                className="w-full"
                leftIcon={<HeartHandshake size={18} />}
              >
                Give Online
              </Button>
            </Link>

            {/* Check-In Kiosk */}
            <Link
              href="/checkin"
              onClick={() => setMobileOpen(false)}
            >
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                leftIcon={<UserCheck size={18} />}
              >
                Check-In Kiosk
              </Button>
            </Link>

            {/* Sign In */}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
            >
              <Button
                variant="outline"
                size="md"
                className="w-full"
                leftIcon={<LogIn size={18} />}
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
