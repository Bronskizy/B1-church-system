'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { formatDateTime } from '@/lib/utils';
import {
  MessageSquare,
  Send,
  Plus,
  Search,
  UserCheck,
  Users,
  Shield,
  RefreshCw,
  Clock,
  CheckCircle2,
} from 'lucide-react';

interface MemberContact {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  memberNumber: string;
  membershipStatus: string;
}

export default function AdminMessagesPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any>(null);
  const [members, setMembers] = useState<MemberContact[]>([]);

  const [searchConv, setSearchConv] = useState('');
  const [searchMember, setSearchMember] = useState('');

  const [messageText, setMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [newChatModalOpen, setNewChatModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = useCallback(() => {
    setLoading(true);
    fetch('/api/messaging')
      .then((res) => res.json())
      .then((d) => {
        if (d.success) {
          setConversations(d.data || []);
          if (d.data?.length > 0) {
            setActiveConv((prev: any) => {
              if (!prev) return d.data[0];
              const updated = d.data.find((c: any) => c.id === prev.id);
              return updated || d.data[0];
            });
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const loadMembers = useCallback(() => {
    fetch('/api/messaging/admin/contacts')
      .then((res) => res.json())
      .then((d) => {
        if (d.success) {
          setMembers(d.data || []);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((d) => {
        if (d.user) setCurrentUser(d.user);
      })
      .catch(() => {});

    loadConversations();
    loadMembers();
  }, [loadConversations, loadMembers]);

  useEffect(() => {
    scrollToBottom();
  }, [activeConv?.messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConv) return;

    setIsSending(true);
    try {
      const res = await fetch('/api/messaging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeConv.id,
          content: messageText.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessageText('');
        loadConversations();
      } else {
        toast.error('Send Failed', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleStartNewChat = async (member: MemberContact) => {
    setIsSending(true);
    try {
      const res = await fetch('/api/messaging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientUserId: member.id,
          content: `Grace & Peace ${member.name}, this is your pastoral team at B1 Church. How can we pray for or assist you today?`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Pastoral Chat Initiated', `Connected with ${member.name}`);
        setNewChatModalOpen(false);
        loadConversations();
      } else {
        toast.error('Failed to Start Chat', data.message);
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const title = c.title || '';
    const otherMember = c.members?.find((m: any) => m.userId !== currentUser?.id)?.user;
    const name = otherMember ? `${otherMember.firstName} ${otherMember.lastName}` : '';
    return (
      title.toLowerCase().includes(searchConv.toLowerCase()) ||
      name.toLowerCase().includes(searchConv.toLowerCase())
    );
  });

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(searchMember.toLowerCase()) ||
      m.email.toLowerCase().includes(searchMember.toLowerCase()) ||
      m.memberNumber.toLowerCase().includes(searchMember.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            PASTORAL CARE & MEMBER RELATIONS
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Pastoral Messaging Console</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Communicate directly with church members, manage pastoral conversations, answer inquiries, and offer spiritual guidance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="outline" size="sm" onClick={loadConversations} leftIcon={<RefreshCw size={16} />}>
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setNewChatModalOpen(true)} leftIcon={<Plus size={16} />}>
            Message Member
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Conversations"
          value={conversations.length.toString()}
          subtitle="Pastoral threads"
          icon={<MessageSquare size={24} style={{ color: 'var(--brand-primary)' }} />}
        />
        <StatCard
          title="Active Member Chats"
          value={conversations.length.toString()}
          subtitle="Encrypted channels"
          icon={<CheckCircle2 size={24} style={{ color: '#16a34a' }} />}
        />
        <StatCard
          title="Contactable Parishioners"
          value={members.length.toString()}
          subtitle="Registered members"
          icon={<Users size={24} style={{ color: '#0284c7' }} />}
        />
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        {/* Left: Conversations list */}
        <Card className="flex flex-col p-3 overflow-hidden">
          <div style={{ paddingBottom: '0.5rem', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <Input
              placeholder="Search conversations..."
              value={searchConv}
              onChange={(e) => setSearchConv(e.target.value)}
              leftIcon={<Search size={16} />}
              className="mb-0"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowY: 'auto', flex: 1 }}>
            {loading ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                Loading pastoral conversations...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                No active conversations found. Click "Message Member" to contact a parishioner.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const otherMember = conv.members?.find((m: any) => m.userId !== currentUser?.id)?.user;
                const convTitle = conv.title || (otherMember ? `${otherMember.firstName} ${otherMember.lastName}` : 'Member Chat');
                const lastMsg = conv.messages?.[conv.messages.length - 1];

                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConv(conv)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: activeConv?.id === conv.id ? 'var(--brand-primary-light)' : 'transparent',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                    }}
                  >
                    <Avatar name={convTitle} src={otherMember?.avatarUrl} size="sm" />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.875rem', color: 'var(--text-primary)', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                          {convTitle}
                        </strong>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                        {lastMsg ? lastMsg.content : 'Start of conversation'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Right: Message Window */}
        <Card className="flex flex-col justify-between p-4 overflow-hidden">
          {activeConv ? (
            <>
              {/* Header */}
              <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Avatar
                    name={
                      activeConv.title ||
                      activeConv.members?.find((m: any) => m.userId !== currentUser?.id)?.user?.firstName ||
                      'Member'
                    }
                    size="sm"
                  />
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
                      {activeConv.title || 'Pastoral Care Channel'}
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>
                      ● Active Pastoral Thread
                    </span>
                  </div>
                </div>

                <Badge variant="primary">Pastoral Care</Badge>
              </div>

              {/* Messages Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {activeConv.messages?.map((msg: any) => {
                  const isMine = msg.senderUserId === currentUser?.id || msg.sender?.id === currentUser?.id;

                  return (
                    <div
                      key={msg.id}
                      style={{
                        maxWidth: '75%',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: isMine ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                        color: isMine ? '#FFFFFF' : 'var(--text-primary)',
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isMine ? '#FCD34D' : 'var(--brand-primary)' }}>
                          {isMine ? 'You (Staff / Admin)' : `${msg.sender?.firstName || 'Member'} ${msg.sender?.lastName || ''}`}
                        </span>
                        <span style={{ fontSize: '0.625rem', color: isMine ? '#E2E8F0' : 'var(--text-muted)' }}>
                          {formatDateTime(msg.createdAt)}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.875rem', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{msg.content}</p>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Box */}
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                <Input
                  placeholder="Type pastoral reply or guidance..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="mb-0"
                />
                <Button variant="primary" size="md" type="submit" isLoading={isSending} leftIcon={<Send size={16} />}>
                  Send Reply
                </Button>
              </form>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '1rem' }}>
              <MessageSquare size={48} style={{ color: 'var(--brand-primary)' }} />
              <p style={{ fontSize: '0.9375rem' }}>Select a conversation thread or initiate a chat with a parishioner.</p>
              <Button variant="primary" size="sm" onClick={() => setNewChatModalOpen(true)} leftIcon={<Plus size={16} />}>
                Message Member
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Modal: New Chat with Parishioner / Church Member */}
      <Modal
        isOpen={newChatModalOpen}
        onClose={() => setNewChatModalOpen(false)}
        title="Initiate Pastoral Message with Parishioner"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            placeholder="Search parishioner name, email, or member #..."
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            leftIcon={<Search size={16} />}
          />

          <div style={{ maxHeight: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {filteredMembers.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No parishioners found matching search.
              </div>
            ) : (
              filteredMembers.map((member) => (
                <div
                  key={member.id}
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Avatar name={member.name} src={member.avatarUrl} size="sm" />
                    <div>
                      <strong style={{ fontSize: '0.875rem', display: 'block', color: 'var(--text-primary)' }}>
                        {member.name}
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {member.memberNumber} • {member.email}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleStartNewChat(member)}
                    isLoading={isSending}
                    leftIcon={<Send size={14} />}
                  >
                    Start Chat
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
