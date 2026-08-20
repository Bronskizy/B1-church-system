'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { Shield, Eye, EyeOff, Lock, User, Save } from 'lucide-react';

export default function MemberProfilePage() {
  const [memberId, setMemberId] = useState('');
  const [formData, setFormData] = useState<any>({
    firstName: '',
    lastName: '',
    middleName: '',
    email: '',
    phone: '',
    gender: 'MALE',
    maritalStatus: 'SINGLE',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    isDirectoryVisible: true,
    showEmailInDirectory: true,
    showPhoneInDirectory: true,
    showAddressInDirectory: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((d) => {
        if (d.user?.memberId) {
          setMemberId(d.user.memberId);
          fetch(`/api/members/${d.user.memberId}`)
            .then((r) => r.json())
            .then((m) => {
              if (m.data) setFormData(m.data);
            });
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId) return;

    setIsSaving(true);
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Profile Updated', 'Your profile and directory privacy settings have been saved.');
      } else {
        toast.error('Save Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Profile & Directory Privacy</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          Manage your personal details and customize which information is visible in the church member directory.
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Personal Details */}
        <Card>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} color="var(--brand-primary)" />
            Personal Information
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="First Name"
              value={formData.firstName || ''}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={formData.lastName || ''}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="Email Address"
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Select
              label="Gender"
              value={formData.gender || 'MALE'}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              options={[
                { value: 'MALE', label: 'Male' },
                { value: 'FEMALE', label: 'Female' },
              ]}
            />
            <Select
              label="Marital Status"
              value={formData.maritalStatus || 'SINGLE'}
              onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
              options={[
                { value: 'SINGLE', label: 'Single' },
                { value: 'MARRIED', label: 'Married' },
                { value: 'DIVORCED', label: 'Divorced' },
                { value: 'WIDOWED', label: 'Widowed' },
              ]}
            />
          </div>

          <Input
            label="Residential Address"
            value={formData.address || ''}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
            <Input
              label="City"
              value={formData.city || ''}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <Input
              label="State"
              value={formData.state || ''}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            />
            <Input
              label="Postal Code"
              value={formData.postalCode || ''}
              onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
            />
          </div>
        </Card>

        {/* Directory Privacy Settings */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ padding: '0.5rem', backgroundColor: 'var(--brand-accent-light)', color: 'var(--brand-accent)', borderRadius: 'var(--radius-md)' }}>
              <Shield size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Directory Privacy Controls</h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                You have full control over what other church members can see in the directory.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
              <div>
                <strong style={{ fontSize: '0.875rem', display: 'block' }}>List Profile in Church Directory</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Allow verified church members to search and find you</span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(formData.isDirectoryVisible)}
                onChange={(e) => setFormData({ ...formData, isDirectoryVisible: e.target.checked })}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
              <div>
                <strong style={{ fontSize: '0.875rem', display: 'block' }}>Show Email Address</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Display email on your directory profile card</span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(formData.showEmailInDirectory)}
                onChange={(e) => setFormData({ ...formData, showEmailInDirectory: e.target.checked })}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
              <div>
                <strong style={{ fontSize: '0.875rem', display: 'block' }}>Show Phone Number</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Display phone number on your directory card</span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(formData.showPhoneInDirectory)}
                onChange={(e) => setFormData({ ...formData, showPhoneInDirectory: e.target.checked })}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
              <div>
                <strong style={{ fontSize: '0.875rem', display: 'block' }}>Show Home Address</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Display residential street address (off by default)</span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(formData.showAddressInDirectory)}
                onChange={(e) => setFormData({ ...formData, showAddressInDirectory: e.target.checked })}
              />
            </label>
          </div>
        </Card>

        {/* Emergency Contacts */}
        <Card>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            Emergency Contact Information
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <Input
              label="Contact Name"
              value={formData.emergencyContactName || ''}
              onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
            />
            <Input
              label="Contact Phone"
              value={formData.emergencyContactPhone || ''}
              onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
            />
            <Input
              label="Relationship"
              placeholder="e.g. Spouse, Parent, Sister"
              value={formData.emergencyContactRelation || ''}
              onChange={(e) => setFormData({ ...formData, emergencyContactRelation: e.target.value })}
            />
          </div>
        </Card>

        <Button variant="primary" size="lg" type="submit" isLoading={isSaving} leftIcon={<Save size={18} />}>
          Save Profile & Privacy Settings
        </Button>
      </form>
    </div>
  );
}
