'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatCurrency } from '@/lib/utils';
import { convertToCsv } from '@/lib/export/csv';
import { generateExecutiveReportHTML } from '@/lib/export/pdf';
import {
  FileBarChart,
  Download,
  Printer,
  Users,
  DollarSign,
  UserCheck,
  PieChart,
  Calendar,
  Filter,
  RefreshCw,
  HeartHandshake,
  Baby,
} from 'lucide-react';

interface GivingLedgerItem {
  id: string;
  receiptNumber: string;
  donorName: string;
  donorEmail: string;
  fundName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionRef: string;
  status: string;
  createdAt: string;
}

interface AttendanceSessionItem {
  id: string;
  sessionDate: string;
  serviceName: string;
  campusName: string;
  adultCount: number;
  childCount: number;
  visitorCount: number;
  totalCount: number;
  topic: string | null;
}

interface ReportsApiResponse {
  church: {
    name: string;
    currency: string;
    timezone: string;
  };
  kpis: {
    totalMembers: number;
    activeMembers: number;
    prospectMembers: number;
    inactiveMembers: number;
    totalGiven: number;
    donationsCount: number;
    averageDonation: number;
    totalAttendanceCount: number;
    totalSessionsCount: number;
    avgAttendance: number;
    adultsTotal: number;
    childrenTotal: number;
    visitorsTotal: number;
    eventsCount: number;
    groupsCount: number;
    volunteersCount: number;
  };
  givingDistribution: Array<{
    fundId: string;
    name: string;
    amount: number;
    count: number;
    percentage: string;
  }>;
  givingLedger: GivingLedgerItem[];
  attendanceSessions: AttendanceSessionItem[];
  demographics: {
    gender: Array<{ gender: string; count: number }>;
    maritalStatus: Array<{ status: string; count: number }>;
    membershipStatus: Array<{ status: string; count: number }>;
  };
}

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportsApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'giving' | 'attendance' | 'demographics'>('overview');

  // Filter params
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [campusId, setCampusId] = useState<string>('ALL');
  const [campuses, setCampuses] = useState<Array<{ id: string; name: string }>>([]);

  const toast = useToast();

  const loadReportsData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    if (campusId && campusId !== 'ALL') params.set('campusId', campusId);

    fetch(`/api/reports?${params.toString()}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && resData.data) {
          setData(resData.data);
        } else {
          toast.error('Failed to load report data', resData.message);
        }
      })
      .catch((err) => toast.error('Network Error', err.message))
      .finally(() => setLoading(false));
  }, [startDate, endDate, campusId, toast]);

  useEffect(() => {
    loadReportsData();
    // Load campuses list for filter dropdown
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.data?.campuses) {
          setCampuses(d.data.campuses);
        }
      })
      .catch(() => {});
  }, [loadReportsData]);

  // Export CSV based on active tab
  const handleExportCsv = () => {
    if (!data) {
      toast.error('Export Failed', 'No report data available to export.');
      return;
    }

    let csvContent = '';
    let fileName = `report_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (activeTab === 'giving') {
      csvContent = convertToCsv(data.givingLedger, [
        { key: 'receiptNumber', label: 'Receipt Number' },
        { key: 'createdAt', label: 'Date', format: (val) => formatDate(val) },
        { key: 'donorName', label: 'Donor Name' },
        { key: 'donorEmail', label: 'Donor Email' },
        { key: 'fundName', label: 'Fund' },
        { key: 'paymentMethod', label: 'Payment Method' },
        { key: 'amount', label: 'Amount', format: (val) => `${data.church.currency} ${val.toFixed(2)}` },
        { key: 'status', label: 'Status' },
        { key: 'transactionRef', label: 'Transaction Ref' },
      ]);
    } else if (activeTab === 'attendance') {
      csvContent = convertToCsv(data.attendanceSessions, [
        { key: 'sessionDate', label: 'Date', format: (val) => formatDate(val) },
        { key: 'serviceName', label: 'Service Name' },
        { key: 'campusName', label: 'Campus' },
        { key: 'adultCount', label: 'Adults' },
        { key: 'childCount', label: 'Children' },
        { key: 'visitorCount', label: 'Visitors' },
        { key: 'totalCount', label: 'Total Attendance' },
        { key: 'topic', label: 'Topic / Notes' },
      ]);
    } else {
      // General KPI Export
      const exportItems = [
        { Metric: 'Total Members', Count: data.kpis.totalMembers },
        { Metric: 'Active Members', Count: data.kpis.activeMembers },
        { Metric: 'Prospect Members', Count: data.kpis.prospectMembers },
        { Metric: 'Total Financial Giving', Count: `${data.church.currency} ${data.kpis.totalGiven.toFixed(2)}` },
        { Metric: 'Donations Count', Count: data.kpis.donationsCount },
        { Metric: 'Average Donation', Count: `${data.church.currency} ${data.kpis.averageDonation.toFixed(2)}` },
        { Metric: 'Total Attendance Count', Count: data.kpis.totalAttendanceCount },
        { Metric: 'Average Session Attendance', Count: data.kpis.avgAttendance },
        { Metric: 'Adults Attendance Total', Count: data.kpis.adultsTotal },
        { Metric: 'Children Attendance Total', Count: data.kpis.childrenTotal },
        { Metric: 'Visitors Attendance Total', Count: data.kpis.visitorsTotal },
      ];
      csvContent = convertToCsv(exportItems, [
        { key: 'Metric', label: 'Report Metric' },
        { key: 'Count', label: 'Value' },
      ]);
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV Exported', `Downloaded ${fileName}.`);
  };

  // Print Executive PDF Report Window
  const handlePrintExecutiveReport = () => {
    if (!data) return;

    const htmlContent = generateExecutiveReportHTML({
      churchName: data.church.name,
      generatedAt: new Date().toLocaleDateString('en-US', { dateStyle: 'medium' }),
      dateRange: startDate || endDate ? `${startDate || 'Beginning'} to ${endDate || 'Present'}` : 'All Time',
      totalMembers: data.kpis.totalMembers,
      activeMembers: data.kpis.activeMembers,
      totalGiven: data.kpis.totalGiven,
      currency: data.church.currency,
      attendanceSessionsCount: data.kpis.totalSessionsCount,
      totalAttendanceCount: data.kpis.totalAttendanceCount,
      givingDistribution: data.givingDistribution.map((g) => ({ name: g.name, amount: g.amount })),
      recentAttendance: data.attendanceSessions.slice(0, 15).map((att) => ({
        date: formatDate(att.sessionDate),
        serviceName: att.serviceName,
        adults: att.adultCount,
        children: att.childCount,
        visitors: att.visitorCount,
        total: att.totalCount,
      })),
    });

    const printWin = window.open('', '_blank');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        printWin.print();
      }, 500);
    } else {
      toast.error('Print Error', 'Pop-up blocked. Please allow pop-ups to print reports.');
    }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading Reports & Analytics Console...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ANALYTICS & EXECUTIVE REPORTING
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Reports & Data Export</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Generate executive summaries, financial ledgers, attendance metrics, and export data in CSV/PDF format.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Button variant="outline" size="sm" onClick={loadReportsData} leftIcon={<RefreshCw size={16} />}>
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCsv} leftIcon={<Download size={16} />}>
            Export CSV
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrintExecutiveReport} leftIcon={<Printer size={16} />}>
            Print Executive Report
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <Filter size={16} /> Report Parameters & Filters
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <Input
              type="date"
              label="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />

            <Input
              type="date"
              label="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />

            <Select
              label="Filter Campus"
              value={campusId}
              onChange={(e) => setCampusId(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Campuses' },
                ...campuses.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Members"
          value={data?.kpis?.totalMembers?.toLocaleString() || '0'}
          subtitle={`Active: ${data?.kpis?.activeMembers || 0} (${data?.kpis?.prospectMembers || 0} Prospects)`}
          icon={<Users size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="Total Financial Giving"
          value={`${data?.church?.currency || 'USD'} ${(data?.kpis?.totalGiven || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          subtitle={`${data?.kpis?.donationsCount || 0} Completed gifts`}
          icon={<DollarSign size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Avg Worship Attendance"
          value={data?.kpis?.avgAttendance?.toLocaleString() || '0'}
          subtitle={`Across ${data?.kpis?.totalSessionsCount || 0} sessions`}
          icon={<UserCheck size={24} style={{ color: '#0284c7' }} />}
        />
        <StatCard
          title="Ministry Volunteers"
          value={data?.kpis?.volunteersCount?.toLocaleString() || '0'}
          subtitle={`Active Groups: ${data?.kpis?.groupsCount || 0}`}
          icon={<HeartHandshake size={24} style={{ color: '#9333ea' }} />}
        />
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-subtle)',
          gap: '1rem',
          overflowX: 'auto',
        }}
      >
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'overview' ? 700 : 500,
            color: activeTab === 'overview' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'overview' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <FileBarChart size={16} /> Executive Summary
        </button>

        <button
          onClick={() => setActiveTab('giving')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'giving' ? 700 : 500,
            color: activeTab === 'giving' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'giving' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <DollarSign size={16} /> Giving & Financial Ledger ({data?.givingLedger?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'attendance' ? 700 : 500,
            color: activeTab === 'attendance' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'attendance' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <UserCheck size={16} /> Worship Attendance ({data?.attendanceSessions?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('demographics')}
          style={{
            padding: '0.75rem 1rem',
            border: 'none',
            background: 'transparent',
            fontWeight: activeTab === 'demographics' ? 700 : 500,
            color: activeTab === 'demographics' ? 'var(--brand-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'demographics' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <PieChart size={16} /> Member Demographics
        </button>
      </div>

      {/* TAB 1: Executive Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Fund Distribution Table */}
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>
              Financial Giving Distribution by Fund
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Fund Name</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Gifts Count</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Percentage</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {!data?.givingDistribution || data.givingDistribution.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No giving records found in this period.
                      </td>
                    </tr>
                  ) : (
                    data.givingDistribution.map((fund) => (
                      <tr key={fund.fundId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>{fund.name}</td>
                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{fund.count} gifts</td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <Badge variant="primary">{fund.percentage}%</Badge>
                        </td>
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 700 }}>
                          {data.church.currency} {fund.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Recent Attendance Session Summary */}
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>
              Recent Worship Attendance Sessions
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Date</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Service Name</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Campus</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Adults</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Children</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Visitors</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}>Total Count</th>
                  </tr>
                </thead>
                <tbody>
                  {!data?.attendanceSessions || data.attendanceSessions.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No attendance sessions recorded.
                      </td>
                    </tr>
                  ) : (
                    data.attendanceSessions.slice(0, 10).map((att) => (
                      <tr key={att.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{formatDate(att.sessionDate)}</td>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>{att.serviceName}</td>
                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{att.campusName}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>{att.adultCount}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>{att.childCount}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>{att.visitorCount}</td>
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)' }}>
                          {att.totalCount}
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

      {/* TAB 2: Giving & Financial Ledger */}
      {activeTab === 'giving' && (
        <Card style={{ padding: 0 }} className="overflow-hidden">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Receipt #</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Date</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Donor</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Fund</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Method</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {!data?.givingLedger || data.givingLedger.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No giving transactions recorded.
                    </td>
                  </tr>
                ) : (
                  data.givingLedger.map((d) => (
                    <tr key={d.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '0.875rem 1rem', fontFamily: 'monospace', fontWeight: 700 }}>{d.receiptNumber}</td>
                      <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatDate(d.createdAt)}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600 }}>{d.donorName}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.donorEmail}</span>
                        </div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{d.fundName}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <Badge variant="neutral">{d.paymentMethod}</Badge>
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <Badge variant={d.status === 'COMPLETED' ? 'success' : 'warning'}>{d.status}</Badge>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)' }}>
                        {d.currency} {d.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 3: Worship Attendance */}
      {activeTab === 'attendance' && (
        <Card style={{ padding: 0 }} className="overflow-hidden">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Session Date</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Service Name</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Campus Venue</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Adults</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Children</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Visitors</th>
                  <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Total Count</th>
                </tr>
              </thead>
              <tbody>
                {!data?.attendanceSessions || data.attendanceSessions.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No attendance sessions recorded.
                    </td>
                  </tr>
                ) : (
                  data.attendanceSessions.map((att) => (
                    <tr key={att.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{formatDate(att.sessionDate)}</td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 700 }}>
                        {att.serviceName}
                        {att.topic && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>{att.topic}</div>}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{att.campusName}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>{att.adultCount}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>{att.childCount}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>{att.visitorCount}</td>
                      <td style={{ padding: '0.875rem 1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)' }}>
                        {att.totalCount}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: Member Demographics */}
      {activeTab === 'demographics' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {/* Gender Breakdown */}
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>Gender Demographics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(data?.demographics?.gender || []).map((g) => (
                <div key={g.gender} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontWeight: 600 }}>{g.gender}</span>
                  <Badge variant="primary">{g.count} members</Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Marital Status Breakdown */}
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>Marital Status Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(data?.demographics?.maritalStatus || []).map((m) => (
                <div key={m.status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontWeight: 600 }}>{m.status}</span>
                  <Badge variant="neutral">{m.count} members</Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Membership Status Breakdown */}
          <Card>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1rem' }}>Membership Status Roster</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(data?.demographics?.membershipStatus || []).map((ms) => (
                <div key={ms.status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontWeight: 600 }}>{ms.status}</span>
                  <Badge variant={ms.status === 'ACTIVE' ? 'success' : 'warning'}>{ms.count} members</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
