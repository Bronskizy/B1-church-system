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
import { convertToCsv } from '@/lib/export/csv';
import {
  Users,
  UserPlus,
  Search,
  Download,
  Edit,
  Trash2,
  Phone,
  Mail,
  CheckCircle2,
  FileText,
  Filter,
} from 'lucide-react';

export default function AdminMembersPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const [formData, setFormData] = useState<any>({
    firstName: '',
    lastName: '',
    middleName: '',
    email: '',
    phone: '',
    gender: 'MALE',
    dateOfBirth: '',
    maritalStatus: 'SINGLE',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    membershipStatus: 'ACTIVE',
    membershipDate: new Date().toISOString().split('T')[0],
    baptismStatus: 'YES',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    notes: '',
  });

  const loadMembers = () => {
    setLoading(true);
    fetch(`/api/members?search=${encodeURIComponent(search)}&status=${statusFilter}`)
      .then((res) => res.json())
      .then((d) => {
        setMembers(d.data?.members || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMembers();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleOpenAddModal = () => {
    setEditingMember(null);
    setFormData({
      firstName: '',
      lastName: '',
      middleName: '',
      email: '',
      phone: '',
      gender: 'MALE',
      dateOfBirth: '',
      maritalStatus: 'SINGLE',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      membershipStatus: 'ACTIVE',
      membershipDate: new Date().toISOString().split('T')[0],
      baptismStatus: 'YES',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member: any) => {
    setEditingMember(member);
    setFormData({
      ...member,
      dateOfBirth: member.dateOfBirth ? new Date(member.dateOfBirth).toISOString().split('T')[0] : '',
      membershipDate: member.membershipDate ? new Date(member.membershipDate).toISOString().split('T')[0] : '',
    });
    setIsModalOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) {
      toast.error('Required', 'First and last names are required');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingMember) {
        const res = await fetch(`/api/members/${editingMember.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (data.success) {
          toast.success('Member Updated', `${formData.firstName} ${formData.lastName} updated successfully.`);
          setIsModalOpen(false);
          loadMembers();
        } else {
          toast.error('Error', data.message);
        }
      } else {
        const res = await fetch('/api/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (data.success) {
          toast.success('Member Created', `Member number ${data.data.memberNumber} generated!`);
          setIsModalOpen(false);
          loadMembers();
        } else {
          toast.error('Error', data.message);
        }
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to archive ${name}?`)) return;

    try {
      const res = await fetch(`/api/members/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Archived', `${name} has been archived.`);
        loadMembers();
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  const handleExportCsv = () => {
    const csvContent = convertToCsv(members, [
      { key: 'memberNumber', label: 'Member Number' },
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'gender', label: 'Gender' },
      { key: 'maritalStatus', label: 'Marital Status' },
      { key: 'membershipStatus', label: 'Status' },
      { key: 'baptismStatus', label: 'Baptized' },
      { key: 'address', label: 'Address' },
      { key: 'city', label: 'City' },
      { key: 'state', label: 'State' },
    ]);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `grace_church_members_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Exported', 'Member roster CSV file downloaded.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            CONGREGATION MANAGEMENT
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Church Members & Parishioners</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage member records, family units, baptisms, and directory settings.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" size="sm" onClick={handleExportCsv} leftIcon={<Download size={16} />}>
            Export CSV
          </Button>
          <Button variant="primary" size="sm" onClick={handleOpenAddModal} leftIcon={<UserPlus size={16} />}>
            Add New Member
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ width: '100%', maxWidth: '360px' }}>
            <Input
              placeholder="Search by name, phone, email, or member number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search size={16} />}
              className="mb-0"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>Status:</span>
            {['ALL', 'ACTIVE', 'INACTIVE', 'PROSPECT'].map((st) => (
              <Button
                key={st}
                variant={statusFilter === st ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Members Table */}
      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Member</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Member #</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Contact Info</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Family</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Baptism</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No member records found matching your criteria.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Avatar name={`${m.firstName} ${m.lastName}`} src={m.profilePictureUrl} size="sm" />
                        <div>
                          <strong style={{ fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                            {m.firstName} {m.lastName}
                          </strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                            {m.gender || 'Not specified'} • {m.maritalStatus || 'Single'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      <Badge variant="primary" size="sm">{m.memberNumber}</Badge>
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem', fontSize: '0.8125rem' }}>
                        {m.email && (
                          <span style={{ color: 'var(--text-secondary)' }}>{m.email}</span>
                        )}
                        {m.phone && (
                          <span style={{ color: 'var(--text-muted)' }}>{m.phone}</span>
                        )}
                      </div>
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      {m.familyMemberships?.length > 0 ? (
                        <Badge variant="neutral" size="sm">{m.familyMemberships[0].family?.name}</Badge>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Individual</span>
                      )}
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      <Badge variant={m.baptismStatus === 'YES' ? 'success' : 'neutral'} size="sm">
                        {m.baptismStatus === 'YES' ? 'Baptized ✓' : 'Not Baptized'}
                      </Badge>
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      <Badge variant={m.membershipStatus === 'ACTIVE' ? 'success' : 'warning'} size="sm">
                        {m.membershipStatus}
                      </Badge>
                    </td>

                    <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.375rem' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEditModal(m)}
                          title="Edit member"
                        >
                          <Edit size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteMember(m.id, `${m.firstName} ${m.lastName}`)}
                          style={{ color: 'var(--error)' }}
                          title="Archive member"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Member Form Modal (Add / Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMember ? `Edit Member: ${editingMember.firstName} ${editingMember.lastName}` : 'Add New Member'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveMember} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="First Name *"
              value={formData.firstName || ''}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
            />
            <Input
              label="Middle Name"
              value={formData.middleName || ''}
              onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
            />
            <Input
              label="Last Name *"
              value={formData.lastName || ''}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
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
            <Input
              label="Date of Birth"
              type="date"
              value={formData.dateOfBirth || ''}
              onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Select
              label="Membership Status"
              value={formData.membershipStatus || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, membershipStatus: e.target.value })}
              options={[
                { value: 'ACTIVE', label: 'Active Member' },
                { value: 'INACTIVE', label: 'Inactive' },
                { value: 'PROSPECT', label: 'Prospect / Visitor' },
              ]}
            />
            <Select
              label="Baptism Status"
              value={formData.baptismStatus || 'NO'}
              onChange={(e) => setFormData({ ...formData, baptismStatus: e.target.value })}
              options={[
                { value: 'YES', label: 'Baptized (Water Immersion)' },
                { value: 'NO', label: 'Not Yet Baptized' },
                { value: 'PENDING', label: 'Scheduled for Baptism' },
              ]}
            />
          </div>

          <Input
            label="Street Address"
            value={formData.address || ''}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem' }}>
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

          <Button variant="primary" size="lg" type="submit" isLoading={isSubmitting} className="w-full mt-2">
            {editingMember ? 'Save Changes' : 'Create Member Record'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
