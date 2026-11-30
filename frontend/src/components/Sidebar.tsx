import React from 'react';
import {
  Feather,
  FileText,
  FlaskConical,
  Clock,
  Info,
  Sparkles,
} from 'lucide-react';
import type { MainNavigationTab } from '../types';

interface SidebarProps {
  currentTab: MainNavigationTab;
  onSelectTab: (tab: MainNavigationTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems = [
    {
      id: 'studio' as MainNavigationTab,
      label: 'Writing Studio',
      description: 'Blog, Email, Code, Social',
      icon: Feather,
      badge: '4 Tools',
    },
    {
      id: 'summarizer' as MainNavigationTab,
      label: 'AI Text Summarizer',
      description: 'Week 1 Core PDF Project',
      icon: FileText,
      badge: 'Core',
    },
    {
      id: 'evaluation' as MainNavigationTab,
      label: 'Evaluation Lab',
      description: '5 Case Studies & Accuracy',
      icon: FlaskConical,
      badge: 'Lab',
    },
    {
      id: 'recent' as MainNavigationTab,
      label: 'Recent Work',
      description: 'Locally saved outputs',
      icon: Clock,
    },
    {
      id: 'about' as MainNavigationTab,
      label: 'About Project',
      description: 'Internship documentation',
      icon: Info,
    },
  ];

  const handleSelect = (tab: MainNavigationTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(32, 34, 31, 0.4)',
            zIndex: 90,
          }}
        />
      )}

      <aside
        className={`sidebar-rail ${mobileOpen ? 'mobile-open' : ''}`}
        style={{
          width: '260px',
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          height: 'calc(100vh - 64px)',
          position: 'sticky',
          top: '64px',
          zIndex: 95,
        }}
      >
        {/* Navigation list */}
        <div style={{ padding: '20px 14px' }}>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              padding: '0 10px 12px',
            }}
          >
            Workspace Navigation
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid',
                    borderColor: isActive ? 'var(--border-light)' : 'transparent',
                    backgroundColor: isActive ? 'var(--bg-surface-soft)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all var(--transition-fast)',
                    boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                    position: 'relative',
                  }}
                >
                  {/* Active Indicator Bar */}
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        left: '4px',
                        top: '12px',
                        bottom: '12px',
                        width: '3.5px',
                        backgroundColor: 'var(--accent-cobalt)',
                        borderRadius: 'var(--radius-pill)',
                      }}
                    />
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: isActive ? '6px' : '0' }}>
                    <div
                      style={{
                        color: isActive ? 'var(--accent-cobalt)' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Icon size={17} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: isActive ? 600 : 500 }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {item.description}
                      </div>
                    </div>
                  </div>

                  {item.badge && (
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 600,
                        padding: '2px 6px',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: isActive ? 'var(--bg-surface-accent)' : '#EFECE4',
                        color: isActive ? 'var(--accent-cobalt)' : 'var(--text-secondary)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Rail Info */}
        <div
          style={{
            padding: '16px',
            borderTop: '1px solid var(--border-light)',
            backgroundColor: 'var(--bg-surface-soft)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-cobalt)',
              }}
            >
              <Sparkles size={14} />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Editorial Studio
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                FastAPI + Google GenAI SDK
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
