'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md', className }) => {
  const [hasError, setHasError] = React.useState(false);

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  const sizeStyles: Record<string, { dimension: string; fontSize: string }> = {
    sm: { dimension: '32px', fontSize: '0.75rem' },
    md: { dimension: '40px', fontSize: '0.875rem' },
    lg: { dimension: '48px', fontSize: '1rem' },
    xl: { dimension: '64px', fontSize: '1.25rem' },
  };

  const style = sizeStyles[size];

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setHasError(true)}
        style={{
          width: style.dimension,
          height: style.dimension,
          borderRadius: 'var(--radius-full)',
          objectFit: 'cover',
          border: '2px solid var(--border-subtle)',
        }}
        className={cn('inline-block shrink-0', className)}
      />
    );
  }

  return (
    <div
      style={{
        width: style.dimension,
        height: style.dimension,
        fontSize: style.fontSize,
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--brand-primary)',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        letterSpacing: '0.05em',
        border: '2px solid var(--border-subtle)',
      }}
      className={cn('inline-flex items-center justify-center shrink-0 select-none', className)}
    >
      {getInitials(name)}
    </div>
  );
};
