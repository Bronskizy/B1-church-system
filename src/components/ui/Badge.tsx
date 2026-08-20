'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className,
  ...props
}) => {
  const variantStyles = {
    primary: {
      backgroundColor: 'var(--brand-primary-light)',
      color: 'var(--brand-primary)',
      border: '1px solid rgba(30, 58, 138, 0.2)',
    },
    accent: {
      backgroundColor: 'var(--brand-accent-light)',
      color: 'var(--brand-accent)',
      border: '1px solid rgba(217, 119, 6, 0.2)',
    },
    success: {
      backgroundColor: 'var(--success-bg)',
      color: 'var(--success)',
      border: '1px solid var(--success-border)',
    },
    warning: {
      backgroundColor: 'var(--warning-bg)',
      color: 'var(--warning)',
      border: '1px solid var(--warning-border)',
    },
    error: {
      backgroundColor: 'var(--error-bg)',
      color: 'var(--error)',
      border: '1px solid var(--error-border)',
    },
    neutral: {
      backgroundColor: 'var(--bg-subtle)',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-subtle)',
    },
  };

  const sizeStyles = {
    sm: { padding: '0.125rem 0.5rem', fontSize: '0.6875rem' },
    md: { padding: '0.25rem 0.75rem', fontSize: '0.75rem' },
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: 600,
        borderRadius: 'var(--radius-full)',
        lineHeight: 1.25,
        ...variantStyles[variant],
        ...sizeStyles[size],
      }}
      className={cn('inline-flex items-center gap-1 font-semibold', className)}
      {...props}
    >
      {children}
    </span>
  );
};
