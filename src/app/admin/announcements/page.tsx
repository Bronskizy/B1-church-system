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
  Megaphone,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  Clock,
  User,
  Bell,
  RefreshCw,
  Filter,
} from 'lucide-react';

interface AnnouncementItem {
  id: string;
  churchId: string;
  title: string;
  content: string;
  imageUrl: string | null;
  priority: string;
  targetAudience: string;
  publishDate: string;
  expireDate: string | null;
  isPublished: boolean;
  authorName: string | null;
  createdAt: string;
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filters
  const [search, setSearch] = useState<string>('');
  const [audienceFilter, setAudienceFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [publishedFilter, setPublishedFilter] = useState<string>('ALL');

  // Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<AnnouncementItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: '',
    priority: 'NORMAL',
    targetAudience: 'EVERYONE',
    expireDate: '',
    isPublished: true,
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const toast = useToast();

  const loadAnnouncements = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('all', 'true');
    if (search) params.set('search', search);
    if (audienceFilter && audienceFilter !== 'ALL') params.set('targetAudience', audienceFilter);
    if (priorityFilter && priorityFilter !== 'ALL') params.set('priority', priorityFilter);
    if (publishedFilter && publishedFilter !== 'ALL') params.set('isPublished', publishedFilter === 'PUBLISHED' ? 'true' : 'false');

    fetch(`/api/announcements?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAnnouncements(data.data || []);
        } else {
          toast.error('Failed to load announcements', data.message);
        }
      })
      .catch((err) => toast.error('Network Error', err.message))
      .finally(() => setLoading(false));
  }, [search, audienceFilter, priorityFilter, publishedFilter, toast]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handleOpenCreateModal = () => {
    setEditingAnnouncement(null);
    setFormData({
      title: '',
      content: '',
      imageUrl: '',
      priority: 'NORMAL',
      targetAudience: 'EVERYONE',
      expireDate: '',
      isPublished: true,
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (item: AnnouncementItem) => {
    setEditingAnnouncement(item);
    setFormData({
      title: item.title,
      content: item.content,
      imageUrl: item.imageUrl || '',
      priority: item.priority,
      targetAudience: item.targetAudience,
      expireDate: item.expireDate ? item.expireDate.slice(0, 10) : '',
      isPublished: item.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Required Fields', 'Announcement title and body content are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const url = editingAnnouncement ? `/api/announcements/${editingAnnouncement.id}` : '/api/announcements';
      const method = editingAnnouncement ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const resData = await res.json();
      if (resData.success) {
        toast.success(
          editingAnnouncement ? 'Announcement Updated' : 'Announcement Created',
          resData.message
        );
        setModalOpen(false);
        loadAnnouncements();
      } else {
        toast.error('Operation Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublish = async (item: AnnouncementItem) => {
    try {
      const res = await fetch(`/api/announcements/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Status Updated', resData.message);
        loadAnnouncements();
      } else {
        toast.error('Update Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete announcement "${title}"?`)) return;

    try {
      const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Deleted', resData.message);
        loadAnnouncements();
      } else {
        toast.error('Delete Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  const getPriorityBadgeVariant = (priority: string): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' => {
    switch (priority.toUpperCase()) {
      case 'URGENT':
        return 'error';
      case 'HIGH':
        return 'warning';
      case 'NORMAL':
        return 'primary';
      case 'LOW':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  const getAudienceBadgeVariant = (audience: string): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' => {
    switch (audience.toUpperCase()) {
      case 'EVERYONE':
        return 'accent';
      case 'MEMBERS':
        return 'primary';
      case 'YOUTH':
        return 'success';
      case 'PARENTS':
        return 'warning';
      case 'STAFF':
        return 'error';
      default:
        return 'neutral';
    }
  };

  const urgentCount = announcements.filter((a) => a.priority === 'URGENT' || a.priority === 'HIGH').length;
  const publishedCount = announcements.filter((a) => a.isPublished).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            COMMUNICATIONS & BROADCASTS
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Church Announcements</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Create and publish church-wide news bulletins, urgent notices, ministry updates, and targeted broadcasts.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Button variant="outline" size="sm" onClick={loadAnnouncements} leftIcon={<RefreshCw size={16} />}>
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={handleOpenCreateModal} leftIcon={<Plus size={16} />}>
            Create Announcement
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Announcements"
          value={announcements.length.toString()}
          subtitle="Lifetime created notices"
          icon={<Megaphone size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="Active Published"
          value={publishedCount.toString()}
          subtitle="Currently live broadcasts"
          icon={<Bell size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Urgent & High Bulletins"
          value={urgentCount.toString()}
          subtitle="High-priority notices"
          icon={<AlertTriangle size={24} style={{ color: '#d97706' }} />}
        />
        <StatCard
          title="Drafts & Scheduled"
          value={(announcements.length - publishedCount).toString()}
          subtitle="Unpublished drafts"
          icon={<Clock size={24} style={{ color: '#9333ea' }} />}
        />
      </div>

      {/* Filter & Search Bar */}
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <Filter size={16} /> Filter Announcements
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <Input
              placeholder="Search title, content, or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search size={16} />}
            />

            <Select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Audiences' },
                { value: 'EVERYONE', label: 'Everyone' },
                { value: 'MEMBERS', label: 'Members Only' },
                { value: 'YOUTH', label: 'Youth & Young Adults' },
                { value: 'PARENTS', label: 'Parents' },
                { value: 'STAFF', label: 'Staff & Leaders' },
              ]}
            />

            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Priorities' },
                { value: 'URGENT', label: 'Urgent' },
                { value: 'HIGH', label: 'High Priority' },
                { value: 'NORMAL', label: 'Normal' },
                { value: 'LOW', label: 'Low' },
              ]}
            />

            <Select
              value={publishedFilter}
              onChange={(e) => setPublishedFilter(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Statuses' },
                { value: 'PUBLISHED', label: 'Published Only' },
                { value: 'DRAFT', label: 'Drafts Only' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Announcements List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {loading ? (
          <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading church announcements...
          </div>
        ) : announcements.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No announcements found matching your filters.
          </div>
        ) : (
          announcements.map((item) => (
            <Card key={item.id}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                      <Badge variant={getPriorityBadgeVariant(item.priority)}>{item.priority}</Badge>
                      <Badge variant={getAudienceBadgeVariant(item.targetAudience)}>{item.targetAudience}</Badge>
                    </div>

                    <Badge variant={item.isPublished ? 'success' : 'neutral'}>
                      {item.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </div>

                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    {item.title}
                  </h3>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', lineHeight: 1.5, whiteSpace: 'pre-wrap', marginBottom: '1rem' }}>
                    {item.content.length > 180 ? `${item.content.slice(0, 180)}...` : item.content}
                  </p>
                </div>

                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Author: {item.authorName || 'Staff'}</span>
                    <span>{formatDate(item.createdAt)}</span>
                  </div>

                  {item.expireDate && (
                    <div style={{ fontSize: '0.75rem', color: '#d97706', fontWeight: 600 }}>
                      Expires: {formatDate(item.expireDate)}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTogglePublish(item)}
                      leftIcon={item.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                    >
                      {item.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEditModal(item)}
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

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAnnouncement ? `Edit Announcement: ${editingAnnouncement.title}` : 'Broadcast New Announcement'}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <Input
            label="Announcement Title *"
            placeholder="e.g. Annual Church Conference 2026"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.375rem' }}>
              Body Content *
            </label>
            <textarea
              rows={5}
              placeholder="Enter full announcement notice text..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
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
              label="Priority Level"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              options={[
                { value: 'LOW', label: 'Low Priority' },
                { value: 'NORMAL', label: 'Normal Priority' },
                { value: 'HIGH', label: 'High Priority' },
                { value: 'URGENT', label: 'Urgent Bulletin' },
              ]}
            />

            <Select
              label="Target Audience"
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
              options={[
                { value: 'EVERYONE', label: 'Everyone (Public & All)' },
                { value: 'MEMBERS', label: 'Members Only' },
                { value: 'YOUTH', label: 'Youth & Young Adults' },
                { value: 'PARENTS', label: 'Parents' },
                { value: 'STAFF', label: 'Staff & Leaders Only' },
              ]}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="Banner Image URL"
              placeholder="https://..."
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            />

            <Input
              label="Expiration Date (Optional)"
              type="date"
              value={formData.expireDate}
              onChange={(e) => setFormData({ ...formData, expireDate: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              id="isPublishedCheck"
              checked={formData.isPublished}
              onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
              style={{ width: '1rem', height: '1rem' }}
            />
            <label htmlFor="isPublishedCheck" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
              Publish immediately on save
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingAnnouncement ? 'Update Announcement' : 'Publish Broadcast'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
