'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { Sparkles, Heart, Plus } from 'lucide-react';
import Link from 'next/link';

export default function MemberPrayerPage() {
  const [myPrayers, setMyPrayers] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/prayer?my=true')
      .then((res) => res.json())
      .then((d) => setMyPrayers(d.data || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Prayer Requests</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Track the status of your prayer requests and see how many church family members are interceding for you.
          </p>
        </div>

        <Link href="/prayer">
          <Button variant="accent" size="sm" leftIcon={<Plus size={16} />}>
            New Prayer Request
          </Button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {myPrayers.map((p) => (
          <Card key={p.id} className="flex flex-col justify-between p-5">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <Badge variant={p.category === 'HEALING' ? 'error' : 'primary'}>{p.category}</Badge>
                <Badge variant={p.status === 'ANSWERED' ? 'success' : 'warning'}>{p.status}</Badge>
              </div>

              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.375rem' }}>{p.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                {p.description}
              </p>

              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Submitted: {formatDate(p.createdAt)}
              </span>
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                {p.prayerCount || 1} people praying
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
