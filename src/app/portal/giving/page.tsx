'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HeartHandshake, Download, Printer, ShieldCheck, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function MemberGivingPage() {
  const [givingData, setGivingData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/giving?my=true')
      .then((res) => res.json())
      .then((d) => setGivingData(d.data || null))
      .catch(() => {});
  }, []);

  const handlePrintStatement = () => {
    window.print();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Giving History & Tax Statements</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            View your complete stewardship contributions and access official annual tax contribution receipts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" size="sm" onClick={handlePrintStatement} leftIcon={<Printer size={16} />}>
            Print Statement
          </Button>
          <Link href="/give">
            <Button variant="accent" size="sm" leftIcon={<HeartHandshake size={16} />}>
              Give Online
            </Button>
          </Link>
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
          icon={<HeartHandshake size={20} />}
          subtitle="Tax-deductible total"
        />
        <StatCard
          title="Total Gifts Recorded"
          value={givingData?.stats?.count || 0}
          icon={<ShieldCheck size={20} />}
          subtitle="Verified transactions"
        />
      </div>

      <Card>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          Contribution Records
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Fund</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Receipt #</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Payment Method</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: 600, textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {givingData?.donations?.map((don: any) => (
                <tr key={don.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{formatDate(don.createdAt)}</td>
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{don.fund?.name || 'General'}</td>
                  <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.8125rem' }}>{don.receiptNumber}</td>
                  <td style={{ padding: '1rem' }}>
                    <Badge variant="neutral" size="sm">{don.paymentMethod}</Badge>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Badge variant={don.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                      {don.status}
                    </Badge>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 800, color: 'var(--brand-primary)', fontSize: '1rem' }}>
                    {formatCurrency(don.amount, don.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
