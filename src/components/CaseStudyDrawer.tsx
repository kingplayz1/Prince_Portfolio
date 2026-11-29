import React, { useEffect, useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ProjectItem } from '../types';
import { PROJECTS_TIMELINE_DATA } from '../data/timelineData';

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

function isSafeHttpUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const CaseStudyDrawer: React.FC<CaseStudyDrawerProps> = ({
  project,
  isOpen,
  onClose,
  onShowToast,
}) => {
  const [simMode, setSimMode] = useState<'idle' | 'flood' | 'jitter'>('idle');
  const [starred, setStarred] = useState(false);
  const [extraStars, setExtraStars] = useState(0);
  const [interactiveStability, setInteractiveStability] = useState(project?.stabilityPct || 98.4);
  const [interactiveCoverage, setInteractiveCoverage] = useState(project?.coveragePct || 94.2);
  const [quickCopyState, setQuickCopyState] = useState<'none' | 'github' | 'snippet'>('none');

  useEffect(() => {
    setSimMode('idle');
    setStarred(false);
    setExtraStars(0);
    setInteractiveStability(project?.stabilityPct || 98.4);
    setInteractiveCoverage(project?.coveragePct || 94.2);
    setQuickCopyState('none');
  }, [project]);

  const radarData = useMemo(() => {
    if (!project) return [];
    const baseStab = Math.min(100, Math.round(interactiveStability));
    const baseCov = Math.min(100, Math.round(interactiveCoverage));
    const baseComp = Math.min(100, Math.round(project.completionPct || 96));

    const floodMod = simMode === 'flood' ? 6 : simMode === 'jitter' ? -5 : 0;
    const jitterPenalty = simMode === 'jitter' ? -8 : 0;

    return [
      {
        metric: 'Latency Reduction',
        score: Math.max(60, Math.min(100, Math.round(baseStab - 2 + floodMod * 0.5))),
        baseline: 76,
      },
      {
        metric: 'Concurrency Throughput',
        score: Math.max(65, Math.min(100, Math.round((project.category === 'backend' ? 97 : 92) + floodMod))),
        baseline: 72,
      },
      {
        metric: 'Production Stability',
        score: Math.max(60, Math.min(100, baseStab + jitterPenalty)),
        baseline: 78,
      },
      {
        metric: 'Test Coverage',
        score: Math.max(60, Math.min(100, baseCov)),
        baseline: 70,
      },
      {
        metric: 'Cache Hit Ratio',
        score: Math.max(65, Math.min(100, Math.round((baseComp + baseStab) / 2 - 3))),
        baseline: 74,
      },
      {
        metric: 'Zero-Desync Integrity',
        score: Math.max(60, Math.min(100, Math.round(baseStab - 1 + jitterPenalty * 0.6))),
        baseline: 75,
      },
    ];
  }, [interactiveCoverage, interactiveStability, project, simMode]);

  if (!isOpen || !project) return null;

  const baseStars = project.starsCount || (project.repo ? 128 : 0);
  const currentStars = baseStars + extraStars;
  const safeRepoUrl = isSafeHttpUrl(project.repo) ? project.repo : undefined;
  const safeLiveUrl = isSafeHttpUrl(project.liveUrl) ? project.liveUrl : undefined;

  const handleToggleStar = () => {
    if (!starred) {
      setStarred(true);
      setExtraStars((prev) => prev + 1);
      onShowToast(`Starred ${project.title}! Star count: ${currentStars + 1}`);
    } else {
      setStarred(false);
      setExtraStars((prev) => prev - 1);
      onShowToast(`Unstarred ${project.title}`);
    }
  };

  const handleSimFlood = () => {
    setSimMode('flood');
    onShowToast('Simulating 10,000 pkts/s telemetry flood...');
  };

  const handleSimJitter = () => {
    setSimMode('jitter');
    onShowToast('Injected 50ms network jitter spike. Rollback active.');
  };

  const handleSimReset = () => {
    setSimMode('idle');
  };

  const handleCopyCode = () => {
    void copyTextSafely(project.codeSnippet).then((ok) => {
      if (ok) onShowToast('Source code copied to clipboard');
    });
  };

  const handleQuickCopyGitHub = async () => {
    const linkToCopy = safeRepoUrl || 'https://github.com/kingplayz1';
    await copyTextSafely(linkToCopy);
    setQuickCopyState('github');
    onShowToast(`Copied GitHub link: ${linkToCopy}`);
    window.setTimeout(() => setQuickCopyState('none'), 2200);
  };

  const handleQuickSaveSnippet = async () => {
    const formatted = `// ${project.title} — ${project.codeTitle}\n${project.codeSnippet}`;
    await copyTextSafely(formatted);
    setQuickCopyState('snippet');
    onShowToast(`Saved ${project.codeTitle} snippet to clipboard`);
    window.setTimeout(() => setQuickCopyState('none'), 2200);
  };

  // Find timeline events relevant to this specific project
  const projectMilestones = PROJECTS_TIMELINE_DATA.filter(
    (e) => e.projectId === project.id || e.projectTitle.toLowerCase().includes(project.title.toLowerCase().slice(0, 8))
  );

  return (
    <div className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-md flex justify-end transition-opacity duration-300">
      <div className="flex-1 cursor-pointer" onClick={onClose}></div>
      <div
        className="w-full max-w-2xl bg-[#101017] border-l border-white/[0.1] shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#818cf8] uppercase tracking-wider font-semibold">
                {project.categoryLabel}
              </span>
              <span className="text-neutral-500">·</span>
              <span className="font-mono text-xs text-neutral-400">SYS-{project.num}</span>
              <span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 font-mono text-[10px] uppercase ml-1">
                OPERATIONAL
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          {/* Hero Banner with Real Image */}
          <div className="relative w-full h-48 rounded-xl overflow-hidden bg-[#08080a] border border-white/[0.08]">
            <img
              src={project.imageUrl}
              alt={project.imageAlt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101017] via-[#101017]/30 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-mono">
              <span className="bg-[#08080a]/90 backdrop-blur px-2.5 py-1 rounded-md text-white border border-white/10">
                {project.badge}
              </span>
              <span className="bg-[#08080a]/90 backdrop-blur px-2.5 py-1 rounded-md text-[#38bdf8] border border-white/10">
                {project.metrics.right}
              </span>
            </div>
          </div>

          {/* Title & Overview */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
                {project.title}
              </h2>
              <span className="font-mono text-xs text-[#818cf8] bg-[#181824] px-2.5 py-1 rounded-lg border border-white/10">
                {project.version || 'v2.4.0'}
              </span>
            </div>
            <p className="text-sm text-[#94a3b8] mt-2.5 leading-relaxed font-sans">
              {project.fullDesc}
            </p>

            {/* GitHub Stars & Repo Quick Action */}
            {safeRepoUrl && (
              <div className="flex items-center justify-between mt-3 p-3 rounded-xl bg-[#08080a] border border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-white text-[18px]">code</span>
                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-white font-medium">
                      {safeRepoUrl.replace('https://github.com/', '')}
                    </span>
                    <span className="font-mono text-[10px] text-[#94a3b8]">
                      {project.locMetric || '12,400+ LOC'} · {project.commitsCount || 140} commits
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleStar}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border cursor-pointer ${
                      starred
                        ? 'bg-[#f59e0b]/20 border-[#f59e0b] text-[#f59e0b] shadow-[0_0_12px_rgba(245,158,11,0.25)] font-bold'
                        : 'bg-[#181824] hover:bg-[#202030] border-white/10 text-white'
                    }`}
                  >
                    <span className="text-[13px] text-[#f59e0b]">★</span>
                    <span>{starred ? 'Starred' : 'Star'}</span>
                    <span className="px-1.5 py-0.2 rounded bg-black/40 text-[10px] text-[#f59e0b]">
                      {currentStars}
                    </span>
                  </button>

                  <a
                    href={safeRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onShowToast(`Navigating to GitHub repository...`)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 transition-colors"
                    title="Open on GitHub"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Project Metrics Radar Visualization (Recharts) */}
          <div
            id="case-study-project-metrics"
            className="bg-[#08080a] p-4 rounded-xl border border-white/[0.08] flex flex-col gap-3"
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white uppercase flex items-center gap-1.5 font-bold">
                <span className="material-symbols-outlined text-[16px] text-[#38bdf8]">radar</span>
                Project Metrics Radar
              </span>
              <span className="text-[#94a3b8] text-[10px] uppercase">
                {simMode === 'idle'
                  ? 'Nominal Envelope'
                  : simMode === 'flood'
                  ? '10k pkts/s Load Envelope'
                  : '50ms Jitter Compensation'}
              </span>
            </div>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.12)" />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fill: '#cbd5e1', fontSize: 10, fontFamily: 'monospace' }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 9 }}
                    axisLine={false}
                  />
                  <Radar
                    name={project.title}
                    dataKey="score"
                    stroke="#38bdf8"
                    fill="#38bdf8"
                    fillOpacity={0.28}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Industry Baseline"
                    dataKey="baseline"
                    stroke="#818cf8"
                    fill="#818cf8"
                    fillOpacity={0.08}
                    strokeDasharray="4 4"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101017',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '10px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                      color: '#ffffff',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] font-mono text-[10px]">
              <div className="px-2.5 py-1.5 rounded-lg bg-[#101019] flex items-center justify-between">
                <span className="text-[#94a3b8]">Latency</span>
                <span className="text-[#38bdf8] font-bold tabular-nums">{radarData[0]?.score}%</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-[#101019] flex items-center justify-between">
                <span className="text-[#94a3b8]">Throughput</span>
                <span className="text-[#10b981] font-bold tabular-nums">{radarData[1]?.score}%</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-[#101019] flex items-center justify-between">
                <span className="text-[#94a3b8]">Coverage</span>
                <span className="text-[#818cf8] font-bold tabular-nums">{radarData[3]?.score}%</span>
              </div>
            </div>
          </div>

          {/* Interactive Progress Bars (System Stability, Test Coverage, Pipeline) */}
          <div className="bg-[#08080a] p-4 rounded-xl border border-white/[0.06] flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white uppercase flex items-center gap-1.5 font-bold">
                <span className="material-symbols-outlined text-[16px] text-[#10b981]">equalizer</span>
                System Performance &amp; Progress Bars
              </span>
              <span className="text-[#38bdf8] text-[11px] font-semibold">
                INTERACTIVE SCRUBBER
              </span>
            </div>

            {/* Stability Progress Bar with Scrubber */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#94a3b8] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                  Production Stability Index:
                </span>
                <span className="text-[#10b981] font-bold">
                  {interactiveStability.toFixed(1)}% Active
                </span>
              </div>
              <div className="relative w-full bg-[#141420] h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#10b981] via-[#38bdf8] to-[#818cf8] transition-all duration-300 rounded-full"
                  style={{ width: `${interactiveStability}%` }}
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <input
                  type="range"
                  min="60"
                  max="100"
                  step="0.5"
                  value={interactiveStability}
                  onChange={(e) => setInteractiveStability(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[#181824] rounded-lg appearance-none cursor-pointer accent-[#10b981]"
                />
              </div>
            </div>

            {/* Test Coverage Progress Bar */}
            <div className="space-y-1.5 pt-1 border-t border-white/[0.04]">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#94a3b8] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                  Automated Test Coverage:
                </span>
                <span className="text-[#38bdf8] font-bold">
                  {interactiveCoverage.toFixed(1)}% Verified
                </span>
              </div>
              <div className="w-full bg-[#141420] h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#38bdf8] to-[#818cf8] transition-all duration-300 rounded-full"
                  style={{ width: `${interactiveCoverage}%` }}
                />
              </div>
            </div>

            {/* Pipeline Completion Progress Bar */}
            <div className="space-y-1.5 pt-1 border-t border-white/[0.04]">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#94a3b8] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#818cf8]" />
                  Engine Milestone Completion:
                </span>
                <span className="text-[#818cf8] font-bold">
                  {project.completionPct || 100}% Shipped
                </span>
              </div>
              <div className="w-full bg-[#141420] h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#818cf8] to-[#a855f7] transition-all duration-300 rounded-full"
                  style={{ width: `${project.completionPct || 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Stat Cards Matrix */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#08080a] p-3.5 rounded-xl border border-white/[0.06]">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase block">
                {project.stats.label1}
              </span>
              <span className="font-mono text-sm md:text-base font-bold text-[#38bdf8] mt-0.5 block">
                {simMode === 'flood'
                  ? '128.4 TICK'
                  : simMode === 'jitter'
                  ? '58.2ms'
                  : project.stats.val1}
              </span>
            </div>
            <div className="bg-[#08080a] p-3.5 rounded-xl border border-white/[0.06]">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase block">
                {project.stats.label2}
              </span>
              <span className="font-mono text-sm md:text-base font-bold text-[#10b981] mt-0.5 block">
                {simMode === 'jitter' ? '0.04% Loss' : project.stats.val2}
              </span>
            </div>
            <div className="bg-[#08080a] p-3.5 rounded-xl border border-white/[0.06]">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase block">
                {project.stats.label3}
              </span>
              <span className="font-mono text-sm md:text-base font-bold text-[#818cf8] mt-0.5 block">
                {project.stats.val3}
              </span>
            </div>
          </div>

          {/* Project Evolution Timeline Strip */}
          {projectMilestones.length > 0 && (
            <div className="bg-[#08080a] p-4 rounded-xl border border-white/[0.06] flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-white uppercase flex items-center gap-1.5 font-bold">
                  <span className="material-symbols-outlined text-[16px] text-[#818cf8]">history_toggle_drop</span>
                  Project Release Timeline
                </span>
                <span className="text-[#10b981] text-[11px]">{projectMilestones[0].quarter}</span>
              </div>
              <div className="space-y-2.5 pt-1">
                {projectMilestones.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-[#141420] border border-white/[0.06] flex flex-col gap-1 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-white font-semibold">{m.milestoneTitle}</span>
                      <span className="text-[#38bdf8] text-[11px]">{m.date}</span>
                    </div>
                    <p className="text-[#94a3b8] font-sans text-xs">{m.summary}</p>
                    <div className="flex items-center gap-2 pt-1 font-mono text-[10px] text-[#10b981]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                      <span>{m.metricsAchieved}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4-Layer Architecture Diagram */}
          <div className="bg-[#08080a] rounded-xl p-4 border border-white/[0.06] flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-[#818cf8] uppercase flex items-center gap-1.5 font-semibold">
                <span className="material-symbols-outlined text-[16px]">account_tree</span>
                Runtime Topology Architecture
              </span>
              <span className="text-[#10b981]">ACTIVE MESH</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              {(project.nodes || ['Client NUI', 'IPC Gateway', 'Tick Engine', 'Redis State Cache']).map(
                (node, idx) => (
                  <div
                    key={idx}
                    className="bg-[#141420] p-2.5 rounded-lg border border-white/[0.06] text-center flex flex-col"
                  >
                    <span className="font-mono text-[9px] text-[#94a3b8] uppercase">
                      LAYER 0{idx + 1}
                    </span>
                    <span className="font-display font-medium text-xs text-white mt-1">
                      {node}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Interactive Stress & Packet Simulator */}
          <div className="bg-[#08080a] p-4 rounded-xl border border-white/[0.06] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#94a3b8] uppercase flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#38bdf8] text-[16px]">tune</span>
                Stress &amp; Packet Simulator
              </span>
              <span className="font-mono text-[11px] text-[#38bdf8]">
                {simMode === 'flood'
                  ? '10,000 PKTS/S FLOOD'
                  : simMode === 'jitter'
                  ? '50ms JITTER COMPENSATED'
                  : 'IDLE RUNTIME (NORMAL)'}
              </span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleSimFlood}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono transition-colors border cursor-pointer ${
                  simMode === 'flood'
                    ? 'bg-[#38bdf8] text-[#003642] font-semibold border-[#38bdf8]'
                    : 'bg-[#181824] text-neutral-200 border-white/[0.08] hover:border-[#38bdf8]'
                }`}
              >
                Flood 10k pkts/s
              </button>
              <button
                type="button"
                onClick={handleSimJitter}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-mono transition-colors border cursor-pointer ${
                  simMode === 'jitter'
                    ? 'bg-[#ef4444] text-white font-semibold border-[#ef4444]'
                    : 'bg-[#181824] text-neutral-200 border-white/[0.08] hover:border-[#ef4444]'
                }`}
              >
                Inject 50ms Jitter
              </button>
              <button
                type="button"
                onClick={handleSimReset}
                title="Reset simulation"
                className="py-2 px-2.5 bg-[#181824] hover:bg-[#202030] rounded-lg text-xs font-mono text-[#94a3b8] hover:text-white border border-white/[0.08] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">restart_alt</span>
              </button>
            </div>
            <div className="w-full bg-[#141420] h-1.5 rounded-full overflow-hidden mt-1">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  simMode === 'flood'
                    ? 'bg-[#38bdf8] w-[88%]'
                    : simMode === 'jitter'
                    ? 'bg-[#ef4444] w-[95%]'
                    : 'bg-[#10b981] w-[25%]'
                }`}
              ></div>
            </div>
          </div>

          {/* Code Inspector */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-mono text-[#94a3b8]">
              <span>{project.codeTitle}</span>
              <div className="flex items-center gap-2">
                <span className="text-[#38bdf8]">{project.codeLang}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="text-[#818cf8] hover:underline flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[13px]">content_copy</span>
                  <span>COPY</span>
                </button>
              </div>
            </div>
            <pre className="bg-[#08080a] p-4 rounded-xl font-mono text-xs text-[#cbd5e1] overflow-x-auto border border-white/[0.06] leading-relaxed whitespace-pre">
              <code>{project.codeSnippet}</code>
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 border-t border-white/[0.08] mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {safeLiveUrl && (
              <a
                href={safeLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onShowToast(`Navigating to live application...`)}
                className="px-4 py-2 bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 text-[#38bdf8] hover:text-white rounded-xl text-xs font-mono uppercase flex items-center gap-2 border border-[#38bdf8]/30 transition-colors"
              >
                <span className="material-symbols-outlined text-sm">open_in_new</span>
                <span>Visit Live App</span>
              </a>
            )}
            {safeRepoUrl && (
              <>
                <a
                  href={safeRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onShowToast('Opening GitHub repository...')}
                  className="px-4 py-2 bg-[#181824] hover:bg-[#202030] rounded-xl text-xs font-mono uppercase text-white flex items-center gap-2 border border-white/[0.08] transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">code</span>
                  <span>GitHub Repo</span>
                </a>
                <button
                  type="button"
                  onClick={handleToggleStar}
                  className={`px-3 py-2 rounded-xl text-xs font-mono uppercase flex items-center gap-1.5 border transition-all cursor-pointer ${
                    starred
                      ? 'bg-[#f59e0b]/20 border-[#f59e0b] text-[#f59e0b] shadow-[0_0_12px_rgba(245,158,11,0.25)] font-bold'
                      : 'bg-[#181824] hover:bg-[#202030] border-white/10 text-white'
                  }`}
                >
                  <span className="text-[13px] text-[#f59e0b]">★</span>
                  <span>{starred ? 'Starred' : 'Star Repo'}</span>
                  <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-[#f59e0b]">
                    {currentStars}
                  </span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-white text-black font-mono text-xs font-bold uppercase rounded-xl hover:bg-neutral-200 transition-colors cursor-pointer shadow-md"
          >
            Close Spec [ESC]
          </button>
        </div>

        {/* Floating Quick Actions Menu */}
        <div
          id="case-study-quick-actions"
          role="region"
          aria-label="Quick Actions"
          className="sticky bottom-3 mt-4 self-end z-30 inline-flex items-center gap-2 p-1.5 rounded-2xl bg-[#141420]/95 backdrop-blur-md border border-[#38bdf8]/35 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
        >
          <span className="hidden sm:inline px-2 font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
            Quick Actions
          </span>
          <button
            id="case-study-copy-github-btn"
            type="button"
            onClick={() => void handleQuickCopyGitHub()}
            className="px-3 py-1.5 rounded-xl bg-[#1c1c2c] hover:bg-[#26263c] border border-white/[0.08] text-xs font-mono text-white flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[14px] text-[#38bdf8]">
              {quickCopyState === 'github' ? 'check' : 'link'}
            </span>
            <span>{quickCopyState === 'github' ? 'Link Copied' : 'Copy GitHub Link'}</span>
          </button>
          <button
            id="case-study-save-snippet-btn"
            type="button"
            onClick={() => void handleQuickSaveSnippet()}
            className="px-3 py-1.5 rounded-xl bg-[#38bdf8] hover:bg-[#7dd3fc] text-black text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[14px]">
              {quickCopyState === 'snippet' ? 'check' : 'bookmark_add'}
            </span>
            <span>{quickCopyState === 'snippet' ? 'Snippet Saved' : 'Save Project Snippet'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
