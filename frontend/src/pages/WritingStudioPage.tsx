import React, { useState } from 'react';
import { BookOpen, Mail, Code, Share2 } from 'lucide-react';
import type { StudioTab, SavedWorkItem, ConfigStatus } from '../types';
import { BlogTab } from './studio/BlogTab';
import { EmailTab } from './studio/EmailTab';
import { CodeTab } from './studio/CodeTab';
import { SocialTab } from './studio/SocialTab';

interface WritingStudioPageProps {
  status: ConfigStatus | null;
  onSaveWork: (item: SavedWorkItem) => void;
  onShowToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const WritingStudioPage: React.FC<WritingStudioPageProps> = ({
  status,
  onSaveWork,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('blog');

  const tabs = [
    { id: 'blog' as StudioTab, label: 'Blog Writer', icon: BookOpen, desc: 'Long-form editorial articles' },
    { id: 'email' as StudioTab, label: 'Email Drafter', icon: Mail, desc: 'Professional correspondence' },
    { id: 'code' as StudioTab, label: 'Code Explainer', icon: Code, desc: 'Logic & architectural breakdown' },
    { id: 'social' as StudioTab, label: 'Social Media Writer', icon: Share2, desc: 'Platform-native copy' },
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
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
            Skill Nexis Requirement B
          </span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            AI Writing Assistant Studio
          </span>
        </div>
        <h1 className="editorial-heading" style={{ fontSize: '32px', color: 'var(--text-primary)' }}>
          Writing Studio
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '720px' }}>
          Purpose-built prompt templates for high-density editorial drafting, executive correspondence, code explanation, and audience engagement.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '28px',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '12px',
          overflowX: 'auto',
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="btn"
              style={{
                backgroundColor: isActive ? 'var(--text-primary)' : 'var(--bg-surface)',
                color: isActive ? '#F6F4EF' : 'var(--text-secondary)',
                borderColor: isActive ? 'var(--text-primary)' : 'var(--border-light)',
                borderRadius: 'var(--radius-pill)',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 500,
                boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <Icon size={15} style={{ color: isActive ? 'var(--accent-cobalt)' : 'var(--text-muted)' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab View */}
      {activeTab === 'blog' && (
        <BlogTab status={status} onSaveWork={onSaveWork} onShowToast={onShowToast} />
      )}
      {activeTab === 'email' && (
        <EmailTab status={status} onSaveWork={onSaveWork} onShowToast={onShowToast} />
      )}
      {activeTab === 'code' && (
        <CodeTab status={status} onSaveWork={onSaveWork} onShowToast={onShowToast} />
      )}
      {activeTab === 'social' && (
        <SocialTab status={status} onSaveWork={onSaveWork} onShowToast={onShowToast} />
      )}
    </div>
  );
};
