import React, { useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NavPage, ProjectItem, VideoShowcase } from '../types';
import { AdminTabId } from '../types/siteContent';
import { useSiteContent } from '../context/SiteContentContext';
import { AdminAuthGate } from '../components/AdminAuthGate';
import { ProfileDashboard } from '../components/ProfileDashboard';
import { AdminGlobalTab } from '../components/admin/AdminGlobalTab';
import { AdminHomeTab } from '../components/admin/AdminHomeTab';
import { AdminProjectsTab } from '../components/admin/AdminProjectsTab';
import { AdminCreativeTab } from '../components/admin/AdminCreativeTab';
import { AdminAboutTab } from '../components/admin/AdminAboutTab';
import { AdminActivityTab } from '../components/admin/AdminActivityTab';
import {
  AdminContactTab,
  AdminInquiriesAndBackupTab,
  AdminSpeedTestTab,
} from '../components/admin/AdminContactSpeedTab';
import { HomePage } from './HomePage';
import { WorkPage } from './WorkPage';
import { CreativePage } from './CreativePage';
import { AboutPage } from './AboutPage';
import { SpeedTestPage } from './SpeedTestPage';
import { ContactPage } from './ContactPage';

const VISITOR_SERIES_7D = [
  { label: 'Mon', visitors: 342, caseStudies: 118, bouncePct: 24 },
  { label: 'Tue', visitors: 418, caseStudies: 146, bouncePct: 22 },
  { label: 'Wed', visitors: 495, caseStudies: 184, bouncePct: 21 },
  { label: 'Thu', visitors: 462, caseStudies: 171, bouncePct: 23 },
  { label: 'Fri', visitors: 584, caseStudies: 224, bouncePct: 19 },
  { label: 'Sat', visitors: 512, caseStudies: 196, bouncePct: 20 },
  { label: 'Sun', visitors: 639, caseStudies: 258, bouncePct: 18 },
];

const VISITOR_SERIES_30D = [
  { label: 'Wk 1', visitors: 2140, caseStudies: 740, bouncePct: 25 },
  { label: 'Wk 2', visitors: 2580, caseStudies: 910, bouncePct: 23 },
  { label: 'Wk 3', visitors: 2940, caseStudies: 1120, bouncePct: 20 },
  { label: 'Wk 4', visitors: 3452, caseStudies: 1297, bouncePct: 19 },
];

const PAGE_ENGAGEMENT_DATA = [
  { page: 'Home', views: 1420, avgSec: 168 },
  { page: 'Work', views: 1180, avgSec: 242 },
  { page: 'Creative', views: 890, avgSec: 195 },
  { page: 'SpeedTest', views: 760, avgSec: 154 },
  { page: 'About', views: 520, avgSec: 132 },
  { page: 'Contact', views: 410, avgSec: 118 },
];

type WorkspaceSectionId = 'overview' | AdminTabId;
type PreviewPageId = 'home' | 'work' | 'creative' | 'about' | 'speedtest' | 'contact';

interface AdminPageProps {
  onNavigate: (page: NavPage) => void;
  onOpenCaseStudy: (project: ProjectItem) => void;
  onOpenVideo: (video: VideoShowcase) => void;
  onShowToast: (msg: string) => void;
}

const SIDEBAR_ITEMS: {
  id: WorkspaceSectionId;
  label: string;
  description: string;
  icon: string;
  previewPage?: PreviewPageId;
}[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Site metrics, quick actions, and recent inquiries',
    icon: 'dashboard',
  },
  {
    id: 'global',
    label: 'Global & Brand',
    description: 'Wordmark, theme colors, navbar labels, and footer links',
    icon: 'tune',
    previewPage: 'home',
  },
  {
    id: 'home',
    label: 'Home Page',
    description: 'Hero, telemetry, manifesto, disciplines, stack, pricing',
    icon: 'home',
    previewPage: 'home',
  },
  {
    id: 'projects',
    label: 'Projects & Work',
    description: 'Work header KPIs, featured repos, and project catalog CRUD',
    icon: 'folder_code',
    previewPage: 'work',
  },
  {
    id: 'creative',
    label: 'Creative & Reels',
    description: 'Showreel player, NLE timeline, YouTube hub, and video CRUD',
    icon: 'movie_edit',
    previewPage: 'creative',
  },
  {
    id: 'about',
    label: 'About & Journey',
    description: 'Identity bio, mindset cards, milestones, and workstation rig',
    icon: 'person',
    previewPage: 'about',
  },
  {
    id: 'speedtest',
    label: 'Speed Test',
    description: 'Diagnostic headers, button labels, and default network tag',
    icon: 'speed',
    previewPage: 'speedtest',
  },
  {
    id: 'contact',
    label: 'Contact & Channels',
    description: 'Availability badges, direct links, and brief form copy',
    icon: 'mail',
    previewPage: 'contact',
  },
  {
    id: 'inquiries',
    label: 'Leads & Backup',
    description: 'Manage contact leads, reply via email, export/import JSON',
    icon: 'inbox',
  },
  {
    id: 'activity',
    label: 'Discord Activity',
    description: 'Recent Discord OAuth logins, unlocks, and session audit events',
    icon: 'history',
  },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  onNavigate,
  onOpenCaseStudy,
  onOpenVideo,
  onShowToast,
}) => {
  const {
    content,
    activeAdminTab,
    setActiveAdminTab,
    setIsAdminOpen,
    inquiries,
    updateInquiryStatus,
    deleteInquiry,
    lastSavedAt,
    exportJson,
    disconnectDiscord,
  } = useSiteContent();

  // SEO for Admin Page
  useSEO(pageSEO.admin);

  const [section, setSection] = useState<WorkspaceSectionId>('overview');
  const [analyticsRange, setAnalyticsRange] = useState<'7d' | '30d'>('7d');
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [previewPage, setPreviewPage] = useState<PreviewPageId>('home');
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'new' | 'reviewed' | 'replied'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadForReply, setSelectedLeadForReply] = useState<string | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = inquiries.filter((i) => i.status === 'new').length;
  const activeMeta = SIDEBAR_ITEMS.find((item) => item.id === section) || SIDEBAR_ITEMS[0];

  const activeVisitorSeries = useMemo(
    () => (analyticsRange === '7d' ? VISITOR_SERIES_7D : VISITOR_SERIES_30D),
    [analyticsRange]
  );

  const totalVisitorsInRange = useMemo(
    () => activeVisitorSeries.reduce((acc, row) => acc + row.visitors, 0),
    [activeVisitorSeries]
  );
  const totalCaseStudyInspects = useMemo(
    () => activeVisitorSeries.reduce((acc, row) => acc + row.caseStudies, 0),
    [activeVisitorSeries]
  );

  const handleLogoutAdmin = async () => {
    await disconnectDiscord(onShowToast);
  };

  const handleSelectSection = (next: WorkspaceSectionId) => {
    setSection(next);
    if (next !== 'overview') {
      setActiveAdminTab(next);
    }
    const meta = SIDEBAR_ITEMS.find((item) => item.id === next);
    if (meta?.previewPage) {
      setPreviewPage(meta.previewPage);
    }
  };

  const handleFocusHomeSection = (sectionId: string) => {
    setPreviewPage('home');
    setShowLivePreview(true);
    window.setTimeout(() => {
      const container = previewContainerRef.current;
      const target = container?.querySelector<HTMLElement>(`#${sectionId}`);
      if (container && target) {
        const containerTop = container.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        container.scrollTo({
          top: Math.max(0, container.scrollTop + (targetTop - containerTop) - 16),
          behavior: 'smooth',
        });
      }
    }, 80);
  };

  const handleExportJson = () => {
    const raw = exportJson();
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `site-content-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Exported site configuration JSON');
  };

  const handleOpenInlineDrawer = () => {
    if (section !== 'overview') {
      setActiveAdminTab(section);
    } else {
      setActiveAdminTab(activeAdminTab || 'home');
    }
    const targetRoute = activeMeta.previewPage || 'home';
    onNavigate(targetRoute);
    window.setTimeout(() => {
      setIsAdminOpen(true);
    }, 80);
  };

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = inquiryFilter === 'all' || inq.status === inquiryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      inq.name.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      inq.message.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const directoryRows: {
    id: AdminTabId;
    title: string;
    targetPage: PreviewPageId;
    summary: string;
    countLabel: string;
  }[] = [
    {
      id: 'global',
      title: 'Global & Brand Identity',
      targetPage: 'home',
      summary: `${content.global.brandName} · ${content.global.footer.repoLinks.length + content.global.footer.deploymentLinks.length} footer links`,
      countLabel: 'Header & Footer',
    },
    {
      id: 'home',
      title: 'Home Page Content',
      targetPage: 'home',
      summary: `${content.home.disciplines.cards.length} disciplines · ${content.home.stack.items.length} stack items · ${content.home.pricing.tiers.length} pricing tiers`,
      countLabel: '10 Sections',
    },
    {
      id: 'projects',
      title: 'Work & Projects Catalog',
      targetPage: 'work',
      summary: `${content.workPage.title} · ${content.workPage.featuredRepos.length} featured repos`,
      countLabel: `${content.projects.length} Projects`,
    },
    {
      id: 'creative',
      title: 'Creative Studio & Reels',
      targetPage: 'creative',
      summary: `${content.creativePage.title} · ${content.creativePage.youtubeUploads.length} YouTube uploads`,
      countLabel: `${content.videos.length} Videos`,
    },
    {
      id: 'about',
      title: 'About, Journey & Rig',
      targetPage: 'about',
      summary: `${content.aboutPage.titlePrefix} · ${content.milestones.length} milestones · ${content.rigTools.length} rig items`,
      countLabel: `${content.milestones.length + content.rigTools.length} Entries`,
    },
    {
      id: 'speedtest',
      title: 'WiFi Speed Test Page',
      targetPage: 'speedtest',
      summary: `${content.speedTestPage.titleMain} ${content.speedTestPage.titleHighlight}`,
      countLabel: 'Diagnostic UI',
    },
    {
      id: 'contact',
      title: 'Contact & Channels',
      targetPage: 'contact',
      summary: `${content.contactPage.email} · ${content.contactPage.slotsBadge}`,
      countLabel: 'Brief & Links',
    },
    {
      id: 'inquiries',
      title: 'Inquiries Inbox & Backup',
      targetPage: 'contact',
      summary: `${unreadCount} unread messages · JSON export & factory reset`,
      countLabel: `${inquiries.length} Submissions`,
    },
  ];

  return (
    <AdminAuthGate
      brandName={content.global.brandName}
      onBackToSite={() => onNavigate('home')}
      onShowToast={onShowToast}
    >
      <div
        id="dedicated-admin-workspace"
        data-swarm-ignore="true"
        className="min-h-screen w-full bg-[#09090d] text-neutral-100 flex flex-col"
      >
      {/* Top Workspace Header Bar */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[#0d0d14]/95 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSection('overview')}
            className="text-sm font-display font-bold tracking-tight text-white hover:text-[#38bdf8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded"
          >
            {content.global.brandName} Admin
          </button>
          <span className="text-neutral-600 text-xs" aria-hidden="true">
            /
          </span>
          <span className="text-xs font-mono text-[#94a3b8] truncate">
            {activeMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-block font-mono text-[11px] text-neutral-400 tabular-nums mr-2 whitespace-nowrap">
            {lastSavedAt
              ? `Saved ${new Date(lastSavedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}`
              : 'Auto-save ready'}
          </span>

          {section !== 'overview' && (
            <button
              id="admin-toggle-preview-btn"
              type="button"
              onClick={() => setShowLivePreview((p) => !p)}
              className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                showLivePreview
                  ? 'bg-[#38bdf8]/15 border-[#38bdf8]/40 text-[#38bdf8]'
                  : 'bg-[#14141e] border-white/[0.1] text-neutral-300 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">vertical_split</span>
              <span>{showLivePreview ? 'Hide Preview' : 'Show Preview'}</span>
            </button>
          )}

          <button
            id="admin-export-json-btn"
            type="button"
            onClick={handleExportJson}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141e] hover:bg-[#1b1b29] border border-white/[0.1] text-xs font-medium text-neutral-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export JSON</span>
          </button>

          <button
            id="admin-open-side-drawer-btn"
            type="button"
            onClick={handleOpenInlineDrawer}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141e] hover:bg-[#1b1b29] border border-white/[0.1] text-xs font-medium text-neutral-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <span className="material-symbols-outlined text-[16px]">dock_to_right</span>
            <span>Side Drawer</span>
          </button>

          <button
            id="admin-lock-btn"
            type="button"
            onClick={() => void handleLogoutAdmin()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141e] hover:bg-red-500/15 border border-white/[0.1] hover:border-red-400/40 text-xs font-medium text-neutral-200 hover:text-red-300 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <span className="material-symbols-outlined text-[15px]">logout</span>
            <span>Logout</span>
          </button>

          <button
            id="admin-exit-site-btn"
            type="button"
            onClick={() => onNavigate(previewPage || 'home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-[#38bdf8] text-black hover:text-black text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
          >
            <span>View Live Site</span>
            <span className="material-symbols-outlined text-[15px]">arrow_outward</span>
          </button>
        </div>
      </header>

      {/* Workspace Body: Left Sidebar + Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Desktop Sidebar Navigation */}
        <aside
          aria-label="Admin sections"
          className="w-full lg:w-[260px] shrink-0 bg-[#0c0c12] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col"
        >
          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible no-scrollbar">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  id={`dedicated-admin-nav-${item.id}`}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                    isActive
                      ? 'bg-[#38bdf8]/15 text-white border border-[#38bdf8]/35'
                      : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`material-symbols-outlined text-[17px] shrink-0 ${
                        isActive ? 'text-[#38bdf8]' : 'text-[#64748b]'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.id === 'inquiries' && unreadCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-[#38bdf8] font-semibold">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-auto p-4 border-t border-white/[0.08] space-y-2 text-xs text-[#94a3b8]">
            <p className="leading-relaxed">
              Changes save automatically to browser storage and update every public page immediately.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full py-2 px-3 rounded-lg bg-[#14141e] hover:bg-[#1c1c2a] border border-white/[0.08] text-neutral-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">exit_to_app</span>
              <span>Exit to Portfolio</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {section === 'overview' ? (
            <div className="max-w-6xl mx-auto space-y-8">
              {/* Overview Intro */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Site Content Administration
                  </h1>
                  <p className="text-sm text-[#94a3b8] mt-1">
                    {activeMeta.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectSection('inquiries')}
                    className="px-4 py-2 rounded-lg bg-[#38bdf8] hover:bg-[#7dd3fc] text-black text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    Manage &amp; Reply Leads
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSection('home')}
                    className="px-4 py-2 rounded-lg bg-[#14141e] hover:bg-[#1c1c2a] border border-white/[0.1] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    Edit Home Page
                  </button>
                </div>
              </div>

              {/* Authenticated Discord Profile Dashboard */}
              <ProfileDashboard compact={false} onShowToast={onShowToast} />

              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[#0e0e16] border border-white/[0.08]">
                  <div className="text-xs text-[#94a3b8]">Published Projects</div>
                  <div className="font-display text-2xl font-bold text-white mt-1 tabular-nums">
                    {content.projects.length}
                  </div>
                  <div className="text-xs text-[#64748b] mt-1">
                    Work &amp; Home flagships
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0e0e16] border border-white/[0.08]">
                  <div className="text-xs text-[#94a3b8]">Video Showcases</div>
                  <div className="font-display text-2xl font-bold text-white mt-1 tabular-nums">
                    {content.videos.length}
                  </div>
                  <div className="text-xs text-[#64748b] mt-1">
                    {content.creativePage.youtubeUploads.length} YouTube uploads
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0e0e16] border border-white/[0.08]">
                  <div className="text-xs text-[#94a3b8]">Client Inquiries</div>
                  <div className="font-display text-2xl font-bold text-white mt-1 tabular-nums">
                    {inquiries.length}
                  </div>
                  <div className="text-xs text-[#38bdf8] mt-1 tabular-nums">
                    {unreadCount} awaiting review
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0e0e16] border border-white/[0.08]">
                  <div className="text-xs text-[#94a3b8]">Journey &amp; Rig Items</div>
                  <div className="font-display text-2xl font-bold text-white mt-1 tabular-nums">
                    {content.milestones.length + content.rigTools.length}
                  </div>
                  <div className="text-xs text-[#64748b] mt-1 tabular-nums">
                    {content.milestones.length} milestones · {content.rigTools.length} tools
                  </div>
                </div>
              </div>

              {/* Simulated Portfolio Visitor & Engagement Analytics (Recharts) */}
              <section id="admin-visitor-analytics" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-white">
                        Visitor Metrics &amp; Engagement Telemetry
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-[#38bdf8]/15 border border-[#38bdf8]/30 font-mono text-[10px] uppercase text-[#38bdf8]">
                        Simulated Telemetry
                      </span>
                    </div>
                    <p className="text-xs text-[#94a3b8] mt-0.5 tabular-nums">
                      {totalVisitorsInRange.toLocaleString()} portfolio visits ·{' '}
                      {totalCaseStudyInspects.toLocaleString()} case study drawer opens
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0e0e16] border border-white/[0.08] self-start sm:self-auto">
                    <button
                      id="analytics-range-7d"
                      type="button"
                      onClick={() => setAnalyticsRange('7d')}
                      className={`px-3 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
                        analyticsRange === '7d'
                          ? 'bg-[#38bdf8]/20 text-[#38bdf8] font-semibold'
                          : 'text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      7D
                    </button>
                    <button
                      id="analytics-range-30d"
                      type="button"
                      onClick={() => setAnalyticsRange('30d')}
                      className={`px-3 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
                        analyticsRange === '30d'
                          ? 'bg-[#38bdf8]/20 text-[#38bdf8] font-semibold'
                          : 'text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      30D
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-7 p-4 rounded-xl bg-[#0e0e16] border border-white/[0.08] space-y-3">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#94a3b8]">
                      <span>Traffic &amp; Case Study Inspections</span>
                      <span className="text-[#10b981]">
                        {analyticsRange === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
                      </span>
                    </div>
                    <div className="w-full h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={activeVisitorSeries}>
                          <defs>
                            <linearGradient id="adminVisitorsGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="adminCaseStudiesGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                          <XAxis
                            dataKey="label"
                            tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                            axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#101019',
                              border: '1px solid rgba(255,255,255,0.12)',
                              borderRadius: '10px',
                              fontSize: '11px',
                              fontFamily: 'monospace',
                              color: '#ffffff',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="visitors"
                            name="Unique Visits"
                            stroke="#38bdf8"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#adminVisitorsGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="caseStudies"
                            name="Case Study Opens"
                            stroke="#10b981"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#adminCaseStudiesGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-4 rounded-xl bg-[#0e0e16] border border-white/[0.08] space-y-3">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#94a3b8]">
                      <span>Page Engagement Distribution</span>
                      <span className="text-[#818cf8]">Views by Route</span>
                    </div>
                    <div className="w-full h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={PAGE_ENGAGEMENT_DATA}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                          <XAxis
                            dataKey="page"
                            tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                            axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#101019',
                              border: '1px solid rgba(255,255,255,0.12)',
                              borderRadius: '10px',
                              fontSize: '11px',
                              fontFamily: 'monospace',
                              color: '#ffffff',
                            }}
                          />
                          <Bar
                            dataKey="views"
                            name="Route Views"
                            fill="#818cf8"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </section>

              {/* Editable Sections Directory Table */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">Editable Pages &amp; Modules</h2>
                  <span className="text-xs text-[#94a3b8] font-mono tabular-nums">
                    {directoryRows.length} modules
                  </span>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#0e0e16] overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-[#94a3b8]">
                        <th className="py-3 px-4 font-medium">Section</th>
                        <th className="py-3 px-4 font-medium">Current Summary</th>
                        <th className="py-3 px-4 font-medium text-right">Scope</th>
                        <th className="py-3 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-xs">
                      {directoryRows.map((row) => (
                        <tr key={row.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 px-4 font-medium text-white whitespace-nowrap">
                            {row.title}
                          </td>
                          <td className="py-3 px-4 text-[#94a3b8] max-w-md truncate">
                            {row.summary}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-[#cbd5e1] tabular-nums whitespace-nowrap">
                            {row.countLabel}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSelectSection(row.id)}
                                className="px-2.5 py-1 rounded bg-[#181826] hover:bg-[#38bdf8] text-white hover:text-black font-medium transition-colors cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => onNavigate(row.targetPage)}
                                className="px-2.5 py-1 rounded bg-transparent hover:bg-white/[0.06] text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
                              >
                                Open Page
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Recent Inquiries Management Table */}
              <section className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-semibold text-white">Recent Client Inquiries</h2>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter name or email..."
                      className="px-3 py-1.5 rounded-lg bg-[#0e0e16] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white placeholder:text-neutral-600"
                    />
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0e0e16] border border-white/[0.08]">
                      {(['all', 'new', 'reviewed', 'replied'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setInquiryFilter(status)}
                          className={`px-2.5 py-1 rounded text-xs capitalize transition-colors cursor-pointer ${
                            inquiryFilter === status
                              ? 'bg-[#1c1c2c] text-white font-medium'
                              : 'text-[#94a3b8] hover:text-white'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="p-8 rounded-xl border border-white/[0.08] bg-[#0e0e16] text-center space-y-3">
                    <p className="text-sm text-[#94a3b8]">
                      {inquiries.length === 0
                        ? 'No contact submissions recorded yet. Briefs submitted on the Contact page or modal appear here immediately.'
                        : 'No inquiries match the current search or status filter.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="px-4 py-2 rounded-lg bg-[#161624] hover:bg-[#1e1e30] border border-white/[0.1] text-xs font-medium text-white cursor-pointer transition-colors"
                    >
                      Open Contact Page
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/[0.08] bg-[#0e0e16] overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[11px] font-mono uppercase tracking-wider text-[#94a3b8]">
                          <th className="py-3 px-4 font-medium">Sender</th>
                          <th className="py-3 px-4 font-medium">Scope &amp; Timeline</th>
                          <th className="py-3 px-4 font-medium">Message</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium text-right">Received</th>
                          <th className="py-3 px-4 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] text-xs">
                        {filteredInquiries.map((inq) => (
                          <tr key={inq.id} className="hover:bg-white/[0.02] transition-colors align-top">
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-medium text-white">{inq.name}</div>
                              <div className="font-mono text-[11px] text-[#38bdf8]">{inq.email}</div>
                            </td>
                            <td className="py-3 px-4 text-[#cbd5e1] whitespace-nowrap font-mono text-[11px]">
                              {inq.scope} · {inq.timeline}
                            </td>
                            <td className="py-3 px-4 text-[#94a3b8] max-w-sm">
                              <p className="line-clamp-2">{inq.message}</p>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <select
                                value={inq.status}
                                onChange={(e) =>
                                  updateInquiryStatus(
                                    inq.id,
                                    e.target.value as 'new' | 'reviewed' | 'replied'
                                  )
                                }
                                className="px-2 py-1 rounded bg-[#14141e] border border-white/[0.1] font-mono text-[11px] text-white cursor-pointer focus:outline-none focus:border-[#38bdf8]"
                              >
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="replied">Replied</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-[11px] text-[#94a3b8] tabular-nums whitespace-nowrap">
                              {new Date(inq.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLeadForReply(inq.id);
                                    handleSelectSection('inquiries');
                                  }}
                                  className="text-[#38bdf8] hover:text-[#7dd3fc] font-mono text-[11px] font-semibold cursor-pointer"
                                >
                                  Reply
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteInquiry(inq.id)}
                                  className="text-red-400 hover:text-red-300 font-mono text-[11px] cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          ) : (
            <div className="max-w-[1600px] mx-auto space-y-5">
              {/* Editor Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white tracking-tight">
                    {activeMeta.label}
                  </h1>
                  <p className="text-xs text-[#94a3b8] mt-0.5">{activeMeta.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSection('overview')}
                    className="px-3 py-1.5 rounded-lg bg-[#14141e] hover:bg-[#1c1c2a] border border-white/[0.1] text-xs font-medium text-neutral-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    Back to Overview
                  </button>
                  {activeMeta.previewPage && (
                    <button
                      type="button"
                      onClick={() => onNavigate(activeMeta.previewPage!)}
                      className="px-3 py-1.5 rounded-lg bg-[#14141e] hover:bg-[#1c1c2a] border border-white/[0.1] text-xs font-medium text-[#38bdf8] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      Open Live Route
                    </button>
                  )}
                </div>
              </div>

              {/* Split Editor + Live Preview Grid */}
              <div
                className={`grid grid-cols-1 gap-6 items-start ${
                  showLivePreview ? 'xl:grid-cols-12' : ''
                }`}
              >
                <div
                  id="dedicated-admin-editor-pane"
                  className={`${
                    showLivePreview ? 'xl:col-span-5' : 'max-w-4xl w-full'
                  } rounded-xl border border-white/[0.08] bg-[#08080e] overflow-hidden`}
                >
                  {section === 'global' && <AdminGlobalTab />}
                  {section === 'home' && <AdminHomeTab onFocusSection={handleFocusHomeSection} />}
                  {section === 'projects' && <AdminProjectsTab />}
                  {section === 'creative' && <AdminCreativeTab />}
                  {section === 'about' && <AdminAboutTab />}
                  {section === 'speedtest' && <AdminSpeedTestTab />}
                  {section === 'contact' && <AdminContactTab />}
                  {section === 'inquiries' && (
                    <AdminInquiriesAndBackupTab
                      onShowToast={onShowToast}
                      defaultSelectedLeadId={selectedLeadForReply}
                    />
                  )}
                  {section === 'activity' && <AdminActivityTab />}
                </div>

                {showLivePreview && (
                  <div className="hidden xl:flex xl:col-span-7 flex-col rounded-xl border border-white/[0.08] bg-[#08080a] overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#0e0e16] border-b border-white/[0.08] flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-[#94a3b8] truncate">
                        Live Site Preview · /{previewPage === 'home' ? '' : `#${previewPage}`}
                      </span>
                      <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#14141e] border border-white/[0.08]">
                        {(['home', 'work', 'creative', 'about', 'speedtest', 'contact'] as PreviewPageId[]).map(
                          (pageKey) => (
                            <button
                              key={pageKey}
                              type="button"
                              onClick={() => setPreviewPage(pageKey)}
                              className={`px-2 py-1 rounded text-[11px] font-mono capitalize transition-colors cursor-pointer ${
                                previewPage === pageKey
                                  ? 'bg-[#38bdf8]/20 text-[#38bdf8] font-semibold'
                                  : 'text-[#94a3b8] hover:text-white'
                              }`}
                            >
                              {pageKey}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div
                      ref={previewContainerRef}
                      id="dedicated-admin-live-preview"
                      className="h-[calc(100vh-195px)] overflow-y-auto overflow-x-hidden bg-[#08080a]"
                    >
                      {previewPage === 'home' && (
                        <HomePage
                          onNavigate={(p) => {
                            if (p !== 'admin') setPreviewPage(p);
                          }}
                          onOpenCaseStudy={onOpenCaseStudy}
                          onOpenVideo={onOpenVideo}
                          onOpenContact={() => setPreviewPage('contact')}
                          onShowToast={onShowToast}
                        />
                      )}
                      {previewPage === 'work' && (
                        <WorkPage
                          onOpenCaseStudy={onOpenCaseStudy}
                          onOpenContact={() => setPreviewPage('contact')}
                          onShowToast={onShowToast}
                        />
                      )}
                      {previewPage === 'creative' && (
                        <CreativePage
                          onOpenVideo={onOpenVideo}
                          onOpenContact={() => setPreviewPage('contact')}
                          onShowToast={onShowToast}
                        />
                      )}
                      {previewPage === 'about' && (
                        <AboutPage
                          onOpenContact={() => setPreviewPage('contact')}
                          onShowToast={onShowToast}
                        />
                      )}
                      {previewPage === 'speedtest' && (
                        <SpeedTestPage
                          onOpenContact={() => setPreviewPage('contact')}
                          onShowToast={onShowToast}
                        />
                      )}
                      {previewPage === 'contact' && (
                        <ContactPage
                          onNavigate={(p) => {
                            if (p !== 'admin') setPreviewPage(p);
                          }}
                          onShowToast={onShowToast}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
      </div>
    </AdminAuthGate>
  );
};
