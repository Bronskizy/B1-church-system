'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';
import { Baby, Shield, CheckCircle2, AlertTriangle, Key, Search, UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function AdminChildrenPage() {
  const [children, setChildren] = useState<any[]>([]);
  const [activeCheckins, setActiveCheckins] = useState<any[]>([]);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedCheckin, setSelectedCheckin] = useState<any>(null);
  const [pickupCode, setPickupCode] = useState('');
  const [pickupPerson, setPickupPerson] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const toast = useToast();

  const loadData = () => {
    fetch('/api/children')
      .then((res) => res.json())
      .then((d) => {
        setChildren(d.data?.children || []);
        setActiveCheckins(d.data?.activeCheckins || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerifyCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupCode || !pickupPerson) return;

    setIsVerifying(true);
    try {
      const res = await fetch('/api/children', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CHECKOUT',
          checkinSessionId: selectedCheckin.id,
          pickupSecurityCode: pickupCode.trim(),
          authorizedPickupPerson: pickupPerson.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Pickup Verified', `Security code verified. Child released to ${pickupPerson}.`);
        setCheckoutModalOpen(false);
        setPickupCode('');
        setPickupPerson('');
        loadData();
      } else {
        toast.error('Verification Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            CHILD SAFETY & SECURITY
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Children's Ministry Console</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Monitor active classroom rosters, medical alerts, and securely verify authorized guardian pickups.
          </p>
        </div>

        <Link href="/checkin">
          <Button variant="accent" size="sm" leftIcon={<UserCheck size={16} />}>
            Open Check-In Kiosk
          </Button>
        </Link>
      </div>

      {/* Active Classroom Check-in Sessions */}
      <Card className="p-0 overflow-hidden">
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Active Child Check-Ins ({activeCheckins.length})</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Children currently in nursery and classrooms</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Child</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Security Code</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Classroom</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Medical Alerts</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Checked In</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600, textAlign: 'right' }}>Security Checkout</th>
              </tr>
            </thead>
            <tbody>
              {activeCheckins.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No children currently checked in.
                  </td>
                </tr>
              ) : (
                activeCheckins.map((chk) => (
                  <tr key={chk.id} style={{ borderBottom: '1px solid var(--border-subtle)' }} className="hover:bg-[var(--bg-subtle)]">
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <strong style={{ fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                        {chk.member?.firstName} {chk.member?.lastName}
                      </strong>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ padding: '0.25rem 0.625rem', backgroundColor: '#1E293B', color: '#F59E0B', borderRadius: 'var(--radius-sm)', fontWeight: 800, fontFamily: 'monospace' }}>
                        {chk.securityCode}
                      </span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>{chk.classroom || "Children's Church"}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      {chk.member?.childProfile?.allergyNotes ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--error)', fontSize: '0.75rem', fontWeight: 700 }}>
                          <AlertTriangle size={14} />
                          <span>{chk.member.childProfile.allergyNotes}</span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>No known allergies</span>
                      )}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)' }}>{formatDate(chk.createdAt)}</td>
                    <td style={{ padding: '0.875rem 1rem', textAlign: 'right' }}>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSelectedCheckin(chk);
                          setCheckoutModalOpen(true);
                        }}
                      >
                        Verify Pickup
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Children Permanent Health & Safety Roster */}
      <Card className="p-0 overflow-hidden">
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Children Health & Emergency Profile Roster</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Child Name</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Medical Notes</th>
                <th style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>Authorized Pickups</th>
              </tr>
            </thead>
            <tbody>
              {children.map((ch) => (
                <tr key={ch.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '1rem', fontWeight: 700 }}>{ch.member?.firstName} {ch.member?.lastName}</td>
                  <td style={{ padding: '1rem', color: ch.allergyNotes ? 'var(--error)' : 'var(--text-muted)' }}>
                    {ch.allergyNotes || 'None'}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {ch.authorizedPickups?.map((p: any) => `${p.name} (${p.relationship})`).join(', ') || 'Parents'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Checkout Verification Modal */}
      {selectedCheckin && (
        <Modal
          isOpen={checkoutModalOpen}
          onClose={() => setCheckoutModalOpen(false)}
          title={`Secure Child Release: ${selectedCheckin.member?.firstName}`}
          maxWidth="sm"
        >
          <form onSubmit={handleVerifyCheckout}>
            <div style={{ padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Required Child Tag Code
              </span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--brand-primary)', fontFamily: 'monospace', letterSpacing: '0.05em' }}>
                {selectedCheckin.securityCode}
              </h2>
            </div>

            <Input
              label="Enter Guardian Claim PIN Code *"
              placeholder="e.g. B1-892"
              value={pickupCode}
              onChange={(e) => setPickupCode(e.target.value.toUpperCase())}
              required
            />

            <Input
              label="Authorized Guardian Name *"
              placeholder="e.g. James Miller"
              value={pickupPerson}
              onChange={(e) => setPickupPerson(e.target.value)}
              required
            />

            <Button variant="accent" size="lg" type="submit" isLoading={isVerifying} className="w-full mt-4" leftIcon={<Shield size={18} />}>
              Verify & Complete Checkout
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
