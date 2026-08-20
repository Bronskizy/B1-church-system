'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { Church, LogIn, Lock, Mail, Shield, User } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Required', 'Please enter your email and password');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Welcome back!', `Logged in as ${data.data.user.firstName}`);
        const roles: string[] = data.data.user.roles || [];
        if (roles.includes('SUPER_ADMIN') || roles.includes('CHURCH_ADMIN') || roles.includes('PASTOR') || roles.includes('FINANCE_ADMIN')) {
          router.push('/admin');
        } else {
          router.push('/portal');
        }
      } else {
        toast.error('Authentication Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Login Error', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div
      style={{
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: '#FFFFFF',
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-lg)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <Church size={26} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>Sign In to B1APP CHURCH</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Access the Member Portal and Church Management Console
          </p>
        </div>

        <Card className="shadow-lg">
          <form onSubmit={handleLogin}>
            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. admin@gracecommunity.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail size={16} />}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock size={16} />}
              required
            />

            <Button
              variant="primary"
              size="lg"
              type="submit"
              isLoading={isLoading}
              className="w-full mt-2"
              leftIcon={<LogIn size={18} />}
            >
              Sign In
            </Button>
          </form>

          {/* Quick Demo Accounts */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '0.625rem' }}>
              Quick Demo Logins (Click to autofill)
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('admin@gracecommunity.org')}
                style={{
                  padding: '0.5rem',
                  fontSize: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                className="hover:border-[var(--brand-primary)]"
              >
                👑 Super Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('pastor.john@gracecommunity.org')}
                style={{
                  padding: '0.5rem',
                  fontSize: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                className="hover:border-[var(--brand-primary)]"
              >
                📖 Senior Pastor
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('finance@gracecommunity.org')}
                style={{
                  padding: '0.5rem',
                  fontSize: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                className="hover:border-[var(--brand-primary)]"
              >
                💳 Finance Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('james.miller@gracecommunity.org')}
                style={{
                  padding: '0.5rem',
                  fontSize: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                className="hover:border-[var(--brand-primary)]"
              >
                👤 Church Member
              </button>
            </div>
          </div>
        </Card>

        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>
          Don't have a member account?{' '}
          <Link href="/register" style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
