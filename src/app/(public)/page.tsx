'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  Calendar,
  Video,
  Users,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Radio,
  PlayCircle,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { formatDate } from '@/lib/utils';

export default function HomePage() {
  const [sermons, setSermons] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [livestream, setLivestream] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/sermons')
      .then((res) => res.json())
      .then((d) => setSermons(d.data?.sermons?.slice(0, 3) || []))
      .catch(() => {});

    fetch('/api/events?upcoming=true')
      .then((res) => res.json())
      .then((d) => setEvents(d.data?.slice(0, 3) || []))
      .catch(() => {});

    fetch('/api/livestreams')
      .then((res) => res.json())
      .then((d) => setLivestream(d.data || null))
      .catch(() => {});

    fetch('/api/announcements')
      .then((res) => res.json())
      .then((d) => setAnnouncements(d.data?.slice(0, 2) || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* 1. Hero Section */}
      <section
        style={{
          position: 'relative',
          minHeight: '82vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '5rem 1.5rem',
          backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.85)), url(https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1600&auto=format&fit=crop&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#FFFFFF',
        }}
      >
        <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {livestream?.isLive && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'rgba(239, 68, 68, 0.9)',
                color: '#FFFFFF',
                padding: '0.375rem 1rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8125rem',
                fontWeight: 700,
                marginBottom: '1.5rem',
              }}
              className="animate-pulse-glow"
            >
              <Radio size={16} />
              <span>LIVE SERVICE BROADCAST IN PROGRESS</span>
            </div>
          )}

          <h1
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              color: '#FFFFFF',
              marginBottom: '1.25rem',
            }}
          >
            Welcome Home to <span style={{ color: 'var(--brand-accent)' }}>B1APP CHURCH</span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(1.125rem, 2vw, 1.375rem)',
              color: '#E2E8F0',
              lineHeight: 1.6,
              maxWidth: '680px',
              marginBottom: '2.5rem',
            }}
          >
            A vibrant Christ-centered family where everyone is welcomed, faith is ignited, and hope is restored through God’s unconditional love.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            <Link href="/about">
              <Button variant="accent" size="lg" rightIcon={<ArrowRight size={18} />}>
                Plan Your Visit
              </Button>
            </Link>
            <Link href="/livestream">
              <Button variant="outline" size="lg" style={{ color: '#FFFFFF', borderColor: '#FFFFFF' }} leftIcon={<PlayCircle size={18} />}>
                Watch Live Service
              </Button>
            </Link>
            <Link href="/give">
              <Button variant="secondary" size="lg" leftIcon={<Heart size={18} />}>
                Give Online
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Service Times Banner */}
      <section style={{ backgroundColor: 'var(--brand-primary)', color: '#FFFFFF', padding: '2rem 1.5rem' }}>
        <div className="container-custom" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 'var(--radius-md)' }}>
              <Clock size={28} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>Join Us This Weekend</h3>
              <p style={{ color: '#BFDBFE', fontSize: '0.875rem' }}>Sundays at 8:30 AM & 10:00 AM | Wednesdays at 7:00 PM</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <MapPin size={20} color="var(--brand-accent)" />
            <span style={{ fontSize: '0.9375rem', fontWeight: 600 }}>1240 Faith Boulevard, Springfield, IL</span>
          </div>
        </div>
      </section>

      {/* 3. Announcements Ticker if available */}
      {announcements.length > 0 && (
        <section style={{ backgroundColor: 'var(--bg-subtle)', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container-custom" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Badge variant="accent">ANNOUNCEMENT</Badge>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {announcements[0].title}:
            </span>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {announcements[0].content}
            </span>
          </div>
        </section>
      )}

      {/* 4. Latest Sermons */}
      <section style={{ padding: '5rem 1.5rem' }}>
        <div className="container-custom">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <Badge variant="primary" size="sm" className="mb-2">SERMON TEACHINGS</Badge>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>Latest Messages</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Equipping your daily walk with gospel truth and spiritual wisdom.</p>
            </div>
            <Link href="/sermons">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight size={16} />}>
                View All Sermons
              </Button>
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            {sermons.map((s) => (
              <Card key={s.id} hoverable className="flex flex-col overflow-hidden p-0">
                <div style={{ position: 'relative', height: '200px', width: '100%', backgroundColor: '#000' }}>
                  <img
                    src={s.thumbnailUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80'}
                    alt={s.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
                  />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PlayCircle size={48} color="#FFFFFF" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.6))' }} />
                  </div>
                </div>
                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    {s.series && <Badge variant="neutral" size="sm">{s.series.title}</Badge>}
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.5rem' }}>
                      {s.title}
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {s.speaker} {s.scripture ? `• ${s.scripture}` : ''}
                    </p>
                  </div>
                  <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    <span>{formatDate(s.sermonDate)}</span>
                    <Link href={`/sermons`}>
                      <span style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>Watch Message →</span>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Upcoming Events */}
      <section style={{ backgroundColor: 'var(--bg-subtle)', padding: '5rem 1.5rem' }}>
        <div className="container-custom">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <Badge variant="accent" size="sm" className="mb-2">CHURCH CALENDAR</Badge>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>Upcoming Events</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Connect, worship, and grow together in fellowship.</p>
            </div>
            <Link href="/events">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight size={16} />}>
                See Full Calendar
              </Button>
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            {events.map((ev) => (
              <Card key={ev.id} hoverable className="flex flex-col justify-between">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <Badge variant="primary">{ev.category}</Badge>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      {formatDate(ev.startDate)}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {ev.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {ev.description.substring(0, 120)}...
                  </p>
                </div>
                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    <MapPin size={15} />
                    <span>{ev.location}</span>
                  </div>
                  <Link href="/events">
                    <Button variant="primary" size="sm">Register</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Giving Callout */}
      <section
        style={{
          padding: '5rem 1.5rem',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(217, 119, 6, 0.2)', borderRadius: 'var(--radius-full)', display: 'inline-flex', marginBottom: '1.5rem' }}>
            <Heart size={32} color="var(--brand-accent)" />
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '1rem' }}>
            Partner With God’s Work
          </h2>
          <p style={{ fontSize: '1.125rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '2rem' }}>
            "Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver." — 2 Corinthians 9:7
          </p>
          <Link href="/give">
            <Button variant="accent" size="lg" leftIcon={<Heart size={18} />}>
              Give Online via Card, PayPal, or Mobile Money
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
