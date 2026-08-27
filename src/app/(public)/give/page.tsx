'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency } from '@/lib/utils';
import { Heart, CreditCard, ShieldCheck, CheckCircle2, Smartphone, DollarSign, Repeat, Globe } from 'lucide-react';

export default function GivePage() {
  const [funds, setFunds] = useState<any[]>([]);
  const [selectedFundId, setSelectedFundId] = useState('');
  const [currency, setCurrency] = useState('TZS');
  const [amount, setAmount] = useState<number | string>(10000);
  const [customAmount, setCustomAmount] = useState('');
  const [frequency, setFrequency] = useState('ONE_TIME');
  const [paymentGateway, setPaymentGateway] = useState<'STRIPE' | 'PAYPAL' | 'MOBILE_MONEY'>('MOBILE_MONEY');
  const [mobileNetwork, setMobileNetwork] = useState<'MPESA' | 'TIGO_PESA' | 'AIRTEL_MONEY' | 'HALOPESA'>('MPESA');
  const [mobileNumber, setMobileNumber] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);
  const toast = useToast();

  const getPresetsForCurrency = (curr: string) => {
    switch (curr.toUpperCase()) {
      case 'TZS':
        return [5000, 10000, 25000, 50000, 100000, 250000];
      case 'KES':
        return [250, 500, 1000, 2500, 5000, 10000];
      case 'UGX':
        return [10000, 25000, 50000, 100000, 250000, 500000];
      case 'USD':
      case 'EUR':
      case 'GBP':
      default:
        return [25, 50, 100, 250, 500, 1000];
    }
  };

  const currentPresets = getPresetsForCurrency(currency);

  useEffect(() => {
    fetch('/api/giving')
      .then((res) => res.json())
      .then((d) => {
        if (d.data?.funds?.length > 0) {
          setFunds(d.data.funds);
          setSelectedFundId(d.data.funds[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    const newPresets = getPresetsForCurrency(newCurrency);
    setAmount(newPresets[1] || newPresets[0]);
    setCustomAmount('');
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = amount === 'CUSTOM' ? Number(customAmount) : Number(amount);

    if (!finalAmount || finalAmount <= 0) {
      toast.error('Invalid Amount', 'Please select or enter a valid donation amount.');
      return;
    }

    if (!selectedFundId) {
      toast.error('Fund Required', 'Please select a giving fund.');
      return;
    }

    if (!isAnonymous && (!donorName || !donorEmail)) {
      toast.error('Donor Details', 'Please provide your name and email to receive a tax receipt.');
      return;
    }

    if (paymentGateway === 'MOBILE_MONEY' && !mobileNumber) {
      toast.error('Mobile Number Required', 'Please enter your mobile phone number for STK / USSD push.');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/giving', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fundId: selectedFundId,
          amount: finalAmount,
          currency,
          donorName: isAnonymous ? 'Anonymous' : donorName,
          donorEmail: isAnonymous ? undefined : donorEmail,
          donorPhone: mobileNumber,
          paymentMethod: paymentGateway === 'MOBILE_MONEY' ? mobileNetwork : (paymentGateway === 'PAYPAL' ? 'PAYPAL' : 'CARD'),
          paymentGateway,
          mobileNetwork,
          isAnonymous,
          isRecurring: frequency !== 'ONE_TIME',
          frequency: frequency !== 'ONE_TIME' ? frequency : undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setReceipt(data.data);
        toast.success('Donation Received', data.message);
      } else {
        toast.error('Transaction Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Hero */}
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">ONLINE GIVING</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>Generosity Changes Lives</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem' }}>
            Safe, secure, and fast online stewardship supporting gospel ministry and missions.
          </p>
        </div>
      </section>

      {/* Giving Sheet Container */}
      <div className="container-custom" style={{ maxWidth: '640px', marginTop: '-2.5rem' }}>
        <Card className="shadow-xl">
          {receipt ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{ display: 'inline-flex', padding: '1.25rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: 'var(--radius-full)', marginBottom: '1.25rem' }}>
                <CheckCircle2 size={48} />
              </div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Thank You for Your Generosity!
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', marginTop: '0.5rem' }}>
                Your donation has been securely processed. A tax receipt has been generated.
              </p>

              <div style={{ margin: '2rem 0', padding: '1.5rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', textAlign: 'left', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Official Receipt #:</span>
                  <strong style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{receipt.receiptNumber}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Transaction Reference:</span>
                  <span style={{ fontSize: '0.8125rem', fontFamily: 'monospace' }}>{receipt.transactionRef}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Fund:</span>
                  <strong style={{ fontSize: '0.875rem' }}>{receipt.donation?.fund?.name || 'General Fund'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 700 }}>Total Amount:</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
                    {formatCurrency(receipt.donation?.amount || 0, receipt.donation?.currency || currency)}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <Button variant="primary" size="lg" className="w-full" onClick={() => setReceipt(null)}>
                  Make Another Gift
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDonate}>
              {/* Frequency Toggle */}
              <div style={{ display: 'flex', backgroundColor: 'var(--bg-subtle)', padding: '0.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setFrequency('ONE_TIME')}
                  style={{
                    flex: 1,
                    padding: '0.625rem',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    backgroundColor: frequency === 'ONE_TIME' ? 'var(--bg-surface)' : 'transparent',
                    color: frequency === 'ONE_TIME' ? 'var(--brand-primary)' : 'var(--text-muted)',
                    boxShadow: frequency === 'ONE_TIME' ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  One-Time Gift
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('MONTHLY')}
                  style={{
                    flex: 1,
                    padding: '0.625rem',
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    backgroundColor: frequency !== 'ONE_TIME' ? 'var(--bg-surface)' : 'transparent',
                    color: frequency !== 'ONE_TIME' ? 'var(--brand-primary)' : 'var(--text-muted)',
                    boxShadow: frequency !== 'ONE_TIME' ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                    <Repeat size={14} /> Recurring (Monthly)
                  </span>
                </button>
              </div>

              {/* Currency & Fund Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                    Currency *
                  </label>
                  <Select
                    value={currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    options={[
                      { value: 'TZS', label: 'TZS - Tanzanian Shilling (TSh)' },
                      { value: 'USD', label: 'USD - US Dollar ($)' },
                      { value: 'KES', label: 'KES - Kenyan Shilling (KSh)' },
                      { value: 'UGX', label: 'UGX - Ugandan Shilling (USh)' },
                      { value: 'EUR', label: 'EUR - Euro (€)' },
                      { value: 'GBP', label: 'GBP - British Pound (£)' },
                    ]}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                    Select Fund *
                  </label>
                  <Select
                    value={selectedFundId}
                    onChange={(e) => setSelectedFundId(e.target.value)}
                    options={funds.map((f) => ({ value: f.id, label: f.name }))}
                  />
                </div>
              </div>

              {/* Amount Preset Grid */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                  Gift Amount ({currency}) *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  {currentPresets.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setAmount(val);
                        setCustomAmount('');
                      }}
                      style={{
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        border: amount === val ? '2px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                        backgroundColor: amount === val ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                        color: amount === val ? 'var(--brand-primary)' : 'var(--text-primary)',
                        fontWeight: 700,
                        fontSize: '1rem',
                        cursor: 'pointer',
                      }}
                    >
                      {formatCurrency(val, currency)}
                    </button>
                  ))}
                </div>

                <Input
                  placeholder={`Or enter custom amount in ${currency}`}
                  type="number"
                  min="1"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmount('CUSTOM');
                  }}
                  leftIcon={<Globe size={16} />}
                />
              </div>

              {/* Payment Method Selector */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                  Payment Method *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setPaymentGateway('MOBILE_MONEY')}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: paymentGateway === 'MOBILE_MONEY' ? '2px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                      backgroundColor: paymentGateway === 'MOBILE_MONEY' ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <Smartphone size={20} color={paymentGateway === 'MOBILE_MONEY' ? 'var(--brand-primary)' : 'currentColor'} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>Mobile Money</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentGateway('STRIPE')}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: paymentGateway === 'STRIPE' ? '2px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                      backgroundColor: paymentGateway === 'STRIPE' ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <CreditCard size={20} color={paymentGateway === 'STRIPE' ? 'var(--brand-primary)' : 'currentColor'} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>Card / Stripe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentGateway('PAYPAL')}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      border: paymentGateway === 'PAYPAL' ? '2px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                      backgroundColor: paymentGateway === 'PAYPAL' ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.25rem',
                      cursor: 'pointer',
                    }}
                  >
                    <DollarSign size={20} color={paymentGateway === 'PAYPAL' ? 'var(--brand-primary)' : 'currentColor'} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>PayPal</span>
                  </button>
                </div>
              </div>

              {/* Mobile Money Network Option */}
              {paymentGateway === 'MOBILE_MONEY' && (
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--border-subtle)' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 700, display: 'block', marginBottom: '0.5rem' }}>
                    Select Mobile Network (East Africa)
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {[
                      { code: 'MPESA', name: 'M-Pesa (Vodacom / Safaricom)' },
                      { code: 'TIGO_PESA', name: 'Tigo Pesa / Mixx' },
                      { code: 'AIRTEL_MONEY', name: 'Airtel Money' },
                      { code: 'HALOPESA', name: 'HaloPesa (Halotel)' },
                    ].map((net) => (
                      <button
                        key={net.code}
                        type="button"
                        onClick={() => setMobileNetwork(net.code as any)}
                        style={{
                          padding: '0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          textAlign: 'center',
                          border: mobileNetwork === net.code ? '2px solid var(--brand-accent)' : '1px solid var(--border-subtle)',
                          backgroundColor: mobileNetwork === net.code ? 'var(--brand-accent-light)' : 'var(--bg-surface)',
                          cursor: 'pointer',
                        }}
                      >
                        {net.name}
                      </button>
                    ))}
                  </div>

                  <Input
                    label="Mobile Money Phone Number *"
                    placeholder="e.g. +255 754 123 456 / +254 712 345 678"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* Donor info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                  type="checkbox"
                  id="anonymousCheck"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <label htmlFor="anonymousCheck" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
                  Give anonymously (no tax receipt requested)
                </label>
              </div>

              {!isAnonymous && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <Input
                    label="Your Name *"
                    placeholder="e.g. Mark Johnson"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    required={!isAnonymous}
                  />
                  <Input
                    label="Email Address *"
                    type="email"
                    placeholder="e.g. mark@example.com"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    required={!isAnonymous}
                  />
                </div>
              )}

              <Button
                variant="accent"
                size="lg"
                type="submit"
                isLoading={isProcessing}
                className="w-full mt-4"
                leftIcon={<ShieldCheck size={18} />}
              >
                Complete Transaction: {formatCurrency(amount === 'CUSTOM' ? Number(customAmount || 0) : Number(amount), currency)}
              </Button>

              <div style={{ textAlign: 'center', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <ShieldCheck size={14} color="var(--success)" />
                <span>256-Bit SSL Encrypted & PCI-DSS Compliant</span>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
