'use client';

import React from 'react';
import Link from 'next/link';
import { Church, Mail, Phone, MapPin, Heart, ArrowRight } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: '#0A0F1D',
        color: '#94A3B8',
        borderTop: '1px solid #1E293B',
        paddingTop: '4.5rem',
        paddingBottom: '2.5rem',
      }}
    >
      <div className="container-custom">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '3rem',
            marginBottom: '3.5rem',
          }}
        >
          {/* Brand Col */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  backgroundColor: 'var(--brand-primary)',
                  color: '#FFFFFF',
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Church size={22} />
              </div>
              <div>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em', display: 'block' }}>
                  B1APP
                </span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--brand-accent)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginTop: '-2px' }}>
                  CHURCH
                </span>
              </div>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: '#94A3B8', marginBottom: '1.5rem' }}>
              A Christ-centered congregation dedicated to making disciples, transforming lives, and serving our community with unconditional grace and love.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={16} color="var(--brand-accent)" />
                <span>1240 Faith Blvd, Springfield, IL 62704</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={16} color="var(--brand-accent)" />
                <span>+1 (555) 234-5678</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} color="var(--brand-accent)" />
                <span>contact@gracecommunity.org</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem' }}>
              Quick Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem' }}>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">Our Story & Beliefs</Link>
              </li>
              <li>
                <Link href="/sermons" className="hover:text-white transition-colors">Sermon Archives</Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition-colors">Upcoming Events</Link>
              </li>
              <li>
                <Link href="/ministries" className="hover:text-white transition-colors">Church Ministries</Link>
              </li>
              <li>
                <Link href="/groups" className="hover:text-white transition-colors">Small Group Fellowships</Link>
              </li>
              <li>
                <Link href="/prayer" className="hover:text-white transition-colors">Prayer Requests</Link>
              </li>
            </ul>
          </div>

          {/* Service Times */}
          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem' }}>
              Service Times
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
              <div style={{ padding: '0.75rem', backgroundColor: '#111827', borderRadius: 'var(--radius-md)', border: '1px solid #1F2937' }}>
                <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '0.25rem' }}>Sunday Morning Worship</strong>
                <p style={{ fontSize: '0.8125rem' }}>8:30 AM & 10:00 AM (Main Sanctuary & Streamed Live)</p>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: '#111827', borderRadius: 'var(--radius-md)', border: '1px solid #1F2937' }}>
                <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '0.25rem' }}>Wednesday Midweek Encounter</strong>
                <p style={{ fontSize: '0.8125rem' }}>7:00 PM (Youth Center & Small Groups)</p>
              </div>
            </div>
          </div>

          {/* Giving CTA */}
          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem' }}>
              Online Giving
            </h4>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              Your generosity fuels our mission, local outreaches, and global evangelism.
            </p>
            <Link
              href="/give"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--brand-accent)',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '0.875rem',
                padding: '0.625rem 1.25rem',
                borderRadius: 'var(--radius-md)',
              }}
              className="hover:opacity-90 transition-opacity"
            >
              <Heart size={16} />
              Give Tithes & Offerings
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid #1E293B',
            paddingTop: '2rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.8125rem',
          }}
        >
          <p>© {new Date().getFullYear()} B1APP. Powered by B1 Church Management Platform.</p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link href="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link>
            <Link href="/portal" className="hover:text-white transition-colors">Member Portal</Link>
            <Link href="/checkin" className="hover:text-white transition-colors">Check-in Kiosk</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
