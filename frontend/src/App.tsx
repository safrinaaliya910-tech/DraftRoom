import { useState } from 'react';
import type { MainNavigationTab, SavedWorkItem, ToastNotification } from './types';
import { useConfigStatus } from './hooks/useConfigStatus';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { NotificationToast } from './components/NotificationToast';

import { SummarizerPage } from './pages/SummarizerPage';
import { WritingStudioPage } from './pages/WritingStudioPage';
import { EvaluationLabPage } from './pages/EvaluationLabPage';
import { RecentWorkPage } from './pages/RecentWorkPage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  const [currentTab, setCurrentTab] = useState<MainNavigationTab>('summarizer');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Gemini configuration status hook
  const { status, loading: statusLoading, refresh: refreshStatus } = useConfigStatus();

  // Saved work items persisted in localStorage
  const [savedWork, setSavedWork] = useLocalStorage<SavedWorkItem[]>('draftroom_saved_work', []);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const showToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newToast: ToastNotification = { id, type, title, message };
    setToasts((prev) => [...prev, newToast]);

    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveWork = (item: SavedWorkItem) => {
    setSavedWork((prev) => [item, ...prev]);
  };

  const handleDeleteWork = (id: string) => {
    setSavedWork((prev) => prev.filter((item) => item.id !== id));
    showToast('info', 'Item Removed', 'Draft deleted from local history.');
  };

  const handleClearAllWork = () => {
    setSavedWork([]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Top Header */}
      <Header
        status={status}
        onOpenSettings={() => setSettingsOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      {/* Main Workspace Layout */}
      <div style={{ display: 'flex', flex: 1 }}>
        {/* Left Navigation Rail */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Spacious Main Workspace Area */}
        <main style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
          {currentTab === 'summarizer' && (
            <SummarizerPage
              status={status}
              onSaveWork={handleSaveWork}
              onShowToast={showToast}
            />
          )}

          {currentTab === 'studio' && (
            <WritingStudioPage
              status={status}
              onSaveWork={handleSaveWork}
              onShowToast={showToast}
            />
          )}

          {currentTab === 'evaluation' && (
            <EvaluationLabPage
              status={status}
              onShowToast={showToast}
            />
          )}

          {currentTab === 'recent' && (
            <RecentWorkPage
              savedWork={savedWork}
              onDeleteWork={handleDeleteWork}
              onClearAll={handleClearAllWork}
              onShowToast={showToast}
            />
          )}

          {currentTab === 'about' && (
            <AboutPage status={status} />
          )}
        </main>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        status={status}
        loading={statusLoading}
        onRefresh={refreshStatus}
      />

      {/* Floating Toast Notifications */}
      <NotificationToast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
