import React, { useState, useEffect } from 'react';
import { RigTool } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { DiscordCommunityActivity } from '../components/DiscordCommunityActivity';

interface AboutPageProps {
  onOpenContact: () => void;
  onShowToast: (msg: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onOpenContact,
  onShowToast,
}) => {
  const { content } = useSiteContent();
  const { aboutPage, milestones, rigTools } = content;

  // SEO for About Page
  useSEO(pageSEO.about);

  // Dual discipline state
  const [activeDiscipline, setActiveDiscipline] = useState<'dev' | 'edit'>('dev');

  // AST packet burst feedback state
  const [astStatus, setAstStatus] = useState(
    'State Store: In-Memory RingBuffer [Alloc: 142KB • Packet Drop: 0.00%]'
  );

  // Selected Milestone state
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    milestones[0]?.id || 'era-2023'
  );
  const selectedMilestone =
    milestones.find((m) => m.id === selectedMilestoneId) ||
    milestones[0] || {
      id: 'era-2023',
      era: '2023 — 2024',
      title: 'Network Foundation & Low-Level Lua',
      badge: '128-TICK PIONEER',
      shortDesc: 'Authored first proprietary FiveM netcode loops and low-overhead NUI interfaces.',
      status: 'PRODUCTION DEPLOYED',
      breakthrough: 'Eliminated vehicle ghosting using client-side dead-reckoning extrapolation.',
      techTags: ['Lua 5.4', 'C#', 'Vue 3 NUI', 'PostgreSQL', 'Redis State'],
      lesson: 'Engine ticks are precious; never run heavy allocations inside frame loops.'
    };

  // Inspected Rig Tool state
  const [inspectedToolName, setInspectedToolName] = useState<string>(rigTools[0]?.name || '');
  const inspectedTool: RigTool =
    rigTools.find((t) => t.name === inspectedToolName) ||
    rigTools[0] || {
      name: 'Workstation Node',
      tier: 'PRIMARY',
      desc: 'Calibrated production environment.',
      spec: 'Nominal',
      status: 'ONLINE',
      icon: 'memory',
      category: 'dev',
    };

  // Terminal stats & console state
  const [totalUptimeSeconds, setTotalUptimeSeconds] = useState(
    1248 * 3600 + 42 * 60 + 14
  );
  const [pingJitter, setPingJitter] = useState(14);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLines, setTerminalLines] = useState<string[]>([
    '// Interactive Dossier Diagnostics Shell v2.4',
    '<span class="text-[#5ee151]">guest@princebhakta:~$</span> sys-query --mode=deep-inspection',
    '[OK] Systems nominal. Low-latency state replication active. Motion physics calibrated. Type \'help\' for runnable diagnostics.'
  ]);

  // Live uptime counter
  useEffect(() => {
    const timer = setInterval(() => {
      setTotalUptimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Ping jitter
  useEffect(() => {
    const pingTimer = setInterval(() => {
      setPingJitter(Math.floor(Math.random() * 5) + 12);
    }, 2400);
    return () => clearInterval(pingTimer);
  }, []);

  const formatUptime = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hrs.toLocaleString()}h ${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  };

  const handleSimulateBurst = () => {
    setAstStatus('Burst dispatched: 64 packets serialized in 0.18ms • 0 drops');
    onShowToast('Emitted 64 state packets across virtual WebSocket mesh');
    setTimeout(() => {
      setAstStatus('State Store: In-Memory RingBuffer [Alloc: 142KB • Packet Drop: 0.00%]');
    }, 3500);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = terminalInput.trim();
    if (!raw) return;

    const cmd = raw.toLowerCase();
    const newLines = [
      ...terminalLines,
      `<span class="text-[#5ee151]">guest@princebhakta:~$</span> <span class="text-white">${raw}</span>`
    ];

    if (cmd === 'clear') {
      setTerminalLines(['// Terminal buffer cleared. Type \'help\' for commands.']);
      setTerminalInput('');
      return;
    }

    if (cmd === 'help') {
      newLines.push(`<span class="text-[#918fa1]">Available commands:</span>
  <span class="text-[#a2e7ff]">sys-query</span> - Run full architecture inspection
  <span class="text-[#a2e7ff]">ping</span>      - Measure live latency to edge nodes
  <span class="text-[#a2e7ff]">stack</span>     - List core languages and engines
  <span class="text-[#a2e7ff]">mode</span>      - Toggle Developer / Creative mindset
  <span class="text-[#a2e7ff]">contact</span>   - Trigger direct connection modal
  <span class="text-[#a2e7ff]">clear</span>     - Clear terminal buffer`);
    } else if (cmd === 'sys-query') {
      newLines.push(
        `<span class="text-[#c4c0ff]">[SYS_REPORT]</span> Status: NORMAL | Memory: 142KB alloc | Sockets: Active | Concurrency: 200+ | Audio Ducking: Enabled`
      );
    } else if (cmd === 'ping') {
      const p = Math.floor(Math.random() * 4) + 12;
      newLines.push(
        `<span class="text-[#5ee151]">[PONG]</span> 64 bytes from 1.1.1.1 (Cloudflare Edge): icmp_seq=1 time=${p}.4ms (Jitter: 0.2ms)`
      );
    } else if (cmd === 'stack') {
      newLines.push(
        `<span class="text-[#a2e7ff]">LANGUAGES:</span> LuaJIT, TypeScript, JavaScript, SQL, GLSL<br/><span class="text-[#a2e7ff]">ENGINES/MEDIA:</span> Node.js, Redis, FiveM, Premiere Pro, After Effects, DaVinci Resolve Studio`
      );
    } else if (cmd === 'mode') {
      setActiveDiscipline((prev) => (prev === 'dev' ? 'edit' : 'dev'));
      newLines.push(
        `<span class="text-[#5ee151]">[OK]</span> Toggled active mindset view to: <span class="text-[#c4c0ff] font-bold">${
          activeDiscipline === 'dev' ? 'CREATIVE' : 'DEVELOPER'
        }</span>`
      );
    } else if (cmd === 'contact') {
      onOpenContact();
      newLines.push(`<span class="text-[#5ee151]">[OK]</span> Direct transmission modal opened.`);
    } else {
      newLines.push(`<span class="text-red-400">Command not recognized: '${raw}'. Type 'help' for options.</span>`);
    }

    setTerminalLines(newLines);
    setTerminalInput('');
  };

  const copySnippet = (text: string, msg: string) => {
    navigator.clipboard.writeText(text).then(() => {
      onShowToast(msg);
    });
  };

  return (
    <div className="w-full bg-[#08080a] min-h-screen text-neutral-200 pb-24 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-violet-600/10 blur-[130px] pointer-events-none rounded-full"></div>
      <div className="absolute top-48 right-12 w-[380px] h-[240px] bg-sky-500/5 blur-[110px] pointer-events-none rounded-full"></div>

      <div className="max-w-[1440px] mx-auto px-6 py-8 flex flex-col gap-14 relative z-10">
        {/* 1. HERO IDENTITY STATEMENT */}
        <section className="pt-4 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 flex-wrap font-mono text-xs">
              <span className="text-[#a5a0ff] font-medium tracking-widest uppercase">
                {aboutPage.eyebrow}
              </span>
              <span className="text-neutral-500">·</span>
              <span className="text-neutral-400">
                {aboutPage.coords}
              </span>
              <span className="text-neutral-500">·</span>
              <span className="text-[#5ee151] inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5ee151]"></span>
                {aboutPage.statusText}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl uppercase tracking-tight text-white leading-[0.94] max-w-5xl">
              {aboutPage.titlePrefix}{' '}
              <span className="text-[#c4c0ff]">
                {activeDiscipline === 'dev' ? aboutPage.devRoleWord : aboutPage.editRoleWord}
              </span>
            </h1>

            <p className="text-neutral-400 text-base md:text-lg max-w-3xl leading-relaxed">
              {aboutPage.bio}
            </p>
          </div>

          {/* Hero Visual Composition with Portrait Frame & Telemetry */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Portrait Frame */}
            <div className="lg:col-span-8 relative rounded-2xl overflow-hidden bg-[#101017] shadow-2xl group min-h-[380px] lg:min-h-[460px] flex flex-col justify-end border border-white/[0.08]">
              <img
                src={aboutPage.portraitImageUrl}
                alt={`${content.global.brandName} portrait workspace visualization`}
                className="absolute inset-0 w-full h-full object-cover object-center filter grayscale contrast-125 brightness-90 group-hover:scale-[1.02] group-hover:filter group-hover:grayscale-[30%] transition-all duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/50 to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/80 via-transparent to-[#08080a]/40"></div>

              {/* Technical HUD Overlays */}
              <div className="relative z-10 p-6 flex flex-col justify-between h-full pointer-events-none">
                <div className="flex items-center justify-between w-full">
                  <span className="font-mono text-xs text-[#a2e7ff] bg-[#08080a]/80 backdrop-blur-md px-3 py-1 rounded-lg border border-white/[0.08]">
                    {aboutPage.portraitBadge}
                  </span>
                  <span className="font-mono text-xs text-neutral-400 tracking-wider">
                    {aboutPage.portraitId}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-16">
                  <div>
                    <p className="font-mono text-xs text-[#a2e7ff] uppercase tracking-widest mb-1">
                      {aboutPage.manifestoLabel}
                    </p>
                    <p className="font-display font-semibold text-lg text-white max-w-lg leading-snug">
                      {aboutPage.manifestoQuote}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-300 font-mono text-xs bg-[#08080a]/85 backdrop-blur-md px-3 py-1.5 rounded-lg self-start sm:self-auto border border-white/[0.08]">
                    <span className="material-symbols-outlined text-[#a2e7ff] text-[16px]">terminal</span>
                    <span>
                      {activeDiscipline === 'dev'
                        ? 'ARCH · RUNTIME_LUA_TS_NET'
                        : 'ARCH · TIMELINE_NON_LINEAR_VFX'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Metric Telemetry Cards */}
            <div className="lg:col-span-4 flex flex-col gap-4 justify-between">
              {/* Card 1: Equilibrium Telemetry */}
              <div className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08]">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#c4c0ff] text-base">tune</span>
                    Equilibrium Balance
                  </span>
                  <span className="font-mono text-xs text-[#c4c0ff]">
                    {activeDiscipline === 'dev' ? '75% Dev · 25% Creative' : '25% Dev · 75% Creative'}
                  </span>
                </div>

                <div className="space-y-4 my-auto">
                  <div>
                    <div className="flex justify-between font-mono text-xs mb-1.5">
                      <span className="text-neutral-300">Systems &amp; Lua Networking</span>
                      <span className="text-[#a2e7ff] font-bold">
                        {activeDiscipline === 'dev' ? '75%' : '25%'}
                      </span>
                    </div>
                    <div className="w-full bg-[#181824] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#a2e7ff] h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: activeDiscipline === 'dev' ? '75%' : '25%' }}
                      ></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-xs mb-1.5">
                      <span className="text-neutral-300">Editorial Motion &amp; Audio Pacing</span>
                      <span className="text-[#c4c0ff] font-bold">
                        {activeDiscipline === 'dev' ? '25%' : '75%'}
                      </span>
                    </div>
                    <div className="w-full bg-[#181824] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#c4c0ff] h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: activeDiscipline === 'dev' ? '25%' : '75%' }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 text-xs text-neutral-400 font-mono border-t border-white/[0.06] mt-4">
                  <span>Dynamic balance synced to view</span>
                  <button
                    onClick={() =>
                      setActiveDiscipline((prev) => (prev === 'dev' ? 'edit' : 'dev'))
                    }
                    className="text-[#a2e7ff] hover:underline cursor-pointer uppercase text-[11px]"
                  >
                    Cycle Focus
                  </button>
                </div>
              </div>

              {/* Card 2: Micro-Stat Strip */}
              <div className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-neutral-400 uppercase tracking-wider">
                    Cumulative Telemetry
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#5ee151] animate-pulse"></span>
                </div>
                <div className="grid grid-cols-2 gap-3 my-4">
                  <div className="p-3.5 rounded-xl bg-[#141420] border border-white/[0.06]">
                    <span className="font-mono text-[10px] text-neutral-400 block uppercase">TOTAL COMMITS</span>
                    <span className="font-mono text-2xl font-bold text-white tracking-tight">
                      {aboutPage.totalCommits}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#141420] border border-white/[0.06]">
                    <span className="font-mono text-[10px] text-neutral-400 block uppercase">FRAMES RENDERED</span>
                    <span className="font-mono text-2xl font-bold text-[#c4c0ff] tracking-tight">
                      {aboutPage.framesRendered}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-mono text-xs text-neutral-400">
                  <span>LATENCY TARGET</span>
                  <span className="text-[#a2e7ff]">{aboutPage.latencyTarget}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. THE DUAL DISCIPLINE */}
        <section className="flex flex-col gap-6" id="discipline-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#a2e7ff] mb-1">
                {aboutPage.disciplinesEyebrow}
              </div>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
                {aboutPage.disciplinesHeading}
              </h2>
            </div>

            {/* Segmented Switcher */}
            <div className="flex items-center p-1 bg-[#101017] rounded-lg border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setActiveDiscipline('dev')}
                className={`px-4 py-2 rounded-md font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeDiscipline === 'dev'
                    ? 'bg-[#c4c0ff] text-black font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">terminal</span>
                <span>Developer Mindset</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveDiscipline('edit')}
                className={`px-4 py-2 rounded-md font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeDiscipline === 'edit'
                    ? 'bg-[#c4c0ff] text-black font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">movie_filter</span>
                <span>Editor &amp; Creator Eye</span>
              </button>
            </div>
          </div>

          {/* Tab Content 1: Developer Mindset */}
          {activeDiscipline === 'dev' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {aboutPage.devCards.map((card) => (
                  <div
                    key={card.id}
                    className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08] hover:border-[#a2e7ff]/40 transition-all hover:-translate-y-1"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-[#a2e7ff]/10 flex items-center justify-center text-[#a2e7ff] mb-4 border border-[#a2e7ff]/20">
                        <span className="material-symbols-outlined">{card.icon}</span>
                      </div>
                      <h3 className="font-display font-bold text-xl text-white mb-2">
                        {card.title}
                      </h3>
                      <p className="text-sm text-neutral-400 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                    <div className="mt-6 pt-3 flex flex-wrap gap-2">
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 bg-[#181824] font-mono text-xs text-[#a2e7ff] rounded-md border border-white/[0.06]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* AST Simulator Box */}
              <div className="bg-[#101017] rounded-2xl p-6 border border-white/[0.08]">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-3">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#a2e7ff] text-lg">terminal</span>
                    <span className="font-mono text-xs text-white">
                      Runtime Simulation · deltaSyncEngine.lua
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#5ee151]/10 text-[#5ee151] font-mono text-[10px] border border-[#5ee151]/30">
                      0.42ms Tick
                    </span>
                  </div>
                  <button
                    onClick={handleSimulateBurst}
                    className="px-3.5 py-1.5 rounded-lg bg-[#181824] text-[#a2e7ff] text-xs font-mono hover:bg-[#202030] transition-colors flex items-center gap-1.5 border border-white/[0.08] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">refresh</span>
                    <span>Simulate Packet Burst</span>
                  </button>
                </div>

                <pre className="font-mono text-xs text-neutral-300 overflow-x-auto p-4 bg-[#08080a] rounded-xl border border-white/[0.06] leading-relaxed whitespace-pre">
                  <code className="text-[#a2e7ff]">-- Synchronize high-velocity FiveM player transforms with zero memory alloc</code>
                  <br />
                  <span className="text-neutral-500">function</span>{' '}
                  <span className="text-[#c4c0ff]">SyncManager:BroadcastDelta</span>(entityId, currentTransform, tickRate)
                  <br />
                  &nbsp;&nbsp;<span className="text-neutral-500">local</span> delta ={' '}
                  <span className="text-[#5ee151]">CompressDelta</span>(self.lastFrames[entityId], currentTransform)
                  <br />
                  &nbsp;&nbsp;<span className="text-neutral-500">if</span> delta.hasShift <span className="text-neutral-500">then</span>
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;SocketNode:emitFast(<span className="text-[#b4ebff]">"STATE_SYNC"</span>, {'{'} id = entityId, d = delta.bytes {'}'})
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;self.metrics.packetsDispatched = self.metrics.packetsDispatched + <span className="text-[#5ee151]">1</span>
                  <br />
                  &nbsp;&nbsp;<span className="text-neutral-500">end</span>
                  <br />
                  <span className="text-neutral-500">end</span>
                </pre>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-neutral-400 font-mono text-xs">
                  <span>{astStatus}</span>
                  <span className="text-[#a2e7ff]">Compiler Target: LuaJIT 2.1-rolling x86_64</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content 2: Editor & Creator Eye */}
          {activeDiscipline === 'edit' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {aboutPage.editCards.map((card) => (
                  <div
                    key={card.id}
                    className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08] hover:border-[#c4c0ff]/40 transition-all hover:-translate-y-1"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-[#c4c0ff]/10 flex items-center justify-center text-[#c4c0ff] mb-4 border border-[#c4c0ff]/20">
                        <span className="material-symbols-outlined">{card.icon}</span>
                      </div>
                      <h3 className="font-display font-bold text-xl text-white mb-2">
                        {card.title}
                      </h3>
                      <p className="text-sm text-neutral-400 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                    <div className="mt-6 pt-3 flex flex-wrap gap-2">
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 bg-[#181824] font-mono text-xs text-[#c4c0ff] rounded-md border border-white/[0.06]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Cadence Experience Box */}
              <div className="bg-[#101017] rounded-2xl p-6 border border-white/[0.08]">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-4 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#c4c0ff] text-lg">equalizer</span>
                    <span className="text-white">
                      Cadence Experience · Timeline Waveform &amp; Bezier Curve
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#c4c0ff]/10 text-[#c4c0ff] text-[10px] border border-[#c4c0ff]/30">
                      23.976 Cinema fps
                    </span>
                  </div>
                  <span className="text-[#c4c0ff]">Cubic-Bezier(0.16, 1, 0.3, 1)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#08080a] rounded-xl border border-white/[0.06] flex flex-col gap-2">
                    <div className="flex items-center justify-between text-neutral-400 font-mono text-xs">
                      <span>PHYSICS BEZIER VELOCITY</span>
                      <span className="text-[#5ee151]">IMPULSE PEAK: 92%</span>
                    </div>
                    <div className="h-16 w-full flex items-end gap-1 pt-2">
                      <div className="flex-1 bg-[#c4c0ff]/20 h-[10%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/30 h-[25%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/50 h-[55%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/80 h-[85%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff] h-[100%] rounded-t shadow-[0_0_8px_rgba(196,192,255,0.6)]"></div>
                      <div className="flex-1 bg-[#c4c0ff]/90 h-[75%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/70 h-[45%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/50 h-[30%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/30 h-[20%] rounded-t"></div>
                      <div className="flex-1 bg-[#c4c0ff]/10 h-[8%] rounded-t"></div>
                    </div>
                  </div>

                  <div className="p-4 bg-[#08080a] rounded-xl border border-white/[0.06] flex flex-col gap-2">
                    <div className="flex items-center justify-between text-neutral-400 font-mono text-xs">
                      <span>AUDIO FREQUENCY TRANSIENTS</span>
                      <span className="text-[#a2e7ff]">SUB-BASS: 42Hz</span>
                    </div>
                    <div className="flex items-center gap-1 h-16 px-1">
                      <div className="flex-1 bg-[#a2e7ff]/80 h-[90%] rounded-sm animate-pulse"></div>
                      <div className="flex-1 bg-[#a2e7ff]/60 h-[70%] rounded-sm"></div>
                      <div className="flex-1 bg-[#a2e7ff]/50 h-[50%] rounded-sm"></div>
                      <div className="flex-1 bg-[#a2e7ff]/40 h-[30%] rounded-sm"></div>
                      <div className="flex-1 bg-[#a2e7ff]/90 h-[95%] rounded-sm animate-pulse"></div>
                      <div className="flex-1 bg-[#a2e7ff]/70 h-[75%] rounded-sm"></div>
                      <div className="flex-1 bg-[#a2e7ff]/40 h-[40%] rounded-sm"></div>
                      <div className="flex-1 bg-[#a2e7ff]/20 h-[15%] rounded-sm"></div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex justify-between items-center text-neutral-400 font-mono text-xs">
                  <span>Pacing Philosophy: Every cut carries momentum; no dead frames allowed.</span>
                  <span className="text-[#c4c0ff]">Mastering Suite: Premiere + Resolve + AE</span>
                </div>
              </div>
            </div>
          )}
          {/* End of tab content */}
        </section>

        {/* 3. THE JOURNEY (CHRONICLE · CONTINUOUS EVOLUTION) */}
        <section className="flex flex-col gap-6" id="journey-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <span className="font-mono text-xs text-[#a2e7ff] uppercase tracking-widest block mb-1">
                {aboutPage.journeyEyebrow}
              </span>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
                {aboutPage.journeyHeading}
              </h2>
            </div>
            <span className="text-neutral-400 font-mono text-xs hidden sm:block">
              Select any era to inspect architectural logs
            </span>
          </div>

          {/* Milestone Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {milestones.map((milestone) => {
              const isSelected = selectedMilestoneId === milestone.id;
              return (
                <div
                  key={milestone.id}
                  onClick={() => {
                    setSelectedMilestoneId(milestone.id);
                    onShowToast(`Inspecting Dossier: ${milestone.title}`);
                  }}
                  className={`p-6 rounded-2xl flex flex-col justify-between cursor-pointer transition-all duration-300 relative group border ${
                    isSelected
                      ? 'bg-[#181824] border-[#c4c0ff] shadow-xl'
                      : 'bg-[#101017] border-white/[0.08] hover:border-[#c4c0ff]/40 hover:-translate-y-1'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4 font-mono text-xs">
                      <span className="text-[#a2e7ff] font-semibold tracking-wider">
                        {milestone.badge}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-400">
                        {milestone.era}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-lg text-white mb-2 group-hover:text-[#c4c0ff] transition-colors">
                      {milestone.title}
                    </h3>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {milestone.shortDesc}
                    </p>
                  </div>
                  <div className="mt-6 pt-3 flex items-center justify-between border-t border-white/[0.06] font-mono text-xs">
                    <span className="text-[#5ee151] uppercase">Inspect Log</span>
                    <span className="material-symbols-outlined text-sm text-neutral-400 group-hover:text-[#c4c0ff] transition-colors">
                      arrow_forward
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Expanded Milestone Dossier Box */}
          {selectedMilestone && (
            <div className="bg-[#101017] rounded-2xl p-6 md:p-8 border border-white/[0.08] transition-all">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08] font-mono text-xs">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded bg-[#181824] text-[#a2e7ff] border border-white/[0.08]">
                    ERA LOG · {selectedMilestone.era}
                  </span>
                  <h4 className="font-display font-bold text-lg md:text-xl text-white">
                    {selectedMilestone.title}
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-neutral-400">
                  <span>STATUS:</span>
                  <span className="text-[#5ee151] font-semibold">{selectedMilestone.status}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
                  <span className="font-mono text-xs text-neutral-400 block mb-1">KEY BREAKTHROUGH</span>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {selectedMilestone.breakthrough}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
                  <span className="font-mono text-xs text-neutral-400 block mb-1">
                    TECHNOLOGY UNLOCKED
                  </span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(selectedMilestone.techTags || []).map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-0.5 bg-[#141420] text-[#c4c0ff] text-xs font-mono rounded border border-white/[0.08]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
                  <span className="font-mono text-xs text-neutral-400 block mb-1">
                    ARCHITECTURAL LESSON
                  </span>
                  <p className="text-xs text-neutral-400 leading-relaxed italic">
                    "{selectedMilestone.lesson}"
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 4. PHILOSOPHY MANIFESTO */}
        <section className="w-full">
          <div className="bg-[#101017] rounded-2xl p-8 lg:p-14 relative overflow-hidden border border-white/[0.08]">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 via-transparent to-sky-500/5 pointer-events-none"></div>
            <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center">
              <span className="font-mono text-xs text-[#c4c0ff] uppercase tracking-widest mb-3">
                {aboutPage.philosophyEyebrow}
              </span>
              <blockquote className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
                {aboutPage.philosophyQuote}
              </blockquote>
              <p className="text-base text-neutral-400 mt-6 max-w-2xl leading-relaxed">
                {aboutPage.philosophyDescription}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 font-mono text-xs text-neutral-400">
                {aboutPage.philosophyPillars.map((pillar) => (
                  <span key={pillar} className="flex items-center gap-1.5">
                    <span className="text-[#5ee151]">✓</span> {pillar}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. THE RIG & WORKSPACE */}
        <section className="flex flex-col gap-6" id="rig-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <span className="font-mono text-xs text-[#a2e7ff] uppercase tracking-widest block mb-1">
                {aboutPage.rigEyebrow}
              </span>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
                {aboutPage.rigHeading}
              </h2>
            </div>
            <p className="text-xs text-neutral-400 max-w-md">
              {aboutPage.rigDescription}
            </p>
          </div>

          {/* Live Tool Telemetry Inspector HUD */}
          <div className="bg-[#101017] rounded-2xl p-5 border border-white/[0.12] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#181824] border border-white/[0.08] flex items-center justify-center text-[#c4c0ff] shrink-0">
                <span className="material-symbols-outlined text-2xl">{inspectedTool.icon}</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-lg text-white">
                    {inspectedTool.name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#08080a] font-mono text-[11px] text-[#a2e7ff] border border-white/[0.08]">
                    {inspectedTool.tier}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">{inspectedTool.desc}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 self-end md:self-auto font-mono text-right shrink-0">
              <div>
                <span className="text-neutral-500 text-[10px] block uppercase">CALIBRATION SPEC</span>
                <span className="text-[#5ee151] text-xs font-semibold">{inspectedTool.spec}</span>
              </div>
              <div className="h-8 w-px bg-white/[0.08]"></div>
              <div>
                <span className="text-neutral-500 text-[10px] block uppercase">STATUS</span>
                <span className="text-[#c4c0ff] text-xs font-semibold">{inspectedTool.status}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Development Column */}
            <div className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display font-semibold text-lg text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#c4c0ff] text-xl">code</span>
                    Development Suite
                  </span>
                  <span className="font-mono text-xs text-neutral-400">TIER-01</span>
                </div>
                <ul className="space-y-2 font-mono text-xs text-neutral-300">
                  {rigTools.filter((t) => t.category === 'dev').map((tool) => (
                    <li
                      key={tool.name}
                      onClick={() => {
                        setInspectedToolName(tool.name);
                        onShowToast(`Loaded Specs: ${tool.name}`);
                      }}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#181824] hover:bg-[#202030] cursor-pointer transition-colors border border-white/[0.06] hover:border-[#c4c0ff]/40"
                    >
                      <span className="font-medium text-white">{tool.name}</span>
                      <span className="text-[10px] text-neutral-400 uppercase">SPEC</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-3 flex justify-between items-center text-neutral-400 font-mono text-xs border-t border-white/[0.06]">
                <span>UPTIME AVERAGE</span>
                <span className="text-[#5ee151]">99.98%</span>
              </div>
            </div>

            {/* Creative Column */}
            <div className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display font-semibold text-lg text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#a2e7ff] text-xl">movie_edit</span>
                    Creative &amp; Motion
                  </span>
                  <span className="font-mono text-xs text-neutral-400">TIER-02</span>
                </div>
                <ul className="space-y-2 font-mono text-xs text-neutral-300">
                  {rigTools.filter((t) => t.category === 'creative').map((tool) => (
                    <li
                      key={tool.name}
                      onClick={() => {
                        setInspectedToolName(tool.name);
                        onShowToast(`Loaded Specs: ${tool.name}`);
                      }}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#181824] hover:bg-[#202030] cursor-pointer transition-colors border border-white/[0.06] hover:border-[#a2e7ff]/40"
                    >
                      <span className="font-medium text-white">{tool.name}</span>
                      <span className="text-[10px] text-neutral-400 uppercase">SPEC</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-3 flex justify-between items-center text-neutral-400 font-mono text-xs border-t border-white/[0.06]">
                <span>COLOR ACCURACY</span>
                <span className="text-[#a2e7ff]">DCI-P3 99%</span>
              </div>
            </div>

            {/* Hardware Column */}
            <div className="bg-[#101017] p-6 rounded-2xl flex flex-col justify-between border border-white/[0.08]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display font-semibold text-lg text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#c4c0ff] text-xl">developer_board</span>
                    Battle Station
                  </span>
                  <span className="font-mono text-xs text-neutral-400">HARDWARE</span>
                </div>
                <ul className="space-y-2 font-mono text-xs text-neutral-300">
                  {rigTools.filter((t) => t.category === 'hardware').map((tool) => (
                    <li
                      key={tool.name}
                      onClick={() => {
                        setInspectedToolName(tool.name);
                        onShowToast(`Loaded Specs: ${tool.name}`);
                      }}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#181824] hover:bg-[#202030] cursor-pointer transition-colors border border-white/[0.06] hover:border-[#c4c0ff]/40"
                    >
                      <span className="font-medium text-white">{tool.name}</span>
                      <span className="text-[10px] text-neutral-400 uppercase">SPEC</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-3 flex justify-between items-center text-neutral-400 font-mono text-xs border-t border-white/[0.06]">
                <span>PERFORMANCE INDEX</span>
                <span className="text-[#5ee151]">MAX LOAD READY</span>
              </div>
            </div>
          </div>
        </section>

        {/* 5.5 LIVE DISCORD COMMUNITY & VOICE ACTIVITY */}
        <DiscordCommunityActivity onShowToast={onShowToast} />

        {/* 6. INTERACTIVE TERMINAL & SYSTEM STATS LIVE */}
        <section className="w-full" id="terminal-section">
          <div className="bg-[#101017] rounded-2xl p-6 md:p-8 border border-white/[0.08]">
            {/* Header bar */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08] font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
                <span className="text-neutral-400 ml-2">{aboutPage.terminalPromptHost}</span>
              </div>
              <div className="flex items-center gap-3 text-neutral-400">
                <button
                  type="button"
                  onClick={() => setTerminalInput('help')}
                  className="px-2.5 py-1 rounded bg-[#181824] hover:bg-[#202030] text-[#a2e7ff] text-[11px] cursor-pointer border border-white/[0.06]"
                >
                  RUN: help
                </button>
                <span className="inline-flex items-center gap-1.5 text-[#5ee151]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5ee151] animate-pulse"></span>
                  LIVE TELEMETRY
                </span>
              </div>
            </div>

            {/* Telemetry Dashboard Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2">
              <div className="p-4 rounded-xl bg-[#08080a] flex flex-col justify-between border border-white/[0.06]">
                <span className="font-mono text-xs text-neutral-400 uppercase">RUNTIME UPTIME</span>
                <span className="font-mono text-xl font-bold text-white mt-1">
                  {formatUptime(totalUptimeSeconds)}
                </span>
                <span className="font-mono text-[10px] text-[#5ee151] mt-1">
                  99.98% SLA Guaranteed
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#08080a] flex flex-col justify-between border border-white/[0.06]">
                <span className="font-mono text-xs text-neutral-400 uppercase">LINES SYNCED</span>
                <span className="font-mono text-xl font-bold text-[#a2e7ff] mt-1">
                  {aboutPage.terminalLinesSynced}
                </span>
                <span className="font-mono text-[10px] text-neutral-400 mt-1">
                  TypeScript · Lua · GLSL
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#08080a] flex flex-col justify-between border border-white/[0.06]">
                <span className="font-mono text-xs text-neutral-400 uppercase">ACTIVE ENTERPRISES</span>
                <span className="font-mono text-xl font-bold text-[#c4c0ff] mt-1">
                  {aboutPage.terminalEnterprises}
                </span>
                <span className="font-mono text-[10px] text-[#c4c0ff] mt-1">
                  StreetRush + Audio Bot
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#08080a] flex flex-col justify-between border border-white/[0.06]">
                <span className="font-mono text-xs text-neutral-400 uppercase">LIVE NETWORK PING</span>
                <div className="flex items-baseline gap-1 mt-1 font-mono">
                  <span className="text-xl font-bold text-[#5ee151]">{pingJitter}</span>
                  <span className="text-xs text-neutral-400">ms</span>
                </div>
                <span className="font-mono text-[10px] text-neutral-400 mt-1">
                  {aboutPage.terminalRouteLabel}
                </span>
              </div>
            </div>

            {/* Console Output Screen */}
            <div className="mt-4 bg-[#08080a] rounded-xl p-4 font-mono text-xs flex flex-col gap-2 min-h-[160px] max-h-[260px] overflow-y-auto border border-white/[0.06]">
              {terminalLines.map((line, idx) => (
                <div key={idx} dangerouslySetInnerHTML={{ __html: line }}></div>
              ))}
            </div>

            {/* Input form */}
            <form
              onSubmit={handleTerminalSubmit}
              className="mt-3 pt-3 flex items-center gap-2 font-mono text-xs border-t border-white/[0.08]"
            >
              <label htmlFor="term-in" className="text-[#5ee151] shrink-0 font-semibold">
                guest@princebhakta:~$
              </label>
              <input
                id="term-in"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="Type 'sys-query', 'ping', 'stack', 'contact', 'clear', or 'help'..."
                className="w-full bg-transparent text-white focus:outline-none placeholder-neutral-500 text-xs font-mono border-none p-0"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-[#181824] hover:bg-[#202030] text-[#a2e7ff] text-xs uppercase shrink-0 rounded-lg transition-colors cursor-pointer border border-white/[0.06]"
              >
                Run
              </button>
            </form>
          </div>
        </section>

        {/* 7. INITIATE DIRECT CONNECTION */}
        <section className="w-full">
          <div className="bg-gradient-to-br from-[#101017] via-[#141420] to-[#0c0c12] p-8 md:p-12 rounded-2xl flex flex-col lg:flex-row items-center justify-between gap-8 border border-white/[0.08]">
            <div className="max-w-xl text-center lg:text-left">
              <span className="font-mono text-xs text-[#a2e7ff] uppercase tracking-widest block mb-2">
                {aboutPage.connectEyebrow}
              </span>
              <h2 className="font-display font-bold text-3xl text-white tracking-tight">
                {aboutPage.connectHeading}
              </h2>
              <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
                {aboutPage.connectDescription}
              </p>

              {/* Social Chips */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => copySnippet(aboutPage.githubHandle, 'GitHub handle copied!')}
                  className="px-4 py-2 bg-[#181824] hover:bg-[#202030] text-neutral-300 hover:text-white rounded-lg font-mono text-xs flex items-center gap-2 transition-colors border border-white/[0.08] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm text-[#c4c0ff]">terminal</span>
                  <span>{aboutPage.githubHandle}</span>
                  <span className="material-symbols-outlined text-xs text-neutral-400">content_copy</span>
                </button>

                <a
                  href={`https://youtube.com/${aboutPage.youtubeHandle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-[#181824] hover:bg-[#202030] text-neutral-300 hover:text-white rounded-lg font-mono text-xs flex items-center gap-2 transition-colors border border-white/[0.08]"
                >
                  <span className="material-symbols-outlined text-sm text-red-500">play_circle</span>
                  <span>{aboutPage.youtubeHandle}</span>
                </a>

                <button
                  type="button"
                  onClick={() => copySnippet(aboutPage.discordHandle, 'Discord tag copied!')}
                  className="px-4 py-2 bg-[#181824] hover:bg-[#202030] text-neutral-300 hover:text-white rounded-lg font-mono text-xs flex items-center gap-2 transition-colors border border-white/[0.08] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm text-[#5ee151]">chat</span>
                  <span>Discord: {aboutPage.discordHandle}</span>
                  <span className="material-symbols-outlined text-xs text-neutral-400">content_copy</span>
                </button>

                <a
                  href={aboutPage.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-[#181824] hover:bg-[#202030] text-neutral-300 hover:text-white rounded-lg font-mono text-xs flex items-center gap-2 transition-colors border border-white/[0.08]"
                >
                  <span className="material-symbols-outlined text-sm text-[#a2e7ff]">badge</span>
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenContact}
              className="px-8 py-3.5 bg-[#c4c0ff] hover:bg-white text-black font-medium text-sm rounded-lg transition-all shadow-[0_0_24px_rgba(196,192,255,0.25)] flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-base">mail</span>
              <span>{aboutPage.connectButtonText}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
