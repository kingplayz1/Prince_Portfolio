import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useVelocity, useSpring, useReducedMotion } from 'framer-motion';
import { ProjectItem, VideoShowcase, NavPage } from '../types';
import { ConstructionStage } from '../types/cursorBuilder';
import { CoreDisciplineCard } from '../types/siteContent';
import { StickySectionLabel } from '../components/StickySectionLabel';
import { OpenSourceGitHubPanel } from '../components/OpenSourceGitHubPanel';
import { useSiteContent } from '../context/SiteContentContext';
import { useSEO, pageSEO } from '../hooks/useSEO';

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
  onOpenCaseStudy: (project: ProjectItem) => void;
  onOpenVideo: (video: VideoShowcase) => void;
  onOpenContact: () => void;
  onShowToast: (msg: string) => void;
  constructionStage?: ConstructionStage;
  onReplayBuild?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenCaseStudy,
  onOpenVideo,
  onOpenContact,
  onShowToast,
  constructionStage,
  onReplayBuild,
}) => {
  const { content } = useSiteContent();
  const { home, projects, videos } = content;

  // SEO for Home Page
  useSEO(pageSEO.home);

  // Dual-focus persona switcher in hero: 'systems' vs 'creative'
  const [heroPersona, setHeroPersona] = useState<'systems' | 'creative'>('systems');

  // Category filter state for Core Disciplines
  const [activePillar, setActivePillar] = useState<'all' | 'code' | 'creative' | 'games' | 'content'>('all');

  // Interactive Terminal State
  const [termInput, setTermInput] = useState('');
  const [hasInteractedTerm, setHasInteractedTerm] = useState(false);
  const [termLogs, setTermLogs] = useState<string[]>(home.terminal.bootLogs);
  const [termMem, setTermMem] = useState(home.terminal.defaultMem);
  const [termPing, setTermPing] = useState(home.terminal.defaultPing);

  // Sync terminal defaults with live admin edits until user submits a command
  useEffect(() => {
    if (!hasInteractedTerm) {
      setTermLogs(home.terminal.bootLogs);
      setTermMem(home.terminal.defaultMem);
      setTermPing(home.terminal.defaultPing);
    }
  }, [home.terminal.bootLogs, home.terminal.defaultMem, home.terminal.defaultPing, hasInteractedTerm]);

  // Tech stack hover state
  const firstStackItem = home.stack.items[0] || {
    name: 'TypeScript',
    meta: 'Strict contracts · Zero-Any policy · Modular interfaces',
  };
  const [activeTech, setActiveTech] = useState({
    title: firstStackItem.name,
    meta: firstStackItem.meta,
  });

  useEffect(() => {
    const matched = home.stack.items.find((item) => item.name === activeTech.title);
    if (matched) {
      if (matched.meta !== activeTech.meta) {
        setActiveTech({ title: matched.name, meta: matched.meta });
      }
    } else if (home.stack.items.length > 0) {
      setActiveTech({ title: home.stack.items[0].name, meta: home.stack.items[0].meta });
    }
  }, [home.stack.items, activeTech.title, activeTech.meta]);

  // Subtle multi-plane hero scroll + velocity parallax (disabled when prefers-reduced-motion is enabled)
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 42,
    stiffness: 280,
    mass: 0.55,
  });

  const baseBgSlowY = useTransform(scrollY, [0, 760], [0, 72]);
  const baseBgMidY = useTransform(scrollY, [0, 760], [0, 44]);
  const baseHeadingY = useTransform(scrollY, [0, 760], [0, -24]);
  const baseCopyY = useTransform(scrollY, [0, 760], [0, -12]);
  const baseVisualY = useTransform(scrollY, [0, 760], [0, 28]);

  const clampedVelOffset = useTransform(smoothVelocity, [-2400, 0, 2400], [-10, 0, 10]);

  const parallaxBgSlowY = useTransform([baseBgSlowY, clampedVelOffset], ([pos, vel]: number[]) => pos + vel * 1.1);
  const parallaxBgMidY = useTransform([baseBgMidY, clampedVelOffset], ([pos, vel]: number[]) => pos + vel * 0.7);
  const parallaxHeadingY = useTransform([baseHeadingY, clampedVelOffset], ([pos, vel]: number[]) => pos - vel * 0.45);
  const parallaxCopyY = useTransform([baseCopyY, clampedVelOffset], ([pos, vel]: number[]) => pos - vel * 0.25);
  const parallaxVisualY = useTransform([baseVisualY, clampedVelOffset], ([pos, vel]: number[]) => pos + vel * 0.5);

  const handleCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    setHasInteractedTerm(true);

    if (cmd === 'clear') {
      setTermLogs([]);
      return;
    }

    const newLogs = [...termLogs, `$ ${rawCmd}`];

    if (cmd === 'help') {
      newLogs.push('Available commands:');
      newLogs.push('  speedtest   — Launch live WiFi & broadband bandwidth benchmark (Speedtest.net style)');
      newLogs.push('  sys-status  — Query edge nodes, memory pool, and cluster uptime');
      newLogs.push('  benchmark   — Simulate 10,000 synthetic 128Hz FiveM packet dispatches');
      newLogs.push('  whoami      — Display developer identity dossier and specializations');
      newLogs.push('  contact     — Initiate direct encrypted message handshake');
      newLogs.push('  clear       — Flush the terminal buffer');
    } else if (cmd === 'speedtest' || cmd === 'speed' || cmd === 'wifi') {
      newLogs.push('Initializing high-speed multi-stream bandwidth telemetry...');
      newLogs.push('Routing to WiFi Speed Test engine...');
      onShowToast('Launching WiFi Speed Test...');
      setTimeout(() => {
        onNavigate('speedtest');
      }, 500);
    } else if (cmd === 'sys-status') {
      const m = Math.floor(112 + Math.random() * 18);
      const p = (9.2 + Math.random() * 4).toFixed(1);
      setTermMem(`${m}MB`);
      setTermPing(`${p}ms`);
      newLogs.push('[STATUS] Edge Network: ONLINE · Health: 99.98% SLA');
      newLogs.push('[SERVICES] 128Hz Telemetry: LOCKED · Lavalink Clusters: 12');
      newLogs.push(`[TELEMETRY] Memory Footprint: ${m}MB · RTT Latency: ${p}ms`);
      onShowToast('System status refreshed');
    } else if (cmd === 'benchmark') {
      newLogs.push('Running synthetic load verification: 10,000 tick packets...');
      newLogs.push('✓ Checkpoint reconciliation: 0.8ms average drift');
      newLogs.push('✓ Physics interpolation: 128.00 Hz locked (0 packet drops)');
      onShowToast('Benchmark passed: 128Hz zero-drift');
    } else if (cmd === 'whoami') {
      newLogs.push(`${home.hero.firstName.toUpperCase()} ${home.hero.lastName.toUpperCase()} · ${home.hero.roles.join(' · ')}`);
      newLogs.push(`Specialization: ${home.hero.bio}`);
      newLogs.push(`Location: ${home.hero.locationBadge}`);
    } else if (cmd === 'contact') {
      newLogs.push('Opening direct comms channel...');
      onOpenContact();
    } else {
      newLogs.push(`Command not recognized: '${rawCmd}'. Type 'help' for available commands.`);
    }

    setTermLogs(newLogs);
    setTermInput('');
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      onShowToast(`Copied ${label} command`);
    });
  };

  // Resolve featured 3 projects safely from admin selection
  const resolveFeaturedProject = (targetId: string | undefined, fallbackIdx: number): ProjectItem | undefined => {
    if (targetId) {
      const found = projects.find((p) => p.id === targetId);
      if (found) return found;
    }
    return projects[fallbackIdx] || projects[0];
  };

  const featuredProject1 = resolveFeaturedProject(home.engineeredWork.featuredProjectIds[0], 0);
  const featuredProject2 = resolveFeaturedProject(home.engineeredWork.featuredProjectIds[1], 1);
  const featuredProject3 = resolveFeaturedProject(home.engineeredWork.featuredProjectIds[2], Math.min(15, Math.max(0, projects.length - 1)));

  const handleDisciplineClick = (card: CoreDisciplineCard) => {
    if (card.actionType === 'page-creative') {
      onNavigate('creative');
    } else if (card.actionType === 'page-work') {
      onNavigate('work');
    } else if (card.actionType === 'page-contact') {
      onNavigate('contact');
    } else {
      const target = projects.find((p) => p.id === card.actionProjectId) || featuredProject1 || projects[0];
      if (target) {
        onOpenCaseStudy(target);
      } else {
        onNavigate('work');
      }
    }
  };

  const getDisciplineDomId = (card: CoreDisciplineCard, idx: number) => {
    if (card.pillar === 'code') return 'discipline-card-engineering';
    if (card.pillar === 'creative') return 'discipline-card-editorial';
    if (card.pillar === 'games') return 'discipline-card-games';
    if (card.pillar === 'content') return 'discipline-card-broadcast';
    return `discipline-card-${card.id || idx}`;
  };

  const filteredDisciplineCards = home.disciplines.cards.filter(
    (card) => activePillar === 'all' || card.pillar === activePillar
  );

  return (
    <div className="w-full bg-[#08080a] text-[#f4f4f2] selection:bg-[#6366f1]/30 selection:text-white">
      {/* 1. HERO SECTION */}
      <section
        id="intro"
        data-section-title="01. Intro"
        data-construct="pending"
        className={`relative w-full overflow-x-clip scroll-mt-16 pb-20 md:pb-28 border-b transition-all duration-500 ${
          constructionStage === 'stage02_hero' || constructionStage === 'stage_layout'
            ? 'border-[#38bdf8] shadow-[0_0_50px_rgba(56,189,248,0.25)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="01"
          title="Intro"
          context="Systems Architecture & Creative Direction"
          accentColor="#38bdf8"
        />
        <div className="pt-8 md:pt-12" />
        {/* Subtle radial ambient atmosphere with parallax depth */}
        <motion.div
          id="hero-ambient-glow"
          style={prefersReducedMotion ? undefined : { y: parallaxBgSlowY }}
          className="pointer-events-none absolute -top-32 right-1/4 h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-[#6c63ff]/20 via-[#4f46e5]/10 to-transparent blur-[110px] -z-10 select-none will-change-transform"
          aria-hidden="true"
        />
        <motion.div
          id="hero-secondary-glow"
          style={prefersReducedMotion ? undefined : { y: parallaxBgMidY }}
          className="pointer-events-none absolute top-1/2 -right-40 h-[500px] w-[500px] rounded-full bg-[#10b981]/5 blur-[160px] -z-10 select-none will-change-transform"
          aria-hidden="true"
        />

        {/* Dynamic Construction Blueprint HUD Tag during Stage 2 */}
        {(constructionStage === 'stage02_hero' || constructionStage === 'stage_layout') && (
          <div className="absolute top-12 right-6 z-20 font-mono text-[10px] text-[#38bdf8] bg-[#0a0a10]/90 px-3 py-1 rounded-lg border border-[#38bdf8]/40 shadow-lg flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-ping" />
            <span>STAGE 02 · ARCHITECT: SNAPPING GRID BOUNDS &amp; MONOLITH LAYOUT</span>
          </div>
        )}

        {/* Top-left section eyebrow matching sections 02-10 */}
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10 mb-5">
          <span
            id="hero-intro-eyebrow"
            data-construct="pending"
            data-construct-type="text"
            className="font-mono text-xs text-[#818cf8] uppercase tracking-wider"
          >
            {home.hero.eyebrow}
          </span>
        </div>

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative z-10">
          {/* Left Column: Headline, Bio & Interactive Persona Switcher */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            {/* Status Bar */}
            <div id="hero-status-pill" data-construct="pending" data-construct-type="border-seal" className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#121218] border border-white/[0.08] shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10b981]" />
              </span>
              <span className="font-mono text-xs tracking-wider uppercase text-[#c7c7d4]">
                {home.hero.statusText}
              </span>
              <span className="text-[#64748b] hidden sm:inline" aria-hidden="true">·</span>
              <span className="font-mono text-xs text-[#94a3b8] hidden sm:inline">{home.hero.statusYear}</span>
            </div>

            {/* Main Name & Title (Parallax Foreground Text Plane) */}
            <motion.div
              id="hero-parallax-heading"
              style={prefersReducedMotion ? undefined : { y: parallaxHeadingY }}
              className="will-change-transform"
            >
              <h1
                id="hero-main-heading"
                data-construct="pending"
                data-construct-type="text"
                className="font-display font-extrabold text-5xl sm:text-7xl lg:text-8xl tracking-tight text-white leading-[0.92] m-0"
              >
                <span className="block">
                  {home.hero.firstName.split('').map((c, i) => (
                    <span key={`${c}-${i}`} className="construct-char">
                      {c === ' ' ? '\u00A0' : c}
                    </span>
                  ))}
                </span>
                <span className="inline-block text-[#818cf8] drop-shadow-[0_0_35px_rgba(129,140,248,0.4)]">
                  {home.hero.lastName.split('').map((c, i) => (
                    <span key={`${c}-${i}`} className="construct-char">
                      {c === ' ' ? '\u00A0' : c}
                    </span>
                  ))}
                </span>
                {(constructionStage === 'stage02_hero' || constructionStage === 'stage_typography') && (
                  <span className="cursor-typing-caret ml-2" />
                )}
              </h1>
              <p
                id="hero-sub-titles"
                data-construct="pending"
                data-construct-type="text"
                className="font-display font-medium text-lg sm:text-xl text-[#94a3b8] mt-3 flex items-center gap-2 flex-wrap"
              >
                {home.hero.roles.map((role, idx) => (
                  <React.Fragment key={`${role}-${idx}`}>
                    <span>{role}</span>
                    {idx < home.hero.roles.length - 1 && (
                      <span className="text-[#6366f1] font-mono">/</span>
                    )}
                  </React.Fragment>
                ))}
              </p>
            </motion.div>

            {/* Description & Interactive Controls (Mid-Foreground Parallax Plane) */}
            <motion.div
              id="hero-parallax-copy"
              style={prefersReducedMotion ? undefined : { y: parallaxCopyY }}
              className="flex flex-col items-start gap-6 w-full will-change-transform"
            >
              <p id="hero-description-bio" data-construct="pending" data-construct-type="text" className="text-[#cbd5e1] text-base sm:text-lg max-w-xl leading-relaxed">
                {home.hero.bio}
              </p>

              {/* Dual Persona Switcher Dock */}
              <div
                id="hero-persona-dock"
                data-construct="pending"
                className="w-full max-w-xl p-3 rounded-2xl bg-[#101017] border border-white/[0.08] flex flex-col gap-2.5 shadow-xl transition-all duration-300"
              >
                <div className="flex items-center justify-between text-xs font-mono text-[#94a3b8]">
                  <span>{home.hero.personaSwitchHeading}</span>
                  <span className="text-[#818cf8]">{home.hero.personaSwitchRight}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setHeroPersona('systems');
                      onShowToast(`Systems View: ${home.hero.systemsStack}`);
                    }}
                    className={`py-2 px-3 rounded-xl font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      heroPersona === 'systems'
                        ? 'bg-[#1e1e2d] text-white font-bold border border-[#6366f1]/50 shadow-md'
                        : 'text-[#94a3b8] hover:text-white hover:bg-[#161622]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm text-[#818cf8]">terminal</span>
                    <span>{home.hero.systemsTabLabel}</span>
                  </button>
                  <button
                    onClick={() => {
                      setHeroPersona('creative');
                      onShowToast(`Creative View: ${home.hero.creativeStack}`);
                    }}
                    className={`py-2 px-3 rounded-xl font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      heroPersona === 'creative'
                        ? 'bg-[#1e1e2d] text-white font-bold border border-[#38bdf8]/50 shadow-md'
                        : 'text-[#94a3b8] hover:text-white hover:bg-[#161622]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm text-[#38bdf8]">movie_edit</span>
                    <span>{home.hero.creativeTabLabel}</span>
                  </button>
                </div>

                {/* Persona Live Micro-Readout */}
                <div className="pt-1 flex items-center justify-between font-mono text-[11px] text-[#94a3b8]">
                  {heroPersona === 'systems' ? (
                    <>
                      <span className="text-[#10b981] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                        {home.hero.systemsReadout}
                      </span>
                      <span>{home.hero.systemsStack}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-[#38bdf8] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                        {home.hero.creativeReadout}
                      </span>
                      <span>{home.hero.creativeStack}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Primary Action Buttons */}
              <div
                id="hero-cta-buttons"
                data-construct="pending"
                data-construct-type="button"
                className="flex flex-wrap items-center gap-3.5 pt-1 w-full sm:w-auto"
              >
                <button
                  id="hero-explore-btn"
                  onClick={() => onNavigate('work')}
                  className="px-6 py-3 rounded-xl bg-white text-black font-mono text-xs uppercase tracking-wider font-bold hover:bg-[#818cf8] hover:text-white transition-all shadow-[0_4px_20px_rgba(255,255,255,0.12)] flex items-center gap-2 group cursor-pointer"
                >
                  <span>{home.hero.ctaWorkText}</span>
                  <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>

                <button
                  id="hero-terminal-btn"
                  onClick={() => {
                    const el = document.getElementById('developer-terminal');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-3 rounded-xl bg-[#14141e] hover:bg-[#1e1e2d] border border-white/[0.08] text-[#f4f4f2] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm text-[#818cf8]">terminal</span>
                  <span>{home.hero.ctaTerminalText}</span>
                </button>

                <button
                  id="hero-speedtest-btn"
                  onClick={() => onNavigate('speedtest')}
                  className="px-5 py-3 rounded-xl bg-[#0369a1]/15 hover:bg-[#0369a1]/25 border border-[#38bdf8]/40 hover:border-[#38bdf8] text-[#38bdf8] font-mono text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                >
                  <span className="material-symbols-outlined text-sm text-[#38bdf8] animate-pulse">speed</span>
                  <span>{home.hero.ctaSpeedtestText}</span>
                </button>

                {onReplayBuild && (
                  <button
                    type="button"
                    onClick={onReplayBuild}
                    className="px-4 py-3 rounded-xl bg-[#141420] hover:bg-[#1e1e2d] border border-[#38bdf8]/40 hover:border-[#38bdf8] text-[#38bdf8] hover:text-white font-mono text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                    title="Watch 4 Virtual Cursors Build the Website in Real Time"
                  >
                    <span className="material-symbols-outlined text-sm text-[#38bdf8]">play_circle</span>
                    <span>{home.hero.ctaReplayText}</span>
                  </button>
                )}

                <button
                  onClick={onOpenContact}
                  className="px-4 py-3 rounded-xl bg-transparent hover:bg-white/[0.05] text-[#94a3b8] hover:text-white font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {home.hero.ctaTalkText}
                </button>
              </div>

              {/* Quick Profile Links */}
              <div className="flex items-center gap-3 font-mono text-xs text-[#94a3b8] pt-1">
                <a
                  href={home.hero.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>{home.hero.githubLabel}</span>
                  <span className="material-symbols-outlined text-xs">arrow_outward</span>
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={home.hero.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>{home.hero.youtubeLabel}</span>
                  <span className="material-symbols-outlined text-xs">arrow_outward</span>
                </a>
                <span aria-hidden="true">·</span>
                <span className="text-[#64748b]">{home.hero.locationBadge}</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Hero Portrait Frame with Depth Grid & Parallax */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Decorative Architectural Depth Frame (lags slightly behind portrait) */}
            <motion.div
              id="hero-parallax-depth-frame"
              style={prefersReducedMotion ? undefined : { y: parallaxBgMidY }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 max-w-md mx-auto rounded-[28px] border border-[#38bdf8]/15 -z-0 hidden sm:block will-change-transform"
            />
            <motion.div
              id="hero-parallax-visual"
              style={prefersReducedMotion ? undefined : { y: parallaxVisualY }}
              className="relative w-full max-w-md z-10 will-change-transform"
            >
              <div
                id="hero-portrait-frame"
                data-construct="pending"
                data-construct-type="glass"
                className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden bg-[#101017] border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.8)] group transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-transparent to-transparent z-10" />
                <img
                  id="hero-portrait-image"
                  data-construct="pending"
                  data-construct-type="image"
                  src={home.hero.portraitImageUrl}
                  alt={home.hero.portraitImageAlt}
                  className="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 group-hover:grayscale-0 transition-all duration-700 ease-out"
                />

                {/* Top Glass Identifier */}
                <div className="absolute top-4 left-4 z-20 font-mono text-[11px] tracking-wider text-white bg-[#0a0a0e]/85 px-3 py-1.5 rounded-xl border border-white/10 backdrop-blur-md">
                  {home.hero.portraitTopLabel}
                </div>

                {/* Bottom Telemetry Glass Strip */}
                <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#cbd5e1] bg-[#0a0a0e]/90 px-3.5 py-2.5 rounded-xl border border-white/10 backdrop-blur-md">
                  <span className="text-[#94a3b8]">{home.hero.portraitBottomLeft}</span>
                  <span className="text-[#10b981] flex items-center gap-1.5 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                    {home.hero.portraitBottomRight}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Hero Finisher Seal Point */}
            <span id="hero-seal-point" className="w-1 h-1 pointer-events-none absolute bottom-0 right-0" />
          </div>
        </div>
      </section>

      {/* PROJECT STATS & TIMELINE TELEMETRY STRIP */}
      <section id="home-stats-telemetry-section" data-construct="pending" data-construct-type="outline" className="w-full bg-[#0a0a0f] border-b border-white/[0.08] py-6">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            {home.telemetry.metrics.map((metric) => (
              <button
                key={metric.id}
                onClick={() => onNavigate('work')}
                className="text-left flex flex-col cursor-pointer group"
              >
                <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider group-hover:text-[#818cf8] transition-colors">
                  {metric.label}
                </span>
                <span
                  className="font-display font-extrabold text-2xl"
                  style={{ color: metric.color || '#ffffff' }}
                >
                  {metric.value}
                </span>
                <span
                  className="font-mono text-[10px]"
                  style={{ color: metric.color === '#10b981' ? '#10b981' : '#94a3b8' }}
                >
                  {metric.subtext}
                </span>
              </button>
            ))}
          </div>

          <button
            onClick={() => onNavigate('work')}
            className="px-4 py-2.5 rounded-xl bg-[#14141e] hover:bg-[#1a1a28] border border-white/10 text-white font-mono text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0 shadow-sm"
          >
            <span className="material-symbols-outlined text-sm text-[#818cf8]">timeline</span>
            <span>{home.telemetry.ctaButtonText}</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      </section>

      {/* 2. MANIFESTO STATEMENT (STAGE 03 / TYPOGRAPHY) */}
      <section
        id="manifesto"
        data-landmark="manifesto"
        data-swarm-landmark="Manifesto"
        data-section-title="02. Manifesto"
        data-construct="pending"
        data-construct-type="outline"
        className={`relative w-full pb-16 md:pb-20 bg-[#0d0d12]/50 border-b scroll-mt-16 transition-all duration-500 ${
          constructionStage === 'stage03_about' || constructionStage === 'stage_typography'
            ? 'border-[#a855f7] shadow-[0_0_50px_rgba(168,85,247,0.22)] bg-[#100d18] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="02"
          title="Manifesto"
          context="Creative Technologist · Architecture & Storytelling"
          accentColor="#a855f7"
        />

        {/* Dynamic Construction Blueprint HUD Tag during Typography stage */}
        {(constructionStage === 'stage03_about' || constructionStage === 'stage_typography') && (
          <div className="absolute top-12 right-6 z-20 font-mono text-[10px] text-[#a855f7] bg-[#0a0a10]/90 px-3 py-1 rounded-lg border border-[#a855f7]/40 shadow-lg flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#a855f7] animate-ping" />
            <span>STAGE 04 · TYPOGRAPHY: STREAMING HEADINGS &amp; MANIFESTO COPY</span>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-14 md:pt-16 flex flex-col gap-8">
          <div id="manifesto-eyebrow" data-construct="pending" data-construct-type="text" className="flex items-center justify-between font-mono text-xs text-[#94a3b8] uppercase tracking-wider">
            <span>{home.manifesto.eyebrow}</span>
            <span className="hidden sm:inline">{home.manifesto.centerLabel}</span>
            <span>{home.manifesto.rightLabel}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-baseline">
            <div className="lg:col-span-8">
              <h2
                id="manifesto-quote-text"
                data-construct="pending"
                data-construct-type="text"
                className="font-display font-extrabold text-3xl sm:text-5xl md:text-6xl uppercase tracking-tight text-white leading-tight"
              >
                <span className="block">
                  {home.manifesto.quoteLine1.split('').map((c, i) => (
                    <span key={`l1-${i}`} className="construct-char">
                      {c === ' ' ? '\u00A0' : c}
                    </span>
                  ))}
                </span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#818cf8] via-[#a5b4fc] to-[#38bdf8]">
                  {home.manifesto.quoteLine2.split('').map((c, i) => (
                    <span key={`l2-${i}`} className="construct-char">
                      {c === ' ' ? '\u00A0' : c}
                    </span>
                  ))}
                </span>
                {(constructionStage === 'stage03_about' || constructionStage === 'stage_typography') && (
                  <span className="cursor-typing-caret ml-2" />
                )}
              </h2>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3 text-[#94a3b8] text-sm leading-relaxed">
              <p id="manifesto-copy-p1" data-construct="pending" data-construct-type="text">
                {home.manifesto.paragraph1}
              </p>
              <p id="manifesto-copy-p2" data-construct="pending" data-construct-type="text" className="text-xs font-mono text-[#64748b]">
                {home.manifesto.paragraph2}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE DISCIPLINES & SPECIALIZATIONS */}
      <section
        id="core-disciplines"
        data-landmark="core-disciplines"
        data-swarm-landmark="Core Disciplines"
        data-section-title="03. Core Disciplines"
        data-construct="pending"
        data-construct-type="glass"
        className={`relative w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 ${
          constructionStage === 'stage04_projects' || constructionStage === 'stage_refinement'
            ? 'border-[#f59e0b] shadow-[0_0_60px_rgba(245,158,11,0.18)] bg-[#14110b]'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="03"
          title="Core Disciplines"
          context="What I Build & Direct"
          accentColor="#f59e0b"
        />

        {/* Dynamic Construction HUD Tag during Refinement stage */}
        {(constructionStage === 'stage04_projects' || constructionStage === 'stage_refinement') && (
          <div className="absolute top-12 right-6 z-20 font-mono text-[10px] text-[#f59e0b] bg-[#0a0a10]/90 px-3 py-1 rounded-lg border border-[#f59e0b]/40 shadow-lg flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b] animate-ping" />
            <span>STAGE 05 · EDITOR: APPLYING GLASS SHEEN &amp; VISUAL REFINEMENT</span>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <span id="core-disciplines-eyebrow" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {home.disciplines.eyebrow}
              </span>
              <h3 id="core-disciplines-heading" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl md:text-4xl text-white uppercase tracking-tight mt-1">
                {home.disciplines.heading}
              </h3>
            </div>

            {/* Filter Tabs */}
            <div id="core-disciplines-tabs" data-construct="pending" data-construct-type="button" className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#121218] border border-white/[0.08]">
              {[
                { id: 'all', label: 'All Disciplines' },
                { id: 'code', label: 'Engineering' },
                { id: 'creative', label: 'Editorial' },
                { id: 'games', label: 'Game Systems' },
                { id: 'content', label: 'Broadcast' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActivePillar(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                    activePillar === tab.id
                      ? 'bg-[#1e1e2d] text-white font-bold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredDisciplineCards.map((card, idx) => (
              <motion.div
                key={card.id}
                id={getDisciplineDomId(card, idx)}
                data-construct="pending"
                data-construct-type="glass"
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                onClick={() => handleDisciplineClick(card)}
                className="p-6 rounded-2xl bg-[#0f0f16] border border-white/[0.08] hover:border-white/25 transition-all duration-300 flex flex-col justify-between cursor-pointer group"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[#94a3b8] transition-colors">
                    <span className="font-mono text-xs uppercase tracking-wider">{card.eyebrow}</span>
                    <span
                      className="material-symbols-outlined text-xl transition-colors"
                      style={{ color: card.accentColor || '#818cf8' }}
                    >
                      {card.icon || 'terminal'}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-xl uppercase text-white">{card.title}</h4>
                  <p className="text-[#94a3b8] text-sm leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#64748b]">
                  <span>{card.footerStack}</span>
                  <span
                    className="group-hover:translate-x-1 transition-transform"
                    style={{ color: card.accentColor || '#818cf8' }}
                  >
                    →
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SELECTED WORK HIGHLIGHTS (STAGE 03 / STRUCTURE) */}
      <section
        id="engineered-work"
        data-landmark="engineered-work"
        data-swarm-landmark="Engineered Work"
        data-section-title="04. Engineered Work"
        data-construct="pending"
        data-construct-type="outline"
        className={`relative w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 bg-[#0c0c11]/40 ${
          constructionStage === 'stage04_projects' || constructionStage === 'stage_structure'
            ? 'border-[#10b981] shadow-[0_0_60px_rgba(16,185,129,0.22)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="04"
          title="Engineered Work"
          context="Featured Production Systems & Flagships"
          accentColor="#10b981"
        />

        {/* Dynamic Construction HUD Tag during Structure stage */}
        {(constructionStage === 'stage04_projects' || constructionStage === 'stage_structure') && (
          <div className="absolute top-12 right-6 z-20 font-mono text-[10px] text-[#10b981] bg-[#0a0a10]/90 px-3 py-1 rounded-lg border border-[#10b981]/40 shadow-lg flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
            <span>STAGE 03 · BUILDER: ASSEMBLING {projects.length} PRODUCTION SYSTEMS &amp; BENTO CHASSIS</span>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <span id="engineered-work-eyebrow" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {home.engineeredWork.eyebrow}
              </span>
              <h3 id="engineered-work-heading" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl md:text-5xl text-white uppercase tracking-tight mt-1">
                {home.engineeredWork.heading}
              </h3>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs">
              <span className="text-[#10b981] flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                {home.engineeredWork.statusText}
              </span>
              <button
                id="engineered-work-view-all-btn"
                data-construct="pending"
                data-construct-type="button"
                onClick={() => onNavigate('work')}
                className="text-[#94a3b8] hover:text-[#818cf8] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{home.engineeredWork.viewAllText}</span>
                <span className="material-symbols-outlined text-sm">arrow_outward</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-8">
            {/* Project 1 */}
            {featuredProject1 && (
              <motion.div
                id="project-card-kingpanel"
                data-construct="pending"
                data-construct-type="glass"
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-[#0e0e15] border border-white/[0.08] hover:border-[#818cf8]/50 transition-all duration-300 shadow-xl"
              >
                <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3 font-mono text-xs text-[#94a3b8]">
                      <span className="font-bold text-[#818cf8]">01</span>
                      <span>/</span>
                      <span>{featuredProject1.categoryLabel}</span>
                      <span className="text-[#10b981] font-semibold">· {featuredProject1.badge || 'CONTROL PLANE'}</span>
                    </div>
                    <h4 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight">
                      {featuredProject1.title}
                    </h4>
                    <p className="text-[#cbd5e1] text-sm sm:text-base mt-2.5 leading-relaxed">
                      {featuredProject1.shortDesc}
                    </p>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="font-mono text-xs text-[#94a3b8] flex items-center gap-2 flex-wrap">
                      {featuredProject1.techTags.map((tag, i) => (
                        <span key={`${tag}-${i}`} className="flex items-center gap-2">
                          <span>{tag}</span>
                          {i < featuredProject1.techTags.length - 1 && (
                            <span className="text-[#64748b]">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 pt-1 font-mono text-xs">
                      <button
                        onClick={() => onOpenCaseStudy(featuredProject1)}
                        className="font-bold text-white hover:text-[#818cf8] flex items-center gap-1.5 group/btn transition-colors cursor-pointer"
                      >
                        <span>INSPECT CONTROL PLANE SPEC</span>
                        <span className="material-symbols-outlined text-sm group-hover/btn:translate-x-1 transition-transform">
                          arrow_forward
                        </span>
                      </button>
                      <span className="text-[#64748b]">|</span>
                      <span className="text-[#94a3b8]">{featuredProject1.metrics?.left || 'Latency: < 3.4ms IPC'}</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#14141e] p-6 sm:p-8 flex flex-col justify-between font-mono text-xs border-t lg:border-t-0 lg:border-l border-white/[0.08]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="text-[#818cf8] font-bold">
                      {featuredProject1.codeTitle || `${featuredProject1.id}_runtime.ts`}
                    </span>
                    <span className="text-[#10b981] uppercase">{featuredProject1.status || 'ONLINE'}</span>
                  </div>
                  <div className="space-y-2 py-4 text-[#cbd5e1]">
                    <div>&gt; {featuredProject1.metrics?.left || 'Socket.IO IPC channel connected'}</div>
                    <div className="text-[#818cf8]">&gt; {featuredProject1.stats.label1}: {featuredProject1.stats.val1}</div>
                    <div>&gt; {featuredProject1.stats.label2}: {featuredProject1.stats.val2}</div>
                    <div className="text-[#10b981]">&gt; {featuredProject1.metrics?.right || 'Server state verified: 0 desync errors'}</div>
                  </div>
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-[11px] text-[#94a3b8] mb-1">
                      <span>RESOURCE CONTROLLER</span>
                      <span className="text-[#10b981]">{featuredProject1.stabilityPct ?? 100}% HEALTH</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#0a0a0f] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#818cf8] to-[#10b981]"
                        style={{ width: `${featuredProject1.stabilityPct ?? 98}%` }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Project 2 */}
            {featuredProject2 && (
              <motion.div
                id="project-card-fivem-hud"
                data-construct="pending"
                data-construct-type="glass"
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-[#0e0e15] border border-white/[0.08] hover:border-[#38bdf8]/50 transition-all duration-300 shadow-xl"
              >
                <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3 font-mono text-xs text-[#94a3b8]">
                      <span className="font-bold text-[#38bdf8]">02</span>
                      <span>/</span>
                      <span>{featuredProject2.categoryLabel}</span>
                      <span className="text-[#38bdf8] font-semibold">· {featuredProject2.badge || '128 FPS LOCKED'}</span>
                    </div>
                    <h4 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight">
                      {featuredProject2.title}
                    </h4>
                    <p className="text-[#cbd5e1] text-sm sm:text-base mt-2.5 leading-relaxed">
                      {featuredProject2.shortDesc}
                    </p>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="font-mono text-xs text-[#94a3b8] flex items-center gap-2 flex-wrap">
                      {featuredProject2.techTags.map((tag, i) => (
                        <span key={`${tag}-${i}`} className="flex items-center gap-2">
                          <span>{tag}</span>
                          {i < featuredProject2.techTags.length - 1 && (
                            <span className="text-[#64748b]">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 pt-1 font-mono text-xs">
                      <button
                        onClick={() => onOpenCaseStudy(featuredProject2)}
                        className="font-bold text-white hover:text-[#38bdf8] flex items-center gap-1.5 group/btn transition-colors cursor-pointer"
                      >
                        <span>INSPECT HUD ARCHITECTURE</span>
                        <span className="material-symbols-outlined text-sm group-hover/btn:translate-x-1 transition-transform">
                          arrow_forward
                        </span>
                      </button>
                      <span className="text-[#64748b]">|</span>
                      <span className="text-[#94a3b8]">{featuredProject2.metrics?.left || 'Resmon: 0.01ms CPU'}</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#14141e] p-6 sm:p-8 flex flex-col justify-between font-mono text-xs border-t lg:border-t-0 lg:border-l border-white/[0.08]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="text-[#38bdf8] font-bold">
                      {featuredProject2.codeTitle || `${featuredProject2.id}_stream.lua`}
                    </span>
                    <span className="text-[#10b981] uppercase">{featuredProject2.status || '128 FPS SYNC'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 py-3">
                    <div className="p-3 rounded-xl bg-[#0e0e15] border border-white/[0.06]">
                      <div className="text-[10px] text-[#94a3b8] uppercase">{featuredProject2.stats.label1 || 'RESMON COST'}</div>
                      <div className="text-xl font-bold text-[#10b981] mt-0.5">{featuredProject2.stats.val1 || `${featuredProject2.lastPingMs ?? 0.01}ms`}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0e0e15] border border-white/[0.06]">
                      <div className="text-[10px] text-[#94a3b8] uppercase">{featuredProject2.stats.label2 || 'STABILITY'}</div>
                      <div className="text-xl font-bold text-[#38bdf8] mt-0.5">{featuredProject2.stats.val2 || `${featuredProject2.stabilityPct ?? 99.9}%`}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#94a3b8] pt-1">
                    {featuredProject2.metrics?.right || 'Decoupled NUI Loop with throttled postMessage'}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Project 3 */}
            {featuredProject3 && (
              <motion.div
                id="project-card-darkbeat"
                data-construct="pending"
                data-construct-type="glass"
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-[#0e0e15] border border-white/[0.08] hover:border-[#818cf8]/50 transition-all duration-300 shadow-xl"
              >
                <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3 font-mono text-xs text-[#94a3b8]">
                      <span className="font-bold text-[#818cf8]">03</span>
                      <span>/</span>
                      <span>{featuredProject3.categoryLabel}</span>
                      <span className="text-[#818cf8] font-semibold">· {featuredProject3.badge || 'CLUSTER'}</span>
                    </div>
                    <h4 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight">
                      {featuredProject3.title}
                    </h4>
                    <p className="text-[#cbd5e1] text-sm sm:text-base mt-2.5 leading-relaxed">
                      {featuredProject3.shortDesc}
                    </p>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="font-mono text-xs text-[#94a3b8] flex items-center gap-2 flex-wrap">
                      {featuredProject3.techTags.map((tag, i) => (
                        <span key={`${tag}-${i}`} className="flex items-center gap-2">
                          <span>{tag}</span>
                          {i < featuredProject3.techTags.length - 1 && (
                            <span className="text-[#64748b]">·</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 pt-1 font-mono text-xs">
                      <button
                        onClick={() => onOpenCaseStudy(featuredProject3)}
                        className="font-bold text-white hover:text-[#818cf8] flex items-center gap-1.5 group/btn transition-colors cursor-pointer"
                      >
                        <span>LAUNCH CASE STUDY</span>
                        <span className="material-symbols-outlined text-sm group-hover/btn:translate-x-1 transition-transform">
                          arrow_forward
                        </span>
                      </button>
                      <span className="text-[#64748b]">|</span>
                      <span className="text-[#94a3b8]">{featuredProject3.metrics?.left || 'Uptime SLA: 99.98%'}</span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => onOpenCaseStudy(featuredProject3)}
                  className="lg:col-span-5 bg-[#14141e] p-6 sm:p-8 flex flex-col items-center justify-center font-mono text-xs border-t lg:border-t-0 lg:border-l border-white/[0.08] cursor-pointer group/orb"
                >
                  <div className="w-24 h-24 rounded-full border border-[#818cf8]/40 flex items-center justify-center group-hover/orb:scale-110 transition-transform">
                    <div className="w-12 h-12 rounded-full border border-[#38bdf8]/60 animate-spin" style={{ animationDuration: '8s' }} />
                  </div>
                  <span className="text-xs uppercase tracking-wider text-white mt-3 font-bold text-center">
                    {featuredProject3.title} Engine
                  </span>
                  <span className="text-[11px] text-[#94a3b8] mt-1 text-center">
                    {featuredProject3.metrics?.right || '48kHz Opus · Multi-Node Failover'}
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* 5. TOOLS & STACK (STAGE 05 / REFINEMENT) */}
      <section
        id="stack-runtimes"
        data-landmark="stack-runtimes"
        data-swarm-landmark="Stack & Runtimes"
        data-section-title="05. Stack & Runtimes"
        data-construct="pending"
        data-construct-type="glass"
        className={`relative w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 bg-[#0c0c11]/40 ${
          constructionStage === 'stage05_skills' || constructionStage === 'stage_refinement'
            ? 'border-[#f59e0b] shadow-[0_0_60px_rgba(245,158,11,0.22)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="05"
          title="Stack & Runtimes"
          context="Technologies & Execution Environments"
          accentColor="#f59e0b"
        />

        {/* Dynamic Construction HUD Tag during Stage 5 */}
        {(constructionStage === 'stage05_skills' || constructionStage === 'stage_refinement') && (
          <div className="absolute top-12 right-6 z-20 font-mono text-[10px] text-[#f59e0b] bg-[#0a0a10]/90 px-3 py-1 rounded-lg border border-[#f59e0b]/40 shadow-lg flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b] animate-ping" />
            <span>STAGE 05 · EDITOR: TRACING VECTOR RADAR &amp; {home.stack.items.length} RUNTIME PROTOCOLS</span>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <span id="skills-eyebrow" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {home.stack.eyebrow}
              </span>
              <h3 id="skills-section-heading" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl md:text-4xl text-white uppercase tracking-tight mt-1">
                {home.stack.heading}
              </h3>
            </div>
            <p className="font-mono text-xs text-[#94a3b8]">
              {home.stack.hintText}
            </p>
          </div>

          <div id="skills-tech-grid" data-construct="pending" data-construct-type="glass" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {home.stack.items.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                onMouseEnter={() =>
                  setActiveTech({ title: item.name, meta: item.meta })
                }
                className="p-4 rounded-2xl bg-[#0f0f16] border border-white/[0.08] hover:border-[#818cf8] transition-all duration-200 flex flex-col items-center justify-center gap-1 cursor-pointer"
              >
                <span className="font-mono font-semibold text-sm text-white text-center">
                  {item.name}
                </span>
                <span className="font-mono text-[10px] text-[#94a3b8] uppercase text-center">
                  {item.cat}
                </span>
              </div>
            ))}
          </div>

          <div id="skills-telemetry-bar" data-construct="pending" data-construct-type="outline" className="p-4 rounded-2xl bg-[#121218] border border-white/[0.08] flex items-center justify-between font-mono text-xs text-[#cbd5e1]">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              <strong className="text-white font-bold">{activeTech.title}:</strong>{' '}
              <span>{activeTech.meta}</span>
            </span>
            <span className="text-[#10b981] hidden sm:inline">{home.stack.loadedText}</span>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE TERMINAL CONSOLE (STAGE 06 / INTERACTION) */}
      <section
        id="developer-terminal"
        data-landmark="terminal"
        data-swarm-landmark="Terminal"
        data-section-title="06. Developer Terminal"
        data-construct="pending"
        data-construct-type="glass"
        className={`relative w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 ${
          constructionStage === 'stage06_contact' || constructionStage === 'stage_interaction'
            ? 'border-[#ec4899] shadow-[0_0_60px_rgba(236,72,153,0.22)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="06"
          title="Developer Terminal"
          context="Interactive Runtime Diagnostics & Direct Comms"
          accentColor="#ec4899"
        />

        {/* Dynamic Construction HUD Tag during Interaction stage */}
        {(constructionStage === 'stage06_contact' || constructionStage === 'stage_interaction') && (
          <div className="absolute top-12 right-6 z-20 font-mono text-[10px] text-[#ec4899] bg-[#0a0a10]/90 px-3 py-1 rounded-lg border border-[#ec4899]/40 shadow-lg flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#ec4899] animate-ping" />
            <span>STAGE 06 · INTERACTION: SOLDERING 128HZ CLI TERMINAL &amp; TRIGGERS</span>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/[0.08] pb-4 gap-4">
            <div>
              <span id="terminal-handshake-eyebrow" data-landmark="handshake" data-swarm-landmark="Handshake" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {home.terminal.eyebrow}
              </span>
              <h3 id="terminal-heading" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl text-white uppercase tracking-tight mt-0.5">
                {home.terminal.heading}
              </h3>
            </div>
            {/* Quick Command Pills */}
            <div id="terminal-quick-cmds" data-construct="pending" data-construct-type="button" className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <span className="text-[#94a3b8] mr-1 hidden md:inline">Quick query:</span>
              {['sys-status', 'benchmark', 'whoami', 'contact', 'clear', 'help'].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => handleCommand(cmd)}
                  className="px-3 py-1.5 rounded-lg bg-[#14141e] hover:bg-[#1e1e2d] border border-white/[0.08] text-[#cbd5e1] hover:text-white transition-colors cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* Terminal Window with authentic chrome */}
          <div id="terminal-window-chassis" data-construct="pending" data-construct-type="glass" className="w-full rounded-3xl bg-[#0c0c11] border border-white/[0.08] shadow-2xl overflow-hidden font-mono text-xs">
            {/* Window title bar */}
            <div id="terminal-titlebar" data-construct="pending" data-construct-type="outline" className="bg-[#14141e] px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ef4444]/90" />
                <span className="w-3 h-3 rounded-full bg-[#eab308]/90" />
                <span className="w-3 h-3 rounded-full bg-[#22c55e]/90" />
                <span className="ml-2 text-white font-medium">{home.terminal.shellTitle}</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#94a3b8]">
                <span>AES-256</span>
                <span>·</span>
                <span className="text-[#10b981]">128Hz EDGE</span>
              </div>
            </div>

            {/* Scrollable terminal buffer */}
            <div className="p-5 md:p-7 min-h-[240px] max-h-[380px] overflow-y-auto space-y-2 bg-[#09090c] font-mono text-xs select-text">
              {termLogs.map((log, index) => (
                <div
                  key={index}
                  className={`${
                    log.startsWith('$')
                      ? 'text-white font-bold'
                      : log.includes('✓') || log.includes('[STATUS]')
                      ? 'text-[#10b981]'
                      : log.includes('Command not recognized')
                      ? 'text-red-400'
                      : 'text-[#94a3b8]'
                  }`}
                >
                  {log}
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCommand(termInput);
                }}
                className="flex items-center gap-2 pt-2 text-[#10b981]"
              >
                <span>$</span>
                <input
                  type="text"
                  value={termInput}
                  onChange={(e) => setTermInput(e.target.value)}
                  placeholder="type command (e.g. 'sys-status', 'benchmark', 'whoami', 'help')..."
                  className="w-full bg-transparent text-white focus:outline-none font-mono text-xs border-none p-0 focus:ring-0 placeholder-[#64748b]"
                />
              </form>
            </div>

            {/* Terminal Telemetry Footer */}
            <div id="terminal-footer-telemetry" data-construct="pending" data-construct-type="border-seal" className="bg-[#121218] px-5 py-2.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between text-[11px] text-[#94a3b8] font-mono">
              <div className="flex items-center gap-4">
                <span>NODE: {home.terminal.nodeVersion}</span>
                <span>
                  MEM: <strong className="text-white font-semibold">{termMem}</strong>
                </span>
                <span>
                  PING: <strong className="text-[#10b981] font-semibold">{termPing}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[#10b981]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                <span>{home.terminal.statusText}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CREATIVE STUDIO BROADCAST (Video Showcases) */}
      <section
        id="creative-broadcast"
        data-landmark="broadcast"
        data-swarm-landmark="Broadcast"
        data-section-title="07. Creative Broadcast"
        data-construct="pending"
        data-construct-type="outline"
        className={`relative w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 ${
          constructionStage === 'stage_refinement'
            ? 'border-[#f59e0b]/70 shadow-[0_0_50px_rgba(245,158,11,0.14)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="07"
          title="Creative Broadcast"
          context="Motion Direction & Showreels"
          accentColor="#818cf8"
        />

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <span id="creative-broadcast-eyebrow" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {home.broadcast.eyebrow}
              </span>
              <h3 id="creative-broadcast-heading" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl md:text-5xl text-white uppercase tracking-tight mt-1">
                {home.broadcast.heading}
              </h3>
            </div>
            <div className="flex items-center gap-3">
              {videos.length > 0 && (
                <button
                  id="creative-reel-btn"
                  data-construct="pending"
                  data-construct-type="button"
                  onClick={() => onOpenVideo(videos[0])}
                  className="px-4 py-2 rounded-xl bg-[#14141e] border border-white/[0.08] hover:border-[#818cf8] text-white font-mono text-xs uppercase flex items-center gap-2 transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[#818cf8] text-base">
                    play_circle
                  </span>
                  <span>{home.broadcast.reelBtnText}</span>
                </button>
              )}
              <a
                id="creative-youtube-btn"
                data-construct="pending"
                data-construct-type="button"
                href={home.broadcast.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-[#14141e] border border-white/[0.08] hover:border-red-500/80 text-white font-mono text-xs uppercase flex items-center gap-2 transition-all"
              >
                <span className="material-symbols-outlined text-red-500 text-base">
                  smart_display
                </span>
                <span>{home.broadcast.youtubeBtnText}</span>
                <span className="material-symbols-outlined text-xs">arrow_outward</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videos.slice(0, 3).map((video, index) => (
              <motion.div
                key={video.id}
                id={`creative-video-card-${index}`}
                data-construct="pending"
                data-construct-type="glass"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                  delay: index * 0.12,
                }}
                onClick={() => onOpenVideo(video)}
                className="group rounded-3xl overflow-hidden bg-[#0e0e15] border border-white/[0.08] hover:border-[#818cf8]/50 transition-all duration-300 cursor-pointer shadow-xl flex flex-col justify-between"
              >
                <div className="relative w-full aspect-video bg-[#14141e] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-transparent to-transparent z-10" />
                  <img
                    src={video.imageUrl}
                    alt={video.imageAlt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="w-14 h-14 rounded-full bg-[#6366f1]/20 backdrop-blur-sm border border-[#6366f1]/40 flex items-center justify-center group-hover:scale-110 group-hover:bg-[#6366f1] transition-all">
                      <span className="material-symbols-outlined text-3xl text-[#818cf8] group-hover:text-white transition-colors">
                        play_arrow
                      </span>
                    </div>
                  </div>
                  <div className="absolute top-3 left-3 z-20 font-mono text-[11px] px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-sm border border-white/10 text-white">
                    {video.tag1}
                  </div>
                  <div className="absolute bottom-3 right-3 z-20 font-mono text-[11px] px-2 py-0.5 rounded-md bg-black/80 text-white">
                    {video.duration}
                  </div>
                </div>

                <div className="p-6 flex flex-col justify-between gap-3 flex-1">
                  <div>
                    <h4 className="font-display font-bold text-lg uppercase text-white group-hover:text-[#818cf8] transition-colors line-clamp-1">
                      {video.title}
                    </h4>
                    <p className="text-[#94a3b8] text-xs line-clamp-2 mt-1 leading-relaxed">
                      {video.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between font-mono text-[11px] text-[#94a3b8]">
                    <span>REEL · 60FPS</span>
                    <span className="text-[#818cf8] font-bold group-hover:translate-x-1 transition-transform">
                      Play Video →
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. OPEN SOURCE REPOSITORIES */}
      <section
        id="open-source"
        data-landmark="contributions"
        data-swarm-landmark="Contributions"
        data-section-title="08. Open Source"
        data-construct="pending"
        data-construct-type="outline"
        className={`relative w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 bg-[#0c0c11]/40 ${
          constructionStage === 'stage_interaction'
            ? 'border-[#ec4899]/70 shadow-[0_0_50px_rgba(236,72,153,0.14)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="08"
          title="Open Source"
          context="Codebase & Packages"
          accentColor="#10b981"
        />

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <span id="open-source-eyebrow" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {home.openSource.eyebrow}
              </span>
              <h3 id="open-source-heading" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl md:text-4xl text-white uppercase tracking-tight mt-1">
                {home.openSource.heading}
              </h3>
            </div>
            <a
              id="open-source-github-btn"
              data-construct="pending"
              data-construct-type="button"
              href={home.openSource.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-[#14141e] hover:bg-[#1e1e2d] text-white font-mono text-xs uppercase rounded-xl transition-colors flex items-center gap-2 border border-white/[0.08]"
            >
              <span className="material-symbols-outlined text-sm">code</span>
              <span>{home.openSource.githubBtnText}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {home.openSource.repos.map((repo, idx) => {
              const cardId =
                idx === 0
                  ? 'repo-card-streetrush'
                  : idx === 1
                  ? 'repo-card-lavalink'
                  : `repo-card-${repo.id}`;
              return (
                <div
                  key={repo.id}
                  id={cardId}
                  data-construct="pending"
                  data-construct-type="glass"
                  className="p-7 rounded-3xl bg-[#0f0f16] border border-white/[0.08] flex flex-col justify-between gap-5"
                >
                  <div className="flex flex-col gap-2">
                    <div
                      className="flex items-center justify-between font-mono text-xs"
                      style={{ color: repo.accentColor || '#818cf8' }}
                    >
                      <span>{repo.category}</span>
                      <span className="text-[#10b981]">{repo.badge}</span>
                    </div>
                    <h4 className="font-display font-bold text-xl uppercase text-white">
                      {repo.title}
                    </h4>
                    <p className="text-[#94a3b8] text-sm leading-relaxed">
                      {repo.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between bg-[#14141e] px-4 py-2.5 rounded-xl font-mono text-xs text-[#94a3b8] border border-white/[0.06]">
                    <span className="truncate pr-2">{repo.cloneCommand}</span>
                    <button
                      onClick={() => copyToClipboard(repo.cloneCommand, repo.title)}
                      style={{ color: repo.accentColor || '#818cf8' }}
                      className="hover:text-white transition-colors cursor-pointer"
                      title="Copy command"
                    >
                      <span className="material-symbols-outlined text-base">content_copy</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <OpenSourceGitHubPanel onShowToast={onShowToast} />
        </div>
      </section>

      {/* 9. PRICING & ENGAGEMENT MODELS */}
      <section
        id="engagement-pricing"
        data-landmark="pricing"
        data-swarm-landmark="Pricing"
        data-section-title="09. Engagement & Pricing"
        data-construct="pending"
        data-construct-type="outline"
        className={`w-full pb-20 md:pb-28 border-b scroll-mt-16 transition-all duration-500 relative overflow-x-clip ${
          constructionStage === 'stage_verification'
            ? 'border-[#06b6d4]/70 shadow-[0_0_50px_rgba(6,182,212,0.14)] construction-wireframe-active'
            : 'border-white/[0.08]'
        }`}
      >
        <StickySectionLabel
          index="09"
          title="Engagement & Pricing"
          context="Transparent Systems Engineering Tiers"
          accentColor="#06b6d4"
        />

        {/* Subtle background glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-[#6366f1]/10 via-[#38bdf8]/5 to-transparent blur-[140px] -z-10" />

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-20 flex flex-col gap-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
            <div>
              <span id="pricing-eyebrow" data-landmark="engagement-models" data-swarm-landmark="Engagement Models" data-construct="pending" data-construct-type="text" className="font-mono text-xs text-[#818cf8] uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#818cf8]" />
                {home.pricing.eyebrow}
              </span>
              <h3 id="pricing-section-heading" data-landmark="pricing" data-swarm-landmark="Pricing" data-construct="pending" data-construct-type="text" className="font-display font-bold text-3xl md:text-5xl text-white uppercase tracking-tight mt-2">
                {home.pricing.heading}
              </h3>
              <p id="pricing-intro-copy" data-landmark="engagement-models" data-swarm-landmark="Engagement Models" data-construct="pending" data-construct-type="text" className="text-[#94a3b8] text-sm md:text-base max-w-2xl mt-2 leading-relaxed">
                {home.pricing.introCopy}
              </p>
            </div>
            <div id="pricing-availability-badge" data-landmark="engagement-models" data-swarm-landmark="Engagement Models" data-construct="pending" data-construct-type="border-seal" className="flex items-center gap-2 bg-[#12121b] px-4 py-2 rounded-xl border border-white/[0.08] font-mono text-xs text-[#94a3b8]">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              <span>{home.pricing.availabilityText}</span>
            </div>
          </div>

          <div id="pricing-tiers-grid" data-swarm-landmark="Pricing" data-construct="pending" data-construct-type="outline" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {home.pricing.tiers.map((tier, idx) => {
              const tierId =
                idx === 0
                  ? 'pricing-tier-audit'
                  : idx === 1
                  ? 'pricing-tier-sprint'
                  : idx === 2
                  ? 'pricing-tier-retainer'
                  : `pricing-tier-${tier.id}`;

              if (tier.featured) {
                return (
                  <div
                    key={tier.id}
                    id={tierId}
                    data-swarm-landmark="Pricing"
                    data-construct="pending"
                    data-construct-type="glass"
                    className="rounded-3xl bg-gradient-to-b from-[#161626] to-[#0c0c14] border-2 border-[#6366f1]/60 p-8 flex flex-col justify-between shadow-[0_0_50px_rgba(99,102,241,0.18)] relative"
                  >
                    {tier.featuredBanner && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#6366f1] text-white font-mono text-[10px] tracking-wider uppercase font-bold shadow-md whitespace-nowrap">
                        {tier.featuredBanner}
                      </div>
                    )}
                    <div className="flex flex-col gap-5 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[#818cf8] uppercase tracking-wider font-semibold">{tier.tierLabel}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#6366f1]/20 text-[#a5b4fc] font-mono text-[10px] border border-[#6366f1]/30">{tier.slaBadge}</span>
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-2xl text-white uppercase">{tier.title}</h4>
                        <p className="text-[#94a3b8] text-xs mt-1.5 leading-relaxed">
                          {tier.description}
                        </p>
                      </div>
                      <div className="py-4 border-y border-white/[0.08] flex items-baseline gap-2">
                        <span className="font-display font-extrabold text-4xl text-white">{tier.price}</span>
                        <span className="font-mono text-xs text-[#a5b4fc]">{tier.cadence}</span>
                      </div>
                      <div className="space-y-2.5 font-mono text-xs text-[#cbd5e1]">
                        {tier.features.map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-center gap-2.5">
                            <span className="material-symbols-outlined text-sm text-[#10b981]">check_circle</span>
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={onOpenContact}
                      className="mt-8 w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#38bdf8] hover:opacity-95 text-white font-mono text-xs uppercase tracking-wider font-bold shadow-lg shadow-[#6366f1]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>{tier.ctaText}</span>
                      <span className="material-symbols-outlined text-sm">rocket_launch</span>
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={tier.id}
                  id={tierId}
                  data-swarm-landmark="Pricing"
                  data-construct="pending"
                  data-construct-type="glass"
                  className="rounded-3xl bg-[#0e0e15] border border-white/[0.08] p-8 flex flex-col justify-between hover:border-white/[0.2] transition-all duration-300"
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#94a3b8] uppercase tracking-wider">{tier.tierLabel}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1a1a24] text-[#cbd5e1] font-mono text-[10px]">{tier.slaBadge}</span>
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-2xl text-white uppercase">{tier.title}</h4>
                      <p className="text-[#94a3b8] text-xs mt-1.5 leading-relaxed">
                        {tier.description}
                      </p>
                    </div>
                    <div className="py-4 border-y border-white/[0.06] flex items-baseline gap-2">
                      <span className="font-display font-extrabold text-4xl text-white">{tier.price}</span>
                      <span className="font-mono text-xs text-[#64748b]">{tier.cadence}</span>
                    </div>
                    <div className="space-y-2.5 font-mono text-xs text-[#cbd5e1]">
                      {tier.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2.5">
                          <span className="material-symbols-outlined text-sm text-[#10b981]">check_circle</span>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={onOpenContact}
                    className="mt-8 w-full py-3 px-4 rounded-xl bg-[#181822] hover:bg-[#222232] text-white font-mono text-xs uppercase tracking-wider font-semibold border border-white/[0.08] hover:border-[#818cf8] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{tier.ctaText}</span>
                    <span className="material-symbols-outlined text-sm">
                      {idx === home.pricing.tiers.length - 1 ? 'handshake' : 'arrow_forward'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL CALL TO ACTION (Direct Mission Connect / Handshake) */}
      <section
        id="direct-handshake"
        data-landmark="handshake"
        data-swarm-landmark="Handshake"
        data-section-title="10. Direct Handshake"
        data-construct="pending"
        data-construct-type="outline"
        className={`w-full pb-24 md:pb-32 relative overflow-x-clip scroll-mt-16 bg-gradient-to-b from-[#0a0a0f] to-[#050508] transition-all duration-500 ${
          constructionStage === 'stage_interaction' || constructionStage === 'stage_verification'
            ? 'border-t border-[#ec4899]/50 shadow-[0_0_50px_rgba(236,72,153,0.14)] construction-wireframe-active'
            : ''
        }`}
      >
        <StickySectionLabel
          index="10"
          title="Direct Handshake"
          context="Initiate Consultation & Direct Links"
          accentColor="#ec4899"
        />

        {/* Glow & Cyber grid */}
        <div className="pointer-events-none absolute inset-0 bg-grid-cyber opacity-30" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[350px] bg-[#6366f1]/15 rounded-full blur-[150px] -z-10" />

        <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-16 md:pt-24 relative z-10 text-center flex flex-col items-center gap-8">
          <div id="handshake-status-pill" data-construct="pending" data-construct-type="border-seal" className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161624] border border-white/[0.08] font-mono text-xs text-[#818cf8]">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
            <span>{home.handshake.statusPill}</span>
          </div>

          <h2 id="handshake-heading" data-construct="pending" data-construct-type="text" className="font-display font-extrabold text-4xl sm:text-6xl md:text-7xl uppercase text-white tracking-tight leading-[1.05] max-w-4xl">
            {home.handshake.heading}
          </h2>

          <p id="handshake-copy" data-construct="pending" data-construct-type="text" className="text-[#cbd5e1] text-base sm:text-xl max-w-2xl leading-relaxed">
            {home.handshake.copy}
          </p>

          <div id="handshake-cta-buttons" data-construct="pending" data-construct-type="button" className="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full sm:w-auto">
            <button
              id="handshake-consult-btn"
              data-construct="pending"
              data-construct-type="button"
              onClick={onOpenContact}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-[#e2e8f0] text-black font-display font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all cursor-pointer shadow-2xl hover:scale-105 active:scale-95"
            >
              <span className="material-symbols-outlined text-black">send</span>
              <span>{home.handshake.consultBtnText}</span>
            </button>
            <button
              id="handshake-speedtest-btn"
              data-construct="pending"
              data-construct-type="button"
              onClick={() => onNavigate('speedtest')}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-[#14141e] hover:bg-[#1e1e2d] text-white font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 border border-white/[0.1] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[#38bdf8]">speed</span>
              <span>{home.handshake.speedtestBtnText}</span>
            </button>
          </div>

          <div id="handshake-direct-links" data-construct="pending" data-construct-type="outline" className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 font-mono text-xs text-[#94a3b8] border-t border-white/[0.08] w-full max-w-2xl">
            <a
              href={`mailto:${home.handshake.email}`}
              className="hover:text-white transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm text-[#818cf8]">mail</span>
              <span>{home.handshake.email}</span>
            </a>
            <a
              href={home.handshake.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm text-[#38bdf8]">code</span>
              <span>{home.handshake.githubText}</span>
            </a>
            <a
              href={home.handshake.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm text-red-500">smart_display</span>
              <span>{home.handshake.youtubeText}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
