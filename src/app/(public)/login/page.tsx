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
