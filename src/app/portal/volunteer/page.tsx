'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { HelpCircle, Sparkles, CheckCircle2, Calendar, UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function MemberVolunteerPage() {
  const [ministries, setMinistries] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/ministries')
      .then((res) => res.json())
      .then((d) => setMinistries(d.data || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Volunteer Serving Opportunities</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          Discover teams in need of volunteers, update your serving schedule, and sign up for ministry call-times.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {ministries.map((min) => (
          <Card key={min.id} className="flex flex-col justify-between p-5">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--brand-accent-light)', color: 'var(--brand-accent)', borderRadius: 'var(--radius-md)' }}>
                  <UserCheck size={18} />
                </div>
                <Badge variant="accent">OPPORTUNITY OPEN</Badge>
              </div>

              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.375rem' }}>{min.name}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                {min.description}
              </p>

              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'block' }}>
                Schedule: {min.schedule || 'Weekend worship services'}
              </span>
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
              <a href={`mailto:${min.contactEmail || 'volunteer@gracecommunity.org'}?subject=Volunteering for ${min.name}`}>
                <Button variant="primary" size="sm" className="w-full">
                  Sign Up to Serve
                </Button>
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
