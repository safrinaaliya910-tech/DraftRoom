import React, { useState } from 'react';
import { Clock, Trash2, Copy, Check, Download, FileText, BookOpen, Mail, Code, Share2 } from 'lucide-react';
import type { SavedWorkItem } from '../types';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface RecentWorkPageProps {
  savedWork: SavedWorkItem[];
  onDeleteWork: (id: string) => void;
  onClearAll: () => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const RecentWorkPage: React.FC<RecentWorkPageProps> = ({
  savedWork,
  onDeleteWork,
  onClearAll,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredWork = savedWork.filter((item) => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  const handleCopy = async (item: SavedWorkItem) => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
      onShowToast('success', 'Copied', `"${item.title}" copied to clipboard.`);
    } catch {
      onShowToast('error', 'Clipboard Error', 'Failed to copy content.');
    }
  };

  const handleDownload = (item: SavedWorkItem) => {
    const blob = new Blob([item.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.type}-${item.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'summarizer': return <FileText size={15} style={{ color: 'var(--accent-cobalt)' }} />;
      case 'blog': return <BookOpen size={15} style={{ color: '#2B7A78' }} />;
      case 'email': return <Mail size={15} style={{ color: '#D47A22' }} />;
      case 'code': return <Code size={15} style={{ color: '#883399' }} />;
      case 'social': return <Share2 size={15} style={{ color: '#1B6CA8' }} />;
      default: return <FileText size={15} />;
    }
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--accent-cobalt)',
              }}
            >
              Client-Side Workspace History
            </span>
            <span style={{ color: 'var(--text-muted)' }}>•</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Local Storage Only
            </span>
          </div>
          <h1 className="editorial-heading" style={{ fontSize: '32px', color: 'var(--text-primary)' }}>
            Recent Work
          </h1>
          <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Review, copy, or export previous drafts generated during your studio sessions.
          </p>
        </div>

        {savedWork.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to clear your local history?')) {
                onClearAll();
                onShowToast('info', 'History Cleared', 'All saved work items have been removed.');
              }
            }}
            className="btn btn-secondary btn-sm"
            style={{ color: 'var(--status-error)' }}
          >
            <Trash2 size={13} />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { id: 'all', label: `All Work (${savedWork.length})` },
          { id: 'summarizer', label: 'Summaries' },
          { id: 'blog', label: 'Blog Posts' },
          { id: 'email', label: 'Emails' },
          { id: 'code', label: 'Code Analyses' },
          { id: 'social', label: 'Social Posts' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`btn btn-sm ${filter === t.id ? 'btn-primary' : 'btn-secondary'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Items List */}
      {filteredWork.length === 0 ? (
        <div
          className="editorial-card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <Clock size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
            No Drafts in History
          </h3>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '420px', margin: '4px auto 0' }}>
            Generated summaries, articles, emails, code breakdowns, and social posts will automatically be saved here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredWork.map((item) => (
            <div key={item.id} className="editorial-card animate-fade-in" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-surface-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {getTypeIcon(item.type)}
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      {new Date(item.createdAt).toLocaleString()} • {item.wordCount} words • {item.model}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => handleCopy(item)}
                    className="btn btn-secondary btn-sm"
                    title="Copy content"
                  >
                    {copiedId === item.id ? <Check size={13} style={{ color: 'var(--status-success)' }} /> : <Copy size={13} />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => handleDownload(item)}
                    className="btn btn-secondary btn-sm"
                    title="Download .txt"
                  >
                    <Download size={13} />
                  </button>

                  <button
                    onClick={() => onDeleteWork(item.id)}
                    className="btn btn-ghost btn-sm"
                    title="Delete item"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Content Preview */}
              <div
                style={{
                  padding: '14px 16px',
                  backgroundColor: 'var(--bg-surface-soft)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  fontSize: '13px',
                }}
              >
                <MarkdownRenderer content={item.content} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
