'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatDate } from '@/lib/utils';
import { convertToCsv } from '@/lib/export/csv';
import { HeartHandshake, Download, Plus, DollarSign, ShieldCheck } from 'lucide-react';

export default function AdminGivingPage() {
  const [givingData, setGivingData] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    fundId: '',
    amount: 10000,
    currency: 'TZS',
    donorName: '',
    donorEmail: '',
    paymentMethod: 'CASH',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const loadData = () => {
    fetch('/api/giving')
      .then((res) => res.json())
      .then((d) => {
        setGivingData(d.data || null);
        if (d.data?.funds?.length > 0 && !formData.fundId) {
          setFormData((prev) => ({ ...prev, fundId: d.data.funds[0].id }));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleManualEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fundId || !formData.amount) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/giving', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          paymentGateway: 'MANUAL',
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Donation Recorded', `Receipt #${data.data.receiptNumber} issued!`);
        setModalOpen(false);
        loadData();
      } else {
        toast.error('Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const csvContent = convertToCsv(givingData?.donations || [], [
      { key: 'receiptNumber', label: 'Receipt #' },
      { key: 'currency', label: 'Currency', format: (v) => v || 'USD' },
      { key: 'amount', label: 'Amount', format: (v, item) => `${item?.currency || 'USD'} ${v}` },
      { key: 'fund.name', label: 'Fund' },
      { key: 'paymentMethod', label: 'Method' },
      { key: 'paymentGateway', label: 'Gateway' },
      { key: 'transactionRef', label: 'Transaction Ref' },
      { key: 'createdAt', label: 'Date' },
    ]);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_giving_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Exported', 'Financial records CSV downloaded.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            STEWARDSHIP & FINANCE
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Financial Ledger & Giving</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Review donations, fund allocations, generate tax statements, and record manual check/cash entries.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" size="sm" onClick={handleExportCsv} leftIcon={<Download size={16} />}>
            Export Ledger CSV
          </Button>
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} leftIcon={<Plus size={16} />}>
            Record Manual Gift
          </Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Contributions (YTD)"
          value={
            givingData?.stats?.totalsByCurrency?.length > 0
              ? givingData.stats.totalsByCurrency.map((item: any) => formatCurrency(item.totalGiven, item.currency)).join(' • ')
              : formatCurrency(givingData?.stats?.totalGiven || 0)
          }
          icon={<DollarSign size={20} />}
          subtitle="Processed volume"
        />
        <StatCard
          title="Total Gifts Recorded"
          value={givingData?.stats?.count || 0}
          icon={<HeartHandshake size={20} />}
          subtitle="Receipts issued"
        />
      </div>

      {/* Financial Transactions Table */}
      <Card className="p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Donor</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Fund</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Receipt #</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Method / Gateway</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {givingData?.donations?.map((don: any) => (
                <tr key={don.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {don.isAnonymous ? 'Anonymous' : (don.member ? `${don.member.firstName} ${don.member.lastName}` : (don.guestName || 'Online Giver'))}
                  </td>
                  <td style={{ padding: '1rem' }}>{don.fund?.name}</td>
                  <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{don.receiptNumber}</td>
                  <td style={{ padding: '1rem' }}>
                    <Badge variant="neutral" size="sm">{don.paymentMethod} • {don.paymentGateway}</Badge>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{formatDate(don.createdAt)}</td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)', fontSize: '1rem' }}>
                    {formatCurrency(don.amount, don.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Manual Entry Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Manual Gift (Cash / Check)" maxWidth="md">
        <form onSubmit={handleManualEntry}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                Currency *
              </label>
              <Select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                options={[
                  { value: 'TZS', label: 'TZS - Tanzanian Shilling' },
                  { value: 'USD', label: 'USD - US Dollar' },
                  { value: 'KES', label: 'KES - Kenyan Shilling' },
                  { value: 'UGX', label: 'UGX - Ugandan Shilling' },
                  { value: 'EUR', label: 'EUR - Euro' },
                  { value: 'GBP', label: 'GBP - British Pound' },
                ]}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                Fund *
              </label>
              <Select
                value={formData.fundId}
                onChange={(e) => setFormData({ ...formData, fundId: e.target.value })}
                options={givingData?.funds?.map((f: any) => ({ value: f.id, label: f.name })) || []}
              />
            </div>
          </div>

          <Input
            label={`Donation Amount (${formData.currency}) *`}
            type="number"
            min="1"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Donor Name"
              placeholder="e.g. Eleanor Vance"
              value={formData.donorName}
              onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
            />
            <Input
              label="Donor Email"
              type="email"
              placeholder="e.g. eleanor@example.com"
              value={formData.donorEmail}
              onChange={(e) => setFormData({ ...formData, donorEmail: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              Payment Method
            </label>
            <Select
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              options={[
                { value: 'CASH', label: 'Cash' },
                { value: 'CHECK', label: 'Check' },
                { value: 'BANK', label: 'Direct Bank Deposit' },
              ]}
            />
          </div>

          <Button variant="primary" size="lg" type="submit" isLoading={isSubmitting} className="w-full mt-2">
            Record Gift & Generate Receipt
          </Button>
        </form>
      </Modal>
    </div>
  );
}
