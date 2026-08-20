'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { Calendar, MapPin, Ticket, QrCode, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function MemberEventsPage() {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((d) => setEvents(d.data || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Church Events & Tickets</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            View your registrations and explore upcoming gatherings across our campuses.
          </p>
        </div>

        <Link href="/events">
          <Button variant="primary" size="sm">
            Browse All Public Events
          </Button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {events.map((event) => (
          <Card key={event.id} className="flex flex-col justify-between p-5">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <Badge variant="primary">{event.category}</Badge>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{formatDate(event.startDate)}</span>
              </div>

              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.375rem' }}>{event.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
                {event.description.substring(0, 100)}...
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <MapPin size={15} color="var(--brand-primary)" />
                <span>{event.location}</span>
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: event.price > 0 ? 'var(--brand-accent)' : 'var(--success)' }}>
                {event.price > 0 ? `$${event.price}` : 'Free'}
              </span>
              <Link href="/events">
                <Button variant="outline" size="sm">Register Pass</Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
