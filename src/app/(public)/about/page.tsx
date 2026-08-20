'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { ShieldCheck, Heart, Sparkles, Church, Users, BookOpen } from 'lucide-react';

export default function AboutPage() {
  const leaders = [
    {
      name: 'Pastor Johnathan Hayes',
      role: 'Senior Pastor',
      bio: 'Pastor John has served in ministry for over 22 years with a heart for expository biblical preaching and pastoral discipleship.',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Sarah Jenkins',
      role: 'Church Operations & Administration',
      bio: 'Sarah oversees church administration, member engagement, and community outreach operations.',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Mark Robertson',
      role: 'Finance & Stewardship Director',
      bio: 'Mark leads our stewardship ministry ensuring financial transparency, missions funding, and church expansion.',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Rachel Green',
      role: 'Media Arts & Livestream Director',
      bio: 'Rachel leads the audio-visual production, livestream broadcast, and digital communications.',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section
        style={{
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '4.5rem 1.5rem',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">OUR STORY & VISION</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
            About B1APP
          </h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem', lineHeight: 1.6 }}>
            Founded on the solid foundation of Jesus Christ, we are committed to biblical truth, passionate worship, and heartfelt community.
          </p>
        </div>
      </section>

      {/* Core Values */}
      <section style={{ padding: '4.5rem 1.5rem' }} className="container-custom">
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3rem auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Our Core Pillars</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>What guides everything we do as a church body.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <Card className="flex flex-col items-center text-center">
            <div style={{ padding: '1rem', backgroundColor: 'var(--brand-primary-light)', borderRadius: 'var(--radius-full)', color: 'var(--brand-primary)', marginBottom: '1.25rem' }}>
              <BookOpen size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Biblical Authority</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              We hold the Holy Scriptures to be the inspired, infallible Word of God and the ultimate authority for life and doctrine.
            </p>
          </Card>

          <Card className="flex flex-col items-center text-center">
            <div style={{ padding: '1rem', backgroundColor: 'var(--brand-accent-light)', borderRadius: 'var(--radius-full)', color: 'var(--brand-accent)', marginBottom: '1.25rem' }}>
              <Heart size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Christlike Grace</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              We embody the unconditional love and mercy of Jesus Christ to all people, regardless of background.
            </p>
          </Card>

          <Card className="flex flex-col items-center text-center">
            <div style={{ padding: '1rem', backgroundColor: 'var(--brand-primary-light)', borderRadius: 'var(--radius-full)', color: 'var(--brand-primary)', marginBottom: '1.25rem' }}>
              <Users size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Authentic Community</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              We grow best together through small groups, mutual accountability, fellowship, and bearing one another's burdens.
            </p>
          </Card>
        </div>
      </section>

      {/* Pastoral & Leadership Team */}
      <section style={{ backgroundColor: 'var(--bg-subtle)', padding: '4.5rem 1.5rem' }}>
        <div className="container-custom">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3rem auto' }}>
            <Badge variant="primary" className="mb-2">LEADERSHIP</Badge>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Our Pastoral & Ministry Leaders</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Dedicated men and women serving our church body with passion and humility.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
            {leaders.map((leader) => (
              <Card key={leader.name} className="flex flex-col items-center text-center overflow-hidden p-0">
                <img
                  src={leader.photo}
                  alt={leader.name}
                  style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                />
                <div style={{ padding: '1.5rem' }}>
                  <h4 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)' }}>{leader.name}</h4>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 600, display: 'block', marginBottom: '0.75rem' }}>
                    {leader.role}
                  </span>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {leader.bio}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
