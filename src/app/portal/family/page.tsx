'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { Users, UserPlus, Baby, Shield, AlertTriangle } from 'lucide-react';

export default function MemberFamilyPage() {
  const [member, setMember] = useState<any>(null);
  const [family, setFamily] = useState<any>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [allergies, setAllergies] = useState('');
  const toast = useToast();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((d) => {
        if (d.user?.memberId) {
          fetch(`/api/members/${d.user.memberId}`)
            .then((r) => r.json())
            .then((m) => {
              setMember(m.data);
              if (m.data?.familyMemberships?.length > 0) {
                setFamily(m.data.familyMemberships[0].family);
              }
            });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Family Unit & Relationships</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Manage family members linked to your household for Sunday express check-in and child security tags.
          </p>
        </div>
      </div>

      {family ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ padding: '0.625rem', backgroundColor: 'var(--brand-primary-light)', color: 'var(--brand-primary)', borderRadius: 'var(--radius-md)' }}>
                  <Users size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{family.name}</h3>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{family.address || 'Address on file'}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {family.members?.map((fm: any) => (
                <div
                  key={fm.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Avatar name={`${fm.member.firstName} ${fm.member.lastName}`} src={fm.member.profilePictureUrl} size="md" />
                    <div>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
                        {fm.member.firstName} {fm.member.lastName}
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                        {fm.member.email || fm.member.phone || 'Child record'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Badge variant={fm.roleInFamily === 'HEAD' ? 'primary' : fm.roleInFamily === 'CHILD' ? 'accent' : 'neutral'}>
                      {fm.roleInFamily}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <Card className="text-center p-8">
          <Users size={36} color="var(--text-muted)" className="mx-auto mb-3" />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>No Family Unit Linked Yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Contact the church office or administration to connect spouse and children to your household.
          </p>
        </Card>
      )}
    </div>
  );
}
