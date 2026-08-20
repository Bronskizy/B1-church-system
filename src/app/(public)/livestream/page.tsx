'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Radio, Users, HeartHandshake, BookOpen, Clock, Calendar, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function LivestreamPage() {
  const [stream, setStream] = useState<any>(null);

  useEffect(() => {
    fetch('/api/livestreams')
      .then((res) => res.json())
      .then((d) => setStream(d.data || null))
      .catch(() => {});
  }, []);

  return (
    <div style={{ paddingBottom: '5rem', backgroundColor: 'var(--bg-primary)' }}>
      {/* Header Bar */}
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '2rem 1.5rem', borderBottom: '1px solid #1E293B' }}>
        <div className="container-custom" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  backgroundColor: stream?.isLive ? 'rgba(239, 68, 68, 0.2)' : 'rgba(100, 116, 139, 0.2)',
                  color: stream?.isLive ? '#EF4444' : '#94A3B8',
                  padding: '0.25rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                <Radio size={14} className={stream?.isLive ? 'animate-pulse' : ''} />
                <span>{stream?.isLive ? 'LIVE BROADCAST' : 'OFFLINE / REPLAY'}</span>
              </div>
              <span style={{ fontSize: '0.8125rem', color: '#94A3B8' }}>B1APP</span>
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF' }}>
              {stream?.title || 'Sunday Morning Worship Gathering'}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/give">
              <Button variant="accent" size="sm" leftIcon={<HeartHandshake size={16} />}>
                Give During Service
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Stream Area */}
      <div className="container-custom" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="lg:grid-cols-3">
          {/* Video Player Column */}
          <div className="lg:col-span-2">
            <div
              style={{
                position: 'relative',
                paddingBottom: '56.25%',
                height: 0,
                backgroundColor: '#000',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-xl)',
              }}
            >
              <iframe
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title="Grace Live Stream"
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Stream Meta */}
            <Card className="mt-4">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Grace Worship & Expository Word</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Broadcasted live from the Main Sanctuary in Springfield, IL.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <Users size={16} color="var(--brand-primary)" />
                    <span>{stream?.viewerCount || 342} Watching</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Interactive Sermon Notes Sidebar */}
          <div>
            <Card className="h-full flex flex-col justify-between">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <BookOpen size={18} color="var(--brand-primary)" />
                  <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Interactive Digital Notes</h4>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.875rem',
                    lineHeight: 1.6,
                    color: 'var(--text-secondary)',
                    marginBottom: '1.25rem',
                  }}
                >
                  <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>
                    Today's Scripture: Hebrews 1:1-4
                  </strong>
                  {stream?.sermonNotes ||
                    `1. God spoke in the past through the prophets at many times and in various ways.\n2. In these last days, He has spoken to us by His Son.\n3. Jesus is the radiance of God's glory and the exact representation of His being.`}
                </div>

                <div style={{ padding: '1rem', backgroundColor: 'var(--brand-primary-light)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(30, 58, 138, 0.15)' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', display: 'block' }}>
                    Need Prayer?
                  </span>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem', marginBottom: '0.75rem' }}>
                    Our prayer ministry team is available to pray with you right now.
                  </p>
                  <Link href="/prayer">
                    <Button variant="primary" size="sm" className="w-full">
                      Submit Prayer Request
                    </Button>
                  </Link>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                Next broadcast: Sunday at 8:30 AM & 10:00 AM CST
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
