'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatCurrency } from '@/lib/utils';
import { Calendar, MapPin, Users, Ticket, CheckCircle2, Clock } from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [category, setCategory] = useState('ALL');
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [registering, setRegistering] = useState(false);
  const [ticketConfirmation, setTicketConfirmation] = useState<any>(null);
  const toast = useToast();

  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    ticketsCount: 1,
    notes: '',
  });

  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((d) => setEvents(d.data || []))
      .catch(() => {});
  }, []);

  const filtered = events.filter((ev) => category === 'ALL' || ev.category === category);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.guestName || !formData.guestEmail) {
      toast.error('Required Fields', 'Please provide your full name and email address.');
      return;
    }

    setRegistering(true);
    try {
      const res = await fetch(`/api/events/${selectedEvent.id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setTicketConfirmation(data.data);
        toast.success('Registration Confirmed', `Ticket ${data.data.ticketCode} issued!`);
      } else {
        toast.error('Registration Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">COMMUNITY CALENDAR</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>Church Events & Gatherings</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem' }}>
            Find upcoming conferences, fellowships, retreats, and ministry gatherings.
          </p>
        </div>
      </section>

      {/* Category Pills */}
      <div className="container-custom" style={{ marginTop: '2.5rem', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {['ALL', 'WORSHIP', 'FELLOWSHIP', 'YOUTH', 'OUTREACH', 'CONFERENCE'].map((cat) => (
            <Button
              key={cat}
              variant={category === cat ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      <div className="container-custom">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
          {filtered.map((event) => (
            <Card key={event.id} hoverable className="flex flex-col justify-between overflow-hidden p-0">
              {event.bannerUrl && (
                <div style={{ height: '180px', width: '100%', backgroundColor: '#0F172A' }}>
                  <img
                    src={event.bannerUrl}
                    alt={event.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              )}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <Badge variant="primary">{event.category}</Badge>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: event.price > 0 ? 'var(--brand-accent)' : 'var(--success)' }}>
                      {event.price > 0 ? formatCurrency(event.price) : 'FREE'}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {event.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                    {event.description}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={15} color="var(--brand-primary)" />
                      <span>{formatDate(event.startDate)}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <MapPin size={15} color="var(--brand-primary)" />
                      <span>{event.location}</span>
                    </div>
                    {event.maxCapacity && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Users size={15} color="var(--brand-primary)" />
                        <span>{event.currentRegistrations} / {event.maxCapacity} registered</span>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    onClick={() => {
                      setSelectedEvent(event);
                      setTicketConfirmation(null);
                    }}
                  >
                    Register for Event
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Registration Modal */}
      {selectedEvent && (
        <Modal
          isOpen={Boolean(selectedEvent)}
          onClose={() => setSelectedEvent(null)}
          title={ticketConfirmation ? 'Registration Successful!' : `Register: ${selectedEvent.title}`}
          maxWidth="md"
        >
          {ticketConfirmation ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: 'var(--radius-full)', marginBottom: '1rem' }}>
                <CheckCircle2 size={40} />
              </div>
              <h4 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                You’re Confirmed!
              </h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                A confirmation has been recorded. Present your digital ticket code upon arrival.
              </p>

              <div style={{ margin: '1.5rem 0', padding: '1.25rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', border: '2px dashed var(--brand-primary)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Ticket Access Code</span>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand-primary)', letterSpacing: '0.05em', marginTop: '0.25rem' }}>
                  {ticketConfirmation.ticketCode}
                </h2>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.25rem' }}>
                  {ticketConfirmation.ticketsCount} Ticket(s) Reserved for {ticketConfirmation.guestName}
                </span>
              </div>

              <Button variant="primary" size="md" onClick={() => setSelectedEvent(null)} className="w-full">
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleRegister}>
              <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                <strong style={{ fontSize: '0.875rem', display: 'block' }}>{selectedEvent.title}</strong>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  {formatDate(selectedEvent.startDate)} • {selectedEvent.location}
                </span>
              </div>

              <Input
                label="Full Name *"
                placeholder="e.g. Johnathan Smith"
                value={formData.guestName}
                onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                required
              />

              <Input
                label="Email Address *"
                type="email"
                placeholder="e.g. john@example.com"
                value={formData.guestEmail}
                onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                required
              />

              <Input
                label="Phone Number"
                placeholder="e.g. (555) 123-4567"
                value={formData.guestPhone}
                onChange={(e) => setFormData({ ...formData, guestPhone: e.target.value })}
              />

              <Input
                label="Number of Tickets"
                type="number"
                min="1"
                max="10"
                value={formData.ticketsCount}
                onChange={(e) => setFormData({ ...formData, ticketsCount: Number(e.target.value) })}
              />

              <Button variant="accent" size="lg" type="submit" isLoading={registering} className="w-full mt-4">
                Confirm Registration {selectedEvent.price > 0 ? `(${formatCurrency(selectedEvent.price * formData.ticketsCount)})` : '(Free)'}
              </Button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
