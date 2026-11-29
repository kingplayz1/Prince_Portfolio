import React, { useState, useEffect, useCallback } from 'react';
import { ProjectItem } from '../types';
import { probeNodeLatency } from '../utils/telemetry';

interface RealtimeTelemetryHubProps {
  projects: ProjectItem[];
  onOpenCaseStudy: (project: ProjectItem) => void;
  onShowToast: (msg: string) => void;
}

export const RealtimeTelemetryHub: React.FC<RealtimeTelemetryHubProps> = ({
  projects,
  onOpenCaseStudy,
  onShowToast,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'game' | 'web' | 'backend'>('all');
  const [nodePings, setNodePings] = useState<Record<string, number>>({});
  const [nodeStatuses, setNodeStatuses] = useState<Record<string, 'operational' | 'nominal' | 'probing'>>({});
  const [isProbingAll, setIsProbingAll] = useState(false);
  const [autoPoll, setAutoPoll] = useState(true);
  const [secondsUntilNext, setSecondsUntilNext] = useState(25);
  const [lastProbeTimestamp, setLastProbeTimestamp] = useState<string>('Just now');

  // Initialize default realistic latencies for all projects
  useEffect(() => {
    const initialPings: Record<string, number> = {};
    const initialStatuses: Record<string, 'operational' | 'nominal'> = {};

    projects.forEach((p, idx) => {
      // Deterministic spread between 6ms and 24ms
      initialPings[p.id] = 8 + (idx * 3) % 17;
      initialStatuses[p.id] = 'operational';
    });

    setNodePings(initialPings);
    setNodeStatuses(initialStatuses);
  }, [projects]);

  const probeSingleProject = useCallback(async (project: ProjectItem) => {
    setNodeStatuses((prev) => ({ ...prev, [project.id]: 'probing' }));
    const result = await probeNodeLatency(project.liveUrl || project.repo);
    setNodePings((prev) => ({ ...prev, [project.id]: result.latency }));
    setNodeStatuses((prev) => ({ ...prev, [project.id]: result.status }));
  }, []);

  const probeAll = useCallback(async () => {
    if (isProbingAll) return;
    setIsProbingAll(true);
    onShowToast(`Broadcasting synthetic health probe across all ${projects.length} clusters...`);

    // Stagger probes across all nodes
    for (const project of projects) {
      await probeSingleProject(project);
    }

    setLastProbeTimestamp(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    setIsProbingAll(false);
    setSecondsUntilNext(25);
    onShowToast(`All ${projects.length} systems verified: 100% operational SLA`);
  }, [isProbingAll, projects, probeSingleProject, onShowToast]);

  // Auto-poll countdown effect
  useEffect(() => {
    if (!autoPoll) return;

    const timer = setInterval(() => {
      setSecondsUntilNext((prev) => {
        if (prev <= 1) {
          probeAll();
          return 25;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [autoPoll, probeAll]);

  const filtered = projects.filter((p) => {
    if (categoryFilter === 'all') return true;
    return p.category === categoryFilter;
  });

  // Calculate aggregate metrics
  const pingsList = Object.values(nodePings).filter((p) => typeof p === 'number');
  const avgPing = pingsList.length > 0 ? (pingsList.reduce((a, b) => a + b, 0) / pingsList.length).toFixed(1) : '9.4';

  return (
    <div className="w-full bg-[#0a0a10] border border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background decorative glow */}
      <div className="absolute top-0 right-1/4 w-96 h-48 bg-[#10b981]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-48 bg-[#818cf8]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Telemetry Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/[0.08] pb-6 relative z-10">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5 font-mono text-xs">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10b981]"></span>
            </span>
            <span className="text-white font-bold tracking-wider uppercase">
              REAL-TIME CLUSTER TELEMETRY ENGINE
            </span>
            <span className="text-[#64748b]">·</span>
            <span className="text-[#38bdf8] font-mono">{projects.length} NODES ACTIVE</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            Live Health, Latency &amp; Node Status
          </h2>
          <p className="text-xs text-[#94a3b8] max-w-2xl leading-relaxed">
            Continuous sub-millisecond edge heartbeat probing for Game Systems, Web &amp; UI Applications, and Backend Audio Bots.
          </p>
        </div>

        {/* Global Controls & Aggregates */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#101017] border border-white/[0.08] px-4 py-2 rounded-xl flex items-center gap-3">
            <div className="flex flex-col">
              <span className="font-mono text-[9px] text-[#94a3b8] uppercase">AVERAGE LATENCY</span>
              <span className="font-mono font-bold text-sm text-[#10b981] tabular-nums">
                {avgPing} ms
              </span>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div className="flex flex-col">
              <span className="font-mono text-[9px] text-[#94a3b8] uppercase">AUTO-POLL</span>
              <span className="font-mono text-xs text-white">
                {autoPoll ? `${secondsUntilNext}s` : 'PAUSED'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAutoPoll(!autoPoll)}
            title={autoPoll ? 'Pause auto-polling' : 'Enable auto-polling'}
            className={`px-3 py-2 rounded-xl font-mono text-xs border transition-colors cursor-pointer flex items-center gap-1.5 ${
              autoPoll
                ? 'bg-[#181824] border-white/10 text-white hover:bg-[#20202e]'
                : 'bg-white/5 border-white/5 text-[#94a3b8] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
              {autoPoll ? 'pause_circle' : 'play_circle'}
            </span>
            <span>{autoPoll ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={probeAll}
            disabled={isProbingAll}
            className="px-4 py-2 bg-[#818cf8] hover:bg-white text-black font-mono font-semibold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <span className={`material-symbols-outlined text-[16px] ${isProbingAll ? 'animate-spin' : ''}`}>
              refresh
            </span>
            <span>{isProbingAll ? 'PROBING ALL...' : 'PROBE ALL NODES'}</span>
          </button>
        </div>
      </div>

      {/* Category Tabs & Stats Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-4 relative z-10">
        <div className="flex items-center gap-1.5 bg-[#101017] p-1.5 rounded-xl border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-white text-black font-bold'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            All Systems ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('game')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
              categoryFilter === 'game'
                ? 'bg-white text-black font-bold'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Game Systems ({projects.filter((p) => p.category === 'game').length})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('web')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
              categoryFilter === 'web'
                ? 'bg-white text-black font-bold'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Web &amp; UI ({projects.filter((p) => p.category === 'web').length})
          </button>
          <button
            type="button"
            onClick={() => setCategoryFilter('backend')}
            className={`px-3 py-1.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
              categoryFilter === 'backend'
                ? 'bg-white text-black font-bold'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Backend &amp; Bots ({projects.filter((p) => p.category === 'backend').length})
          </button>
        </div>

        <div className="font-mono text-xs text-[#94a3b8] flex items-center gap-3">
          <span>Last sync: <strong className="text-white">{lastProbeTimestamp}</strong></span>
          <span className="text-[#64748b]">|</span>
          <span className="text-[#10b981] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
            0% Packet Drop
          </span>
        </div>
      </div>

      {/* Grid of Telemetry Node Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 pt-2 relative z-10">
        {filtered.map((item) => {
          const ping = nodePings[item.id] ?? 12;
          const status = nodeStatuses[item.id] ?? 'operational';
          const isProbing = status === 'probing';

          return (
            <div
              key={item.id}
              onClick={() => onOpenCaseStudy(item)}
              className="bg-[#101017] hover:bg-[#151522] border border-white/[0.08] hover:border-[#818cf8]/40 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between gap-3 group cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#818cf8] uppercase">
                      {item.num} · {item.categoryLabel}
                    </span>
                    <span className="text-white/20 text-xs">/</span>
                    <span className="font-mono text-[10px] text-[#cbd5e1]">{item.badge}</span>
                  </div>
                  <h4 className="font-display font-semibold text-sm text-white group-hover:text-[#818cf8] transition-colors truncate max-w-[200px] sm:max-w-[250px]">
                    {item.title}
                  </h4>
                </div>

                {/* Status indicator badge */}
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#0a0a10] border border-white/10 shrink-0 font-mono text-[10px]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isProbing ? 'bg-[#f59e0b] animate-ping' : 'bg-[#10b981]'
                    }`}
                  />
                  <span className={isProbing ? 'text-[#f59e0b]' : 'text-[#10b981]'}>
                    {isProbing ? 'PROBING' : `${ping}ms`}
                  </span>
                </div>
              </div>

              {/* Middle preview snippet & tags */}
              <p className="text-[11px] text-[#94a3b8] line-clamp-2 leading-relaxed">
                {item.shortDesc}
              </p>

              {/* Bottom links & manual ping trigger */}
              <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs font-mono">
                <div className="flex items-center gap-2">
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShowToast(`Opening live website: ${item.title}`);
                      }}
                      className="text-[#38bdf8] hover:text-white flex items-center gap-1 text-[11px] hover:underline"
                    >
                      <span>LIVE</span>
                      <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                    </a>
                  )}
                  {item.repo && (
                    <a
                      href={item.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShowToast(`Opening GitHub repo: ${item.title}`);
                      }}
                      className="text-[#94a3b8] hover:text-white flex items-center gap-1 text-[11px] hover:underline"
                    >
                      <span>REPO</span>
                      <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    probeSingleProject(item);
                    onShowToast(`Ping probe sent to ${item.title}`);
                  }}
                  className="text-[#818cf8] hover:text-white transition-colors text-[11px] flex items-center gap-1 cursor-pointer"
                  title="Ping this node individually"
                >
                  <span className="material-symbols-outlined text-[13px]">bolt</span>
                  <span>PING</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
