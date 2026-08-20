'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';
import { Video, Plus, PlayCircle, BookOpen, Eye } from 'lucide-react';

export default function AdminSermonsPage() {
  const [sermons, setSermons] = useState<any[]>([]);
  const [series, setSeries] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    speaker: '',
    scripture: '',
    sermonDate: new Date().toISOString().split('T')[0],
    videoUrl: '',
    audioUrl: '',
    thumbnailUrl: '',
    summary: '',
    notes: '',
    seriesId: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadData = () => {
    fetch('/api/sermons')
      .then((res) => res.json())
      .then((d) => {
        setSermons(d.data?.sermons || []);
        setSeries(d.data?.series || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.speaker) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/sermons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Sermon Published', data.message);
        setModalOpen(false);
        loadData();
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            MEDIA & TEACHINGS
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Sermon Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Upload video/audio teachings, assign sermon series, scriptures, and sermon notes.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
          Upload Sermon
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Title</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Speaker</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Scripture</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Series</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Views</th>
              </tr>
            </thead>
            <tbody>
              {sermons.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{s.title}</td>
                  <td style={{ padding: '1rem' }}>{s.speaker}</td>
                  <td style={{ padding: '1rem', color: 'var(--brand-primary)', fontWeight: 600 }}>{s.scripture || '-'}</td>
                  <td style={{ padding: '1rem' }}>{s.series?.title || 'Standalone'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{formatDate(s.sermonDate)}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>{s.viewsCount || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Upload Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Upload Sermon Message" maxWidth="md">
        <form onSubmit={handleCreate}>
          <Input
            label="Sermon Title *"
            placeholder="e.g. Jesus: The Supreme Revelation of God"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Speaker *"
              placeholder="e.g. Pastor Johnathan Hayes"
              value={formData.speaker}
              onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
              required
            />
            <Input
              label="Scripture Reference"
              placeholder="e.g. Hebrews 1:1-4"
              value={formData.scripture}
              onChange={(e) => setFormData({ ...formData, scripture: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Date Preached *"
              type="date"
              value={formData.sermonDate}
              onChange={(e) => setFormData({ ...formData, sermonDate: e.target.value })}
              required
            />
            <Input
              label="Video URL (YouTube/Vimeo)"
              placeholder="https://youtube.com/..."
              value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Summary & Notes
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
                minHeight: '80px',
                outline: 'none',
              }}
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
            />
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isSubmitting} className="w-full mt-2">
            Publish Sermon
          </Button>
        </form>
      </Modal>
    </div>
  );
}
