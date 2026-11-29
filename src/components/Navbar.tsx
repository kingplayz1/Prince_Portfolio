import React, { useEffect, useRef, useState } from 'react';
import { NavPage } from '../types';
import { ConstructionStage } from '../types/cursorBuilder';
import { computeViewportSectionState, SectionInViewDetail } from '../hooks/useSectionInView';
import { useSiteContent } from '../context/SiteContentContext';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  onOpenContact: () => void;
  constructionStage?: ConstructionStage;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenContact,
  constructionStage
}) => {
  const {
    content,
    setIsAdminOpen,
    discordUser,
    discordConfigured,
    discordLoading,
    discordError,
    setIsDiscordModalOpen,
  } = useSiteContent();
  const { global } = content;
  const { nav } = global;
  const discordAuthState = discordLoading
    ? 'connecting'
    : discordUser
    ? 'authenticated'
    : discordError
    ? 'error'
    : !discordConfigured
    ? 'setup-required'
    : 'unauthenticated';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [swarmVentState, setSwarmVentState] = useState<
    'closed' | 'opening' | 'open' | 'docking'
  >('closed');
  const [activeSection, setActiveSection] = useState<SectionInViewDetail | null>(() => {
    if (typeof window === 'undefined') return null;
    return computeViewportSectionState().active;
  });
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleSectionInView = (event: Event) => {
      const detail = (event as CustomEvent<SectionInViewDetail>).detail;
      if (detail) {
        if (headerRef.current) {
          headerRef.current.setAttribute('data-active-section', detail.landmark);
        }
        setActiveSection(detail);
      }
    };
    const handlePageChange = () => {
      if (headerRef.current) {
        headerRef.current.setAttribute('data-swarm-vent', 'closed');
      }
      setSwarmVentState('closed');
      window.requestAnimationFrame(() => {
        const next = computeViewportSectionState().active;
        if (next) {
          if (headerRef.current) {
            headerRef.current.setAttribute('data-active-section', next.landmark);
          }
          setActiveSection(next);
        }
      });
    };
    const handleSwarmVent = (event: Event) => {
      const detail = (event as CustomEvent<{ state?: string }>).detail;
      const next = detail?.state;
      if (next === 'opening' || next === 'open' || next === 'docking' || next === 'closed') {
        if (headerRef.current) {
          headerRef.current.setAttribute('data-swarm-vent', next);
        }
        setSwarmVentState(next);
      }
    };
    window.addEventListener('devsys:section-in-view', handleSectionInView);
    window.addEventListener('devsys:page-change', handlePageChange);
    window.addEventListener('devsys:swarm-vent', handleSwarmVent);
    return () => {
      window.removeEventListener('devsys:section-in-view', handleSectionInView);
      window.removeEventListener('devsys:page-change', handlePageChange);
      window.removeEventListener('devsys:swarm-vent', handleSwarmVent);
    };
  }, []);

  const sectionInViewLandmark = activeSection?.landmark || '';
  const showScrolledSectionIndicator =
    Boolean(activeSection?.label) &&
    (activeSection?.scrollY ?? 0) > 24 &&
    sectionInViewLandmark !== 'hero' &&
    sectionInViewLandmark !== 'telemetry';

  const homeSectionToNav: NavPage | null =
    currentPage === 'home'
      ? sectionInViewLandmark === 'engineered-work' || sectionInViewLandmark === 'contributions'
        ? 'work'
        : sectionInViewLandmark === 'broadcast'
        ? 'creative'
        : sectionInViewLandmark === 'manifesto' ||
          sectionInViewLandmark === 'core-disciplines' ||
          sectionInViewLandmark === 'stack-runtimes'
        ? 'about'
        : null
      : null;

  const handleNavClick = (page: NavPage) => {
    if (page === 'contact') {
      onNavigate('contact');
    } else {
      onNavigate(page);
    }
    setMobileMenuOpen(false);
  };

  const isVentActive = swarmVentState !== 'closed';

  return (
    <>
      <header
        ref={headerRef}
        id="main-navbar-header"
        data-construct="pending"
        data-active-section={sectionInViewLandmark}
        data-swarm-vent={swarmVentState}
        className={`fixed top-0 left-0 right-0 h-16 max-h-16 z-50 transition-colors duration-200 overflow-hidden ${
          constructionStage === 'stage01_navbar' ||
          constructionStage === 'stage_blueprint' ||
          constructionStage === 'stage_layout'
            ? 'border-b border-[#38bdf8] shadow-[0_4px_30px_rgba(56,189,248,0.3)] construction-wireframe-active'
            : 'border-b border-white/[0.08]'
        }`}
      >
        {/* Designer Glass Backdrop Panel Target */}
        <div
          id="navbar-glass-panel"
          data-construct="pending"
          data-construct-type="glass"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4rem', maxHeight: '4rem' }}
          className="absolute inset-0 h-16 max-h-16 bg-[#08080a]/92 backdrop-blur-2xl pointer-events-none transition-all duration-500 border-b border-white/[0.06] shadow-[0_4px_30px_rgba(0,0,0,0.6)]"
        />

        {/* Architect SVG Perimeter Stroke Drawing Target */}
        <svg
          id="navbar-container-outline"
          data-construct-type="outline"
          className="absolute bottom-0 left-0 right-0 h-[2px] w-full pointer-events-none -z-5"
          preserveAspectRatio="none"
          viewBox="0 0 1440 2"
        >
          <path
            d="M 0 1 L 1440 1"
            stroke="#38bdf8"
            strokeWidth="2"
            fill="none"
            className="transition-all duration-300"
          />
        </svg>

        <div className="h-16 max-w-[1440px] mx-auto px-4 sm:px-5 xl:px-12 flex items-center justify-between gap-2.5 xl:gap-8 relative z-20">
          {/* Zone 1: Wordmark + Scrolled Section Context */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="nav-swarm-surround-left text-left cursor-pointer group whitespace-nowrap shrink-0 flex items-baseline gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded-md"
          >
            <span
              id="navbar-logo-text"
              data-construct="pending"
              data-construct-type="text"
              className="font-display text-base xl:text-lg font-bold uppercase tracking-tight text-white group-hover:text-[#818cf8] transition-colors"
            >
              {global.brandName.split('').map((ch, i) => (
                <span key={`${ch}-${i}`} className="construct-char">
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </span>
            <span
              id="navbar-logo-subtitle"
              className="font-mono text-xs text-[#94a3b8] hidden xl:inline-flex items-center gap-1.5"
            >
              {showScrolledSectionIndicator ? (
                <span className="text-[#cbd5e1] truncate max-w-[165px]">
                  · {activeSection?.label}
                </span>
              ) : (
                global.brandSubtitle
              )}
            </span>
          </button>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            id="navbar-nav-links"
            data-construct="pending"
            aria-label="Primary navigation"
            className="nav-swarm-surround-left hidden lg:flex items-center gap-2.5 xl:gap-5 text-[11px] xl:text-xs font-mono uppercase tracking-normal xl:tracking-wider text-[#94a3b8]"
          >
            <button
              id="nav-link-home"
              type="button"
              onClick={() => handleNavClick('home')}
              className={`whitespace-nowrap shrink-0 transition-all cursor-pointer hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 py-0.5 ${
                currentPage === 'home'
                  ? 'text-[#818cf8] font-bold border-b border-[#818cf8]'
                  : ''
              }`}
            >
              {nav.home}
            </button>
            <button
              id="nav-link-work"
              type="button"
              onClick={() => handleNavClick('work')}
              className={`whitespace-nowrap shrink-0 transition-all cursor-pointer hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 py-0.5 ${
                currentPage === 'work'
                  ? 'text-[#818cf8] font-bold border-b border-[#818cf8]'
                  : homeSectionToNav === 'work'
                  ? 'text-white border-b border-[#38bdf8]/70'
                  : ''
              }`}
            >
              {nav.work}
            </button>
            <button
              id="nav-link-creative"
              type="button"
              onClick={() => handleNavClick('creative')}
              className={`whitespace-nowrap shrink-0 transition-all cursor-pointer hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 py-0.5 ${
                currentPage === 'creative'
                  ? 'text-[#818cf8] font-bold border-b border-[#818cf8]'
                  : homeSectionToNav === 'creative'
                  ? 'text-white border-b border-[#38bdf8]/70'
                  : ''
              }`}
            >
              {nav.creative}
            </button>
            <button
              id="nav-link-about"
              type="button"
              onClick={() => handleNavClick('about')}
              className={`whitespace-nowrap shrink-0 transition-all cursor-pointer hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 py-0.5 ${
                currentPage === 'about'
                  ? 'text-[#818cf8] font-bold border-b border-[#818cf8]'
                  : homeSectionToNav === 'about'
                  ? 'text-white border-b border-[#38bdf8]/70'
                  : ''
              }`}
            >
              {nav.about}
            </button>
            <button
              id="nav-link-speedtest"
              type="button"
              onClick={() => handleNavClick('speedtest')}
              className={`whitespace-nowrap shrink-0 transition-all cursor-pointer hover:text-[#38bdf8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] rounded px-1 py-0.5 flex items-center gap-1 ${
                currentPage === 'speedtest'
                  ? 'text-[#38bdf8] font-bold border-b border-[#38bdf8]'
                  : ''
              }`}
            >
              <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">speed</span>
              <span>{nav.speedtest}</span>
            </button>
          </nav>

          {/* Zone 3: Swarm Rebuild (AC Vent / Chest Hatch) + Direct Contact CTA */}
          <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
            <div
              id="swarm-rebuild-vent-housing"
              data-swarm-vent-state={swarmVentState}
              className="relative hidden sm:inline-flex items-center justify-center shrink-0"
            >
              <button
                id="navbar-swarm-rebuild-btn"
                type="button"
                onClick={() => {
                  if (currentPage !== 'home') {
                    onNavigate('home');
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent('devsys:replay-construction'));
                    }, 120);
                  } else {
                    window.dispatchEvent(new CustomEvent('devsys:replay-construction'));
                  }
                }}
                className={`relative z-20 inline-flex items-center justify-center gap-1.5 h-9 px-2.5 xl:px-3 rounded-lg font-mono text-[11px] transition-colors duration-200 cursor-pointer shadow-sm group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                  isVentActive
                    ? 'bg-[#0c1a2e] text-[#38bdf8] border border-[#38bdf8]/80 shadow-[0_0_24px_rgba(56,189,248,0.38)]'
                    : 'bg-[#141422] hover:bg-[#1e1e34] text-[#cbd5e1] hover:text-[#38bdf8] border border-white/10 hover:border-[#38bdf8]/40'
                }`}
                title="Wipe page to blank canvas and rebuild with multiplayer swarm (Alt+Shift+S)"
              >
                <span className="material-symbols-outlined text-[15px] text-[#38bdf8] group-hover:rotate-90 transition-transform duration-200">
                  auto_mode
                </span>
                <span className="font-semibold">{nav.swarmLabel}</span>
                <span className="hidden xl:inline text-[9px] px-1 py-0.5 rounded bg-black/50 text-neutral-400 font-sans border border-white/5">
                  ⌥⇧S
                </span>
              </button>

              {/* Bottom-side AC Vent / Chest Opening Aperture & Hinged Flap */}
              <div
                id="swarm-vent-cavity"
                aria-hidden="true"
                className="pointer-events-none absolute left-1.5 right-1.5 top-[calc(100%-2px)] z-10 flex flex-col items-center"
              >
                <div id="swarm-vent-aperture" className="swarm-vent-chamber w-full overflow-hidden">
                  <div className="h-[12px] w-full bg-gradient-to-b from-[#061828] via-[#0c2d48] to-[#02060d] border-x border-[#38bdf8]/75 flex flex-col justify-evenly items-center px-1.5 shadow-[inset_0_2px_10px_rgba(56,189,248,0.65)]">
                    <span className="w-full h-[1px] bg-[#38bdf8]/60 rounded-full" />
                    <span className="w-4/5 h-[1px] bg-[#34d399]/75 rounded-full animate-pulse" />
                  </div>
                </div>
                <div
                  id="swarm-vent-flap"
                  className="swarm-vent-door w-full h-[7px] rounded-b-md bg-gradient-to-b from-[#1e293b] to-[#0f172a] border border-[#38bdf8]/70 shadow-[0_6px_16px_rgba(56,189,248,0.45)] flex items-center justify-center"
                >
                  <span className="w-7 h-[1.5px] rounded-full bg-[#38bdf8]/80" />
                </div>
              </div>
            </div>

            <div className="nav-swarm-surround-right flex items-center gap-2 xl:gap-2.5 shrink-0">
              <button
                id="navbar-cta-btn"
                data-construct="pending"
                data-construct-type="button"
                type="button"
                onClick={() => {
                  handleNavClick('contact');
                  onOpenContact();
                }}
                aria-current={currentPage === 'contact' ? 'page' : undefined}
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 xl:px-4 font-mono text-[11px] xl:text-xs uppercase font-bold tracking-wider rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] ${
                  currentPage === 'contact'
                    ? 'bg-[#818cf8] text-white shadow-[0_2px_16px_rgba(129,140,248,0.45)]'
                    : 'bg-white text-black hover:bg-[#818cf8] hover:text-white shadow-[0_2px_12px_rgba(255,255,255,0.08)]'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]">mail</span>
                <span>{nav.ctaLabel}</span>
              </button>

              {/* Finisher Seal Point (out of flex flow so right spacing stays exact) */}
              <span id="navbar-seal-point" className="absolute right-4 top-1/2 w-1 h-1 pointer-events-none" />

              {/* Mobile Hamburger toggle */}
              <button
                id="navbar-mobile-menu-btn"
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-9 h-9 lg:hidden flex items-center justify-center rounded-lg bg-[#14141e] text-[#cbd5e1] hover:text-white border border-white/[0.08] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
                aria-label="Toggle navigation drawer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {mobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-6 py-4 bg-[#0a0a0f]/98 backdrop-blur-xl border-b border-white/[0.08] flex flex-col gap-3">
            <nav className="flex flex-col gap-2 font-mono text-xs uppercase tracking-wider">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                  currentPage === 'home' ? 'bg-[#181824] text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:bg-[#12121a]'
                }`}
              >
                <span>01. Home</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('work')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                  currentPage === 'work' ? 'bg-[#181824] text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:bg-[#12121a]'
                }`}
              >
                <span>02. Selected Work</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('creative')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                  currentPage === 'creative' ? 'bg-[#181824] text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:bg-[#12121a]'
                }`}
              >
                <span>03. Creative Studio</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('about')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                  currentPage === 'about' ? 'bg-[#181824] text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:bg-[#12121a]'
                }`}
              >
                <span>04. About &amp; Journey</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('speedtest')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                  currentPage === 'speedtest' ? 'bg-[#0369a1]/30 text-[#38bdf8] font-bold' : 'text-[#94a3b8] hover:bg-[#12121a]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-[#38bdf8]">speed</span>
                  <span>05. WiFi Speed Test</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className={`py-2.5 px-3 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                  currentPage === 'contact' ? 'bg-[#181824] text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:bg-[#12121a]'
                }`}
              >
                <span>06. Contact</span>
              </button>
            </nav>
            <div className="pt-2 border-t border-white/[0.08] flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (currentPage !== 'home') {
                    onNavigate('home');
                    setTimeout(() => {
                      window.dispatchEvent(new CustomEvent('devsys:replay-construction'));
                    }, 120);
                  } else {
                    window.dispatchEvent(new CustomEvent('devsys:replay-construction'));
                  }
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#141424] hover:bg-[#1e1e34] text-[#38bdf8] border border-[#38bdf8]/30 font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-sm">auto_mode</span>
                <span>Swarm Rebuild (Live)</span>
              </button>
              <button
                id="mobile-dedicated-admin-btn"
                type="button"
                onClick={() => handleNavClick('admin')}
                className="w-full py-2.5 px-4 rounded-lg bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 text-[#38bdf8] border border-[#38bdf8]/35 font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
                <span>Dedicated Admin Panel</span>
              </button>
              <button
                id="mobile-discord-login-btn"
                type="button"
                data-discord-status={discordAuthState}
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsDiscordModalOpen(true);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#5865F2]/20 hover:bg-[#5865F2]/30 text-white border border-[#5865F2]/40 font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-sm text-[#818cf8]">
                  {discordUser ? 'verified_user' : discordLoading ? 'sync' : 'login'}
                </span>
                <span>
                  {discordLoading
                    ? 'Connecting Discord...'
                    : discordUser
                    ? `Connected: @${discordUser.username}`
                    : 'Login with Discord'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsAdminOpen(true);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#12121e] hover:bg-[#1a1a2e] text-[#cbd5e1] border border-white/[0.12] font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-sm text-[#38bdf8]">tune</span>
                <span>Open Site Admin</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleNavClick('contact');
                  onOpenContact();
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-white hover:bg-[#818cf8] hover:text-white text-black font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-sm">send</span>
                <span>{nav.ctaLabel}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Dock (always easily thumb accessible) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden pb-safe bg-[#08080a]/95 backdrop-blur-xl border-t border-white/[0.08] shadow-[0_-4px_20px_rgba(0,0,0,0.8)]">
        <div className="flex justify-around items-center h-14 px-1">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors cursor-pointer ${
              currentPage === 'home' ? 'text-[#818cf8] font-bold' : 'text-[#94a3b8]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">grid_view</span>
            <span className="font-mono text-[8px] uppercase mt-0.5 tracking-wider">Home</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('work')}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors cursor-pointer ${
              currentPage === 'work' ? 'text-[#818cf8] font-bold' : 'text-[#94a3b8]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">code</span>
            <span className="font-mono text-[8px] uppercase mt-0.5 tracking-wider">Work</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('creative')}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors cursor-pointer ${
              currentPage === 'creative' ? 'text-[#818cf8] font-bold' : 'text-[#94a3b8]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">movie_edit</span>
            <span className="font-mono text-[8px] uppercase mt-0.5 tracking-wider">Studio</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('about')}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors cursor-pointer ${
              currentPage === 'about' ? 'text-[#818cf8] font-bold' : 'text-[#94a3b8]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">person</span>
            <span className="font-mono text-[8px] uppercase mt-0.5 tracking-wider">About</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('speedtest')}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors cursor-pointer ${
              currentPage === 'speedtest' ? 'text-[#38bdf8] font-bold' : 'text-[#94a3b8]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">speed</span>
            <span className="font-mono text-[8px] uppercase mt-0.5 tracking-wider">Speed</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleNavClick('contact');
              onOpenContact();
            }}
            className={`flex flex-col items-center justify-center min-w-[44px] min-h-[44px] transition-colors cursor-pointer ${
              currentPage === 'contact' ? 'text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:text-[#818cf8]'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">mail</span>
            <span className="font-mono text-[8px] uppercase mt-0.5 tracking-wider">Talk</span>
          </button>
        </div>
      </nav>
    </>
  );
};
