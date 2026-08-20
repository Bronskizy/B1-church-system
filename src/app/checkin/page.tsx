'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  Church,
  Search,
  Users,
  Baby,
  ShieldCheck,
  CheckCircle2,
  Printer,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

export default function CheckinKioskPage() {
  const [step, setStep] = useState<'SERVICE' | 'SEARCH' | 'ROSTER' | 'CONFIRMATION'>('SERVICE');
  const [services, setServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [familyResults, setFamilyResults] = useState<any[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<any>(null);
  const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(new Set());
  const [securityBadge, setSecurityBadge] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/attendance')
      .then((res) => res.json())
      .then((d) => {
        if (d.data?.services) {
          setServices(d.data.services);
          if (d.data.services.length > 0) setSelectedService(d.data.services[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(`/api/checkin?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.success) {
        setFamilyResults(data.data || []);
        if (data.data.length === 1) {
          // Auto select if single match
          handleSelectFamily(data.data[0]);
        }
      } else {
        toast.error('Search Error', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectFamily = (family: any) => {
    setSelectedFamily(family);
    // Auto select all children by default
    const childIds = new Set<string>();
    family.members.forEach((m: any) => {
      if (m.isChild) childIds.add(m.id);
    });
    setSelectedMemberIds(childIds.size > 0 ? childIds : new Set(family.members.map((m: any) => m.id)));
    setStep('ROSTER');
  };

  const toggleMemberSelection = (id: string) => {
    const updated = new Set(selectedMemberIds);
    if (updated.has(id)) updated.delete(id);
    else updated.add(id);
    setSelectedMemberIds(updated);
  };

  const handleCommitCheckin = async () => {
    if (selectedMemberIds.size === 0) {
      toast.error('Selection Required', 'Please select at least one family member to check in.');
      return;
    }

    setIsSubmitting(true);
    try {
      const checkedInMembers = selectedFamily.members
        .filter((m: any) => selectedMemberIds.has(m.id))
        .map((m: any) => ({
          memberId: m.id,
          isChild: m.isChild,
          classroom: m.isChild ? "Children's Church Room" : 'Main Sanctuary',
        }));

      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService.id,
          familyId: selectedFamily.familyId,
          checkedInMembers,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSecurityBadge(data.data);
        setStep('CONFIRMATION');
        toast.success('Check-in Complete', 'Security code generated!');
      } else {
        toast.error('Check-in Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetKiosk = () => {
    setStep('SERVICE');
    setSearchQuery('');
    setFamilyResults([]);
    setSelectedFamily(null);
    setSelectedMemberIds(new Set());
    setSecurityBadge(null);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0A0F1D',
        color: '#F8FAFC',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Kiosk Top Bar */}
      <header
        style={{
          padding: '1.25rem 2rem',
          backgroundColor: '#111827',
          borderBottom: '1px solid #1F2937',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.625rem', backgroundColor: '#3B82F6', borderRadius: 'var(--radius-md)', color: '#FFFFFF' }}>
            <Church size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>Grace Express Check-In Kiosk</h1>
            <span style={{ fontSize: '0.75rem', color: '#F59E0B', fontWeight: 700 }}>
              TOUCHSCREEN OPTIMIZED (15-SECOND SELF-SERVICE)
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={resetKiosk}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#1F2937',
              color: '#CBD5E1',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '0.625rem 1rem',
              fontWeight: 600,
              fontSize: '0.8125rem',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={16} /> Reset
          </button>
          <Link href="/">
            <Button variant="ghost" size="sm" style={{ color: '#94A3B8' }}>
              Exit Kiosk
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Kiosk Body */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1.5rem' }}>
        <div style={{ width: '100%', maxWidth: '680px' }}>
          {/* STEP 1: SERVICE SELECTION */}
          {step === 'SERVICE' && (
            <div className="animate-fade-in">
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#3B82F6', textTransform: 'uppercase' }}>
                  STEP 1 OF 3
                </span>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF', marginTop: '0.25rem' }}>
                  Select Worship Service
                </h2>
                <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Tap your service time to proceed.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {services.map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => {
                      setSelectedService(svc);
                      setStep('SEARCH');
                    }}
                    style={{
                      padding: '1.5rem',
                      borderRadius: 'var(--radius-lg)',
                      backgroundColor: '#111827',
                      border: '2px solid #1F2937',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all var(--transition-fast)',
                    }}
                    className="hover:border-[#3B82F6] hover:bg-[#1E293B]"
                  >
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{svc.name}</h3>
                      <p style={{ fontSize: '0.875rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                        {svc.dayOfWeek} at {svc.time}
                      </p>
                    </div>
                    <ArrowRight size={24} color="#3B82F6" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: FAMILY SEARCH */}
          {step === 'SEARCH' && (
            <div className="animate-fade-in">
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#3B82F6', textTransform: 'uppercase' }}>
                  STEP 2 OF 3
                </span>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF', marginTop: '0.25rem' }}>
                  Find Your Family
                </h2>
                <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Enter your phone number or last name.</p>
              </div>

              <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <input
                  type="text"
                  placeholder="e.g. (555) 300-1122 or Miller"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  style={{
                    flex: 1,
                    padding: '1rem 1.25rem',
                    fontSize: '1.25rem',
                    borderRadius: 'var(--radius-lg)',
                    border: '2px solid #374151',
                    backgroundColor: '#111827',
                    color: '#FFFFFF',
                    outline: 'none',
                  }}
                />
                <Button variant="accent" size="lg" type="submit" isLoading={isSearching} style={{ padding: '0 2rem' }}>
                  Search
                </Button>
              </form>

              {/* Family Results */}
              {familyResults.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', color: '#94A3B8', fontWeight: 600 }}>Select Your Family Unit:</span>
                  {familyResults.map((fam, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectFamily(fam)}
                      style={{
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: '#111827',
                        border: '1px solid #1F2937',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                      className="hover:border-[#3B82F6]"
                    >
                      <div>
                        <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{fam.familyName}</h4>
                        <span style={{ fontSize: '0.8125rem', color: '#94A3B8' }}>
                          {fam.members.map((m: any) => m.name).join(', ')}
                        </span>
                      </div>
                      <ArrowRight size={20} color="#3B82F6" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: ROSTER SELECTION */}
          {step === 'ROSTER' && selectedFamily && (
            <div className="animate-fade-in">
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#3B82F6', textTransform: 'uppercase' }}>
                  STEP 3 OF 3
                </span>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF', marginTop: '0.25rem' }}>
                  {selectedFamily.familyName}
                </h2>
                <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Tap members attending today.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginBottom: '2rem' }}>
                {selectedFamily.members.map((member: any) => {
                  const isSelected = selectedMemberIds.has(member.id);
                  return (
                    <button
                      key={member.id}
                      onClick={() => toggleMemberSelection(member.id)}
                      style={{
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: isSelected ? '#1E3A8A' : '#111827',
                        border: `2px solid ${isSelected ? '#3B82F6' : '#1F2937'}`,
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: 'var(--radius-sm)',
                            border: '2px solid #FFFFFF',
                            backgroundColor: isSelected ? '#3B82F6' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {isSelected && <CheckCircle2 size={18} color="#FFFFFF" />}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <strong style={{ fontSize: '1.125rem' }}>{member.name}</strong>
                            {member.isChild ? (
                              <span style={{ padding: '0.125rem 0.5rem', backgroundColor: '#F59E0B', color: '#000', borderRadius: 'var(--radius-full)', fontSize: '0.6875rem', fontWeight: 800 }}>
                                CHILD
                              </span>
                            ) : (
                              <span style={{ padding: '0.125rem 0.5rem', backgroundColor: '#374151', color: '#E5E7EB', borderRadius: 'var(--radius-full)', fontSize: '0.6875rem', fontWeight: 600 }}>
                                ADULT
                              </span>
                            )}
                          </div>
                          {member.allergies && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginTop: '0.25rem', color: '#EF4444', fontSize: '0.75rem', fontWeight: 700 }}>
                              <AlertTriangle size={14} />
                              <span>Medical Alert: {member.allergies}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <Button variant="secondary" size="lg" onClick={() => setStep('SEARCH')} style={{ flex: 1 }}>
                  Back
                </Button>
                <Button
                  variant="accent"
                  size="lg"
                  onClick={handleCommitCheckin}
                  isLoading={isSubmitting}
                  style={{ flex: 2 }}
                >
                  Complete Check-In ({selectedMemberIds.size})
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMATION & PRINTABLE SECURITY TAG */}
          {step === 'CONFIRMATION' && securityBadge && (
            <div className="animate-fade-in" style={{ textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', padding: '1.25rem', backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10B981', borderRadius: 'var(--radius-full)', marginBottom: '1rem' }}>
                <CheckCircle2 size={48} />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF' }}>Check-In Confirmed!</h2>
              <p style={{ color: '#94A3B8', fontSize: '0.9375rem', marginTop: '0.25rem' }}>
                Welcome! Please present this security pickup claim code when picking up children.
              </p>

              {/* Security Claim Tag Card */}
              <div
                style={{
                  margin: '2rem auto',
                  padding: '2rem',
                  backgroundColor: '#1E293B',
                  borderRadius: 'var(--radius-xl)',
                  border: '2px dashed #F59E0B',
                  textAlign: 'center',
                  maxWidth: '460px',
                }}
              >
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#F59E0B', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  PARENT SECURITY CLAIM CODE
                </span>
                <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.1em', margin: '0.5rem 0' }}>
                  {securityBadge.securityCode}
                </h1>
                <div style={{ borderTop: '1px solid #334155', paddingTop: '1rem', marginTop: '1rem', fontSize: '0.875rem', color: '#94A3B8' }}>
                  <p>Service: <strong>{selectedService?.name}</strong></p>
                  <p style={{ marginTop: '0.25rem' }}>Checked In: <strong>{securityBadge.records?.length} Member(s)</strong></p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', maxWidth: '460px', margin: '0 auto' }}>
                <Button variant="primary" size="lg" className="w-full" onClick={resetKiosk}>
                  Done / Next Person
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
