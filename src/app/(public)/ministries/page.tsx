'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Clock, MapPin, Mail, Sparkles, Heart } from 'lucide-react';

export default function MinistriesPage() {
  const [ministries, setMinistries] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/ministries')
      .then((res) => res.json())
      .then((d) => setMinistries(d.data || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">SERVE & CONNECT</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>Church Ministries</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem' }}>
            Discover where God is calling you to use your gifts and serve our congregation.
          </p>
        </div>
      </section>

      <div className="container-custom" style={{ marginTop: '3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
          {ministries.map((min) => (
            <Card key={min.id} hoverable className="flex flex-col justify-between p-6">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', backgroundColor: 'var(--brand-primary-light)', color: 'var(--brand-primary)', borderRadius: 'var(--radius-md)' }}>
                    <Sparkles size={20} />
                  </div>
                  <Badge variant="primary">{min.members?.length || 1} Volunteers</Badge>
                </div>

                <h3 style={{ fontSize: '1.375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  {min.name}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  {min.description}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {min.schedule && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={15} color="var(--brand-primary)" />
                      <span>{min.schedule}</span>
                    </div>
                  )}
                  {min.meetingLocation && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <MapPin size={15} color="var(--brand-primary)" />
                      <span>{min.meetingLocation}</span>
                    </div>
                  )}
                  {min.contactEmail && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Mail size={15} color="var(--brand-primary)" />
                      <span>{min.contactEmail}</span>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                <a href={`mailto:${min.contactEmail || 'contact@gracecommunity.org'}?subject=Inquiring about ${min.name}`}>
                  <Button variant="primary" size="md" className="w-full" leftIcon={<Heart size={16} />}>
                    Connect with Ministry
                  </Button>
                </a>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
