'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Layers, Clock, MapPin, Users } from 'lucide-react';
import Link from 'next/link';

export default function MemberGroupsPage() {
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/groups')
      .then((res) => res.json())
      .then((d) => setGroups(d.data || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Groups & Small Fellowships</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Connect with your small group leaders, view meeting times, and find new Bible study circles.
          </p>
        </div>

        <Link href="/groups">
          <Button variant="primary" size="sm">
            Explore All Small Groups
          </Button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {groups.map((g) => (
          <Card key={g.id} className="flex flex-col justify-between p-5">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <Badge variant="primary">{g.category}</Badge>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{g.members?.length || 1} Members</span>
              </div>

              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>{g.name}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
                {g.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={15} color="var(--brand-primary)" />
                  <span>{g.meetingSchedule}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={15} color="var(--brand-primary)" />
                  <span>{g.location}</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
              <Link href="/groups">
                <Button variant="secondary" size="sm" className="w-full">
                  Group Info
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
