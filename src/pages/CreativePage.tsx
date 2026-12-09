import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { VideoShowcase } from '../types';
import { useSiteContent } from '../context/SiteContentContext';

interface CreativePageProps {
  onOpenVideo: (video: VideoShowcase) => void;
  onOpenContact: () => void;
  onShowToast: (msg: string) => void;
}

export const CreativePage: React.FC<CreativePageProps> = ({
  onOpenVideo,
  onOpenContact,
  onShowToast,
}) => {
  const { content } = useSiteContent();
  const { creativePage, videos } = content;

  // SEO for Creative Page
  useSEO(pageSEO.creative);

  // Showreel Player State
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentSec, setCurrentSec] = useState(102); // 01:42
  const totalSec = creativePage.showreelTotalSec || 195;
  const [activeLut, setActiveLut] = useState<'teal-orange' | 'matrix-mono' | 'neon-cyber' | 'neutral-raw'>('teal-orange');
  const [resolution, setResolution] = useState<'4k' | '1440' | '1080'>('4k');
  const [bitrate, setBitrate] = useState('85.4 MBPS');

  // Filter state for Project Showcases
  const [activeFilter, setActiveFilter] = useState<'all' | 'fivem' | 'valorant' | 'dev' | 'mograph'>('all');

  // Selected Spec Modal
  const [selectedSpecVideo, setSelectedSpecVideo] = useState<VideoShowcase | null>(null);

  // NLE Timeline Simulator state
  const [selectedClip, setSelectedClip] = useState({
    name: 'MAIN_DRIFT_B04_SLOWMO.mov',
    in: '00:00:55:18',
    out: '00:01:55:00',
    dur: '00:00:59:06',
    ramp: 'SPEED-RAMP: 1200% → 100% BEZIER'
  });

  // Transient trigger state
  const [transientStatus, setTransientStatus] = useState('AUDIO TRANSIENT DETECTOR // LIVE');

  // Simulated player ticker
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentSec((prev) => (prev >= totalSec ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, totalSec]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleLutChange = (lut: typeof activeLut, label: string) => {
    setActiveLut(lut);
    onShowToast(`Applied Grade: ${label}`);
  };

  const handleResolutionChange = (res: typeof resolution, bit: string) => {
    setResolution(res);
    setBitrate(bit);
    onShowToast(`Resolution switched to ${res.toUpperCase()} (${bit})`);
  };

  const getLutFilter = () => {
    switch (activeLut) {
      case 'matrix-mono':
        return 'contrast(1.45) saturate(0.15) brightness(0.85)';
      case 'neon-cyber':
        return 'contrast(1.3) saturate(1.85) hue-rotate(320deg) brightness(1.05)';
      case 'neutral-raw':
        return 'contrast(0.95) saturate(0.9) brightness(1.02)';
      case 'teal-orange':
      default:
        return 'contrast(1.18) saturate(1.25) hue-rotate(-5deg)';
    }
  };

  const filteredVideos = videos.filter((v) => {
    if (activeFilter === 'all') return true;
    return v.category === activeFilter;
  });

  return (
    <div className="w-full bg-[#08080a] min-h-screen text-[#f4f4f2] pb-24 relative overflow-hidden selection:bg-[#6366f1]/30 selection:text-white">
      {/* Ambient background glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-[#6366f1]/10 via-[#38bdf8]/5 to-transparent blur-3xl pointer-events-none rounded-full"></div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-10 flex flex-col gap-14 relative z-10">
        {/* 1. HERO HEADER */}
        <section className="flex flex-col gap-5 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#94a3b8]">
              <span className="text-[#818cf8] font-bold">{creativePage.eyebrowIndex}</span>
              <span aria-hidden="true">·</span>
              <span>{creativePage.eyebrowSub}</span>
              <span aria-hidden="true">·</span>
              <span>{resolution === '4k' ? '4K 60FPS' : resolution.toUpperCase()} ACEScg</span>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs text-[#94a3b8]">
              <span className="flex items-center gap-1.5 text-[#10b981]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
                ENGINE LIVE
              </span>
              <span className="border border-white/10 px-2.5 py-0.5 rounded-lg text-[#38bdf8] bg-[#101017]">
                LUT: {activeLut.toUpperCase().replace('-', ' & ')}
              </span>
              <span>REC 709 / DCI-P3</span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-4xl flex flex-col gap-2">
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white uppercase tracking-tight leading-none [text-wrap:balance]">
                {creativePage.title}
              </h1>
              <p className="text-base text-[#94a3b8] max-w-3xl leading-relaxed mt-1">
                {creativePage.description}
              </p>
            </div>
            <div className="flex items-center gap-3 self-start lg:self-end">
              <button
                onClick={() => {
                  const el = document.getElementById('suite-preview');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-4 py-2.5 bg-[#14141e] hover:bg-[#1e1e2d] text-[#f4f4f2] font-mono text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center gap-2 cursor-pointer border border-white/[0.08]"
              >
                <span className="material-symbols-outlined text-[#818cf8] text-base">tune</span>
                <span>NLE Suite</span>
              </button>
              <button
                onClick={onOpenContact}
                className="px-5 py-2.5 bg-white text-black font-mono text-xs uppercase font-bold tracking-wider rounded-xl transition-all shadow-[0_2px_12px_rgba(255,255,255,0.1)] hover:bg-[#818cf8] hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">bolt</span>
                <span>Book Edit</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. SHOWREEL // INTERACTIVE MOTION PLAYER */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between font-mono text-xs">
            <div className="flex items-center gap-2 text-white font-medium">
              <span className="w-2 h-2 rounded-full bg-[#f43f5e]"></span>
              <span className="uppercase tracking-wider">
                {creativePage.showreelHeader}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-[#94a3b8]">
              <span>BITRATE: {bitrate}</span>
              <span>COLOR: ACEScc</span>
              <span>AUDIO: {isMuted ? 'MUTED' : '32-BIT FLOAT 48kHz'}</span>
            </div>
          </div>

          <div className="relative group w-full aspect-video md:aspect-[21/9] bg-[#0a0a0f] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-end select-none border border-white/[0.08]">
            {/* Screen Canvas */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-all duration-500 brightness-90 group-hover:brightness-100"
              style={{
                backgroundImage: `url(${creativePage.showreelImageUrl})`,
                filter: getLutFilter(),
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/30 to-transparent"></div>
              {/* Scanline Overlay */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
            </div>

            {/* Watermark Overlay */}
            <div className="absolute top-4 left-4 flex items-center gap-2.5 pointer-events-none z-20 font-mono text-xs">
              <span className="text-white bg-[#0a0a0f]/85 px-3 py-1 rounded-lg backdrop-blur border border-white/10">
                {creativePage.showreelWatermark}
              </span>
              <span className="text-[#10b981] bg-[#0a0a0f]/85 px-3 py-1 rounded-lg backdrop-blur border border-[#10b981]/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span> SYNC LOCKED (60.00 FPS)
              </span>
              <span className="hidden md:inline-flex text-[#38bdf8] bg-[#0a0a0f]/85 px-3 py-1 rounded-lg backdrop-blur border border-[#38bdf8]/30">
                GRADE: {activeLut.toUpperCase()}
              </span>
            </div>

            {/* Play/Pause Center Trigger */}
            <button
              onClick={() => {
                setIsPlaying(!isPlaying);
                onShowToast(isPlaying ? 'Playback Paused' : 'Playback Resumed');
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#0a0a0f]/85 backdrop-blur-xl border border-white/20 text-[#818cf8] flex items-center justify-center transition-all hover:scale-110 shadow-[0_0_30px_rgba(99,102,241,0.3)] z-20 cursor-pointer"
            >
              <span className="material-symbols-outlined text-4xl">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>

            {/* Audio Waveform Visualizer */}
            <div className={`relative z-10 w-full px-4 pb-2 flex items-end gap-1 h-10 transition-opacity ${isPlaying ? 'opacity-80' : 'opacity-20'}`}>
              {[12, 24, 32, 16, 28, 40, 20, 14, 30, 36, 18, 38, 26, 14, 32, 22, 34, 16, 28, 12].map((height, i) => (
                <div
                  key={i}
                  className="flex-1 bg-[#818cf8]/70 rounded-t"
                  style={{
                    height: `${height}px`,
                  }}
                ></div>
              ))}
            </div>

            {/* Scrubber Progress Bar */}
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                const sec = Math.floor(pct * totalSec);
                setCurrentSec(sec);
                onShowToast(`Scrubbed to ${formatTime(sec)}`);
              }}
              className="relative z-10 w-full px-4 pb-1 cursor-pointer group/scrub"
            >
              <div className="w-full h-2 bg-[#20202e] rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#818cf8] via-[#38bdf8] to-[#10b981] transition-all"
                  style={{ width: `${(currentSec / totalSec) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Acrylic Glass HUD Strip */}
            <div className="relative z-10 w-full bg-[#0a0a0f]/90 backdrop-blur-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] font-mono text-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="text-white hover:text-[#818cf8] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">
                    {isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                </button>
                <div className="flex items-center gap-1 text-white">
                  <span className="text-[#818cf8] font-bold">{formatTime(currentSec)}</span>
                  <span className="text-[#94a3b8]">/</span>
                  <span className="text-[#cbd5e1]">{formatTime(totalSec)}</span>
                </div>
              </div>

              {/* Chapter title */}
              <div className="hidden lg:flex items-center gap-2">
                <span className="text-white bg-[#14141e] px-2.5 py-0.5 rounded-lg border border-white/10 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#818cf8]"></span>
                  <span>
                    {currentSec < 60
                      ? 'CH 01: PROLOGUE ATMOSPHERIC OVERVIEW'
                      : currentSec < 140
                      ? 'CH 02: KINETIC DRIFT SPEED-RAMP'
                      : 'CH 03: CLIMAX HIGH-SPEED OUTRO'}
                  </span>
                </span>
                <span className="text-[#94a3b8]">RENDER: 60.00 FPS LOCKED</span>
              </div>

              {/* Resolution & Audio buttons */}
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-[#14141e] rounded-lg p-0.5 border border-white/10">
                  <button
                    onClick={() => handleResolutionChange('4k', '85.4 MBPS')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      resolution === '4k'
                        ? 'bg-white text-black font-bold'
                        : 'text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    4K 60
                  </button>
                  <button
                    onClick={() => handleResolutionChange('1440', '48.2 MBPS')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      resolution === '1440'
                        ? 'bg-white text-black font-bold'
                        : 'text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    1440P
                  </button>
                  <button
                    onClick={() => handleResolutionChange('1080', '24.8 MBPS')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      resolution === '1080'
                        ? 'bg-white text-black font-bold'
                        : 'text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    1080P
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsMuted(!isMuted);
                    onShowToast(isMuted ? 'Audio Unmuted' : 'Audio Muted');
                  }}
                  className="text-[#94a3b8] hover:text-white transition-colors cursor-pointer flex items-center"
                >
                  <span className="material-symbols-outlined text-lg">
                    {isMuted ? 'volume_off' : 'volume_up'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 3. PROJECT SHOWCASES & BREAKDOWNS */}
        <section className="flex flex-col gap-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                {creativePage.showcasesEyebrow}
              </span>
              <h2 className="font-display font-bold text-3xl text-white uppercase tracking-tight mt-1">
                {creativePage.showcasesHeading}
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-[#94a3b8]">FILTER:</span>
              <span className="text-[#818cf8] font-bold uppercase">{activeFilter.toUpperCase()}</span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
              }`}
            >
              All Releases ({videos.length})
            </button>
            <button
              onClick={() => setActiveFilter('fivem')}
              className={`px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                activeFilter === 'fivem'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
              }`}
            >
              GTA V / FiveM Cinematics
            </button>
            <button
              onClick={() => setActiveFilter('valorant')}
              className={`px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                activeFilter === 'valorant'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
              }`}
            >
              Valorant Motion Edits
            </button>
            <button
              onClick={() => setActiveFilter('dev')}
              className={`px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                activeFilter === 'dev'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
              }`}
            >
              Dev Stream Breakdowns
            </button>
            <button
              onClick={() => setActiveFilter('mograph')}
              className={`px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider shrink-0 transition-all cursor-pointer ${
                activeFilter === 'mograph'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#101017] text-[#94a3b8] hover:text-white border border-white/[0.08]'
              }`}
            >
              Motion Graphics Experiments
            </button>
          </div>

          {/* Videos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredVideos.map((video, index) => (
              <motion.article
                key={video.id}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                  delay: (index % 2) * 0.12,
                }}
                className="group bg-[#101017] rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl border border-white/[0.08] hover:border-[#818cf8]/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div
                  onClick={() => onOpenVideo(video)}
                  className="relative w-full aspect-video overflow-hidden cursor-pointer bg-[#0a0a0f]"
                >
                  <img
                    src={video.imageUrl}
                    alt={video.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101017] via-transparent to-transparent opacity-80"></div>
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-[#0a0a0f]/85 backdrop-blur rounded-lg text-[#818cf8] font-mono text-xs border border-white/10">
                      {video.tag1}
                    </span>
                    <span className="px-2.5 py-1 bg-[#0a0a0f]/85 backdrop-blur rounded-lg text-[#10b981] font-mono text-xs border border-[#10b981]/30">
                      {video.tag2}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#0a0a0f]/90 text-[#818cf8] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 shadow-lg">
                    <span className="material-symbols-outlined text-xl">play_arrow</span>
                  </div>
                </div>

                <div className="p-6 md:p-8 flex flex-col gap-3 flex-1 justify-between">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs font-mono text-[#94a3b8]">
                      <span>{video.categoryLabel}</span>
                      <span className="text-[#38bdf8]">{video.software}</span>
                    </div>
                    <h3
                      onClick={() => onOpenVideo(video)}
                      className="font-display font-bold text-xl text-white group-hover:text-[#818cf8] transition-colors cursor-pointer"
                    >
                      {video.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] leading-relaxed">
                      {video.description}
                    </p>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-white/[0.08] font-mono text-xs">
                    <div className="flex items-center gap-2 text-[#cbd5e1]">
                      <span className="w-2 h-2 rounded-full bg-[#38bdf8]"></span>
                      <span>{video.impressions}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSpecVideo(video)}
                      className="text-[#818cf8] hover:text-white flex items-center gap-1 uppercase tracking-wider font-semibold cursor-pointer"
                    >
                      <span>INSPECT SPEC</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* 4. TIMELINE & COLOR GRADE RIG (NLE Interactive Simulator) */}
        <section className="flex flex-col gap-4 pt-6" id="suite-preview">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[#818cf8] font-mono text-xs uppercase tracking-wider">
                <span className="material-symbols-outlined text-sm">tune</span>
                <span>{creativePage.nleEyebrow}</span>
              </div>
              <h2 className="font-display font-bold text-3xl text-white uppercase tracking-tight mt-1">
                {creativePage.nleHeading}
              </h2>
            </div>

            {/* LUT Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 bg-[#101017] p-1.5 rounded-xl border border-white/[0.08] font-mono text-xs">
              <span className="text-[#94a3b8] px-2 uppercase">Grade:</span>
              <button
                onClick={() => handleLutChange('teal-orange', 'Teal & Orange')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeLut === 'teal-orange' ? 'bg-white text-black font-bold' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                Teal &amp; Orange
              </button>
              <button
                onClick={() => handleLutChange('matrix-mono', 'Matrix Mono')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeLut === 'matrix-mono' ? 'bg-white text-black font-bold' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                Matrix Mono
              </button>
              <button
                onClick={() => handleLutChange('neon-cyber', 'Neon Cyber')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeLut === 'neon-cyber' ? 'bg-white text-black font-bold' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                Neon Cyber
              </button>
              <button
                onClick={() => handleLutChange('neutral-raw', 'Neutral RAW')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeLut === 'neutral-raw' ? 'bg-white text-black font-bold' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                Neutral RAW
              </button>
            </div>
          </div>

          {/* Telemetry Strip */}
          <div className="bg-[#101017] border border-white/[0.08] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-[#10b981] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
                SELECTED CLIP:
              </span>
              <span className="text-[#818cf8] font-bold">{selectedClip.name}</span>
            </div>
            <div className="flex items-center gap-4 text-[#94a3b8]">
              <span>IN: <strong className="text-white tabular-nums">{selectedClip.in}</strong></span>
              <span>OUT: <strong className="text-white tabular-nums">{selectedClip.out}</strong></span>
              <span>DUR: <strong className="text-white tabular-nums">{selectedClip.dur}</strong></span>
              <span className="text-[#38bdf8] bg-[#14141e] px-2.5 py-0.5 rounded-md border border-white/10">
                {selectedClip.ramp}
              </span>
            </div>
          </div>

          {/* NLE Multitrack Canvas */}
          <div className="w-full bg-[#101017] rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-white/[0.08] font-mono text-xs">
            {/* Header bar */}
            <div className="bg-[#14141e] px-4 py-2.5 flex items-center justify-between text-[#94a3b8] border-b border-white/[0.08]">
              <div className="flex items-center gap-4">
                <span className="text-white font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#818cf8]">movie_filter</span>
                  {creativePage.nleProjectTitle}
                </span>
                <span className="hidden md:inline">23.976 FPS TIMEBASE</span>
                <span className="hidden lg:inline">COLOR SPACE: ACEScg</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#10b981] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
                  RENDER CACHE 100%
                </span>
                <span className="text-[#818cf8] font-bold tabular-nums">00:01:42:18</span>
              </div>
            </div>

            {/* Ruler */}
            <div className="p-4 flex flex-col gap-2 bg-[#0a0a0f]">
              <div className="w-full h-5 flex items-center justify-between text-[10px] text-[#94a3b8] px-1 border-b border-white/[0.06] pb-1">
                <span>00:00:00</span>
                <span>00:00:30</span>
                <span>00:01:00</span>
                <span className="text-[#818cf8] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#818cf8]"></span> 00:01:30 (PLAYHEAD)
                </span>
                <span>00:02:00</span>
                <span>00:02:30</span>
                <span>00:03:00</span>
              </div>

              {/* V3 Track */}
              <div className="flex items-center gap-2">
                <div className="w-14 h-9 bg-[#181824] flex items-center justify-center font-bold text-white rounded-lg">
                  V3
                </div>
                <div className="flex-1 h-9 bg-[#14141e] rounded-lg flex items-center px-1 relative overflow-hidden">
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'SPEED_RAMP_TEXT.aep',
                        in: '00:01:03:12',
                        out: '00:01:48:00',
                        dur: '00:00:44:12',
                        ramp: 'TYPE_SCALE: 80% → 140% BOUNCE'
                      })
                    }
                    className={`absolute left-[35%] w-[25%] h-7 rounded-md flex items-center px-2 text-[#818cf8] truncate cursor-pointer transition-all border ${
                      selectedClip.name === 'SPEED_RAMP_TEXT.aep'
                        ? 'bg-[#818cf8]/40 border-[#818cf8] shadow-md'
                        : 'bg-[#818cf8]/15 border-[#818cf8]/30 hover:bg-[#818cf8]/25'
                    }`}
                  >
                    [TYPOGRAPHY] SPEED_RAMP_TEXT.aep
                  </div>
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'TELEMETRY_HUD.mogrt',
                        in: '00:02:02:00',
                        out: '00:02:34:10',
                        dur: '00:00:32:10',
                        ramp: 'OPACITY: PULSE 85FPS'
                      })
                    }
                    className="absolute left-[68%] w-[18%] h-7 bg-[#818cf8]/15 border border-[#818cf8]/30 hover:bg-[#818cf8]/25 rounded-md flex items-center px-2 text-[#818cf8] truncate cursor-pointer"
                  >
                    [CALLOUT] TELEMETRY_HUD
                  </div>
                </div>
              </div>

              {/* V2 Track */}
              <div className="flex items-center gap-2">
                <div className="w-14 h-10 bg-[#181824] flex items-center justify-center font-bold text-white rounded-lg">
                  V2
                </div>
                <div className="flex-1 h-10 bg-[#14141e] rounded-lg flex items-center px-1 relative overflow-hidden">
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'DRONE_OVERHEAD_4K.mov',
                        in: '00:00:18:00',
                        out: '00:00:57:12',
                        dur: '00:00:39:12',
                        ramp: 'STABILIZER: 18% SMOOTH'
                      })
                    }
                    className="absolute left-[10%] w-[22%] h-8 bg-[#38bdf8]/15 border border-[#38bdf8]/30 hover:bg-[#38bdf8]/25 rounded-md flex items-center px-2 text-[#38bdf8] truncate cursor-pointer"
                  >
                    DRONE_OVERHEAD_4K.mov
                  </div>
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'FPV_CHASE_CAM_02.braw',
                        in: '00:01:08:14',
                        out: '00:02:02:18',
                        dur: '00:00:54:04',
                        ramp: 'WARP_STABILIZED 4K'
                      })
                    }
                    className="absolute left-[38%] w-[30%] h-8 bg-[#38bdf8]/25 border border-[#38bdf8]/40 hover:bg-[#38bdf8]/35 rounded-md flex items-center px-2 text-[#38bdf8] truncate cursor-pointer"
                  >
                    FPV_CHASE_CAM_02.braw
                  </div>
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'ACTION_REACTION_RELOAD.mov',
                        in: '00:02:09:20',
                        out: '00:02:49:12',
                        dur: '00:00:39:16',
                        ramp: 'OPTICAL RETIME 300%'
                      })
                    }
                    className="absolute left-[72%] w-[22%] h-8 bg-[#38bdf8]/15 border border-[#38bdf8]/30 hover:bg-[#38bdf8]/25 rounded-md flex items-center px-2 text-[#38bdf8] truncate cursor-pointer"
                  >
                    ACTION_REACTION_RELOAD.mov
                  </div>
                </div>
              </div>

              {/* V1 Track (Master cut) */}
              <div className="flex items-center gap-2">
                <div className="w-14 h-12 bg-[#181824] flex items-center justify-center font-bold text-[#818cf8] rounded-lg">
                  V1
                </div>
                <div className="flex-1 h-12 bg-[#14141e] rounded-lg flex items-center px-1 relative overflow-hidden">
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'CINEMATIC_PROLOGUE_A01.mov',
                        in: '00:00:00:00',
                        out: '00:00:54:00',
                        dur: '00:00:54:00',
                        ramp: 'NORMAL 100% LINEAR'
                      })
                    }
                    className="absolute left-0 w-[30%] h-10 bg-[#20202e] border border-white/10 hover:border-[#818cf8] rounded-md flex items-center px-2 text-white truncate cursor-pointer"
                  >
                    CINEMATIC_PROLOGUE_A01.mov
                  </div>
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'MAIN_DRIFT_B04_SLOWMO.mov',
                        in: '00:00:55:18',
                        out: '00:01:55:00',
                        dur: '00:00:59:06',
                        ramp: 'SPEED-RAMP: 1200% → 100% BEZIER'
                      })
                    }
                    className={`absolute left-[31%] w-[33%] h-10 rounded-md flex items-center px-2 text-[#818cf8] truncate cursor-pointer border ${
                      selectedClip.name === 'MAIN_DRIFT_B04_SLOWMO.mov'
                        ? 'bg-[#181824] border-[#818cf8] shadow-lg'
                        : 'bg-[#181824] border-white/10 hover:border-[#818cf8]'
                    }`}
                  >
                    MAIN_DRIFT_B04_SLOWMO.mov
                  </div>
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'CLIMAX_CHASE_FINAL_EXT.mov',
                        in: '00:01:57:00',
                        out: '00:03:00:00',
                        dur: '00:01:03:00',
                        ramp: 'SPEED-RAMP: 600% → 40% CUBIC'
                      })
                    }
                    className="absolute left-[65%] w-[35%] h-10 bg-[#20202e] border border-white/10 hover:border-[#818cf8] rounded-md flex items-center px-2 text-white truncate cursor-pointer"
                  >
                    CLIMAX_CHASE_FINAL_EXT.mov
                  </div>
                  {/* Playhead line */}
                  <div className="absolute left-[52%] top-0 bottom-0 w-0.5 bg-[#818cf8] z-20 shadow-[0_0_10px_#818cf8] pointer-events-none"></div>
                </div>
              </div>

              {/* Audio Tracks A1 & A2 */}
              <div className="flex items-center gap-2 mt-1">
                <div className="w-14 h-8 bg-[#181824] flex items-center justify-center font-bold text-[#10b981] rounded-lg">
                  A1
                </div>
                <div className="flex-1 h-8 bg-[#14141e] rounded-lg flex items-center px-1 relative overflow-hidden">
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'V8_TURBO_FLUTTER.wav',
                        in: '00:00:39:10',
                        out: '00:01:24:12',
                        dur: '00:00:45:02',
                        ramp: 'TRANSIENT SHAPED: LOWS +4dB'
                      })
                    }
                    className="absolute left-[22%] w-[25%] h-6 bg-[#10b981]/20 border border-[#10b981]/40 rounded-md flex items-center px-2 text-[#10b981] truncate cursor-pointer"
                  >
                    V8_TURBO_FLUTTER.wav
                  </div>
                  <div
                    onClick={() =>
                      setSelectedClip({
                        name: 'SUB_DROP_808.wav',
                        in: '00:01:30:00',
                        out: '00:02:06:00',
                        dur: '00:00:36:00',
                        ramp: 'SIDECHAIN DUCKED'
                      })
                    }
                    className="absolute left-[50%] w-[20%] h-6 bg-[#10b981]/30 border border-[#10b981]/50 rounded-md flex items-center px-2 text-[#10b981] truncate cursor-pointer"
                  >
                    SUB_DROP_808.wav
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-14 h-8 bg-[#181824] flex items-center justify-center font-bold text-[#94a3b8] rounded-lg">
                  A2
                </div>
                <div className="flex-1 h-8 bg-[#14141e] rounded-lg flex items-center px-3 relative overflow-hidden justify-between text-[#cbd5e1]">
                  <span>CYBERPUNK_SYNTHWAVE_BREAKBEAT_MASTER_STEMS.wav [COMPRESSOR / EQ DUCKED]</span>
                  <span className="text-[#10b981]">-14.2 LUFS INTEGRATED</span>
                </div>
              </div>
            </div>

            {/* Footer status */}
            <div className="bg-[#14141e] px-4 py-2.5 flex items-center justify-between text-[#94a3b8] border-t border-white/[0.08] text-[11px]">
              <div>{creativePage.nleFooterSummary}</div>
              <div className="text-[#818cf8] flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                ALL TIMELINE KEYFRAMES OPTICALLY LOCKED
              </div>
            </div>
          </div>
        </section>

        {/* 5. YOUTUBE CREATOR HUB */}
        <section className="bg-[#101017] rounded-3xl p-6 md:p-10 relative overflow-hidden flex flex-col gap-6 border border-white/[0.08]">
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/5 blur-3xl pointer-events-none rounded-full"></div>
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#14141e] flex items-center justify-center text-red-500 shrink-0 border border-red-500/20 shadow-inner">
                <span className="material-symbols-outlined text-3xl">smart_display</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-2xl text-white">{creativePage.youtubeTitle}</h3>
                  <span className="material-symbols-outlined text-[#818cf8] text-base">verified</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#94a3b8] mt-0.5 flex-wrap">
                  <span>{creativePage.youtubeHandle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{creativePage.youtubeTags}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#10b981] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
                    {creativePage.youtubeStatus}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={creativePage.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-mono text-xs uppercase font-bold tracking-wider rounded-xl transition-all shadow-[0_2px_15px_rgba(239,68,68,0.3)] flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">play_circle</span>
                <span>{creativePage.youtubeSubscribeText}</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 z-10">
            {creativePage.youtubeUploads.map((upload) => (
              <a
                key={upload.id}
                href={upload.url}
                target="_blank"
                rel="noreferrer"
                className="bg-[#0a0a0f] rounded-2xl p-3 flex flex-col gap-2 hover:bg-[#14141e] transition-colors border border-white/[0.08] group"
              >
                <div className="relative aspect-video rounded-xl overflow-hidden">
                  <img
                    src={upload.imageUrl}
                    alt={upload.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/90 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
                    {upload.duration}
                  </span>
                </div>
                <span className="font-display font-semibold text-sm text-white line-clamp-1 group-hover:text-[#818cf8] transition-colors">
                  {upload.title}
                </span>
                <span className="font-mono text-xs text-[#94a3b8]">{upload.meta}</span>
              </a>
            ))}
          </div>
        </section>

        {/* 6. EDITORIAL CAPABILITIES */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#a2e7ff] mb-1">
                {creativePage.editorialEyebrow}
              </div>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
                {creativePage.editorialHeading}
              </h2>
            </div>
            <span className="font-mono text-xs text-[#a5a0ff] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5ee151] animate-pulse"></span>
              {transientStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {creativePage.editorialCards.map((card) => (
              <div
                key={card.id}
                onMouseEnter={() => setTransientStatus(card.triggerLabel)}
                onMouseLeave={() => setTransientStatus('AUDIO TRANSIENT DETECTOR // IDLE')}
                className="p-6 bg-[#101017] rounded-xl flex flex-col justify-between border border-white/[0.08] hover:border-[#c4c0ff]/50 transition-all cursor-pointer group hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="material-symbols-outlined text-3xl"
                      style={{ color: card.accentColor }}
                    >
                      {card.icon}
                    </span>
                    <div className="flex items-end gap-1 h-5 w-12 opacity-60 group-hover:opacity-100 transition-opacity">
                      <div className="w-2 bg-[#c4c0ff] rounded-t eq-bar-anim h-4"></div>
                      <div className="w-2 bg-[#a2e7ff] rounded-t eq-bar-anim h-5" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 bg-[#5ee151] rounded-t eq-bar-anim h-3" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-white group-hover:text-[#c4c0ff] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="pt-4 mt-6 font-mono text-xs text-neutral-400 flex items-center justify-between border-t border-white/[0.06]">
                  <span>{card.leftSpec}</span>
                  <span style={{ color: card.accentColor }}>{card.rightSpec}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. BOTTOM CTA */}
        <section className="pt-6 pb-8" id="contact-cta">
          <div className="relative rounded-2xl bg-gradient-to-br from-[#101017] via-[#141420] to-[#0c0c12] p-8 md:p-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border border-white/[0.08]">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-violet-600/15 blur-3xl pointer-events-none rounded-full"></div>
            <div className="flex flex-col gap-2 max-w-2xl z-10">
              <span className="font-mono text-xs text-[#5ee151] uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#5ee151] animate-pulse"></span>
                {creativePage.ctaBadge}
              </span>
              <h2 className="font-display font-extrabold text-3xl md:text-5xl text-white tracking-tight">
                {creativePage.ctaHeading}
              </h2>
              <p className="text-sm md:text-base text-neutral-400">
                {creativePage.ctaDescription}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 z-10 shrink-0">
              <button
                onClick={onOpenContact}
                className="px-7 py-3 bg-[#c4c0ff] hover:bg-white text-black font-medium text-sm rounded-lg transition-all shadow-[0_0_25px_rgba(196,192,255,0.25)] flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">send</span>
                <span>{creativePage.ctaButtonText}</span>
              </button>
              <a
                href={creativePage.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 bg-[#181824] hover:bg-[#202030] text-neutral-300 font-medium text-sm rounded-lg transition-colors border border-white/[0.08]"
              >
                View Channel
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Inspect Technical Spec Modal */}
      {selectedSpecVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedSpecVideo(null)}
        >
          <div
            className="bg-[#101017] rounded-2xl max-w-3xl w-full p-6 md:p-8 flex flex-col gap-5 shadow-2xl relative border border-white/[0.12]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#c4c0ff]"></span>
                <span className="font-mono text-xs text-[#c4c0ff] uppercase tracking-wider font-semibold">
                  Specification · {selectedSpecVideo.categoryLabel}
                </span>
              </div>
              <button
                onClick={() => setSelectedSpecVideo(null)}
                className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div>
              <h3 className="font-display font-bold text-2xl text-white">
                {selectedSpecVideo.title}
              </h3>
              <p className="text-sm text-neutral-400 mt-1">{selectedSpecVideo.description}</p>
            </div>

            {/* Spec Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#08080a] rounded-lg p-4 border border-white/[0.06] font-mono text-xs">
              <div>
                <span className="text-neutral-500 block text-[10px] uppercase">RESOLUTION</span>
                <span className="text-white font-bold">{selectedSpecVideo.specs.res}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px] uppercase">FRAMERATE</span>
                <span className="text-white font-bold">{selectedSpecVideo.specs.fps}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px] uppercase">RENDER FORMAT</span>
                <span className="text-white font-bold">{selectedSpecVideo.specs.render}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[10px] uppercase">COLOR SPACE</span>
                <span className="text-[#a2e7ff] font-bold">{selectedSpecVideo.specs.color}</span>
              </div>
            </div>

            {/* Bézier Velocity Curve Visualizer */}
            <div className="bg-[#08080a] p-4 rounded-lg flex flex-col gap-2 border border-white/[0.06]">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                <span className="text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#c4c0ff]">show_chart</span>
                  BÉZIER VELOCITY CURVE &amp; TRANSIENTS
                </span>
                <span className="text-[#5ee151]">CUBIC-BEZIER(0.25, 0.1, 0.25, 1.0)</span>
              </div>
              <div className="w-full h-20 bg-[#141420] rounded relative overflow-hidden flex items-center justify-center border border-white/[0.04]">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 80">
                  <line x1="0" y1="40" x2="400" y2="40" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" strokeWidth="1" />
                  <path d="M 0 75 Q 80 75 140 30 T 260 15 T 400 5" fill="none" stroke="#c4c0ff" strokeWidth="2.5" />
                  <circle cx="140" cy="30" r="4" fill="#a2e7ff" />
                  <circle cx="260" cy="15" r="4" fill="#5ee151" />
                  <circle cx="400" cy="5" r="4" fill="#c4c0ff" />
                </svg>
                <div className="absolute bottom-1 left-2 font-mono text-[10px] text-neutral-500">IN: 0.0s</div>
                <div className="absolute top-1 right-2 font-mono text-[10px] text-[#5ee151]">PEAK: 1200% RAMPS</div>
              </div>
            </div>

            {/* Software Stack */}
            <div className="flex flex-col gap-2 font-mono text-xs">
              <span className="text-neutral-400 uppercase">Integrated Production Suite</span>
              <div className="flex flex-wrap gap-2 pt-1">
                {selectedSpecVideo.specs.stack.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 bg-[#181824] rounded text-[#c4c0ff] border border-white/[0.08] text-xs"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setSelectedSpecVideo(null)}
                className="px-4 py-2 bg-[#181824] hover:bg-[#202030] rounded-lg font-mono text-xs uppercase text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                Close Spec
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedSpecVideo(null);
                  onOpenVideo(selectedSpecVideo);
                }}
                className="px-5 py-2.5 bg-[#c4c0ff] hover:bg-white text-black font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-[0_0_20px_rgba(196,192,255,0.25)]"
              >
                <span>Watch Master Reel</span>
                <span className="material-symbols-outlined text-sm">play_arrow</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
