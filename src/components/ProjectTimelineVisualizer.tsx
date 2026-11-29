import React, { useState, useEffect, useId, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProjectItem } from '../types';
import { ALL_PROJECT_PHASES_DATA, getProjectPhases } from '../data/projectPhasesData';
import { PROJECTS_DATA } from '../data/portfolioData';

interface ProjectTimelineVisualizerProps {
  onOpenCaseStudy?: (project: ProjectItem) => void;
  onShowToast: (msg: string) => void;
  initialProjectId?: string;
}

export const ProjectTimelineVisualizer: React.FC<ProjectTimelineVisualizerProps> = ({
  onOpenCaseStudy,
  onShowToast,
  initialProjectId = 'kingpanel',
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'game' | 'web' | 'backend'>('all');
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(0);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'svg_pipeline' | 'gantt' | 'milestones'>('svg_pipeline');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isPlayingTour, setIsPlayingTour] = useState<boolean>(false);
  const [scrubberProgress, setScrubberProgress] = useState<number>(100);
  const [hoveredSvgNode, setHoveredSvgNode] = useState<{ id: string; title: string; x: number; y: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgUniqueId = useId().replace(/:/g, '');

  // Current project item from portfolio data
  const currentProjectItem = PROJECTS_DATA.find((p) => p.id === selectedProjectId) || PROJECTS_DATA[0];
  // Dossier containing all development phases & milestones
  const currentDossier = getProjectPhases(selectedProjectId) || ALL_PROJECT_PHASES_DATA['kingpanel'];

  // Keep phase index in bounds when switching projects
  useEffect(() => {
    setActivePhaseIndex(0);
    setSelectedMilestoneId(null);
    setScrubberProgress(currentDossier.overallProgressPct);
  }, [selectedProjectId, currentDossier]);

  // Auto-tour player
  useEffect(() => {
    if (!isPlayingTour) return;
    const interval = setInterval(() => {
      setActivePhaseIndex((prev) => {
        const next = (prev + 1) % currentDossier.phases.length;
        if (next === 0) {
          // Wrapped around
          onShowToast(`Milestone tour cycled to Phase 01`);
        }
        return next;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [isPlayingTour, currentDossier, onShowToast]);

  // Filter projects by category and search
  const filteredProjects = PROJECTS_DATA.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.techTags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const activePhase = currentDossier.phases[activePhaseIndex] || currentDossier.phases[0];

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    const proj = PROJECTS_DATA.find((p) => p.id === id);
    if (proj) {
      onShowToast(`Loaded timeline dossier: ${proj.title}`);
    }
  };

  const handleNextProject = () => {
    const currentIndex = filteredProjects.findIndex((p) => p.id === selectedProjectId);
    const nextIndex = (currentIndex + 1) % filteredProjects.length;
    handleSelectProject(filteredProjects[nextIndex].id);
  };

  const handlePrevProject = () => {
    const currentIndex = filteredProjects.findIndex((p) => p.id === selectedProjectId);
    const prevIndex = (currentIndex - 1 + filteredProjects.length) % filteredProjects.length;
    handleSelectProject(filteredProjects[prevIndex].id);
  };

  const handleCopySha = (sha: string) => {
    navigator.clipboard.writeText(sha).then(() => {
      onShowToast(`Copied commit SHA: ${sha}`);
    });
  };

  // Helper for status colors
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'verified':
      case 'deployed':
        return { text: '#10b981', border: '#10b981', bg: 'rgba(16, 185, 129, 0.15)', label: 'VERIFIED' };
      case 'in_progress':
      case 'active':
        return { text: '#38bdf8', border: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)', label: 'IN PROGRESS' };
      case 'in_review':
        return { text: '#f59e0b', border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', label: 'TEST GATE' };
      default:
        return { text: '#818cf8', border: '#818cf8', bg: 'rgba(129, 140, 248, 0.15)', label: 'SCHEDULED' };
    }
  };

  // Total counts across all projects for the visualizer badge
  const totalIndexedPhases = Object.values(ALL_PROJECT_PHASES_DATA).reduce(
    (acc, curr) => acc + curr.phases.length,
    0
  );
  const totalIndexedMilestones = Object.values(ALL_PROJECT_PHASES_DATA).reduce(
    (acc, curr) => acc + curr.phases.reduce((mAcc, p) => mAcc + p.milestones.length, 0),
    0
  );

  return (
    <div
      ref={containerRef}
      id="project-timeline-visualizer"
      className="w-full bg-[#0a0a10] border border-white/[0.1] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden text-[#f4f4f2]"
    >
      {/* Background ambient radial aura */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[350px] bg-[#818cf8]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[500px] h-[300px] bg-[#38bdf8]/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header & Meta Bar */}
      <div className="relative z-10 flex flex-col gap-6 border-b border-white/[0.08] pb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-ping" />
              <span className="text-[#818cf8] font-bold tracking-wider uppercase">
                04. INTERACTIVE TIMELINE VISUALIZER
              </span>
              <span className="text-white/30">·</span>
              <span className="text-neutral-300 font-mono">SVG &amp; CSS PHASE ENGINE</span>
              <span className="px-2 py-0.5 rounded-md bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 text-[10px] uppercase font-bold">
                19 PROJECTS COVERED
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight">
              Project Development Phases &amp; Milestone Engine
            </h2>
            <p className="text-xs sm:text-sm text-[#94a3b8] max-w-3xl leading-relaxed">
              Step through the technical evolution, non-blocking IPC protocols, architecture deliverables, and verified benchmark gates for each of the 19 production systems.
            </p>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex items-center gap-2.5 self-start lg:self-end bg-[#101017] p-2.5 rounded-2xl border border-white/[0.08]">
            <div className="px-3 py-1 flex flex-col">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase">PHASES</span>
              <span className="font-display font-bold text-sm sm:text-base text-white tabular-nums">
                {totalIndexedPhases} Phases
              </span>
            </div>
            <div className="w-px h-7 bg-white/10" />
            <div className="px-3 py-1 flex flex-col">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase">MILESTONES</span>
              <span className="font-display font-bold text-sm sm:text-base text-[#38bdf8] tabular-nums">
                {totalIndexedMilestones} Verifications
              </span>
            </div>
            <div className="w-px h-7 bg-white/10" />
            <div className="px-3 py-1 flex flex-col">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase">ACTIVE SLUG</span>
              <span className="font-display font-bold text-sm sm:text-base text-[#10b981] tabular-nums">
                {currentDossier.phases.length} Phases
              </span>
            </div>
          </div>
        </div>

        {/* Category Filter and Search Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
          {/* Category tabs */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs bg-[#101017] p-1.5 rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              All Categories (19)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('game')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'game'
                  ? 'bg-[#10b981] text-black font-bold shadow-sm'
                  : 'text-[#94a3b8] hover:text-[#10b981]'
              }`}
            >
              Game Systems (6)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('web')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'web'
                  ? 'bg-[#38bdf8] text-black font-bold shadow-sm'
                  : 'text-[#94a3b8] hover:text-[#38bdf8]'
              }`}
            >
              Web &amp; UI (8)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('backend')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'backend'
                  ? 'bg-[#818cf8] text-white font-bold shadow-sm'
                  : 'text-[#94a3b8] hover:text-[#818cf8]'
              }`}
            >
              Backend &amp; Bots (5)
            </button>
          </div>

          {/* Search filter input */}
          <div className="relative min-w-[240px] max-w-sm">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#94a3b8]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by system, tech or slug..."
              className="w-full bg-[#101017] border border-white/[0.08] hover:border-white/20 focus:border-[#818cf8] rounded-xl pl-9 pr-8 py-2 text-xs font-mono text-white placeholder-[#64748b] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Project Selector Carousel / Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-white/10">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePrevProject}
              title="Previous Project"
              className="w-8 h-8 rounded-lg bg-[#141420] hover:bg-[#202030] text-neutral-300 hover:text-white flex items-center justify-center border border-white/[0.08] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button
              type="button"
              onClick={handleNextProject}
              title="Next Project"
              className="w-8 h-8 rounded-lg bg-[#141420] hover:bg-[#202030] text-neutral-300 hover:text-white flex items-center justify-center border border-white/[0.08] cursor-pointer mr-1"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>

          {filteredProjects.map((proj) => {
            const isSelected = proj.id === selectedProjectId;
            const phasesData = getProjectPhases(proj.id);
            const phasesCount = phasesData?.phases.length || 2;

            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => handleSelectProject(proj.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl font-mono text-xs whitespace-nowrap transition-all border cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#181828] to-[#12121e] border-[#818cf8] text-white shadow-[0_0_15px_rgba(129,140,248,0.25)]'
                    : 'bg-[#101017] hover:bg-[#141420] border-white/[0.06] text-[#94a3b8] hover:text-white'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSelected ? 'bg-[#10b981] animate-pulse' : 'bg-neutral-600'
                  }`}
                />
                <span className="font-semibold">{proj.title}</span>
                <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-[#38bdf8] border border-white/[0.06]">
                  {phasesCount} Phases
                </span>
                {proj.repo && (
                  <span className="text-[#f59e0b] text-[10px] font-bold flex items-center gap-0.5">
                    ★ {proj.starsCount || 100}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Project Highlight Banner */}
      <div className="relative z-10 pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.06] pb-6">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[#141420] border border-white/[0.1] shrink-0">
            <img
              src={currentProjectItem.imageUrl}
              alt={currentProjectItem.imageAlt}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <span className="absolute bottom-1 left-1.5 font-mono text-[9px] text-[#38bdf8] font-bold">
              SYS-{currentProjectItem.num}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="text-[#818cf8] font-bold uppercase">{currentDossier.categoryLabel}</span>
              <span className="text-white/30">·</span>
              <span className="text-neutral-400">{currentDossier.architectureType}</span>
              <span className="text-white/30">·</span>
              <span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] text-[10px] font-bold border border-[#10b981]/30">
                {currentDossier.currentVersion}
              </span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              {currentDossier.projectTitle}
            </h3>
            <p className="text-xs text-[#94a3b8] max-w-2xl line-clamp-2 font-sans">
              {currentProjectItem.shortDesc}
            </p>
          </div>
        </div>

        {/* Action Controls & View Switcher */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#101017] p-1 rounded-xl border border-white/[0.08] font-mono text-xs">
            <button
              type="button"
              onClick={() => setViewMode('svg_pipeline')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'svg_pipeline'
                  ? 'bg-white text-black font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">timeline</span>
              <span>SVG Pipeline</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gantt')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'gantt'
                  ? 'bg-white text-black font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">table_chart</span>
              <span>Phase Matrix</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('milestones')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'milestones'
                  ? 'bg-white text-black font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">flag</span>
              <span>Milestone Log</span>
            </button>
          </div>

          {/* Auto Tour Play/Pause */}
          <button
            type="button"
            onClick={() => {
              setIsPlayingTour(!isPlayingTour);
              onShowToast(isPlayingTour ? 'Paused milestone tour' : 'Starting automated phase tour');
            }}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
              isPlayingTour
                ? 'bg-[#10b981] text-black font-bold border-[#10b981] shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'bg-[#141420] hover:bg-[#1a1a28] text-white border-white/[0.08]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {isPlayingTour ? 'pause_circle' : 'play_circle'}
            </span>
            <span>{isPlayingTour ? 'Touring...' : 'Auto Tour'}</span>
          </button>

          {/* Case study launch button if available */}
          {onOpenCaseStudy && (
            <button
              type="button"
              onClick={() => onOpenCaseStudy(currentProjectItem)}
              className="px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 bg-[#818cf8]/15 hover:bg-[#818cf8]/25 text-[#818cf8] hover:text-white border border-[#818cf8]/30 transition-all cursor-pointer font-semibold"
            >
              <span className="material-symbols-outlined text-[16px]">architecture</span>
              <span>Case Spec</span>
            </button>
          )}

          {/* External links */}
          {currentProjectItem.liveUrl && (
            <a
              href={currentProjectItem.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onShowToast(`Launching ${currentProjectItem.title} live app...`)}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 transition-colors"
              title="Launch Live Application"
            >
              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            </a>
          )}
          {currentProjectItem.repo && (
            <a
              href={currentProjectItem.repo}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onShowToast(`Opening GitHub repository...`)}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#f59e0b] hover:text-white border border-white/10 transition-colors"
              title="View on GitHub"
            >
              <span className="material-symbols-outlined text-[18px]">code</span>
            </a>
          )}
        </div>
      </div>

      {/* Main Interactive View Canvas */}
      <div className="relative z-10 pt-6">
        {/* VIEW MODE 1: INTERACTIVE SVG PIPELINE TRACK */}
        {viewMode === 'svg_pipeline' && (
          <div className="flex flex-col gap-6">
            {/* SVG Track Container with responsive viewport */}
            <div className="w-full bg-[#08080c] rounded-2xl p-4 sm:p-6 border border-white/[0.08] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs font-mono text-[#94a3b8] pb-4 border-b border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <span className="text-[#38bdf8] font-bold">SVG VECTOR PIPELINE</span>
                  <span>·</span>
                  <span>Click any node or phase marker to inspect architecture gates</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-[#10b981]">● Complete</span>
                  <span className="text-[#38bdf8]">● In Progress</span>
                  <span className="text-[#818cf8]">● Scheduled</span>
                </div>
              </div>

              {/* Interactive SVG Canvas */}
              <div className="relative w-full py-6 overflow-x-auto">
                <svg
                  viewBox={`0 0 ${Math.max(820, currentDossier.phases.length * 210)} 220`}
                  className="w-full h-auto min-w-[700px] select-none"
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    <linearGradient id={`grad-track-${svgUniqueId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="50%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>

                    <linearGradient id={`grad-active-${svgUniqueId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#818cf8" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
                    </linearGradient>

                    <filter id={`glow-${svgUniqueId}`} x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Master Connecting Spine Line (Background Track) */}
                  <line
                    x1="60"
                    y1="90"
                    x2={Math.max(760, currentDossier.phases.length * 210 - 70)}
                    y2="90"
                    stroke="#1c1c28"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />

                  {/* Flow Pulse Active Connecting Line */}
                  <line
                    x1="60"
                    y1="90"
                    x2={60 + (activePhaseIndex / Math.max(1, currentDossier.phases.length - 1)) * (Math.max(760, currentDossier.phases.length * 210 - 70) - 60)}
                    y2="90"
                    stroke={`url(#grad-track-${svgUniqueId})`}
                    strokeWidth="6"
                    strokeLinecap="round"
                    filter={`url(#glow-${svgUniqueId})`}
                    className="transition-all duration-500 ease-out"
                  />

                  {/* Phase Nodes along the spine */}
                  {currentDossier.phases.map((phase, idx) => {
                    const totalWidth = Math.max(760, currentDossier.phases.length * 210 - 70) - 60;
                    const cx = 60 + (idx / Math.max(1, currentDossier.phases.length - 1)) * totalWidth;
                    const cy = 90;
                    const isActive = idx === activePhaseIndex;
                    const isCompleted = phase.status === 'completed';

                    return (
                      <g
                        key={phase.id}
                        className="cursor-pointer group"
                        onClick={() => {
                          setActivePhaseIndex(idx);
                          setSelectedMilestoneId(null);
                          onShowToast(`Focused on ${phase.name}`);
                        }}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredSvgNode({
                            id: phase.id,
                            title: phase.name,
                            x: rect.x,
                            y: rect.y,
                          });
                        }}
                        onMouseLeave={() => setHoveredSvgNode(null)}
                      >
                        {/* Outer Glow Halo for Active Node */}
                        {isActive && (
                          <circle
                            cx={cx}
                            cy={cy}
                            r="28"
                            fill="none"
                            stroke="#818cf8"
                            strokeWidth="2"
                            strokeDasharray="4 3"
                            className="animate-spin"
                            style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: '8s' }}
                          />
                        )}

                        {/* Interactive Phase Base Disk */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isActive ? '20' : '15'}
                          fill={isActive ? '#141426' : '#0e0e16'}
                          stroke={
                            isActive
                              ? '#818cf8'
                              : isCompleted
                              ? '#10b981'
                              : '#38bdf8'
                          }
                          strokeWidth={isActive ? '3' : '2'}
                          filter={isActive ? `url(#glow-${svgUniqueId})` : undefined}
                          className="transition-all duration-300"
                        />

                        {/* Phase Number / Status Symbol Inside Node */}
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          fill={isActive ? '#ffffff' : '#cbd5e1'}
                          fontSize={isActive ? '11' : '10'}
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {isCompleted ? '✓' : `0${phase.phaseNumber}`}
                        </text>

                        {/* Phase Label Above */}
                        <text
                          x={cx}
                          y={cy - 30}
                          textAnchor="middle"
                          fill={isActive ? '#818cf8' : '#94a3b8'}
                          fontSize="10"
                          fontWeight="bold"
                          fontFamily="monospace"
                          className="tracking-wider uppercase"
                        >
                          {phase.phaseCode}
                        </text>

                        {/* Phase Name Below */}
                        <text
                          x={cx}
                          y={cy + 38}
                          textAnchor="middle"
                          fill={isActive ? '#ffffff' : '#cbd5e1'}
                          fontSize="11"
                          fontWeight={isActive ? 'bold' : 'normal'}
                          fontFamily="sans-serif"
                        >
                          {phase.name.length > 22 ? `${phase.name.slice(0, 20)}...` : phase.name}
                        </text>

                        {/* Timeframe line */}
                        <text
                          x={cx}
                          y={cy + 54}
                          textAnchor="middle"
                          fill="#64748b"
                          fontSize="9"
                          fontFamily="monospace"
                        >
                          {phase.timeframe}
                        </text>

                        {/* Progress pill indicator */}
                        <rect
                          x={cx - 24}
                          y={cy + 64}
                          width="48"
                          height="14"
                          rx="7"
                          fill="#181824"
                          stroke={isActive ? '#818cf8' : 'rgba(255,255,255,0.08)'}
                          strokeWidth="1"
                        />
                        <text
                          x={cx}
                          y={cy + 74}
                          textAnchor="middle"
                          fill={isCompleted ? '#10b981' : '#38bdf8'}
                          fontSize="8.5"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {phase.progressPct}%
                        </text>

                        {/* Milestone Pins branching off below the phase node */}
                        {phase.milestones.map((m, mIdx) => {
                          const mOffset = (mIdx - (phase.milestones.length - 1) / 2) * 28;
                          const mCx = cx + mOffset;
                          const mCy = cy + 106;
                          const isMilestoneSelected = selectedMilestoneId === m.id;

                          return (
                            <g
                              key={m.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActivePhaseIndex(idx);
                                setSelectedMilestoneId(m.id);
                                onShowToast(`Inspecting milestone: ${m.title}`);
                              }}
                            >
                              <line
                                x1={cx}
                                y1={cy + 78}
                                x2={mCx}
                                y2={mCy}
                                stroke="rgba(255,255,255,0.15)"
                                strokeWidth="1"
                                strokeDasharray="2 2"
                              />
                              <circle
                                cx={mCx}
                                cy={mCy}
                                r={isMilestoneSelected ? '7' : '5'}
                                fill={isMilestoneSelected ? '#f59e0b' : '#141420'}
                                stroke={isMilestoneSelected ? '#f59e0b' : '#38bdf8'}
                                strokeWidth="1.5"
                                className="transition-all hover:scale-125"
                              />
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Interactive Scrubbing Bar under SVG */}
              <div className="pt-3 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[#94a3b8]">Phase Scrubber:</span>
                  <div className="flex items-center gap-1">
                    {currentDossier.phases.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActivePhaseIndex(idx);
                          setSelectedMilestoneId(null);
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] transition-all cursor-pointer ${
                          idx === activePhaseIndex
                            ? 'bg-white text-black font-bold'
                            : 'bg-[#141420] text-[#94a3b8] hover:text-white'
                        }`}
                      >
                        P0{p.phaseNumber}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-neutral-400 text-[11px]">
                    Phase {activePhaseIndex + 1} of {currentDossier.phases.length}:{' '}
                    <span className="text-white font-bold">{activePhase.name}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 text-[10px] font-bold">
                    {activePhase.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Deep Phase Inspection HUD Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Phase Objectives & Deliverables */}
              <div className="lg:col-span-2 bg-[#0d0d14] rounded-2xl p-6 border border-white/[0.08] flex flex-col justify-between gap-6 shadow-xl">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#818cf8] font-bold tracking-wider">
                        {activePhase.phaseCode}
                      </span>
                      <span className="text-white/20">·</span>
                      <span className="font-mono text-xs text-neutral-400">{activePhase.timeframe}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#10b981] font-bold">
                        {activePhase.progressPct}% Complete
                      </span>
                      <div className="w-20 bg-[#181824] h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#10b981] to-[#38bdf8] rounded-full transition-all duration-300"
                          style={{ width: `${activePhase.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-display font-bold text-xl sm:text-2xl text-white">
                      {activePhase.name}
                    </h4>
                    <p className="text-sm text-[#38bdf8] font-mono mt-1">
                      {activePhase.tagline}
                    </p>
                  </div>

                  {/* Core Architecture Objectives Checklist */}
                  <div className="space-y-2 pt-2">
                    <span className="font-mono text-xs text-[#94a3b8] uppercase tracking-wider block font-bold">
                      Technical Objectives &amp; Execution Spec:
                    </span>
                    <div className="space-y-1.5">
                      {activePhase.objectives.map((obj, oIdx) => (
                        <div
                          key={oIdx}
                          className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#141420] border border-white/[0.04] text-xs text-neutral-200"
                        >
                          <span className="material-symbols-outlined text-[#10b981] text-[16px] shrink-0 mt-0.5">
                            check_circle
                          </span>
                          <span className="leading-relaxed">{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipped Deliverables */}
                  <div className="space-y-2 pt-2">
                    <span className="font-mono text-xs text-[#94a3b8] uppercase tracking-wider block font-bold">
                      Shipped Deliverables &amp; Code Artifacts:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {activePhase.deliverables.map((del, dIdx) => (
                        <div
                          key={dIdx}
                          className="p-3 rounded-xl bg-[#141420] border border-white/[0.06] flex flex-col justify-between"
                        >
                          <span className="font-mono text-[9px] text-[#818cf8] uppercase">
                            ARTIFACT 0{dIdx + 1}
                          </span>
                          <span className="text-xs font-semibold text-white mt-1 leading-snug">
                            {del}
                          </span>
                          <div className="flex items-center gap-1 text-[10px] text-[#10b981] font-mono pt-2 mt-auto">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                            <span>DEPLOYED</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Navigation between phases */}
                <div className="flex items-center justify-between pt-4 border-t border-white/[0.06] font-mono text-xs">
                  <button
                    type="button"
                    disabled={activePhaseIndex === 0}
                    onClick={() => setActivePhaseIndex((prev) => Math.max(0, prev - 1))}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      activePhaseIndex === 0
                        ? 'opacity-40 cursor-not-allowed border-white/[0.04] text-neutral-500'
                        : 'bg-[#141420] hover:bg-[#1a1a2a] text-white border-white/[0.08]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">arrow_back</span>
                    <span>Previous Phase</span>
                  </button>

                  <span className="text-[#94a3b8] text-[11px]">
                    Step {activePhaseIndex + 1} of {currentDossier.phases.length}
                  </span>

                  <button
                    type="button"
                    disabled={activePhaseIndex === currentDossier.phases.length - 1}
                    onClick={() =>
                      setActivePhaseIndex((prev) => Math.min(currentDossier.phases.length - 1, prev + 1))
                    }
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      activePhaseIndex === currentDossier.phases.length - 1
                        ? 'opacity-40 cursor-not-allowed border-white/[0.04] text-neutral-500'
                        : 'bg-[#141420] hover:bg-[#1a1a2a] text-white border-white/[0.08]'
                    }`}
                  >
                    <span>Next Phase</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Benchmarks & Milestone Verification */}
              <div className="bg-[#0d0d14] rounded-2xl p-6 border border-white/[0.08] flex flex-col gap-6 shadow-xl">
                {/* Benchmarks Card */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-white font-bold uppercase flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[#38bdf8] text-[16px]">speed</span>
                      Gate Benchmarks
                    </span>
                    <span className="text-[#10b981] text-[10px]">VERIFIED</span>
                  </div>

                  <div className="space-y-2">
                    {activePhase.benchmarks.map((bm, bIdx) => (
                      <div
                        key={bIdx}
                        className="p-3 rounded-xl bg-[#141420] border border-white/[0.04] flex items-center justify-between"
                      >
                        <div className="flex flex-col">
                          <span className="font-mono text-[10px] text-[#94a3b8] uppercase">
                            {bm.label}
                          </span>
                          <span className="font-mono text-sm font-bold text-white mt-0.5">
                            {bm.value}
                          </span>
                        </div>
                        {bm.delta && (
                          <span className="font-mono text-[11px] font-bold text-[#10b981] bg-[#10b981]/15 px-2 py-0.5 rounded border border-[#10b981]/30">
                            {bm.delta}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Milestones in this phase */}
                <div className="space-y-3 flex-1 flex flex-col">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-white font-bold uppercase flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[#f59e0b] text-[16px]">verified</span>
                      Phase Milestones
                    </span>
                    <span className="text-[#38bdf8] text-[10px]">
                      {activePhase.milestones.length} Recorded
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {activePhase.milestones.map((m) => {
                      const isSelected = selectedMilestoneId === m.id;
                      return (
                        <div
                          key={m.id}
                          onClick={() => {
                            setSelectedMilestoneId(isSelected ? null : m.id);
                            onShowToast(`Milestone: ${m.title}`);
                          }}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#181828] border-[#f59e0b] shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                              : 'bg-[#141420] hover:bg-[#181824] border-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span className="text-white font-bold">{m.title}</span>
                            <span className="text-[#38bdf8] text-[11px]">{m.date}</span>
                          </div>

                          <p className="text-xs text-[#94a3b8] font-sans mt-1.5 leading-relaxed">
                            {m.description}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2 border-t border-white/[0.04] font-mono text-[10px]">
                            <span className="text-[#10b981] flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                              {m.metrics}
                            </span>

                            {m.commitSha && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopySha(m.commitSha!);
                                }}
                                className="text-[#818cf8] hover:text-white flex items-center gap-1 hover:underline cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[12px]">code</span>
                                <span>git:{m.commitSha}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW MODE 2: GANTT & PHASE MATRIX */}
        {viewMode === 'gantt' && (
          <div className="bg-[#08080c] rounded-2xl p-6 border border-white/[0.08] flex flex-col gap-6">
            <div className="flex items-center justify-between font-mono text-xs border-b border-white/[0.06] pb-3">
              <span className="text-[#818cf8] font-bold uppercase flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">view_timeline</span>
                Development Lifecycle Gantt &amp; Roadmap
              </span>
              <span className="text-neutral-400">
                Start: <span className="text-white font-bold">{currentDossier.startDate}</span> · Latest:{' '}
                <span className="text-[#10b981] font-bold">{currentDossier.latestReleaseDate}</span>
              </span>
            </div>

            <div className="space-y-4">
              {currentDossier.phases.map((phase, idx) => {
                const statusMeta = getStatusColor(phase.status);
                const isFocused = idx === activePhaseIndex;

                return (
                  <div
                    key={phase.id}
                    onClick={() => {
                      setActivePhaseIndex(idx);
                      onShowToast(`Selected ${phase.name}`);
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isFocused
                        ? 'bg-[#141424] border-[#818cf8] shadow-lg'
                        : 'bg-[#0f0f18] hover:bg-[#12121f] border-white/[0.06]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#181828] text-[#818cf8] font-bold border border-white/10">
                          {phase.phaseCode}
                        </span>
                        <h4 className="font-display font-bold text-sm text-white">
                          {phase.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[#94a3b8] text-[11px]">{phase.timeframe}</span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                          style={{ color: statusMeta.text, backgroundColor: statusMeta.bg, borderColor: statusMeta.border }}
                        >
                          {phase.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-[#94a3b8] font-sans mt-2">
                      {phase.tagline}
                    </p>

                    {/* Gantt Bar with Progress Fill */}
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-[#64748b]">Completion Index:</span>
                        <span className="text-[#10b981] font-bold">{phase.progressPct}%</span>
                      </div>
                      <div className="w-full bg-[#181824] h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#10b981] via-[#38bdf8] to-[#818cf8] rounded-full transition-all duration-300"
                          style={{ width: `${phase.progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Milestones count tag */}
                    <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-white/[0.04] font-mono text-[10px]">
                      <span className="text-neutral-400">Milestones:</span>
                      {phase.milestones.map((m) => (
                        <span
                          key={m.id}
                          className="px-2 py-0.5 rounded bg-[#181828] text-[#cbd5e1] border border-white/[0.06]"
                        >
                          {m.title} ({m.date})
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW MODE 3: ALL MILESTONES FOR ACTIVE PROJECT */}
        {viewMode === 'milestones' && (
          <div className="bg-[#08080c] rounded-2xl p-6 border border-white/[0.08] flex flex-col gap-6">
            <div className="flex items-center justify-between font-mono text-xs border-b border-white/[0.06] pb-3">
              <span className="text-[#f59e0b] font-bold uppercase flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">flag</span>
                All Verified Milestones for {currentDossier.projectTitle}
              </span>
              <span className="text-neutral-400 font-mono text-[11px]">
                {currentDossier.phases.reduce((acc, p) => acc + p.milestones.length, 0)} Total Milestones
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentDossier.phases.flatMap((p) =>
                p.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-[#0f0f18] border border-white/[0.06] hover:border-[#818cf8]/40 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="text-[#818cf8] font-bold">{p.phaseCode}</span>
                        <span className="text-[#38bdf8] text-[11px]">{m.date}</span>
                      </div>
                      <h4 className="font-display font-bold text-base text-white">
                        {m.title}
                      </h4>
                      <p className="text-xs text-[#94a3b8] font-sans leading-relaxed">
                        {m.description}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-white/[0.04] font-mono text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748b]">Key Deliverable:</span>
                        <span className="text-white font-medium">{m.deliverable}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748b]">Metrics Achieved:</span>
                        <span className="text-[#10b981] font-bold">{m.metrics}</span>
                      </div>

                      {m.commitSha && (
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[#64748b]">Git Reference:</span>
                          <button
                            type="button"
                            onClick={() => handleCopySha(m.commitSha!)}
                            className="text-[#818cf8] hover:text-white flex items-center gap-1 hover:underline cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[13px]">content_copy</span>
                            <span>commit {m.commitSha}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer System Telemetry Status */}
      <div className="relative z-10 pt-6 mt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-[#94a3b8]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-[#10b981]">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span>Telemetry Pipeline Synced</span>
          </span>
          <span>·</span>
          <span>Overall Health: <span className="text-white font-bold">{currentDossier.overallProgressPct}% Stable</span></span>
          <span>·</span>
          <span>Git Branch: <span className="text-[#818cf8]">{currentDossier.gitBranch}</span></span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#work-systems-grid"
            onClick={() => onShowToast('Jumping to Systems Grid')}
            className="text-[#38bdf8] hover:underline flex items-center gap-1"
          >
            <span>Systems Grid (19)</span>
            <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
          </a>
        </div>
      </div>
    </div>
  );
};
