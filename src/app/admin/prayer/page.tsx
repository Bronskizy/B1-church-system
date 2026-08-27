'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';
import {
  Sparkles,
  Search,
  CheckCircle,
  Heart,
  Edit,
  Trash2,
  Clock,
  User,
  Shield,
  MessageSquare,
  RefreshCw,
  Filter,
  Check,
  Archive,
} from 'lucide-react';

interface PrayerRequestItem {
  id: string;
  churchId: string;
  memberId: string | null;
  submitterName: string | null;
  submitterEmail: string | null;
  title: string;
  description: string;
  category: string;
  visibility: string;
  isAnonymous: boolean;
  status: string;
  prayerCount: number;
  answerNotes: string | null;
  createdAt: string;
  member?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
  } | null;
  _count?: {
    interactions: number;
  };
}

export default function AdminPrayerPage() {
  const [prayers, setPrayers] = useState<PrayerRequestItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('ALL');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [answerModalOpen, setAnswerModalOpen] = useState<boolean>(false);
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerRequestItem | null>(null);

  // Form State
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: 'GENERAL',
    visibility: 'PUBLIC',
    status: 'PRAYING',
    isAnonymous: false,
    answerNotes: '',
  });

  const [answerNotesInput, setAnswerNotesInput] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const toast = useToast();

  const loadPrayers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('all', 'true');
    if (search) params.set('search', search);
    if (statusFilter && statusFilter !== 'ALL') params.set('status', statusFilter);
    if (categoryFilter && categoryFilter !== 'ALL') params.set('category', categoryFilter);
    if (visibilityFilter && visibilityFilter !== 'ALL') params.set('visibility', visibilityFilter);

    fetch(`/api/prayer?${params.toString()}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setPrayers(resData.data || []);
        } else {
          toast.error('Failed to load prayer requests', resData.message);
        }
      })
      .catch((err) => toast.error('Network Error', err.message))
      .finally(() => setLoading(false));
  }, [search, statusFilter, categoryFilter, visibilityFilter, toast]);

  useEffect(() => {
    loadPrayers();
  }, [loadPrayers]);

  // Quick Moderation Action
  const handleQuickStatusChange = async (id: string, newStatus: string, notes?: string) => {
    try {
      const res = await fetch(`/api/prayer/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, answerNotes: notes }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Prayer Moderated', resData.message);
        loadPrayers();
      } else {
        toast.error('Moderation Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  // Submit Answered / Praise Report
  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPrayer) return;

    setSubmitting(true);
    try {
      await handleQuickStatusChange(selectedPrayer.id, 'ANSWERED', answerNotesInput);
      setAnswerModalOpen(false);
      setAnswerNotesInput('');
    } finally {
      setSubmitting(false);
    }
  };

  // Edit Prayer Request
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPrayer || !editForm.title.trim() || !editForm.description.trim()) {
      toast.error('Required Fields', 'Title and description are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/prayer/${selectedPrayer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Prayer Request Updated', resData.message);
        setEditModalOpen(false);
        loadPrayers();
      } else {
        toast.error('Update Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Prayer Request
  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete prayer request "${title}"?`)) return;

    try {
      const res = await fetch(`/api/prayer/${id}`, { method: 'DELETE' });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Deleted', resData.message);
        loadPrayers();
      } else {
        toast.error('Delete Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  const getCategoryBadgeVariant = (cat: string): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' => {
    switch (cat.toUpperCase()) {
      case 'HEALING':
        return 'error';
      case 'THANKSGIVING':
        return 'success';
      case 'FINANCIAL':
        return 'warning';
      case 'FAMILY':
        return 'accent';
      case 'GUIDANCE':
        return 'primary';
      default:
        return 'neutral';
    }
  };

  const getStatusBadgeVariant = (st: string): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' => {
    switch (st.toUpperCase()) {
      case 'ANSWERED':
        return 'success';
      case 'PRAYING':
        return 'primary';
      case 'PENDING':
        return 'warning';
      case 'ARCHIVED':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  const pendingCount = prayers.filter((p) => p.status === 'PENDING').length;
  const prayingCount = prayers.filter((p) => p.status === 'PRAYING').length;
  const answeredCount = prayers.filter((p) => p.status === 'ANSWERED').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            PASTORAL CARE & MINISTRIES
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Prayer Request Moderation</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Review prayer requests, approve moderation statuses, record praise testimonies, and support our church family.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Button variant="outline" size="sm" onClick={loadPrayers} leftIcon={<RefreshCw size={16} />}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Prayer Requests"
          value={prayers.length.toString()}
          subtitle="Submitted requests"
          icon={<Sparkles size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="Active Praying"
          value={prayingCount.toString()}
          subtitle="Interceding together"
          icon={<Heart size={24} style={{ color: '#0284c7' }} />}
        />
        <StatCard
          title="Answered Prayers"
          value={answeredCount.toString()}
          subtitle="Praise testimonies"
          icon={<CheckCircle size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Pending Moderation"
          value={pendingCount.toString()}
          subtitle="Awaiting review"
          icon={<Clock size={24} style={{ color: '#d97706' }} />}
        />
      </div>

      {/* Filter Bar */}
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <Filter size={16} /> Filter Prayer Requests
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <Input
              placeholder="Search title, description, or submitter..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search size={16} />}
            />

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Moderation Statuses' },
                { value: 'PENDING', label: 'Pending Review' },
                { value: 'PRAYING', label: 'Praying / Approved' },
                { value: 'ANSWERED', label: 'Answered / Praise Report' },
                { value: 'ARCHIVED', label: 'Archived' },
              ]}
            />

            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Categories' },
                { value: 'HEALING', label: 'Healing & Health' },
                { value: 'FAMILY', label: 'Family & Marriage' },
                { value: 'FINANCIAL', label: 'Financial Provision' },
                { value: 'GUIDANCE', label: 'Guidance & Direction' },
                { value: 'THANKSGIVING', label: 'Thanksgiving & Praise' },
                { value: 'GENERAL', label: 'General Prayer' },
              ]}
            />

            <Select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Visibility Levels' },
                { value: 'PUBLIC', label: 'Public (Church-wide)' },
                { value: 'MEMBERS_ONLY', label: 'Members Only' },
                { value: 'LEADERS_ONLY', label: 'Pastors & Leaders Only' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Prayer Request Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.25rem' }}>
        {loading ? (
          <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading prayer requests...
          </div>
        ) : prayers.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No prayer requests found matching your filters.
          </div>
        ) : (
          prayers.map((item) => (
            <Card key={item.id}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', justifyContent: 'space-between' }}>
                <div>
                  {/* Badges Bar */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                      <Badge variant={getStatusBadgeVariant(item.status)}>{item.status}</Badge>
                      <Badge variant={getCategoryBadgeVariant(item.category)}>{item.category}</Badge>
                    </div>

                    <Badge variant="neutral">{item.visibility.replace('_', ' ')}</Badge>
                  </div>

                  {/* Title & Description */}
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    {item.title}
                  </h3>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.5, whiteSpace: 'pre-wrap', marginBottom: '1rem' }}>
                    {item.description}
                  </p>

                  {/* Praise Report / Answer Notes if present */}
                  {item.answerNotes && (
                    <div
                      style={{
                        backgroundColor: 'var(--success-bg)',
                        border: '1px solid var(--success-border)',
                        color: 'var(--success)',
                        padding: '0.75rem 1rem',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        marginBottom: '1rem',
                      }}
                    >
                      <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Praise Testimony / Answer Notes:</strong>
                      {item.answerNotes}
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>
                      Submitter:{' '}
                      <strong>
                        {item.isAnonymous
                          ? 'Anonymous'
                          : item.member
                          ? `${item.member.firstName} ${item.member.lastName}`
                          : item.submitterName || 'Guest'}
                      </strong>
                    </span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>

                  {/* Actions Bar */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.25rem' }}>
                    {item.status !== 'PRAYING' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickStatusChange(item.id, 'PRAYING')}
                        leftIcon={<Check size={14} />}
                      >
                        Approve (Praying)
                      </Button>
                    )}

                    {item.status !== 'ANSWERED' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSelectedPrayer(item);
                          setAnswerNotesInput(item.answerNotes || '');
                          setAnswerModalOpen(true);
                        }}
                        leftIcon={<CheckCircle size={14} />}
                      >
                        Mark Answered
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPrayer(item);
                        setEditForm({
                          title: item.title,
                          description: item.description,
                          category: item.category,
                          visibility: item.visibility,
                          status: item.status,
                          isAnonymous: item.isAnonymous,
                          answerNotes: item.answerNotes || '',
                        });
                        setEditModalOpen(true);
                      }}
                      leftIcon={<Edit size={14} />}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(item.id, item.title)}
                      leftIcon={<Trash2 size={14} />}
                      style={{ color: 'var(--error)' }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Modal 1: Mark Answered & Add Praise Notes */}
      {selectedPrayer && (
        <Modal
          isOpen={answerModalOpen}
          onClose={() => setAnswerModalOpen(false)}
          title={`Mark Answered: ${selectedPrayer.title}`}
        >
          <form onSubmit={handleAnswerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Record a praise report or testimony update for this answered prayer request.
            </p>

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.375rem' }}>
                Praise Testimony / Answer Notes
              </label>
              <textarea
                rows={4}
                placeholder="Describe how God answered this prayer..."
                value={answerNotesInput}
                onChange={(e) => setAnswerNotesInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="outline" type="button" onClick={() => setAnswerModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Mark Answered & Save Testimony'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal 2: Edit Prayer Request */}
      {selectedPrayer && (
        <Modal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title={`Edit Prayer Request: ${selectedPrayer.title}`}
        >
          <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <Input
              label="Request Title *"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              required
            />

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.375rem' }}>
                Description / Prayer Need *
              </label>
              <textarea
                rows={4}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                }}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Select
                label="Category"
                value={editForm.category}
                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                options={[
                  { value: 'HEALING', label: 'Healing & Health' },
                  { value: 'FAMILY', label: 'Family & Marriage' },
                  { value: 'FINANCIAL', label: 'Financial Provision' },
                  { value: 'GUIDANCE', label: 'Guidance & Direction' },
                  { value: 'THANKSGIVING', label: 'Thanksgiving & Praise' },
                  { value: 'GENERAL', label: 'General Prayer' },
                ]}
              />

              <Select
                label="Visibility"
                value={editForm.visibility}
                onChange={(e) => setEditForm({ ...editForm, visibility: e.target.value })}
                options={[
                  { value: 'PUBLIC', label: 'Public (Church-wide)' },
                  { value: 'MEMBERS_ONLY', label: 'Members Only' },
                  { value: 'LEADERS_ONLY', label: 'Pastors & Leaders Only' },
                ]}
              />
            </div>

            <Select
              label="Moderation Status"
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              options={[
                { value: 'PENDING', label: 'Pending Review' },
                { value: 'PRAYING', label: 'Praying / Approved' },
                { value: 'ANSWERED', label: 'Answered / Praise Report' },
                { value: 'ARCHIVED', label: 'Archived' },
              ]}
            />

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.375rem' }}>
                Answer Notes / Testimony
              </label>
              <textarea
                rows={3}
                placeholder="Optional praise report details..."
                value={editForm.answerNotes}
                onChange={(e) => setEditForm({ ...editForm, answerNotes: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button variant="outline" type="button" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
