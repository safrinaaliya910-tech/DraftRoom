import React from 'react';
import { Settings, Menu, X } from 'lucide-react';
import type { ConfigStatus } from '../types';

interface HeaderProps {
  status: ConfigStatus | null;
  onOpenSettings: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  onOpenSettings,
  mobileMenuOpen,
  onToggleMobileMenu,
}) => {
  return (
    <header
      style={{
        height: '64px',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-light)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {/* Brand & Workspace Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onToggleMobileMenu}
          className="btn btn-ghost btn-sm"
          style={{ display: 'none', padding: '6px' }}
          id="mobile-nav-toggle"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Logo Mark */}
          <div
            style={{
              width: '32px',
              height: '32px',
              backgroundColor: 'var(--text-primary)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 4px rgba(32, 34, 31, 0.15)',
            }}
          >
            <div
              style={{
                width: '14px',
                height: '14px',
                border: '2.5px solid #F6F4EF',
                borderRightColor: 'var(--accent-cobalt)',
                borderBottomColor: 'var(--accent-cobalt)',
                borderRadius: '2px',
              }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                className="editorial-heading"
                style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
              >
                Draftroom
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  padding: '1px 6px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--bg-surface-secondary)',
                  color: 'var(--accent-cobalt)',
                }}
              >
                Studio
              </span>
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              A clearer space for better writing
            </div>
          </div>
        </div>
      </div>

      {/* Right Controls: Connection Status & Settings */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Connection status badge (clickable to open settings) */}
        <button
          onClick={onOpenSettings}
          className={`badge ${status?.is_configured ? 'badge-connected' : 'badge-warning'}`}
          style={{
            cursor: 'pointer',
            padding: '5px 10px',
            fontSize: '12px',
            transition: 'all var(--transition-fast)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
          title={status?.is_configured ? 'Gemini API is active' : 'API Key missing - click to configure'}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: status?.is_configured ? 'var(--status-success)' : 'var(--status-warning)',
              display: 'inline-block',
            }}
          />
          <span style={{ fontWeight: 500 }}>
            {status?.is_configured ? `Connected: ${status.model}` : 'API Key Required: Configure in .env'}
          </span>
        </button>

        <button
          onClick={onOpenSettings}
          className="btn btn-secondary btn-sm"
          style={{ padding: '6px 10px', fontSize: '12.5px' }}
          title="Open Settings"
        >
          <Settings size={14} />
          <span style={{ display: 'inline' }}>Settings</span>
        </button>
      </div>
    </header>
  );
};
