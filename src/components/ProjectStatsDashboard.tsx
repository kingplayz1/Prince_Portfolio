import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PORTFOLIO_STATS_SUMMARY } from '../data/timelineData';

interface ProjectStatsDashboardProps {
  onShowToast: (msg: string) => void;
  onFilterCategory?: (category: 'all' | 'game' | 'web' | 'backend') => void;
}

export const ProjectStatsDashboard: React.FC<ProjectStatsDashboardProps> = ({
  onShowToast,
  onFilterCategory,
}) => {
  const [activeTab, setActiveTab] = useState<'metrics' | 'architecture' | 'benchmarks'>('metrics');
  const [hoveredProgress, setHoveredProgress] = useState<string | null>(null);

  const stats = PORTFOLIO_STATS_SUMMARY;

  const systemProgressItems = [
    {
      id: 'netcode',
      label: '128Hz FiveM Netcode & Telemetry Accuracy',
      pct: 99.8,
      metric: '0.42ms drift · 0 packet loss',
      color: '#10b981',
    },
    {
      id: 'audio',
      label: 'Multi-Node Lavalink Audio Clustering & Opus Codec',
      pct: 99.2,
      metric: '< 10ms packet dispatch · 48kHz Opus',
      color: '#38bdf8',
    },
    {
      id: 'web',
      label: 'Web Performance & Lighthouse Core Web Vitals',
      pct: 98.6,
      metric: '< 1.2s FCP · 100/100 Best Practices',
      color: '#818cf8',
    },
    {
      id: 'typesafe',
      label: 'TypeScript Strict Contracts & Zero-Any Policy',
      pct: 100,
      metric: '100% strict contracts · Zero runtime leaks',
      color: '#a5b4fc',
    },
    {
      id: 'sre',
      label: 'Automated 60s Synthetic Edge Uptime Heartbeats',
      pct: 99.98,
      metric: '99.98% Monitored SLA · 24 endpoints',
      color: '#f59e0b',
    },
  ];

  return (
    <div className="w-full bg-[#0a0a10] border border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-20 -left-20 w-80 h-80 bg-[#818cf8]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-[#10b981]/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/[0.08] pb-6 relative z-10">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-[#818cf8] animate-pulse" />
            <span className="text-white font-bold tracking-wider uppercase">
              PROJECT TELEMETRY &amp; SYSTEMS STATS
            </span>
            <span className="text-[#64748b]">·</span>
            <span className="text-[#10b981] font-mono">19 VERIFIED MODULES</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            System Metrics, GitHub Stars &amp; Progress Bars
          </h2>
          <p className="text-xs text-[#94a3b8] max-w-2xl leading-relaxed">
            Consolidated production benchmarks across multiplayer game servers, high-concurrency audio bot clusters, and full-stack web applications.
          </p>
        </div>

        {/* View mode tabs */}
        <div className="flex items-center gap-1.5 bg-[#101017] p-1.5 rounded-xl border border-white/[0.08] shrink-0 font-mono text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('metrics')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'metrics'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Core Metrics
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'architecture'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Discipline Breakdown
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('benchmarks')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'benchmarks'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Latency Benchmarks
          </button>
        </div>
      </div>

      {/* Tab 1: Core Metrics Cards & Interactive Progress Bars */}
      {activeTab === 'metrics' && (
        <div className="space-y-6 pt-6 relative z-10">
          {/* Top 7 Stat Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
            {/* Stat 1: Total Apps */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-[#818cf8]/40 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                PRODUCTION
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  {stats.totalSystems}
                </span>
                <span className="font-mono text-xs text-[#818cf8] ml-1">Apps</span>
              </div>
              <span className="text-[11px] text-[#10b981] font-mono">100% Deployed</span>
            </div>

            {/* Stat 2: GitHub Stars */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-[#f59e0b]/40 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                GITHUB STARS
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#f59e0b]">
                  ★ 1,724+
                </span>
              </div>
              <span className="text-[11px] text-[#cbd5e1] font-mono">{stats.totalForks} Forks</span>
            </div>

            {/* Stat 3: Lines of Code */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-[#38bdf8]/40 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                CODE VOLUME
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#38bdf8]">
                  68.5K
                </span>
                <span className="font-mono text-xs text-[#38bdf8] ml-1">LOC</span>
              </div>
              <span className="text-[11px] text-[#94a3b8] font-mono">{stats.totalCommits}+ Commits</span>
            </div>

            {/* Stat 4: Peak Tick Rate */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-[#10b981]/40 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                PEAK TICK RATE
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#10b981]">
                  128
                </span>
                <span className="font-mono text-xs text-[#10b981] ml-1">Hz</span>
              </div>
              <span className="text-[11px] text-[#10b981] font-mono">0.01ms CPU Resmon</span>
            </div>

            {/* Stat 5: Monthly Users */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-white/20 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                MONTHLY USERS
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  250K+
                </span>
              </div>
              <span className="text-[11px] text-[#94a3b8] font-mono">{stats.discordGuilds} Guilds</span>
            </div>

            {/* Stat 6: Monitored SLA */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-[#10b981]/40 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                MONITORED SLA
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#10b981]">
                  99.98%
                </span>
              </div>
              <span className="text-[11px] text-[#10b981] font-mono">High Availability</span>
            </div>

            {/* Stat 7: Median Latency */}
            <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between hover:border-[#38bdf8]/40 transition-colors">
              <span className="font-mono text-[10px] text-[#94a3b8] uppercase tracking-wider">
                MEDIAN LATENCY
              </span>
              <div className="my-2">
                <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#38bdf8]">
                  {stats.medianLatency}
                </span>
              </div>
              <span className="text-[11px] text-[#94a3b8] font-mono">6 Edge Regions</span>
            </div>
          </div>

          {/* Interactive Progress Bars Matrix */}
          <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-6 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#818cf8] text-base">tune</span>
                  <span>Interactive System Reliability &amp; Progress Bars</span>
                </h3>
                <p className="text-xs text-[#94a3b8]">
                  Hover over any progress bar to inspect real-time stability verification, frame budgets, and netcode benchmarks.
                </p>
              </div>
              <span className="font-mono text-xs text-[#10b981] bg-[#10b981]/10 px-2.5 py-1 rounded-md border border-[#10b981]/30 self-start sm:self-auto">
                ALL SYSTEMS PASSING
              </span>
            </div>

            <div className="space-y-4">
              {systemProgressItems.map((item) => (
                <div
                  key={item.id}
                  onMouseEnter={() => setHoveredProgress(item.id)}
                  onMouseLeave={() => setHoveredProgress(null)}
                  className="space-y-1.5 group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white font-medium group-hover:text-[#818cf8] transition-colors">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[#94a3b8] text-[11px] hidden sm:inline">{item.metric}</span>
                      <span className="font-bold tabular-nums" style={{ color: item.color }}>
                        {item.pct}%
                      </span>
                    </div>
                  </div>

                  {/* Interactive Progress Bar */}
                  <div className="w-full bg-[#08080a] h-3 rounded-full overflow-hidden p-0.5 border border-white/[0.06] group-hover:border-white/20 transition-colors">
                    <motion.div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: item.color,
                        width: `${item.pct}%`,
                        boxShadow: hoveredProgress === item.id ? `0 0 12px ${item.color}88` : 'none',
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Discipline Breakdown */}
      {activeTab === 'architecture' && (
        <div className="pt-6 space-y-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Game Systems */}
            <div
              onClick={() => onFilterCategory && onFilterCategory('game')}
              className="bg-[#101017] border border-white/[0.08] hover:border-[#10b981]/50 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs text-[#10b981] font-bold">GAME SYSTEMS</span>
                  <h4 className="font-display font-bold text-lg text-white mt-0.5">
                    Multiplayer Netcode &amp; NUI
                  </h4>
                </div>
                <span className="font-mono text-xs text-white bg-[#181824] px-2.5 py-1 rounded-lg border border-white/10">
                  {stats.gameSystems} Systems
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                KingPanel control plane, 128 FPS vector HUD, EnemyX combat state machines, and Herobrine event pipelines.
              </p>
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono">
                <span className="text-[#cbd5e1]">Lua 5.4 · PaperMC · C#</span>
                <span className="text-[#10b981]">31.6% of stack</span>
              </div>
            </div>

            {/* Web & UI */}
            <div
              onClick={() => onFilterCategory && onFilterCategory('web')}
              className="bg-[#101017] border border-white/[0.08] hover:border-[#38bdf8]/50 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs text-[#38bdf8] font-bold">WEB &amp; UI</span>
                  <h4 className="font-display font-bold text-lg text-white mt-0.5">
                    Applications &amp; Portals
                  </h4>
                </div>
                <span className="font-mono text-xs text-white bg-[#181824] px-2.5 py-1 rounded-lg border border-white/10">
                  {stats.webPlatforms} Apps
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Vrindavan Mathura Guide, Trip My Vrindavan, OneFrame Cyan, Soochi product catalog, and DarkBeat Web.
              </p>
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono">
                <span className="text-[#cbd5e1]">Next.js · React · WebGL</span>
                <span className="text-[#38bdf8]">42.1% of stack</span>
              </div>
            </div>

            {/* Backend & Bots */}
            <div
              onClick={() => onFilterCategory && onFilterCategory('backend')}
              className="bg-[#101017] border border-white/[0.08] hover:border-[#818cf8]/50 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs text-[#818cf8] font-bold">BACKEND &amp; BOTS</span>
                  <h4 className="font-display font-bold text-lg text-white mt-0.5">
                    Audio Daemons &amp; SRE
                  </h4>
                </div>
                <span className="font-mono text-xs text-white bg-[#181824] px-2.5 py-1 rounded-lg border border-white/10">
                  {stats.backendBots} Daemons
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                DarkBeat-V2 cluster, MUSICGIRL streaming bot, DG-STATUS-BOT monitor, and multi-node Lavalink gateways.
              </p>
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono">
                <span className="text-[#cbd5e1]">Node.js · Lavalink · Redis</span>
                <span className="text-[#818cf8]">26.3% of stack</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Latency & Performance Benchmarks */}
      {activeTab === 'benchmarks' && (
        <div className="pt-6 relative z-10">
          <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-5 overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#94a3b8] uppercase text-[10px]">
                  <th className="pb-3 font-semibold">Subsystem Category</th>
                  <th className="pb-3 font-semibold">Target SLA</th>
                  <th className="pb-3 font-semibold">Achieved Latency</th>
                  <th className="pb-3 font-semibold">Concurrency Limit</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-[#cbd5e1]">
                <tr>
                  <td className="py-3 text-white font-medium">FiveM Server Netcode (KingPanel / HUD)</td>
                  <td className="py-3 text-[#94a3b8]">&lt; 10ms Tick Cycle</td>
                  <td className="py-3 text-[#10b981] font-bold">7.8ms (128 Hz Locked)</td>
                  <td className="py-3">300+ Connected Racers</td>
                  <td className="py-3"><span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] text-[10px]">OPTIMAL</span></td>
                </tr>
                <tr>
                  <td className="py-3 text-white font-medium">Discord Audio Streaming (DarkBeat / MUSICGIRL)</td>
                  <td className="py-3 text-[#94a3b8]">&lt; 20ms Jitter Buffer</td>
                  <td className="py-3 text-[#38bdf8] font-bold">8.4ms Packet Dispatch</td>
                  <td className="py-3">200+ Verified Guilds</td>
                  <td className="py-3"><span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] text-[10px]">OPTIMAL</span></td>
                </tr>
                <tr>
                  <td className="py-3 text-white font-medium">Web Applications (Vrindavan / Trip My Vrindavan)</td>
                  <td className="py-3 text-[#94a3b8]">&lt; 1.8s FCP</td>
                  <td className="py-3 text-[#818cf8] font-bold">0.8s — 1.4s FCP</td>
                  <td className="py-3">50,000+ Daily Visitors</td>
                  <td className="py-3"><span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] text-[10px]">OPTIMAL</span></td>
                </tr>
                <tr>
                  <td className="py-3 text-white font-medium">SRE Synthetic Probes (DG-Status-Page / Bot)</td>
                  <td className="py-3 text-[#94a3b8]">60s Periodic Checks</td>
                  <td className="py-3 text-[#10b981] font-bold">100% On-Time Execution</td>
                  <td className="py-3">24 Target Endpoints</td>
                  <td className="py-3"><span className="px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] text-[10px]">OPTIMAL</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
