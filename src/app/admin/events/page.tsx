'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatCurrency } from '@/lib/utils';
import { Calendar, Plus, Users, MapPin, Ticket } from 'lucide-react';

export default function AdminEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'WORSHIP',
    location: '',
    startDate: '',
    endDate: '',
    registrationRequired: true,
    maxCapacity: 100,
    price: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadEvents = () => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((d) => setEvents(d.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.startDate || !formData.endDate || !formData.location) {
      toast.error('Required', 'Please fill in title, dates, and location.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Event Created', data.message);
        setModalOpen(false);
        loadEvents();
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
            EVENT & TICKET MANAGEMENT
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Church Events & Calendar</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Publish church conferences, youth events, retreats, and manage capacity rosters.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
          Create New Event
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Event</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Date & Time</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Location</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Capacity / Regs</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Price</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ev.title}</td>
                  <td style={{ padding: '1rem' }}><Badge variant="primary" size="sm">{ev.category}</Badge></td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{formatDate(ev.startDate)}</td>
                  <td style={{ padding: '1rem' }}>{ev.location}</td>
                  <td style={{ padding: '1rem' }}>{ev.currentRegistrations} / {ev.maxCapacity || '∞'}</td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 700 }}>{ev.price > 0 ? formatCurrency(ev.price) : 'Free'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Event Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create New Event" maxWidth="md">
        <form onSubmit={handleCreate}>
          <Input
            label="Event Title *"
            placeholder="e.g. Annual Easter Festival"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={[
                { value: 'WORSHIP', label: 'Worship Service' },
                { value: 'FELLOWSHIP', label: 'Fellowship / Breakfast' },
                { value: 'YOUTH', label: 'Youth & Young Adults' },
                { value: 'OUTREACH', label: 'Missions & Outreach' },
                { value: 'CONFERENCE', label: 'Conference / Seminar' },
              ]}
            />
            <Input
              label="Location *"
              placeholder="e.g. Main Sanctuary"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Start Date *"
              type="datetime-local"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
            <Input
              label="End Date *"
              type="datetime-local"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Max Capacity"
              type="number"
              value={formData.maxCapacity}
              onChange={(e) => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
            />
            <Input
              label="Ticket Price ($)"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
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
            Publish Event
          </Button>
        </form>
      </Modal>
    </div>
  );
}
