'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';
import { UserCheck, Plus, Calendar, ShieldCheck, Sparkles } from 'lucide-react';

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    memberId: '',
    roleTitle: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '08:30 AM',
    endTime: '12:00 PM',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadData = () => {
    fetch('/api/volunteers')
      .then((res) => res.json())
      .then((d) => {
        setVolunteers(d.data?.volunteers || []);
        setAssignments(d.data?.assignments || []);
        if (d.data?.volunteers?.length > 0 && !formData.memberId) {
          setFormData((prev) => ({ ...prev, memberId: d.data.volunteers[0].member?.id }));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.roleTitle) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Volunteer Scheduled', data.message);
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
            VOLUNTEER ENGAGEMENT
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Volunteer Roster & Scheduling</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Match member skills to ministry teams and assign call-time schedules.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
          Schedule Volunteer
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Upcoming Serving Schedules</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Volunteer</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Role Title</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Scheduled Date</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Time Window</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((asg) => (
                <tr key={asg.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', fontWeight: 700 }}>{asg.member?.firstName} {asg.member?.lastName}</td>
                  <td style={{ padding: '1rem' }}>{asg.roleTitle}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{formatDate(asg.scheduledDate)}</td>
                  <td style={{ padding: '1rem' }}>{asg.startTime} – {asg.endTime}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <Badge variant="success" size="sm">{asg.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Volunteer Skills & Profiles</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Volunteer</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Specialized Skills</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Preferred Ministries</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Background Check</th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((vol) => (
                <tr key={vol.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '1rem', fontWeight: 700 }}>{vol.member?.firstName} {vol.member?.lastName}</td>
                  <td style={{ padding: '1rem' }}>{vol.skills || 'General Helping'}</td>
                  <td style={{ padding: '1rem' }}>{vol.preferredMinistries || 'Any Ministry'}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <Badge variant={vol.backgroundCheckStatus === 'APPROVED' ? 'success' : 'neutral'} size="sm">
                      {vol.backgroundCheckStatus}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Volunteer Shift" maxWidth="md">
        <form onSubmit={handleSchedule}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Select Volunteer *
            </label>
            <Select
              value={formData.memberId}
              onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
              options={volunteers.map((v) => ({
                value: v.member?.id,
                label: `${v.member?.firstName} ${v.member?.lastName} (${v.skills || 'Volunteer'})`,
              }))}
            />
          </div>

          <Input
            label="Serving Role Title *"
            placeholder="e.g. Audio Engineer / Greeter"
            value={formData.roleTitle}
            onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Date *"
              type="date"
              value={formData.scheduledDate}
              onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
              required
            />
            <Input
              label="Start Time"
              placeholder="08:30 AM"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            />
            <Input
              label="End Time"
              placeholder="12:00 PM"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isSubmitting} className="w-full mt-4">
            Confirm Volunteer Schedule
          </Button>
        </form>
      </Modal>
    </div>
  );
}
