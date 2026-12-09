import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import {
  SpeedTestServer,
  SpeedTestResult,
  SpeedTestPhase,
} from '../types';
import {
  SPEED_TEST_SERVERS,
  speedTestEngineInstance,
  telemetrySound,
} from '../utils/speedTestEngine';
import { PingAnimation } from '../components/PingAnimation';
import { useSiteContent } from '../context/SiteContentContext';

interface SpeedTestPageProps {
  onOpenContact?: () => void;
  onShowToast: (msg: string) => void;
}

const maskIpAddress = (ip: string): string => {
  if (!ip || ip === 'Detecting...' || ip === 'Unavailable') return 'Hidden';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.***.***.${parts[3]}`;
    }
  }
  if (ip.includes(':')) {
    const parts = ip.split(':').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]}:****:${parts[parts.length - 1]}`;
    }
  }
  return 'Hidden';
};

export const SpeedTestPage: React.FC<SpeedTestPageProps> = ({
  onOpenContact,
  onShowToast,
}) => {
  const { content } = useSiteContent();
  const { speedTestPage } = content;

  // SEO for Speed Test Page
  useSEO(pageSEO.speedtest);
  // Container ref for GSAP Timeline & Staggered Reveal
  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Test State
  const [phase, setPhase] = useState<SpeedTestPhase>('idle');
  const [selectedServer, setSelectedServer] = useState<SpeedTestServer>(SPEED_TEST_SERVERS[0]);
  const [autoSelectNode, setAutoSelectNode] = useState<boolean>(true);
  const [serverPickerOpen, setServerPickerOpen] = useState(false);
  const [isAutoSelectingServer, setIsAutoSelectingServer] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [speedUnit, setSpeedUnit] = useState<'Mbps' | 'MB/s' | 'Gbps'>('Mbps');
  const [theme, setTheme] = useState<'dark'>();
  const [hideIp, setHideIp] = useState(false);

  // Live Metrics during active test
  const [liveDownload, setLiveDownload] = useState<number>(0);
  const [peakDownload, setPeakDownload] = useState<number>(0);
  const [liveUpload, setLiveUpload] = useState<number>(0);
  const [peakUpload, setPeakUpload] = useState<number>(0);
  const [livePing, setLivePing] = useState<number>(0);
  const [liveMinPing, setLiveMinPing] = useState<number>(0);
  const [liveMaxPing, setLiveMaxPing] = useState<number>(0);
  const [activeThreads, setActiveThreads] = useState<number>(4);
  const [liveDownloadPing, setLiveDownloadPing] = useState<number>(0);
  const [liveUploadPing, setLiveUploadPing] = useState<number>(0);
  const [liveJitter, setLiveJitter] = useState<number>(0);
  const [livePacketLoss, setLivePacketLoss] = useState<number>(0);
  const [stageText, setStageText] = useState<string>('READY TO TEST');
  const [phaseProgress, setPhaseProgress] = useState<number>(0);

  // Network Meta
  const [clientIp, setClientIp] = useState<string>('Detecting...');
  const [ispName, setIspName] = useState<string>('Detecting ISP...');
  const [ispLocation, setIspLocation] = useState<string>('Checking edge peering...');
  const [networkType, setNetworkType] = useState<string>(speedTestPage.defaultNetworkType);
  const [linkSummary, setLinkSummary] = useState<string>('Full Duplex · HTTP/HTTPS Telemetry');

  useEffect(() => {
    setNetworkType(speedTestPage.defaultNetworkType);
  }, [speedTestPage.defaultNetworkType]);

  // Completed Results & History
  const [latestResult, setLatestResult] = useState<SpeedTestResult | null>(null);
  const [history, setHistory] = useState<SpeedTestResult[]>([]);

  // Canvas Refs for Real-Time Oscilloscope & Gauge
  const canvasGraphRef = useRef<HTMLCanvasElement | null>(null);
  const sparklineDataRef = useRef<number[]>([]);
  const currentSpeedRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Load client IP, ISP, interface info, and past test history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('prince_speedtest_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      // LocalStorage access catch
    }

    let cancelled = false;
    speedTestEngineInstance.getClientNetworkInfo().then((info) => {
      if (cancelled) return;
      setClientIp(info.ip);
      setIspName(info.isp);
      setIspLocation(info.location);
      setNetworkType(info.networkType);
      setLinkSummary(info.linkSummary);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Abort any running speed test cleanly if user navigates away / unmounts
  useEffect(() => {
    return () => {
      try {
        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
      } catch {}
      speedTestEngineInstance.cancel();
    };
  }, []);

  // Update telemetry audio state
  useEffect(() => {
    telemetrySound.enabled = soundEnabled;
  }, [soundEnabled]);

  // GSAP entrance stagger that never traps elements invisible inside nested scroll containers
  useEffect(() => {
    if (!pageContainerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.speedtest-stagger-item',
        { y: 18 },
        {
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
          stagger: 0.05,
          clearProps: 'transform',
        }
      );
    }, pageContainerRef);

    return () => ctx.revert();
  }, []);

  // Convert speed value based on selected unit
  const formatSpeed = (mbps: number): string => {
    if (speedUnit === 'MB/s') {
      return (mbps / 8).toFixed(1);
    }
    if (speedUnit === 'Gbps') {
      return (mbps / 1000).toFixed(2);
    }
    return mbps >= 100 ? mbps.toFixed(0) : mbps.toFixed(1);
  };

  // Convert logarithmic speed to gauge angle (-135deg to +135deg)
  const calculateGaugeAngle = (mbps: number): number => {
    if (mbps <= 0) return -135;
    let normalized = 0;
    if (mbps <= 10) {
      normalized = (mbps / 10) * 0.18;
    } else if (mbps <= 50) {
      normalized = 0.18 + ((mbps - 10) / 40) * 0.22;
    } else if (mbps <= 100) {
      normalized = 0.40 + ((mbps - 50) / 50) * 0.18;
    } else if (mbps <= 500) {
      normalized = 0.58 + ((mbps - 100) / 400) * 0.24;
    } else if (mbps <= 1000) {
      normalized = 0.82 + ((mbps - 500) / 500) * 0.15;
    } else {
      normalized = Math.min(1.0, 0.97 + ((mbps - 1000) / 1000) * 0.03);
    }
    return -135 + normalized * 270;
  };

  // Real-Time Canvas Graph Drawer
  useEffect(() => {
    const canvas = canvasGraphRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;
    const render = () => {
      if (!running) return;
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Draw faint background grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridLines = 4;
      for (let i = 1; i < gridLines; i++) {
        const y = (height / gridLines) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const data = sparklineDataRef.current;
      if (data.length > 1) {
        const maxVal = Math.max(50, ...data) * 1.15;
        const step = width / (data.length - 1);

        // Path creation
        ctx.beginPath();
        ctx.moveTo(0, height - (data[0] / maxVal) * height);
        for (let i = 1; i < data.length; i++) {
          const x = i * step;
          const y = height - (data[i] / maxVal) * (height - 12);
          ctx.lineTo(x, y);
        }

        // Gradient stroke
        const isUploadPhase = phase === 'upload';
        const strokeColor = isUploadPhase ? '#c084fc' : '#38bdf8';
        const glowColor = isUploadPhase ? 'rgba(192, 132, 252, 0.5)' : 'rgba(56, 189, 248, 0.5)';

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Fill under curve
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, isUploadPhase ? 'rgba(192, 132, 252, 0.22)' : 'rgba(56, 189, 248, 0.22)');
        grad.addColorStop(1, 'rgba(8, 8, 10, 0)');
        ctx.fillStyle = grad;
        ctx.fill();

        // Tip circle
        const lastX = width;
        const lastY = height - (data[data.length - 1] / maxVal) * (height - 12);
        ctx.beginPath();
        ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [phase]);

  /**
   * Execute unified precision Ping & Jitter probe via SpeedTestEngine
   */
  const executeCorePingTest = useCallback(
    async (targetServer: SpeedTestServer, signal: AbortSignal) => {
      return speedTestEngineInstance.testPingAndJitter(
        targetServer,
        signal,
        (progress, cur, avg, jit, min, max, lossPct) => {
          if (cur > 0) {
            telemetrySound.playPingTick(cur);
          }
          setLivePing(Math.round(avg));
          setLiveMinPing(Math.round(min));
          setLiveMaxPing(Math.round(max));
          setLiveJitter(Math.round(jit * 10) / 10);
          setLivePacketLoss(lossPct);
          setPhaseProgress(progress);
          setStageText(
            cur > 0
              ? `PING ${targetServer.name}: ${Math.round(cur)}ms (JITTER ${Math.round(jit * 10) / 10}ms)`
              : `PINGING ${targetServer.name}...`
          );
        }
      );
    },
    []
  );

  // Standalone on-demand Ping probe directly from the GSAP Sonar Radar
  const handleSinglePingProbe = async () => {
    if (phase !== 'idle' && phase !== 'complete') return;
    const abortCtrl = new AbortController();
    abortControllerRef.current = abortCtrl;

    setPhase('ping');
    setStageText(`PROBING LATENCY: ${selectedServer.name}`);
    onShowToast(`Sending round-trip packets to ${selectedServer.name}...`);

    try {
      const metrics = await executeCorePingTest(selectedServer, abortCtrl.signal);
      onShowToast(
        `Ping measured: ${metrics.avgPing} ms (Min ${metrics.minPing}ms · Max ${metrics.maxPing}ms · Loss ${metrics.packetLoss}%)`
      );
    } catch (err) {
      if (!abortCtrl.signal.aborted) {
        onShowToast(err instanceof Error ? err.message : 'Ping probe failed.');
      }
    } finally {
      abortControllerRef.current = null;
      setPhase('idle');
      setStageText('READY TO TEST');
    }
  };

  // Handle Starting the Full Speed Test
  const handleStartTest = async () => {
    if (
      speedTestEngineInstance.getIsRunning() ||
      (abortControllerRef.current && phase !== 'idle' && phase !== 'complete')
    ) {
      return;
    }

    const abortCtrl = new AbortController();
    abortControllerRef.current = abortCtrl;
    const signal = abortCtrl.signal;

    setPhase('server-select');
    setLiveDownload(0);
    setPeakDownload(0);
    setLiveUpload(0);
    setPeakUpload(0);
    setLivePing(0);
    setLiveMinPing(0);
    setLiveMaxPing(0);
    setLiveDownloadPing(0);
    setLiveUploadPing(0);
    setLiveJitter(0);
    setLivePacketLoss(0);
    sparklineDataRef.current = [];
    currentSpeedRef.current = 0;

    telemetrySound.playStart();

    try {
      // Phase 1: Use explicitly chosen server or auto-select lowest latency node
      let activeServer = selectedServer || SPEED_TEST_SERVERS[0];
      if (autoSelectNode) {
        onShowToast('Finding lowest latency target node...');
        try {
          const found = await speedTestEngineInstance.findClosestServer(signal, (srv, lat) => {
            if (srv && srv.name) {
              setStageText(`PROBING NODE: ${srv.name} (${lat}ms)`);
              setSelectedServer(srv);
            }
          });
          if (found?.server?.name) {
            activeServer = found.server;
          }
        } catch {
          if (signal.aborted) return;
          activeServer = selectedServer || SPEED_TEST_SERVERS[0];
        }
      } else {
        onShowToast(`Testing against selected node: ${activeServer.name}`);
      }

      if (signal.aborted) return;
      setSelectedServer(activeServer);
      setStageText(`LOCKED: ${activeServer.name} (${autoSelectNode ? 'AUTO' : 'MANUAL'})`);
      await new Promise((r) => setTimeout(r, 150));

      if (signal.aborted) return;

      // Phase 2: Core Ping & Latency Testing
      setPhase('ping');
      setStageText(`MEASURING ROUND-TRIP LATENCY & JITTER · ${activeServer.name}`);
      telemetrySound.playPhaseSwitch();

      const pingMetrics = await executeCorePingTest(activeServer, signal);
      if (signal.aborted) return;

      // Phase 3: Multi-Thread Download Speed
      setPhase('download');
      setPhaseProgress(0);
      setActiveThreads(4);
      setStageText('OPENING 4 PARALLEL DOWNLOAD STREAMS...');
      telemetrySound.playPhaseSwitch();

      const downloadResults = await speedTestEngineInstance.testMultiThreadDownload(
        activeServer,
        signal,
        (sub) => {
          setPhaseProgress(sub.progress);
          setLiveDownload(sub.currentMbps);
          setPeakDownload(sub.peakMbps);
          if (sub.loadedPing > 0) setLiveDownloadPing(sub.loadedPing);
          sparklineDataRef.current = sub.sparkline;
          currentSpeedRef.current = sub.currentMbps;
          setStageText(
            sub.isRamping
              ? `RAMPING DOWNSTREAM: ${sub.currentMbps.toFixed(1)} Mbps`
              : `STEADY-STATE DOWNLOAD: ${sub.currentMbps.toFixed(1)} Mbps (4 THREADS)`
          );
        }
      );
      if (signal.aborted) return;

      // Phase 4: Multi-Thread Upload Speed (XHR upload progress)
      setPhase('upload');
      setPhaseProgress(0);
      setStageText('OPENING 4 PARALLEL UPLOAD STREAMS...');
      telemetrySound.playPhaseSwitch();

      const uploadResults = await speedTestEngineInstance.testMultiThreadUpload(
        activeServer,
        signal,
        (sub) => {
          setPhaseProgress(sub.progress);
          setLiveUpload(sub.currentMbps);
          setPeakUpload(sub.peakMbps);
          if (sub.loadedPing > 0) setLiveUploadPing(sub.loadedPing);
          sparklineDataRef.current = sub.sparkline;
          currentSpeedRef.current = sub.currentMbps;
          setStageText(
            sub.isRamping
              ? `RAMPING UPSTREAM: ${sub.currentMbps.toFixed(1)} Mbps`
              : `STEADY-STATE UPLOAD: ${sub.currentMbps.toFixed(1)} Mbps (4 THREADS)`
          );
        }
      );
      if (signal.aborted) return;

      // Phase 5: Test Completion
      setPhase('complete');
      setStageText(`COMPLETED · ${activeServer.name}`);
      telemetrySound.playComplete();

      const netInfo = await speedTestEngineInstance.getClientNetworkInfo();
      setClientIp(netInfo.ip);
      setIspName(netInfo.isp);
      setIspLocation(netInfo.location);
      setNetworkType(netInfo.networkType);
      setLinkSummary(netInfo.linkSummary);

      const finalResult: SpeedTestResult = {
        id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
        downloadMbps: Math.round(downloadResults.steadyStateMbps * 10) / 10,
        peakDownloadMbps: Math.round(downloadResults.peakMbps * 10) / 10,
        uploadMbps: Math.round(uploadResults.steadyStateMbps * 10) / 10,
        peakUploadMbps: Math.round(uploadResults.peakMbps * 10) / 10,
        pingMs: pingMetrics.avgPing,
        minPingMs: pingMetrics.minPing,
        maxPingMs: pingMetrics.maxPing,
        downloadPingMs: downloadResults.loadedPing || pingMetrics.avgPing,
        uploadPingMs: uploadResults.loadedPing || pingMetrics.avgPing,
        jitterMs: pingMetrics.jitter,
        packetLoss: pingMetrics.packetLoss,
        serverName: activeServer.name,
        serverLocation: activeServer.location,
        ispName: netInfo.isp,
        clientIp: netInfo.ip,
        networkType: netInfo.networkType,
      };

      setLatestResult(finalResult);
      setLiveDownload(finalResult.downloadMbps);
      setPeakDownload(finalResult.peakDownloadMbps);
      setLiveUpload(finalResult.uploadMbps);
      setPeakUpload(finalResult.peakUploadMbps);
      setLivePing(finalResult.pingMs);
      setLiveMinPing(finalResult.minPingMs || finalResult.pingMs);
      setLiveMaxPing(finalResult.maxPingMs || finalResult.pingMs);
      setLiveDownloadPing(finalResult.downloadPingMs);
      setLiveUploadPing(finalResult.uploadPingMs);
      setLiveJitter(finalResult.jitterMs);
      setLivePacketLoss(finalResult.packetLoss);

      setHistory((prev) => {
        const updatedHistory = [finalResult, ...prev.slice(0, 19)];
        try {
          localStorage.setItem('prince_speedtest_history', JSON.stringify(updatedHistory));
        } catch {}
        return updatedHistory;
      });

      onShowToast(
        `Test finished: ${finalResult.downloadMbps} Mbps Down / ${finalResult.uploadMbps} Mbps Up!`
      );
    } catch (err: unknown) {
      const errName = err instanceof Error ? err.name : '';
      const errMsg = err instanceof Error ? err.message : '';
      const isCancelled =
        errName === 'AbortError' || errMsg === 'Test cancelled' || signal.aborted;
      if (!isCancelled && onShowToast) {
        onShowToast(`Test interrupted: ${errMsg || 'Check network connection'}`);
      }
      setPhase('idle');
      setStageText('READY TO TEST');
    } finally {
      abortControllerRef.current = null;
    }
  };

  // Cancel running test
  const handleCancelTest = (e?: React.MouseEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    } catch {}
    try {
      speedTestEngineInstance.cancel();
    } catch {}
    setPhase('idle');
    setStageText('READY TO TEST');
    onShowToast('Speed test stopped.');
  };

  // Auto-Select Lowest Latency Server
  const handleAutoSelectServer = async () => {
    setIsAutoSelectingServer(true);
    setAutoSelectNode(true);
    onShowToast('Benchmarking latency across reachable endpoints...');

    const ctrl = new AbortController();
    try {
      const { server, latencyMs } = await speedTestEngineInstance.findClosestServer(ctrl.signal);
      setSelectedServer(server);
      onShowToast(
        latencyMs > 0
          ? `Optimal node locked: ${server.name} (${latencyMs}ms)`
          : `Defaulted to ${server.name}`
      );
    } catch {
      onShowToast('Unable to probe nodes right now.');
    } finally {
      setIsAutoSelectingServer(false);
    }
  };

  // Copy shareable summary text to clipboard
  const handleShareResult = () => {
    if (!latestResult) {
      onShowToast('Run a speed test first to share results!');
      return;
    }
    const summary = `⚡ Prince Bhakta WiFi Speedtest:
• Download: ${latestResult.downloadMbps} Mbps (Peak: ${latestResult.peakDownloadMbps} Mbps)
• Upload: ${latestResult.uploadMbps} Mbps (Peak: ${latestResult.peakUploadMbps} Mbps)
• Latency: ${latestResult.pingMs} ms (Loaded Down: ${latestResult.downloadPingMs} ms / Up: ${latestResult.uploadPingMs} ms)
• Jitter: ${latestResult.jitterMs} ms | Loss: ${latestResult.packetLoss}%
• Server: ${latestResult.serverName} (${latestResult.serverLocation})
• ISP: ${latestResult.ispName}
Tested at: ${new Date(latestResult.timestamp).toLocaleString()}`;

    navigator.clipboard.writeText(summary);
    onShowToast('Result summary copied to clipboard!');
  };

  // Clear past history
  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('prince_speedtest_history');
    } catch {}
    onShowToast('Speed test history cleared.');
  };

  // Current active speed to show in tachometer center
  const displaySpeed =
    phase === 'download'
      ? liveDownload
      : phase === 'upload'
      ? liveUpload
      : phase === 'complete' && latestResult
      ? latestResult.downloadMbps
      : 0;

  const currentGaugeAngle = calculateGaugeAngle(displaySpeed);

  // Speed rating assessment
  const getNetworkQuality = (down: number, ping: number, hasResult: boolean) => {
    if (!hasResult && down === 0) {
      return {
        badge: 'READY TO BENCHMARK',
        color: 'text-[#818cf8]',
        bg: 'bg-[#818cf8]/10 border-[#818cf8]/30',
        desc: 'Press GO to run live multi-thread download, upload, idle ping, jitter, and loaded bufferbloat latency diagnostics.',
      };
    }
    if (down >= 300 && ping <= 25) {
      return {
        badge: 'ULTRA-GIGABIT EXCELLENT',
        color: 'text-[#10b981]',
        bg: 'bg-[#10b981]/10 border-[#10b981]/30',
        desc: 'Ideal for 8K HDR streaming, competitive esports, heavy FiveM game server hosting, and simultaneous multi-device transfers.',
      };
    }
    if (down >= 100 && ping <= 45) {
      return {
        badge: 'HIGH-SPEED BROADBAND',
        color: 'text-[#38bdf8]',
        bg: 'bg-[#38bdf8]/10 border-[#38bdf8]/30',
        desc: 'Seamless 4K video playback, low-latency multiplayer matchmaking, and stable 60fps livestreaming.',
      };
    }
    if (down >= 30) {
      return {
        badge: 'STANDARD BROADBAND',
        color: 'text-[#f59e0b]',
        bg: 'bg-[#f59e0b]/10 border-[#f59e0b]/30',
        desc: 'Reliable for 1080p video calls, remote development workflows, web browsing, and regular cloud backups.',
      };
    }
    return {
      badge: 'LIMITED BANDWIDTH',
      color: 'text-[#ef4444]',
      bg: 'bg-[#ef4444]/10 border-[#ef4444]/30',
      desc: 'Sufficient for messaging and light browsing. Latency-sensitive or high-bitrate tasks may experience congestion.',
    };
  };

  const quality = getNetworkQuality(
    latestResult ? latestResult.downloadMbps : liveDownload,
    latestResult ? latestResult.pingMs : livePing,
    Boolean(latestResult) || liveDownload > 0
  );

  return (
    <div
      ref={pageContainerRef}
      className="w-full min-h-screen bg-[#08080a] text-neutral-100 px-4 md:px-8 py-8 max-w-[1440px] mx-auto flex flex-col gap-8"
    >
      {/* 1. Page Header (Stagger Item 1) */}
      <div className="speedtest-stagger-item flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#818cf8] mb-1 uppercase tracking-widest">
            <span className="material-symbols-outlined text-[16px] animate-pulse text-[#38bdf8]">
              wifi_tethering
            </span>
            <span>{speedTestPage.eyebrowLeft}</span>
            <span className="text-white/30">/</span>
            <span>{speedTestPage.eyebrowRight}</span>
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-extrabold uppercase tracking-tight text-white flex items-center gap-3 flex-wrap">
            <span>{speedTestPage.titleMain}</span>
            <span className="text-[#38bdf8]">{speedTestPage.titleHighlight}</span>
          </h1>
          <p className="text-xs md:text-sm text-[#94a3b8] mt-1 max-w-2xl font-mono">
            {speedTestPage.subtitle}
          </p>
        </div>

        {/* Global Controls: Audio, Units & Theme Toggle */}
        <div className="flex items-center gap-3 font-mono text-xs">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-3 py-2 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
              soundEnabled
                ? 'bg-[#181824] border-[#818cf8]/40 text-[#818cf8]'
                : 'bg-[#0f0f14] border-white/10 text-neutral-400 hover:text-white'
            }`}
            title="Toggle synthesized telemetry audio"
          >
            <span className="material-symbols-outlined text-[16px]">
              {soundEnabled ? 'volume_up' : 'volume_off'}
            </span>
            <span className="hidden sm:inline">{soundEnabled ? 'Audio ON' : 'Audio Muted'}</span>
          </button>

          {/* Unit Toggle */}
          <div className="flex items-center bg-[#121218] border border-white/[0.08] rounded-lg p-0.5">
            {(['Mbps', 'MB/s', 'Gbps'] as const).map((unit) => (
              <button
                key={unit}
                onClick={() => setSpeedUnit(unit)}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                  speedUnit === unit
                    ? 'bg-[#38bdf8] text-black shadow-sm'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="relative inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-mono transition-colors cursor-pointer ${
              theme === 'light'
                ? 'bg-white/10 hover:bg-white/20 text-white'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
            }"
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            <span className="absolute -inset-0 rounded-full bg-neutral-300 opacity-20 transition-opacity duration-200" />
            <span className="w-3 h-3 rounded-full bg-white transition-transform duration-200 ${
              theme === 'light' ? 'translate-x-5' : 'translate-x-0'
            }"></span>
          </button>
        </div>
      </div>

      {/* 2. Network Interface & Client Diagnostic Bar (Stagger Items 2-5) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Network Interface Card */}
        <div className="speedtest-stagger-item p-4 rounded-xl bg-[#0d0d14]/90 border border-white/[0.08] backdrop-blur-md flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#38bdf8]/10 border border-[#38bdf8]/30 flex items-center justify-center text-[#38bdf8] shrink-0">
            <span className="material-symbols-outlined text-[22px]">wifi</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-mono uppercase text-[#94a3b8] tracking-wider">
              Network Interface
            </span>
            <span className="text-xs font-semibold text-white truncate font-mono">
              {networkType}
            </span>
            <div className="flex items-center gap-1 mt-1 text-[10px] text-[#10b981] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping" />
              <span className="truncate">{linkSummary}</span>
            </div>
          </div>
        </div>

        {/* Client ISP Card */}
        <div className="speedtest-stagger-item p-4 rounded-xl bg-[#0d0d14]/90 border border-white/[0.08] backdrop-blur-md flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#818cf8]/10 border border-[#818cf8]/30 flex items-center justify-center text-[#818cf8] shrink-0">
            <span className="material-symbols-outlined text-[22px]">hub</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-mono uppercase text-[#94a3b8] tracking-wider">
              Service Provider (ISP)
            </span>
            <span className="text-xs font-semibold text-white truncate font-mono">
              {ispName}
            </span>
            <span className="text-[10px] text-[#94a3b8] font-mono mt-0.5 truncate">
              {ispLocation}
            </span>
          </div>
        </div>

        {/* Client Public IP Card */}
        <div className="speedtest-stagger-item p-4 rounded-xl bg-[#0d0d14]/90 border border-white/[0.08] backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#a855f7]/10 border border-[#a855f7]/30 flex items-center justify-center text-[#a855f7] shrink-0">
              <span className="material-symbols-outlined text-[22px]">public</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-mono uppercase text-[#94a3b8] tracking-wider">
                Client IP Address
              </span>
              <span className="text-xs font-semibold text-white truncate font-mono">
                {hideIp ? maskIpAddress(clientIp) : clientIp}
              </span>
              <span className="text-[10px] text-[#94a3b8] font-mono mt-0.5">
                Observed HTTP Connection
              </span>
            </div>
          </div>
          <button
            onClick={() => setHideIp(!hideIp)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
            title={hideIp ? 'Reveal IP' : 'Mask IP for privacy'}
          >
            <span className="material-symbols-outlined text-[16px]">
              {hideIp ? 'visibility' : 'visibility_off'}
            </span>
          </button>
        </div>

        {/* Target Server Node Card */}
        <div className="speedtest-stagger-item p-4 rounded-xl bg-[#0d0d14]/90 border border-white/[0.08] backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#10b981]/10 border border-[#10b981]/30 flex items-center justify-center text-lg shrink-0">
              {selectedServer.flag}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-mono uppercase text-[#94a3b8] tracking-wider">
                Target Node ({selectedServer.location})
              </span>
              <span className="text-xs font-semibold text-white truncate font-mono">
                {selectedServer.name}
              </span>
              <span className="text-[10px] text-[#10b981] font-mono mt-0.5">
                {autoSelectNode ? 'Auto-Selected Fastest' : 'Manual Override Active'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1 shrink-0">
            <button
              onClick={() => setServerPickerOpen(!serverPickerOpen)}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded text-[10px] font-mono transition-colors cursor-pointer"
            >
              Change
            </button>
            <button
              onClick={handleAutoSelectServer}
              disabled={isAutoSelectingServer || (phase !== 'idle' && phase !== 'complete')}
              className="text-[9px] font-mono text-[#38bdf8] hover:underline disabled:opacity-50 cursor-pointer"
              title="Ping reachable nodes to lock lowest latency"
            >
              {isAutoSelectingServer ? 'Pinging...' : 'Auto'}
            </button>
          </div>
        </div>
      </div>

      {/* Server Picker Dropdown Modal */}
      <AnimatePresence>
        {serverPickerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-5 rounded-xl bg-[#101018] border border-[#38bdf8]/40 shadow-2xl flex flex-col gap-4 z-30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#38bdf8]">dns</span>
                <span className="font-mono text-sm font-bold uppercase text-white">
                  Select Speed Test Target Node
                </span>
              </div>
              <button
                onClick={() => setServerPickerOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {SPEED_TEST_SERVERS.map((srv) => (
                <button
                  key={srv.id}
                  onClick={() => {
                    setSelectedServer(srv);
                    setAutoSelectNode(false);
                    setServerPickerOpen(false);
                    onShowToast(`Locked target node to ${srv.name}`);
                  }}
                  className={`p-3 rounded-lg border text-left transition-all flex items-start gap-3 cursor-pointer ${
                    selectedServer.id === srv.id
                      ? 'bg-[#1e1b4b] border-[#818cf8] text-white shadow-[0_0_15px_rgba(129,140,248,0.2)]'
                      : 'bg-[#14141e] border-white/[0.08] hover:border-white/20 text-[#cbd5e1]'
                  }`}
                >
                  <span className="text-2xl">{srv.flag}</span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono text-xs font-bold text-white truncate">
                      {srv.location}
                    </span>
                    <span className="text-[11px] text-[#94a3b8] truncate">{srv.name}</span>
                    <span className="text-[10px] font-mono text-[#818cf8] mt-1">
                      Distance: ~{srv.distanceKm} km
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Speedtest Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Center Zone: Tachometer Speed Dial (Stagger Item 6) */}
        <div className="speedtest-stagger-item lg:col-span-7 flex flex-col items-center justify-center p-6 md:p-10 rounded-2xl bg-[#0b0b12]/95 border border-white/[0.08] backdrop-blur-xl relative overflow-hidden shadow-[0_10px_50px_rgba(0,0,0,0.5)]">
          {/* Subtle Ambient Radial Backlight */}
          <div
            className={`absolute w-96 h-96 rounded-full blur-[110px] pointer-events-none transition-all duration-700 -z-10 ${
              phase === 'download'
                ? 'bg-[#38bdf8]/15'
                : phase === 'upload'
                ? 'bg-[#c084fc]/15'
                : phase === 'complete'
                ? 'bg-[#10b981]/15'
                : 'bg-[#818cf8]/10'
            }`}
          />

          {/* Status Header Badge + Phase Progress Bar */}
          <div className="w-full max-w-md flex flex-col items-center gap-2 mb-6 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  phase === 'idle'
                    ? 'bg-neutral-500'
                    : phase === 'complete'
                    ? 'bg-[#10b981]'
                    : 'bg-[#38bdf8] animate-ping'
                }`}
              />
              <span className="uppercase tracking-widest text-[#94a3b8] text-center">
                {stageText}
              </span>
            </div>
            {(phase === 'ping' || phase === 'download' || phase === 'upload') && (
              <div className="w-48 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    phase === 'upload'
                      ? 'bg-[#c084fc]'
                      : phase === 'ping'
                      ? 'bg-[#10b981]'
                      : 'bg-[#38bdf8]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(4, Math.round(phaseProgress * 100)))}%` }}
                />
              </div>
            )}
          </div>

          {/* Central Circular Gauge / Tachometer */}
          <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center">
            {/* SVG Background Track & Ticks */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none transform -rotate-90"
              viewBox="0 0 300 300"
            >
              <defs>
                <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="60%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
                <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Inactive Outer Track Arc (270 degrees) */}
              <circle
                cx="150"
                cy="150"
                r="120"
                fill="none"
                stroke="rgba(255, 255, 255, 0.06)"
                strokeWidth="12"
                strokeDasharray={`${2 * Math.PI * 120 * 0.75} ${2 * Math.PI * 120 * 0.25}`}
                strokeDashoffset={`${-2 * Math.PI * 120 * 0.125}`}
                strokeLinecap="round"
              />

              {/* Active Progress Arc */}
              <circle
                cx="150"
                cy="150"
                r="120"
                fill="none"
                stroke={
                  phase === 'upload'
                    ? '#c084fc'
                    : phase === 'complete'
                    ? '#10b981'
                    : 'url(#gaugeGradient)'
                }
                strokeWidth="14"
                strokeDasharray={`${2 * Math.PI * 120 * 0.75} ${2 * Math.PI * 120 * 0.25}`}
                strokeDashoffset={`${
                  2 * Math.PI * 120 * 0.75 * (1 - Math.max(0.01, (currentGaugeAngle + 135) / 270)) -
                  2 * Math.PI * 120 * 0.125
                }`}
                strokeLinecap="round"
                filter="url(#glowFilter)"
                className="transition-all duration-150 ease-out"
              />
            </svg>

            {/* Gauge Number Tick Marks */}
            <div className="absolute inset-0 pointer-events-none text-[10px] font-mono text-[#94a3b8] select-none">
              <span className="absolute bottom-8 left-12">0</span>
              <span className="absolute top-36 left-4">10</span>
              <span className="absolute top-16 left-12">50</span>
              <span className="absolute top-5 left-1/2 -translate-x-1/2">100</span>
              <span className="absolute top-16 right-12">250</span>
              <span className="absolute top-36 right-4">500</span>
              <span className="absolute bottom-8 right-12">1000+</span>
            </div>

            {/* Needle Gauge Pointer */}
            <div
              className="absolute w-full h-full pointer-events-none flex items-center justify-center transition-transform duration-100 ease-out z-10"
              style={{
                transform: `rotate(${currentGaugeAngle}deg)`,
              }}
            >
              <div className="w-1 h-36 bg-gradient-to-t from-transparent via-[#38bdf8] to-white rounded-full -translate-y-18 shadow-[0_0_12px_#38bdf8]" />
            </div>

            {/* Center Dial Hub: Iconic "GO" or Dynamic Readout */}
            <div className="relative z-20 flex flex-col items-center justify-center w-44 h-44 md:w-56 md:h-56 rounded-full bg-[#0d0d16] border border-white/[0.12] shadow-[inset_0_4px_25px_rgba(0,0,0,0.8),0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-xl">
              {phase === 'idle' || phase === 'complete' ? (
                /* Iconic "GO" Button */
                <button
                  type="button"
                  onClick={handleStartTest}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#38bdf8] to-[#63b3ed] text-white font-medium rounded-lg transition-all hover:shadow-[0_0_25px_rgba(56,189,248,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[14px] mr-1">play_arrow</span>
                  Start Speed Test
                </button>
              ) : phase === 'server-select' ? (
                /* Finding Closest Last-Mile Server */
                <div className="relative flex flex-col items-center justify-center text-center w-full h-full px-3">
                  <span className="absolute w-28 h-28 rounded-full border border-[#818cf8]/40 animate-[radarSweep_2s_linear_infinite] pointer-events-none" />
                  <span className="absolute w-20 h-20 rounded-full border-2 border-[#38bdf8] animate-[sonarRipple_1.4s_ease-out_infinite] pointer-events-none" />

                  <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-widest text-[#38bdf8] z-10 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-ping" />
                    <span>LAST-MILE PROBE</span>
                  </div>

                  <span className="material-symbols-outlined text-3xl text-[#38bdf8] animate-pulse z-10">
                    travel_explore
                  </span>

                  <span className="font-mono text-xs font-bold text-white uppercase tracking-tight mt-1 truncate max-w-[170px] z-10">
                    {selectedServer.name}
                  </span>

                  <span className="text-[10px] font-mono text-[#94a3b8] z-10 mt-0.5">
                    Selecting nearest node...
                  </span>

                  <button
                    onClick={handleCancelTest}
                    className="mt-2.5 px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1 z-10"
                  >
                    <span className="material-symbols-outlined text-[12px]">stop</span>
                    <span>Cancel</span>
                  </button>
                </div>
              ) : phase === 'ping' ? (
                /* Active Ping Latency Sonar Pulse in Dial */
                <div className="relative flex flex-col items-center justify-center text-center w-full h-full">
                  <span className="absolute w-20 h-20 rounded-full border-2 border-[#10b981] animate-[sonarRipple_1.2s_ease-out_infinite] pointer-events-none" />
                  <span className="absolute w-20 h-20 rounded-full border border-[#38bdf8] animate-[sonarRipple_1.2s_ease-out_0.4s_infinite] pointer-events-none" />

                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#10b981] z-10">
                    <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
                    <span>LATENCY PROBE</span>
                  </div>

                  <div className="font-display text-4xl md:text-6xl font-black tracking-tight text-white my-1 tabular-nums z-10 flex items-baseline gap-1">
                    <span>{livePing > 0 ? livePing : '...'}</span>
                    <span className="text-lg font-mono text-[#10b981]">ms</span>
                  </div>

                  <div className="text-[11px] font-mono text-[#94a3b8] z-10">
                    Jitter: {liveJitter > 0 ? `${liveJitter}ms` : 'Probing...'}
                  </div>

                  <button
                    onClick={handleCancelTest}
                    className="mt-2.5 px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1 z-10"
                  >
                    <span className="material-symbols-outlined text-[12px]">stop</span>
                    <span>Cancel</span>
                  </button>
                </div>
              ) : (
                /* Active Speed Readout */
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#94a3b8]">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        phase === 'download'
                          ? 'bg-[#38bdf8] animate-pulse'
                          : 'bg-[#c084fc] animate-pulse'
                      }`}
                    />
                    <span>{phase}</span>
                    <span className="text-white/30">·</span>
                    <span className="text-[9px] text-[#38bdf8]">4 THREADS</span>
                  </div>

                  <div className="font-display text-4xl md:text-6xl font-black tracking-tight text-white my-1 tabular-nums">
                    {formatSpeed(displaySpeed)}
                  </div>

                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#38bdf8]">
                    {speedUnit}
                  </div>

                  <div className="text-[9px] font-mono text-[#10b981] mt-1 bg-[#10b981]/10 px-2 py-0.5 rounded-full border border-[#10b981]/20">
                    STEADY STATE CALIBRATED
                  </div>

                  <button
                    onClick={handleCancelTest}
                    className="mt-2.5 px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[12px]">stop</span>
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Simplified Speed Test Progress Display */}
          {/* Speed Progress Bar Center */}
          <div className="relative w-24 h-24 md:w-32 md:h-32 flex items-center justify-center mb-4">
            <div className="w-full h-full rounded-full bg-[#0d0d16] border border-white/[0.08]">
              <div
                className={`h-full rounded-t-full ${
                  phase === 'download'
                    ? 'bg-gradient-to-b from-[#38bdf8] via-[#63b3ed] to-[#a5f3fc]'
                  : phase === 'upload'
                    ? 'bg-gradient-to-b from-[#c084fc] via-[#e9d8fd] to-[#f5d0fe]'
                  : phase === 'complete'
                    ? 'bg-gradient-to-b from-[#10b981] via-[#34d399] to-[#a7f3d0]'
                  : 'bg-neutral-600'
                }`}
                style={{ width: `${Math.min(100, Math.max(4, Math.round(phaseProgress * 100)))}%` }}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(phaseProgress * 100)}
              />
            </div>
            <span className="text-[10px] font-mono text-[#64748b]">{Math.round(phaseProgress * 100)}%</span>
          </div>

          {/* Center Readout */}
          <div className="text-center">
            <div className="font-mono text-sm text-[#7f8c8d] uppercase tracking-wider mb-1">
              {phase === 'idle' ? 'Ready' : phase === 'complete' ? 'Complete' : phase}
            </div>
            <div className="font-display text-3xl md:text-5xl font-black tracking-tight text-white my-2 tabular-nums">
              {formatSpeed(displaySpeed)}
            </div>
            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#38bdf8]">
              {speedUnit}
            </div>
            <div className="text-[9px] font-mono text-[#10b981] mt-1 bg-[#10b981]/10 px-2 py-0.5 rounded-full border border-[#10b981]/20">
              STEADY STATE CALIBRATED
            </div>
          </div>

          {/* Test Control Buttons */}
          <div className="flex justify-center gap-3 mt-4">
            {phase === 'idle' || phase === 'complete' ? (
              <button
                type="button"
                onClick={handleStartTest}
                className="flex-1 py-2.5 bg-gradient-to-r from-[#38bdf8] to-[#63b3ed] text-white font-medium rounded-lg transition-all hover:shadow-[0_0_25px_rgba(56,189,248,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={speedTestEngineInstance.getIsRunning()}
                title="Start Speed Test"
              >
                <span className="material-symbols-outlined text-[14px] mr-1">play_arrow</span>
                Start Speed Test
              </button>
            ) : phase === 'server-select' ? (
              <button
                onClick={handleCancelTest}
                className="flex-1 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1"
                title="Cancel server selection"
              >
                <span className="material-symbols-outlined text-[12px]">stop</span>
                Cancel
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCancelTest}
                  className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-50"
                  title="Cancel test"
                  disabled={phase === 'idle' || phase === 'complete'}
                >
                  <span className="material-symbols-outlined text-[12px]">stop</span>
                  Cancel
                </button>
                <button
                  onClick={handleSinglePingProbe}
                  disabled={phase !== 'idle' && phase !== 'complete'}
                  className="py-1.5 px-3 bg-[#818cf8]/15 hover:bg-[#818cf8]/25 text-[#818cf8] border border-[#818cf8]/30 rounded-lg text-[10px] font-mono transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-40"
                  title="Core ping test"
                >
                  <span className="material-symbols-outlined text-[12px]">refresh</span>
                  Ping Probe
                </button>
              </div>
            )}
          </div>

          {/* Real-time Oscilloscope Spline Graph */}
          <div className="w-full mt-6 pt-4 border-t border-white/[0.08] flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#94a3b8]">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">show_chart</span>
                <span>REAL-TIME THROUGHPUT OSCILLOSCOPE</span>
              </span>
              <span className="text-[#38bdf8] font-bold">
                {phase !== 'idle' ? `${formatSpeed(displaySpeed)} ${speedUnit}` : 'STABLE'}
              </span>
            </div>
            <div className="w-full h-20 bg-[#060609] rounded-lg border border-white/[0.06] overflow-hidden relative">
              <canvas
                ref={canvasGraphRef}
                width={600}
                height={80}
                className="w-full h-full block"
              />
            </div>
          </div>
        </div>

        {/* Right Zone: Primary Metric Readouts & Latency Radar Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Main Download & Upload Cards (Stagger Items 7 & 8) */}
          <div className="grid grid-cols-2 gap-4">
            {/* Download Card */}
            <div
              className={`speedtest-stagger-item p-5 rounded-2xl bg-[#0b0b12] border transition-all duration-300 relative overflow-hidden ${
                phase === 'download'
                  ? 'border-[#38bdf8] shadow-[0_0_30px_rgba(56,189,248,0.25)]'
                  : 'border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between text-[#38bdf8] mb-2">
                <span className="text-xs font-mono uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  <span>DOWNLOAD</span>
                </span>
                {phase === 'download' && (
                  <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-ping" />
                )}
              </div>

              <div className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight tabular-nums">
                {phase === 'idle'
                  ? '---'
                  : formatSpeed(phase === 'download' ? liveDownload : latestResult?.downloadMbps || liveDownload)}
              </div>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/[0.06] text-[11px] font-mono text-[#94a3b8]">
                <span>Peak: {formatSpeed(peakDownload)}</span>
                <span className="text-white/60">{speedUnit}</span>
              </div>
            </div>

            {/* Upload Card */}
            <div
              className={`speedtest-stagger-item p-5 rounded-2xl bg-[#0b0b12] border transition-all duration-300 relative overflow-hidden ${
                phase === 'upload'
                  ? 'border-[#c084fc] shadow-[0_0_30px_rgba(192,132,252,0.25)]'
                  : 'border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between text-[#c084fc] mb-2">
                <span className="text-xs font-mono uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">upload</span>
                  <span>UPLOAD</span>
                </span>
                {phase === 'upload' && (
                  <span className="w-2 h-2 rounded-full bg-[#c084fc] animate-ping" />
                )}
              </div>

              <div className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight tabular-nums">
                {phase === 'idle' || phase === 'download'
                  ? '---'
                  : formatSpeed(phase === 'upload' ? liveUpload : latestResult?.uploadMbps || liveUpload)}
              </div>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/[0.06] text-[11px] font-mono text-[#94a3b8]">
                <span>Peak: {formatSpeed(peakUpload)}</span>
                <span className="text-white/60">{speedUnit}</span>
              </div>
            </div>
          </div>

          {/* Detailed Latency & Bufferbloat HUD with GSAP Sonar Radar (Stagger Item 9) */}
          <div className="speedtest-stagger-item p-5 rounded-2xl bg-[#0b0b12] border border-white/[0.08] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-[#94a3b8] tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#818cf8]">timer</span>
                <span>Latency &amp; Stability Breakdown</span>
              </span>
              <button
                onClick={handleSinglePingProbe}
                disabled={phase !== 'idle' && phase !== 'complete'}
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#818cf8]/15 hover:bg-[#818cf8]/25 text-[#818cf8] border border-[#818cf8]/30 transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1"
                title="Execute core ping test"
              >
                <span className="material-symbols-outlined text-[12px]">refresh</span>
                <span>Ping Probe</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
              {/* Avg Ping */}
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="text-[9px] font-mono uppercase text-[#94a3b8] block">
                  Avg Latency
                </span>
                <span className="font-display text-lg font-bold text-white mt-0.5 block">
                  {livePing > 0 ? `${livePing} ms` : '---'}
                </span>
                <span className="text-[9px] font-mono text-[#10b981] mt-0.5 block">
                  {livePing > 0 ? (livePing <= 20 ? 'Competitive' : 'Optimal') : 'Standby'}
                </span>
              </div>

              {/* Min Ping */}
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="text-[9px] font-mono uppercase text-[#94a3b8] block">
                  Min Ping
                </span>
                <span className="font-display text-lg font-bold text-[#10b981] mt-0.5 block">
                  {liveMinPing > 0 ? `${liveMinPing} ms` : '---'}
                </span>
                <span className="text-[9px] font-mono text-[#94a3b8] mt-0.5 block">
                  Best RTT
                </span>
              </div>

              {/* Max Ping */}
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="text-[9px] font-mono uppercase text-[#94a3b8] block">
                  Max Ping
                </span>
                <span className="font-display text-lg font-bold text-[#f59e0b] mt-0.5 block">
                  {liveMaxPing > 0 ? `${liveMaxPing} ms` : '---'}
                </span>
                <span className="text-[9px] font-mono text-[#94a3b8] mt-0.5 block">
                  Peak RTT
                </span>
              </div>

              {/* Loaded Download Ping */}
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="text-[9px] font-mono uppercase text-[#94a3b8] block">
                  Down Ping
                </span>
                <span className="font-display text-lg font-bold text-[#38bdf8] mt-0.5 block">
                  {liveDownloadPing > 0 ? `${liveDownloadPing} ms` : '---'}
                </span>
                <span className="text-[9px] font-mono text-[#94a3b8] mt-0.5 block">
                  Loaded
                </span>
              </div>

              {/* Loaded Upload Ping */}
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <span className="text-[9px] font-mono uppercase text-[#94a3b8] block">
                  Up Ping
                </span>
                <span className="font-display text-lg font-bold text-[#c084fc] mt-0.5 block">
                  {liveUploadPing > 0 ? `${liveUploadPing} ms` : '---'}
                </span>
                <span className="text-[9px] font-mono text-[#94a3b8] mt-0.5 block">
                  Loaded
                </span>
              </div>
            </div>

            {/* Jitter & Packet Loss Bar */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#94a3b8]">Jitter Variance:</span>
                <span className="font-bold text-white">
                  {liveJitter > 0 ? `${liveJitter} ms` : '---'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#94a3b8]">Packet Loss:</span>
                <span className="font-bold text-[#10b981]">
                  {livePacketLoss > 0 ? `${livePacketLoss}%` : '0.0%'}
                </span>
              </div>
            </div>

            {/* GSAP-Driven Sonar Radar & Round-Trip Packet Waveguide Component */}
            <PingAnimation
              currentPingMs={livePing}
              jitterMs={liveJitter}
              packetLossPct={livePacketLoss}
              serverName={selectedServer.name}
              clientIp={hideIp ? maskIpAddress(clientIp) : clientIp}
              isTesting={phase === 'ping'}
              onTriggerPing={handleSinglePingProbe}
            />
          </div>

          {/* Network Capability Assessment Card (Stagger Item 10) */}
          <div className="speedtest-stagger-item p-5 rounded-2xl bg-[#0b0b12] border border-white/[0.08] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-[#94a3b8] tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#10b981]">verified</span>
                <span>Connection Capability Score</span>
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${quality.bg} ${quality.color}`}>
                {quality.badge}
              </span>
            </div>

            <p className="text-xs text-[#94a3b8] leading-relaxed">
              {quality.desc}
            </p>

            {/* Suitability Badges */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-[11px] font-mono">
              <div className="flex items-center gap-2 text-white">
                <span className="material-symbols-outlined text-sm text-[#10b981]">sports_esports</span>
                <span>Esports Ready</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span className="material-symbols-outlined text-sm text-[#10b981]">movie</span>
                <span>4K / 8K Video</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span className="material-symbols-outlined text-sm text-[#10b981]">videocam</span>
                <span>HD Video Calls</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span className="material-symbols-outlined text-sm text-[#10b981]">cloud_sync</span>
                <span>Multi-GB Sync</span>
              </div>
            </div>

            {/* Share / Export Action */}
            {latestResult && (
              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/[0.06]">
                <button
                  onClick={handleShareResult}
                  className="flex-1 py-2 bg-[#818cf8]/15 hover:bg-[#818cf8]/25 text-[#818cf8] border border-[#818cf8]/30 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Copy Result Summary</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Speed Test History Table (Scroll Group with Staggered Items) */}
      <div className="speedtest-scroll-group p-6 rounded-2xl bg-[#0b0b12] border border-white/[0.08] flex flex-col gap-4">
        <div className="speedtest-group-item flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#818cf8]">history</span>
            <span className="font-mono text-sm font-bold uppercase text-white">
              Speed Test Benchmark History
            </span>
            <span className="text-xs font-mono text-[#94a3b8]">({history.length} runs recorded)</span>
          </div>

          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-xs font-mono text-red-400 hover:text-red-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-xs">delete_sweep</span>
              <span>Clear History</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="speedtest-group-item py-8 text-center text-xs font-mono text-[#94a3b8]">
            No previous test records found. Click the "GO" button above to execute your first speed test!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-[#94a3b8] uppercase text-[10px]">
                  <th className="py-3 px-3">Date / Time</th>
                  <th className="py-3 px-3">Download</th>
                  <th className="py-3 px-3">Upload</th>
                  <th className="py-3 px-3">Ping</th>
                  <th className="py-3 px-3">Jitter</th>
                  <th className="py-3 px-3">Server</th>
                  <th className="py-3 px-3">ISP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {history.map((item) => (
                  <tr key={item.id} className="speedtest-group-item hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3 text-neutral-400">
                      {new Date(item.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-3 font-bold text-[#38bdf8]">
                      {item.downloadMbps} Mbps
                    </td>
                    <td className="py-3 px-3 font-bold text-[#c084fc]">
                      {item.uploadMbps} Mbps
                    </td>
                    <td className="py-3 px-3 text-white">
                      {item.pingMs} ms
                    </td>
                    <td className="py-3 px-3 text-neutral-300">
                      {item.jitterMs} ms
                    </td>
                    <td className="py-3 px-3 text-neutral-400 truncate max-w-[160px]">
                      {item.serverName}
                    </td>
                    <td className="py-3 px-3 text-neutral-400 truncate max-w-[140px]">
                      {item.ispName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Developer FAQ & Technical Specs (Scroll Group with Staggered Items) */}
      <div className="speedtest-scroll-group p-6 rounded-2xl bg-[#09090e] border border-white/[0.06] flex flex-col gap-4 text-xs font-mono text-[#94a3b8]">
        <span className="speedtest-group-item font-bold uppercase text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px] text-[#38bdf8]">info</span>
          <span>Technical Architecture &amp; Methodology</span>
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 leading-relaxed">
          <div className="speedtest-group-item">
            <span className="text-white font-bold block mb-1">Multi-Stream Throughput</span>
            <p>
              Tests establish 4 parallel HTTP GET and XHR upload streams against either Direct App Edge or Cloudflare Anycast endpoints, discarding initial TCP slow-start ramp-up for steady-state fiber throughput.
            </p>
          </div>
          <div className="speedtest-group-item">
            <span className="text-white font-bold block mb-1">Bufferbloat &amp; Loaded Ping</span>
            <p>
              Measures latency both during idle network conditions and concurrently during peak download/upload bursts to evaluate real router queue management under heavy load.
            </p>
          </div>
          <div className="speedtest-group-item">
            <span className="text-white font-bold block mb-1">Real Hardware Audio Telemetry</span>
            <p>
              Employs Web Audio API synthesizers to emit harmonic frequency sweeps corresponding to instantaneous throughput, mimicking professional avionics and RF measurement equipment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
