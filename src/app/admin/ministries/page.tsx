'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { BookOpen, Plus, Clock, MapPin, Mail, Users } from 'lucide-react';

export default function AdminMinistriesPage() {
  const [ministries, setMinistries] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    schedule: '',
    meetingLocation: '',
    contactEmail: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadMinistries = () => {
    fetch('/api/ministries')
      .then((res) => res.json())
      .then((d) => setMinistries(d.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadMinistries();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/ministries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Ministry Created', data.message);
        setModalOpen(false);
        loadMinistries();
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
            MINISTRY DEPARTMENTS
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Church Ministries & Teams</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage worship, media, hospitality, children, and outreach ministry rosters.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
          Create Ministry Team
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Ministry Name</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Leader</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Rehearsal / Schedule</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Location</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Team Size</th>
              </tr>
            </thead>
            <tbody>
              {ministries.map((min) => (
                <tr key={min.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{min.name}</td>
                  <td style={{ padding: '1rem' }}>{min.leader ? `${min.leader.firstName} ${min.leader.lastName}` : 'Unassigned'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{min.schedule || '-'}</td>
                  <td style={{ padding: '1rem' }}>{min.meetingLocation || 'Main Campus'}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>{min.members?.length || 1} Volunteers</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Ministry Team" maxWidth="md">
        <form onSubmit={handleCreate}>
          <Input
            label="Ministry Name *"
            placeholder="e.g. Worship & Audio-Visual Media"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Schedule / Rehearsal"
              placeholder="e.g. Thursdays at 6:30 PM"
              value={formData.schedule}
              onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
            />
            <Input
              label="Meeting Location"
              placeholder="e.g. Sanctuary Stage"
              value={formData.meetingLocation}
              onChange={(e) => setFormData({ ...formData, meetingLocation: e.target.value })}
            />
          </div>

          <Input
            label="Contact Email"
            type="email"
            placeholder="e.g. worship@gracecommunity.org"
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
          />

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Description</label>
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
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isSubmitting} className="w-full mt-2">
            Create Ministry
          </Button>
        </form>
      </Modal>
    </div>
  );
}
