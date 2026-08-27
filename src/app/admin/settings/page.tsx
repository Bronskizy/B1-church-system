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
import {
  Church as ChurchIcon,
  MapPin,
  Clock,
  Sliders,
  Plus,
  Edit,
  Trash2,
  Save,
  Globe,
  DollarSign,
  Building,
  CheckCircle,
} from 'lucide-react';

interface Campus {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  isMain: boolean;
}

interface ServiceSchedule {
  id: string;
  campusId: string | null;
  name: string;
  dayOfWeek: string;
  time: string;
  description: string | null;
  isActive: boolean;
}

interface ChurchData {
  id: string;
  name: string;
  subdomain: string;
  logoUrl: string | null;
  motto: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  currency: string;
  timezone: string;
  campuses: Campus[];
  services: ServiceSchedule[];
  settingsMap: Record<string, string>;
}

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'campuses' | 'services' | 'preferences'>('profile');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [church, setChurch] = useState<ChurchData | null>(null);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: '',
    logoUrl: '',
    motto: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    currency: 'USD',
    timezone: 'UTC',
  });

  // System Preferences Form State
  const [preferencesForm, setPreferencesForm] = useState({
    checkinTagPrefix: 'B1-',
    taxReceiptDisclaimer: 'Thank you for your generous contribution to our ministry.',
    directoryDefaultVisible: 'true',
    emailFooterText: 'B1 Church System - Grace and Peace',
  });

  // Modals state
  const [campusModalOpen, setCampusModalOpen] = useState(false);
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);
  const [campusForm, setCampusForm] = useState({
    name: '',
    address: '',
    phone: '',
    isMain: false,
  });

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceSchedule | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    dayOfWeek: 'SUNDAY',
    time: '09:00 AM',
    description: '',
    campusId: '',
    isActive: true,
  });

  const toast = useToast();

  const loadSettings = useCallback(() => {
    setLoading(true);
    fetch('/api/settings')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && resData.data) {
          const data: ChurchData = resData.data;
          setChurch(data);
          setProfileForm({
            name: data.name || '',
            logoUrl: data.logoUrl || '',
            motto: data.motto || '',
            address: data.address || '',
            phone: data.phone || '',
            email: data.email || '',
            website: data.website || '',
            currency: data.currency || 'USD',
            timezone: data.timezone || 'UTC',
          });

          if (data.settingsMap) {
            setPreferencesForm({
              checkinTagPrefix: data.settingsMap.checkinTagPrefix || 'B1-',
              taxReceiptDisclaimer:
                data.settingsMap.taxReceiptDisclaimer || 'Thank you for your generous contribution to our ministry.',
              directoryDefaultVisible: data.settingsMap.directoryDefaultVisible || 'true',
              emailFooterText: data.settingsMap.emailFooterText || 'B1 Church System - Grace and Peace',
            });
          }
        } else {
          toast.error('Failed to load settings', resData.message);
        }
      })
      .catch((err) => toast.error('Network Error', err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      toast.error('Required Field', 'Church Organization Name is required.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Settings Saved', 'Church organization profile updated successfully.');
        loadSettings();
      } else {
        toast.error('Save Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  // System Preferences Save
  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profileForm,
          settings: preferencesForm,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Preferences Saved', 'System configuration settings updated.');
        loadSettings();
      } else {
        toast.error('Save Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  // Campus Submit
  const handleCampusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campusForm.name.trim()) {
      toast.error('Required', 'Campus name is required.');
      return;
    }

    setSaving(true);
    try {
      const method = editingCampus ? 'PUT' : 'POST';
      const payload = editingCampus ? { id: editingCampus.id, ...campusForm } : campusForm;

      const res = await fetch('/api/settings/campuses', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Success', data.message);
        setCampusModalOpen(false);
        loadSettings();
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  // Campus Delete
  const handleDeleteCampus = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete campus "${name}"?`)) return;

    try {
      const res = await fetch(`/api/settings/campuses?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Deleted', data.message);
        loadSettings();
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  // Service Submit
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) {
      toast.error('Required', 'Service name is required.');
      return;
    }

    setSaving(true);
    try {
      const method = editingService ? 'PUT' : 'POST';
      const payload = editingService ? { id: editingService.id, ...serviceForm } : serviceForm;

      const res = await fetch('/api/settings/services', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Success', data.message);
        setServiceModalOpen(false);
        loadSettings();
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  // Service Delete
  const handleDeleteService = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete service schedule "${name}"?`)) return;

    try {
      const res = await fetch(`/api/settings/services?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Deleted', data.message);
        loadSettings();
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading church settings...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Page Header */}
      <div>
        <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          SYSTEM ADMINISTRATION
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Church & Organization Settings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Configure organizational identity, campuses/locations, worship service schedules, and system preferences.
        </p>
      </div>

      {/* Stat Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Organization Name"
          value={church?.name || 'Not Configured'}
          subtitle={`Subdomain: ${church?.subdomain || 'default'}`}
          icon={<ChurchIcon size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="Campuses / Venues"
          value={church?.campuses?.length?.toString() || '0'}
          subtitle="Configured physical locations"
          icon={<MapPin size={24} style={{ color: '#0284c7' }} />}
        />
        <StatCard
          title="Worship Services"
          value={church?.services?.length?.toString() || '0'}
          subtitle="Weekly gathering schedules"
          icon={<Clock size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Base Currency"
          value={church?.currency || 'USD'}
          subtitle={`Timezone: ${church?.timezone || 'UTC'}`}
          icon={<DollarSign size={24} style={{ color: '#9333ea' }} />}
        />
      </div>

      {/* Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-subtle)',
          gap: '1rem',
          overflowX: 'auto',
        }}
      >
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'profile' ? 700 : 500,
            color: activeTab === 'profile' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'profile' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <Building size={16} /> Organization Profile
        </button>

        <button
          onClick={() => setActiveTab('campuses')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'campuses' ? 700 : 500,
            color: activeTab === 'campuses' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'campuses' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <MapPin size={16} /> Campuses ({church?.campuses?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('services')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'services' ? 700 : 500,
            color: activeTab === 'services' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'services' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <Clock size={16} /> Service Schedules ({church?.services?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'preferences' ? 700 : 500,
            color: activeTab === 'preferences' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'preferences' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <Sliders size={16} /> System Preferences
        </button>
      </div>

      {/* TAB 1: Organization Profile */}
      {activeTab === 'profile' && (
        <Card>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>General Organization Profile</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <Input
                label="Church Name *"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                required
              />

              <Input
                label="Motto / Theme"
                placeholder="e.g. Loving God, Serving People"
                value={profileForm.motto}
                onChange={(e) => setProfileForm({ ...profileForm, motto: e.target.value })}
              />

              <Input
                label="Logo Image URL"
                placeholder="https://..."
                value={profileForm.logoUrl}
                onChange={(e) => setProfileForm({ ...profileForm, logoUrl: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <Input
                label="Primary Phone"
                placeholder="+1 (555) 000-0000"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />

              <Input
                label="Official Email"
                type="email"
                placeholder="info@church.org"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              />

              <Input
                label="Website URL"
                placeholder="https://mychurch.org"
                value={profileForm.website}
                onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
              />
            </div>

            <Input
              label="Physical Address"
              placeholder="123 Grace Street, Suite 100, City, State"
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <Select
                label="Base Financial Currency"
                value={profileForm.currency}
                onChange={(e) => setProfileForm({ ...profileForm, currency: e.target.value })}
                options={[
                  { value: 'USD', label: 'USD ($) - US Dollar' },
                  { value: 'EUR', label: 'EUR (€) - Euro' },
                  { value: 'GBP', label: 'GBP (£) - British Pound' },
                  { value: 'KES', label: 'KES (KSh) - Kenyan Shilling' },
                  { value: 'TZS', label: 'TZS (TSh) - Tanzanian Shilling' },
                  { value: 'UGX', label: 'UGX (USh) - Ugandan Shilling' },
                  { value: 'CAD', label: 'CAD ($) - Canadian Dollar' },
                  { value: 'AUD', label: 'AUD ($) - Australian Dollar' },
                ]}
              />

              <Select
                label="System Timezone"
                value={profileForm.timezone}
                onChange={(e) => setProfileForm({ ...profileForm, timezone: e.target.value })}
                options={[
                  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
                  { value: 'Africa/Nairobi', label: 'Africa/Nairobi (EAT, UTC+3)' },
                  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
                  { value: 'America/Chicago', label: 'America/Chicago (CST/CDT)' },
                  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)' },
                  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
                ]}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <Button variant="primary" type="submit" disabled={saving} leftIcon={<Save size={16} />}>
                {saving ? 'Saving Profile...' : 'Save Profile Settings'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* TAB 2: Campuses & Locations */}
      {activeTab === 'campuses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Church Campuses & Locations</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Manage physical campus venues for multi-site church operations.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingCampus(null);
                setCampusForm({ name: '', address: '', phone: '', isMain: false });
                setCampusModalOpen(true);
              }}
              leftIcon={<Plus size={16} />}
            >
              Add New Campus
            </Button>
          </div>

          <Card style={{ padding: 0 }} className="overflow-hidden">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Campus Name</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Address</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Phone</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Type</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!church?.campuses || church.campuses.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No campuses configured. Click "Add New Campus" to add your first venue.
                    </td>
                  </tr>
                ) : (
                  church.campuses.map((camp) => (
                    <tr key={camp.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>{camp.name}</td>
                      <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{camp.address || '-'}</td>
                      <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{camp.phone || '-'}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        {camp.isMain ? <Badge variant="success">Main Campus</Badge> : <Badge variant="neutral">Satellite</Badge>}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingCampus(camp);
                              setCampusForm({
                                name: camp.name,
                                address: camp.address || '',
                                phone: camp.phone || '',
                                isMain: camp.isMain,
                              });
                              setCampusModalOpen(true);
                            }}
                            leftIcon={<Edit size={14} />}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCampus(camp.id, camp.name)}
                            leftIcon={<Trash2 size={14} />}
                            style={{ color: 'var(--error)' }}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* TAB 3: Service Schedules */}
      {activeTab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Worship Services & Schedules</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Configure recurring worship gatherings for attendance tracking and check-in sessions.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingService(null);
                setServiceForm({
                  name: '',
                  dayOfWeek: 'SUNDAY',
                  time: '09:00 AM',
                  description: '',
                  campusId: church?.campuses?.[0]?.id || '',
                  isActive: true,
                });
                setServiceModalOpen(true);
              }}
              leftIcon={<Plus size={16} />}
            >
              Add Worship Service
            </Button>
          </div>

          <Card style={{ padding: 0 }} className="overflow-hidden">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Service Name</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Day of Week</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Time</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Campus Venue</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!church?.services || church.services.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No service schedules configured. Click "Add Worship Service" to add your first gathering.
                    </td>
                  </tr>
                ) : (
                  church.services.map((svc) => {
                    const campusName = church.campuses.find((c) => c.id === svc.campusId)?.name || 'All Campuses';
                    return (
                      <tr key={svc.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>
                          {svc.name}
                          {svc.description && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>{svc.description}</div>
                          )}
                        </td>
                        <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{svc.dayOfWeek}</td>
                        <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace' }}>{svc.time}</td>
                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{campusName}</td>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          {svc.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="neutral">Inactive</Badge>}
                        </td>
                        <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingService(svc);
                                setServiceForm({
                                  name: svc.name,
                                  dayOfWeek: svc.dayOfWeek,
                                  time: svc.time,
                                  description: svc.description || '',
                                  campusId: svc.campusId || '',
                                  isActive: svc.isActive,
                                });
                                setServiceModalOpen(true);
                              }}
                              leftIcon={<Edit size={14} />}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteService(svc.id, svc.name)}
                              leftIcon={<Trash2 size={14} />}
                              style={{ color: 'var(--error)' }}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* TAB 4: System Preferences */}
      {activeTab === 'preferences' && (
        <Card>
          <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>System Configuration & Preferences</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <Input
                label="Check-in Security Code Prefix"
                placeholder="e.g. B1-"
                value={preferencesForm.checkinTagPrefix}
                onChange={(e) => setPreferencesForm({ ...preferencesForm, checkinTagPrefix: e.target.value })}
              />

              <Select
                label="Default Directory Visibility for New Members"
                value={preferencesForm.directoryDefaultVisible}
                onChange={(e) => setPreferencesForm({ ...preferencesForm, directoryDefaultVisible: e.target.value })}
                options={[
                  { value: 'true', label: 'Visible in Member Directory' },
                  { value: 'false', label: 'Hidden (Private by default)' },
                ]}
              />
            </div>

            <Input
              label="Tax Receipt Legal Disclaimer Note"
              placeholder="e.g. B1 Church is a registered 501(c)(3) non-profit organization."
              value={preferencesForm.taxReceiptDisclaimer}
              onChange={(e) => setPreferencesForm({ ...preferencesForm, taxReceiptDisclaimer: e.target.value })}
            />

            <Input
              label="System Notification Email Footer Signature"
              placeholder="e.g. B1 Church Admin Office"
              value={preferencesForm.emailFooterText}
              onChange={(e) => setPreferencesForm({ ...preferencesForm, emailFooterText: e.target.value })}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <Button variant="primary" type="submit" disabled={saving} leftIcon={<Save size={16} />}>
                {saving ? 'Saving Preferences...' : 'Save Preferences'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Modal: Add/Edit Campus */}
      <Modal
        isOpen={campusModalOpen}
        onClose={() => setCampusModalOpen(false)}
        title={editingCampus ? `Edit Campus: ${editingCampus.name}` : 'Add New Campus Venue'}
      >
        <form onSubmit={handleCampusSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            label="Campus Name *"
            placeholder="e.g. Main Sanctuary, Westside Campus"
            value={campusForm.name}
            onChange={(e) => setCampusForm({ ...campusForm, name: e.target.value })}
            required
          />

          <Input
            label="Address"
            placeholder="e.g. 456 Faith Way, Westside"
            value={campusForm.address}
            onChange={(e) => setCampusForm({ ...campusForm, address: e.target.value })}
          />

          <Input
            label="Phone"
            placeholder="e.g. +1 (555) 123-4567"
            value={campusForm.phone}
            onChange={(e) => setCampusForm({ ...campusForm, phone: e.target.value })}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <input
              type="checkbox"
              id="isMainCheckbox"
              checked={campusForm.isMain}
              onChange={(e) => setCampusForm({ ...campusForm, isMain: e.target.checked })}
              style={{ width: '1rem', height: '1rem' }}
            />
            <label htmlFor="isMainCheckbox" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
              Set as Main Headquarters Campus
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <Button variant="outline" type="button" onClick={() => setCampusModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingCampus ? 'Update Campus' : 'Create Campus'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add/Edit Service Schedule */}
      <Modal
        isOpen={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingService ? `Edit Worship Service: ${editingService.name}` : 'Add New Worship Gathering'}
      >
        <form onSubmit={handleServiceSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            label="Service Name *"
            placeholder="e.g. Sunday Morning Worship, Midweek Service"
            value={serviceForm.name}
            onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Select
              label="Day of Week *"
              value={serviceForm.dayOfWeek}
              onChange={(e) => setServiceForm({ ...serviceForm, dayOfWeek: e.target.value })}
              options={[
                { value: 'SUNDAY', label: 'Sunday' },
                { value: 'MONDAY', label: 'Monday' },
                { value: 'TUESDAY', label: 'Tuesday' },
                { value: 'WEDNESDAY', label: 'Wednesday' },
                { value: 'THURSDAY', label: 'Thursday' },
                { value: 'FRIDAY', label: 'Friday' },
                { value: 'SATURDAY', label: 'Saturday' },
              ]}
            />

            <Input
              label="Service Time *"
              placeholder="e.g. 09:00 AM"
              value={serviceForm.time}
              onChange={(e) => setServiceForm({ ...serviceForm, time: e.target.value })}
              required
            />
          </div>

          <Select
            label="Assigned Campus Venue"
            value={serviceForm.campusId}
            onChange={(e) => setServiceForm({ ...serviceForm, campusId: e.target.value })}
            options={[
              { value: '', label: 'All Campuses' },
              ...(church?.campuses || []).map((c) => ({
                value: c.id,
                label: c.name + (c.isMain ? ' (Main)' : ''),
              })),
            ]}
          />

          <Input
            label="Description / Purpose"
            placeholder="e.g. Contemporary family worship & sermon"
            value={serviceForm.description}
            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              id="isActiveServiceCheckbox"
              checked={serviceForm.isActive}
              onChange={(e) => setServiceForm({ ...serviceForm, isActive: e.target.checked })}
              style={{ width: '1rem', height: '1rem' }}
            />
            <label htmlFor="isActiveServiceCheckbox" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
              Active (Available for Attendance & Check-in)
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <Button variant="outline" type="button" onClick={() => setServiceModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingService ? 'Update Service' : 'Create Service'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
