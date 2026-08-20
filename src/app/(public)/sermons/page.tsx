'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatDate } from '@/lib/utils';
import { Search, PlayCircle, Video, Volume2, BookOpen, Share2, Eye } from 'lucide-react';

export default function SermonsPage() {
  const [sermons, setSermons] = useState<any[]>([]);
  const [seriesList, setSeriesList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedSeries, setSelectedSeries] = useState('ALL');
  const [activeSermon, setActiveSermon] = useState<any>(null);

  useEffect(() => {
    fetch('/api/sermons')
      .then((res) => res.json())
      .then((d) => {
        setSermons(d.data?.sermons || []);
        setSeriesList(d.data?.series || []);
      })
      .catch(() => {});
  }, []);

  const filteredSermons = sermons.filter((s) => {
    const matchSeries = selectedSeries === 'ALL' || s.seriesId === selectedSeries;
    const matchSearch =
      !search ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.speaker.toLowerCase().includes(search.toLowerCase()) ||
      (s.scripture && s.scripture.toLowerCase().includes(search.toLowerCase()));
    return matchSeries && matchSearch;
  });

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">SERMON ARCHIVES</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>Messages & Teachings</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem' }}>
            Watch, listen, and study the expository preaching of God’s Word.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="container-custom" style={{ marginTop: '2.5rem', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: '100%', maxWidth: '360px' }}>
            <Input
              placeholder="Search by sermon title, speaker, scripture..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search size={18} />}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Button
              variant={selectedSeries === 'ALL' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setSelectedSeries('ALL')}
            >
              All Series
            </Button>
            {seriesList.map((ser) => (
              <Button
                key={ser.id}
                variant={selectedSeries === ser.id ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setSelectedSeries(ser.id)}
              >
                {ser.title}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Sermons Grid */}
      <div className="container-custom">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {filteredSermons.map((sermon) => (
            <Card
              key={sermon.id}
              hoverable
              className="flex flex-col overflow-hidden p-0"
              onClick={() => setActiveSermon(sermon)}
            >
              <div style={{ position: 'relative', height: '210px', backgroundColor: '#000' }}>
                <img
                  src={sermon.thumbnailUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80'}
                  alt={sermon.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <PlayCircle size={52} color="#FFFFFF" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.6))' }} />
                </div>
              </div>

              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <Badge variant="neutral">{sermon.series?.title || 'Sermon'}</Badge>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{formatDate(sermon.sermonDate)}</span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>
                    {sermon.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    Speaker: <strong style={{ color: 'var(--text-primary)' }}>{sermon.speaker}</strong>
                  </p>
                  {sermon.scripture && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                      <BookOpen size={14} />
                      <span>{sermon.scripture}</span>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Eye size={14} />
                    <span>{sermon.viewsCount || 450} views</span>
                  </div>
                  <span style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>Watch / Listen →</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Sermon Player Modal */}
      {activeSermon && (
        <Modal
          isOpen={Boolean(activeSermon)}
          onClose={() => setActiveSermon(null)}
          title={activeSermon.title}
          maxWidth="xl"
        >
          <div>
            {/* Video Player Embed */}
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, backgroundColor: '#000', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.5rem' }}>
              <iframe
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title={activeSermon.title}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  Speaker: <strong style={{ color: 'var(--text-primary)' }}>{activeSermon.speaker}</strong> • {formatDate(activeSermon.sermonDate)}
                </span>
                {activeSermon.scripture && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--brand-primary)', fontWeight: 700, marginTop: '0.25rem' }}>
                    Passage: {activeSermon.scripture}
                  </p>
                )}
              </div>
            </div>

            {activeSermon.summary && (
              <div style={{ padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                <h5 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.25rem' }}>Summary</h5>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{activeSermon.summary}</p>
              </div>
            )}

            {activeSermon.notes && (
              <div>
                <h5 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>Teaching Outline & Notes</h5>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                  {activeSermon.notes}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
