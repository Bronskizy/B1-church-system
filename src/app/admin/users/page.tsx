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
  Users as UsersIcon,
  Shield,
  Key,
  UserPlus,
  Edit,
  CheckCircle,
  XCircle,
  Search,
  Lock,
  Check,
  Minus,
  Sliders,
  RefreshCw,
} from 'lucide-react';

interface UserItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: string[];
}

interface RoleItem {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  isSystem: boolean;
}

interface UsersApiResponse {
  users: UserItem[];
  roles: RoleItem[];
  systemRoles: Record<string, string>;
  roleDefaultPermissions: Record<string, string[]>;
  allPermissions: string[];
}

export default function AdminUsersPage() {
  const [data, setData] = useState<UsersApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'matrix'>('users');

  // Search & Filter state
  const [search, setSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals state
  const [createUserModalOpen, setCreateUserModalOpen] = useState<boolean>(false);
  const [createForm, setCreateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    roles: ['STAFF'] as string[],
    isActive: true,
  });

  const [editRolesModalOpen, setEditRolesModalOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const [resetPasswordModalOpen, setResetPasswordModalOpen] = useState<boolean>(false);
  const [newPassword, setNewPassword] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);

  const toast = useToast();

  const loadUsersData = useCallback(() => {
    setLoading(true);
    fetch('/api/users')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && resData.data) {
          setData(resData.data);
        } else {
          toast.error('Failed to load users', resData.message);
        }
      })
      .catch((err) => toast.error('Network Error', err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    loadUsersData();
  }, [loadUsersData]);

  // Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.email || !createForm.password || !createForm.firstName || !createForm.lastName) {
      toast.error('Required Fields', 'Please fill in first name, last name, email, and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: createForm.email,
          password: createForm.password,
          firstName: createForm.firstName,
          lastName: createForm.lastName,
          phone: createForm.phone,
          roleNames: createForm.roles,
          isActive: createForm.isActive,
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('User Created', `Account for ${createForm.email} created.`);
        setCreateUserModalOpen(false);
        setCreateForm({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          phone: '',
          roles: ['STAFF'],
          isActive: true,
        });
        loadUsersData();
      } else {
        toast.error('Creation Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Update Roles
  const handleUpdateRoles = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE_ROLES',
          userId: selectedUser.id,
          roleNames: selectedRoles,
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Roles Updated', `Assigned roles updated for ${selectedUser.email}.`);
        setEditRolesModalOpen(false);
        loadUsersData();
      } else {
        toast.error('Update Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !newPassword.trim()) {
      toast.error('Required', 'Please enter a new password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'RESET_PASSWORD',
          userId: selectedUser.id,
          password: newPassword.trim(),
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Password Reset', `Password updated for ${selectedUser.email}.`);
        setResetPasswordModalOpen(false);
        setNewPassword('');
      } else {
        toast.error('Reset Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle User Active Status
  const handleToggleStatus = async (userItem: UserItem) => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'TOGGLE_STATUS',
          userId: userItem.id,
          isActive: !userItem.isActive,
        }),
      });
      const resData = await res.json();
      if (resData.success) {
        toast.success('Status Updated', resData.message);
        loadUsersData();
      } else {
        toast.error('Failed', resData.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    }
  };

  // Filter Users
  const filteredUsers = (data?.users || []).filter((u) => {
    const query = search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      u.firstName.toLowerCase().includes(query) ||
      u.lastName.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.phone && u.phone.includes(query));

    const matchesRole = roleFilter === 'ALL' || u.roles.includes(roleFilter);
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && u.isActive) ||
      (statusFilter === 'INACTIVE' && !u.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleBadgeVariant = (roleName: string): 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'neutral' => {
    switch (roleName) {
      case 'SUPER_ADMIN':
        return 'error';
      case 'CHURCH_ADMIN':
        return 'primary';
      case 'PASTOR':
        return 'accent';
      case 'FINANCE_ADMIN':
        return 'success';
      case 'STAFF':
        return 'warning';
      default:
        return 'neutral';
    }
  };

  // Modules list for RBAC Matrix
  const permissionModules = [
    { title: 'Member Management', codePrefix: 'members.' },
    { title: 'Directory Access', codePrefix: 'directory.' },
    { title: 'Attendance & Check-in', codePrefix: 'attendance.', extraPrefix: 'checkin.' },
    { title: 'Giving & Financials', codePrefix: 'giving.' },
    { title: 'Events & Tickets', codePrefix: 'events.' },
    { title: 'Sermons & Livestream', codePrefix: 'sermons.', extraPrefix: 'livestream.' },
    { title: 'Groups & Ministries', codePrefix: 'groups.', extraPrefix: 'ministries.' },
    { title: 'Prayer Moderation', codePrefix: 'prayer.' },
    { title: 'Announcements', codePrefix: 'announcements.' },
    { title: 'Volunteers & Children', codePrefix: 'volunteers.', extraPrefix: 'children.' },
    { title: 'Website Builder', codePrefix: 'website.' },
    { title: 'Reports & Analytics', codePrefix: 'reports.' },
    { title: 'System & RBAC Users', codePrefix: 'users.', extraPrefix: 'settings.' },
    { title: 'Audit Compliance', codePrefix: 'audit.' },
  ];

  const systemRoleList = [
    'SUPER_ADMIN',
    'CHURCH_ADMIN',
    'PASTOR',
    'STAFF',
    'FINANCE_ADMIN',
    'MEDIA_ADMIN',
    'CHECKIN_OPERATOR',
    'MINISTRY_LEADER',
    'GROUP_LEADER',
    'MEMBER',
  ];

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading Users & RBAC console...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ACCESS CONTROL & SECURITY
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Users & Roles (RBAC)</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage staff accounts, assign granular role permissions, reset credentials, and inspect security matrices.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Button variant="outline" size="sm" onClick={loadUsersData} leftIcon={<RefreshCw size={16} />}>
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setCreateUserModalOpen(true)}
            leftIcon={<UserPlus size={16} />}
          >
            Create New User
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Registered Users"
          value={data?.users?.length?.toString() || '0'}
          subtitle="System user accounts"
          icon={<UsersIcon size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="Active System Users"
          value={(data?.users || []).filter((u) => u.isActive).length.toString()}
          subtitle="Enabled accounts"
          icon={<CheckCircle size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Defined System Roles"
          value={data?.roles?.length?.toString() || '11'}
          subtitle="RBAC role definitions"
          icon={<Shield size={24} style={{ color: '#9333ea' }} />}
        />
        <StatCard
          title="System Permissions"
          value={data?.allPermissions?.length?.toString() || '40+'}
          subtitle="Granular permission codes"
          icon={<Key size={24} style={{ color: '#0284c7' }} />}
        />
      </div>

      {/* Tabs Bar */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-subtle)',
          gap: '1rem',
          overflowX: 'auto',
        }}
      >
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'users' ? 700 : 500,
            color: activeTab === 'users' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'users' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <UsersIcon size={16} /> Users Roster ({filteredUsers.length})
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'roles' ? 700 : 500,
            color: activeTab === 'roles' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'roles' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <Shield size={16} /> System Roles Overview ({data?.roles?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'matrix' ? 700 : 500,
            color: activeTab === 'matrix' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'matrix' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <Sliders size={16} /> RBAC Permission Matrix
        </button>
      </div>

      {/* TAB 1: Users & Staff Roster */}
      {activeTab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Search and Filters */}
          <Card>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <Input
                placeholder="Search user by name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search size={16} />}
              />

              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Roles' },
                  ...systemRoleList.map((r) => ({ value: r, label: r })),
                ]}
              />

              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Account Statuses' },
                  { value: 'ACTIVE', label: 'Active Only' },
                  { value: 'INACTIVE', label: 'Inactive / Disabled Only' },
                ]}
              />
            </div>
          </Card>

          {/* User Data Table */}
          <Card style={{ padding: 0 }} className="overflow-hidden">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>User Name</th>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Email Address</th>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Phone</th>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Assigned Roles</th>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Last Login</th>
                    <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No user accounts found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((userItem) => (
                      <tr key={userItem.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>
                          {userItem.firstName} {userItem.lastName}
                        </td>
                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-primary)' }}>{userItem.email}</td>
                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                          {userItem.phone || '-'}
                        </td>

                        <td style={{ padding: '0.875rem 1rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                            {userItem.roles.length === 0 ? (
                              <Badge variant="neutral">None</Badge>
                            ) : (
                              userItem.roles.map((r) => (
                                <Badge key={r} variant={getRoleBadgeVariant(r)}>
                                  {r}
                                </Badge>
                              ))
                            )}
                          </div>
                        </td>

                        <td style={{ padding: '0.875rem 1rem' }}>
                          {userItem.isActive ? (
                            <Badge variant="success">Active</Badge>
                          ) : (
                            <Badge variant="error">Disabled</Badge>
                          )}
                        </td>

                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                          {userItem.lastLoginAt ? formatDate(userItem.lastLoginAt) : 'Never'}
                        </td>

                        <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.375rem' }}>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(userItem);
                                setSelectedRoles(userItem.roles);
                                setEditRolesModalOpen(true);
                              }}
                              leftIcon={<Edit size={14} />}
                            >
                              Roles
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(userItem);
                                setNewPassword('');
                                setResetPasswordModalOpen(true);
                              }}
                              leftIcon={<Lock size={14} />}
                            >
                              Password
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleStatus(userItem)}
                              style={{ color: userItem.isActive ? 'var(--error)' : 'var(--success)' }}
                            >
                              {userItem.isActive ? 'Disable' : 'Enable'}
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
        </div>
      )}

      {/* TAB 2: System Roles Overview */}
      {activeTab === 'roles' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {(data?.roles || []).map((role) => {
            const defaultPerms = data?.roleDefaultPermissions?.[role.name] || [];
            return (
              <Card key={role.id}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{role.displayName}</h3>
                    <Badge variant={getRoleBadgeVariant(role.name)}>{role.name}</Badge>
                  </div>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', minHeight: '2.5rem' }}>
                    {role.description || 'System access role definition.'}
                  </p>

                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Default Permissions ({defaultPerms.length})
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginTop: '0.5rem' }}>
                      {role.name === 'SUPER_ADMIN' ? (
                        <Badge variant="error">Full Unrestricted Access (*)</Badge>
                      ) : defaultPerms.length === 0 ? (
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>No default permissions assigned.</span>
                      ) : (
                        defaultPerms.slice(0, 6).map((p) => (
                          <span
                            key={p}
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              padding: '0.15rem 0.5rem',
                              borderRadius: '4px',
                              fontFamily: 'monospace',
                              fontSize: '0.75rem',
                            }}
                          >
                            {p}
                          </span>
                        ))
                      )}
                      {defaultPerms.length > 6 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          +{defaultPerms.length - 6} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* TAB 3: RBAC Permission Matrix */}
      {activeTab === 'matrix' && (
        <Card style={{ padding: 0 }} className="overflow-hidden">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>Permission Module</th>
                  {systemRoleList.map((r) => (
                    <th key={r} style={{ padding: '0.875rem 0.5rem', textAlign: 'center', fontWeight: 700, fontSize: '0.75rem' }}>
                      {r.replace('_', ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {permissionModules.map((mod) => (
                  <tr key={mod.title} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {mod.title}
                    </td>

                    {systemRoleList.map((roleName) => {
                      const perms = data?.roleDefaultPermissions?.[roleName] || [];
                      const hasPerm =
                        roleName === 'SUPER_ADMIN' ||
                        perms.some((p) => p.startsWith(mod.codePrefix) || (mod.extraPrefix && p.startsWith(mod.extraPrefix)));

                      return (
                        <td key={roleName} style={{ padding: '0.875rem 0.5rem', textAlign: 'center' }}>
                          {hasPerm ? (
                            <CheckCircle size={18} style={{ color: '#16a34a', margin: '0 auto' }} />
                          ) : (
                            <Minus size={18} style={{ color: 'var(--border-subtle)', margin: '0 auto' }} />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal 1: Create New User */}
      <Modal
        isOpen={createUserModalOpen}
        onClose={() => setCreateUserModalOpen(false)}
        title="Create New System User"
      >
        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <Input
              label="First Name *"
              value={createForm.firstName}
              onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name *"
              value={createForm.lastName}
              onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
              required
            />
          </div>

          <Input
            label="Email Address *"
            type="email"
            placeholder="user@church.org"
            value={createForm.email}
            onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
            required
          />

          <Input
            label="Initial Password *"
            type="password"
            placeholder="At least 6 characters"
            value={createForm.password}
            onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
            required
          />

          <Input
            label="Phone Number"
            placeholder="+1 (555) 000-0000"
            value={createForm.phone}
            onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
          />

          <div>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Assign Roles
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem' }}>
              {systemRoleList.map((rName) => (
                <label key={rName} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem' }}>
                  <input
                    type="checkbox"
                    checked={createForm.roles.includes(rName)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCreateForm({ ...createForm, roles: [...createForm.roles, rName] });
                      } else {
                        setCreateForm({ ...createForm, roles: createForm.roles.filter((r) => r !== rName) });
                      }
                    }}
                  />
                  {rName}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <Button variant="outline" type="button" onClick={() => setCreateUserModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Edit Roles */}
      {selectedUser && (
        <Modal
          isOpen={editRolesModalOpen}
          onClose={() => setEditRolesModalOpen(false)}
          title={`Manage Roles for ${selectedUser.firstName} ${selectedUser.lastName}`}
        >
          <form onSubmit={handleUpdateRoles} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Select the system roles to assign to user <strong>{selectedUser.email}</strong>.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
              {systemRoleList.map((rName) => (
                <label
                  key={rName}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.625rem 0.75rem',
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: '6px',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(rName)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedRoles([...selectedRoles, rName]);
                      } else {
                        setSelectedRoles(selectedRoles.filter((r) => r !== rName));
                      }
                    }}
                  />
                  {rName}
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button variant="outline" type="button" onClick={() => setEditRolesModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Assigned Roles'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal 3: Reset Password */}
      {selectedUser && (
        <Modal
          isOpen={resetPasswordModalOpen}
          onClose={() => setResetPasswordModalOpen(false)}
          title={`Reset Password for ${selectedUser.firstName} ${selectedUser.lastName}`}
        >
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Enter a new secure password for <strong>{selectedUser.email}</strong>.
            </p>

            <Input
              label="New Password *"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="outline" type="button" onClick={() => setResetPasswordModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Resetting...' : 'Reset Password'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
