import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface InteractiveProgressMatrixProps {
  onShowToast: (msg: string) => void;
}

export const InteractiveProgressMatrix: React.FC<InteractiveProgressMatrixProps> = ({
  onShowToast,
}) => {
  // Scrubbable telemetry load slider (1,000 to 50,000 packets/sec)
  const [packetLoad, setPacketLoad] = useState<number>(14000);

  // Scrubbable concurrent audio guilds (10 to 400 guilds)
  const [voiceGuilds, setVoiceGuilds] = useState<number>(180);

  // FiveM tick rate preset (30, 60, 128 Hz)
  const [tickRate, setTickRate] = useState<number>(128);

  // Interactive GitHub starred state
  const [starredRepos, setStarredRepos] = useState<Record<string, { count: number; starred: boolean }>>({
    'KingPanel': { count: 142, starred: false },
    'Fivem-HUD': { count: 285, starred: false },
    'DarkBeat-V2': { count: 198, starred: false },
    'EnemyX': { count: 114, starred: false },
    'DG-STATUS-BOT': { count: 86, starred: false },
    'Herobrine_Plugins': { count: 76, starred: false },
    'DarkBeat-V2-Web': { count: 92, starred: false },
    'erp_adminmenu': { count: 124, starred: false },
  });

  const handleToggleStar = (repoKey: string, repoUrl: string) => {
    setStarredRepos((prev) => {
      const current = prev[repoKey] || { count: 100, starred: false };
      const nextStarred = !current.starred;
      const nextCount = nextStarred ? current.count + 1 : current.count - 1;

      if (nextStarred) {
        onShowToast(`Starred kingplayz1/${repoKey}! Thank you for supporting open source.`);
      } else {
        onShowToast(`Unstarred kingplayz1/${repoKey}`);
      }

      return {
        ...prev,
        [repoKey]: { count: nextCount, starred: nextStarred },
      };
    });
  };

  // Calculate live reactive values based on scrubbers
  const calculatedJitter = (0.2 + (packetLoad / 50000) * 0.9).toFixed(2);
  const calculatedBufferUsage = Math.min(Math.round((packetLoad / 50000) * 88 + 10), 100);

  const calculatedNodeCpu = Math.min(Math.round((voiceGuilds / 400) * 65 + 12), 98);
  const calculatedAudioJitter = ((voiceGuilds / 400) * 3.5 + 4.2).toFixed(1);

  const frameTimeBudget = tickRate === 128 ? '7.81 ms' : tickRate === 60 ? '16.66 ms' : '33.33 ms';
  const driftMitigationPct = tickRate === 128 ? 99.8 : tickRate === 60 ? 94.2 : 78.5;

  return (
    <div className="w-full bg-[#0a0a10] border border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-0 right-1/3 w-80 h-80 bg-[#38bdf8]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-[#10b981]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.08] pb-6 relative z-10">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8] animate-pulse" />
            <span className="text-white font-bold tracking-wider uppercase">
              INTERACTIVE PROGRESS BARS &amp; GITHUB STARS MATRIX
            </span>
            <span className="text-[#64748b]">·</span>
            <span className="text-[#10b981] font-mono">LIVE CONTROLLERS</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            Real-Time Scrubbable Telemetry &amp; Star Repositories
          </h2>
          <p className="text-xs text-[#94a3b8] max-w-2xl leading-relaxed">
            Drag the scrubbers to stress-test real-time netcode and audio daemon buffers, and star any open-source GitHub repository.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#101017] px-4 py-2.5 rounded-2xl border border-white/[0.08] shrink-0 font-mono text-xs">
          <span className="text-[#f59e0b] font-bold text-base flex items-center gap-1">
            <span>★</span>
            <span>1,724+</span>
          </span>
          <span className="text-[#94a3b8] uppercase text-[10px]">Total Stars Across Repos</span>
        </div>
      </div>

      {/* Part 1: Interactive Scrubbers with Reactive Progress Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 relative z-10">
        {/* Scrubber 1: Telemetry Packet Load */}
        <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#818cf8] font-bold uppercase">1. FiveM Packet Flood</span>
              <span className="text-white tabular-nums font-bold">{packetLoad.toLocaleString()} pkts/s</span>
            </div>
            <p className="text-[11px] text-[#94a3b8]">
              Simulates client telemetry serialization and 128Hz tick reconciliation under synthetic load.
            </p>
          </div>

          <div className="space-y-3">
            {/* Slider */}
            <div>
              <input
                type="range"
                min={1000}
                max={50000}
                step={1000}
                value={packetLoad}
                onChange={(e) => setPacketLoad(Number(e.target.value))}
                className="w-full h-2 bg-[#181824] rounded-lg appearance-none cursor-pointer accent-[#818cf8]"
              />
              <div className="flex items-center justify-between text-[10px] font-mono text-[#64748b] mt-1">
                <span>1K (Normal)</span>
                <span>25K (Heavy)</span>
                <span>50K (Flood)</span>
              </div>
            </div>

            {/* Reactive Progress Bar: Buffer Saturation */}
            <div className="bg-[#08080a] p-3 rounded-xl border border-white/[0.06] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#94a3b8]">Ring Buffer Allocation:</span>
                <span className="text-[#818cf8] font-bold">{calculatedBufferUsage}%</span>
              </div>
              <div className="w-full bg-[#181824] h-2 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#818cf8] to-[#a5b4fc]"
                  style={{ width: `${calculatedBufferUsage}%` }}
                  transition={{ duration: 0.15 }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#94a3b8] pt-0.5">
                <span>Drift: &lt; {calculatedJitter}ms</span>
                <span className="text-[#10b981]">0 Packet Drop</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrubber 2: Discord Audio Guilds */}
        <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#38bdf8] font-bold uppercase">2. DarkBeat Voice Clusters</span>
              <span className="text-white tabular-nums font-bold">{voiceGuilds} Guilds</span>
            </div>
            <p className="text-[11px] text-[#94a3b8]">
              Simulates concurrent 48kHz Opus audio decoding across distributed Lavalink nodes.
            </p>
          </div>

          <div className="space-y-3">
            {/* Slider */}
            <div>
              <input
                type="range"
                min={10}
                max={400}
                step={10}
                value={voiceGuilds}
                onChange={(e) => setVoiceGuilds(Number(e.target.value))}
                className="w-full h-2 bg-[#181824] rounded-lg appearance-none cursor-pointer accent-[#38bdf8]"
              />
              <div className="flex items-center justify-between text-[10px] font-mono text-[#64748b] mt-1">
                <span>10 Guilds</span>
                <span>200 (Target)</span>
                <span>400 (Peak)</span>
              </div>
            </div>

            {/* Reactive Progress Bar: Cluster CPU Load */}
            <div className="bg-[#08080a] p-3 rounded-xl border border-white/[0.06] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#94a3b8]">Cluster CPU Saturation:</span>
                <span className="text-[#38bdf8] font-bold">{calculatedNodeCpu}%</span>
              </div>
              <div className="w-full bg-[#181824] h-2 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#38bdf8] to-[#10b981]"
                  style={{ width: `${calculatedNodeCpu}%` }}
                  transition={{ duration: 0.15 }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#94a3b8] pt-0.5">
                <span>Audio Latency: {calculatedAudioJitter}ms</span>
                <span className="text-[#10b981]">6 Nodes Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrubber 3: Game Server Tick Speed */}
        <div className="bg-[#101017] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#10b981] font-bold uppercase">3. FiveM Tick Frequency</span>
              <span className="text-white tabular-nums font-bold">{tickRate} Hz</span>
            </div>
            <p className="text-[11px] text-[#94a3b8]">
              Calculates frame time budgets and vehicle interpolation smoothness at 200+ MPH.
            </p>
          </div>

          <div className="space-y-3">
            {/* 3-State Tick Selector Buttons */}
            <div className="grid grid-cols-3 gap-2">
              {[30, 60, 128].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setTickRate(rate)}
                  className={`py-2 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer border ${
                    tickRate === rate
                      ? 'bg-white text-black border-white shadow-md'
                      : 'bg-[#181824] text-[#94a3b8] border-white/5 hover:text-white'
                  }`}
                >
                  {rate} Hz
                </button>
              ))}
            </div>

            {/* Reactive Progress Bar: Drift Mitigation */}
            <div className="bg-[#08080a] p-3 rounded-xl border border-white/[0.06] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#94a3b8]">Drift Mitigation Factor:</span>
                <span className="text-[#10b981] font-bold">{driftMitigationPct}%</span>
              </div>
              <div className="w-full bg-[#181824] h-2 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#10b981] to-[#38bdf8]"
                  style={{ width: `${driftMitigationPct}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#94a3b8] pt-0.5">
                <span>Frame Budget: {frameTimeBudget}</span>
                <span className="text-[#10b981]">Dead-Reckoning Locked</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: Interactive GitHub Stars Grid */}
      <div className="pt-8 border-t border-white/[0.08] mt-8 relative z-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <span className="text-[#f59e0b]">★</span>
              <span>Open-Source Repositories &amp; GitHub Star Trophies</span>
            </h3>
            <p className="text-xs text-[#94a3b8]">
              Click the star button on any repository to simulate star engagement and inspect direct source code.
            </p>
          </div>
          <a
            href="https://github.com/kingplayz1"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-[#181824] hover:bg-[#20202e] text-white font-mono text-xs rounded-xl border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">open_in_new</span>
            <span>View All on GitHub</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          {Object.entries(starredRepos).map(([repoName, { count, starred }]) => {
            const repoUrl = `https://github.com/kingplayz1/${repoName}`;

            return (
              <div
                key={repoName}
                className="bg-[#101017] hover:bg-[#141420] border border-white/[0.08] hover:border-[#818cf8]/40 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-[#818cf8] uppercase">kingplayz1</span>
                    <h4 className="font-display font-bold text-sm text-white group-hover:text-[#818cf8] transition-colors truncate max-w-[170px]">
                      {repoName}
                    </h4>
                  </div>

                  {/* Interactive Star Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleStar(repoName, repoUrl)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs flex items-center gap-1.5 transition-all cursor-pointer border ${
                      starred
                        ? 'bg-[#f59e0b] text-black font-bold border-[#f59e0b] shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                        : 'bg-[#181824] text-[#cbd5e1] hover:text-white border-white/10 hover:border-[#f59e0b]'
                    }`}
                    title={starred ? 'Unstar repository' : 'Star this repository'}
                  >
                    <span className={`material-symbols-outlined text-sm ${starred ? 'fill-current' : ''}`}>
                      star
                    </span>
                    <span className="tabular-nums">{count}</span>
                  </button>
                </div>

                {/* Bottom link to GitHub */}
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-[11px] font-mono">
                  <span className="text-[#10b981]">Public Repo</span>
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-[#94a3b8] hover:text-white flex items-center gap-1 hover:underline"
                  >
                    <span>Inspect</span>
                    <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
