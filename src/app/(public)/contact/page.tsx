'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const toast = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error('Required', 'Please fill in name, email, and your message.');
      return;
    }
    setSubmitted(true);
    toast.success('Message Sent', 'Thank you! Our church staff will respond to you within 24 hours.');
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      <section style={{ backgroundColor: '#0F172A', color: '#FFFFFF', padding: '4.5rem 1.5rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <Badge variant="accent" className="mb-3">GET IN TOUCH</Badge>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF' }}>We'd Love to Hear From You</h1>
          <p style={{ color: '#94A3B8', fontSize: '1.125rem', marginTop: '0.75rem' }}>
            Have a question, planning a visit, or need pastoral assistance? Connect with our team.
          </p>
        </div>
      </section>

      <div className="container-custom" style={{ marginTop: '3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2.5rem' }} className="md:grid-cols-2">
          {/* Left: Contact Info & Times */}
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>
              Campus Locations & Hours
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <Card>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--brand-primary-light)', color: 'var(--brand-primary)', borderRadius: 'var(--radius-md)' }}>
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Main Sanctuary Campus</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      1240 Faith Boulevard, Springfield, IL 62704
                    </p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      Office Hours: Monday – Friday 8:30 AM – 4:30 PM
                    </p>
                  </div>
                </div>
              </Card>

              <Card>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--brand-accent-light)', color: 'var(--brand-accent)', borderRadius: 'var(--radius-md)' }}>
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Direct Contact</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Church Office: +1 (555) 234-5678
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Pastoral Care: +1 (555) 234-9900
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--brand-primary)', fontWeight: 600, marginTop: '0.25rem' }}>
                      contact@gracecommunity.org
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Right: Message Form */}
          <div>
            <Card>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <div style={{ display: 'inline-flex', padding: '1rem', backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: 'var(--radius-full)', marginBottom: '1rem' }}>
                    <CheckCircle2 size={40} />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Message Received</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
                    Thank you for reaching out to B1APP. A staff member will get back to you soon.
                  </p>
                  <Button variant="primary" size="md" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem' }}>Send Us a Message</h3>
                  <Input
                    label="Full Name *"
                    placeholder="e.g. Rachel Green"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <Input
                    label="Email Address *"
                    type="email"
                    placeholder="e.g. rachel@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Input
                    label="Subject"
                    placeholder="e.g. Planning a Visit / Baptism Question"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                      Message *
                    </label>
                    <textarea
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontSize: '0.875rem',
                        minHeight: '120px',
                        outline: 'none',
                      }}
                      placeholder="How can we help you or pray with you?"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>
                  <Button variant="primary" size="lg" type="submit" className="w-full" leftIcon={<Send size={16} />}>
                    Send Message
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
