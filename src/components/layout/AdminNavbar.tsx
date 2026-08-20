'use client';

import React, { useState, useEffect } from 'react';
import { Search, Bell, Menu, Plus, Sun, Moon, Shield, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useTheme } from '../theme/ThemeProvider';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';

export const AdminNavbar: React.FC<{ onMobileMenuToggle?: () => void }> = ({
  onMobileMenuToggle,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        const json = await res.json();
        setSearchResults(json.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <header
      style={{
        height: '4.25rem',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onMobileMenuToggle}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
          }}
          className="md:hidden"
        >
          <Menu size={22} />
        </button>

        {/* Global Search Bar */}
        <button
          onClick={() => setSearchOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
            fontSize: '0.8125rem',
            cursor: 'pointer',
            minWidth: '220px',
          }}
          className="hover:border-[var(--border-strong)]"
        >
          <Search size={16} />
          <span>Search members, events, sermons...</span>
          <kbd
            style={{
              marginLeft: 'auto',
              fontSize: '0.6875rem',
              backgroundColor: 'var(--bg-surface)',
              padding: '0.125rem 0.375rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Action Items */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link href="/" target="_blank">
          <Button variant="ghost" size="sm" leftIcon={<ExternalLink size={14} />}>
            Live Site
          </Button>
        </Link>

        <button
          onClick={toggleTheme}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.5rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
          }}
          className="hover:bg-[var(--bg-subtle)]"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* User Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem', borderLeft: '1px solid var(--border-subtle)' }}>
          <Avatar
            name={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Admin'}
            src={currentUser?.avatarUrl}
            size="sm"
          />
          <div style={{ display: 'none' }} className="sm:block text-left">
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', lineHeight: 1.2 }}>
              {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Administrator'}
            </span>
            <span style={{ fontSize: '0.6875rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
              {currentUser?.roles?.[0] || 'SUPER_ADMIN'}
            </span>
          </div>
        </div>
      </div>

      {/* Global Search Modal */}
      <Modal isOpen={searchOpen} onClose={() => setSearchOpen(false)} title="Global Search" maxWidth="lg">
        <Input
          placeholder="Search by member name, phone, event, sermon title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus
          leftIcon={<Search size={18} />}
        />

        {isSearching && (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            Searching database...
          </div>
        )}

        {searchResults && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
            {/* Members Result */}
            {searchResults.members?.length > 0 && (
              <div>
                <h5 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Members ({searchResults.members.length})
                </h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  {searchResults.members.map((m: any) => (
                    <Link
                      key={m.id}
                      href={`/admin/members`}
                      onClick={() => setSearchOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-subtle)',
                      }}
                      className="hover:bg-[var(--brand-primary-light)]"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Avatar name={`${m.firstName} ${m.lastName}`} size="sm" />
                        <div>
                          <strong style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                            {m.firstName} {m.lastName}
                          </strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                            {m.email || m.phone || m.memberNumber}
                          </span>
                        </div>
                      </div>
                      <Badge variant="primary" size="sm">{m.memberNumber}</Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Events Result */}
            {searchResults.events?.length > 0 && (
              <div>
                <h5 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Events ({searchResults.events.length})
                </h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  {searchResults.events.map((ev: any) => (
                    <Link
                      key={ev.id}
                      href="/admin/events"
                      onClick={() => setSearchOpen(false)}
                      style={{
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-subtle)',
                        display: 'block',
                      }}
                    >
                      <strong style={{ fontSize: '0.875rem' }}>{ev.title}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                        {ev.location} • {new Date(ev.startDate).toLocaleDateString()}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Sermons Result */}
            {searchResults.sermons?.length > 0 && (
              <div>
                <h5 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Sermons ({searchResults.sermons.length})
                </h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  {searchResults.sermons.map((s: any) => (
                    <Link
                      key={s.id}
                      href="/admin/sermons"
                      onClick={() => setSearchOpen(false)}
                      style={{
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-subtle)',
                        display: 'block',
                      }}
                    >
                      <strong style={{ fontSize: '0.875rem' }}>{s.title}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                        Speaker: {s.speaker} {s.scripture ? `(${s.scripture})` : ''}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </header>
  );
};
