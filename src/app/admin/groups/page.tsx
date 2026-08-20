'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { Layers, Plus, Clock, MapPin, Users } from 'lucide-react';

export default function AdminGroupsPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'SMALL_GROUP',
    description: '',
    meetingSchedule: '',
    location: '',
    maxMembers: 20,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadGroups = () => {
    fetch('/api/groups')
      .then((res) => res.json())
      .then((d) => setGroups(d.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Group Created', data.message);
        setModalOpen(false);
        loadGroups();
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
            COMMUNITY & FELLOWSHIPS
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Small Groups & Bible Studies</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage discipleship cohorts, meeting schedules, and leader assignments.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
          Create Small Group
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Group Name</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Leader</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Schedule</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Location</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Members</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{g.name}</td>
                  <td style={{ padding: '1rem' }}><Badge variant="primary" size="sm">{g.category}</Badge></td>
                  <td style={{ padding: '1rem' }}>{g.leader ? `${g.leader.firstName} ${g.leader.lastName}` : 'Unassigned'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{g.meetingSchedule || '-'}</td>
                  <td style={{ padding: '1rem' }}>{g.location || 'Church Campus'}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>{g.members?.length || 1} / {g.maxMembers || '∞'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Small Group" maxWidth="md">
        <form onSubmit={handleCreate}>
          <Input
            label="Group Name *"
            placeholder="e.g. Young Adults Fellowship"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={[
                { value: 'BIBLE_STUDY', label: 'Bible Study' },
                { value: 'YOUTH', label: 'Youth & Young Adults' },
                { value: 'MEN', label: "Men's Ministry" },
                { value: 'WOMEN', label: "Women's Ministry" },
                { value: 'PRAYER', label: 'Prayer Group' },
                { value: 'SMALL_GROUP', label: 'General Small Group' },
              ]}
            />
            <Input
              label="Max Capacity"
              type="number"
              value={formData.maxCapacity}
              onChange={(e) => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Meeting Schedule"
              placeholder="e.g. Tuesdays at 7:00 PM"
              value={formData.meetingSchedule}
              onChange={(e) => setFormData({ ...formData, meetingSchedule: e.target.value })}
            />
            <Input
              label="Meeting Location"
              placeholder="e.g. North Campus Lounge"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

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
            Create Small Group
          </Button>
        </form>
      </Modal>
    </div>
  );
}
