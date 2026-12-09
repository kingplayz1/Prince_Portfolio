import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ProjectItem } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { RealtimeTelemetryHub } from '../components/RealtimeTelemetryHub';
import { ProjectStatsDashboard } from '../components/ProjectStatsDashboard';
import { ProjectTimelineView } from '../components/ProjectTimelineView';
import { InteractiveProgressMatrix } from '../components/InteractiveProgressMatrix';
import { ProjectTimelineVisualizer } from '../components/ProjectTimelineVisualizer';

interface WorkPageProps {
  onOpenCaseStudy: (project: ProjectItem) => void;
  onOpenContact: () => void;
  onShowToast: (msg: string) => void;
}

const PROJECT_STARS_MAP: Record<string, number> = {
  'kingpanel': 142,
  'fivem-hud': 285,
  'enemyx': 114,
  'herobrine-plugins': 76,
  'erp-adminmenu': 124,
  'blackwoods': 48,
  'vrindavan-guide': 62,
  'trip-my-vrindavan': 54,
  'princeportfolio-v1': 88,
  'kingplayz-websites': 42,
  'oneframe': 79,
  'darkbeat-web-app': 92,
  'red-lion-ppt': 38,
  'soochi': 51,
  'darkbeat-v2-web-repo': 92,
  'darkbeat-v2-core': 198,
  'musicgirl': 156,
  'dg-status-bot': 86,
  'dg-status-page-repo': 68,
};

const PROJECT_STABILITY_MAP: Record<string, number> = {
  'kingpanel': 98,
  'fivem-hud': 100,
  'enemyx': 95,
  'herobrine-plugins': 94,
  'erp-adminmenu': 96,
  'blackwoods': 97,
  'vrindavan-guide': 99,
  'trip-my-vrindavan': 98,
  'princeportfolio-v1': 100,
  'kingplayz-websites': 97,
  'oneframe': 98,
  'darkbeat-web-app': 96,
  'red-lion-ppt': 95,
  'soochi': 98,
  'darkbeat-v2-web-repo': 96,
  'darkbeat-v2-core': 99,
  'musicgirl': 97,
  'dg-status-bot': 98,
  'dg-status-page-repo': 96,
};

export const WorkPage: React.FC<WorkPageProps> = ({
  onOpenCaseStudy,
  onOpenContact,
  onShowToast,
}) => {
  const { content } = useSiteContent();
  const { workPage, projects } = content;

  // SEO for Work Page
  useSEO(pageSEO.work);

  const [activeFilter, setActiveFilter] = useState<'all' | 'game' | 'web' | 'backend'>('all');
  const [activeWorkSection, setActiveWorkSection] = useState<'systems' | 'visualizer' | 'stats' | 'progress' | 'timeline' | 'all'>('all');
  const [focusedVisualizerProject, setFocusedVisualizerProject] = useState<string>(projects[0]?.id || 'kingpanel');
  const [repoStars, setRepoStars] = useState<Record<string, { count: number; starred: boolean }>>({
    'KingPanel': { count: 142, starred: false },
    'Fivem-HUD': { count: 285, starred: false },
    'DarkBeat-V2': { count: 198, starred: false },
    'DG-STATUS-BOT': { count: 86, starred: false },
    'EnemyX': { count: 114, starred: false },
    'Herobrine_Plugins': { count: 76, starred: false },
  });

  const filteredProjects = projects.filter((p) => {
    if (activeFilter === 'all') return true;
    return p.category === activeFilter;
  });

  const gameCount = projects.filter((p) => p.category === 'game').length;
  const webCount = projects.filter((p) => p.category === 'web').length;
  const backendCount = projects.filter((p) => p.category === 'backend').length;

  const copyGitClone = (cmd: string, repoName: string) => {
    navigator.clipboard.writeText(cmd).then(() => {
      onShowToast(`Copied clone command for ${repoName}`);
    });
  };

  const handleToggleStar = (repoName: string) => {
    setRepoStars((prev) => {
      const current = prev[repoName] || { count: 100, starred: false };
      const nextStarred = !current.starred;
      const nextCount = nextStarred ? current.count + 1 : current.count - 1;

      if (nextStarred) {
        onShowToast(`Starred kingplayz1/${repoName}! Thank you for supporting.`);
      } else {
        onShowToast(`Unstarred kingplayz1/${repoName}`);
      }

      return {
        ...prev,
        [repoName]: { count: nextCount, starred: nextStarred },
      };
    });
  };

  return (
    <div className="w-full bg-[#08080a] min-h-screen text-[#f4f4f2] pb-24 selection:bg-[#818cf8]/40 selection:text-white">
      {/* Header & Metric Strip */}
      <section className="relative w-full overflow-hidden pb-12 pt-10 border-b border-white/[0.08]">
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-[#818cf8]/10 rounded-full blur-[120px]"></div>
          <div className="absolute top-72 right-12 w-[420px] h-[220px] bg-[#38bdf8]/10 rounded-full blur-[90px]"></div>
        </div>

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10 flex flex-col gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2">
            <div className="flex flex-col gap-3 max-w-3xl">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#94a3b8]">
                <span className="text-[#818cf8] font-bold">{workPage.eyebrowIndex}</span>
                <span aria-hidden="true">·</span>
                <span>{workPage.eyebrowSub}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#10b981] font-semibold">{workPage.eyebrowStatus}</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight font-extrabold leading-none [text-wrap:balance]">
                {workPage.title} <span className="text-[#818cf8]/80">{workPage.titleYear}</span>
              </h1>
              <p className="text-base text-[#94a3b8] leading-relaxed max-w-2xl">
                {workPage.description}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-[#101017] p-3 rounded-2xl shadow-xl self-start lg:self-end border border-white/[0.08]">
              <div className="px-3.5 py-1 flex flex-col">
                <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">{workPage.metric1Label}</span>
                <span className="font-display font-bold text-base text-white tabular-nums">{workPage.metric1Value}</span>
              </div>
              <div className="w-px h-8 bg-white/10"></div>
              <div className="px-3.5 py-1 flex flex-col">
                <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">{workPage.metric2Label}</span>
                <span className="font-display font-bold text-base text-[#f59e0b] tabular-nums">{workPage.metric2Value}</span>
              </div>
              <div className="w-px h-8 bg-white/10"></div>
              <div className="px-3.5 py-1 flex flex-col">
                <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">{workPage.metric3Label}</span>
                <span className="font-display font-bold text-base text-[#10b981] tabular-nums">{workPage.metric3Value}</span>
              </div>
            </div>
          </div>

          {/* Section Navigation Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="text-[#94a3b8] text-[11px] uppercase mr-1">View Domain:</span>
              <button
                type="button"
                onClick={() => setActiveWorkSection('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeWorkSection === 'all'
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
                }`}
              >
                Complete Dossier (All)
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkSection('systems')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeWorkSection === 'systems'
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
                }`}
              >
                Systems Matrix ({projects.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveWorkSection('visualizer');
                  const elem = document.getElementById('project-timeline-visualizer');
                  if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeWorkSection === 'visualizer'
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#101017] text-[#38bdf8] hover:text-white border border-white/[0.08]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">timeline</span>
                <span>SVG Phase Visualizer</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkSection('timeline')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeWorkSection === 'timeline'
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
                }`}
              >
                Historical Roadmap
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkSection('stats')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeWorkSection === 'stats'
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
                }`}
              >
                Stats &amp; SLA
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkSection('progress')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeWorkSection === 'progress'
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
                }`}
              >
                Scrubbers &amp; Stars
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-[#10b981]">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              <span>Real-Time Sync Active</span>
            </div>
          </div>

          {/* Real-time Telemetry Hub */}
          {(activeWorkSection === 'all' || activeWorkSection === 'systems') && (
            <div className="pt-2">
              <RealtimeTelemetryHub
                projects={projects}
                onOpenCaseStudy={onOpenCaseStudy}
                onShowToast={onShowToast}
              />
            </div>
          )}

          {/* Project Statistics Dashboard */}
          {(activeWorkSection === 'all' || activeWorkSection === 'stats') && (
            <div className="pt-2">
              <ProjectStatsDashboard
                onShowToast={onShowToast}
                onFilterCategory={(cat) => {
                  setActiveFilter(cat);
                  setActiveWorkSection('systems');
                  onShowToast(`Filtered systems matrix to ${cat} category`);
                }}
              />
            </div>
          )}

          {/* Interactive Progress Bars & GitHub Stars Scrubber Matrix */}
          {(activeWorkSection === 'all' || activeWorkSection === 'progress') && (
            <div className="pt-2">
              <InteractiveProgressMatrix onShowToast={onShowToast} />
            </div>
          )}

          {/* Project Timeline Visualizer (Interactive SVG & CSS Phase Timeline) */}
          {(activeWorkSection === 'all' || activeWorkSection === 'visualizer') && (
            <div className="pt-2">
              <ProjectTimelineVisualizer
                onOpenCaseStudy={onOpenCaseStudy}
                onShowToast={onShowToast}
                initialProjectId={focusedVisualizerProject}
              />
            </div>
          )}

          {/* Project Timelines (2023-2026 Roadmap) */}
          {(activeWorkSection === 'all' || activeWorkSection === 'timeline') && (
            <div className="pt-2">
              <ProjectTimelineView onShowToast={onShowToast} />
            </div>
          )}

          {/* Filter Bar for Systems Matrix */}
          {(activeWorkSection === 'all' || activeWorkSection === 'systems') && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/[0.06]">
              <div className="flex flex-wrap items-center gap-1.5 bg-[#101017] p-1.5 rounded-xl border border-white/[0.08]">
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                    activeFilter === 'all'
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-[#181824]'
                  }`}
                >
                  <span>All Systems</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/10 font-bold">{projects.length}</span>
                </button>
                <button
                  onClick={() => setActiveFilter('game')}
                  className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                    activeFilter === 'game'
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-[#181824]'
                  }`}
                >
                  <span>Game Systems</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#20202e] text-[#10b981] font-bold">{gameCount}</span>
                </button>
                <button
                  onClick={() => setActiveFilter('web')}
                  className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                    activeFilter === 'web'
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-[#181824]'
                  }`}
                >
                  <span>Web &amp; UI</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#20202e] text-[#38bdf8] font-bold">{webCount}</span>
                </button>
                <button
                  onClick={() => setActiveFilter('backend')}
                  className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                    activeFilter === 'backend'
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'text-[#94a3b8] hover:text-white hover:bg-[#181824]'
                  }`}
                >
                  <span>Backend &amp; Bots</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#20202e] text-[#818cf8] font-bold">{backendCount}</span>
                </button>
              </div>

              <div className="flex items-center gap-4 text-[#94a3b8] font-mono text-xs">
                <div className="flex items-center gap-2 bg-[#101017] px-3.5 py-2 rounded-xl border border-white/[0.08]">
                  <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></span>
                  <span className="text-white">AUTO-HEARTBEAT: ACTIVE</span>
                </div>
                <a
                  href="https://github.com/kingplayz1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[#818cf8] hover:text-white transition-colors bg-[#101017] px-3.5 py-2 rounded-xl border border-white/[0.08]"
                >
                  <span>github.com/kingplayz1</span>
                  <span className="material-symbols-outlined text-sm">arrow_outward</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Projects Grid */}
      {(activeWorkSection === 'all' || activeWorkSection === 'systems') && (
        <section id="work-systems-grid" className="max-w-[1440px] mx-auto px-6 md:px-12 w-full pt-12 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProjects.map((project, index) => {
              const stars = project.starsCount ?? PROJECT_STARS_MAP[project.id] ?? 75;
              const stability = project.stabilityPct ?? PROJECT_STABILITY_MAP[project.id] ?? 98;

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                    delay: (index % 3) * 0.08,
                  }}
                  onClick={() => onOpenCaseStudy(project)}
                  className="flex flex-col bg-[#101017] rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl border border-white/[0.08] hover:border-[#818cf8]/50 transition-all duration-300 group cursor-pointer"
                >
                  {/* Image Preview Banner with Real Image */}
                  <div className="relative w-full h-56 overflow-hidden bg-[#0a0a0f]">
                    <img
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101017] via-[#101017]/35 to-transparent"></div>

                    {/* Top Badges with GitHub Stars */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[#0a0a0f]/90 backdrop-blur text-[#818cf8] border border-white/10">
                        {project.num} · {project.categoryLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {project.repo && (
                          <span className="font-mono text-[11px] px-2 py-1 rounded-lg bg-[#0a0a0f]/90 backdrop-blur border border-white/10 text-[#f59e0b] font-bold flex items-center gap-1">
                            <span>★</span>
                            <span>{stars}</span>
                          </span>
                        )}
                        <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[#0a0a0f]/90 backdrop-blur flex items-center gap-1.5 border border-white/10 text-[#10b981]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></span>
                          {project.badge}
                        </span>
                      </div>
                    </div>

                    {/* Bottom telemetry line on image */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono">
                      <div className="bg-[#0a0a0f]/95 px-2.5 py-1 rounded-lg backdrop-blur border border-white/10 text-white font-medium">
                        {project.metrics.left}
                      </div>
                      <div className="bg-[#0a0a0f]/95 px-2.5 py-1 rounded-lg backdrop-blur text-[#38bdf8] border border-white/10">
                        {project.lastPingMs ? `${project.lastPingMs}ms ping` : 'NOMINAL'}
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display font-bold text-xl text-white group-hover:text-[#818cf8] transition-colors truncate">
                          {project.title}
                        </h2>
                        <span className="font-mono text-[10px] text-[#38bdf8] bg-[#181824] px-2 py-0.5 rounded-md border border-white/10 shrink-0">
                          {project.version || 'PRODUCTION'}
                        </span>
                      </div>
                      <p className="text-xs text-[#94a3b8] leading-relaxed line-clamp-3">
                        {project.shortDesc}
                      </p>
                    </div>

                    {/* Interactive Subsystem Progress Bar */}
                    <div className="bg-[#0a0a0f] p-3 rounded-xl border border-white/[0.06] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#94a3b8]">Production Stability:</span>
                        <span className="text-[#10b981] font-bold">{stability}% Verified</span>
                      </div>
                      <div className="w-full bg-[#181824] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#10b981] to-[#38bdf8] transition-all duration-300"
                          style={{ width: `${stability}%` }}
                        />
                      </div>
                    </div>

                    {/* Tech Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.techTags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-[#181824] text-[#cbd5e1] border border-white/[0.06]"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.techTags.length > 4 && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-[#181824] text-[#94a3b8]">
                          +{project.techTags.length - 4}
                        </span>
                      )}
                    </div>

                    {/* Action Links Bar */}
                    <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              e.stopPropagation();
                              onShowToast(`Launching live site: ${project.title}`);
                            }}
                            className="px-2 py-1 rounded-lg bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 text-[#38bdf8] hover:text-white border border-[#38bdf8]/30 font-mono text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          >
                            <span>LIVE</span>
                            <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                          </a>
                        )}
                        {project.repo && (
                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              e.stopPropagation();
                              onShowToast(`Opening GitHub repo: ${project.title}`);
                            }}
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 font-mono text-[11px] flex items-center gap-1 transition-colors"
                          >
                            <span>GITHUB</span>
                            <span className="material-symbols-outlined text-[13px]">code</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedVisualizerProject(project.id);
                            setActiveWorkSection('visualizer');
                            onShowToast(`Focused ${project.title} on SVG timeline visualizer`);
                            const elem = document.getElementById('project-timeline-visualizer');
                            if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="px-2 py-1 rounded-lg bg-[#818cf8]/15 hover:bg-[#818cf8]/25 text-[#818cf8] hover:text-white border border-[#818cf8]/30 font-mono text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          title="Inspect Development Phases & Milestones"
                        >
                          <span className="material-symbols-outlined text-[13px]">timeline</span>
                          <span>PHASES</span>
                        </button>
                      </div>

                      <span className="flex items-center gap-1 font-mono text-xs text-[#818cf8] group-hover:text-white font-bold transition-colors">
                        <span>SPEC</span>
                        <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
                          arrow_forward
                        </span>
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      )}

      {/* Direct Codebase Access (Git Clones for All Core Repos with Star Buttons) */}
      <section className="w-full bg-[#0a0a0f] py-16 border-t border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-[#818cf8]">
                {workPage.reposEyebrow}
              </span>
              <h2 className="font-display font-bold text-3xl text-white uppercase mt-1">
                {workPage.reposHeading}
              </h2>
              <p className="text-sm text-[#94a3b8] max-w-2xl mt-1 leading-relaxed">
                {workPage.reposDescription}
              </p>
            </div>
            <a
              href={content.global.footer.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-[#181824] hover:bg-[#20202e] text-white font-mono text-xs uppercase rounded-xl transition-colors flex items-center gap-2 border border-white/10 cursor-pointer shadow-md"
            >
              <span className="material-symbols-outlined text-sm">code</span>
              <span>GITHUB PROFILE ({content.global.footer.githubHandle.replace('/', '')})</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Repo Cards with interactive star buttons */}
            {workPage.featuredRepos.map((repo) => {
              const starData = repoStars[repo.name] || { count: 100, starred: false };

              return (
                <div
                  key={repo.name}
                  className="bg-[#101017] p-6 rounded-2xl border border-white/[0.08] hover:border-[#818cf8]/40 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between font-mono text-xs text-[#818cf8]">
                      <span>kingplayz1 / {repo.name}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleStar(repo.name)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-xs flex items-center gap-1 transition-all cursor-pointer border ${
                          starData.starred
                            ? 'bg-[#f59e0b] text-black font-bold border-[#f59e0b]'
                            : 'bg-[#181824] text-[#cbd5e1] hover:text-white border-white/10 hover:border-[#f59e0b]'
                        }`}
                        title={starData.starred ? 'Unstar' : 'Star repo'}
                      >
                        <span className="material-symbols-outlined text-sm">star</span>
                        <span className="tabular-nums">{starData.count}</span>
                      </button>
                    </div>
                    <h3 className="font-display font-semibold text-lg text-white">
                      {repo.title}
                    </h3>
                    <p className="text-xs text-[#94a3b8] leading-relaxed">
                      {repo.desc}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between bg-[#08080a] px-3 py-2 rounded-xl font-mono text-xs text-[#94a3b8] border border-white/10">
                      <span className="truncate pr-2">git clone https://github.com/kingplayz1/{repo.name}</span>
                      <button
                        onClick={() => copyGitClone(`git clone https://github.com/kingplayz1/${repo.name}.git`, repo.name)}
                        className="text-[#818cf8] hover:text-white transition-colors cursor-pointer"
                        title="Copy command"
                      >
                        <span className="material-symbols-outlined text-base">content_copy</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clear Call to Action (CTA) Section */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 w-full pt-16">
        <div className="bg-gradient-to-r from-[#101017] via-[#151522] to-[#101017] border border-[#818cf8]/30 rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col gap-3 max-w-xl text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs font-mono text-[#818cf8]">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
              <span>{workPage.ctaBadge}</span>
            </div>
            <h3 className="font-display font-bold text-3xl sm:text-4xl text-white">
              {workPage.ctaHeading}
            </h3>
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              {workPage.ctaDescription}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            <button
              onClick={onOpenContact}
              className="px-6 py-3.5 bg-white hover:bg-neutral-200 text-black font-bold text-sm rounded-xl transition-all shadow-[0_0_25px_rgba(255,255,255,0.25)] cursor-pointer flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">bolt</span>
              <span>{workPage.ctaButtonText}</span>
            </button>
            <a
              href={content.global.footer.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 bg-[#181824] hover:bg-[#20202e] text-white font-mono text-xs rounded-xl border border-white/10 transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">code</span>
              <span>BROWSE GITHUB</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
