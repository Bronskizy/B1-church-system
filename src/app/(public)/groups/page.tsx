'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { Users, Clock, MapPin, Globe, CheckCircle2 } from 'lucide-react';

export default function GroupsPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/groups')
      .then((res) => res.json())
      .then((d) => setGroups(d.data || []))
      .catch(() => {});
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      toast.error('Required', 'Please provide your name and email.');
      return;
    }
    setIsJoined(true);
    toast.success('Request Received', `The leader for ${selectedGroup.name} will reach out to you shortly!`);
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">COMMUNITY & FELLOWSHIP</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>Small Groups & Bible Studies</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem' }}>
            We believe spiritual growth happens best in circles, not just rows. Find your community today.
          </p>
        </div>
      </section>

      <div className="container-custom" style={{ marginTop: '3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
          {groups.map((group) => (
            <Card key={group.id} hoverable className="flex flex-col justify-between overflow-hidden p-0">
              {group.bannerUrl && (
                <div style={{ height: '160px', width: '100%', backgroundColor: '#0F172A' }}>
                  <img src={group.bannerUrl} alt={group.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <Badge variant="primary">{group.category}</Badge>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {group.members?.length || 1} Members
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                    {group.name}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                    {group.description}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={15} color="var(--brand-primary)" />
                      <span>{group.meetingSchedule || 'Weekly'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {group.isOnline ? <Globe size={15} color="var(--brand-primary)" /> : <MapPin size={15} color="var(--brand-primary)" />}
                      <span>{group.location || 'Church Campus'}</span>
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    onClick={() => {
                      setSelectedGroup(group);
                      setIsJoined(false);
                    }}
                  >
                    Join Group
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {selectedGroup && (
        <Modal
          isOpen={Boolean(selectedGroup)}
          onClose={() => setSelectedGroup(null)}
          title={isJoined ? 'Request Submitted!' : `Join ${selectedGroup.name}`}
          maxWidth="sm"
        >
          {isJoined ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: 'var(--radius-full)', marginBottom: '1rem' }}>
                <CheckCircle2 size={36} />
              </div>
              <h4 style={{ fontSize: '1.125rem', fontWeight: 800 }}>We’re Excited for You!</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: '1.25rem' }}>
                Your join request has been sent to the group leader. They will message you with meeting locations and details.
              </p>
              <Button variant="primary" size="md" onClick={() => setSelectedGroup(null)} className="w-full">
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleJoin}>
              <Input
                label="Your Name *"
                placeholder="e.g. Rachel Miller"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address *"
                type="email"
                placeholder="e.g. rachel@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                placeholder="e.g. (555) 345-6789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Button variant="accent" size="lg" type="submit" className="w-full mt-4">
                Submit Join Request
              </Button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
