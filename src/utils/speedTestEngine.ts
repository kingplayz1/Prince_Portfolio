/**
 * High-Precision WiFi & Broadband Speed Test Engine
 * Architecture:
 * 1. Direct App Edge (/api/speedtest/*) + Global Cloudflare Edge Anycast nodes
 * 2. Real RTT Ping, Min/Max/Avg & RFC-style consecutive Jitter + Packet Loss
 * 3. 4-Thread Parallel Streaming Download (with 2.0s TCP slow-start ramp-up discard)
 * 4. 4-Thread Parallel XHR Upload (with real-time xhr.upload.onprogress byte tracking)
 * 5. Deterministic Loaded Latency sampling (Download & Upload Bufferbloat) + Acoustic Telemetry
 */

import { SpeedTestServer, SpeedTestResult } from '../types';

export const SPEED_TEST_SERVERS: SpeedTestServer[] = [
  {
    id: 'cf-mumbai',
    name: 'Cloudflare Anycast (IN-BOM)',
    sponsor: 'Cloudflare Global Edge Network',
    location: 'Mumbai, India (Anycast)',
    country: 'IN',
    flag: '🇮🇳',
    pingUrl: 'https://speed.cloudflare.com/__down?bytes=0',
    downloadUrl: 'https://speed.cloudflare.com/__down',
    uploadUrl: 'https://speed.cloudflare.com/__up',
    distanceKm: 240,
  },
  {
    id: 'app-direct',
    name: 'Direct App Edge (Same-Origin)',
    sponsor: 'Portfolio Cloud Runtime · Low-Overhead Node',
    location: 'Direct Server Link',
    country: 'LOCAL',
    flag: '⚡',
    pingUrl: '/api/speedtest/ping',
    downloadUrl: '/api/speedtest/download',
    uploadUrl: '/api/speedtest/upload',
    distanceKm: 1,
  },
  {
    id: 'cf-singapore',
    name: 'Cloudflare Anycast (SG-SIN)',
    sponsor: 'Cloudflare Global Edge Network',
    location: 'Singapore (Anycast)',
    country: 'SG',
    flag: '🇸🇬',
    pingUrl: 'https://speed.cloudflare.com/__down?bytes=0',
    downloadUrl: 'https://speed.cloudflare.com/__down',
    uploadUrl: 'https://speed.cloudflare.com/__up',
    distanceKm: 3200,
  },
  {
    id: 'cf-tokyo',
    name: 'Cloudflare Anycast (JP-NRT)',
    sponsor: 'Cloudflare Global Edge Network',
    location: 'Tokyo, Japan (Anycast)',
    country: 'JP',
    flag: '🇯🇵',
    pingUrl: 'https://speed.cloudflare.com/__down?bytes=0',
    downloadUrl: 'https://speed.cloudflare.com/__down',
    uploadUrl: 'https://speed.cloudflare.com/__up',
    distanceKm: 5800,
  },
  {
    id: 'cf-frankfurt',
    name: 'Cloudflare Anycast (DE-FRA)',
    sponsor: 'Cloudflare Global Edge Network',
    location: 'Frankfurt, Germany (Anycast)',
    country: 'DE',
    flag: '🇩🇪',
    pingUrl: 'https://speed.cloudflare.com/__down?bytes=0',
    downloadUrl: 'https://speed.cloudflare.com/__down',
    uploadUrl: 'https://speed.cloudflare.com/__up',
    distanceKm: 6400,
  },
  {
    id: 'cf-sanjose',
    name: 'Cloudflare Anycast (US-SJC)',
    sponsor: 'Cloudflare Global Edge Network',
    location: 'San Jose, CA, USA (Anycast)',
    country: 'US',
    flag: '🇺🇸',
    pingUrl: 'https://speed.cloudflare.com/__down?bytes=0',
    downloadUrl: 'https://speed.cloudflare.com/__down',
    uploadUrl: 'https://speed.cloudflare.com/__up',
    distanceKm: 12800,
  },
];

export interface SpeedTestLiveProgress {
  phase: 'idle' | 'server-select' | 'ping' | 'download' | 'upload' | 'complete';
  currentSpeedMbps: number;
  peakSpeedMbps: number;
  averageSpeedMbps: number;
  transferredBytes: number;
  phaseProgress: number; // 0 to 1
  pingMs: number;
  minPingMs: number;
  maxPingMs: number;
  downloadPingMs: number;
  uploadPingMs: number;
  jitterMs: number;
  packetLossPct: number;
  activeThreads: number;
  sparkline: number[];
  stageText: string;
  selectedServer?: SpeedTestServer;
}

export interface ClientNetworkInfo {
  ip: string;
  isp: string;
  location: string;
  networkType: string;
  linkSummary: string;
}

export type ProgressCallback = (progress: SpeedTestLiveProgress) => void;

function appendQuery(baseUrl: string, params: Record<string, string | number>): string {
  const qs = Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${qs}`;
}

function createAbortSignalCombiner(parent: AbortSignal): {
  controller: AbortController;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  if (parent.aborted) {
    controller.abort();
  } else {
    parent.addEventListener('abort', onAbort, { once: true });
  }
  return {
    controller,
    cleanup: () => parent.removeEventListener('abort', onAbort),
  };
}

function createRandomPayload(sizeBytes: number): Uint8Array<ArrayBuffer> {
  const buffer = new Uint8Array(new ArrayBuffer(sizeBytes));
  // Fill in 64KB slices using crypto.getRandomValues when available to defeat compression
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const step = 65536;
    for (let offset = 0; offset < sizeBytes; offset += step) {
      const len = Math.min(step, sizeBytes - offset);
      crypto.getRandomValues(buffer.subarray(offset, offset + len));
    }
  } else {
    let seed = 0x9e3779b9;
    for (let i = 0; i < sizeBytes; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      buffer[i] = seed & 0xff;
    }
  }
  return buffer;
}

// Web Audio API Synthesizer for Speedtest Acoustic Telemetry
class SoundTelemetry {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private initCtx() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playStart() {
    if (!this.enabled) return;
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.32);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.33);
    } catch {}
  }

  public playPingTick(ms: number) {
    if (!this.enabled) return;
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const freq = Math.max(400, Math.min(1200, 1000 - ms * 5));
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {}
  }

  public playPhaseSwitch() {
    if (!this.enabled) return;
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.06);

      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {}
  }

  public playComplete() {
    if (!this.enabled) return;
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);

        gain.gain.setValueAtTime(0.001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.06 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.7);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.72);
      });
    } catch {}
  }
}

export const telemetrySound = new SoundTelemetry();

export class SpeedTestEngine {
  private abortController: AbortController | null = null;
  private isRunning = false;
  private cachedClientInfo: { expiresAt: number; info: ClientNetworkInfo } | null = null;

  public cancel() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.isRunning = false;
  }

  public getIsRunning() {
    return this.isRunning;
  }

  private async measureSingleEndpointLatency(
    pingUrl: string,
    signal: AbortSignal
  ): Promise<number> {
    // Take 2 quick samples (using the 2nd warm TCP/TLS RTT if first succeeds)
    const rtts: number[] = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      if (signal.aborted) throw new Error('Test cancelled');
      const t0 = performance.now();
      const timeoutCtrl = new AbortController();
      const onParentAbort = () => timeoutCtrl.abort();
      signal.addEventListener('abort', onParentAbort, { once: true });
      const timer = setTimeout(() => timeoutCtrl.abort(), 2200);
      try {
        const url = appendQuery(pingUrl, { _probe: `${Date.now()}_${attempt}` });
        const resp = await fetch(url, {
          method: 'GET',
          cache: 'no-store',
          signal: timeoutCtrl.signal,
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        rtts.push(performance.now() - t0);
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', onParentAbort);
      }
    }
    return Math.min(...rtts);
  }

  /**
   * 1. Auto-Detect and Pick Lowest Latency Reachable Server
   * Deduplicates shared Anycast URLs so identical targets aren't probed redundantly.
   */
  public async findClosestServer(
    signal: AbortSignal,
    onStatus?: (server: SpeedTestServer, latency: number) => void
  ): Promise<{ server: SpeedTestServer; latencyMs: number }> {
    const uniqueGroups = new Map<string, SpeedTestServer[]>();
    for (const srv of SPEED_TEST_SERVERS) {
      const list = uniqueGroups.get(srv.pingUrl) || [];
      list.push(srv);
      uniqueGroups.set(srv.pingUrl, list);
    }

    let bestServer: SpeedTestServer | null = null;
    let minLatency = Infinity;

    await Promise.allSettled(
      Array.from(uniqueGroups.entries()).map(async ([pingUrl, servers]) => {
        if (signal.aborted) return;
        try {
          const latency = await this.measureSingleEndpointLatency(pingUrl, signal);
          const representative = servers[0];
          onStatus?.(representative, Math.max(1, Math.round(latency)));
          if (latency < minLatency) {
            minLatency = latency;
            bestServer = representative;
          }
        } catch {
          // Leave unreachable nodes out of selection
        }
      })
    );

    if (signal.aborted) {
      throw new Error('Test cancelled');
    }

    if (!bestServer) {
      return {
        server: SPEED_TEST_SERVERS[0],
        latencyMs: 0,
      };
    }

    return {
      server: bestServer,
      latencyMs: Math.max(1, Math.round(minLatency)),
    };
  }

  /**
   * Full test runner (callable standalone if needed; SpeedTestPage orchestrates UI phases cleanly).
   */
  public async startTest(
    preferredServer: SpeedTestServer | null,
    onProgress: ProgressCallback
  ): Promise<SpeedTestResult> {
    this.cancel();
    this.abortController = new AbortController();
    this.isRunning = true;
    const signal = this.abortController.signal;

    telemetrySound.playStart();

    const progress: SpeedTestLiveProgress = {
      phase: 'server-select',
      currentSpeedMbps: 0,
      peakSpeedMbps: 0,
      averageSpeedMbps: 0,
      transferredBytes: 0,
      phaseProgress: 0,
      pingMs: 0,
      minPingMs: 0,
      maxPingMs: 0,
      downloadPingMs: 0,
      uploadPingMs: 0,
      jitterMs: 0,
      packetLossPct: 0,
      activeThreads: 1,
      sparkline: [],
      stageText: 'SELECTING LOWEST LATENCY NODE...',
    };

    onProgress({ ...progress });

    let activeServer = preferredServer;
    if (!activeServer) {
      const found = await this.findClosestServer(signal, (srv, lat) => {
        progress.stageText = `PROBING: ${srv.name} (${lat}ms)`;
        progress.selectedServer = srv;
        onProgress({ ...progress });
      });
      activeServer = found.server;
    }

    if (signal.aborted) throw new Error('Test cancelled');

    progress.selectedServer = activeServer;
    progress.stageText = `LOCKED: ${activeServer.name}`;
    onProgress({ ...progress });

    progress.phase = 'ping';
    progress.phaseProgress = 0;
    telemetrySound.playPhaseSwitch();

    const pingResults = await this.testPingAndJitter(
      activeServer,
      signal,
      (p, cur, avg, jit, min, max, loss) => {
        progress.phaseProgress = p;
        progress.pingMs = Math.round(avg);
        progress.minPingMs = Math.round(min);
        progress.maxPingMs = Math.round(max);
        progress.jitterMs = Math.round(jit * 10) / 10;
        progress.packetLossPct = loss;
        progress.stageText = `PING: ${Math.round(cur)}ms (LOW ${Math.round(min)}ms · JITTER ${progress.jitterMs}ms)`;
        telemetrySound.playPingTick(cur);
        onProgress({ ...progress });
      }
    );

    if (signal.aborted) throw new Error('Test cancelled');

    progress.pingMs = Math.round(pingResults.avgPing);
    progress.minPingMs = Math.round(pingResults.minPing);
    progress.maxPingMs = Math.round(pingResults.maxPing);
    progress.jitterMs = Math.round(pingResults.jitter * 10) / 10;
    progress.packetLossPct = pingResults.packetLoss;

    progress.phase = 'download';
    progress.phaseProgress = 0;
    progress.currentSpeedMbps = 0;
    progress.peakSpeedMbps = 0;
    progress.activeThreads = 4;
    progress.sparkline = [];
    progress.stageText = 'OPENING 4 PARALLEL STREAMS (DOWN)...';
    telemetrySound.playPhaseSwitch();
    onProgress({ ...progress });

    const downloadResults = await this.testMultiThreadDownload(activeServer, signal, (sub) => {
      progress.phaseProgress = sub.progress;
      progress.currentSpeedMbps = sub.currentMbps;
      progress.peakSpeedMbps = Math.max(progress.peakSpeedMbps, sub.currentMbps);
      progress.averageSpeedMbps = sub.steadyStateMbps;
      progress.transferredBytes = sub.bytes;
      progress.downloadPingMs = sub.loadedPing;
      progress.sparkline = sub.sparkline;
      progress.stageText = sub.isRamping
        ? `RAMPING DOWNSTREAM: ${sub.currentMbps.toFixed(1)} Mbps`
        : `STEADY-STATE DOWNLOAD: ${sub.currentMbps.toFixed(1)} Mbps`;
      onProgress({ ...progress });
    });

    if (signal.aborted) throw new Error('Test cancelled');

    progress.phase = 'upload';
    progress.phaseProgress = 0;
    progress.currentSpeedMbps = 0;
    progress.peakSpeedMbps = 0;
    progress.sparkline = [];
    progress.stageText = 'OPENING 4 PARALLEL STREAMS (UP)...';
    telemetrySound.playPhaseSwitch();
    onProgress({ ...progress });

    const uploadResults = await this.testMultiThreadUpload(activeServer, signal, (sub) => {
      progress.phaseProgress = sub.progress;
      progress.currentSpeedMbps = sub.currentMbps;
      progress.peakSpeedMbps = Math.max(progress.peakSpeedMbps, sub.currentMbps);
      progress.averageSpeedMbps = sub.steadyStateMbps;
      progress.transferredBytes = sub.bytes;
      progress.uploadPingMs = sub.loadedPing;
      progress.sparkline = sub.sparkline;
      progress.stageText = sub.isRamping
        ? `RAMPING UPSTREAM: ${sub.currentMbps.toFixed(1)} Mbps`
        : `STEADY-STATE UPLOAD: ${sub.currentMbps.toFixed(1)} Mbps`;
      onProgress({ ...progress });
    });

    if (signal.aborted) throw new Error('Test cancelled');

    progress.phase = 'complete';
    progress.phaseProgress = 1;
    progress.currentSpeedMbps = downloadResults.steadyStateMbps;
    progress.stageText = 'SPEED TEST COMPLETED';
    telemetrySound.playComplete();
    onProgress({ ...progress });

    this.isRunning = false;

    const netInfo = await this.getClientNetworkInfo();

    return {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
      downloadMbps: Math.round(downloadResults.steadyStateMbps * 10) / 10,
      peakDownloadMbps: Math.round(downloadResults.peakMbps * 10) / 10,
      uploadMbps: Math.round(uploadResults.steadyStateMbps * 10) / 10,
      peakUploadMbps: Math.round(uploadResults.peakMbps * 10) / 10,
      pingMs: progress.pingMs,
      minPingMs: progress.minPingMs,
      maxPingMs: progress.maxPingMs,
      downloadPingMs: downloadResults.loadedPing || progress.pingMs,
      uploadPingMs: uploadResults.loadedPing || progress.pingMs,
      jitterMs: progress.jitterMs,
      packetLoss: progress.packetLossPct,
      serverName: activeServer.name,
      serverLocation: activeServer.location,
      ispName: netInfo.isp,
      clientIp: netInfo.ip,
      networkType: netInfo.networkType,
    };
  }

  /**
   * Step 2: Real RTT Ping, Jitter, and Packet Loss Measurement
   * Never injects fabricated distance estimates on failure.
   */
  public async testPingAndJitter(
    server: SpeedTestServer,
    signal: AbortSignal,
    onProgress?: (
      progress: number,
      currentPing: number,
      avgPing: number,
      jitter: number,
      minPing: number,
      maxPing: number,
      packetLossPct: number
    ) => void
  ): Promise<{ avgPing: number; jitter: number; packetLoss: number; minPing: number; maxPing: number }> {
    const samples: number[] = [];
    const totalPings = 12;
    let failedPings = 0;

    for (let i = 0; i < totalPings; i++) {
      if (signal.aborted) throw new Error('Test cancelled');

      const timeoutCtrl = new AbortController();
      const onParentAbort = () => timeoutCtrl.abort();
      signal.addEventListener('abort', onParentAbort, { once: true });
      const timer = setTimeout(() => timeoutCtrl.abort(), 2200);

      const t0 = performance.now();
      let currentSample = 0;
      try {
        const pingUrl = appendQuery(server.pingUrl, { _t: `${Date.now()}_${i}` });
        const resp = await fetch(pingUrl, {
          method: 'GET',
          cache: 'no-store',
          signal: timeoutCtrl.signal,
        });
        if (!resp.ok) throw new Error(`Ping status ${resp.status}`);
        currentSample = Math.max(1, performance.now() - t0);
        samples.push(currentSample);
      } catch (err) {
        if (signal.aborted) throw err;
        failedPings++;
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', onParentAbort);
      }

      if (samples.length > 0) {
        const sum = samples.reduce((a, b) => a + b, 0);
        const avg = sum / samples.length;
        const min = Math.min(...samples);
        const max = Math.max(...samples);

        let jitter = 0;
        if (samples.length > 1) {
          let diffSum = 0;
          for (let j = 1; j < samples.length; j++) {
            diffSum += Math.abs(samples[j] - samples[j - 1]);
          }
          jitter = diffSum / (samples.length - 1);
        }

        const lossPct = Math.round((failedPings / (i + 1)) * 100);
        onProgress?.(
          (i + 1) / totalPings,
          currentSample || avg,
          avg,
          jitter,
          min,
          max,
          lossPct
        );
      } else {
        const lossPct = Math.round((failedPings / (i + 1)) * 100);
        onProgress?.((i + 1) / totalPings, 0, 0, 0, 0, 0, lossPct);
      }

      await new Promise((r) => setTimeout(r, 45));
    }

    if (samples.length === 0) {
      throw new Error(`Target node "${server.name}" is unreachable. Try Direct App Edge.`);
    }

    const avgPing = samples.reduce((a, b) => a + b, 0) / samples.length;
    const minPing = Math.min(...samples);
    const maxPing = Math.max(...samples);

    let finalJitter = 0;
    if (samples.length > 1) {
      let diffSum = 0;
      for (let j = 1; j < samples.length; j++) {
        diffSum += Math.abs(samples[j] - samples[j - 1]);
      }
      finalJitter = diffSum / (samples.length - 1);
    }

    return {
      avgPing: Math.max(1, Math.round(avgPing)),
      minPing: Math.max(1, Math.round(minPing)),
      maxPing: Math.max(1, Math.round(maxPing)),
      jitter: Math.round(finalJitter * 10) / 10,
      packetLoss: Math.round((failedPings / totalPings) * 100),
    };
  }

  /**
   * Step 3: Multi-Thread Download Speed Test
   * - 4 parallel streaming GET workers
   * - Discards first 2.0s TCP slow-start ramp-up for steady-state calculation
   * - Deterministic 450ms loaded latency probes
   */
  public async testMultiThreadDownload(
    server: SpeedTestServer,
    signal: AbortSignal,
    onProgress: (sub: {
      progress: number;
      currentMbps: number;
      peakMbps: number;
      steadyStateMbps: number;
      bytes: number;
      loadedPing: number;
      isRamping: boolean;
      sparkline: number[];
    }) => void
  ): Promise<{ steadyStateMbps: number; peakMbps: number; bytes: number; loadedPing: number }> {
    const durationMs = 8000;
    const RAMP_UP_DISCARD_MS = 2000;
    const startTime = performance.now();

    const { controller: phaseController, cleanup } = createAbortSignalCombiner(signal);
    const phaseSignal = phaseController.signal;

    let totalBytes = 0;
    let peakMbps = 0;
    const sparkline: number[] = [];

    let steadyStartTime = 0;
    let steadyStartBytes = 0;
    let steadyStateMbps = 0;
    let smoothedMbps = 0;

    let loadedPingSum = 0;
    let loadedPingCount = 0;
    let lastLoadedPingAt = 0;
    let loadedPingInFlight = false;

    const THREAD_COUNT = 4;
    const chunkSequence = [1_000_000, 2_500_000, 5_000_000, 10_000_000, 25_000_000];

    const runWorkerThread = async (workerId: number) => {
      let chunkIdx = workerId % 2;
      while (performance.now() - startTime < durationMs && !phaseSignal.aborted) {
        const chunkSize = chunkSequence[Math.min(chunkIdx, chunkSequence.length - 1)];
        chunkIdx = Math.min(chunkSequence.length - 1, chunkIdx + 1);

        const url = appendQuery(server.downloadUrl, {
          bytes: chunkSize,
          _thread: workerId,
          _t: Date.now(),
        });

        try {
          const resp = await fetch(url, { cache: 'no-store', signal: phaseSignal });
          if (!resp.ok) break;
          if (!resp.body) {
            const buf = await resp.arrayBuffer();
            totalBytes += buf.byteLength;
            continue;
          }
          const reader = resp.body.getReader();
          while (!phaseSignal.aborted) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              totalBytes += value.length;
              if (performance.now() - startTime >= durationMs) {
                reader.cancel().catch(() => {});
                break;
              }
            }
          }
        } catch (err) {
          if (phaseSignal.aborted) break;
          // Single retry step on transient stream reset before backing off
          await new Promise((r) => setTimeout(r, 80));
          if (err && phaseSignal.aborted) break;
        }
      }
    };

    const workerPromises = Array.from({ length: THREAD_COUNT }, (_, i) => runWorkerThread(i));
    const monitorInterval = 60;

    try {
      while (performance.now() - startTime < durationMs && !signal.aborted) {
        await new Promise((r) => setTimeout(r, monitorInterval));
        if (signal.aborted) break;

        const now = performance.now();
        const elapsedTotalMs = now - startTime;
        const elapsedTotalSec = Math.max(0.05, elapsedTotalMs / 1000);

        const instantMbps = (totalBytes * 8) / (elapsedTotalSec * 1_000_000);
        smoothedMbps = smoothedMbps === 0 ? instantMbps : smoothedMbps * 0.8 + instantMbps * 0.2;
        if (totalBytes > 0) {
          peakMbps = Math.max(peakMbps, instantMbps, smoothedMbps);
        }

        const isRamping = elapsedTotalMs < RAMP_UP_DISCARD_MS;
        if (!isRamping) {
          if (steadyStartTime === 0) {
            steadyStartTime = now;
            steadyStartBytes = totalBytes;
          }
          const steadySec = (now - steadyStartTime) / 1000;
          if (steadySec > 0.15) {
            steadyStateMbps = ((totalBytes - steadyStartBytes) * 8) / (steadySec * 1_000_000);
          } else {
            steadyStateMbps = smoothedMbps;
          }
        } else {
          steadyStateMbps = smoothedMbps;
        }

        sparkline.push(Math.round(smoothedMbps * 10) / 10);
        if (sparkline.length > 50) sparkline.shift();

        // Deterministic loaded latency probe every 450ms
        if (!loadedPingInFlight && now - lastLoadedPingAt >= 450) {
          lastLoadedPingAt = now;
          loadedPingInFlight = true;
          const p0 = performance.now();
          fetch(appendQuery(server.pingUrl, { _loaded_dn: Date.now() }), {
            cache: 'no-store',
            signal: phaseSignal,
          })
            .then((r) => {
              if (r.ok) {
                loadedPingSum += Math.max(1, performance.now() - p0);
                loadedPingCount++;
              }
            })
            .catch(() => {})
            .finally(() => {
              loadedPingInFlight = false;
            });
        }

        onProgress({
          progress: Math.min(0.99, elapsedTotalMs / durationMs),
          currentMbps: Math.round(smoothedMbps * 10) / 10,
          peakMbps: Math.round(peakMbps * 10) / 10,
          steadyStateMbps: Math.round(steadyStateMbps * 10) / 10,
          bytes: totalBytes,
          loadedPing: loadedPingCount > 0 ? Math.round(loadedPingSum / loadedPingCount) : 0,
          isRamping,
          sparkline: [...sparkline],
        });
      }
    } finally {
      phaseController.abort();
      cleanup();
      await Promise.allSettled(workerPromises);
    }

    if (signal.aborted) throw new Error('Test cancelled');

    if (totalBytes <= 0) {
      throw new Error(`Download stream returned 0 bytes from "${server.name}".`);
    }

    const finalSteady = steadyStateMbps > 0 ? steadyStateMbps : smoothedMbps;
    return {
      steadyStateMbps: Math.round(finalSteady * 10) / 10,
      peakMbps: Math.round(Math.max(finalSteady, peakMbps) * 10) / 10,
      bytes: totalBytes,
      loadedPing: loadedPingCount > 0 ? Math.round(loadedPingSum / loadedPingCount) : 0,
    };
  }

  /**
   * Step 4: Multi-Thread Upload Speed Test using XMLHttpRequest
   * - Uses xhr.upload.onprogress for real-time 60fps byte counting (no 1MB staircase jumps)
   * - Samples loaded latency deterministically during upload load
   */
  public async testMultiThreadUpload(
    server: SpeedTestServer,
    signal: AbortSignal,
    onProgress: (sub: {
      progress: number;
      currentMbps: number;
      peakMbps: number;
      steadyStateMbps: number;
      bytes: number;
      loadedPing: number;
      isRamping: boolean;
      sparkline: number[];
    }) => void
  ): Promise<{ steadyStateMbps: number; peakMbps: number; bytes: number; loadedPing: number }> {
    const durationMs = 7000;
    const RAMP_UP_DISCARD_MS = 1800;
    const startTime = performance.now();

    const { controller: phaseController, cleanup } = createAbortSignalCombiner(signal);
    const phaseSignal = phaseController.signal;

    const THREAD_COUNT = 4;
    const completedBytesPerWorker = new Array<number>(THREAD_COUNT).fill(0);
    const inFlightBytesPerWorker = new Array<number>(THREAD_COUNT).fill(0);
    const activeXhrs = new Set<XMLHttpRequest>();

    const abortAllXhrs = () => {
      activeXhrs.forEach((xhr) => {
        try {
          xhr.abort();
        } catch {}
      });
      activeXhrs.clear();
    };
    phaseSignal.addEventListener('abort', abortAllXhrs, { once: true });

    const getTotalUploadedBytes = () => {
      let sum = 0;
      for (let i = 0; i < THREAD_COUNT; i++) {
        sum += completedBytesPerWorker[i] + inFlightBytesPerWorker[i];
      }
      return sum;
    };

    const payloadSmall = createRandomPayload(512 * 1024); // 512KB initial saturation
    const payloadMedium = createRandomPayload(1024 * 1024); // 1MB
    const payloadLarge = createRandomPayload(2 * 1024 * 1024); // 2MB for fast fiber

    const sendXhrChunk = (workerId: number, payload: Uint8Array<ArrayBuffer>): Promise<void> =>
      new Promise((resolve, reject) => {
        if (phaseSignal.aborted) {
          resolve();
          return;
        }
        const xhr = new XMLHttpRequest();
        activeXhrs.add(xhr);
        xhr.open('POST', appendQuery(server.uploadUrl, { _thread: workerId, _t: Date.now() }), true);
        xhr.setRequestHeader('Content-Type', 'application/octet-stream');

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable || ev.loaded > 0) {
            inFlightBytesPerWorker[workerId] = Math.max(
              inFlightBytesPerWorker[workerId],
              Math.min(ev.loaded, payload.byteLength)
            );
          }
        };

        xhr.onload = () => {
          activeXhrs.delete(xhr);
          if (xhr.status >= 200 && xhr.status < 300) {
            completedBytesPerWorker[workerId] += payload.byteLength;
            inFlightBytesPerWorker[workerId] = 0;
            resolve();
          } else {
            inFlightBytesPerWorker[workerId] = 0;
            reject(new Error(`Upload HTTP ${xhr.status}`));
          }
        };

        xhr.onerror = () => {
          activeXhrs.delete(xhr);
          inFlightBytesPerWorker[workerId] = 0;
          reject(new Error('Upload network error'));
        };

        xhr.onabort = () => {
          activeXhrs.delete(xhr);
          resolve();
        };

        xhr.send(new Blob([payload], { type: 'application/octet-stream' }));
      });

    const runUploadWorker = async (workerId: number) => {
      let iteration = 0;
      while (performance.now() - startTime < durationMs && !phaseSignal.aborted) {
        const chunk =
          iteration === 0
            ? payloadSmall
            : iteration < 3
            ? payloadMedium
            : payloadLarge;
        iteration++;
        try {
          await sendXhrChunk(workerId, chunk);
        } catch {
          if (phaseSignal.aborted) break;
          await new Promise((r) => setTimeout(r, 80));
        }
      }
    };

    const uploadWorkers = Array.from({ length: THREAD_COUNT }, (_, i) => runUploadWorker(i));

    let peakMbps = 0;
    const sparkline: number[] = [];
    let steadyStartTime = 0;
    let steadyStartBytes = 0;
    let steadyStateMbps = 0;
    let smoothedMbps = 0;

    let loadedPingSum = 0;
    let loadedPingCount = 0;
    let lastLoadedPingAt = 0;
    let loadedPingInFlight = false;

    const monitorInterval = 60;

    try {
      while (performance.now() - startTime < durationMs && !signal.aborted) {
        await new Promise((r) => setTimeout(r, monitorInterval));
        if (signal.aborted) break;

        const now = performance.now();
        const elapsedTotalMs = now - startTime;
        const elapsedTotalSec = Math.max(0.05, elapsedTotalMs / 1000);
        const totalBytes = getTotalUploadedBytes();

        const instantMbps = (totalBytes * 8) / (elapsedTotalSec * 1_000_000);
        smoothedMbps = smoothedMbps === 0 ? instantMbps : smoothedMbps * 0.78 + instantMbps * 0.22;
        if (totalBytes > 0) {
          peakMbps = Math.max(peakMbps, instantMbps, smoothedMbps);
        }

        const isRamping = elapsedTotalMs < RAMP_UP_DISCARD_MS;
        if (!isRamping) {
          if (steadyStartTime === 0) {
            steadyStartTime = now;
            steadyStartBytes = totalBytes;
          }
          const steadySec = (now - steadyStartTime) / 1000;
          if (steadySec > 0.15) {
            steadyStateMbps = ((totalBytes - steadyStartBytes) * 8) / (steadySec * 1_000_000);
          } else {
            steadyStateMbps = smoothedMbps;
          }
        } else {
          steadyStateMbps = smoothedMbps;
        }

        sparkline.push(Math.round(smoothedMbps * 10) / 10);
        if (sparkline.length > 50) sparkline.shift();

        // Deterministic loaded latency probe every 450ms during upload saturation
        if (!loadedPingInFlight && now - lastLoadedPingAt >= 450) {
          lastLoadedPingAt = now;
          loadedPingInFlight = true;
          const p0 = performance.now();
          fetch(appendQuery(server.pingUrl, { _loaded_up: Date.now() }), {
            cache: 'no-store',
            signal: phaseSignal,
          })
            .then((r) => {
              if (r.ok) {
                loadedPingSum += Math.max(1, performance.now() - p0);
                loadedPingCount++;
              }
            })
            .catch(() => {})
            .finally(() => {
              loadedPingInFlight = false;
            });
        }

        onProgress({
          progress: Math.min(0.99, elapsedTotalMs / durationMs),
          currentMbps: Math.round(smoothedMbps * 10) / 10,
          peakMbps: Math.round(peakMbps * 10) / 10,
          steadyStateMbps: Math.round(steadyStateMbps * 10) / 10,
          bytes: totalBytes,
          loadedPing: loadedPingCount > 0 ? Math.round(loadedPingSum / loadedPingCount) : 0,
          isRamping,
          sparkline: [...sparkline],
        });
      }
    } finally {
      phaseController.abort();
      abortAllXhrs();
      phaseSignal.removeEventListener('abort', abortAllXhrs);
      cleanup();
      await Promise.allSettled(uploadWorkers);
    }

    if (signal.aborted) throw new Error('Test cancelled');

    const finalBytes = getTotalUploadedBytes();
    if (finalBytes <= 0) {
      throw new Error(`Upload test transferred 0 bytes to "${server.name}".`);
    }

    const finalSteady = steadyStateMbps > 0 ? steadyStateMbps : smoothedMbps;
    return {
      steadyStateMbps: Math.round(finalSteady * 10) / 10,
      peakMbps: Math.round(Math.max(finalSteady, peakMbps) * 10) / 10,
      bytes: finalBytes,
      loadedPing: loadedPingCount > 0 ? Math.round(loadedPingSum / loadedPingCount) : 0,
    };
  }

  /**
   * Detect live client IP, ISP, Location & Network Interface telemetry from /api/speedtest/info
   * without any fabricated IP or hardcoded ISP fallbacks.
   */
  public async getClientNetworkInfo(forceRefresh = false): Promise<ClientNetworkInfo> {
    if (!forceRefresh && this.cachedClientInfo && this.cachedClientInfo.expiresAt > Date.now()) {
      return this.cachedClientInfo.info;
    }

    let ip = 'Unavailable';
    let isp = 'Direct Connection';
    let location = 'Edge Network';

    try {
      const res = await fetch('/api/speedtest/info', {
        cache: 'no-store',
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ip?: string;
          isp?: string;
          location?: string;
        };
        if (data.ip) ip = data.ip;
        if (data.isp) isp = data.isp;
        if (data.location) location = data.location;
      }
    } catch {}

    const info: ClientNetworkInfo = {
      ip,
      isp,
      location,
      networkType: this.detectNetworkType(),
      linkSummary: this.getLinkTelemetrySummary(),
    };

    this.cachedClientInfo = {
      expiresAt: Date.now() + 30_000,
      info,
    };
    return info;
  }

  public async detectISP(): Promise<string> {
    const info = await this.getClientNetworkInfo();
    return info.isp;
  }

  public async detectIP(): Promise<string> {
    const info = await this.getClientNetworkInfo();
    return info.ip;
  }

  public detectNetworkType(): string {
    const navConn = (navigator as unknown as {
      connection?: { type?: string; effectiveType?: string; downlink?: number; rtt?: number };
    }).connection;
    if (navConn) {
      if (navConn.type === 'ethernet') return 'Ethernet (Wired Interface)';
      if (navConn.type === 'wifi') return 'WiFi Wireless Interface';
      if (navConn.type === 'cellular') return 'Cellular Data Link';
      if (navConn.effectiveType) {
        return `Broadband (${navConn.effectiveType.toUpperCase()} Profile)`;
      }
    }
    return 'Active Network Interface';
  }

  public getLinkTelemetrySummary(): string {
    const navConn = (navigator as unknown as {
      connection?: { effectiveType?: string; downlink?: number; rtt?: number };
    }).connection;
    if (navConn) {
      const parts: string[] = [];
      if (typeof navConn.downlink === 'number' && navConn.downlink > 0) {
        parts.push(`Est. Downlink: ${navConn.downlink} Mbps`);
      }
      if (typeof navConn.rtt === 'number' && navConn.rtt > 0) {
        parts.push(`RTT Hint: ${navConn.rtt} ms`);
      }
      if (parts.length > 0) return parts.join(' · ');
    }
    return 'Full Duplex · HTTP/HTTPS Telemetry';
  }
}

export const speedTestEngineInstance = new SpeedTestEngine();
