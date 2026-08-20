'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { Radio, Save, Play, Square, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function AdminLivestreamPage() {
  const [stream, setStream] = useState<any>({
    title: '',
    platform: 'YOUTUBE',
    streamUrl: '',
    isLive: false,
    sermonNotes: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/livestreams')
      .then((res) => res.json())
      .then((d) => {
        if (d.data) setStream(d.data);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/livestreams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stream),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Broadcast Updated', data.message);
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleLiveState = async () => {
    const updated = { ...stream, isLive: !stream.isLive };
    setStream(updated);
    try {
      const res = await fetch('/api/livestreams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          updated.isLive ? 'Service is Now LIVE!' : 'Broadcast Ended',
          updated.isLive ? 'Public stream indicator set to active.' : 'Public stream set to offline.'
        );
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            MEDIA & BROADCASTING
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Livestream Broadcast Console</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Control live streaming status, video source URLs, and sermon notes pushed to viewers.
          </p>
        </div>

        <Link href="/livestream" target="_blank">
          <Button variant="outline" size="sm" rightIcon={<ExternalLink size={14} />}>
            View Live Stream Page
          </Button>
        </Link>
      </div>

      {/* Live Switch Box */}
      <Card className="flex items-center justify-between p-6">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              padding: '0.875rem',
              backgroundColor: stream.isLive ? 'rgba(239, 68, 68, 0.15)' : 'var(--bg-subtle)',
              color: stream.isLive ? 'var(--error)' : 'var(--text-muted)',
              borderRadius: 'var(--radius-full)',
            }}
          >
            <Radio size={28} className={stream.isLive ? 'animate-pulse' : ''} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              Broadcast Status: {stream.isLive ? 'ON AIR (LIVE)' : 'OFFLINE'}
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              {stream.isLive ? 'Currently live stream banner is visible on website homepage.' : 'Stream is offline.'}
            </p>
          </div>
        </div>

        <Button
          variant={stream.isLive ? 'danger' : 'accent'}
          size="lg"
          onClick={toggleLiveState}
          leftIcon={stream.isLive ? <Square size={18} /> : <Play size={18} />}
        >
          {stream.isLive ? 'End Live Broadcast' : 'Go Live Now'}
        </Button>
      </Card>

      {/* Stream Configuration Form */}
      <Card>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <Input
            label="Broadcast Title *"
            placeholder="e.g. Grace Sunday Morning Celebration Service"
            value={stream.title || ''}
            onChange={(e) => setStream({ ...stream, title: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
            <Select
              label="Streaming Platform"
              value={stream.platform || 'YOUTUBE'}
              onChange={(e) => setStream({ ...stream, platform: e.target.value })}
              options={[
                { value: 'YOUTUBE', label: 'YouTube Live' },
                { value: 'FACEBOOK', label: 'Facebook Live' },
                { value: 'VIMEO', label: 'Vimeo OTT' },
                { value: 'CUSTOM_HLS', label: 'Custom HLS / RTMP' },
              ]}
            />
            <Input
              label="Stream Embed URL *"
              placeholder="https://www.youtube.com/embed/..."
              value={stream.streamUrl || ''}
              onChange={(e) => setStream({ ...stream, streamUrl: e.target.value })}
              required
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Interactive Sermon Notes & Scripture
            </label>
            <textarea
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                minHeight: '120px',
                outline: 'none',
              }}
              placeholder="Notes and scripture that appear beside the live stream player..."
              value={stream.sermonNotes || ''}
              onChange={(e) => setStream({ ...stream, sermonNotes: e.target.value })}
            />
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isSaving} leftIcon={<Save size={18} />}>
            Save Livestream Settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
