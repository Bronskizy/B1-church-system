'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';
import { Sparkles, Heart, Plus, CheckCircle2, Shield } from 'lucide-react';

export default function PrayerPage() {
  const [prayers, setPrayers] = useState<any[]>([]);
  const [category, setCategory] = useState('ALL');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [prayedSet, setPrayedSet] = useState<Set<string>>(new Set());
  const toast = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'HEALING',
    visibility: 'PUBLIC',
    isAnonymous: false,
    submitterName: '',
    submitterEmail: '',
  });

  const loadPrayers = () => {
    fetch('/api/prayer')
      .then((res) => res.json())
      .then((d) => setPrayers(d.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadPrayers();
  }, []);

  const handlePray = (prayerId: string) => {
    if (prayedSet.has(prayerId)) return;

    setPrayers((prev) =>
      prev.map((p) => (p.id === prayerId ? { ...p, prayerCount: (p.prayerCount || 0) + 1 } : p))
    );
    setPrayedSet(new Set(prayedSet).add(prayerId));
    toast.success('Prayer Recorded', 'Thank you for standing in agreement in prayer!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Required', 'Please fill in a title and description for your prayer request.');
      return;
    }

    try {
      const res = await fetch('/api/prayer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Request Submitted', data.message);
        setSubmitModalOpen(false);
        setFormData({
          title: '',
          description: '',
          category: 'HEALING',
          visibility: 'PUBLIC',
          isAnonymous: false,
          submitterName: '',
          submitterEmail: '',
        });
        loadPrayers();
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  const filtered = prayers.filter((p) => category === 'ALL' || p.category === category);

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">INTERCESSORY PRAYER</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>Community Prayer Wall</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem', marginBottom: '2rem' }}>
            "The effectual fervent prayer of a righteous man availeth much." — James 5:16
          </p>
          <Button
            variant="accent"
            size="lg"
            leftIcon={<Plus size={18} />}
            onClick={() => setSubmitModalOpen(true)}
          >
            Submit Prayer Request
          </Button>
        </div>
      </section>

      {/* Categories */}
      <div className="container-custom" style={{ marginTop: '2.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {['ALL', 'HEALING', 'FAMILY', 'FINANCIAL', 'GUIDANCE', 'THANKSGIVING', 'GENERAL'].map((cat) => (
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

      {/* Prayer Requests Grid */}
      <div className="container-custom">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between p-6">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <Badge variant={item.category === 'HEALING' ? 'error' : item.category === 'THANKSGIVING' ? 'success' : 'primary'}>
                    {item.category}
                  </Badge>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  {item.description}
                </p>

                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'block' }}>
                  Requested by: <strong style={{ color: 'var(--text-primary)' }}>{item.isAnonymous ? 'Anonymous Church Member' : item.submitterName || 'Church Family'}</strong>
                </span>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--brand-primary)', fontWeight: 700 }}>
                  {item.prayerCount || 1} people praying
                </span>
                <Button
                  variant={prayedSet.has(item.id) ? 'secondary' : 'outline'}
                  size="sm"
                  leftIcon={<Heart size={14} color={prayedSet.has(item.id) ? 'var(--error)' : 'currentColor'} />}
                  onClick={() => handlePray(item.id)}
                  disabled={prayedSet.has(item.id)}
                >
                  {prayedSet.has(item.id) ? 'Prayed ✓' : 'I Prayed'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Submit Prayer Modal */}
      <Modal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title="Submit a Prayer Request"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit}>
          <Input
            label="Prayer Title *"
            placeholder="e.g. Healing for my father recovering from surgery"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Category *
            </label>
            <Select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              options={[
                { value: 'HEALING', label: 'Healing & Health' },
                { value: 'FAMILY', label: 'Family & Marriage' },
                { value: 'FINANCIAL', label: 'Financial Provision' },
                { value: 'GUIDANCE', label: 'Guidance & Direction' },
                { value: 'THANKSGIVING', label: 'Praise & Thanksgiving' },
                { value: 'GENERAL', label: 'General Prayer' },
              ]}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Detailed Description *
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
                minHeight: '100px',
                outline: 'none',
              }}
              placeholder="Share the details so our church body can pray specifically for you..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <input
              type="checkbox"
              id="anonPrayerCheck"
              checked={formData.isAnonymous}
              onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
            />
            <label htmlFor="anonPrayerCheck" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
              Submit anonymously (hide your name from public view)
            </label>
          </div>

          {!formData.isAnonymous && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input
                label="Your Name"
                placeholder="e.g. Hannah Miller"
                value={formData.submitterName}
                onChange={(e) => setFormData({ ...formData, submitterName: e.target.value })}
              />
              <Input
                label="Your Email"
                type="email"
                placeholder="e.g. hannah@example.com"
                value={formData.submitterEmail}
                onChange={(e) => setFormData({ ...formData, submitterEmail: e.target.value })}
              />
            </div>
          )}

          <Button variant="accent" size="lg" type="submit" className="w-full mt-4">
            Submit Prayer Request
          </Button>
        </form>
      </Modal>
    </div>
  );
}
