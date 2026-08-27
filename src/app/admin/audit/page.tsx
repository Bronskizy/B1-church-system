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
import { convertToCsv } from '@/lib/export/csv';
import {
  Activity,
  Search,
  Download,
  Clock,
  User as UserIcon,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Database,
} from 'lucide-react';

interface AuditLogItem {
  id: string;
  churchId: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  ipAddress: string | null;
  detailsJson: string | null;
  createdAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string | null;
  } | null;
}

interface AuditDataResponse {
  auditLogs: AuditLogItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  stats: {
    totalLogs: number;
    logsLast24h: number;
    distinctUsersCount: number;
    availableEntities: string[];
    availableActions: string[];
  };
}

export default function AdminAuditPage() {
  const [data, setData] = useState<AuditDataResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [entityFilter, setEntityFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(20);

  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);

  const toast = useToast();

  const fetchAuditLogs = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (entityFilter && entityFilter !== 'ALL') params.set('entity', entityFilter);
    if (actionFilter && actionFilter !== 'ALL') params.set('action', actionFilter);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    params.set('page', page.toString());
    params.set('limit', limit.toString());

    fetch(`/api/audit?${params.toString()}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData(resData.data);
        } else {
          toast.error('Failed to load audit logs', resData.message);
        }
      })
      .catch((err) => {
        toast.error('Network Error', err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [search, entityFilter, actionFilter, startDate, endDate, page, limit, toast]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const handleResetFilters = () => {
    setSearch('');
    setEntityFilter('ALL');
    setActionFilter('ALL');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleExportCsv = () => {
    if (!data?.auditLogs || data.auditLogs.length === 0) {
      toast.error('Export Failed', 'No audit logs available to export.');
      return;
    }

    const csvContent = convertToCsv(data.auditLogs, [
      { key: 'createdAt', label: 'Timestamp', format: (val) => formatDate(val) },
      {
        key: 'userEmail',
        label: 'Actor / User',
        format: (val, row) => (row.user ? `${row.user.firstName} ${row.user.lastName} (${row.user.email})` : val || 'System'),
      },
      { key: 'action', label: 'Action' },
      { key: 'entity', label: 'Entity' },
      { key: 'entityId', label: 'Entity ID' },
      { key: 'ipAddress', label: 'IP Address' },
      { key: 'detailsJson', label: 'Details JSON' },
    ]);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Export Successful', 'Audit log CSV file downloaded.');
  };

  const getActionBadgeVariant = (action: string): 'success' | 'primary' | 'error' | 'warning' | 'neutral' => {
    const actUpper = action.toUpperCase();
    if (actUpper.includes('CREATE') || actUpper.includes('ADD') || actUpper.includes('REGISTER')) return 'success';
    if (actUpper.includes('UPDATE') || actUpper.includes('EDIT') || actUpper.includes('MODIFY')) return 'primary';
    if (actUpper.includes('DELETE') || actUpper.includes('REMOVE') || actUpper.includes('REVOKE')) return 'error';
    if (actUpper.includes('LOGIN') || actUpper.includes('AUTH')) return 'warning';
    return 'neutral';
  };

  const parseDetailsJson = (detailsJson: string | null) => {
    if (!detailsJson) return null;
    try {
      return JSON.parse(detailsJson);
    } catch {
      return detailsJson;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            SYSTEM AUDIT & COMPLIANCE
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Audit Logs & Activity</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Monitor user actions, security events, administrative changes, and system compliance logs.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Button variant="outline" size="sm" onClick={fetchAuditLogs} leftIcon={<RefreshCw size={16} />}>
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={handleExportCsv} leftIcon={<Download size={16} />}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Audit Logs"
          value={data?.stats?.totalLogs?.toLocaleString() || '0'}
          subtitle="Lifetime system logs"
          icon={<Activity size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="24-Hour Logs"
          value={data?.stats?.logsLast24h?.toLocaleString() || '0'}
          subtitle="Recorded past 24 hrs"
          icon={<Clock size={24} style={{ color: '#0284c7' }} />}
        />
        <StatCard
          title="Active System Actors"
          value={data?.stats?.distinctUsersCount?.toLocaleString() || '0'}
          subtitle="Users taking actions"
          icon={<UserIcon size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Tracked Entities"
          value={data?.stats?.availableEntities?.length?.toLocaleString() || '0'}
          subtitle="Entity models audited"
          icon={<Database size={24} style={{ color: '#9333ea' }} />}
        />
      </div>

      {/* Filter & Search Bar */}
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>
            <SlidersHorizontal size={16} /> Filter Audit Records
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <Input
              placeholder="Search email, action, entity, IP..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              leftIcon={<Search size={16} />}
            />

            <Select
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'ALL', label: 'All Entities' },
                ...(data?.stats?.availableEntities || []).map((ent) => ({
                  value: ent,
                  label: ent,
                })),
              ]}
            />

            <Select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'ALL', label: 'All Actions' },
                ...(data?.stats?.availableActions || []).map((act) => ({
                  value: act,
                  label: act,
                })),
              ]}
            />

            <Input
              type="date"
              placeholder="Start Date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
            />

            <Input
              type="date"
              placeholder="End Date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {(search || entityFilter !== 'ALL' || actionFilter !== 'ALL' || startDate || endDate) && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Audit Log Table */}
      <Card style={{ padding: 0 }} className="overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Timestamp</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Actor / User</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Action</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Entity</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Target / Entity ID</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>IP Address</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Details</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading audit records...
                  </td>
                </tr>
              ) : !data?.auditLogs || data.auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No audit log records found matching your filters.
                  </td>
                </tr>
              ) : (
                data.auditLogs.map((log) => (
                  <tr
                    key={log.id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '0.875rem 1rem', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                      {formatDate(log.createdAt)}
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      {log.user ? (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {log.user.firstName} {log.user.lastName}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.user.email}</span>
                        </div>
                      ) : log.userEmail ? (
                        <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{log.userEmail}</span>
                      ) : (
                        <Badge variant="neutral">System</Badge>
                      )}
                    </td>

                    <td style={{ padding: '0.875rem 1rem' }}>
                      <Badge variant={getActionBadgeVariant(log.action)}>{log.action}</Badge>
                    </td>

                    <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>
                      <span
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontFamily: 'monospace',
                          fontSize: '0.8125rem',
                        }}
                      >
                        {log.entity}
                      </span>
                    </td>

                    <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {log.entityId || '-'}
                    </td>

                    <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {log.ipAddress || '-'}
                    </td>

                    <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedLog(log);
                          setDetailModalOpen(true);
                        }}
                        leftIcon={<Eye size={14} />}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {data?.pagination && data.pagination.totalPages > 0 && (
          <div
            style={{
              padding: '1rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid var(--border-subtle)',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              <span>
                Showing Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total records)
              </span>

              <Select
                value={limit.toString()}
                onChange={(e) => {
                  setLimit(parseInt(e.target.value, 10));
                  setPage(1);
                }}
                options={[
                  { value: '10', label: '10 per page' },
                  { value: '20', label: '20 per page' },
                  { value: '50', label: '50 per page' },
                  { value: '100', label: '100 per page' },
                ]}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                leftIcon={<ChevronLeft size={16} />}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                rightIcon={<ChevronRight size={16} />}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Detail Modal */}
      {selectedLog && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title={`Audit Record #${selectedLog.id}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                padding: '1rem',
                borderRadius: '8px',
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Action</span>
                <div style={{ marginTop: '0.25rem' }}>
                  <Badge variant={getActionBadgeVariant(selectedLog.action)}>{selectedLog.action}</Badge>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Entity</span>
                <div style={{ marginTop: '0.25rem', fontWeight: 700 }}>{selectedLog.entity}</div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Entity ID</span>
                <div style={{ marginTop: '0.25rem', fontFamily: 'monospace', fontSize: '0.875rem' }}>{selectedLog.entityId || 'N/A'}</div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Timestamp</span>
                <div style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>{formatDate(selectedLog.createdAt)}</div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Actor / Email</span>
                <div style={{ marginTop: '0.25rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  {selectedLog.user ? `${selectedLog.user.firstName} ${selectedLog.user.lastName} (${selectedLog.user.email})` : selectedLog.userEmail || 'System'}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>IP Address</span>
                <div style={{ marginTop: '0.25rem', fontFamily: 'monospace', fontSize: '0.875rem' }}>{selectedLog.ipAddress || 'N/A'}</div>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>Payload / JSON Details</h4>
              {selectedLog.detailsJson ? (
                <pre
                  style={{
                    backgroundColor: '#1e293b',
                    color: '#e2e8f0',
                    padding: '1rem',
                    borderRadius: '8px',
                    fontSize: '0.8125rem',
                    overflowX: 'auto',
                    maxHeight: '350px',
                    fontFamily: 'Consolas, Monaco, "Andale Mono", monospace',
                  }}
                >
                  {JSON.stringify(parseDetailsJson(selectedLog.detailsJson), null, 2)}
                </pre>
              ) : (
                <div style={{ padding: '1.5rem', textAlign: 'center', backgroundColor: 'var(--bg-subtle)', borderRadius: '8px', color: 'var(--text-muted)' }}>
                  No extra JSON details recorded for this audit entry.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button variant="outline" onClick={() => setDetailModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
