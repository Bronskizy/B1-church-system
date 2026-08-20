'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { MessageSquare, Send, User } from 'lucide-react';

export default function MemberMessagesPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any>(null);
  const [messageText, setMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const toast = useToast();

  const loadConversations = () => {
    fetch('/api/messaging')
      .then((res) => res.json())
      .then((d) => {
        setConversations(d.data || []);
        if (d.data?.length > 0 && !activeConv) {
          setActiveConv(d.data[0]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadConversations();
  }, []);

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
      }
    } catch (err: any) {
      toast.error('Error', err.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Internal Church Messaging</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Communicate directly with small group leaders, ministry coordinators, and pastors.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        {/* Left: Conversations list */}
        <Card className="flex flex-col p-3 overflow-hidden">
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, padding: '0.5rem', color: 'var(--text-muted)' }}>
            Conversations ({conversations.length})
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowY: 'auto', flex: 1 }}>
            {conversations.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                No active conversations yet. Messages from church leaders will appear here.
              </div>
            ) : (
              conversations.map((conv) => (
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
                  <Avatar name={conv.title || 'Church Leader'} size="sm" />
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <strong style={{ fontSize: '0.875rem', color: 'var(--text-primary)', display: 'block' }}>
                      {conv.title || 'Pastoral Team'}
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                      {conv.messages?.[conv.messages.length - 1]?.content || 'Start of conversation'}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Right: Message Window */}
        <Card className="flex flex-col justify-between p-4 overflow-hidden">
          {activeConv ? (
            <>
              {/* Header */}
              <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Avatar name={activeConv.title || 'Chat'} size="sm" />
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{activeConv.title || 'Conversation'}</h3>
                  <span style={{ fontSize: '0.6875rem', color: 'var(--success)' }}>● Active</span>
                </div>
              </div>

              {/* Messages Area */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {activeConv.messages?.map((msg: any) => (
                  <div
                    key={msg.id}
                    style={{
                      maxWidth: '75%',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--brand-primary-light)',
                      color: 'var(--text-primary)',
                      alignSelf: 'flex-start',
                    }}
                  >
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--brand-primary)', display: 'block', marginBottom: '0.25rem' }}>
                      {msg.sender?.firstName} {msg.sender?.lastName}
                    </span>
                    <p style={{ fontSize: '0.875rem' }}>{msg.content}</p>
                  </div>
                ))}
              </div>

              {/* Input box */}
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                <Input
                  placeholder="Type your message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="mb-0"
                />
                <Button variant="primary" size="md" type="submit" isLoading={isSending} leftIcon={<Send size={16} />}>
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Select a conversation to start messaging
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
