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
import { UserCheck, Plus, Calendar, Users, Eye, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function AdminAttendancePage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    serviceId: '',
    sessionDate: new Date().toISOString().split('T')[0],
    topic: '',
    notes: '',
    adultCount: 0,
    childCount: 0,
    visitorCount: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadData = () => {
    setLoading(true);
    fetch('/api/attendance')
      .then((res) => res.json())
      .then((d) => {
        setSessions(d.data?.sessions || []);
        setServices(d.data?.services || []);
        if (d.data?.services?.length > 0 && !formData.serviceId) {
          setFormData((prev) => ({ ...prev, serviceId: d.data.services[0].id }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.serviceId) return;

    setIsSubmitting(true);
    try {
      const totalCount = Number(formData.adultCount) + Number(formData.childCount) + Number(formData.visitorCount);
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, totalCount }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Session Created', 'Attendance session recorded.');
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
            ATTENDANCE MANAGEMENT
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Worship Attendance Sessions</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Track attendance across services, view member check-in rosters, and analyze weekly headcounts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link href="/checkin">
            <Button variant="accent" size="sm" leftIcon={<UserCheck size={16} />}>
              Open Self Check-in Kiosk
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
            Record Manual Session
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Service</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Sermon Topic</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Adults</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Children</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Visitors</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Total Count</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((sess) => (
                <tr key={sess.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{formatDate(sess.sessionDate)}</td>
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{sess.service?.name}</td>
                  <td style={{ padding: '1rem' }}>{sess.topic || '-'}</td>
                  <td style={{ padding: '1rem' }}>{sess.adultCount}</td>
                  <td style={{ padding: '1rem' }}>{sess.childCount}</td>
                  <td style={{ padding: '1rem' }}>{sess.visitorCount}</td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)', fontSize: '1rem' }}>
                    {sess.totalCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Session Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Attendance Session" maxWidth="md">
        <form onSubmit={handleCreateSession}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Service *
            </label>
            <Select
              value={formData.serviceId}
              onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
              options={services.map((s) => ({ value: s.id, label: `${s.name} (${s.time})` }))}
            />
          </div>

          <Input
            label="Session Date *"
            type="date"
            value={formData.sessionDate}
            onChange={(e) => setFormData({ ...formData, sessionDate: e.target.value })}
            required
          />

          <Input
            label="Sermon Topic"
            placeholder="e.g. Walking in Grace"
            value={formData.topic}
            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Adult Count"
              type="number"
              value={formData.adultCount}
              onChange={(e) => setFormData({ ...formData, adultCount: Number(e.target.value) })}
            />
            <Input
              label="Child Count"
              type="number"
              value={formData.childCount}
              onChange={(e) => setFormData({ ...formData, childCount: Number(e.target.value) })}
            />
            <Input
              label="Visitor Count"
              type="number"
              value={formData.visitorCount}
              onChange={(e) => setFormData({ ...formData, visitorCount: Number(e.target.value) })}
            />
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isSubmitting} className="w-full mt-4">
            Save Attendance Session
          </Button>
        </form>
      </Modal>
    </div>
  );
}
