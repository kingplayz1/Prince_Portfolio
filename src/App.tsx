import { useState, useEffect } from 'react';
import { NavPage, ProjectItem, VideoShowcase } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { ContactModal } from './components/ContactModal';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { TermsModal } from './components/TermsModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CursorConstructionEngine } from './components/CursorConstructionEngine';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SectionNavigator } from './components/SectionNavigator';
import { ConstructionStage } from './types/cursorBuilder';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { CreativePage } from './pages/CreativePage';
import { AboutPage } from './pages/AboutPage';
import { SpeedTestPage } from './pages/SpeedTestPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { useStickySectionHeadings } from './utils/stickySectionHeadings';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { AdminPanelDrawer } from './components/AdminPanelDrawer';
import { DiscordAuthModal } from './components/DiscordAuthModal';

function AppShell() {
  const { content } = useSiteContent();
  const [currentPage, setCurrentPage] = useState<NavPage>(() => {
    if (typeof window === 'undefined') return 'home';
    const rawHash = window.location.hash.replace(/^#/, '').trim().toLowerCase();
    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (rawHash === 'admin' || path === '/admin') return 'admin';
    return 'home';
  });
  const [constructionStage, setConstructionStage] = useState<ConstructionStage>('stage01_navbar');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isCookieSettingsOpen, setIsCookieSettingsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedProject = selectedProjectId
    ? content.projects.find((p) => p.id === selectedProjectId) || null
    : null;
  const selectedVideo = selectedVideoId
    ? content.videos.find((v) => v.id === selectedVideoId) || null
    : null;

  useStickySectionHeadings(currentPage);

  const handleReplayBuild = () => {
    window.dispatchEvent(new CustomEvent('devsys:replay-construction'));
  };

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleNavigate = (page: NavPage) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      const nextHash = page === 'home' ? '' : `#${page}`;
      if (nextHash) {
        window.history.replaceState(null, '', nextHash);
      } else if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.dispatchEvent(new CustomEvent('devsys:swarm-vent', { detail: { state: 'closed', phase: 'nav' } }));
      window.dispatchEvent(new CustomEvent('devsys:page-change', { detail: page }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (page !== 'home' && typeof document !== 'undefined') {
      document.body.classList.remove('devsys-constructing');
    }
  };

  // Site-wide Deep Linking (#intro, #core-disciplines, #work, #contact, etc.)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const HASH_SECTION_ALIASES: Record<string, string> = {
      'intro': 'intro',
      '01-intro': 'intro',
      'hero': 'intro',
      'hero-main-section': 'intro',
      'manifesto': 'manifesto',
      '02-manifesto': 'manifesto',
      'home-manifesto-about-section': 'manifesto',
      'core-disciplines': 'core-disciplines',
      '03-core-disciplines': 'core-disciplines',
      'core-disciplines-section': 'core-disciplines',
      'engineered-work': 'engineered-work',
      '04-engineered-work': 'engineered-work',
      'selected-work-section': 'engineered-work',
      'stack-runtimes': 'stack-runtimes',
      '05-stack-runtimes': 'stack-runtimes',
      'home-skills-section': 'stack-runtimes',
      'developer-terminal': 'developer-terminal',
      '06-developer-terminal': 'developer-terminal',
      'terminal-sandbox': 'developer-terminal',
      'creative-broadcast': 'creative-broadcast',
      '07-creative-broadcast': 'creative-broadcast',
      'creative-broadcast-section': 'creative-broadcast',
      'open-source': 'open-source',
      '08-open-source': 'open-source',
      'open-source-section': 'open-source',
      'engagement-pricing': 'engagement-pricing',
      '09-engagement-pricing': 'engagement-pricing',
      'home-pricing-section': 'engagement-pricing',
      'direct-handshake': 'direct-handshake',
      '10-direct-handshake': 'direct-handshake',
      'direct-handshake-section': 'direct-handshake',
      'footer': 'footer',
      '11-footer': 'footer',
      'main-footer-section': 'footer',
    };

    const resolveDeepLinkHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '').trim().toLowerCase();
      const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      if (!rawHash && path === '/admin') {
        setCurrentPage('admin');
        window.dispatchEvent(new CustomEvent('devsys:page-change', { detail: 'admin' }));
        document.body.classList.remove('devsys-constructing');
        return;
      }
      if (!rawHash) return;

      if (rawHash === 'work' || rawHash === 'creative' || rawHash === 'about' || rawHash === 'speedtest' || rawHash === 'contact' || rawHash === 'home' || rawHash === 'admin') {
        setCurrentPage(rawHash as NavPage);
        window.dispatchEvent(new CustomEvent('devsys:page-change', { detail: rawHash }));
        if (rawHash === 'admin') {
          document.body.classList.remove('devsys-constructing');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const targetId = HASH_SECTION_ALIASES[rawHash] || rawHash;
      if (targetId) {
        setCurrentPage('home');
        window.dispatchEvent(new CustomEvent('devsys:deep-link', { detail: targetId }));
        window.setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
            window.scrollTo({ top, behavior: 'smooth' });
          }
        }, 90);
      }
    };

    resolveDeepLinkHash();
    window.addEventListener('hashchange', resolveDeepLinkHash);
    return () => window.removeEventListener('hashchange', resolveDeepLinkHash);
  }, []);

  const handleOpenCaseStudy = (project: ProjectItem) => {
    setSelectedProjectId(project.id);
  };

  const handleCloseCaseStudy = () => {
    setSelectedProjectId(null);
  };

  const handleOpenVideo = (video: VideoShowcase) => {
    setSelectedVideoId(video.id);
  };

  const handleCloseVideo = () => {
    setSelectedVideoId(null);
  };

  const handleOpenContact = () => {
    handleNavigate('contact');
  };

  const handleCloseContact = () => {
    setIsContactOpen(false);
  };

  const isAdminRoute = currentPage === 'admin';

  return (
    <div className="min-h-screen overflow-x-clip bg-[#08080a] text-neutral-100 font-sans selection:bg-[#818cf8]/40 selection:text-white flex flex-col">
      {/* Subtle Fixed Viewport Scroll Percentage Progress Bar */}
      {!isAdminRoute && <ScrollProgressBar />}

      {/* Real-time Cursor Construction Engine Overlay & Virtual Builder Agents */}
      <CursorConstructionEngine
        onStageChange={setConstructionStage}
        onShowToast={showToast}
      />

      {/* Top Navbar & Mobile Bottom Dock */}
      {!isAdminRoute && (
        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onOpenContact={handleOpenContact}
          constructionStage={constructionStage}
        />
      )}

      {/* Main View Area */}
      <main className={isAdminRoute ? 'flex-1 flex flex-col w-full' : 'flex-1 flex flex-col w-full pt-16 pb-20 lg:pb-0'}>
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenCaseStudy={handleOpenCaseStudy}
            onOpenVideo={handleOpenVideo}
            onOpenContact={handleOpenContact}
            onShowToast={showToast}
            constructionStage={constructionStage}
            onReplayBuild={handleReplayBuild}
          />
        )}

        {currentPage === 'work' && (
          <WorkPage
            onOpenCaseStudy={handleOpenCaseStudy}
            onOpenContact={handleOpenContact}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'creative' && (
          <CreativePage
            onOpenVideo={handleOpenVideo}
            onOpenContact={handleOpenContact}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onOpenContact={handleOpenContact}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'speedtest' && (
          <SpeedTestPage
            onOpenContact={handleOpenContact}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            onNavigate={handleNavigate}
            onOpenCaseStudy={handleOpenCaseStudy}
            onOpenVideo={handleOpenVideo}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Scroll-Activated Floating Section Navigator Overlay */}
      {!isAdminRoute && <SectionNavigator currentPage={currentPage} />}

      {/* Side Live CMS Admin Panel Drawer */}
      <AdminPanelDrawer
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onShowToast={showToast}
      />

      {/* Universal Signature Monolith Footer */}
      {!isAdminRoute && (
        <Footer
          onShowToast={showToast}
          onNavigate={handleNavigate}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
          onOpenTerms={() => setIsTermsOpen(true)}
          onOpenCookies={() => setIsCookieSettingsOpen(true)}
          constructionStage={constructionStage}
        />
      )}

      {/* Interactive Overlays & Modals */}
      <CaseStudyDrawer
        project={selectedProject}
        isOpen={Boolean(selectedProject)}
        onClose={handleCloseCaseStudy}
        onShowToast={showToast}
      />

      <VideoPlayerModal
        video={selectedVideo}
        isOpen={Boolean(selectedVideo)}
        onClose={handleCloseVideo}
        onShowToast={showToast}
      />

      <ContactModal
        isOpen={isContactOpen}
        onClose={handleCloseContact}
        onShowToast={showToast}
      />

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />

      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />

      <DiscordAuthModal onShowToast={showToast} />

      {/* Cookie Consent Banner & Preferences HUD */}
      {!isAdminRoute && (
        <CookieConsentBanner
          onShowToast={showToast}
          forceOpen={isCookieSettingsOpen}
          onCloseSettings={() => setIsCookieSettingsOpen(false)}
        />
      )}

      {/* Real-time Toast Notifications */}
      <Toast message={toastMessage} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteContentProvider>
        <AppShell />
      </SiteContentProvider>
    </ErrorBoundary>
  );
}
