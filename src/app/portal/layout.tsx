'use client';

import React, { useState } from 'react';
import { MemberSidebar } from '@/components/layout/MemberSidebar';
import { MemberNavbar } from '@/components/layout/MemberNavbar';

export default function MemberPortalLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <MemberSidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <MemberNavbar onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />
        <main style={{ flex: 1, padding: '1.75rem' }} className="container-custom">
          {children}
        </main>
      </div>
    </div>
  );
}
