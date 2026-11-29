import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import {
  CursorAgentId,
  CursorAgentState,
  CursorHandoff,
  ConstructionStage,
  ConstructionParticle,
  StageInfo,
  RevealType,
} from '../types/cursorBuilder';
import {
  CursorCoordinator,
  AGENT_PERSONALITIES,
  IDLE_FOLLOW_CONFIG,
} from '../utils/cursorCoordinator';
import { swarmAudio } from '../utils/swarmAudio';
import { domTargetRegistry, PORTFOLIO_DOM_LANDMARKS } from '../utils/domScanner';
import { SectionInViewDetail } from '../hooks/useSectionInView';

export const REGISTERED_DOM_LANDMARKS = PORTFOLIO_DOM_LANDMARKS;

interface CursorConstructionEngineProps {
  onStageChange?: (stage: ConstructionStage) => void;
  onConstructionComplete?: () => void;
  onShowToast?: (msg: string) => void;
}

export const STAGES_LIST: StageInfo[] = [
  {
    id: 'stage_blueprint',
    stepNumber: 1,
    name: '1. Blueprint Schematic',
    targetSectionId: 'main-navbar-header',
    leadAgent: 'architect',
    description: 'Scanning DOM registry: Blueprint wireframe overlay, canvas grid alignment, baseline measuring guides',
  },
  {
    id: 'stage_layout',
    stepNumber: 2,
    name: '2. Layout & Containers',
    targetSectionId: 'intro',
    leadAgent: 'architect',
    description: 'Architect (Blue): Snapping grid boundaries, drafting layout frames, baseline coordinates',
  },
  {
    id: 'stage_structure',
    stepNumber: 3,
    name: '3. Structural Components',
    targetSectionId: 'engineered-work',
    leadAgent: 'builder',
    description: 'Builder (Green): Assembling cards, glassmorphic bento chassis, dock frameworks',
  },
  {
    id: 'stage_typography',
    stepNumber: 4,
    name: '4. Typography & Copy',
    targetSectionId: 'manifesto',
    leadAgent: 'typography',
    description: 'Typography (Purple): Streaming headings, body copy typesetting, kinetic carets',
  },
  {
    id: 'stage_refinement',
    stepNumber: 5,
    name: '5. Visual Refinement',
    targetSectionId: 'stack-runtimes',
    leadAgent: 'editor',
    description: 'Editor (Amber): Vector pen masking, lighting aura, asset placement, gradient depth',
  },
  {
    id: 'stage_interaction',
    stepNumber: 6,
    name: '6. Interactive Controls',
    targetSectionId: 'developer-terminal',
    leadAgent: 'interaction',
    description: 'Interaction (Pink): Soldering triggers, button terminals, click ripples, interactive pills',
  },
  {
    id: 'stage_verification',
    stepNumber: 7,
    name: '7. Verification & Seals',
    targetSectionId: 'footer',
    leadAgent: 'finisher',
    description: 'Finisher (Cyan): System telemetry integrity audit, lock-in micro-vibrations, resonant audio pulses',
  },
  {
    id: 'stage_complete',
    stepNumber: 8,
    name: '8. Complete & Live',
    targetSectionId: 'intro',
    leadAgent: 'finisher',
    description: 'Swarm docked inside Vault: All DOM targets verified & full website unlocked',
  },
];

export const STAGE_THEME_COLORS: Record<string, { primary: string; rgb: string; glow: string; name: string }> = {
  stage_blueprint: { primary: '#38bdf8', rgb: '56, 189, 248', glow: 'rgba(56, 189, 248, 0.45)', name: 'Schematic Cyan' },
  stage_layout: { primary: '#3b82f6', rgb: '59, 130, 246', glow: 'rgba(59, 130, 246, 0.45)', name: 'Architect Blue' },
  stage_structure: { primary: '#10b981', rgb: '16, 185, 129', glow: 'rgba(16, 185, 129, 0.45)', name: 'Builder Green' },
  stage_typography: { primary: '#a855f7', rgb: '168, 85, 247', glow: 'rgba(168, 85, 247, 0.45)', name: 'Typography Purple' },
  stage_refinement: { primary: '#f59e0b', rgb: '245, 158, 11', glow: 'rgba(245, 158, 11, 0.45)', name: 'Editor Amber' },
  stage_interaction: { primary: '#ec4899', rgb: '236, 72, 153', glow: 'rgba(236, 72, 153, 0.45)', name: 'Interaction Pink' },
  stage_verification: { primary: '#06b6d4', rgb: '6, 182, 212', glow: 'rgba(6, 182, 212, 0.45)', name: 'Finisher Cyan' },
  stage_complete: { primary: '#10b981', rgb: '16, 185, 129', glow: 'rgba(16, 185, 129, 0.45)', name: 'Complete Verified' },
  // Backward compatibility aliases
  stage01_navbar: { primary: '#38bdf8', rgb: '56, 189, 248', glow: 'rgba(56, 189, 248, 0.45)', name: 'Technical Sky Blue' },
  stage02_hero: { primary: '#3b82f6', rgb: '59, 130, 246', glow: 'rgba(59, 130, 246, 0.45)', name: 'Architect Blue' },
  stage03_about: { primary: '#a855f7', rgb: '168, 85, 247', glow: 'rgba(168, 85, 247, 0.45)', name: 'Typography Purple' },
  stage04_projects: { primary: '#10b981', rgb: '16, 185, 129', glow: 'rgba(16, 185, 129, 0.45)', name: 'Builder Green' },
  stage05_skills: { primary: '#f59e0b', rgb: '245, 158, 11', glow: 'rgba(245, 158, 11, 0.45)', name: 'Editor Amber' },
  stage06_contact: { primary: '#ec4899', rgb: '236, 72, 153', glow: 'rgba(236, 72, 153, 0.45)', name: 'Interaction Pink' },
  stage07_footer: { primary: '#06b6d4', rgb: '6, 182, 212', glow: 'rgba(6, 182, 212, 0.45)', name: 'Finisher Cyan' },
  stage_live: { primary: '#10b981', rgb: '16, 185, 129', glow: 'rgba(16, 185, 129, 0.45)', name: 'Multiplayer Emerald' },
};

/**
 * Builds a smooth quadratic Bézier SVG spline path string from agent history trail coordinates
 */
export function buildSvgSpline(points: { x: number; y: number }[]): string {
  if (!points || points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = ((points[i].x + points[i + 1].x) / 2).toFixed(1);
    const yc = ((points[i].y + points[i + 1].y) / 2).toFixed(1);
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}, ${xc} ${yc}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

interface SwarmTask {
  elementId: string;
  cursorId: CursorAgentId;
  taskText: string;
  revealType: RevealType;
  duration: number;
}

interface SwarmWaveConfig {
  waveTitle: string;
  landmarkSlug?: string;
  relatedSlugs?: string[];
  specialistAgent?: CursorAgentId;
  scrollTargetId?: string;
  scrollBlock?: ScrollLogicalPosition;
  tasks: SwarmTask[];
}

interface SwarmStageConfig {
  stage: ConstructionStage;
  stageIndex: number;
  name: string;
  progressPct: number;
  scrollTargetId?: string;
  scrollBlock?: ScrollLogicalPosition;
  tasks: SwarmTask[];
  waves?: SwarmWaveConfig[];
}

function syncLandmarkContainerStatus(
  slug: string | undefined,
  status: 'pending' | 'constructing' | 'built'
) {
  if (typeof document === 'undefined' || !slug) return;
  const canvasContainer = document.getElementById('swarm-canvas-container');
  if (canvasContainer) {
    canvasContainer.setAttribute(`data-landmark-${slug}`, status);
  }
}

function resolveSectionTargetByLandmark(
  landmarkSlug?: string,
  fallbackId?: string
): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  if (landmarkSlug) {
    const byAttr = document.querySelector<HTMLElement>(
      `section[data-landmark="${landmarkSlug}"], footer[data-landmark="${landmarkSlug}"], header[data-landmark="${landmarkSlug}"], [data-landmark="${landmarkSlug}"]`
    );
    if (byAttr) {
      if (!byAttr.id) {
        byAttr.id = `landmark-section-${landmarkSlug}`;
      }
      return byAttr;
    }
    const targets = domTargetRegistry.getTargetsForLandmark(landmarkSlug);
    const primary = targets.find((t) =>
      ['section', 'footer', 'header', 'article'].includes(t.tag)
    );
    if (primary?.element && primary.element.isConnected) {
      return primary.element;
    }
  }
  if (fallbackId) {
    return document.getElementById(fallbackId);
  }
  return null;
}

const CARD_OR_GROUP_SELECTOR =
  '[id^="discipline-card-"], [id^="project-card-"], [id^="repo-card-"], [id^="pricing-tier-"], [id^="creative-video-card-"], #core-disciplines-tabs, #hero-cta-buttons, #terminal-quick-cmds, #handshake-cta-buttons';

interface CanonicalAgentMeta {
  id: CursorAgentId;
  roleLabel: string;
  name: string;
  badgeText: string;
  color: string;
  defaultTool: 'cursor' | 'crosshair' | 'pen' | 'text' | 'ruler' | 'option-drag';
}

const CANONICAL_AGENTS: CanonicalAgentMeta[] = [
  {
    id: 'architect',
    roleLabel: 'Architect',
    name: 'Alex',
    badgeText: 'Architect · Alex',
    color: '#3b82f6',
    defaultTool: 'crosshair',
  },
  {
    id: 'typography',
    roleLabel: 'Typography',
    name: 'Jordan',
    badgeText: 'Typography · Jordan',
    color: '#a855f7',
    defaultTool: 'text',
  },
  {
    id: 'builder',
    roleLabel: 'Builder',
    name: 'Sarah',
    badgeText: 'Builder · Sarah',
    color: '#10b981',
    defaultTool: 'crosshair',
  },
  {
    id: 'editor',
    roleLabel: 'Editor',
    name: 'Morgan',
    badgeText: 'Editor · Morgan',
    color: '#f59e0b',
    defaultTool: 'pen',
  },
  {
    id: 'interaction',
    roleLabel: 'Interaction',
    name: 'Chris',
    badgeText: 'Interaction · Chris',
    color: '#ec4899',
    defaultTool: 'crosshair',
  },
  {
    id: 'finisher',
    roleLabel: 'Finisher',
    name: 'Prince',
    badgeText: 'Finisher · Prince',
    color: '#06b6d4',
    defaultTool: 'pen',
  },
];

interface CursorDomNodes {
  root: HTMLDivElement | null;
  pointerWrap: HTMLDivElement | null;
  toolArrow: HTMLDivElement | null;
  optionPlusBadge: HTMLSpanElement | null;
  toolCrosshair: HTMLDivElement | null;
  toolPen: HTMLDivElement | null;
  toolText: HTMLDivElement | null;
  caretBlink: HTMLSpanElement | null;
  badgePill: HTMLDivElement | null;
  ledDot: HTMLSpanElement | null;
  badgeLabel: HTMLSpanElement | null;
  taskPill: HTMLDivElement | null;
  taskText: HTMLSpanElement | null;
  lastTool?: string;
  lastOptionBadge?: boolean;
  lastActing?: boolean;
  lastBadgeStateKey?: string;
  lastTaskText?: string;
  lastVisible?: boolean;
  lastStatus?: string;
}

export const CursorConstructionEngine: React.FC<CursorConstructionEngineProps> = ({
  onStageChange,
  onConstructionComplete,
  onShowToast,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordinatorRef = useRef<CursorCoordinator>(CursorCoordinator.getInstance());

  // Direct-DOM Cursor Overlay & SVG Trail Refs (zero React re-render latency)
  const cursorDomRefs = useRef<Record<string, CursorDomNodes>>({});
  const svgTrailRefs = useRef<Record<string, SVGPathElement | null>>({});

  // Pure rAF pointer sampling buffer (raw DOM events only write here; zero event-based state batching)
  const rawPointerSampleRef = useRef<{ x: number; y: number; dirty: boolean }>({
    x: -100,
    y: -100,
    dirty: false,
  });
  const visitorMouseRef = useRef<{ x: number; y: number }>({ x: -100, y: -100 });

  // Engine state
  const [stage, setStage] = useState<ConstructionStage>('stage_blueprint');
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [isIntroRunning, setIsIntroRunning] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [playbackMode, setPlaybackMode] = useState<'auto' | 'scroll'>('auto');
  const [showAgents, setShowAgents] = useState<boolean>(true);
  const [engineSpeed, setEngineSpeed] = useState<number>(1.0); // 1x, 2x, 3x
  const [isTourMode, setIsTourMode] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(swarmAudio.getMuted());
  const [isHudExpanded, setIsHudExpanded] = useState<boolean>(false);

  // Blueprint Mode schematic wireframe filter state
  const [isBlueprintMode, setIsBlueprintMode] = useState<boolean>(false);
  const [blueprintDashOpacity] = useState<number>(0.65);

  // Swarm density: 'low' (2 agents), 'medium' (4 agents), 'high' (all 6 agents)
  const [swarmDensity, setSwarmDensity] = useState<'low' | 'medium' | 'high'>('high');

  // Active Handoff banner & throttled HUD agent snapshot
  const [activeHandoff, setActiveHandoff] = useState<CursorHandoff | null>(null);
  const [agentStates, setAgentStates] = useState<CursorAgentState[]>([]);

  // Direct-DOM progress bar refs to eliminate scroll-driven React re-renders
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const hudProgressBarRef = useRef<HTMLDivElement | null>(null);
  const progressValueRef = useRef<number>(0);
  const lastStageIdxRef = useRef<number>(0);

  // Live refs read synchronously inside rAF and async stage runner
  const engineSpeedRef = useRef<number>(engineSpeed);
  engineSpeedRef.current = engineSpeed;
  const swarmDensityRef = useRef<'low' | 'medium' | 'high'>(swarmDensity);
  swarmDensityRef.current = swarmDensity;
  const isTourModeRef = useRef<boolean>(isTourMode);
  isTourModeRef.current = isTourMode;
  const isIntroRunningRef = useRef<boolean>(isIntroRunning);
  isIntroRunningRef.current = isIntroRunning;
  const isHudExpandedRef = useRef<boolean>(isHudExpanded);
  isHudExpandedRef.current = isHudExpanded;
  const stageRef = useRef<ConstructionStage>(stage);
  stageRef.current = stage;
  const playbackModeRef = useRef<'auto' | 'scroll'>(playbackMode);
  playbackModeRef.current = playbackMode;
  const isBlueprintModeRef = useRef<boolean>(isBlueprintMode);
  isBlueprintModeRef.current = isBlueprintMode;
  const reducedMotionRef = useRef<boolean>(false);

  // Spark particle wake state for canvas
  const particlesRef = useRef<ConstructionParticle[]>([]);

  // Agent organic idle wave modulation (random phase offset + harmonic timing variations)
  const agentPhaseOffsetsRef = useRef<
    Record<string, { phase: number; freqMod: number; ampMod: number; jitterSeed: number }>
  >({});

  // Cursor Motion Velocity, Banking, Ripples & Particle Wake
  const cursorVelocitiesRef = useRef<
    Record<string, { lastX: number; lastY: number; vx: number; vy: number; rot: number; squish: number }>
  >({});
  const cursorRipplesRef = useRef<
    Array<{ x: number; y: number; color: string; radius: number; maxRadius: number; alpha: number }>
  >([]);
  const ambientSonarWavesRef = useRef<
    Array<{
      x: number;
      y: number;
      color: string;
      radius: number;
      maxRadius: number;
      alpha: number;
      maxAlpha: number;
      delayMs: number;
      createdAt: number;
      ringIndex: number;
    }>
  >([]);
  const emittedSectionSonarRef = useRef<Set<string>>(new Set());
  const prevStatusRef = useRef<Record<string, string>>({});

  const isAutoHeaderDoneRef = useRef<boolean>(false);
  const hasCompletedInitialLoadRef = useRef<boolean>(false);
  const isConstructingRef = useRef<boolean>(false);
  const isAboveFoldRunningRef = useRef<boolean>(false);
  const sequenceAbortRef = useRef<boolean>(false);
  const runIdRef = useRef<number>(0);
  const isPausedRef = useRef<boolean>(false);
  isPausedRef.current = isPaused;
  const lastScrollYRef = useRef<number>(0);
  const areCursorsDockedRef = useRef<boolean>(false);
  const dockingRunIdRef = useRef<number>(0);

  // Smooth Continuous Auto-Scroll Camera Refs
  const autoScrollTargetYRef = useRef<number>(0);
  const autoScrollActiveRef = useRef<boolean>(false);
  const autoScrollRafRef = useRef<number | null>(null);
  const prevHtmlScrollBehaviorRef = useRef<string>('__unset__');

  // Scroll-Driven Flow Construction Refs (used if user toggles to Scroll mode or interrupts Auto-Scroll)
  const isScrollingDownRef = useRef<boolean>(false);
  const isScrollPumpRunningRef = useRef<boolean>(false);
  const scrollStopTimerRef = useRef<number | null>(null);
  const scrollRunIdRef = useRef<number>(0);
  const scrollBuiltIdsRef = useRef<Set<string>>(new Set());
  const activeScrollLandmarkRef = useRef<string | null>(null);
  const pendingScrollSwitchRef = useRef<boolean>(false);
  const lastScrollEventAtRef = useRef<number>(0);

  const getCursorNode = useCallback((id: string): CursorDomNodes => {
    if (!cursorDomRefs.current[id]) {
      cursorDomRefs.current[id] = {
        root: null,
        pointerWrap: null,
        toolArrow: null,
        optionPlusBadge: null,
        toolCrosshair: null,
        toolPen: null,
        toolText: null,
        caretBlink: null,
        badgePill: null,
        ledDot: null,
        badgeLabel: null,
        taskPill: null,
        taskText: null,
      };
    }
    return cursorDomRefs.current[id];
  }, []);

  // Spawn construction spark particles
  const spawnSparks = useCallback((x: number, y: number, color: string, count = 6) => {
    if (reducedMotionRef.current) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3.5 + 1.2;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        color,
        size: Math.random() * 2 + 1,
        alpha: 0.9,
        life: 0,
        maxLife: Math.floor(Math.random() * 14 + 10),
      });
    }
  }, []);

  const dispatchSwarmVentState = useCallback(
    (ventState: 'closed' | 'opening' | 'open' | 'docking') => {
      if (typeof window === 'undefined') return;
      window.dispatchEvent(
        new CustomEvent('devsys:swarm-vent', { detail: { state: ventState } })
      );
    },
    []
  );

  const getSwarmVentDockCoords = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return { x: 980, y: 58, hasButton: false };
    }
    const btn = document.getElementById('navbar-swarm-rebuild-btn');
    if (btn) {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { x: rect.left + rect.width / 2, y: rect.bottom + 2, hasButton: true };
      }
    }
    const mobileBtn = document.getElementById('navbar-mobile-menu-btn');
    if (mobileBtn) {
      const rect = mobileBtn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { x: rect.left + rect.width / 2, y: rect.bottom + 2, hasButton: false };
      }
    }
    return { x: Math.max(120, (window.innerWidth || 1280) - 180), y: 58, hasButton: false };
  }, []);

  const emergeCursorsFromSwarmButton = useCallback(
    async (speedMultiplier = 1.0) => {
      const myDockId = ++dockingRunIdRef.current;
      areCursorsDockedRef.current = false;
      const coordinator = coordinatorRef.current;
      const safeSpeed = Math.max(0.5, speedMultiplier);

      const alreadyOpening =
        typeof document !== 'undefined' &&
        ['opening', 'open'].includes(
          document.getElementById('main-navbar-header')?.getAttribute('data-swarm-vent') || ''
        );
      dispatchSwarmVentState('opening');
      if (!reducedMotionRef.current && !alreadyOpening) {
        await new Promise((r) => setTimeout(r, Math.max(120, 170 / safeSpeed)));
      }
      if (dockingRunIdRef.current !== myDockId) return;

      const { x: dockX, y: dockY } = getSwarmVentDockCoords();
      const vw = typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280;

      dispatchSwarmVentState('open');

      CANONICAL_AGENTS.forEach((meta, idx) => {
        const ag = coordinator.agents.get(meta.id);
        if (!ag) return;
        ag.x = dockX + (idx - 2.5) * 4;
        ag.y = Math.max(12, dockY - 10);
        ag.scale = 0.25;
        ag.status = 'moving';
        ag.toolType = 'cursor';
        ag.activeTask = 'Deploying from Swarm Vault';
        ag.currentTask = 'Deploying';
        ag.history = [{ x: ag.x, y: ag.y, time: Date.now() }];
      });
      coordinator.notifyAgents();

      spawnSparks(dockX, dockY + 6, '#38bdf8', 7);

      await Promise.all(
        CANONICAL_AGENTS.map((meta, idx) => {
          const ag = coordinator.agents.get(meta.id);
          if (!ag) return Promise.resolve();
          const spreadX = Math.max(40, Math.min(vw - 48, dockX + (idx - 2.5) * 56));
          const spreadY = dockY + 54 + (idx % 2) * 18;
          ag.scale = 1.0;
          return coordinator.moveCursorAlongPath({
            cursorId: meta.id,
            targetX: spreadX,
            targetY: spreadY,
            duration: Math.max(0.18, 0.3 / safeSpeed),
            ease: 'back.out(1.2)',
          });
        })
      );

      if (dockingRunIdRef.current !== myDockId) return;
      await new Promise((r) => setTimeout(r, Math.max(320, 480 / safeSpeed)));
      if (dockingRunIdRef.current === myDockId && !areCursorsDockedRef.current) {
        dispatchSwarmVentState('closed');
      }
    },
    [dispatchSwarmVentState, getSwarmVentDockCoords, spawnSparks]
  );

  const dockCursorsIntoSwarmButton = useCallback(
    async (immediate = false) => {
      const myDockId = ++dockingRunIdRef.current;
      const coordinator = coordinatorRef.current;

      if (immediate || reducedMotionRef.current) {
        areCursorsDockedRef.current = true;
        const { x: dockX, y: dockY } = getSwarmVentDockCoords();
        coordinator.agents.forEach((ag) => {
          ag.status = 'docked';
          ag.scale = 0.2;
          ag.x = dockX;
          ag.y = Math.max(12, dockY - 12);
          ag.history = [];
          ag.activeTask = 'Docked in Swarm Vault';
          ag.currentTask = 'Docked';
        });
        coordinator.notifyAgents();
        dispatchSwarmVentState('closed');
        return;
      }

      areCursorsDockedRef.current = false;
      dispatchSwarmVentState('docking');
      await new Promise((r) => setTimeout(r, 90));
      if (dockingRunIdRef.current !== myDockId) return;

      const { x: dockX, y: dockY } = getSwarmVentDockCoords();
      const swarmAgents = CANONICAL_AGENTS.map((m) => m.id);

      await Promise.all(
        swarmAgents.map((id, idx) => {
          const ag = coordinator.agents.get(id);
          if (!ag) return Promise.resolve();
          ag.status = 'docking';
          ag.toolType = 'cursor';
          ag.activeTask = 'Returning to Swarm Vault';
          ag.currentTask = 'Docking';
          const slotX = dockX + (idx - 2.5) * 4;
          const slotY = Math.max(14, dockY - 6);
          return coordinator.moveCursorAlongPath({
            cursorId: id,
            targetX: slotX,
            targetY: slotY,
            duration: 0.2 + idx * 0.018,
            ease: 'power2.in',
          });
        })
      );

      if (dockingRunIdRef.current !== myDockId) return;

      spawnSparks(dockX, dockY + 2, '#38bdf8', 8);
      coordinator.agents.forEach((ag) => {
        ag.status = 'docked';
        ag.scale = 0.2;
        ag.history = [];
        ag.activeTask = 'Docked in Swarm Vault';
        ag.currentTask = 'Docked';
      });
      coordinator.notifyAgents();
      areCursorsDockedRef.current = true;

      await new Promise((r) => setTimeout(r, 90));
      if (dockingRunIdRef.current === myDockId) {
        dispatchSwarmVentState('closed');
      }
    },
    [dispatchSwarmVentState, getSwarmVentDockCoords, spawnSparks]
  );

  // Watch prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Emit subtle ambient sonar radial waves from current construction point when a section completes
  const emitAmbientSonar = useCallback(
    (x: number, y: number, color: string, sectionId: string) => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const reduced = reducedMotionRef.current;

      const rings = reduced
        ? [{ delayMs: 0, maxRadius: 90, maxAlpha: 0.28, ringIndex: 0 }]
        : [
            { delayMs: 0, maxRadius: 155, maxAlpha: 0.42, ringIndex: 0 },
            { delayMs: 135, maxRadius: 215, maxAlpha: 0.28, ringIndex: 1 },
            { delayMs: 270, maxRadius: 275, maxAlpha: 0.17, ringIndex: 2 },
          ];

      rings.forEach((ring) => {
        ambientSonarWavesRef.current.push({
          x,
          y,
          color,
          radius: 8,
          maxRadius: ring.maxRadius,
          alpha: ring.maxAlpha,
          maxAlpha: ring.maxAlpha,
          delayMs: ring.delayMs,
          createdAt: now,
          ringIndex: ring.ringIndex,
        });
      });

      if (canvasRef.current) {
        const nextCount = Number(canvasRef.current.dataset.sonarCount || '0') + 1;
        canvasRef.current.dataset.sonarCount = String(nextCount);
        canvasRef.current.dataset.lastSonarSection = sectionId;
      }

      swarmAudio.playAmbientSonarPing(136);
    },
    []
  );

  // Connect non-React visual impulse & audio listeners to coordinator (rAF handles positional & canvas rendering)
  useEffect(() => {
    const coordinator = coordinatorRef.current;
    let handoffTimer: ReturnType<typeof setTimeout> | null = null;

    const unsubHandoff = coordinator.onHandoff((h) => {
      setActiveHandoff(h);
      if (typeof document !== 'undefined' && !h.completed) {
        const canvasContainer = document.getElementById('swarm-canvas-container');
        if (canvasContainer) {
          const prevCount = Number(canvasContainer.dataset.handoffCount || '0');
          canvasContainer.dataset.handoffCount = String(prevCount + 1);
          canvasContainer.dataset.lastHandoff = `${h.fromCursor}->${h.toCursor}`;
        }
      }
      if (handoffTimer) clearTimeout(handoffTimer);
      if (h.completed) {
        handoffTimer = setTimeout(() => setActiveHandoff(null), 900);
      }
    });

    const unsubAgents = coordinator.onAgentsUpdate((agents) => {
      agents.forEach((ag) => {
        const lastSt = prevStatusRef.current[ag.id];
        if (lastSt && lastSt !== ag.status) {
          if (ag.status === 'building' || ag.status === 'drawing' || ag.status === 'welding') {
            cursorRipplesRef.current.push({
              x: ag.x,
              y: ag.y,
              color: ag.color,
              radius: 4,
              maxRadius: 32,
              alpha: 0.9,
            });
            if (cursorVelocitiesRef.current[ag.id]) {
              cursorVelocitiesRef.current[ag.id].squish = 0.82;
            }
          }
        }
        prevStatusRef.current[ag.id] = ag.status;
      });
    });

    const unsubDomConstruction = coordinator.onDOMConstruction((evt) => {
      // 1. Entering 'constructing' state -> play subtle low-frequency solder & mechanical clicks
      if (evt.progress === 0) {
        swarmAudio.playConstructingStateCue(evt.type);
        return;
      }

      // 2. Completed component -> check if enclosing page section is now fully built -> emit ambient sonar
      if (evt.progress === 1 && typeof document !== 'undefined') {
        const targetEl = document.getElementById(evt.elementId);
        if (!targetEl) return;

        const sectionEl = targetEl.closest('section, header, footer') as HTMLElement | null;
        if (!sectionEl) return;

        const sectionKey =
          sectionEl.id || `${sectionEl.tagName.toLowerCase()}-${Math.round(sectionEl.offsetTop)}`;
        if (emittedSectionSonarRef.current.has(sectionKey)) return;

        const ownState = sectionEl.getAttribute('data-construct');
        const ownDone = !ownState || ownState === 'built';
        const remainingInside = sectionEl.querySelectorAll(
          '[data-construct="pending"], [data-construct="constructing"]'
        ).length;

        if (ownDone && remainingInside === 0) {
          emittedSectionSonarRef.current.add(sectionKey);
          const activeAgent = coordinator.agents.get(evt.agentId);
          const vw = window.innerWidth || 1280;
          const vh = window.innerHeight || 800;
          const rect = sectionEl.getBoundingClientRect();

          const originX =
            activeAgent && activeAgent.x > 16 && activeAgent.x < vw - 16
              ? activeAgent.x
              : Math.max(40, Math.min(vw - 40, rect.left + rect.width / 2));
          const originY =
            activeAgent && activeAgent.y > 16 && activeAgent.y < vh - 16
              ? activeAgent.y
              : Math.max(40, Math.min(vh - 40, rect.top + rect.height / 2));

          const stageColor =
            STAGE_THEME_COLORS[stageRef.current]?.primary || activeAgent?.color || '#38bdf8';
          emitAmbientSonar(originX, originY, activeAgent?.color || stageColor, sectionKey);
        }
      }
    });

    return () => {
      if (handoffTimer) clearTimeout(handoffTimer);
      unsubHandoff();
      unsubAgents();
      unsubDomConstruction();
    };
  }, [emitAmbientSonar]);

  // Raw pointer event sampler: writes only to ref buffer so rAF processes mouse tracking at display cadence
  useEffect(() => {
    const samplePointer = (x: number, y: number) => {
      rawPointerSampleRef.current.x = x;
      rawPointerSampleRef.current.y = y;
      rawPointerSampleRef.current.dirty = true;
    };

    const handlePointerMove = (e: PointerEvent) => {
      samplePointer(e.clientX, e.clientY);
    };

    const handleMouseMove = (e: MouseEvent) => {
      samplePointer(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Blueprint Mode schematic wireframe filter & dynamic stage color sync
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('blueprint-mode', isBlueprintMode);
    const theme = STAGE_THEME_COLORS[stage] || STAGE_THEME_COLORS.stage_blueprint;
    document.documentElement.style.setProperty('--blueprint-stroke', theme.primary);
    document.documentElement.style.setProperty('--blueprint-stroke-rgb', theme.rgb);
    document.documentElement.style.setProperty('--blueprint-dash-opacity', blueprintDashOpacity.toString());
  }, [isBlueprintMode, stage, blueprintDashOpacity]);

  // Multi-Agent Swarm Controller Stages (8 Canonical Stages strictly matching DOM top-to-bottom order)
  const SWARM_STAGES = useRef<SwarmStageConfig[]>([
    {
      stage: 'stage_blueprint',
      stageIndex: 0,
      name: '1. Blueprint Schematic & Navbar',
      progressPct: 6,
      scrollTargetId: 'main-navbar-header',
      tasks: [
        {
          elementId: 'main-navbar-header',
          cursorId: 'architect',
          taskText: 'Calibrating Blueprint Grid [+] (Alex)',
          revealType: 'box-drag',
          duration: 0.34,
        },
        {
          elementId: 'navbar-glass-panel',
          cursorId: 'builder',
          taskText: 'Extruding Glass Header (Sarah)',
          revealType: 'glass-extrude',
          duration: 0.32,
        },
        {
          elementId: 'navbar-logo-text',
          cursorId: 'typography',
          taskText: 'Typing Brand Identity [I] (Jordan)',
          revealType: 'typewriter',
          duration: 0.36,
        },
        {
          elementId: 'navbar-nav-links',
          cursorId: 'interaction',
          taskText: 'Soldering Navigation Links (Chris)',
          revealType: 'button-solder',
          duration: 0.34,
        },
        {
          elementId: 'navbar-cta-btn',
          cursorId: 'finisher',
          taskText: 'Sealing Header CTA [✓] (Prince)',
          revealType: 'border-seal',
          duration: 0.32,
        },
      ],
    },
    {
      stage: 'stage_layout',
      stageIndex: 1,
      name: '2. Intro Hero & Telemetry',
      progressPct: 18,
      tasks: [],
      waves: [
        {
          waveTitle: 'Designing 01. Intro Hero',
          specialistAgent: 'typography',
          scrollTargetId: 'intro',
          scrollBlock: 'start',
          tasks: [
            {
              elementId: 'intro',
              cursorId: 'architect',
              taskText: 'Drafting Hero Frame [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'hero-intro-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 01. Intro [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'hero-status-pill',
              cursorId: 'builder',
              taskText: 'Mounting Status Indicator (Sarah)',
              revealType: 'border-seal',
              duration: 0.3,
            },
            {
              elementId: 'hero-main-heading',
              cursorId: 'typography',
              taskText: 'Typing Hero Headline [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.56,
            },
            {
              elementId: 'hero-sub-titles',
              cursorId: 'typography',
              taskText: 'Typing Role Subtitles [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.44,
            },
            {
              elementId: 'hero-description-bio',
              cursorId: 'typography',
              taskText: 'Typing Hero Bio Copy [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.58,
            },
            {
              elementId: 'hero-persona-dock',
              cursorId: 'builder',
              taskText: 'Assembling Persona Switcher (Sarah)',
              revealType: 'assembly',
              duration: 0.42,
            },
            {
              elementId: 'hero-cta-buttons',
              cursorId: 'interaction',
              taskText: 'Wiring Hero CTAs (Chris)',
              revealType: 'button-solder',
              duration: 0.38,
            },
            {
              elementId: 'hero-portrait-frame',
              cursorId: 'editor',
              taskText: 'Revealing Hero Portrait [✒] (Morgan)',
              revealType: 'image-reveal',
              duration: 0.42,
            },
            {
              elementId: 'hero-portrait-image',
              cursorId: 'editor',
              taskText: 'Grading Portrait Colors [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.38,
            },
            {
              elementId: 'intro',
              cursorId: 'finisher',
              taskText: 'Sealing Hero Surface [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.34,
            },
          ],
        },
        {
          waveTitle: 'Designing Runtime Telemetry Bar',
          specialistAgent: 'builder',
          scrollTargetId: 'home-stats-telemetry-section',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'home-stats-telemetry-section',
              cursorId: 'builder',
              taskText: 'Assembling Telemetry Bar (Sarah)',
              revealType: 'assembly',
              duration: 0.38,
            },
          ],
        },
      ],
    },
    {
      stage: 'stage_typography',
      stageIndex: 2,
      name: '3. Manifesto & Core Disciplines',
      progressPct: 34,
      tasks: [],
      waves: [
        {
          waveTitle: 'Designing Manifesto',
          landmarkSlug: 'manifesto',
          specialistAgent: 'typography',
          scrollTargetId: 'manifesto',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'manifesto',
              cursorId: 'architect',
              taskText: 'Drafting Manifesto Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'manifesto-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 01. Manifesto [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.32,
            },
            {
              elementId: 'manifesto-quote-text',
              cursorId: 'typography',
              taskText: 'Typing Manifesto Quote [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.56,
            },
            {
              elementId: 'manifesto-copy-p1',
              cursorId: 'editor',
              taskText: 'Styling Manifesto Copy [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.38,
            },
            {
              elementId: 'manifesto-copy-p2',
              cursorId: 'builder',
              taskText: 'Assembling Manifesto Grid (Sarah)',
              revealType: 'assembly',
              duration: 0.38,
            },
            {
              elementId: 'manifesto',
              cursorId: 'finisher',
              taskText: 'Sealing Manifesto Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
        {
          waveTitle: 'Designing Core Disciplines',
          landmarkSlug: 'core-disciplines',
          specialistAgent: 'builder',
          scrollTargetId: 'core-disciplines',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'core-disciplines',
              cursorId: 'architect',
              taskText: 'Drafting Core Disciplines Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'core-disciplines-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 02. Core Disciplines [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'core-disciplines-heading',
              cursorId: 'typography',
              taskText: 'Typing Core Disciplines [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.42,
            },
            {
              elementId: 'core-disciplines-tabs',
              cursorId: 'interaction',
              taskText: 'Wiring Discipline Tabs (Chris)',
              revealType: 'button-solder',
              duration: 0.36,
            },
            {
              elementId: 'discipline-card-engineering',
              cursorId: 'builder',
              taskText: 'Building Engineering Card (Sarah)',
              revealType: 'assembly',
              duration: 0.42,
            },
            {
              elementId: 'discipline-card-editorial',
              cursorId: 'editor',
              taskText: 'Grading Editorial Card [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.42,
            },
            {
              elementId: 'discipline-card-games',
              cursorId: 'builder',
              taskText: 'Building 128-Tick Card (Sarah)',
              revealType: 'option-drag',
              duration: 0.42,
            },
            {
              elementId: 'discipline-card-broadcast',
              cursorId: 'editor',
              taskText: 'Polishing Broadcast Card [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.42,
            },
            {
              elementId: 'core-disciplines',
              cursorId: 'finisher',
              taskText: 'Sealing Disciplines Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
      ],
    },
    {
      stage: 'stage_structure',
      stageIndex: 3,
      name: '4. Engineered Work Architecture',
      progressPct: 48,
      tasks: [],
      waves: [
        {
          waveTitle: 'Designing Engineered Work',
          landmarkSlug: 'engineered-work',
          specialistAgent: 'builder',
          scrollTargetId: 'engineered-work',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'engineered-work',
              cursorId: 'architect',
              taskText: 'Drafting Engineered Work Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'engineered-work-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 03. Engineered Work [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'engineered-work-heading',
              cursorId: 'typography',
              taskText: 'Typing Featured Architecture [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.42,
            },
            {
              elementId: 'engineered-work-view-all-btn',
              cursorId: 'interaction',
              taskText: 'Wiring Work Index Trigger (Chris)',
              revealType: 'button-solder',
              duration: 0.34,
            },
            {
              elementId: 'project-card-kingpanel',
              cursorId: 'builder',
              taskText: 'Constructing KingPanel Card (Sarah)',
              revealType: 'assembly',
              duration: 0.44,
            },
            {
              elementId: 'project-card-fivem-hud',
              cursorId: 'editor',
              taskText: 'Polishing FiveM HUD Card [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.42,
            },
            {
              elementId: 'project-card-darkbeat',
              cursorId: 'builder',
              taskText: 'Assembling DarkBeat Card (Sarah)',
              revealType: 'assembly',
              duration: 0.42,
            },
            {
              elementId: 'engineered-work',
              cursorId: 'finisher',
              taskText: 'Sealing Engineered Work Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
      ],
    },
    {
      stage: 'stage_refinement',
      stageIndex: 4,
      name: '5. Stack, Runtimes & Terminal',
      progressPct: 62,
      tasks: [],
      waves: [
        {
          waveTitle: 'Designing Stack & Runtimes',
          landmarkSlug: 'stack-runtimes',
          specialistAgent: 'editor',
          scrollTargetId: 'stack-runtimes',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'stack-runtimes',
              cursorId: 'architect',
              taskText: 'Drafting Stack & Runtimes Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'skills-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 04. Stack & Runtimes [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'skills-section-heading',
              cursorId: 'typography',
              taskText: 'Typing Technologies & Tools [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.4,
            },
            {
              elementId: 'skills-tech-grid',
              cursorId: 'editor',
              taskText: 'Coloring Runtime Matrix [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.45,
            },
            {
              elementId: 'skills-telemetry-bar',
              cursorId: 'builder',
              taskText: 'Assembling Telemetry Bar (Sarah)',
              revealType: 'assembly',
              duration: 0.38,
            },
            {
              elementId: 'stack-runtimes',
              cursorId: 'finisher',
              taskText: 'Sealing Stack & Runtimes Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
        {
          waveTitle: 'Designing Terminal & Sandbox',
          landmarkSlug: 'terminal',
          relatedSlugs: ['handshake'],
          specialistAgent: 'interaction',
          scrollTargetId: 'developer-terminal',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'developer-terminal',
              cursorId: 'architect',
              taskText: 'Drafting Terminal Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'terminal-handshake-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 05. Terminal & Handshake [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.32,
            },
            {
              elementId: 'terminal-heading',
              cursorId: 'typography',
              taskText: 'Typing Terminal Heading [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.4,
            },
            {
              elementId: 'terminal-quick-cmds',
              cursorId: 'interaction',
              taskText: 'Soldering Query Commands (Chris)',
              revealType: 'button-solder',
              duration: 0.36,
            },
            {
              elementId: 'terminal-titlebar',
              cursorId: 'editor',
              taskText: 'Styling Terminal Chrome [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.34,
            },
            {
              elementId: 'terminal-window-chassis',
              cursorId: 'builder',
              taskText: 'Assembling 128Hz CLI Chassis (Sarah)',
              revealType: 'assembly',
              duration: 0.42,
            },
            {
              elementId: 'terminal-footer-telemetry',
              cursorId: 'interaction',
              taskText: 'Binding Edge CLI Telemetry (Chris)',
              revealType: 'border-seal',
              duration: 0.34,
            },
            {
              elementId: 'developer-terminal',
              cursorId: 'finisher',
              taskText: 'Sealing Terminal Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
      ],
    },
    {
      stage: 'stage_interaction',
      stageIndex: 5,
      name: '6. Broadcast & Contributions',
      progressPct: 76,
      tasks: [],
      waves: [
        {
          waveTitle: 'Designing Creative Broadcast',
          landmarkSlug: 'broadcast',
          specialistAgent: 'editor',
          scrollTargetId: 'creative-broadcast',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'creative-broadcast',
              cursorId: 'architect',
              taskText: 'Drafting Broadcast Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'creative-broadcast-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 06. Creative Broadcast [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'creative-broadcast-heading',
              cursorId: 'typography',
              taskText: 'Typing Code to Motion [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.4,
            },
            {
              elementId: 'creative-reel-btn',
              cursorId: 'interaction',
              taskText: 'Wiring Reel Player Trigger (Chris)',
              revealType: 'button-solder',
              duration: 0.34,
            },
            {
              elementId: 'creative-youtube-btn',
              cursorId: 'interaction',
              taskText: 'Wiring Broadcast Channel Link (Chris)',
              revealType: 'button-solder',
              duration: 0.34,
            },
            {
              elementId: 'creative-video-card-0',
              cursorId: 'editor',
              taskText: 'Grading Showreel Card 01 [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.4,
            },
            {
              elementId: 'creative-video-card-1',
              cursorId: 'builder',
              taskText: 'Assembling Showreel Card 02 (Sarah)',
              revealType: 'assembly',
              duration: 0.4,
            },
            {
              elementId: 'creative-video-card-2',
              cursorId: 'editor',
              taskText: 'Grading Showreel Card 03 [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.4,
            },
            {
              elementId: 'creative-broadcast',
              cursorId: 'finisher',
              taskText: 'Sealing Broadcast Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
        {
          waveTitle: 'Designing Contributions & Codebase',
          landmarkSlug: 'contributions',
          specialistAgent: 'builder',
          scrollTargetId: 'open-source',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'open-source',
              cursorId: 'architect',
              taskText: 'Drafting Contributions Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'open-source-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling 07. Contributions [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'open-source-heading',
              cursorId: 'typography',
              taskText: 'Typing Open Source Packages [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.4,
            },
            {
              elementId: 'open-source-github-btn',
              cursorId: 'interaction',
              taskText: 'Wiring GitHub Repo Trigger (Chris)',
              revealType: 'button-solder',
              duration: 0.34,
            },
            {
              elementId: 'repo-card-streetrush',
              cursorId: 'builder',
              taskText: 'Building StreetRush Repo Card (Sarah)',
              revealType: 'assembly',
              duration: 0.4,
            },
            {
              elementId: 'repo-card-lavalink',
              cursorId: 'editor',
              taskText: 'Styling Lavalink Cluster Card [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.4,
            },
            {
              elementId: 'open-source',
              cursorId: 'finisher',
              taskText: 'Sealing Contributions Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
      ],
    },
    {
      stage: 'stage_verification',
      stageIndex: 6,
      name: '7. Pricing, Handshake & Footer',
      progressPct: 95,
      tasks: [],
      waves: [
        {
          waveTitle: 'Designing Engagement Models & Pricing',
          landmarkSlug: 'pricing',
          relatedSlugs: ['engagement-models'],
          specialistAgent: 'builder',
          scrollTargetId: 'engagement-pricing',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'engagement-pricing',
              cursorId: 'architect',
              taskText: 'Drafting Engagement & Pricing Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'pricing-eyebrow',
              cursorId: 'typography',
              taskText: 'Labeling Engagement Models [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.3,
            },
            {
              elementId: 'pricing-availability-badge',
              cursorId: 'builder',
              taskText: 'Assembling Availability Badge (Sarah)',
              revealType: 'border-seal',
              duration: 0.32,
            },
            {
              elementId: 'pricing-section-heading',
              cursorId: 'typography',
              taskText: 'Typing Pricing Tiers Heading [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.4,
            },
            {
              elementId: 'pricing-intro-copy',
              cursorId: 'editor',
              taskText: 'Styling Engagement Scope [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.36,
            },
            {
              elementId: 'pricing-tiers-grid',
              cursorId: 'architect',
              taskText: 'Aligning 3-Column Pricing Grid [+] (Alex)',
              revealType: 'box-drag',
              duration: 0.34,
            },
            {
              elementId: 'pricing-tier-audit',
              cursorId: 'builder',
              taskText: 'Assembling Audit Tier Card (Sarah)',
              revealType: 'assembly',
              duration: 0.42,
            },
            {
              elementId: 'pricing-tier-sprint',
              cursorId: 'editor',
              taskText: 'Polishing Sprint Tier Gradient [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.42,
            },
            {
              elementId: 'pricing-tier-retainer',
              cursorId: 'interaction',
              taskText: 'Wiring Retainer Tier CTA (Chris)',
              revealType: 'button-solder',
              duration: 0.42,
            },
            {
              elementId: 'engagement-pricing',
              cursorId: 'finisher',
              taskText: 'Sealing Engagement & Pricing Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.34,
            },
          ],
        },
        {
          waveTitle: 'Designing Direct Handshake',
          landmarkSlug: 'handshake',
          specialistAgent: 'interaction',
          scrollTargetId: 'direct-handshake',
          scrollBlock: 'center',
          tasks: [
            {
              elementId: 'direct-handshake',
              cursorId: 'architect',
              taskText: 'Drafting Handshake Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'handshake-status-pill',
              cursorId: 'builder',
              taskText: 'Mounting Handshake Pill (Sarah)',
              revealType: 'border-seal',
              duration: 0.32,
            },
            {
              elementId: 'handshake-heading',
              cursorId: 'typography',
              taskText: 'Typing Direct Handshake CTA [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.42,
            },
            {
              elementId: 'handshake-copy',
              cursorId: 'editor',
              taskText: 'Polishing Handshake Copy [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.36,
            },
            {
              elementId: 'handshake-cta-buttons',
              cursorId: 'interaction',
              taskText: 'Soldering Handshake Controls (Chris)',
              revealType: 'button-solder',
              duration: 0.36,
            },
            {
              elementId: 'handshake-direct-links',
              cursorId: 'editor',
              taskText: 'Styling Direct Contact Links [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.34,
            },
            {
              elementId: 'direct-handshake',
              cursorId: 'finisher',
              taskText: 'Sealing Handshake Glass [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.32,
            },
          ],
        },
        {
          waveTitle: 'Designing & Sealing Footer',
          landmarkSlug: 'footer',
          specialistAgent: 'builder',
          scrollTargetId: 'footer',
          scrollBlock: 'end',
          tasks: [
            {
              elementId: 'footer',
              cursorId: 'architect',
              taskText: 'Drafting Footer Wireframe [+] (Alex)',
              revealType: 'wireframe-draft',
              duration: 0.34,
            },
            {
              elementId: 'footer-watermark-brand',
              cursorId: 'typography',
              taskText: 'Typesetting Footer Monolith [I] (Jordan)',
              revealType: 'typewriter',
              duration: 0.38,
            },
            {
              elementId: 'footer-col-node',
              cursorId: 'builder',
              taskText: 'Building Node Status Column (Sarah)',
              revealType: 'assembly',
              duration: 0.38,
            },
            {
              elementId: 'footer-col-repos',
              cursorId: 'architect',
              taskText: 'Aligning Footer Repo Links [+] (Alex)',
              revealType: 'box-drag',
              duration: 0.38,
            },
            {
              elementId: 'footer-col-deployments',
              cursorId: 'editor',
              taskText: 'Styling Live Deployments [✒] (Morgan)',
              revealType: 'color-polish',
              duration: 0.38,
            },
            {
              elementId: 'footer-col-legal',
              cursorId: 'interaction',
              taskText: 'Wiring Legal & SpeedTest Controls (Chris)',
              revealType: 'button-solder',
              duration: 0.38,
            },
            {
              elementId: 'footer-bottom-strip',
              cursorId: 'builder',
              taskText: 'Assembling Footer Copyright (Sarah)',
              revealType: 'assembly',
              duration: 0.36,
            },
            {
              elementId: 'footer',
              cursorId: 'finisher',
              taskText: 'Sealing Footer Glass & Telemetry [✓] (Prince)',
              revealType: 'glass-seal',
              duration: 0.34,
            },
          ],
        },
      ],
    },
    {
      stage: 'stage_complete',
      stageIndex: 7,
      name: '8. Complete & Live',
      progressPct: 100,
      scrollTargetId: 'intro',
      scrollBlock: 'start',
      tasks: [],
    },
  ]);

  // Direct-DOM Progress & Discrete Stage Updater (avoids per-pixel React re-renders during scroll)
  const updateProgressDirect = useCallback(
    (pct: number, forceSyncState = false) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      progressValueRef.current = clamped;

      const sIdx = Math.min(7, Math.floor((clamped / 100) * 8));
      const stageInfo = STAGES_LIST[sIdx] || STAGES_LIST[0];
      const theme = STAGE_THEME_COLORS[stageInfo.id] || STAGE_THEME_COLORS.stage_blueprint;

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${clamped}%`;
        progressBarRef.current.style.backgroundColor = theme.primary;
        progressBarRef.current.style.boxShadow = `0 0 12px ${theme.primary}`;
      }
      if (hudProgressBarRef.current) {
        hudProgressBarRef.current.style.width = `${clamped}%`;
        hudProgressBarRef.current.style.backgroundColor = theme.primary;
      }

      if (sIdx !== lastStageIdxRef.current || forceSyncState) {
        lastStageIdxRef.current = sIdx;
        if (typeof document !== 'undefined') {
          document.documentElement.style.setProperty('--blueprint-stroke', theme.primary);
          document.documentElement.style.setProperty('--blueprint-stroke-rgb', theme.rgb);
        }
        setStage(stageInfo.id);
        setStageIndex(sIdx);
        setProgress(clamped);
        onStageChange?.(stageInfo.id);
      }
    },
    [onStageChange]
  );

  const stopAutoScrollCamera = useCallback(() => {
    autoScrollActiveRef.current = false;
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }
    if (typeof document !== 'undefined' && prevHtmlScrollBehaviorRef.current !== '__unset__') {
      document.documentElement.style.scrollBehavior = prevHtmlScrollBehaviorRef.current;
      prevHtmlScrollBehaviorRef.current = '__unset__';
    }
  }, []);

  const startAutoScrollCamera = useCallback(
    (runIdToWatch: number) => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      stopAutoScrollCamera();

      prevHtmlScrollBehaviorRef.current = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';

      autoScrollTargetYRef.current = window.scrollY || window.pageYOffset || 0;
      autoScrollActiveRef.current = true;
      let lastCameraMs = performance.now();

      const stepAutoScroll = (nowMs: number) => {
        if (
          !autoScrollActiveRef.current ||
          sequenceAbortRef.current ||
          runIdRef.current !== runIdToWatch ||
          playbackModeRef.current !== 'auto'
        ) {
          stopAutoScrollCamera();
          return;
        }

        const dt = Math.min(0.05, Math.max(0.004, (nowMs - lastCameraMs) / 1000));
        lastCameraMs = nowMs;

        if (!isPausedRef.current) {
          const curY = window.scrollY || window.pageYOffset || 0;
          const vh = window.innerHeight || 900;
          const docH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
          const maxY = Math.max(0, docH - vh);
          const goalY = Math.max(0, Math.min(maxY, autoScrollTargetYRef.current));
          const diff = goalY - curY;

          if (Math.abs(diff) > 0.6) {
            const effSpeed =
              (engineSpeedRef.current || 1.0) * (reducedMotionRef.current ? 2.6 : 1.0);
            if (reducedMotionRef.current) {
              window.scrollTo(0, goalY);
            } else {
              const isReturningUp = goalY === 0 && diff < -120;
              let step = diff * (1 - Math.exp(-(isReturningUp ? 12.0 : 10.5) * effSpeed * dt));
              const maxStep = (isReturningUp ? 7200 : 1650) * effSpeed * dt;
              const minStep = 165 * effSpeed * dt;
              if (Math.abs(step) > maxStep) {
                step = Math.sign(diff) * maxStep;
              } else if (Math.abs(diff) > 3 && Math.abs(step) < minStep) {
                step = Math.sign(diff) * Math.min(Math.abs(diff), minStep);
              }
              const nextY = curY + step;
              window.scrollTo(0, nextY);
              lastScrollYRef.current = nextY;
            }
          }
        }

        autoScrollRafRef.current = requestAnimationFrame(stepAutoScroll);
      };

      autoScrollRafRef.current = requestAnimationFrame(stepAutoScroll);
    },
    [stopAutoScrollCamera]
  );

  // Main Multi-Agent Swarm Auto-Scroll Line-by-Line Construction Engine
  const constructAllDivsProgressively = useCallback(async () => {
    if (isConstructingRef.current) return;
    isConstructingRef.current = true;
    sequenceAbortRef.current = false;
    const currentRunId = ++runIdRef.current;

    const coordinator = coordinatorRef.current;
    const stages = SWARM_STAGES.current;
    const getEffectiveSpeed = () => {
      const base = engineSpeedRef.current || 1.0;
      return reducedMotionRef.current ? base * 2.6 : base;
    };

    const isAborted = () =>
      sequenceAbortRef.current ||
      runIdRef.current !== currentRunId ||
      playbackModeRef.current !== 'auto';

    const waitWhilePaused = async () => {
      while (isPausedRef.current && !isAborted()) {
        await new Promise((r) => setTimeout(r, 60));
      }
    };

    // Glides smooth auto-scroll camera monotonically downward so each line arrives comfortably in focus
    const glideCameraToElement = async (
      el: HTMLElement | null,
      mode: 'section-top' | 'line' | 'footer-bottom' = 'line',
      monotonic = true
    ) => {
      if (!el || isAborted() || !el.isConnected) return;
      await waitWhilePaused();
      if (isAborted()) return;

      const vh = window.innerHeight || 900;
      const curY = window.scrollY || window.pageYOffset || 0;
      const rect = el.getBoundingClientRect();
      const docTop = rect.top + curY;
      const docBottom = rect.bottom + curY;
      const docH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      const maxY = Math.max(0, docH - vh);

      let desiredY = curY;
      if (mode === 'footer-bottom') {
        desiredY = Math.max(0, Math.min(maxY, docBottom - vh + 24));
      } else if (mode === 'section-top') {
        desiredY = Math.max(0, Math.min(maxY, docTop - 96));
      } else {
        desiredY = Math.max(0, Math.min(maxY, docTop - Math.round(vh * 0.42)));
      }

      if (monotonic) {
        desiredY = Math.max(autoScrollTargetYRef.current, desiredY);
      }

      autoScrollTargetYRef.current = desiredY;

      // Start building as soon as the element enters the comfortable upper/mid band while camera keeps gliding smoothly
      const effSpeed = getEffectiveSpeed();
      const maxWaitMs = Math.max(70, (mode === 'section-top' ? 190 : 120) / effSpeed);
      const startedWait = performance.now();

      while (!isAborted()) {
        await waitWhilePaused();
        if (isAborted()) break;
        const liveRect = el.getBoundingClientRect();
        const nowY = window.scrollY || window.pageYOffset || 0;
        const distRemaining = Math.abs(desiredY - nowY);
        const comfortablyInView =
          mode === 'footer-bottom'
            ? liveRect.bottom <= vh + 64 && liveRect.top < vh - 32
            : liveRect.top <= vh * 0.9 && liveRect.bottom >= 64;

        if (comfortablyInView || distRemaining < 4) {
          break;
        }
        if (performance.now() - startedWait >= maxWaitMs) {
          break;
        }
        await new Promise((r) => setTimeout(r, 16));
      }
    };

    const visitedElementIds = new Set<string>();
    const totalEstimatedTasks = Math.max(
      1,
      stages.reduce(
        (acc, st) =>
          acc +
          st.tasks.length +
          (st.waves?.reduce((wa, wv) => wa + wv.tasks.length, 0) || 0),
        0
      )
    );
    let completedTasksCount = 0;
    let previousLeadAgent: CursorAgentId = 'architect';

    try {
      dispatchSwarmVentState('opening');

      // Step 0: Initialize DOM Target Registry, global data-construct attributes, and registered landmarks
      if (typeof document !== 'undefined') {
        document.body.classList.add('devsys-constructing');
        if (domTargetRegistry.getAllTargets().length < 15) {
          domTargetRegistry.initializeGlobalConstructAttributes(document.body, 'pending');
        }
        const canvasContainer = document.getElementById('swarm-canvas-container');
        if (canvasContainer) {
          const summary = domTargetRegistry.getLandmarksSummary().filter((l) => l.registeredCount > 0);
          canvasContainer.dataset.registeredLandmarks = summary.map((l) => l.slug).join(',');
          canvasContainer.dataset.landmarkLabels = summary.map((l) => l.key).join(',');
          canvasContainer.dataset.handoffCount = '0';
          PORTFOLIO_DOM_LANDMARKS.forEach((l) => {
            canvasContainer.setAttribute(`data-landmark-${l.slug}`, 'pending');
          });
        }
        const allConstructable = document.querySelectorAll('[data-construct]');
        allConstructable.forEach((el) => {
          if (el.id === 'main-navbar-header' || el.closest('#main-navbar-header')) return;
          if (el.getAttribute('data-construct') !== 'constructing') {
            el.setAttribute('data-construct', 'pending');
          }
        });
      }

      updateProgressDirect(4, true);
      startAutoScrollCamera(currentRunId);

      // Step 0.5: Open Swarm AC Vent / chest in Navbar and deploy all 6 cursors downward
      await emergeCursorsFromSwarmButton(Math.min(1.15, getEffectiveSpeed()));
      if (isAborted()) return;

      coordinator.agents.forEach((ag) => {
        ag.status = 'idle';
        ag.toolType = 'cursor';
        ag.idleAnchor = { x: ag.x, y: ag.y };
        ag.activeTask = 'Auto-scrolling & designing line by line';
      });
      coordinator.notifyAgents();
      await new Promise((r) => setTimeout(r, Math.max(40, 80 / getEffectiveSpeed())));

      for (let sIdx = 0; sIdx < stages.length; sIdx++) {
        if (isAborted()) break;
        await waitWhilePaused();
        if (isAborted()) break;

        const stageConfig = stages[sIdx];

        setStage(stageConfig.stage);
        setStageIndex(stageConfig.stageIndex);
        onStageChange?.(stageConfig.stage);

        // Stage Theme Color Transition
        const stageTheme =
          STAGE_THEME_COLORS[stageConfig.stage] || STAGE_THEME_COLORS.stage_blueprint;
        if (typeof document !== 'undefined') {
          document.documentElement.style.setProperty('--blueprint-stroke', stageTheme.primary);
          document.documentElement.style.setProperty('--blueprint-stroke-rgb', stageTheme.rgb);
        }

        // Stage 8: Smooth completion & return to Hero top
        if (stageConfig.stage === 'stage_complete') {
          await new Promise((r) => setTimeout(r, Math.max(80, 220 / getEffectiveSpeed())));
          if (isAborted()) break;

          // Smoothly glide camera back to the top hero once footer is finished
          autoScrollTargetYRef.current = 0;
          const returnStart = performance.now();
          const returnCapMs = Math.max(300, 1250 / getEffectiveSpeed());
          while (!isAborted() && (window.scrollY || 0) > 6 && performance.now() - returnStart < returnCapMs) {
            await waitWhilePaused();
            await new Promise((r) => setTimeout(r, 16));
          }
          if (!isAborted() && (window.scrollY || 0) > 4) {
            window.scrollTo(0, 0);
          }
          break;
        }

        // Live Swarm Density Agent Pool across the 6 specialized personas
        const densityNow = swarmDensityRef.current;
        const activeCursorPool: CursorAgentId[] =
          densityNow === 'low'
            ? ['architect', 'typography']
            : densityNow === 'medium'
            ? ['architect', 'typography', 'builder', 'interaction']
            : ['architect', 'typography', 'builder', 'editor', 'interaction', 'finisher'];

        const stageWaves: SwarmWaveConfig[] =
          stageConfig.waves && stageConfig.waves.length > 0
            ? stageConfig.waves
            : [
                {
                  waveTitle: stageConfig.name,
                  scrollTargetId: stageConfig.scrollTargetId,
                  scrollBlock: stageConfig.scrollBlock,
                  tasks: stageConfig.tasks,
                },
              ];

        // On final verification stage, append any extra registered [data-landmark] sections not yet covered
        if (stageConfig.stage === 'stage_verification') {
          const coveredSlugs = new Set<string>();
          stages.forEach((st) => {
            st.waves?.forEach((wv) => {
              if (wv.landmarkSlug) coveredSlugs.add(wv.landmarkSlug);
              wv.relatedSlugs?.forEach((rs) => coveredSlugs.add(rs));
            });
          });
          PORTFOLIO_DOM_LANDMARKS.forEach((spec) => {
            if (coveredSlugs.has(spec.slug)) return;
            const secEl = resolveSectionTargetByLandmark(spec.slug, spec.sectionId);
            if (!secEl) return;
            coveredSlugs.add(spec.slug);
            stageWaves.unshift({
              waveTitle: `Designing ${spec.key}`,
              landmarkSlug: spec.slug,
              specialistAgent: spec.leadAgent === 'finisher' ? 'builder' : spec.leadAgent,
              scrollTargetId: secEl.id,
              scrollBlock: 'center',
              tasks: [
                {
                  elementId: secEl.id,
                  cursorId: 'architect',
                  taskText: `Drafting ${spec.key} Wireframe [+] (Alex)`,
                  revealType: 'wireframe-draft',
                  duration: 0.34,
                },
                {
                  elementId: secEl.id,
                  cursorId: 'finisher',
                  taskText: `Sealing ${spec.key} Glass [✓] (Prince)`,
                  revealType: 'glass-seal',
                  duration: 0.32,
                },
              ],
            });
          });
        }

        for (let wIdx = 0; wIdx < stageWaves.length; wIdx++) {
          if (isAborted()) break;
          await waitWhilePaused();
          if (isAborted()) break;

          const wave = stageWaves[wIdx];
          const liveEffSpeed = getEffectiveSpeed();
          const sectionContainer = resolveSectionTargetByLandmark(
            wave.landmarkSlug,
            wave.scrollTargetId
          );
          const resolvedSectionId = sectionContainer?.id || wave.scrollTargetId;
          const isNavbarWave = resolvedSectionId === 'main-navbar-header';
          const isFooterWave =
            resolvedSectionId === 'footer' || resolvedSectionId === 'main-footer-section';

          const waveSlugs = Array.from(
            new Set(
              [wave.landmarkSlug, ...(wave.relatedSlugs || [])].filter(
                (s): s is string => Boolean(s)
              )
            )
          );

          waveSlugs.forEach((slug) => syncLandmarkContainerStatus(slug, 'constructing'));

          const wireframeTask = wave.tasks.find((t) => t.revealType === 'wireframe-draft');
          const closingSealTask = wave.tasks.find((t) => t.revealType === 'glass-seal');
          const innerWaveTasks = wave.tasks.filter(
            (t) => t.revealType !== 'wireframe-draft' && t.revealType !== 'glass-seal'
          );

          const stageMeta = STAGES_LIST.find((s) => s.id === stageConfig.stage);
          const rawSpecialist =
            wave.specialistAgent ||
            innerWaveTasks[0]?.cursorId ||
            (stageMeta?.leadAgent !== 'architect' && stageMeta?.leadAgent !== 'finisher'
              ? stageMeta?.leadAgent
              : undefined) ||
            'builder';
          const normalizedSpecialist: CursorAgentId =
            rawSpecialist === 'designer'
              ? 'builder'
              : rawSpecialist === 'content'
              ? 'editor'
              : activeCursorPool.includes(rawSpecialist)
              ? rawSpecialist
              : activeCursorPool[0];

          // PHASE 1: Glide smoothly to section header & draft wireframe
          if (wireframeTask && resolvedSectionId) {
            const draftTargetEl = document.getElementById(wireframeTask.elementId) || sectionContainer;
            if (draftTargetEl) {
              if (!isNavbarWave) {
                await glideCameraToElement(draftTargetEl, 'section-top', true);
                if (isAborted()) break;
              }

              if ((sIdx > 0 || wIdx > 0) && previousLeadAgent !== 'architect') {
                await coordinator.handoff({
                  from: previousLeadAgent,
                  to: 'architect',
                  section: wave.waveTitle,
                  target: draftTargetEl.id,
                  taskDescription: `${wave.waveTitle} · Alex drafting wireframe`,
                  speedMultiplier: liveEffSpeed * 1.35,
                });
                if (isAborted()) break;
              }
              previousLeadAgent = 'architect';

              const draftCoords = coordinator.getElementCoordinates(draftTargetEl.id);
              const architectAgent = coordinator.agents.get('architect');
              if (draftCoords) {
                const vw = window.innerWidth || 1440;
                const vh = window.innerHeight || 900;
                const safeX = Math.max(48, Math.min(vw - 64, draftCoords.centerX));
                const safeY = Math.max(82, Math.min(vh - 64, Math.min(draftCoords.top + 88, draftCoords.centerY)));

                if (architectAgent) {
                  architectAgent.activeTask = wireframeTask.taskText;
                  architectAgent.currentTask = wireframeTask.taskText;
                  architectAgent.status = 'moving';
                  coordinator.notifyAgents();
                }

                const travelDist = Math.hypot(
                  safeX - (architectAgent?.x || safeX),
                  safeY - (architectAgent?.y || safeY)
                );
                await coordinator.moveCursorAlongPath({
                  cursorId: 'architect',
                  targetX: safeX,
                  targetY: safeY,
                  targetElementId: draftTargetEl.id,
                  duration: Math.max(0.08, Math.min(0.18, 0.08 + travelDist / 2600)) / liveEffSpeed,
                  speedMultiplier: liveEffSpeed * 1.65,
                });
                if (isAborted()) break;

                spawnSparks(
                  architectAgent?.x || safeX,
                  architectAgent?.y || safeY,
                  architectAgent?.color || '#3b82f6',
                  5
                );
                await coordinator.triggerDOMConstruction(
                  draftTargetEl.id,
                  'architect',
                  'wireframe-draft',
                  wireframeTask.duration,
                  liveEffSpeed
                );
                if (isAborted()) break;
                coordinator.markSectionConstructed(stageConfig.stage);
                completedTasksCount++;
              }
            }
          } else if (
            (sIdx > 0 || wIdx > 0) &&
            resolvedSectionId &&
            previousLeadAgent !== normalizedSpecialist
          ) {
            await coordinator.handoff({
              from: previousLeadAgent,
              to: normalizedSpecialist,
              section: wave.waveTitle,
              target: resolvedSectionId,
              taskDescription: `${wave.waveTitle} · Handoff to ${
                coordinator.agents.get(normalizedSpecialist)?.name || normalizedSpecialist
              }`,
              speedMultiplier: liveEffSpeed * 1.35,
            });
            if (isAborted()) break;
            previousLeadAgent = normalizedSpecialist;
          }

          // Collect inner tasks + dynamic targets belonging to this wave, deduplicated
          const waveTaskMap = new Map<string, SwarmTask>();
          innerWaveTasks.forEach((t) => {
            if (!waveTaskMap.has(t.elementId)) {
              waveTaskMap.set(t.elementId, t);
            }
          });

          if (!isNavbarWave && innerWaveTasks.length < 3) {
            const landmarkTargets = waveSlugs.flatMap((slug) =>
              domTargetRegistry.getTargetsForLandmark(slug)
            );
            const containerDynamic = sectionContainer
              ? domTargetRegistry
                  .getAllTargets()
                  .filter((dt) => sectionContainer.contains(dt.element))
              : [];

            Array.from(
              new Map([...landmarkTargets, ...containerDynamic].map((t) => [t.id, t])).values()
            )
              .filter((dt) => {
                if (visitedElementIds.has(dt.id) || waveTaskMap.has(dt.id)) return false;
                if (dt.id === resolvedSectionId) return false;
                if (dt.element.closest('#main-navbar-header')) return false;
                if (['section', 'footer', 'header'].includes(dt.tag)) return false;
                const parentCard = dt.element.closest(CARD_OR_GROUP_SELECTOR);
                if (parentCard && parentCard !== dt.element) return false;
                return true;
              })
              .slice(0, Math.max(0, 4 - innerWaveTasks.length))
              .forEach((dt) => {
                waveTaskMap.set(dt.id, {
                  elementId: dt.id,
                  cursorId: dt.assignedAgent,
                  taskText: dt.actionText,
                  revealType: dt.revealType,
                  duration: Math.min(0.32, Math.max(0.2, dt.duration * 0.62)),
                });
              });
          }

          // Measure live document top & left so we sort STRICTLY TOP-TO-BOTTOM, LEFT-TO-RIGHT (Line by Line)
          const syNow = window.scrollY || window.pageYOffset || 0;
          const sxNow = window.scrollX || window.pageXOffset || 0;
          const measuredLineItems = Array.from(waveTaskMap.values())
            .map((task) => {
              const el = document.getElementById(task.elementId);
              if (!el || !el.isConnected) return null;
              const r = el.getBoundingClientRect();
              if (r.width < 2 || r.height < 2) return null;
              return {
                task,
                el,
                docTop: r.top + syNow,
                docLeft: r.left + sxNow,
                height: r.height,
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
            .sort((a, b) => {
              if (Math.abs(a.docTop - b.docTop) > 44) {
                return a.docTop - b.docTop;
              }
              return a.docLeft - b.docLeft;
            });

          // Partition into Visual Horizontal Lines (same Y within ~48px tolerance)
          const visualLines: Array<typeof measuredLineItems> = [];
          for (const item of measuredLineItems) {
            const currentLine = visualLines[visualLines.length - 1];
            if (!currentLine) {
              visualLines.push([item]);
            } else {
              const baselineTop = currentLine[0].docTop;
              if (Math.abs(item.docTop - baselineTop) <= 48) {
                currentLine.push(item);
              } else {
                visualLines.push([item]);
              }
            }
          }

          setActiveHandoff({
            id: `swarm-${stageConfig.stage}-w${wIdx}-${Date.now()}`,
            fromCursor: previousLeadAgent,
            toCursor: normalizedSpecialist,
            section: wave.waveTitle,
            targetElement: resolvedSectionId || '',
            taskDescription: `Designing ${wave.waveTitle} · Line by line`,
            completed: false,
            progress: 0,
          });

          // PHASE 2: Execute Visual Line by Visual Line down the page as auto-scroll tracks every line
          for (let lineIdx = 0; lineIdx < visualLines.length; lineIdx++) {
            if (isAborted()) break;
            await waitWhilePaused();
            if (isAborted()) break;

            const lineItems = visualLines[lineIdx];
            if (!lineItems || lineItems.length === 0) continue;

            if (!isNavbarWave) {
              await glideCameraToElement(
                lineItems[0].el,
                isFooterWave && lineIdx === visualLines.length - 1 ? 'footer-bottom' : 'line',
                true
              );
              if (isAborted()) break;
            }

            // Assign a unique cursor from activeCursorPool to each item on this horizontal line
            const usedOnLine = new Set<CursorAgentId>();
            const lineAssignments = lineItems.map((item, colIdx) => {
              const rawPreferred =
                item.task.cursorId === 'designer'
                  ? 'builder'
                  : item.task.cursorId === 'content'
                  ? 'editor'
                  : item.task.cursorId;
              let assignedCursor: CursorAgentId = activeCursorPool[colIdx % activeCursorPool.length];
              if (activeCursorPool.includes(rawPreferred) && !usedOnLine.has(rawPreferred)) {
                assignedCursor = rawPreferred;
              } else {
                const free = activeCursorPool.find((id) => !usedOnLine.has(id));
                if (free) assignedCursor = free;
              }
              usedOnLine.add(assignedCursor);
              return { ...item, cursorId: assignedCursor, colIdx };
            });

                const liveSpeedNow = getEffectiveSpeed();
            await Promise.all(
              lineAssignments.map(async ({ task, el, cursorId, colIdx }) => {
                if (isAborted()) return;
                if (colIdx > 0) {
                  await new Promise((r) =>
                    setTimeout(r, Math.max(12, (colIdx * 24) / liveSpeedNow))
                  );
                }
                if (isAborted()) return;
                await waitWhilePaused();
                if (isAborted()) return;

                const coords = coordinator.getElementCoordinates(task.elementId);
                if (!coords) return;

                const agent = coordinator.agents.get(cursorId);
                const travelDist = Math.hypot(
                  coords.centerX - (agent?.x || coords.centerX),
                  coords.centerY - (agent?.y || coords.centerY)
                );
                const moveDur =
                  Math.max(0.05, Math.min(0.13, 0.05 + travelDist / 3400)) / liveSpeedNow;

                if (agent) {
                  agent.activeTask = task.taskText;
                  agent.currentTask = task.taskText;
                  agent.status = 'moving';
                  coordinator.notifyAgents();
                }

                await coordinator.moveCursorAlongPath({
                  cursorId,
                  targetX: coords.centerX,
                  targetY: coords.centerY,
                  targetElementId: task.elementId,
                  duration: moveDur,
                  speedMultiplier: liveSpeedNow * 1.85,
                });

                if (isAborted()) return;
                await waitWhilePaused();
                if (isAborted()) return;

                const hitCoords = coordinator.getElementCoordinates(task.elementId) || coords;
                spawnSparks(
                  agent?.x || hitCoords.centerX,
                  agent?.y || hitCoords.centerY,
                  agent?.color || stageTheme.primary,
                  4
                );

                await coordinator.triggerDOMConstruction(
                  task.elementId,
                  cursorId,
                  task.revealType,
                  task.duration,
                  liveSpeedNow
                );

                if (isAborted()) return;

                coordinator.completeConstruction(task.elementId);
                if (el.matches(CARD_OR_GROUP_SELECTOR)) {
                  coordinator.completeMicroChildren(el, visitedElementIds);
                }
                coordinator.markSectionConstructed(stageConfig.stage);
                visitedElementIds.add(task.elementId);

                completedTasksCount++;
                const livePct = Math.min(
                  98,
                  Math.max(6, Math.round((completedTasksCount / totalEstimatedTasks) * 96))
                );
                updateProgressDirect(livePct);

                const finishedCoords = coordinator.getElementCoordinates(task.elementId) || hitCoords;
                if (agent) {
                  agent.status = 'idle';
                  agent.toolType = 'cursor';
                  agent.activeTask = 'Following line sequence';
                  agent.currentTask = 'Ready for next line';
                  agent.idleAnchor = { x: finishedCoords.centerX, y: finishedCoords.centerY };
                  coordinator.notifyAgents();
                }
              })
            );
          }

          if (isAborted()) break;

          // Ensure navbar controls stay 100% live & clickable immediately after Navbar Stage 1 completes
          if (isNavbarWave && typeof document !== 'undefined') {
            document.querySelectorAll<HTMLElement>('#main-navbar-header [data-construct]').forEach((navEl) => {
              if (navEl.id) {
                coordinator.completeConstruction(navEl.id);
                visitedElementIds.add(navEl.id);
              }
            });
          }

          // PHASE 3: Closing Handoff to Finisher (Prince) & Wireframe-to-Glass Section Seal
          if (closingSealTask && resolvedSectionId) {
            const sealTargetEl =
              document.getElementById(closingSealTask.elementId) || sectionContainer;
            if (sealTargetEl) {
              if (isFooterWave) {
                await glideCameraToElement(sealTargetEl, 'footer-bottom', true);
                if (isAborted()) break;
              }

              const sealLeadAgent: CursorAgentId = activeCursorPool.includes('finisher')
                ? 'finisher'
                : activeCursorPool[activeCursorPool.length - 1];
              previousLeadAgent = sealLeadAgent;

              const sealCoords = coordinator.getElementCoordinates(sealTargetEl.id);
              const sealAgent = coordinator.agents.get(sealLeadAgent);
              if (sealCoords) {
                const vw = window.innerWidth || 1440;
                const vh = window.innerHeight || 900;
                const safeSealX = Math.max(48, Math.min(vw - 64, sealCoords.centerX));
                const safeSealY = Math.max(82, Math.min(vh - 64, sealCoords.centerY));

                if (sealAgent) {
                  sealAgent.activeTask = closingSealTask.taskText;
                  sealAgent.currentTask = closingSealTask.taskText;
                  sealAgent.status = 'moving';
                  coordinator.notifyAgents();
                }

                await coordinator.moveCursorAlongPath({
                  cursorId: sealLeadAgent,
                  targetX: safeSealX,
                  targetY: safeSealY,
                  targetElementId: sealTargetEl.id,
                  duration: 0.14 / liveEffSpeed,
                  speedMultiplier: liveEffSpeed * 1.65,
                });
                if (isAborted()) break;

                spawnSparks(
                  sealAgent?.x || safeSealX,
                  sealAgent?.y || safeSealY,
                  '#06b6d4',
                  6
                );
                await coordinator.triggerDOMConstruction(
                  sealTargetEl.id,
                  sealLeadAgent,
                  'glass-seal',
                  closingSealTask.duration,
                  liveEffSpeed * 1.2
                );
                if (isAborted()) break;
                coordinator.completeConstruction(sealTargetEl.id);
                coordinator.completeMicroChildren(sealTargetEl, visitedElementIds);
                visitedElementIds.add(sealTargetEl.id);
                completedTasksCount++;

                if (sealAgent) {
                  sealAgent.status = 'idle';
                  sealAgent.toolType = 'cursor';
                  sealAgent.activeTask = 'Ready for next section';
                  sealAgent.idleAnchor = { x: safeSealX, y: safeSealY };
                  coordinator.notifyAgents();
                }
              }
            }
          }

          waveSlugs.forEach((slug) => syncLandmarkContainerStatus(slug, 'built'));
        }

        if (isAborted()) break;

        // Smooth inter-stage breath
        await new Promise((r) => setTimeout(r, Math.max(16, 30 / getEffectiveSpeed())));
      }

      if (!isAborted()) {
        coordinator.forceCompleteAll();
        if (typeof document !== 'undefined') {
          document.body.classList.remove('devsys-constructing');
          document.querySelectorAll('[data-construct]').forEach((el) => {
            el.setAttribute('data-construct', 'built');
          });
          const canvasContainer = document.getElementById('swarm-canvas-container');
          if (canvasContainer) {
            PORTFOLIO_DOM_LANDMARKS.forEach((l) => {
              canvasContainer.setAttribute(`data-landmark-${l.slug}`, 'built');
            });
          }
        }
        updateProgressDirect(100, true);
        setStage('stage_complete');
        setStageIndex(7);
        onStageChange?.('stage_complete');
        hasCompletedInitialLoadRef.current = true;
        isIntroRunningRef.current = false;
        setIsIntroRunning(false);
        setActiveHandoff(null);
        setAgentStates(Array.from(coordinator.agents.values()));
        onConstructionComplete?.();

        if (onShowToast) {
          onShowToast('✓ Line-by-line design complete · Swarm docking into Vault');
        }

        await dockCursorsIntoSwarmButton(false);
      }
    } finally {
      if (runIdRef.current === currentRunId) {
        stopAutoScrollCamera();
        if (typeof document !== 'undefined') {
          coordinator.unwrapDynamicChars(document);
        }
        isConstructingRef.current = false;
        isAutoHeaderDoneRef.current = true;
      }
    }
  }, [
    dispatchSwarmVentState,
    dockCursorsIntoSwarmButton,
    emergeCursorsFromSwarmButton,
    onStageChange,
    onConstructionComplete,
    onShowToast,
    spawnSparks,
    startAutoScrollCamera,
    stopAutoScrollCamera,
    updateProgressDirect,
  ]);

  // Initial Flow Page Loader:
  // Constructs above-the-fold navbar & hero in coordinated Steps 1-6 (Scan -> Hero Container -> Heading -> Sub/Bio -> Buttons -> Portrait)
  // without auto-scrolling, leaving below-the-fold elements in 'pending' wireframe state ready for user scroll.
  const runAboveFoldFlowLoader = useCallback(async () => {
    if (
      isAboveFoldRunningRef.current ||
      isConstructingRef.current ||
      playbackModeRef.current !== 'scroll'
    ) {
      return;
    }

    isAboveFoldRunningRef.current = true;
    const myRunId = ++runIdRef.current;
    sequenceAbortRef.current = false;
    const coordinator = coordinatorRef.current;

    const isCancelled = () =>
      sequenceAbortRef.current ||
      runIdRef.current !== myRunId ||
      playbackModeRef.current !== 'scroll' ||
      isScrollingDownRef.current;

    const waitPauseOrCancel = async () => {
      while (isPausedRef.current && !isCancelled()) {
        await new Promise((r) => setTimeout(r, 60));
      }
    };

    try {
      if (typeof document === 'undefined') return;
      document.body.classList.add('devsys-constructing');
      const allTargets = domTargetRegistry.initializeGlobalConstructAttributes(
        document.body,
        'pending'
      );
      const canvasContainer = document.getElementById('swarm-canvas-container');
      if (canvasContainer) {
        const summary = domTargetRegistry.getLandmarksSummary().filter((l) => l.registeredCount > 0);
        canvasContainer.dataset.registeredLandmarks = summary.map((l) => l.slug).join(',');
        canvasContainer.dataset.landmarkLabels = summary.map((l) => l.key).join(',');
        canvasContainer.dataset.handoffCount = '0';
        PORTFOLIO_DOM_LANDMARKS.forEach((l) => {
          canvasContainer.setAttribute(`data-landmark-${l.slug}`, 'pending');
        });
      }
      scrollBuiltIdsRef.current.clear();

      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY || window.pageYOffset;

      // Keep all [data-construct] elements below the fold in pending wireframe
      document.querySelectorAll('[data-construct]').forEach((el) => {
        const liveRect = el.getBoundingClientRect();
        if (liveRect.top > vh * 0.94) {
          el.setAttribute('data-construct', 'pending');
        }
      });

      updateProgressDirect(6, true);

      const speed = (engineSpeedRef.current || 1.0) * (reducedMotionRef.current ? 2.6 : 1.0);
      const totalAll = Math.max(1, allTargets.length);

      // Deploy cursors from Swarm AC Vent in Navbar
      if (!isCancelled()) {
        await emergeCursorsFromSwarmButton(speed);
      }
      if (isCancelled()) return;

      const executeFlowTask = async (
        elementId: string,
        cursorId: CursorAgentId,
        revealType: RevealType,
        taskText: string,
        baseDur: number,
        moveDur?: number
      ) => {
        if (isCancelled()) return;
        await waitPauseOrCancel();
        if (isCancelled()) return;
        const el = document.getElementById(elementId);
        if (!el || el.getAttribute('data-construct') === 'built') return;
        const coords = coordinator.getElementCoordinates(elementId);
        if (!coords) return;

        const agent = coordinator.agents.get(cursorId);
        if (agent) {
          agent.activeTask = taskText;
          agent.currentTask = taskText;
          agent.status = 'moving';
          coordinator.notifyAgents();
        }

        await coordinator.moveCursorAlongPath({
          cursorId,
          targetX: coords.centerX,
          targetY: coords.centerY,
          duration: moveDur ? Math.max(0.18, moveDur / speed) : undefined,
          speedMultiplier: speed,
        });
        if (isCancelled()) return;
        await waitPauseOrCancel();
        if (isCancelled()) return;

        spawnSparks(coords.centerX, coords.centerY, agent?.color || '#38bdf8', 5);
        await coordinator.triggerDOMConstruction(elementId, cursorId, revealType, baseDur, speed);
        if (isCancelled()) return;

        coordinator.completeConstruction(elementId);
        scrollBuiltIdsRef.current.add(elementId);

        const builtPct = Math.min(28, Math.max(8, Math.round((scrollBuiltIdsRef.current.size / totalAll) * 100)));
        updateProgressDirect(builtPct);

        const doneCoords = coordinator.getElementCoordinates(elementId) || coords;
        if (agent) {
          agent.status = 'idle';
          agent.toolType = 'cursor';
          agent.activeTask = 'Scroll down to build';
          agent.currentTask = 'Idle · Scroll down to build';
          agent.idleAnchor = { x: doneCoords.centerX, y: doneCoords.centerY };
          coordinator.notifyAgents();
        }
      };

      // Step 1 & 2: Blueprint & Hero Container first (unlocks hero children)
      await Promise.all([
        executeFlowTask('main-navbar-header', 'architect', 'box-drag', 'Drafting Header Grid [+] (Alex)', 0.8),
        executeFlowTask('intro', 'builder', 'box-drag', 'Drafting Hero Container [+] (Sarah)', 0.95),
      ]);
      if (isCancelled()) return;

      await Promise.all([
        executeFlowTask('navbar-glass-panel', 'builder', 'glass-extrude', 'Extruding Header Glass (Sarah)', 0.65, 0.55),
        executeFlowTask('navbar-logo-text', 'typography', 'typewriter', 'Typing Logo [I] (Jordan)', 0.7),
        executeFlowTask('navbar-cta-btn', 'interaction', 'button-solder', 'Wiring Nav CTA (Chris)', 0.7, 0.55),
        executeFlowTask('hero-persona-dock', 'architect', 'assembly', 'Assembling Persona Dock (Alex)', 0.85),
      ]);
      // Ensure sticky navbar controls stay 100% live & clickable if user starts scrolling
      allTargets.forEach((t) => {
        const el = document.getElementById(t.id);
        if (el && el.closest('#main-navbar-header')) {
          coordinator.completeConstruction(t.id);
          scrollBuiltIdsRef.current.add(t.id);
        }
      });
      if (isCancelled()) return;

      // Step 3 & 4: Typography Agent types Main Heading -> Subtitle -> Bio, handing off to Controls & Portrait as Bio types
      await coordinator.handoff({
        from: 'architect',
        to: 'typography',
        section: 'Typography',
        target: 'hero-main-heading',
        taskDescription: 'Handoff to Jordan for live headline typing',
        speedMultiplier: speed,
      });
      if (isCancelled()) return;

      await executeFlowTask('hero-main-heading', 'typography', 'typewriter', 'Typing Headline [I] (Jordan)', 0.95);
      await executeFlowTask('hero-sub-titles', 'typography', 'typewriter', 'Typing Roles [I] (Jordan)', 0.9, 0.45);
      if (isCancelled()) return;

      await Promise.all([
        executeFlowTask('hero-description-bio', 'typography', 'typewriter', 'Typing Hero Bio [I] (Jordan)', 1.35, 0.45),
        (async () => {
          await new Promise((r) => setTimeout(r, Math.max(80, 260 / speed)));
          if (isCancelled()) return;
          await executeFlowTask('hero-cta-buttons', 'interaction', 'button-solder', 'Constructing CTA Buttons (Chris)', 0.8);
          await executeFlowTask('hero-explore-btn', 'interaction', 'button-solder', 'Wiring Explore Button (Chris)', 0.7, 0.42);
          await executeFlowTask('hero-terminal-btn', 'interaction', 'button-solder', 'Wiring Terminal Trigger (Chris)', 0.65, 0.42);
        })(),
        (async () => {
          await new Promise((r) => setTimeout(r, Math.max(100, 380 / speed)));
          if (isCancelled()) return;
          await executeFlowTask('hero-portrait-frame', 'editor', 'image-reveal', 'Revealing Portrait [✒] (Morgan)', 0.85);
          await executeFlowTask('hero-portrait-image', 'editor', 'color-polish', 'Grading Portrait Colors [✒] (Morgan)', 0.75, 0.45);
          await executeFlowTask('hero-status-pill', 'finisher', 'border-seal', 'Verifying Above-Fold [✓] (Prince)', 0.65);
        })(),
      ]);
      if (isCancelled()) return;

      // Mark any remaining visible above-fold micro-targets concurrently across agents
      const remainingAbove = allTargets.filter((t) => {
        const el = document.getElementById(t.id);
        if (!el || scrollBuiltIdsRef.current.has(t.id)) return false;
        const r = el.getBoundingClientRect();
        return r.top <= vh * 0.92 && r.bottom >= 0;
      });
      if (remainingAbove.length > 0 && !isCancelled()) {
        await Promise.all(
          remainingAbove.slice(0, 6).map((rem, idx) => {
            const ag = rem.assignedAgent === 'designer' ? 'builder' : rem.assignedAgent === 'content' ? 'editor' : rem.assignedAgent;
            return executeFlowTask(rem.id, ag, rem.revealType, rem.actionText, 0.45, 0.45 + idx * 0.05);
          })
        );
        remainingAbove.slice(6).forEach((rem) => {
          coordinator.completeConstruction(rem.id);
          scrollBuiltIdsRef.current.add(rem.id);
        });
      }

      if (!isCancelled() && scrollY < 40) {
        coordinator.agents.forEach((ag) => {
          ag.status = 'idle';
          ag.toolType = 'cursor';
          ag.activeTask = 'Scroll down to build';
          ag.currentTask = 'Idle · Scroll down to build';
        });
        coordinator.notifyAgents();
      }
    } finally {
      if (runIdRef.current === myRunId) {
        if (typeof document !== 'undefined') {
          coordinator.unwrapDynamicChars(document);
          document.querySelectorAll('[data-construct="constructing"]').forEach((el) => {
            coordinator.completeConstruction(el.id);
            scrollBuiltIdsRef.current.add(el.id);
          });
          domTargetRegistry.getAllTargets().forEach((t) => {
            const el = document.getElementById(t.id);
            if (el && el.closest('#main-navbar-header')) {
              coordinator.completeConstruction(t.id);
              scrollBuiltIdsRef.current.add(t.id);
            }
          });
        }
        isAboveFoldRunningRef.current = false;
        isAutoHeaderDoneRef.current = true;
      }
    }
  }, [emergeCursorsFromSwarmButton, spawnSparks, updateProgressDirect]);

  // Start initial Flow Loader (scroll mode) or Auto Showcase on mount (skip to target cleanly if direct deep-link hash is present)
  useEffect(() => {
    const rawHash =
      typeof window !== 'undefined'
        ? window.location.hash.replace(/^#/, '').trim().toLowerCase()
        : '';
    const rawPath =
      typeof window !== 'undefined'
        ? window.location.pathname.replace(/\/+$/, '').toLowerCase()
        : '';
    const hasNonTopHash =
      rawPath === '/admin' ||
      (Boolean(rawHash) &&
        !['home', 'intro', '01-intro', 'hero', 'hero-main-section'].includes(rawHash));

    if (hasNonTopHash) {
      hasCompletedInitialLoadRef.current = true;
      isAutoHeaderDoneRef.current = true;
      isIntroRunningRef.current = false;
      setIsIntroRunning(false);
      coordinatorRef.current.forceCompleteAll();
      if (typeof document !== 'undefined') {
        document.body.classList.remove('devsys-constructing');
        document.querySelectorAll('[data-construct]').forEach((el) => {
          el.setAttribute('data-construct', 'built');
        });
      }
      updateProgressDirect(100, true);
      dockCursorsIntoSwarmButton(true);
      onConstructionComplete?.();
      return;
    }

    if (hasCompletedInitialLoadRef.current || !isIntroRunning) {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('devsys-constructing');
      }
      return;
    }

    if (typeof document !== 'undefined' && isIntroRunning) {
      document.body.classList.add('devsys-constructing');
    }

    if (isIntroRunning && !isPaused && !isAutoHeaderDoneRef.current) {
      if (playbackModeRef.current === 'scroll') {
        runAboveFoldFlowLoader();
      } else {
        constructAllDivsProgressively();
      }
    }

    return () => {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('devsys-constructing');
      }
    };
  }, [
    isIntroRunning,
    isPaused,
    runAboveFoldFlowLoader,
    constructAllDivsProgressively,
    dockCursorsIntoSwarmButton,
    onConstructionComplete,
    updateProgressDirect,
  ]);

  // Cleanup any in-flight sequence/tweens/timers on component unmount
  useEffect(() => {
    const coordinator = coordinatorRef.current;
    return () => {
      sequenceAbortRef.current = true;
      runIdRef.current++;
      scrollRunIdRef.current++;
      stopAutoScrollCamera();
      isConstructingRef.current = false;
      isAboveFoldRunningRef.current = false;
      isScrollingDownRef.current = false;
      isScrollPumpRunningRef.current = false;
      if (scrollStopTimerRef.current !== null) {
        clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }
      coordinator.destroy();
    };
  }, [stopAutoScrollCamera]);

  // Sync HUD snapshot when opened
  useEffect(() => {
    if (isHudExpanded) {
      setAgentStates(Array.from(coordinatorRef.current.agents.values()));
    }
  }, [isHudExpanded]);

  // Persistent High-Frequency rAF Loop:
  // Updates Canvas Overlays, Direct-DOM 3D Cursor Transforms, Idle Mouse Following & SVG Splines with ZERO React re-renders
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;

    let animationFrameId: number;
    let lastFrameMs = performance.now();
    let lastHudSyncMs = 0;

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const TRAIL_LIFETIME = 480;

    const render = () => {
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const coordinator = coordinatorRef.current;

      // Flush latest raw pointer sample once per animation frame (zero event-based state batching)
      const ptrSample = rawPointerSampleRef.current;
      if (ptrSample.dirty) {
        ptrSample.dirty = false;
        visitorMouseRef.current.x = ptrSample.x;
        visitorMouseRef.current.y = ptrSample.y;
        coordinator.setVisitorMouse(ptrSample.x, ptrSample.y, nowMs);
      }

      if (ctx) {
        ctx.clearRect(0, 0, vw, vh);
      }

      const density = swarmDensityRef.current;
      const activePool: CursorAgentId[] =
        density === 'low'
          ? ['architect', 'typography']
          : density === 'medium'
          ? ['architect', 'typography', 'builder', 'interaction']
          : ['architect', 'typography', 'builder', 'editor', 'interaction', 'finisher'];

      if (!showAgents) {
        CANONICAL_AGENTS.forEach((meta) => {
          const nodes = getCursorNode(meta.id);
          if (nodes.root && nodes.lastVisible !== false) {
            nodes.root.style.opacity = '0';
            nodes.lastVisible = false;
          }
          const pathEl = svgTrailRefs.current[meta.id];
          if (pathEl && pathEl.getAttribute('d')) {
            pathEl.setAttribute('d', '');
          }
        });
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      if (ctx) {
        // 1. Marquee Crosshair Drag Rectangles with Live Dimension Badge (read directly from coordinator Map)
        coordinator.activeMarquees.forEach((m) => {
          const w = m.currentX - m.startX;
          const h = m.currentY - m.startY;
          const absW = Math.abs(Math.round(w));
          const absH = Math.abs(Math.round(h));

          ctx.save();
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 5]);
          ctx.fillStyle = `${m.color}15`;
          ctx.strokeRect(m.startX, m.startY, w, h);
          ctx.fillRect(m.startX, m.startY, w, h);

          const bracketLen = Math.min(16, Math.max(6, Math.min(absW, absH) * 0.25));
          ctx.setLineDash([]);
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = m.color;

          ctx.beginPath();
          ctx.moveTo(m.startX, m.startY + bracketLen);
          ctx.lineTo(m.startX, m.startY);
          ctx.lineTo(m.startX + bracketLen, m.startY);
          ctx.moveTo(m.currentX - bracketLen, m.startY);
          ctx.lineTo(m.currentX, m.startY);
          ctx.lineTo(m.currentX, m.startY + bracketLen);
          ctx.moveTo(m.startX, m.currentY - bracketLen);
          ctx.lineTo(m.startX, m.currentY);
          ctx.lineTo(m.startX + bracketLen, m.currentY);
          ctx.moveTo(m.currentX - bracketLen, m.currentY);
          ctx.lineTo(m.currentX, m.currentY);
          ctx.lineTo(m.currentX, m.currentY - bracketLen);
          ctx.stroke();

          const cx = Math.max(24, Math.min(vw - 24, m.currentX));
          const cy = Math.max(24, Math.min(vh - 24, m.currentY));

          const badgeX = Math.min(vw - 160, cx + 16);
          const badgeY = Math.min(vh - 24, cy + 22);
          ctx.font = 'bold 10px monospace';
          const dimText = `W: ${absW}px × H: ${absH}px`;
          const dimWidth = ctx.measureText(dimText).width;
          const badgeW = Math.max(132, dimWidth + 24);

          ctx.fillStyle = 'rgba(8, 8, 14, 0.95)';
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(badgeX, badgeY - 14, badgeW, 24, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.fillText(dimText, badgeX + 12, badgeY + 1);
          ctx.restore();
        });

        // 2. Ruler Guides
        coordinator.activeRulers.forEach((r) => {
          ctx.save();
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          if (r.orientation === 'horizontal') {
            ctx.beginPath();
            ctx.moveTo(0, r.coordinate);
            ctx.lineTo(vw, r.coordinate);
            ctx.stroke();

            ctx.setLineDash([]);
            ctx.font = 'bold 9px monospace';
            ctx.fillStyle = 'rgba(8, 8, 14, 0.95)';
            ctx.strokeStyle = r.color;
            ctx.beginPath();
            ctx.roundRect(16, r.coordinate - 9, 64, 18, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = r.color;
            ctx.fillText(r.label, 22, r.coordinate + 4);
          }
          ctx.restore();
        });

        // 3. Pen Vector Anchors
        coordinator.activePenPaths.forEach((pa) => {
          if (pa.points.length < 2) return;
          ctx.save();
          ctx.strokeStyle = pa.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pa.points[0].x, pa.points[0].y);
          for (let i = 1; i < pa.points.length; i++) {
            ctx.lineTo(pa.points[i].x, pa.points[i].y);
          }
          ctx.stroke();

          pa.points.forEach((pt) => {
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = pa.color;
            ctx.lineWidth = 1;
            ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
            ctx.strokeRect(pt.x - 3, pt.y - 3, 6, 6);
          });
          ctx.restore();
        });

        // 4. Option Clones
        coordinator.activeOptionClones.forEach((oc) => {
          ctx.save();
          ctx.strokeStyle = oc.color;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.fillStyle = `${oc.color}15`;
          ctx.strokeRect(oc.toX, oc.toY, oc.width, oc.height);
          ctx.fillRect(oc.toX, oc.toY, oc.width, oc.height);

          ctx.setLineDash([]);
          ctx.fillStyle = oc.color;
          ctx.beginPath();
          ctx.arc(oc.toX + 16, oc.toY + 16, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('⌥', oc.toX + 11, oc.toY + 20);
          ctx.restore();
        });

        // 5. Destination Pulses
        coordinator.activePulses.forEach((pulse) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
          ctx.strokeStyle = pulse.color;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = pulse.alpha;
          ctx.stroke();
          ctx.restore();
        });

        // 6. Action Impulse Ripples
        const ripples = cursorRipplesRef.current;
        for (let rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
          const rip = ripples[rIdx];
          rip.radius += 1.6;
          rip.alpha = Math.max(0, rip.alpha - 0.035);
          ctx.save();
          ctx.strokeStyle = rip.color;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = rip.alpha;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          if (rip.alpha <= 0) ripples.splice(rIdx, 1);
        }

        // 6.5 Ambient Sonar Radial Waves (emitted from construction point when a section completes)
        const sonarWaves = ambientSonarWavesRef.current;
        for (let sIdx = sonarWaves.length - 1; sIdx >= 0; sIdx--) {
          const wave = sonarWaves[sIdx];
          if (nowMs - wave.createdAt < wave.delayMs) continue;

          wave.radius += Math.max(0.85, (wave.maxRadius - wave.radius) * 0.055);
          const p = Math.min(1, wave.radius / wave.maxRadius);
          wave.alpha = wave.maxAlpha * Math.pow(Math.max(0, 1 - p), 1.35);

          ctx.save();
          // Subtle inner radial glow wash
          if (wave.ringIndex === 0) {
            const grad = ctx.createRadialGradient(
              wave.x,
              wave.y,
              Math.max(2, wave.radius * 0.55),
              wave.x,
              wave.y,
              wave.radius
            );
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(0.85, `${wave.color}18`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.globalAlpha = Math.min(1, wave.alpha * 1.3);
            ctx.beginPath();
            ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
            ctx.fill();
          }

          // Primary radial sonar wavefront ring
          ctx.strokeStyle = wave.color;
          ctx.lineWidth = wave.ringIndex === 0 ? Math.max(0.6, 1.6 * (1 - p * 0.5)) : 1.0;
          ctx.globalAlpha = wave.alpha;
          if (wave.ringIndex === 2) {
            ctx.setLineDash([4, 6]);
          }
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          if (p >= 0.99 || wave.alpha <= 0.008) {
            sonarWaves.splice(sIdx, 1);
          }
        }
      }

      // 7. Update ALL 6 Cursor Positions, Idle Mouse Following, SVG Trails & Direct DOM Styles
      const nowEpoch = Date.now();
      const rawTime = nowEpoch * 0.002;
      const visitorMouse = visitorMouseRef.current;
      const hasVisitorPointer = visitorMouse.x > 0 && visitorMouse.y > 0;
      const reduced = reducedMotionRef.current;

      CANONICAL_AGENTS.forEach((meta, agentIdx) => {
        const agent = coordinator.agents.get(meta.id);
        const nodes = getCursorNode(meta.id);
        const isVisibleInPool = activePool.includes(meta.id);
        const isDockedHidden =
          agent?.status === 'docked' ||
          (areCursorsDockedRef.current && !isIntroRunningRef.current);

        if (!agent || !isVisibleInPool || isDockedHidden) {
          if (nodes.root && nodes.lastVisible !== false) {
            nodes.root.style.opacity = '0';
            nodes.lastVisible = false;
          }
          const pathEl = svgTrailRefs.current[meta.id];
          if (pathEl && pathEl.getAttribute('d')) {
            pathEl.setAttribute('d', '');
          }
          return;
        }

        if (!agentPhaseOffsetsRef.current[meta.id]) {
          agentPhaseOffsetsRef.current[meta.id] = {
            phase: (agentIdx * Math.PI) / 3 + Math.random() * 0.5,
            freqMod: 0.92 + Math.random() * 0.16,
            ampMod: 0.94 + Math.random() * 0.12,
            jitterSeed: Math.random() * 100,
          };
        }
        const mod = agentPhaseOffsetsRef.current[meta.id];
        const timingDrift = Math.sin(rawTime * 0.28 + mod.jitterSeed) * 0.15;
        const t = rawTime * mod.freqMod + mod.phase + timingDrift;

        let cx = agent.x;
        let cy = agent.y;
        let motionHeading = agent.rotation || 0;

        // IDLE / STANDBY DURING ACTIVE BUILD ONLY (no idle visitor pointer stalking):
        // Cursors dock back into the Swarm AC Vent upon completion instead of following the visitor cursor.
        if (
          (agent.status === 'idle' ||
            agent.status === 'idle-follow' ||
            agent.status === 'complete') &&
          agent.activeTask !== 'Returning to Swarm Vault'
        ) {
          const anchor = agent.idleAnchor || { x: agent.x, y: agent.y };
          let bobX = 0;
          let bobY = 0;
          if (!reduced) {
            if (agentIdx === 0) {
              bobX = Math.cos(t * 0.75) * (24 * mod.ampMod);
              bobY = Math.sin(t * 0.75) * (14 * mod.ampMod);
              motionHeading = Math.sin(t * 0.75) * 0.2;
            } else if (agentIdx === 1) {
              bobX = Math.sin(t * 0.65) * (16 * mod.ampMod);
              bobY = Math.cos(t * 1.1) * (12 * mod.ampMod);
              motionHeading = Math.sin(t * 0.65) * 0.15;
            } else if (agentIdx === 2) {
              bobX = Math.cos(t * 0.85) * (22 * mod.ampMod);
              bobY = Math.sin(t * 1.7) * (14 * mod.ampMod);
              motionHeading = Math.cos(t * 0.85) * 0.2;
            } else if (agentIdx === 3) {
              bobX = Math.cos(t * 0.7 + 1.8) * (22 * mod.ampMod);
              bobY = Math.sin(t * 0.7 + 1.8) * (16 * mod.ampMod);
              motionHeading = -Math.sin(t * 0.7) * 0.18;
            } else if (agentIdx === 4) {
              const rad = (20 + Math.sin(t * 2.0) * 4) * mod.ampMod;
              bobX = Math.cos(-t * 0.9 + 2.5) * rad;
              bobY = Math.sin(-t * 0.9 + 2.5) * (rad * 0.65);
              motionHeading = Math.sin(-t * 0.9) * 0.16;
            } else {
              bobX = Math.cos(t * 0.55 + 3.9) * (26 * mod.ampMod);
              bobY = Math.sin(t * 0.55 + 3.9) * (16 * mod.ampMod);
              motionHeading = -Math.sin(t * 0.55) * 0.16;
            }
          }
          cx = Math.max(20, Math.min(vw - 24, anchor.x + bobX));
          cy = Math.max(20, Math.min(vh - 24, anchor.y + bobY));
          agent.x = cx;
          agent.y = cy;
          agent.rotation = motionHeading;
        }

        // Separation steering between visible cursors (suspended during chest emergence/docking convergence)
        const isVentTransit =
          agent.status === 'docking' ||
          agent.activeTask === 'Returning to Swarm Vault' ||
          agent.activeTask === 'Deploying from Swarm Vault';
        let steerX = 0;
        let steerY = 0;
        if (!isVentTransit) {
          const SEPARATION_DISTANCE = vw < 640 ? 40 : 52;
          for (let j = 0; j < activePool.length; j++) {
            const otherId = activePool[j];
            if (otherId === meta.id) continue;
            const other = coordinator.agents.get(otherId);
            if (!other) continue;
            const dx = cx - other.x;
            const dy = cy - other.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < SEPARATION_DISTANCE) {
              const overlap = (SEPARATION_DISTANCE - dist) / SEPARATION_DISTANCE;
              const repulse = Math.pow(overlap, 1.5) * 24;
              steerX += (dx / dist) * repulse;
              steerY += (dy / dist) * repulse;
            } else if (dist === 0) {
              const angle = agentIdx * 1.05;
              steerX += Math.cos(angle) * 20;
              steerY += Math.sin(angle) * 20;
            }
          }
        }

        const renderX = Math.max(12, Math.min(vw - 28, cx + steerX));
        const renderY = Math.max(12, Math.min(vh - 28, cy + steerY));

        // Velocity, aerodynamic banking & squish calculations
        if (!cursorVelocitiesRef.current[meta.id]) {
          cursorVelocitiesRef.current[meta.id] = {
            lastX: renderX,
            lastY: renderY,
            vx: 0,
            vy: 0,
            rot: 0,
            squish: 1.0,
          };
        }
        const vData = cursorVelocitiesRef.current[meta.id];
        const vx = renderX - vData.lastX;
        const vy = renderY - vData.lastY;
        const speed = Math.hypot(vx, vy);
        vData.vx = vx;
        vData.vy = vy;
        vData.lastX = renderX;
        vData.lastY = renderY;

        vData.squish += (1.0 - vData.squish) * 0.18;
        if (speed > 1.2 && !reduced) {
          const travelAngle = Math.atan2(vy, vx) * 0.25;
          vData.rot += (travelAngle - vData.rot) * 0.22;
        } else {
          vData.rot += (motionHeading - vData.rot) * 0.16;
        }

        // Stardust particle wake when gliding quickly
        if (ctx && !reduced && speed > 2.4 && Math.random() < 0.42) {
          particlesRef.current.push({
            x: renderX - vx * 0.35 + (Math.random() - 0.5) * 4,
            y: renderY - vy * 0.35 + (Math.random() - 0.5) * 4,
            vx: -vx * 0.1 + (Math.random() - 0.5) * 0.5,
            vy: -vy * 0.1 + (Math.random() - 0.5) * 0.5,
            color: meta.color,
            size: Math.random() * 1.8 + 0.8,
            alpha: 0.85,
            life: 0,
            maxLife: Math.floor(Math.random() * 12 + 8),
          });
        }

        // Canvas sonar halo radiating from cursor tip
        if (ctx) {
          ctx.save();
          const radGrad = ctx.createRadialGradient(renderX, renderY, 1, renderX, renderY, 9);
          radGrad.addColorStop(0, meta.color);
          radGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = radGrad;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(renderX, renderY, 9, 0, Math.PI * 2);
          ctx.fill();

          if (!reduced) {
            const beaconRadius = 8 + Math.sin(t * 3.0 + mod.phase) * 4.5;
            const beaconAlpha = 0.22 + Math.sin(t * 3.0 + mod.phase) * 0.14;
            ctx.strokeStyle = meta.color;
            ctx.lineWidth = 0.85;
            ctx.globalAlpha = beaconAlpha;
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.arc(renderX, renderY, beaconRadius, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Subtle 3–5 fading trail segments on Canvas (short, crisp, non-cluttered)
        if (agent.history && agent.history.length > 1) {
          agent.history = agent.history
            .filter((pt) => nowEpoch - pt.time < TRAIL_LIFETIME)
            .slice(-6);

          if (ctx && !reduced && agent.history.length >= 2) {
            const pts = agent.history;
            const segCount = Math.min(5, pts.length - 1);
            const startIdx = pts.length - 1 - segCount;
            ctx.save();
            ctx.lineCap = 'round';
            ctx.strokeStyle = meta.color;
            for (let s = 0; s < segCount; s++) {
              const p1 = pts[startIdx + s];
              const p2 = pts[startIdx + s + 1];
              const ratio = (s + 1) / segCount; // 0.2 -> 1.0 towards cursor
              const ageFade = Math.max(0, 1 - (nowEpoch - p2.time) / TRAIL_LIFETIME);
              ctx.globalAlpha = 0.06 + ratio * 0.30 * ageFade;
              ctx.lineWidth = 0.8 + ratio * 1.1;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
        const pathEl = svgTrailRefs.current[meta.id];
        if (pathEl && pathEl.getAttribute('d')) {
          pathEl.setAttribute('d', '');
        }

        // Direct DOM CSS transform & label updates (GPU composited translate3d)
        if (nodes.root) {
          if (nodes.lastVisible !== true) {
            nodes.root.style.opacity = '1';
            nodes.lastVisible = true;
          }
          if (nodes.lastStatus !== agent.status) {
            nodes.lastStatus = agent.status;
            nodes.root.dataset.agentStatus = agent.status;
          }
          nodes.root.style.transform = `translate3d(${renderX.toFixed(3)}px, ${renderY.toFixed(3)}px, 0)`;
        }

        if (nodes.pointerWrap) {
          const breathScale = reduced ? 1.0 : 1.0 + Math.sin(t * 2.2 + mod.phase) * 0.04;
          const dockScaleFactor =
            agent.activeTask === 'Returning to Swarm Vault'
              ? Math.max(0.24, Math.min(1, (renderY - 40) / 85))
              : 1.0;
          const finalScale = (agent.scale || 1.0) * breathScale * vData.squish * dockScaleFactor;
          const rotDeg = (vData.rot * 180) / Math.PI;
          nodes.pointerWrap.style.transform = `rotate(${rotDeg.toFixed(2)}deg) scale(${finalScale.toFixed(3)})`;
        }

        // Update active tool icon glyph only when it changes
        const tool = agent.toolType || 'cursor';
        const normTool =
          tool === 'crosshair'
            ? 'crosshair'
            : tool === 'pen'
            ? 'pen'
            : tool === 'text'
            ? 'text'
            : 'arrow';
        const showOptBadge = tool === 'option-drag';

        if (nodes.lastTool !== normTool) {
          nodes.lastTool = normTool;
          if (nodes.toolArrow)
            nodes.toolArrow.style.display = normTool === 'arrow' ? 'block' : 'none';
          if (nodes.toolCrosshair)
            nodes.toolCrosshair.style.display = normTool === 'crosshair' ? 'block' : 'none';
          if (nodes.toolPen)
            nodes.toolPen.style.display = normTool === 'pen' ? 'block' : 'none';
          if (nodes.toolText)
            nodes.toolText.style.display = normTool === 'text' ? 'block' : 'none';
        }

        if (nodes.optionPlusBadge && nodes.lastOptionBadge !== showOptBadge) {
          nodes.lastOptionBadge = showOptBadge;
          nodes.optionPlusBadge.style.display = showOptBadge ? 'flex' : 'none';
        }

        if (nodes.caretBlink && normTool === 'text') {
          nodes.caretBlink.style.opacity =
            reduced || Math.floor(nowEpoch / 280) % 2 === 0 ? '1' : '0.15';
        }

        const isActing =
          agent.status === 'building' ||
          agent.status === 'drawing' ||
          agent.status === 'welding';
        const isIdleFollow = agent.status === 'idle-follow';

        if (nodes.ledDot) {
          const ledAlpha = isActing ? 1 : 0.48 + Math.sin(rawTime * 4.5 + mod.phase) * 0.5;
          nodes.ledDot.style.opacity = ledAlpha.toFixed(2);
          nodes.ledDot.style.backgroundColor = isActing
            ? '#10b981'
            : isIdleFollow
            ? '#38bdf8'
            : meta.color;
        }

        const badgeStateKey = isActing ? 'acting' : isIdleFollow ? 'idle-follow' : 'idle';
        if (nodes.lastBadgeStateKey !== badgeStateKey) {
          nodes.lastBadgeStateKey = badgeStateKey;
          nodes.lastActing = badgeStateKey === 'acting';
          if (nodes.badgePill) {
            nodes.badgePill.style.borderColor = isActing ? '#ffffff' : meta.color;
            nodes.badgePill.style.boxShadow = isActing
              ? `0 0 10px ${meta.color}`
              : isIdleFollow
              ? `0 0 8px ${meta.color}66`
              : `0 4px 12px rgba(0,0,0,0.45)`;
          }
          if (nodes.badgeLabel) {
            nodes.badgeLabel.textContent = isActing
              ? `⚡ ${meta.badgeText}`
              : isIdleFollow
              ? `◎ ${meta.badgeText}`
              : meta.badgeText;
          }
        }

        const nextTask = agent.activeTask || 'Swarm Ready';
        if (nodes.taskText && nodes.lastTaskText !== nextTask) {
          nodes.lastTaskText = nextTask;
          nodes.taskText.textContent =
            nextTask.length > 26 ? `${nextTask.slice(0, 26)}…` : nextTask;
        }
      });

      // Sync optional HUD panel snapshot only when expanded, on a low-frequency rAF cadence
      if (isHudExpandedRef.current && nowMs - lastHudSyncMs >= 240) {
        lastHudSyncMs = nowMs;
        setAgentStates(Array.from(coordinator.agents.values()));
        setProgress(Math.round(progressValueRef.current));
      }

      // 8. Render Sparks
      if (ctx) {
        const particles = particlesRef.current;
        for (let pIdx = particles.length - 1; pIdx >= 0; pIdx--) {
          const p = particles[pIdx];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.09;
          p.life++;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);

          ctx.save();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (p.life >= p.maxLife) particles.splice(pIdx, 1);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [showAgents, getCursorNode]);

  // Restart Swarm Rebuild: Open AC Vent & replay smooth auto-scroll line-by-line design build
  const handleWipeAndRebuild = useCallback(() => {
    dockingRunIdRef.current++;
    areCursorsDockedRef.current = false;
    sequenceAbortRef.current = true;
    runIdRef.current++;
    scrollRunIdRef.current++;
    stopAutoScrollCamera();
    isScrollingDownRef.current = false;
    activeScrollLandmarkRef.current = null;
    isScrollPumpRunningRef.current = false;
    if (scrollStopTimerRef.current !== null) {
      clearTimeout(scrollStopTimerRef.current);
      scrollStopTimerRef.current = null;
    }
    scrollBuiltIdsRef.current.clear();
    emittedSectionSonarRef.current.clear();
    ambientSonarWavesRef.current = [];

    coordinatorRef.current.resetForReplay();
    hasCompletedInitialLoadRef.current = false;
    isAutoHeaderDoneRef.current = false;
    isConstructingRef.current = false;
    isAboveFoldRunningRef.current = false;

    if (typeof document !== 'undefined') {
      document.documentElement.style.scrollBehavior = 'auto';
    }
    window.scrollTo(0, 0);
    lastScrollYRef.current = 0;
    autoScrollTargetYRef.current = 0;

    playbackModeRef.current = 'auto';
    setPlaybackMode('auto');
    setIsTourMode(true);
    isTourModeRef.current = true;
    isIntroRunningRef.current = true;
    setIsIntroRunning(true);
    setIsPaused(false);
    isPausedRef.current = false;
    updateProgressDirect(0, true);

    dispatchSwarmVentState('opening');

    setTimeout(() => {
      constructAllDivsProgressively();
      if (onShowToast) {
        onShowToast('✨ Swarm AC Vent open · Deploying 6 cursors for line-by-line design');
      }
    }, 320);
  }, [
    constructAllDivsProgressively,
    dispatchSwarmVentState,
    onShowToast,
    stopAutoScrollCamera,
    updateProgressDirect,
  ]);

  // "Go Live": Instant reveal and tuck all cursors back into the Swarm AC Vent
  const handleGoLive = useCallback(
    (immediateDock = false) => {
      const immediate = immediateDock === true;
      sequenceAbortRef.current = true;
      runIdRef.current++;
      scrollRunIdRef.current++;
      stopAutoScrollCamera();
      isScrollingDownRef.current = false;
      activeScrollLandmarkRef.current = null;
      isScrollPumpRunningRef.current = false;
      if (scrollStopTimerRef.current !== null) {
        clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }

      coordinatorRef.current.forceCompleteAll();
      if (typeof document !== 'undefined') {
        document.body.classList.remove('devsys-constructing');
        document.querySelectorAll('[data-construct]').forEach((el) => {
          el.setAttribute('data-construct', 'built');
        });
        const canvasContainer = document.getElementById('swarm-canvas-container');
        if (canvasContainer) {
          PORTFOLIO_DOM_LANDMARKS.forEach((l) => {
            canvasContainer.setAttribute(`data-landmark-${l.slug}`, 'built');
          });
        }
      }
      isAutoHeaderDoneRef.current = true;
      hasCompletedInitialLoadRef.current = true;
      isConstructingRef.current = false;
      isAboveFoldRunningRef.current = false;

      isIntroRunningRef.current = false;
      setIsIntroRunning(false);
      setIsPaused(false);
      isPausedRef.current = false;
      setActiveHandoff(null);
      updateProgressDirect(100, true);
      setAgentStates(Array.from(coordinatorRef.current.agents.values()));
      onConstructionComplete?.();

      dockCursorsIntoSwarmButton(immediate);

      if (!immediate) {
        if (onShowToast) {
          onShowToast('✓ Website live · Swarm cursors docking into Vault');
        }
      }
    },
    [
      dockCursorsIntoSwarmButton,
      onConstructionComplete,
      onShowToast,
      stopAutoScrollCamera,
      updateProgressDirect,
    ]
  );

  // Toggle Pause/Resume
  const handleTogglePause = useCallback(() => {
    const next = !isPausedRef.current;
    isPausedRef.current = next;
    setIsPaused(next);
    const coordinator = coordinatorRef.current;
    if (next) {
      isScrollingDownRef.current = false;
      activeScrollLandmarkRef.current = null;
      scrollRunIdRef.current++;
      isScrollPumpRunningRef.current = false;
      if (scrollStopTimerRef.current !== null) {
        clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }
      if (playbackModeRef.current === 'scroll') {
        coordinator.haltIncompleteScrollTasks();
      }
      coordinator.agents.forEach((ag) => {
        if (ag.status === 'moving' || ag.status === 'idle') {
          ag.status = 'idle';
          ag.activeTask = 'Paused · Press Space to resume';
        }
      });
      coordinator.notifyAgents();
    }
    if (onShowToast) {
      onShowToast(next ? '⏸ Auto-scroll & design paused' : '▶ Auto-scroll & design resumed');
    }
  }, [onShowToast]);

  // Toggle Auto vs Scroll-Driven Flow Mode
  const handleTogglePlaybackMode = useCallback(() => {
    const next = playbackModeRef.current === 'auto' ? 'scroll' : 'auto';
    playbackModeRef.current = next;
    setPlaybackMode(next);

    if (next === 'scroll') {
      sequenceAbortRef.current = true;
      runIdRef.current++;
      scrollRunIdRef.current++;
      stopAutoScrollCamera();
      isConstructingRef.current = false;
      isAboveFoldRunningRef.current = false;
      isScrollingDownRef.current = false;
      activeScrollLandmarkRef.current = null;
      isScrollPumpRunningRef.current = false;
      if (scrollStopTimerRef.current !== null) {
        clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }
      lastScrollYRef.current = window.scrollY || window.pageYOffset;
      isPausedRef.current = false;
      setIsPaused(false);
      setActiveHandoff(null);
      coordinatorRef.current.haltIncompleteScrollTasks();

      if (typeof document !== 'undefined') {
        document.body.classList.add('devsys-constructing');
        const allTargets = domTargetRegistry.initializeGlobalConstructAttributes(
          document.body,
          'pending'
        );
        const vh = window.innerHeight || 900;
        scrollBuiltIdsRef.current.clear();
        emittedSectionSonarRef.current.clear();

        allTargets.forEach((target) => {
          const el = document.getElementById(target.id);
          if (!el) return;
          const liveTop = el.getBoundingClientRect().top;
          const existingState = el.getAttribute('data-construct');
          if (!hasCompletedInitialLoadRef.current && existingState !== 'built' && liveTop > vh * 0.88) {
            coordinatorRef.current.rollbackConstruction(target.id);
          } else {
            coordinatorRef.current.completeConstruction(target.id);
            scrollBuiltIdsRef.current.add(target.id);
          }
        });
        if (!hasCompletedInitialLoadRef.current) {
          isIntroRunningRef.current = true;
          setIsIntroRunning(true);
        }
      }

      if (onShowToast) {
        onShowToast('📜 Manual Scroll Mode · Cursors design sections as you scroll');
      }
    } else {
      isScrollingDownRef.current = false;
      activeScrollLandmarkRef.current = null;
      scrollRunIdRef.current++;
      isScrollPumpRunningRef.current = false;
      if (scrollStopTimerRef.current !== null) {
        clearTimeout(scrollStopTimerRef.current);
        scrollStopTimerRef.current = null;
      }
      isPausedRef.current = false;
      setIsPaused(false);
      if (isIntroRunningRef.current && !isConstructingRef.current) {
        constructAllDivsProgressively();
      }
      if (onShowToast) {
        onShowToast('⚡ Auto-Scroll Mode · Smooth downward line-by-line design');
      }
    }
  }, [constructAllDivsProgressively, onShowToast, stopAutoScrollCamera]);

  // Scroll-Driven Animated Building Pump:
  // Wakes up immediately as user scrolls down, locks onto the visible on-screen section (e.g. 02. Core Disciplines),
  // brings all 6 cursors immediately onto that visible section, designs its wireframe/typography/tabs/cards/glass seal,
  // and cleanly pauses once the visible on-screen section is built if the user stopped scrolling.
  const pumpScrollDownConstruction = useCallback(async () => {
    if (
      isScrollPumpRunningRef.current ||
      !isIntroRunningRef.current ||
      playbackModeRef.current !== 'scroll' ||
      isPausedRef.current
    ) {
      return;
    }
    if (!isScrollingDownRef.current && !activeScrollLandmarkRef.current) {
      return;
    }

    const myScrollRunId = ++scrollRunIdRef.current;
    isScrollPumpRunningRef.current = true;
    const coordinator = coordinatorRef.current;

    const isPumpHalted = () =>
      scrollRunIdRef.current !== myScrollRunId ||
      playbackModeRef.current !== 'scroll' ||
      !isIntroRunningRef.current ||
      isPausedRef.current;

    try {
      while (!isPumpHalted()) {
        const vh = window.innerHeight || 900;
        const vw = window.innerWidth || 1440;
        const scrollY = window.scrollY || window.pageYOffset;
        const docHeight = Math.max(
          document.body.scrollHeight,
          document.documentElement.scrollHeight,
          vh * 2
        );

        let allTargets = domTargetRegistry.getAllTargets();
        if (allTargets.length === 0) {
          allTargets = domTargetRegistry.scanAndRegister(document.body);
        }

        // Quietly finish sticky navbar and anything already scrolled above the top edge
        // so scrolled-past sections never steal cursors from what the visitor is seeing right now.
        allTargets.forEach((t) => {
          const el = document.getElementById(t.id);
          if (!el || !el.isConnected) return;
          if (el.closest('#main-navbar-header')) {
            if (el.getAttribute('data-construct') !== 'built') {
              coordinator.completeConstruction(t.id);
            }
            scrollBuiltIdsRef.current.add(t.id);
            return;
          }
          const rect = el.getBoundingClientRect();
          if (rect.bottom < 46) {
            const cState = el.getAttribute('data-construct');
            if (cState === 'pending' || cState === 'constructing') {
              coordinator.completeConstruction(t.id);
              const slug = el.getAttribute('data-landmark') || t.landmark;
              if (slug && ['section', 'footer', 'header'].includes(t.tag)) {
                syncLandmarkContainerStatus(slug, 'built');
              }
            }
            scrollBuiltIdsRef.current.add(t.id);
          }
        });

        // Rank visible landmark sections by visible viewport overlap inside [56, vh - 16]
        const landmarkSections = Array.from(
          document.querySelectorAll<HTMLElement>(
            'section[data-landmark], footer[data-landmark], header[data-landmark]'
          )
        ).filter((sec) => !sec.closest('#main-navbar-header'));

        let bestVisibleSection: {
          el: HTMLElement;
          slug: string;
          visHeight: number;
          visTop: number;
          visBot: number;
        } | null = null;

        for (const sec of landmarkSections) {
          const slug = sec.getAttribute('data-landmark') || '';
          if (!slug) continue;
          const rect = sec.getBoundingClientRect();
          const visTop = Math.max(56, rect.top);
          const visBot = Math.min(vh - 16, rect.bottom);
          const visHeight = Math.max(0, visBot - visTop);
          if (visHeight < 42 && rect.top > vh * 0.92) continue;
          if (rect.bottom < 56) continue;

          const secState = sec.getAttribute('data-construct');
          const hasUnbuiltInside =
            secState !== 'built' ||
            sec.querySelectorAll('[data-construct="pending"], [data-construct="constructing"]').length > 0;
          if (!hasUnbuiltInside) continue;

          if (!bestVisibleSection || visHeight > bestVisibleSection.visHeight) {
            bestVisibleSection = { el: sec, slug, visHeight, visTop, visBot };
          }
        }

        // Complete fixed overlays (e.g. cookie banner) outside main landmark sections so they never hijack section construction
        allTargets.forEach((t) => {
          const el = document.getElementById(t.id);
          if (!el || !el.isConnected) return;
          if (!el.closest('#main-navbar-header') && (el.classList.contains('fixed') || el.closest('.fixed'))) {
            if (el.getAttribute('data-construct') !== 'built') {
              coordinator.completeConstruction(t.id);
            }
            scrollBuiltIdsRef.current.add(t.id);
          }
        });

        if (isScrollingDownRef.current || pendingScrollSwitchRef.current) {
          pendingScrollSwitchRef.current = false;
          // Actively scrolling (or just scrolled to a new viewport position): lock onto whichever section is most visible on screen right now
          if (bestVisibleSection) {
            activeScrollLandmarkRef.current = bestVisibleSection.slug;
          }
        } else {
          // User stopped scrolling: finish only the already-locked visible section on screen, then stop!
          if (!activeScrollLandmarkRef.current) {
            break;
          }
          const lockedEl = landmarkSections.find(
            (s) => s.getAttribute('data-landmark') === activeScrollLandmarkRef.current
          );
          const lockedStillHasWork =
            lockedEl &&
            (lockedEl.getAttribute('data-construct') !== 'built' ||
              lockedEl.querySelectorAll('[data-construct="pending"], [data-construct="constructing"]').length > 0);
          const lockedRect = lockedEl?.getBoundingClientRect();
          const lockedOnScreen = Boolean(lockedRect && lockedRect.bottom > 46 && lockedRect.top < vh * 0.96);

          if (!lockedStillHasWork || !lockedOnScreen) {
            activeScrollLandmarkRef.current = null;
            break;
          }
        }

        const lockedSlug = activeScrollLandmarkRef.current;

        const pendingInView = allTargets
          .map((t) => {
            const el = document.getElementById(t.id);
            if (!el || !el.isConnected) return null;
            if (el.closest('#main-navbar-header')) return null;

            const isLandmarkSection =
              el.hasAttribute('data-landmark') &&
              ['section', 'footer', 'header'].includes(t.tag);
            const constructAttr = el.getAttribute('data-construct');
            const revealPhase = el.getAttribute('data-reveal-phase');
            const landmarkSlug = el.getAttribute('data-landmark') || t.landmark;

            if (constructAttr === 'built' || scrollBuiltIdsRef.current.has(t.id)) {
              return null;
            }

            // Focus strictly on the visible on-screen section when locked (prevent unrelated overlays from stealing cursors)
            if (lockedSlug && landmarkSlug !== lockedSlug) {
              return null;
            }

            const liveRect = el.getBoundingClientRect();
            if (liveRect.top > vh * 0.96 || liveRect.bottom < 46) return null;

            // If this is a micro-child inside an unbuilt card or button group, let the parent card/group reveal it cleanly
            const cardGroupParent = el.closest(CARD_OR_GROUP_SELECTOR) as HTMLElement | null;
            if (
              cardGroupParent &&
              cardGroupParent !== el &&
              cardGroupParent.getAttribute('data-construct') !== 'built'
            ) {
              return null;
            }

            // Hold landmark section glass-seal until its visible primary children finish
            if (
              isLandmarkSection &&
              constructAttr === 'constructing' &&
              (revealPhase === 'wireframe' || revealPhase === 'glass-forming')
            ) {
              const innerRemaining = Array.from(
                el.querySelectorAll<HTMLElement>('[data-construct="pending"], [data-construct="constructing"]')
              ).filter((child) => {
                const cParent = child.closest(CARD_OR_GROUP_SELECTOR) as HTMLElement | null;
                if (cParent && cParent !== child && cParent.getAttribute('data-construct') !== 'built') {
                  return false;
                }
                const cRect = child.getBoundingClientRect();
                return cRect.top <= vh * 0.96 && cRect.bottom >= 46;
              }).length;

              if (innerRemaining > 0) {
                return null;
              }
            }

            const sectionReadyForGlassSeal =
              isLandmarkSection &&
              constructAttr === 'constructing' &&
              el.querySelectorAll('[data-construct="pending"], [data-construct="constructing"]').length === 0;

            // Even if a few off-screen micro-children remain below vh*0.96 on a tall section, seal once visible children are done
            const visibleChildrenPending = isLandmarkSection
              ? Array.from(
                  el.querySelectorAll<HTMLElement>('[data-construct="pending"], [data-construct="constructing"]')
                ).filter((child) => {
                  const cParent = child.closest(CARD_OR_GROUP_SELECTOR) as HTMLElement | null;
                  if (cParent && cParent !== child && cParent.getAttribute('data-construct') !== 'built') {
                    return false;
                  }
                  const cRect = child.getBoundingClientRect();
                  return cRect.top <= vh * 0.96 && cRect.bottom >= 46;
                }).length
              : 0;

            const readyToSealNow =
              sectionReadyForGlassSeal ||
              (isLandmarkSection &&
                constructAttr === 'constructing' &&
                revealPhase !== 'entering' &&
                visibleChildrenPending === 0 &&
                liveRect.bottom <= vh + 140);

            return {
              target: t,
              el,
              liveRect,
              liveTop: liveRect.top,
              isPrimary: constructAttr === 'pending' || revealPhase === 'entering' || isLandmarkSection,
              isLandmarkSection,
              sectionNeedsWireframe:
                isLandmarkSection &&
                (constructAttr === 'pending' || (constructAttr === 'constructing' && revealPhase === 'entering')),
              sectionReadyForGlassSeal: readyToSealNow,
              landmarkSlug,
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)
          .sort((a, b) => {
            if (a.sectionNeedsWireframe !== b.sectionNeedsWireframe) {
              return a.sectionNeedsWireframe ? -1 : 1;
            }
            if (a.sectionReadyForGlassSeal !== b.sectionReadyForGlassSeal) {
              return a.sectionReadyForGlassSeal ? 1 : -1;
            }
            if (a.isPrimary !== b.isPrimary && Math.abs(a.liveTop - b.liveTop) < 360) {
              return a.isPrimary ? -1 : 1;
            }
            return a.liveTop - b.liveTop;
          });

        if (pendingInView.length === 0) {
          activeScrollLandmarkRef.current = null;
          const remainingPendingDom = document.querySelectorAll('[data-construct="pending"]').length;
          const remainingUnbuiltTargets = allTargets.filter((t) => {
            const el = document.getElementById(t.id);
            return el && el.getAttribute('data-construct') !== 'built' && !scrollBuiltIdsRef.current.has(t.id);
          }).length;

          if (scrollY + vh >= docHeight - 28 && remainingPendingDom === 0 && remainingUnbuiltTargets === 0) {
            handleGoLive();
          }
          break;
        }

        const density = swarmDensityRef.current;
        const activePool: CursorAgentId[] =
          density === 'low'
            ? ['architect', 'typography']
            : density === 'medium'
            ? ['architect', 'typography', 'builder', 'interaction']
            : ['architect', 'typography', 'builder', 'editor', 'interaction', 'finisher'];

        // Assign up to 1 target per agent for this wave so all 6 cursors collaborate visibly on the screen section
        const waveAssignments: Array<{
          cursorId: CursorAgentId;
          item: (typeof pendingInView)[0];
        }> = [];
        const assignedAgents = new Set<CursorAgentId>();
        const assignedTargetIds = new Set<string>();

        for (const item of pendingInView) {
          if (waveAssignments.length >= activePool.length) break;
          const pref: CursorAgentId = item.sectionNeedsWireframe
            ? 'architect'
            : item.sectionReadyForGlassSeal
            ? activePool.includes('finisher')
              ? 'finisher'
              : activePool[activePool.length - 1]
            : item.target.assignedAgent === 'designer'
            ? 'builder'
            : item.target.assignedAgent === 'content'
            ? 'editor'
            : item.target.assignedAgent;
          if (activePool.includes(pref) && !assignedAgents.has(pref)) {
            assignedAgents.add(pref);
            assignedTargetIds.add(item.target.id);
            waveAssignments.push({ cursorId: pref, item });
          }
        }

        for (const item of pendingInView) {
          if (waveAssignments.length >= activePool.length) break;
          if (assignedTargetIds.has(item.target.id)) continue;
          const freeAgent = activePool.find((id) => !assignedAgents.has(id));
          if (!freeAgent) break;
          assignedAgents.add(freeAgent);
          assignedTargetIds.add(item.target.id);
          waveAssignments.push({ cursorId: freeAgent, item });
        }

        const speed = (engineSpeedRef.current || 1.0) * (reducedMotionRef.current ? 2.4 : 1.0);
        const totalTargets = Math.max(1, allTargets.length);

        await Promise.all(
          waveAssignments.map(async ({ cursorId, item }, waveIdx) => {
            const { target, el, sectionNeedsWireframe, sectionReadyForGlassSeal, landmarkSlug } = item;
            if (isPumpHalted()) return;
            const coords = coordinator.getElementCoordinates(target.id);
            if (!coords) return;

            // Clamp target point comfortably inside the visible viewport so every cursor stays clearly on-screen
            const targetVisX = Math.max(56, Math.min(vw - 88, coords.centerX));
            const rawVisY = sectionNeedsWireframe
              ? Math.max(88, Math.min(vh - 96, coords.top + 84))
              : Math.max(76, Math.min(vh - 56, coords.centerY));

            const effectiveReveal: RevealType = sectionNeedsWireframe
              ? 'wireframe-draft'
              : sectionReadyForGlassSeal
              ? 'glass-seal'
              : target.revealType;

            if (sectionNeedsWireframe && landmarkSlug) {
              syncLandmarkContainerStatus(landmarkSlug, 'constructing');
            }

            const agent = coordinator.agents.get(cursorId);
            if (agent) {
              // If the cursor is far off-screen or parked up by the navbar from earlier, bring it cleanly into the
              // visible section perimeter right away so the user immediately sees all cursors on the active section.
              const distFromTarget = Math.hypot(agent.x - targetVisX, agent.y - rawVisY);
              if (agent.y < 72 || distFromTarget > 380) {
                const entryOffsetX = (waveIdx - 2.5) * 64;
                const entryX = Math.max(44, Math.min(vw - 96, targetVisX + entryOffsetX));
                const entryY = Math.max(
                  78,
                  Math.min(vh - 64, rawVisY + (waveIdx % 2 === 0 ? -42 : 42))
                );
                agent.x = entryX;
                agent.y = entryY;
                agent.history = [{ x: entryX, y: entryY, time: Date.now() }];
              }

              agent.activeTask = sectionNeedsWireframe
                ? `Drafting ${landmarkSlug || 'section'} wireframe`
                : sectionReadyForGlassSeal
                ? `Sealing ${landmarkSlug || 'section'} glass`
                : target.actionText;
              agent.currentTask = agent.activeTask;
              agent.status = 'moving';
              agent.idleAnchor = { x: targetVisX, y: rawVisY };
              coordinator.notifyAgents();
            }

            await coordinator.moveCursorAlongPath({
              cursorId,
              targetX: targetVisX,
              targetY: rawVisY,
              duration: Math.max(0.16, 0.34 / speed),
              speedMultiplier: speed * 1.4,
            });

            if (isPumpHalted()) return;

            spawnSparks(targetVisX, rawVisY, agent?.color || '#38bdf8', 5);

            await coordinator.triggerDOMConstruction(
              target.id,
              cursorId,
              effectiveReveal,
              sectionNeedsWireframe || sectionReadyForGlassSeal ? 0.5 : 0.62,
              speed * 1.35
            );

            if (isPumpHalted()) return;

            if (sectionNeedsWireframe) {
              // Wireframe drafted cleanly; specialists build cards/text/controls next
              const doneCoords = coordinator.getElementCoordinates(target.id) || coords;
              if (agent) {
                agent.status = 'idle';
                agent.toolType = 'cursor';
                agent.activeTask = 'Handing off to specialists';
                agent.idleAnchor = {
                  x: Math.max(56, Math.min(vw - 88, doneCoords.centerX)),
                  y: Math.max(82, Math.min(vh - 64, doneCoords.top + 84)),
                };
                coordinator.notifyAgents();
              }
              return;
            }

            coordinator.completeConstruction(target.id);
            scrollBuiltIdsRef.current.add(target.id);

            // If this target is a card or control cluster, reveal its inner text/buttons cleanly with it
            if (el.matches(CARD_OR_GROUP_SELECTOR)) {
              coordinator.completeMicroChildren(el, scrollBuiltIdsRef.current);
            }

            if (landmarkSlug && (sectionReadyForGlassSeal || ['section', 'footer'].includes(target.tag))) {
              syncLandmarkContainerStatus(landmarkSlug, 'built');
              const sonarKey = el.id || landmarkSlug;
              if (!emittedSectionSonarRef.current.has(sonarKey)) {
                emittedSectionSonarRef.current.add(sonarKey);
                emitAmbientSonar(targetVisX, rawVisY, agent?.color || '#06b6d4', sonarKey);
              }
            }

            const builtRatio = scrollBuiltIdsRef.current.size / totalTargets;
            const scrollRatio = scrollY / Math.max(1, docHeight - vh);
            const combinedPct = Math.min(99, Math.max(Math.round(builtRatio * 100), Math.round(scrollRatio * 100)));
            updateProgressDirect(combinedPct);

            const doneCoords = coordinator.getElementCoordinates(target.id) || coords;
            if (agent) {
              agent.status = 'idle';
              agent.toolType = 'cursor';
              agent.activeTask = isScrollingDownRef.current
                ? 'Designing visible section'
                : 'Scroll paused · Ready';
              agent.currentTask = agent.activeTask;
              agent.idleAnchor = {
                x: Math.max(56, Math.min(vw - 88, doneCoords.centerX)),
                y: Math.max(76, Math.min(vh - 56, doneCoords.centerY)),
              };
              coordinator.notifyAgents();
            }
          })
        );
      }

      // Cleanly settle all cursors at their on-screen anchors when scroll pump pauses
      if (!isPumpHalted()) {
        coordinator.agents.forEach((ag) => {
          if (ag.status === 'moving' || ag.status === 'drawing' || ag.status === 'building' || ag.status === 'welding') {
            ag.status = 'idle';
            ag.toolType = 'cursor';
          }
          ag.activeTask = 'Scroll down for next';
          ag.currentTask = 'Idle · Ready for scroll';
        });
        coordinator.notifyAgents();
      }
    } finally {
      if (scrollRunIdRef.current === myScrollRunId) {
        isScrollPumpRunningRef.current = false;
      }
    }
  }, [emitAmbientSonar, handleGoLive, spawnSparks, updateProgressDirect]);

  // Bidirectional Scroll Listener:
  // - Scroll down -> immediately abort above-fold loader and display cursors designing the visible on-screen section
  // - Stop scrolling down -> finish the visible on-screen section cleanly and pause before any further off-screen sections
  // - Scroll up -> immediately halt building and roll back below-the-fold elements to pending
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY || window.pageYOffset;
      const delta = currentScrollY - lastScrollYRef.current;
      lastScrollYRef.current = currentScrollY;

      if (
        hasCompletedInitialLoadRef.current ||
        playbackModeRef.current !== 'scroll' ||
        !isIntroRunningRef.current ||
        isPausedRef.current
      ) {
        return;
      }

      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        window.innerHeight * 2
      );
      const winHeight = window.innerHeight;
      const maxScroll = Math.max(1, docHeight - winHeight);
      const scrollPct = Math.min(100, Math.max(0, Math.round((currentScrollY / maxScroll) * 100)));
      updateProgressDirect(scrollPct);

      const coordinator = coordinatorRef.current;

      const syncVisibleSectionsStatus = () => {
        const vh = window.innerHeight || 900;
        const sectionNodes = document.querySelectorAll<HTMLElement>(
          'main section[data-construct], footer#footer[data-construct], footer#main-footer-section[data-construct]'
        );
        sectionNodes.forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          const slug = sec.getAttribute('data-landmark') || '';
          const currentState = sec.getAttribute('data-construct');
          if (rect.top <= vh * 0.94 && rect.bottom >= 46) {
            if (currentState === 'pending') {
              sec.setAttribute('data-construct', 'constructing');
              sec.setAttribute('data-reveal-phase', 'entering');
              if (slug) syncLandmarkContainerStatus(slug, 'constructing');
            }
          } else if (rect.top > vh * 0.94 && currentState === 'constructing') {
            // Only reset incomplete constructing sections; never unload already-built sections
            coordinatorRef.current.rollbackConstruction(sec.id);
            if (slug) syncLandmarkContainerStatus(slug, 'pending');
          }
        });
      };

      if (delta > 0.5) {
        lastScrollEventAtRef.current =
          typeof performance !== 'undefined' ? performance.now() : Date.now();

        // Yield initial above-fold loader immediately so cursors jump straight onto the scrolled-into-view section
        if (isAboveFoldRunningRef.current) {
          sequenceAbortRef.current = true;
          runIdRef.current++;
          isAboveFoldRunningRef.current = false;
          coordinator.haltActiveLoader();
        }

        // User is actively scrolling down -> build visible on-screen section
        isScrollingDownRef.current = true;
        pendingScrollSwitchRef.current = true;

        // If pump is currently working on an old section that has now scrolled above the top edge,
        // cleanly finish that scrolled-past section and jump cursors immediately to the newly visible section.
        if (isScrollPumpRunningRef.current && activeScrollLandmarkRef.current) {
          const prevSecEl = document.querySelector<HTMLElement>(
            `[data-landmark="${activeScrollLandmarkRef.current}"]`
          );
          if (prevSecEl && prevSecEl.getBoundingClientRect().bottom < 64) {
            scrollRunIdRef.current++;
            isScrollPumpRunningRef.current = false;
            coordinator.haltActiveLoader();
            coordinator.completeConstruction(prevSecEl.id);
            coordinator.completeMicroChildren(prevSecEl, scrollBuiltIdsRef.current);
            syncLandmarkContainerStatus(activeScrollLandmarkRef.current, 'built');
            activeScrollLandmarkRef.current = null;
          }
        }

        if (scrollStopTimerRef.current !== null) {
          window.clearTimeout(scrollStopTimerRef.current);
        }
        scrollStopTimerRef.current = window.setTimeout(() => {
          scrollStopTimerRef.current = null;
          if (!isScrollingDownRef.current) return;
          // User stopped scrolling down -> allow only the already-visible on-screen section to seal, then stop
          isScrollingDownRef.current = false;
        }, 420);

        syncVisibleSectionsStatus();
        pumpScrollDownConstruction();
      } else if (delta < -2) {
        // User scrolled up -> stop incomplete scroll building without unloading already-built elements/pages
        if (scrollStopTimerRef.current !== null) {
          clearTimeout(scrollStopTimerRef.current);
          scrollStopTimerRef.current = null;
        }
        isScrollingDownRef.current = false;
        activeScrollLandmarkRef.current = null;
        scrollRunIdRef.current++;
        isScrollPumpRunningRef.current = false;
        coordinator.haltIncompleteScrollTasks();

        const winWidth = window.innerWidth;
        const allTargets = domTargetRegistry.getAllTargets();
        let rolledBackAny = false;

        allTargets.forEach((target) => {
          const el = document.getElementById(target.id);
          if (!el) return;
          const liveRect = el.getBoundingClientRect();
          if (liveRect.top > winHeight * 0.90) {
            const cState = el.getAttribute('data-construct');
            if (cState === 'constructing' && !scrollBuiltIdsRef.current.has(target.id)) {
              coordinator.rollbackConstruction(target.id);
              const slug = el.getAttribute('data-landmark') || target.landmark;
              if (slug) {
                syncLandmarkContainerStatus(slug, 'pending');
              }
              const vpX = Math.max(24, Math.min(winWidth - 28, liveRect.left + liveRect.width / 2));
              const vpY = Math.max(24, Math.min(winHeight - 28, liveRect.top + liveRect.height / 2));
              const agent = coordinator.agents.get(target.assignedAgent);
              if (agent) {
                agent.x = vpX;
                agent.y = vpY;
                agent.idleAnchor = { x: vpX, y: vpY };
                agent.activeTask = `Pausing ${target.tag}`;
                rolledBackAny = true;
              }
            }
          }
        });
        if (rolledBackAny) coordinator.notifyAgents();
      }
    };

    const handleSectionInView = (e: Event) => {
      const detail = (e as CustomEvent<SectionInViewDetail>).detail;
      if (!detail || typeof document === 'undefined') return;

      const canvasContainer = document.getElementById('swarm-canvas-container');
      if (canvasContainer) {
        canvasContainer.setAttribute('data-active-section', detail.landmark);
        canvasContainer.setAttribute('data-scroll-percent', String(Math.round(detail.scrollPercent)));
      }

      const isScrollOrScrolledDown =
        playbackModeRef.current === 'scroll' || detail.scrollY > 12;
      if (
        hasCompletedInitialLoadRef.current ||
        !isScrollOrScrolledDown ||
        !isIntroRunningRef.current ||
        isPausedRef.current
      ) {
        return;
      }

      // Dynamically mirror construction status on section elements as they enter the viewport
      // without unloading sections that are already built.
      const vh = window.innerHeight || 900;
      const sectionNodes = document.querySelectorAll<HTMLElement>(
        'main section[data-construct], footer#footer[data-construct], footer#main-footer-section[data-construct]'
      );
      sectionNodes.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const slug = sec.getAttribute('data-landmark') || '';
        const currentState = sec.getAttribute('data-construct');
        if (rect.top <= vh * 0.94 && rect.bottom >= 46) {
          if (currentState === 'pending') {
            sec.setAttribute('data-construct', 'constructing');
            sec.setAttribute('data-reveal-phase', 'entering');
            if (slug) syncLandmarkContainerStatus(slug, 'constructing');
          }
        } else if (rect.top > vh * 0.94 && currentState === 'constructing') {
          coordinatorRef.current.rollbackConstruction(sec.id);
          if (slug) syncLandmarkContainerStatus(slug, 'pending');
        }
      });
    };

    const sealLoadedPage = () => {
      if (typeof document === 'undefined') return;
      document.body.classList.remove('devsys-constructing');
      document.querySelectorAll('[data-construct]').forEach((el) => {
        if (el.getAttribute('data-construct') !== 'built') {
          el.setAttribute('data-construct', 'built');
        }
      });
    };

    const handlePageChange = (e: Event) => {
      const page = (e as CustomEvent<string>).detail;
      if (page && page !== 'home') {
        if (isIntroRunningRef.current || isConstructingRef.current) {
          handleGoLive(true);
        } else {
          dockCursorsIntoSwarmButton(true);
        }
        window.requestAnimationFrame(sealLoadedPage);
        return;
      }
      if (!isConstructingRef.current) {
        dispatchSwarmVentState('closed');
      }
      if (hasCompletedInitialLoadRef.current || !isIntroRunningRef.current) {
        window.requestAnimationFrame(sealLoadedPage);
        window.setTimeout(sealLoadedPage, 80);
      }
    };

    const handleDeepLinkJump = () => {
      if (isIntroRunningRef.current || isConstructingRef.current) {
        handleGoLive(true);
      } else {
        dockCursorsIntoSwarmButton(true);
        window.requestAnimationFrame(sealLoadedPage);
      }
    };

    const yieldAutoScrollToUser = (reasonLabel = '🖐 Manual scroll · Switched to Scroll Build mode') => {
      if (
        hasCompletedInitialLoadRef.current ||
        playbackModeRef.current !== 'auto' ||
        !isIntroRunningRef.current
      ) {
        return;
      }
      sequenceAbortRef.current = true;
      runIdRef.current++;
      stopAutoScrollCamera();
      isConstructingRef.current = false;
      isAboveFoldRunningRef.current = false;
      playbackModeRef.current = 'scroll';
      setPlaybackMode('scroll');
      setActiveHandoff(null);

      // Seal elements already constructed/passed above viewport, keep remaining below-fold ready for Scroll mode
      coordinatorRef.current.haltActiveLoader();
      scrollBuiltIdsRef.current.clear();
      domTargetRegistry.getAllTargets().forEach((t) => {
        const el = document.getElementById(t.id);
        if (el && el.getAttribute('data-construct') === 'built') {
          scrollBuiltIdsRef.current.add(t.id);
        }
      });

      onShowToast?.(reasonLabel);
    };

    const handleUserWheelOrTouch = () => {
      yieldAutoScrollToUser();
    };

    const handleUserNavClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest('#section-navigator-overlay, #mobile-section-navigator')) {
        handleGoLive(true);
      }
    };

    window.addEventListener('wheel', handleUserWheelOrTouch, { passive: true });
    window.addEventListener('touchstart', handleUserWheelOrTouch, { passive: true });
    window.addEventListener('click', handleUserNavClick, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('devsys:section-in-view', handleSectionInView);
    window.addEventListener('devsys:page-change', handlePageChange);
    window.addEventListener('devsys:deep-link', handleDeepLinkJump);
    return () => {
      window.removeEventListener('wheel', handleUserWheelOrTouch);
      window.removeEventListener('touchstart', handleUserWheelOrTouch);
      window.removeEventListener('click', handleUserNavClick);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('devsys:section-in-view', handleSectionInView);
      window.removeEventListener('devsys:page-change', handlePageChange);
      window.removeEventListener('devsys:deep-link', handleDeepLinkJump);
    };
  }, [
    dispatchSwarmVentState,
    dockCursorsIntoSwarmButton,
    handleGoLive,
    onShowToast,
    pumpScrollDownConstruction,
    stopAutoScrollCamera,
    updateProgressDirect,
  ]);

  // Keyboard shortcut listener (Space, M, B, H, 1/2/3, Alt+Shift+S, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(targetEl.tagName) ||
          targetEl.isContentEditable)
      ) {
        return;
      }

      if (e.key === ' ' && isIntroRunning) {
        e.preventDefault();
        handleTogglePause();
      }

      if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        handleTogglePlaybackMode();
      }

      if ((e.key === 'b' || e.key === 'B') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const next = !isBlueprintModeRef.current;
        isBlueprintModeRef.current = next;
        setIsBlueprintMode(next);
        onShowToast?.(next ? '📐 Blueprint Mode ON' : 'Blueprint Mode OFF');
      }

      if (e.altKey && e.shiftKey && (e.key === 'S' || e.key === 's')) {
        e.preventDefault();
        handleWipeAndRebuild();
      }

      if (e.key === 'Escape') {
        if (isIntroRunning) {
          e.preventDefault();
          handleGoLive();
        } else if (isHudExpandedRef.current) {
          e.preventDefault();
          setIsHudExpanded(false);
        }
      }

      if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setIsHudExpanded((p) => !p);
      }

      if (!e.altKey && (e.key === '1' || e.key === '2' || e.key === '3')) {
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
        }
        const nextSpeed = e.key === '1' ? 1.0 : e.key === '2' ? 2.0 : 3.0;
        setEngineSpeed(nextSpeed);
        onShowToast?.(`⚡ Swarm Speed: ${nextSpeed}×`);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleWipeAndRebuild,
    handleGoLive,
    handleTogglePause,
    handleTogglePlaybackMode,
    isIntroRunning,
    onShowToast,
  ]);

  // Global event listener for navbar / external triggers
  useEffect(() => {
    const handleReplayEvent = () => {
      handleWipeAndRebuild();
    };
    const handleToggleHudEvent = () => {
      setIsHudExpanded((p) => !p);
    };
    window.addEventListener('devsys:replay-construction', handleReplayEvent);
    window.addEventListener('devsys:toggle-hud', handleToggleHudEvent);
    return () => {
      window.removeEventListener('devsys:replay-construction', handleReplayEvent);
      window.removeEventListener('devsys:toggle-hud', handleToggleHudEvent);
    };
  }, [handleWipeAndRebuild]);

  // Toggle Sound FX
  const handleToggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    swarmAudio.setMuted(nextMuted);
    if (onShowToast) {
      onShowToast(nextMuted ? '🔇 Design SFX Muted' : '🔊 Design SFX Enabled');
    }
  };

  // Toggle Tour Mode
  const handleToggleTour = () => {
    const nextTour = !isTourMode;
    setIsTourMode(nextTour);
    if (onShowToast) {
      onShowToast(
        nextTour
          ? '🎥 Tour Mode ON · Auto-scrolling smoothly at Swarm pace'
          : 'Tour Mode OFF'
      );
    }
  };

  const currentStageInfo = STAGES_LIST[stageIndex] || {
    id: 'stage_complete',
    stepNumber: 8,
    name: '8. Complete & Live',
    leadAgent: 'finisher',
    description: 'All 8 stages assembled · 6 cursors docked inside Swarm Vault',
  };

  return (
    <>
      {/* 1. Fullscreen Transparent Canvas for Marquees, Rulers, Pen Anchors, Halos & Sparks */}
      <div
        id="swarm-canvas-container"
        data-swarm-ignore="true"
        data-registered-landmarks={REGISTERED_DOM_LANDMARKS.map((l) => l.slug).join(',')}
        data-landmark-labels={REGISTERED_DOM_LANDMARKS.map((l) => l.key).join(',')}
        className="fixed inset-0 pointer-events-none z-40"
      >
        <canvas
          id="swarm-canvas"
          ref={canvasRef}
          className="w-full h-full pointer-events-none transition-opacity duration-300"
          style={{ opacity: showAgents ? 1 : 0 }}
        />
      </div>

      {/* 1.25. Subtle Vector Trail Layer (short 3–5 segment trails rendered on canvas above; kept clean) */}
      <svg
        id="swarm-svg-layer"
        data-swarm-ignore="true"
        className="fixed inset-0 pointer-events-none z-40 overflow-visible"
        style={{ opacity: showAgents ? 1 : 0 }}
      >
        {CANONICAL_AGENTS.map((meta) => (
          <path
            key={`svg-trail-${meta.id}`}
            ref={(el) => {
              svgTrailRefs.current[meta.id] = el;
            }}
            d=""
            fill="none"
            stroke={meta.color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.32"
          />
        ))}
      </svg>

      {/* 1.5. Low-Latency Direct-DOM GPU Cursor Layer (Updated directly in rAF via translate3d) */}
      <div
        id="swarm-cursors-layer"
        data-swarm-ignore="true"
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        style={{ display: showAgents ? 'block' : 'none' }}
      >
        {CANONICAL_AGENTS.map((meta) => {
          const nodes = getCursorNode(meta.id);
          return (
            <div
              key={`cursor-node-${meta.id}`}
              data-agent-cursor={meta.id}
              ref={(el) => {
                nodes.root = el;
              }}
              className="fixed top-0 left-0 pointer-events-none select-none will-change-transform"
              style={{
                transform: 'translate3d(-200px, -200px, 0)',
                opacity: 0,
              }}
            >
              {/* Animated pointer/tool glyph container */}
              <div
                ref={(el) => {
                  nodes.pointerWrap = el;
                }}
                className="relative origin-top-left will-change-transform"
              >
                {/* Standard Arrow Pointer + Optional Option-Drag '+' Badge */}
                <div
                  ref={(el) => {
                    nodes.toolArrow = el;
                  }}
                  style={{ display: 'block' }}
                >
                  <svg
                    width="20"
                    height="24"
                    viewBox="0 0 20 24"
                    fill="none"
                    style={{ filter: `drop-shadow(0 0 6px ${meta.color})` }}
                  >
                    <path
                      d="M1 1L14 13L7 13.5L10.5 20.5L7.5 21.8L4 14.8L1 17.5V1Z"
                      fill={meta.color}
                      stroke="#ffffff"
                      strokeWidth="1.25"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    ref={(el) => {
                      nodes.optionPlusBadge = el;
                    }}
                    className="absolute left-3.5 top-3.5 w-3.5 h-3.5 rounded-full bg-[#10b981] border border-white text-white text-[9px] font-bold items-center justify-center leading-none"
                    style={{ display: 'none' }}
                  >
                    +
                  </span>
                </div>

                {/* Drafting Crosshair [+] */}
                <div
                  ref={(el) => {
                    nodes.toolCrosshair = el;
                  }}
                  style={{ display: 'none' }}
                >
                  <svg width="18" height="18" viewBox="-9 -9 18 18" className="-translate-x-2 -translate-y-2">
                    <line x1="-8" y1="0" x2="8" y2="0" stroke={meta.color} strokeWidth="1.8" />
                    <line x1="0" y1="-8" x2="0" y2="8" stroke={meta.color} strokeWidth="1.8" />
                    <circle cx="0" cy="0" r="2" fill="#ffffff" />
                  </svg>
                </div>

                {/* Vector Pen Nib */}
                <div
                  ref={(el) => {
                    nodes.toolPen = el;
                  }}
                  style={{ display: 'none' }}
                >
                  <svg
                    width="14"
                    height="18"
                    viewBox="-7 0 14 18"
                    style={{ filter: `drop-shadow(0 0 5px ${meta.color})` }}
                  >
                    <path
                      d="M0 0L5.5 10.5L0 15.5L-5.5 10.5Z"
                      fill={meta.color}
                      stroke="#ffffff"
                      strokeWidth="1.1"
                    />
                  </svg>
                </div>

                {/* Typography I-Beam + Typing Caret */}
                <div
                  ref={(el) => {
                    nodes.toolText = el;
                  }}
                  className="relative"
                  style={{ display: 'none' }}
                >
                  <svg width="14" height="18" viewBox="-7 -9 14 18" className="-translate-y-2">
                    <path
                      d="M-4 -7H4M0 -7V7M-4 7H4"
                      stroke={meta.color}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    ref={(el) => {
                      nodes.caretBlink = el;
                    }}
                    className="absolute left-3 top-0 w-0.5 h-3.5 bg-[#34d399]"
                  />
                </div>
              </div>

              {/* Collaborator Persona Pill & Live Task Label */}
              <div className="flex flex-col items-start gap-0.5 ml-4 -mt-1">
                <div
                  ref={(el) => {
                    nodes.badgePill = el;
                  }}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#08080c]/92 border text-[9px] font-mono font-bold text-white whitespace-nowrap shadow-md"
                  style={{ borderColor: meta.color }}
                >
                  <span
                    ref={(el) => {
                      nodes.ledDot = el;
                    }}
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span
                    ref={(el) => {
                      nodes.badgeLabel = el;
                    }}
                  >
                    {meta.badgeText}
                  </span>
                </div>

                <div
                  ref={(el) => {
                    nodes.taskPill = el;
                  }}
                  className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#08080e]/95 border text-[8px] font-mono whitespace-nowrap max-w-[185px] shadow-sm"
                  style={{ borderColor: `${meta.color}80`, color: meta.color }}
                >
                  <span
                    ref={(el) => {
                      nodes.taskText = el;
                    }}
                    className="truncate"
                  >
                    Swarm Vault
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Top-edge Laser Construction Progress Line (shown during Auto Swarm; ScrollProgressBar handles global scroll % bar) */}
      {playbackMode === 'auto' && isIntroRunning && (
        <div
          data-swarm-ignore="true"
          className="fixed top-0 left-0 right-0 h-[2.5px] z-[55] pointer-events-none overflow-hidden bg-white/[0.04]"
        >
          <div
            ref={progressBarRef}
            className="h-full transition-[background-color,box-shadow] duration-300"
            style={{
              width: `${progress}%`,
              backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8',
              boxShadow: `0 0 12px ${STAGE_THEME_COLORS[stage]?.primary || '#38bdf8'}`,
            }}
          />
        </div>
      )}

      {/* 3. Floating Swarm Rebuild Toolbar (Hidden as requested) */}
      <div
        data-swarm-ignore="true"
        className="hidden fixed top-[74px] left-1/2 -translate-x-1/2 z-40 items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0c0c16]/95 backdrop-blur-2xl border border-white/10 shadow-2xl font-mono text-xs select-none"
      >
        <div className="flex items-center gap-2 pr-2 border-r border-white/10">
          <span className="relative flex h-2 w-2">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
            />
          </span>
          <span className="font-bold text-white text-[11px] tracking-tight">SWARM</span>
          <span
            className="px-1.5 py-0.2 rounded bg-white/10 text-[9px] font-bold uppercase"
            style={{ color: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
          >
            {isIntroRunning ? `${progress}%` : 'LIVE'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsBlueprintMode((p) => !p)}
          className="px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 text-neutral-400"
        >
          <span>Blueprint</span>
        </button>

        <button
          type="button"
          onClick={handleToggleTour}
          className="px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 text-neutral-400"
        >
          <span>Tour</span>
        </button>

        <button
          type="button"
          onClick={handleToggleSound}
          className="p-1 rounded-full text-neutral-400"
        >
          <span className="material-symbols-outlined text-[15px]">
            {isMuted ? 'volume_off' : 'volume_up'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleWipeAndRebuild}
          className="px-2.5 py-1 rounded-full bg-white/10 text-white font-semibold text-[10px]"
        >
          Replay
        </button>

        {isIntroRunning && (
          <button
            type="button"
            onClick={() => handleGoLive(false)}
            className="px-2.5 py-1 rounded-full bg-[#10b981]/20 text-[#34d399] font-semibold text-[10px]"
          >
            Go live
          </button>
        )}
      </div>

      {/* 4. Active Handoff / Swarm Notification Toast */}
      <AnimatePresence>
        {activeHandoff && (
          <motion.div
            data-swarm-ignore="true"
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 z-50 font-mono text-[10px] sm:text-[11px] text-white bg-[#0e0e18]/95 backdrop-blur-xl px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border shadow-2xl flex items-center gap-2 pointer-events-none max-w-[92vw]"
            style={{ borderColor: `${STAGE_THEME_COLORS[stage]?.primary || '#38bdf8'}66` }}
          >
            <span
              className="w-2 h-2 rounded-full animate-ping shrink-0"
              style={{ backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
            />
            <span
              className="font-bold uppercase shrink-0"
              style={{ color: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
            >
              {activeHandoff.section}:
            </span>
            <span className="text-neutral-300 truncate">{activeHandoff.taskDescription}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Virtual Builder HUD Controller (Bottom Right Floating Dock; toggleable via 'H' key) */}
      <div
        id="swarm-hud-root"
        data-swarm-ignore="true"
        className="fixed bottom-16 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col items-end gap-2.5 font-mono text-xs select-none"
      >
        <AnimatePresence>
          {isHudExpanded && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              className="w-[calc(100vw-2rem)] sm:w-96 bg-[#0c0c14]/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 text-neutral-200"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#34d399' }}
                  />
                  <span className="font-bold text-white tracking-wider text-[11px]">
                    SWARM MULTIPLAYER // {swarmDensity.toUpperCase()} (
                    {swarmDensity === 'low' ? '2' : swarmDensity === 'medium' ? '4' : '6'} AGENTS)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHudExpanded(false)}
                  className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close Swarm HUD"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>

              {/* Active Stage & Progress Bar */}
              <div className="flex flex-col gap-1.5 bg-[#141420] p-2.5 rounded-xl border border-white/[0.06]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-neutral-400">Step ({stageIndex + 1}/8):</span>
                  <span
                    className="font-bold uppercase truncate max-w-[180px]"
                    style={{ color: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
                  >
                    {currentStageInfo.name} ({progress}%)
                  </span>
                </div>
                <div className="w-full bg-[#1e1e2e] h-2 rounded-full overflow-hidden">
                  <div
                    ref={hudProgressBarRef}
                    className="h-full rounded-full transition-[background-color] duration-300"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-neutral-400 pt-0.5">
                  <span>Color / Theme Phase:</span>
                  <span
                    style={{ color: STAGE_THEME_COLORS[stage]?.primary || '#34d399' }}
                    className="font-bold"
                  >
                    {STAGE_THEME_COLORS[stage]?.name || 'Sky Blue'}
                  </span>
                </div>
              </div>

              {/* Playback Mode (Auto vs Scroll) & Play/Pause Controls */}
              <div className="flex items-center justify-between bg-[#141420] p-2 rounded-xl border border-white/[0.06] text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-neutral-400">Mode:</span>
                  <button
                    type="button"
                    onClick={handleTogglePlaybackMode}
                    className={`px-2 py-0.5 rounded font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      playbackMode === 'scroll'
                        ? 'bg-[#38bdf8] text-black shadow-sm'
                        : 'bg-white/10 text-neutral-300 hover:text-white'
                    }`}
                    title="Toggle Auto Swarm vs Scroll-Scrubbing mode (M)"
                  >
                    <span className="material-symbols-outlined text-[11px]">
                      {playbackMode === 'scroll' ? 'swipe_vertical' : 'bolt'}
                    </span>
                    <span>{playbackMode === 'scroll' ? 'SCROLL' : 'AUTO'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-neutral-400">State:</span>
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className={`px-2 py-0.5 rounded font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      isPaused
                        ? 'bg-[#f59e0b] text-black shadow-sm'
                        : 'bg-white/10 text-neutral-300 hover:text-white'
                    }`}
                    title="Pause / Resume Swarm Construction (Space)"
                  >
                    <span className="material-symbols-outlined text-[11px]">
                      {isPaused ? 'play_arrow' : 'pause'}
                    </span>
                    <span>{isPaused ? 'PAUSED' : 'RUNNING'}</span>
                  </button>
                </div>
              </div>

              {/* Blueprint Mode & Density Settings Panel */}
              <div className="flex items-center justify-between bg-[#141420] p-2 rounded-xl border border-white/[0.06] text-[10px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-neutral-400">Blueprint:</span>
                  <button
                    type="button"
                    onClick={() => setIsBlueprintMode(!isBlueprintMode)}
                    className={`px-2 py-0.5 rounded font-bold transition-all cursor-pointer ${
                      isBlueprintMode
                        ? 'bg-[#0284c7] text-white'
                        : 'bg-white/10 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {isBlueprintMode ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-neutral-400">Density:</span>
                  {(['low', 'medium', 'high'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSwarmDensity(d)}
                      className={`px-1.5 py-0.5 rounded uppercase font-bold cursor-pointer ${
                        swarmDensity === d
                          ? 'bg-[#818cf8] text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Named Collaborators */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px] text-neutral-400 uppercase tracking-wider">
                  <span>Active Design Swarm (6 Personas):</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                  {agentStates.map((agent) => (
                    <div
                      key={agent.id}
                      className="p-2 rounded-lg bg-[#141420] border border-white/[0.04] flex flex-col gap-0.5 text-[10px]"
                    >
                      <div
                        className="flex items-center justify-between font-bold"
                        style={{ color: agent.color }}
                      >
                        <span>{agent.badge}</span>
                        <span className="text-[8px] px-1 py-0.2 rounded bg-black/40 border border-white/5 uppercase">
                          {agent.toolType || 'cursor'}
                        </span>
                      </div>
                      <span className="text-neutral-400 truncate text-[9px] font-sans">
                        {agent.currentTask || agent.activeTask}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/[0.06] text-[11px]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleWipeAndRebuild}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 font-semibold transition-colors cursor-pointer"
                    title="Wipe & Rebuild"
                  >
                    <span className="material-symbols-outlined text-[13px]">replay</span>
                    <span>Wipe &amp; Rebuild</span>
                  </button>

                  {isIntroRunning && (
                    <button
                      type="button"
                      onClick={() => handleGoLive(false)}
                      className="px-2 py-1.5 rounded-lg bg-[#10b981]/20 hover:bg-[#10b981]/30 text-[#34d399] font-semibold transition-colors cursor-pointer"
                      title="Go Live immediately (Esc)"
                    >
                      Live
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowAgents(!showAgents)}
                    className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    title={showAgents ? 'Hide Cursors' : 'Show Cursors'}
                  >
                    <span className="material-symbols-outlined text-[13px]">
                      {showAgents ? 'visibility' : 'visibility_off'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-[#141420] p-1 rounded-lg border border-white/[0.04]">
                  {[1.0, 2.0, 3.0].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setEngineSpeed(s)}
                      className={`px-1.5 py-0.5 rounded text-[9px] cursor-pointer ${
                        engineSpeed === s ? 'bg-[#38bdf8] text-black font-bold' : 'text-neutral-400'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Right Floating Capsule (Hidden as requested) */}
        <button
          type="button"
          onClick={() => setIsHudExpanded(!isHudExpanded)}
          className="hidden group items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#0c0c14]/90 hover:bg-[#141424] backdrop-blur-xl border border-white/10 hover:border-[#38bdf8]/50 shadow-2xl transition-all cursor-pointer"
        >
          <span className="relative flex h-2 w-2">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ backgroundColor: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
            />
          </span>

          <span className="text-white font-bold tracking-tight text-[11px] flex items-center gap-1.5">
            <span style={{ color: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}>✨</span>
            <span>SWARM CONTROLLER</span>
          </span>

          <span
            className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-bold uppercase"
            style={{ color: STAGE_THEME_COLORS[stage]?.primary || '#38bdf8' }}
          >
            {stage === 'stage_complete' || stage === 'stage_live' ? 'FLOCKING' : `S0${stageIndex + 1}`}
          </span>

          <span className="material-symbols-outlined text-[16px] text-neutral-400 group-hover:text-white transition-transform duration-200">
            {isHudExpanded ? 'expand_more' : 'tune'}
          </span>
        </button>
      </div>
    </>
  );
};
