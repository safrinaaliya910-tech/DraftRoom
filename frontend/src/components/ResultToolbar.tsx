import React, { useState } from 'react';
import { Copy, Check, Download, RotateCcw, Trash2, Cpu } from 'lucide-react';

interface ResultToolbarProps {
  content: string;
  wordCount: number;
  characterCount: number;
  model: string;
  onClear: () => void;
  onRegenerate?: () => void;
  filenamePrefix?: string;
  extraControls?: React.ReactNode;
}

export const ResultToolbar: React.FC<ResultToolbarProps> = ({
  content,
  wordCount,
  characterCount,
  model,
  onClear,
  onRegenerate,
  filenamePrefix = 'draftroom-output',
  extraControls,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    link.download = `${filenamePrefix}-${dateStr}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        backgroundColor: 'var(--bg-surface-soft)',
        borderBottom: '1px solid var(--border-light)',
        gap: '10px',
      }}
    >
      {/* Metrics & Model Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{wordCount}</span> words
          <span style={{ color: 'var(--border-light)' }}>•</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{characterCount}</span> chars
        </div>

        <div className="badge badge-accent" style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Cpu size={12} />
          <span>{model}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {extraControls}

        <button
          onClick={handleCopy}
          className="btn btn-secondary btn-sm"
          title="Copy content to clipboard"
        >
          {copied ? <Check size={13} style={{ color: 'var(--status-success)' }} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>

        <button
          onClick={handleDownload}
          className="btn btn-secondary btn-sm"
          title="Download as .txt"
        >
          <Download size={13} />
          <span>Download</span>
        </button>

        {onRegenerate && (
          <button
            onClick={onRegenerate}
            className="btn btn-ghost btn-sm"
            title="Regenerate with current parameters"
          >
            <RotateCcw size={13} />
            <span>Regenerate</span>
          </button>
        )}

        <button
          onClick={onClear}
          className="btn btn-ghost btn-sm"
          title="Clear current result"
          style={{ color: 'var(--text-muted)' }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
};
