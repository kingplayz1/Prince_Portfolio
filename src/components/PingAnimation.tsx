import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';

interface PingAnimationProps {
  currentPingMs: number;
  jitterMs?: number;
  packetLossPct?: number;
  serverName?: string;
  clientIp?: string;
  isTesting?: boolean;
  className?: string;
  onTriggerPing?: () => void;
}

export const PingAnimation: React.FC<PingAnimationProps> = ({
  currentPingMs,
  jitterMs = 0,
  packetLossPct = 0,
  serverName = 'Direct App Edge (Same-Origin)',
  clientIp = 'Detecting...',
  isTesting = false,
  className = '',
  onTriggerPing,
}) => {
  const [displayLatency, setDisplayLatency] = useState<number>(
    currentPingMs > 0 ? Math.round(currentPingMs) : 0
  );
  const [packetStatus, setPacketStatus] = useState<'idle' | 'outbound' | 'server-echo' | 'inbound' | 'received'>('idle');

  // GSAP animation refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const userPulseRef = useRef<HTMLSpanElement | null>(null);
  const serverPulseRef = useRef<HTMLSpanElement | null>(null);
  const packetOrbRef = useRef<HTMLDivElement | null>(null);
  const radarNeedleRef = useRef<HTMLDivElement | null>(null);
  const radarGlowRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const latencyBadgeRef = useRef<HTMLDivElement | null>(null);
  const countProxyRef = useRef<{ value: number }>({ value: displayLatency });

  // 1. Continuous GSAP 360° Radar Sweep
  useEffect(() => {
    if (!radarNeedleRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(radarNeedleRef.current, {
        rotation: 360,
        duration: isTesting ? 1.6 : 3.2,
        repeat: -1,
        ease: 'none',
      });

      if (radarGlowRef.current) {
        gsap.to(radarGlowRef.current, {
          opacity: isTesting ? 0.45 : 0.2,
          scale: 1.08,
          duration: 1.2,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut',
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isTesting]);

  // 2. GSAP Round-Trip Packet "Sonar" Effect
  useEffect(() => {
    if (!packetOrbRef.current || !trackRef.current) return;

    const trackWidth = trackRef.current.clientWidth || 300;
    const travelDistance = Math.max(160, trackWidth - 28);
    const targetMs = currentPingMs > 0 ? Math.round(currentPingMs) : 0;
    if (targetMs <= 0 && !isTesting) {
      setDisplayLatency(0);
      setPacketStatus('idle');
      return;
    }

    // Packet transit speed calibrated to measured latency
    const tripDuration = Math.max(0.22, Math.min(0.65, (targetMs || 16) * 0.012));

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onStart: () => setPacketStatus('outbound'),
      });

      // Step A: Client Node Emits Sonar Pulse
      if (userPulseRef.current) {
        tl.fromTo(
          userPulseRef.current,
          { scale: 0.3, opacity: 1, borderColor: '#38bdf8' },
          { scale: 3.2, opacity: 0, duration: 0.7, ease: 'power2.out' },
          0
        );
      }

      // Step B: Packet Travels Outbound (User -> Server)
      tl.fromTo(
        packetOrbRef.current,
        {
          x: 0,
          scale: 1,
          boxShadow: '0 0 16px #38bdf8, 0 0 30px #38bdf8',
          backgroundColor: '#38bdf8',
        },
        {
          x: travelDistance,
          duration: tripDuration,
          ease: 'power2.in',
        },
        0.05
      );

      // Step C: Server Node Echo & Reflection Sonar
      tl.add(() => {
        setPacketStatus('server-echo');
        if (serverPulseRef.current) {
          gsap.fromTo(
            serverPulseRef.current,
            { scale: 0.3, opacity: 1, borderColor: '#10b981' },
            { scale: 3.0, opacity: 0, duration: 0.65, ease: 'power2.out' }
          );
        }
      });

      // Step D: Packet Travels Inbound (Server -> User)
      tl.to(
        packetOrbRef.current,
        {
          x: 0,
          duration: tripDuration,
          ease: 'power2.out',
          boxShadow: '0 0 20px #10b981, 0 0 35px #10b981',
          backgroundColor: '#10b981',
          onStart: () => setPacketStatus('inbound'),
        },
        '+=0.03'
      );

      // Step E: Round-Trip Complete on Client Node
      tl.add(() => {
        setPacketStatus('received');

        // Flash client arrival ring
        if (userPulseRef.current) {
          gsap.fromTo(
            userPulseRef.current,
            { scale: 0.5, opacity: 1, borderColor: '#10b981' },
            { scale: 2.2, opacity: 0, duration: 0.45, ease: 'power1.out' }
          );
        }

        // Animate latency number counter with GSAP to measured milliseconds
        gsap.to(countProxyRef.current, {
          value: targetMs,
          duration: 0.4,
          ease: 'power1.out',
          onUpdate: () => {
            setDisplayLatency(Math.round(countProxyRef.current.value));
          },
        });

        // Micro-pop latency badge
        if (latencyBadgeRef.current) {
          gsap.fromTo(
            latencyBadgeRef.current,
            { scale: 1.15, filter: 'brightness(1.5)' },
            { scale: 1, filter: 'brightness(1)', duration: 0.35, ease: 'back.out(2)' }
          );
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, [currentPingMs, isTesting]);

  const pingQualityColor =
    displayLatency <= 25 ? '#10b981' : displayLatency <= 60 ? '#38bdf8' : '#f59e0b';

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-2xl bg-[#08080f] border border-white/[0.08] p-5 overflow-hidden flex flex-col gap-4 font-mono shadow-2xl ${className}`}
    >
      {/* Background Cyber Glow & Radial Grids */}
      <div className="absolute inset-0 bg-grid-cyber opacity-20 pointer-events-none" />
      <div
        ref={radarGlowRef}
        className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
        style={{ backgroundColor: pingQualityColor }}
      />

      {/* Top Header & Telemetry Status */}
      <div className="flex items-center justify-between text-xs border-b border-white/[0.06] pb-3 z-10">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ backgroundColor: pingQualityColor }}
            />
            <span
              className="relative inline-flex rounded-full h-2.5 w-2.5"
              style={{ backgroundColor: pingQualityColor }}
            />
          </span>
          <span className="font-bold uppercase tracking-wider text-white text-[11px] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">radar</span>
            <span>GSAP Sonar Radar &amp; Packet Round-Trip Telemetry</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {onTriggerPing && (
            <button
              onClick={onTriggerPing}
              className="px-2.5 py-1 bg-white/[0.06] hover:bg-[#38bdf8]/20 border border-white/[0.1] hover:border-[#38bdf8]/40 text-[#38bdf8] rounded text-[10px] uppercase font-bold transition-all cursor-pointer flex items-center gap-1"
              title="Send test packet"
            >
              <span className="material-symbols-outlined text-[12px]">send</span>
              <span>Probe Ping</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 text-[10px] text-[#94a3b8]">
            <span className="hidden sm:inline">STATUS:</span>
            <span
              className="font-bold uppercase px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06]"
              style={{ color: pingQualityColor }}
            >
              {isTesting
                ? packetStatus === 'outbound'
                  ? 'TRANSMITTING'
                  : packetStatus === 'server-echo'
                  ? 'ECHOING IX'
                  : 'RECEIVING'
                : displayLatency <= 0
                ? 'READY'
                : displayLatency <= 25
                ? 'ULTRA-LOW LATENCY'
                : 'OPTIMAL RTT'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Dual-View: Left 360° Circular Sonar Radar & Right Node-to-Node Fiber Packet Waveguide */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center z-10">
        {/* View A: 360° Circular Sonar Radar Scope */}
        <div className="md:col-span-5 flex flex-col items-center justify-center relative py-2">
          <div className="relative w-40 h-40 rounded-full border border-white/10 bg-[#05050a] shadow-[inset_0_0_30px_rgba(0,0,0,0.9)] flex items-center justify-center overflow-hidden">
            {/* Concentric distance rings */}
            <div className="absolute w-34 h-34 rounded-full border border-white/[0.05]" />
            <div className="absolute w-24 h-24 rounded-full border border-white/[0.08]" />
            <div className="absolute w-14 h-14 rounded-full border border-white/[0.12]" />

            {/* Crosshair coordinate lines */}
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/[0.08]" />
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/[0.08]" />

            {/* Existing Keyframe Driven Concentric Sonar Ripples */}
            <div
              className="absolute w-10 h-10 rounded-full border-2 pointer-events-none animate-[sonarRipple_2s_ease-out_infinite]"
              style={{ borderColor: pingQualityColor }}
            />
            <div
              className="absolute w-10 h-10 rounded-full border border-[#38bdf8] pointer-events-none animate-[sonarRipple_2s_ease-out_0.7s_infinite]"
            />

            {/* GSAP & Keyframe Driven 360° Sweeping Radar Needle */}
            <div
              ref={radarNeedleRef}
              className="absolute inset-0 rounded-full pointer-events-none flex items-center justify-center animate-[radarSweep_3s_linear_infinite]"
            >
              <div
                className="w-1/2 h-1/2 origin-bottom-right"
                style={{
                  background: `conic-gradient(from 0deg at 100% 100%, ${pingQualityColor}44 0deg, ${pingQualityColor}11 35deg, transparent 65deg)`,
                }}
              />
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[1.5px] h-20 shadow-[0_0_8px_#38bdf8]"
                style={{ backgroundColor: pingQualityColor }}
              />
            </div>

            {/* Active Target Blip at measured latency radius */}
            <div
              className="absolute w-3.5 h-3.5 rounded-full shadow-[0_0_12px_#10b981] animate-pulse z-20 flex items-center justify-center transition-all duration-300"
              style={{
                backgroundColor: pingQualityColor,
                top: `${48 - Math.min(34, displayLatency * 0.45)}%`,
                left: `${52 + Math.min(32, displayLatency * 0.4)}%`,
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>

            {/* Center Radar Core Readout */}
            <div
              ref={latencyBadgeRef}
              className="relative z-20 flex flex-col items-center justify-center text-center p-2 rounded-full bg-[#080811]/90 border border-white/[0.12] backdrop-blur-md shadow-md"
            >
              <span className="font-display text-2xl font-black text-white tracking-tight leading-none tabular-nums">
                {displayLatency > 0 ? displayLatency : '--'}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#38bdf8] font-bold mt-0.5">
                ms
              </span>
            </div>

            {/* Compass degree points */}
            <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[8px] text-white/30 select-none">
              000°
            </span>
            <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[8px] text-white/30 select-none">
              090°
            </span>
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[8px] text-white/30 select-none">
              180°
            </span>
            <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[8px] text-white/30 select-none">
              270°
            </span>
          </div>

          <span className="text-[10px] text-[#94a3b8] mt-2 text-center">
            Sonar Round-Trip Sweep · RTT Range 0-120ms
          </span>
        </div>

        {/* View B: Client <=======> Server High-Speed Packet Waveguide */}
        <div className="md:col-span-7 flex flex-col gap-3.5 bg-[#0a0a14] p-4 rounded-xl border border-white/[0.06]">
          {/* Node Labels: Client & Server */}
          <div className="flex items-center justify-between text-xs">
            {/* Client Node (User Host) */}
            <div className="flex items-center gap-2">
              <div className="relative w-8 h-8 rounded-lg bg-[#38bdf8]/15 border border-[#38bdf8]/40 flex items-center justify-center text-[#38bdf8]">
                <span className="material-symbols-outlined text-[16px]">person</span>
                {/* User GSAP Sonar Ring */}
                <span
                  ref={userPulseRef}
                  className="absolute inset-0 rounded-lg border-2 pointer-events-none opacity-0"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-white font-bold text-[11px] flex items-center gap-1">
                  <span>User Terminal</span>
                  <span className="text-[9px] text-[#10b981] font-normal">(Host)</span>
                </span>
                <span className="text-[9px] text-[#94a3b8] truncate max-w-[110px]">
                  {clientIp}
                </span>
              </div>
            </div>

            {/* Direction Vector Arrow */}
            <div className="flex items-center gap-1 text-[10px] font-mono text-[#94a3b8]">
              <span className="material-symbols-outlined text-xs text-[#38bdf8] animate-pulse">
                sync_alt
              </span>
              <span className="text-[9px] uppercase tracking-wider hidden sm:inline">RTT Packet</span>
            </div>

            {/* Edge Server Node */}
            <div className="flex items-center gap-2 text-right">
              <div className="flex flex-col">
                <span className="text-white font-bold text-[11px] flex items-center gap-1 justify-end">
                  <span className="text-[9px] text-[#38bdf8] font-normal">(Edge)</span>
                  <span>Test Server</span>
                </span>
                <span className="text-[9px] text-[#94a3b8] truncate max-w-[130px]">
                  {serverName}
                </span>
              </div>
              <div className="relative w-8 h-8 rounded-lg bg-[#10b981]/15 border border-[#10b981]/40 flex items-center justify-center text-[#10b981]">
                <span className="material-symbols-outlined text-[16px]">dns</span>
                {/* Server GSAP Sonar Ring */}
                <span
                  ref={serverPulseRef}
                  className="absolute inset-0 rounded-lg border-2 pointer-events-none opacity-0"
                />
              </div>
            </div>
          </div>

          {/* Animated Fiber Transit Waveguide with GSAP Traveling Packet */}
          <div
            ref={trackRef}
            className="relative w-full h-9 flex items-center px-1"
          >
            {/* Background Fiber Cable Trench */}
            <div className="absolute inset-x-2 h-2 bg-[#121222] rounded-full border border-white/[0.08] overflow-hidden">
              <div className="w-full h-full bg-gradient-to-r from-[#38bdf8]/30 via-white/10 to-[#10b981]/30" />
            </div>

            {/* User Node Port with Sonar Ripple Handshake */}
            <div className="relative z-10 w-5 h-5 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8] flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-[#38bdf8] animate-[sonarRipple_1.5s_ease-out_infinite]" />
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>

            {/* GSAP Animated Round-Trip Traveling Packet Orb */}
            <div
              ref={packetOrbRef}
              className="absolute left-2 z-20 w-4 h-4 rounded-full bg-[#38bdf8] shadow-[0_0_18px_#38bdf8] flex items-center justify-center pointer-events-none"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            </div>

            {/* Edge Server Node Port with Sonar Echo Ripple */}
            <div className="relative z-10 ml-auto w-5 h-5 rounded-full bg-[#10b981] shadow-[0_0_12px_#10b981] flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-[#10b981] animate-[sonarRipple_1.5s_ease-out_0.75s_infinite]" />
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
          </div>

          {/* Real-time Telemetry Stats Breakdown Strip */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] text-center">
            <div className="p-2 rounded-lg bg-black/40 border border-white/[0.04]">
              <span className="text-[9px] uppercase text-[#94a3b8] block">Measured Ping</span>
              <span className="text-sm font-bold font-display" style={{ color: pingQualityColor }}>
                {displayLatency > 0 ? `${displayLatency} ms` : '---'}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/40 border border-white/[0.04]">
              <span className="text-[9px] uppercase text-[#94a3b8] block">Jitter Variance</span>
              <span className="text-sm font-bold text-white font-display">
                {displayLatency > 0 || jitterMs > 0 ? `${jitterMs.toFixed(1)} ms` : '---'}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-black/40 border border-white/[0.04]">
              <span className="text-[9px] uppercase text-[#94a3b8] block">Packet Loss</span>
              <span className="text-sm font-bold text-[#10b981] font-display">
                {packetLossPct > 0 ? `${packetLossPct}%` : '0.0%'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
