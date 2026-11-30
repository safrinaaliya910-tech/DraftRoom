import React from 'react';
import { X, CheckCircle2, AlertTriangle, RefreshCw, Key, ShieldCheck, Database, FileText } from 'lucide-react';
import type { ConfigStatus } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: ConfigStatus | null;
  loading: boolean;
  onRefresh: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  status,
  loading,
  onRefresh,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(32, 34, 31, 0.45)',
        backdropFilter: 'blur(3px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="editorial-card animate-fade-in"
        style={{
          maxWidth: '520px',
          width: '100%',
          backgroundColor: 'var(--bg-surface)',
          padding: '24px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h3 className="editorial-heading" style={{ fontSize: '20px', color: 'var(--text-primary)' }}>
              Studio Settings & API Status
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Draftroom AI Workspace Configuration
            </p>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ padding: '6px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Status Card */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: status?.is_configured ? 'var(--status-success-bg)' : 'var(--status-warning-bg)',
            border: `1px solid ${status?.is_configured ? '#C3E6D2' : '#F7DFB6'}`,
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
          }}
        >
          {status?.is_configured ? (
            <CheckCircle2 size={18} style={{ color: 'var(--status-success)', marginTop: '2px', flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={18} style={{ color: 'var(--status-warning)', marginTop: '2px', flexShrink: 0 }} />
          )}
          <div>
            <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
              {status?.is_configured ? 'Gemini API Connected & Verified' : 'Gemini API Key Required'}
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '3px', lineHeight: 1.4 }}>
              {status?.is_configured
                ? `Requests are securely dispatched via the Python backend using model: ${status.model}`
                : 'To enable live AI generation, paste your Google AI Studio API key into the root .env file.'}
            </p>
          </div>
        </div>

        {/* Configuration Properties */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-surface-soft)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <Database size={15} style={{ color: 'var(--accent-cobalt)' }} />
              <span>Target Model</span>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {status?.model || 'gemini-2.5-flash'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-surface-soft)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <FileText size={15} style={{ color: 'var(--accent-cobalt)' }} />
              <span>Max Input Threshold</span>
            </div>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {status?.max_input_characters ? `${status.max_input_characters.toLocaleString()} chars` : '20,000 chars'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-surface-soft)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <Key size={15} style={{ color: 'var(--accent-cobalt)' }} />
              <span>Backend API Key</span>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              {status?.masked_key || 'Not configured'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-surface-soft)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <ShieldCheck size={15} style={{ color: 'var(--status-success)' }} />
              <span>Security Guarantee</span>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--status-success)', fontWeight: 500 }}>
              Key never sent to browser
            </span>
          </div>
        </div>

        {/* How to configure helper */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: '#FAF9F6',
            border: '1px dashed var(--border-light)',
            marginBottom: '20px',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
          }}
        >
          <strong style={{ color: 'var(--text-primary)' }}>How to update configuration:</strong>
          <div style={{ marginTop: '4px', fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: '#444' }}>
            1. Open <span style={{ color: 'var(--accent-cobalt)' }}>.env</span> in the project root.<br />
            2. Set <span style={{ color: 'var(--accent-cobalt)' }}>GEMINI_API_KEY=AIzaSy...</span><br />
            3. (Optional) Set <span style={{ color: 'var(--accent-cobalt)' }}>GEMINI_MODEL=gemini-2.5-flash</span><br />
            4. Click "Check Connection" below.
          </div>
        </div>

        {/* Footer actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="btn btn-secondary btn-sm"
          >
            <RefreshCw size={13} className={loading ? 'spin-icon' : ''} />
            <span>Check Connection</span>
          </button>
          <button onClick={onClose} className="btn btn-primary btn-sm">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
