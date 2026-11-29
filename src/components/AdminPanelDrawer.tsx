import React, { useState } from 'react';
import { NavPage } from '../types';
import { AdminTabId } from '../types/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { AdminAuthGate } from './AdminAuthGate';
import { ProfileDashboard } from './ProfileDashboard';
import { AdminGlobalTab } from './admin/AdminGlobalTab';
import { AdminHomeTab } from './admin/AdminHomeTab';
import { AdminProjectsTab } from './admin/AdminProjectsTab';
import { AdminCreativeTab } from './admin/AdminCreativeTab';
import { AdminAboutTab } from './admin/AdminAboutTab';
import { AdminActivityTab } from './admin/AdminActivityTab';
import {
  AdminContactTab,
  AdminInquiriesAndBackupTab,
  AdminSpeedTestTab,
} from './admin/AdminContactSpeedTab';

interface AdminPanelDrawerProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  onShowToast?: (msg: string) => void;
}

const ADMIN_TABS: { id: AdminTabId; label: string; targetPage?: NavPage }[] = [
  { id: 'global', label: 'Global' },
  { id: 'home', label: 'Home', targetPage: 'home' },
  { id: 'projects', label: 'Projects', targetPage: 'work' },
  { id: 'creative', label: 'Creative', targetPage: 'creative' },
  { id: 'about', label: 'About', targetPage: 'about' },
  { id: 'speedtest', label: 'SpeedTest', targetPage: 'speedtest' },
  { id: 'contact', label: 'Contact', targetPage: 'contact' },
  { id: 'inquiries', label: 'Leads' },
  { id: 'activity', label: 'Activity' },
];

export const AdminPanelDrawer: React.FC<AdminPanelDrawerProps> = ({
  currentPage,
  onNavigate,
  onShowToast,
}) => {
  const {
    content,
    isAdminOpen,
    setIsAdminOpen,
    activeAdminTab,
    setActiveAdminTab,
    adminDockSide,
    setAdminDockSide,
    inquiries,
    lastSavedAt,
    exportJson,
    adminToken,
    discordUser,
    disconnectDiscord,
  } = useSiteContent();

  const [autoSyncPage, setAutoSyncPage] = useState(true);

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const handleSelectTab = (tab: (typeof ADMIN_TABS)[number]) => {
    setActiveAdminTab(tab.id);
    if (autoSyncPage && tab.targetPage && tab.targetPage !== currentPage) {
      onNavigate(tab.targetPage);
    }
  };

  const handleFocusSection = (sectionId: string) => {
    if (currentPage !== 'home') {
      onNavigate('home');
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }, 120);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const handleQuickExport = () => {
    const raw = exportJson();
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `site-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast?.('Exported site CMS backup');
  };

  const handleLogoutAdmin = async () => {
    await disconnectDiscord(onShowToast);
  };

  if (currentPage === 'admin') {
    return null;
  }

  return (
    <>
      {/* Slide-out Side Admin Panel */}
      {isAdminOpen && (
        <aside
          id="side-admin-panel-drawer"
          data-swarm-ignore="true"
          aria-label="Live Site Content Admin Panel"
          className={`fixed top-16 bottom-0 z-[90] w-full sm:w-[440px] lg:w-[480px] bg-[#08080e]/98 backdrop-blur-xl border-white/[0.12] shadow-2xl flex flex-col ${
            adminDockSide === 'left' ? 'left-0 border-r' : 'right-0 border-l'
          }`}
        >
          {/* Top Bar Controls */}
          <div className="px-4 py-3 bg-[#0c0c14] border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[18px] text-[#38bdf8] shrink-0">
                admin_panel_settings
              </span>
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-white truncate">
                  Live Site Admin
                </div>
                <div className="font-mono text-[10px] text-[#34d399] truncate">
                  {adminToken && discordUser
                    ? `@${discordUser.username} · ${
                        lastSavedAt
                          ? `Saved ${new Date(lastSavedAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`
                          : 'Auto-Save'
                      }`
                    : 'Discord Auth Required'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {adminToken && (
                <>
                  <button
                    id="admin-open-dedicated-btn"
                    type="button"
                    onClick={() => {
                      setIsAdminOpen(false);
                      onNavigate('admin');
                    }}
                    title="Open dedicated full-page Admin Workspace (#admin)"
                    className="px-2 py-1 rounded bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 border border-[#38bdf8]/40 text-[#38bdf8] font-mono text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    Full Panel
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoSyncPage((p) => !p)}
                    title="Automatically switch main page when selecting page tab"
                    className={`px-2 py-1 rounded font-mono text-[10px] border transition-colors cursor-pointer ${
                      autoSyncPage
                        ? 'bg-[#38bdf8]/15 border-[#38bdf8]/40 text-[#38bdf8]'
                        : 'bg-[#141422] border-white/[0.08] text-[#94a3b8]'
                    }`}
                  >
                    {autoSyncPage ? 'Sync' : 'No Sync'}
                  </button>

                  <button
                    type="button"
                    onClick={handleQuickExport}
                    title="Export JSON configuration"
                    className="px-2 py-1 rounded bg-[#141422] hover:bg-white/[0.1] border border-white/[0.08] text-[#cbd5e1] font-mono text-[10px] cursor-pointer"
                  >
                    Export
                  </button>

                  <button
                    id="admin-drawer-logout-btn"
                    type="button"
                    onClick={() => void handleLogoutAdmin()}
                    title="Logout and clear authentication session"
                    className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-300 font-mono text-[10px] cursor-pointer whitespace-nowrap"
                  >
                    Logout
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setAdminDockSide((s) => (s === 'left' ? 'right' : 'left'))}
                title="Switch dock side"
                className="px-2 py-1 rounded bg-[#141422] hover:bg-white/[0.1] border border-white/[0.08] text-[#cbd5e1] font-mono text-[10px] cursor-pointer"
              >
                {adminDockSide === 'left' ? 'Dock R' : 'Dock L'}
              </button>

              <button
                id="admin-panel-close-btn"
                type="button"
                onClick={() => setIsAdminOpen(false)}
                aria-label="Close Admin Panel"
                className="w-7 h-7 rounded bg-[#161624] hover:bg-white/[0.12] border border-white/[0.08] text-[#cbd5e1] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          </div>

          <AdminAuthGate
            mode="drawer"
            brandName={content.global.brandName}
            onBackToSite={() => setIsAdminOpen(false)}
            onShowToast={onShowToast}
          >
            {/* Authenticated Discord Profile Dashboard */}
            <ProfileDashboard compact onShowToast={onShowToast} />

            {/* Section / Page Tabs */}
            <div className="px-3 py-2 bg-[#0a0a11] border-b border-white/[0.08] flex items-center gap-1 overflow-x-auto shrink-0 no-scrollbar">
              {ADMIN_TABS.map((tab) => {
                const isActive = activeAdminTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`admin-tab-${tab.id}`}
                    type="button"
                    onClick={() => handleSelectTab(tab)}
                    className={`px-2.5 py-1.5 rounded-md font-mono text-[11px] whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/45 font-semibold'
                        : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05] border border-transparent'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.id === 'inquiries' && newInquiriesCount > 0 && (
                      <span className="px-1 py-0.5 rounded bg-[#f43f5e] text-white text-[9px] leading-none">
                        {newInquiriesCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Active Tab Editor */}
            <div className="flex-1 overflow-y-auto bg-[#08080e]">
              {activeAdminTab === 'global' && <AdminGlobalTab />}
              {activeAdminTab === 'home' && <AdminHomeTab onFocusSection={handleFocusSection} />}
              {activeAdminTab === 'projects' && <AdminProjectsTab />}
              {activeAdminTab === 'creative' && <AdminCreativeTab />}
              {activeAdminTab === 'about' && <AdminAboutTab />}
              {activeAdminTab === 'speedtest' && <AdminSpeedTestTab />}
              {activeAdminTab === 'contact' && <AdminContactTab />}
              {activeAdminTab === 'inquiries' && (
                <AdminInquiriesAndBackupTab onShowToast={onShowToast} />
              )}
              {activeAdminTab === 'activity' && <AdminActivityTab />}
            </div>
          </AdminAuthGate>
        </aside>
      )}
    </>
  );
};
