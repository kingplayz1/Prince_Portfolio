import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CursorAgentId,
  CursorAgentState,
  CursorHandoff,
  ElementCoordinate,
  EnergyLine,
  ConstructionTarget,
  DesignToolType,
  SwarmBoxMarquee,
  SwarmRulerGuide,
  SwarmPenAnchor,
  SwarmOptionClone,
  RevealType,
} from '../types/cursorBuilder';
import { swarmAudio } from './swarmAudio';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(MotionPathPlugin, ScrollTrigger);
}

// Deliberate, Cinematic Multi-Agent Motion Configuration (0.8s–1.3s travel at 1x)
export const CURSOR_MOTION = {
  minDuration: 0.8,
  maxDuration: 1.3,
  referenceDistance: 1450,
  easing: 'power2.inOut',
  arrivalTolerance: 3,
  overlapSpacing: 22,
};

export interface CursorVelocityResult {
  duration: number;
  distance: number;
  easing: string;
  speed: number;
}

/**
 * Centralized Velocity Calculation System
 * Smooth acceleration & deceleration across short and cross-screen trajectories.
 */
export function calculateCursorVelocity(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  agentId: CursorAgentId,
  speedMultiplier = 1.0
): CursorVelocityResult {
  const distance = Math.hypot(targetX - startX, targetY - startY);
  const personality = AGENT_PERSONALITIES[agentId]?.speedMultiplier || 1.0;

  const normalizedDist = Math.min(1.0, distance / CURSOR_MOTION.referenceDistance);
  const nonLinearFactor = Math.pow(normalizedDist, 0.55);

  const rawDuration =
    CURSOR_MOTION.minDuration +
    (CURSOR_MOTION.maxDuration - CURSOR_MOTION.minDuration) * nonLinearFactor;

  const safeSpeed = Math.max(0.25, speedMultiplier);
  const scaledMin = Math.max(0.08, CURSOR_MOTION.minDuration / safeSpeed);
  const scaledMax = Math.max(0.18, CURSOR_MOTION.maxDuration / safeSpeed);
  const finalDuration = Math.max(
    scaledMin,
    Math.min(scaledMax, rawDuration / (personality * safeSpeed))
  );

  return {
    duration: finalDuration,
    distance,
    easing: CURSOR_MOTION.easing,
    speed: distance / finalDuration,
  };
}

// Scroll-Aware Live Construction Configuration (V3)
export const SCROLL_CONSTRUCTION_CONFIG = {
  triggerStart: 'top 85%',
  constructionLead: 0.35,
  prefetchNextSection: true,
  constructSequentially: true,
  reverseOnScrollUp: true,
};

// Agent Personality Parameters: 6 distinct specialized builder personas
export const AGENT_PERSONALITIES: Record<
  CursorAgentId,
  {
    speedMultiplier: number;
    curveBias: number;
    collaboratorName: string;
    roleName: string;
    color: string;
    defaultTool: DesignToolType;
    flockOffset: { x: number; y: number };
    mass: number;
    springStiffness: number;
    springDamping: number;
    separationRadius: number;
  }
> = {
  architect: {
    speedMultiplier: 1.02,
    curveBias: 0.22,
    collaboratorName: 'Alex',
    roleName: 'Layouts & Containers',
    color: '#3b82f6', // Blue
    defaultTool: 'crosshair',
    flockOffset: { x: -45, y: -35 },
    mass: 1.15,
    springStiffness: 210,
    springDamping: 24,
    separationRadius: 54,
  },
  typography: {
    speedMultiplier: 1.1,
    curveBias: 0.16,
    collaboratorName: 'Jordan',
    roleName: 'Headings & Text',
    color: '#a855f7', // Purple
    defaultTool: 'text',
    flockOffset: { x: 50, y: 18 },
    mass: 0.9,
    springStiffness: 270,
    springDamping: 25,
    separationRadius: 50,
  },
  builder: {
    speedMultiplier: 1.06,
    curveBias: 0.28,
    collaboratorName: 'Sarah',
    roleName: 'Components & Sections',
    color: '#10b981', // Green
    defaultTool: 'crosshair',
    flockOffset: { x: 38, y: -42 },
    mass: 1.0,
    springStiffness: 240,
    springDamping: 22,
    separationRadius: 52,
  },
  editor: {
    speedMultiplier: 0.98,
    curveBias: 0.32,
    collaboratorName: 'Morgan',
    roleName: 'Styling & Refinement',
    color: '#f59e0b', // Amber
    defaultTool: 'pen',
    flockOffset: { x: -38, y: 38 },
    mass: 1.05,
    springStiffness: 200,
    springDamping: 23,
    separationRadius: 54,
  },
  interaction: {
    speedMultiplier: 1.15,
    curveBias: 0.3,
    collaboratorName: 'Chris',
    roleName: 'Buttons & Controls',
    color: '#ec4899', // Pink
    defaultTool: 'crosshair',
    flockOffset: { x: 20, y: 52 },
    mass: 0.85,
    springStiffness: 280,
    springDamping: 26,
    separationRadius: 50,
  },
  finisher: {
    speedMultiplier: 1.08,
    curveBias: 0.24,
    collaboratorName: 'Prince',
    roleName: 'Verification & Completion',
    color: '#06b6d4', // Cyan
    defaultTool: 'pen',
    flockOffset: { x: -18, y: -58 },
    mass: 1.1,
    springStiffness: 225,
    springDamping: 25,
    separationRadius: 56,
  },
  // Backward-compatible aliases
  designer: {
    speedMultiplier: 1.06,
    curveBias: 0.28,
    collaboratorName: 'Sarah',
    roleName: 'Components & Sections',
    color: '#10b981', // Green
    defaultTool: 'crosshair',
    flockOffset: { x: 38, y: -42 },
    mass: 1.0,
    springStiffness: 240,
    springDamping: 22,
    separationRadius: 52,
  },
  content: {
    speedMultiplier: 0.98,
    curveBias: 0.32,
    collaboratorName: 'Morgan',
    roleName: 'Styling & Refinement',
    color: '#f59e0b', // Amber
    defaultTool: 'pen',
    flockOffset: { x: -38, y: 38 },
    mass: 1.05,
    springStiffness: 200,
    springDamping: 23,
    separationRadius: 54,
  },
};

// Deliberate Builder Speed Configuration
export const CURSOR_SPEED_CONFIG = {
  travelMultiplier: 1.0,
  handoffDelay: 0.08,
  taskDelay: 0.1,
  acceleration: 'power2.inOut',
  constructionMultiplier: 1.35,
};

// Idle-Follow Gravitation Configuration (when user mouse activity is stagnant)
export const IDLE_FOLLOW_CONFIG = {
  stagnantThresholdMs: 650,
  gravitationDurationMs: 1350,
  staggerDelayMs: 115,
  movementEpsilonPx: 3.0,
  wideFormationScale: 1.0,
  stagnantFormationScale: 0.48,
};

export interface DestinationPulse {
  id: string;
  x: number;
  y: number;
  color: string;
  radius: number;
  alpha: number;
}

export type HandoffListener = (handoff: CursorHandoff) => void;
export type EnergyLineListener = (lines: EnergyLine[]) => void;
export type DestinationPulseListener = (pulses: DestinationPulse[]) => void;
export type AgentUpdateListener = (agents: CursorAgentState[]) => void;
export type MarqueeListener = (marquees: SwarmBoxMarquee[]) => void;
export type RulerListener = (rulers: SwarmRulerGuide[]) => void;
export type PenAnchorListener = (anchors: SwarmPenAnchor[]) => void;
export type OptionCloneListener = (clones: SwarmOptionClone[]) => void;
export type DOMConstructionListener = (event: {
  elementId: string;
  agentId: CursorAgentId;
  type: string;
  progress: number;
}) => void;

export class CursorCoordinator {
  private static instance: CursorCoordinator | null = null;

  public agents: Map<CursorAgentId, CursorAgentState> = new Map();
  public activeEnergyLines: Map<string, EnergyLine> = new Map();
  public activePulses: Map<string, DestinationPulse> = new Map();
  public activeMarquees: Map<string, SwarmBoxMarquee> = new Map();
  public activeRulers: Map<string, SwarmRulerGuide> = new Map();
  public activePenPaths: Map<string, SwarmPenAnchor> = new Map();
  public activeOptionClones: Map<string, SwarmOptionClone> = new Map();
  public activeHandoffs: CursorHandoff[] = [];
  public constructedSections: Set<string> = new Set();

  // Mouse Flocking & Global-Timer Idle-Follow State
  public isFlockingToMouse: boolean = false;
  public isMouseIdle: boolean = false;
  public isMouseStagnant: boolean = false;
  public lastMouseMoveAt: number = 0;
  public idleTriggeredAt: number = 0;
  private mouseIdleTimerId: number | null = null;
  private idleSpringVelocities: Map<string, { vx: number; vy: number }> = new Map();
  private visitorMouse: { x: number; y: number } = { x: -100, y: -100 };
  private flockRafId: number | null = null;

  private handoffListeners: Set<HandoffListener> = new Set();
  private energyLineListeners: Set<EnergyLineListener> = new Set();
  private pulseListeners: Set<DestinationPulseListener> = new Set();
  private agentListeners: Set<AgentUpdateListener> = new Set();
  private marqueeListeners: Set<MarqueeListener> = new Set();
  private rulerListeners: Set<RulerListener> = new Set();
  private penListeners: Set<PenAnchorListener> = new Set();
  private cloneListeners: Set<OptionCloneListener> = new Set();
  private domListeners: Set<DOMConstructionListener> = new Set();

  private activeTweens: gsap.core.Tween[] = [];
  private pendingResolvers: Set<() => void> = new Set();
  private coordinationEpoch = 0;

  private wrapResolver(rawResolve: () => void): () => void {
    let settled = false;
    const safeResolve = () => {
      if (settled) return;
      settled = true;
      this.pendingResolvers.delete(safeResolve);
      rawResolve();
    };
    this.pendingResolvers.add(safeResolve);
    return safeResolve;
  }

  private killActiveTweens() {
    this.coordinationEpoch++;
    this.activeTweens.forEach((t) => t.kill());
    this.activeTweens = [];
    const resolvers = Array.from(this.pendingResolvers);
    this.pendingResolvers.clear();
    resolvers.forEach((fn) => fn());
  }

  constructor() {
    this.initAgents();
  }

  public static getInstance(): CursorCoordinator {
    if (!CursorCoordinator.instance) {
      CursorCoordinator.instance = new CursorCoordinator();
    }
    return CursorCoordinator.instance;
  }

  public initAgents() {
    const initialConfig: {
      id: CursorAgentId;
      name: string;
      collaboratorName: string;
      role: string;
      color: string;
      badge: string;
      toolIcon: string;
      toolType: DesignToolType;
      startX: number;
      startY: number;
    }[] = [
      {
        id: 'architect',
        name: 'Alex',
        collaboratorName: 'Alex · Architect',
        role: 'Layouts & Containers',
        color: '#3b82f6', // Blue
        badge: 'Architect (Layout)',
        toolIcon: 'architecture',
        toolType: 'crosshair',
        startX: 40,
        startY: 32,
      },
      {
        id: 'typography',
        name: 'Jordan',
        collaboratorName: 'Jordan · Typography',
        role: 'Headings & Text',
        color: '#a855f7', // Purple
        badge: 'Typography (Copy)',
        toolIcon: 'format_size',
        toolType: 'text',
        startX: 120,
        startY: 32,
      },
      {
        id: 'builder',
        name: 'Sarah',
        collaboratorName: 'Sarah · Builder',
        role: 'Components & Sections',
        color: '#10b981', // Green
        badge: 'Builder (Components)',
        toolIcon: 'layers',
        toolType: 'crosshair',
        startX: 200,
        startY: 36,
      },
      {
        id: 'editor',
        name: 'Morgan',
        collaboratorName: 'Morgan · Editor',
        role: 'Styling & Refinement',
        color: '#f59e0b', // Amber
        badge: 'Editor (Refinement)',
        toolIcon: 'palette',
        toolType: 'pen',
        startX: 280,
        startY: 34,
      },
      {
        id: 'interaction',
        name: 'Chris',
        collaboratorName: 'Chris · Interaction',
        role: 'Buttons, Links & Controls',
        color: '#ec4899', // Pink
        badge: 'Interaction (Controls)',
        toolIcon: 'touch_app',
        toolType: 'crosshair',
        startX: 360,
        startY: 32,
      },
      {
        id: 'finisher',
        name: 'Prince',
        collaboratorName: 'Prince · Finisher',
        role: 'Verification & Completion',
        color: '#06b6d4', // Cyan
        badge: 'Finisher (Verification)',
        toolIcon: 'verified',
        toolType: 'pen',
        startX: 440,
        startY: 34,
      },
    ];

    initialConfig.forEach((cfg) => {
      this.agents.set(cfg.id, {
        id: cfg.id,
        name: cfg.name,
        collaboratorName: cfg.collaboratorName,
        role: cfg.role,
        color: cfg.color,
        badge: cfg.badge,
        toolIcon: cfg.toolIcon,
        toolType: cfg.toolType,
        x: cfg.startX,
        y: cfg.startY,
        targetX: cfg.startX,
        targetY: cfg.startY,
        currentSection: 'navbar',
        currentTask: 'Awaiting instruction',
        status: 'idle',
        history: [],
      });
    });
  }

  /**
   * Restores any dynamically split typewriter character spans & removes dynamic carets
   * so original semantic DOM text and accessibility remain 100% intact.
   */
  public unwrapDynamicChars(el: HTMLElement | Document = document) {
    const carets = el.querySelectorAll('.cursor-typing-caret-dyn');
    carets.forEach((caret) => caret.remove());

    const dynSpans = el.querySelectorAll('.construct-char-dyn');
    if (dynSpans.length > 0) {
      const parentsToNormalize = new Set<Node>();
      dynSpans.forEach((span) => {
        const parent = span.parentNode;
        if (parent) {
          parentsToNormalize.add(parent);
          const raw = span.getAttribute('data-raw-char') ?? span.textContent ?? '';
          span.replaceWith(document.createTextNode(raw));
        }
      });
      parentsToNormalize.forEach((p) => {
        try {
          (p as Element).normalize();
        } catch {
          // Ignore normalize failure on detached nodes
        }
      });
    }

    if (el instanceof HTMLElement && el.hasAttribute('data-orig-aria-label')) {
      const prevAria = el.getAttribute('data-orig-aria-label');
      if (prevAria) {
        el.setAttribute('aria-label', prevAria);
      } else {
        el.removeAttribute('aria-label');
      }
      el.removeAttribute('data-orig-aria-label');
    }
  }

  /**
   * Prepares an element's plain text nodes into temporary per-character spans for
   * character-by-character typing without duplicating text or altering React text on completion.
   */
  private ensureTypewriterChars(el: HTMLElement): HTMLElement[] {
    const existingPreRendered = Array.from(
      el.querySelectorAll<HTMLElement>('.construct-char:not(.construct-char-dyn)')
    );
    if (existingPreRendered.length > 0) {
      return existingPreRendered;
    }

    // Already dynamically wrapped?
    const existingDyn = Array.from(el.querySelectorAll<HTMLElement>('.construct-char-dyn'));
    if (existingDyn.length > 0) {
      return existingDyn;
    }

    const fullText = (el.textContent || '').trim();
    if (fullText && !el.hasAttribute('data-orig-aria-label')) {
      const prevAria = el.getAttribute('aria-label') || '';
      el.setAttribute('data-orig-aria-label', prevAria);
      el.setAttribute('aria-label', fullText);
    }

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || node.nodeValue.length === 0) return NodeFilter.FILTER_REJECT;
        const parentEl = node.parentElement;
        if (
          !parentEl ||
          parentEl.classList.contains('material-symbols-outlined') ||
          parentEl.classList.contains('cursor-typing-caret') ||
          parentEl.classList.contains('cursor-typing-caret-dyn') ||
          parentEl.closest('[data-swarm-ignore]')
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      textNodes.push(current as Text);
      current = walker.nextNode();
    }

    const createdSpans: HTMLElement[] = [];
    textNodes.forEach((textNode) => {
      const value = textNode.nodeValue || '';
      if (!value) return;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < value.length; i++) {
        const ch = value[i];
        if (ch === '\n' || ch === '\r' || ch === '\t') {
          frag.appendChild(document.createTextNode(ch));
          continue;
        }
        const span = document.createElement('span');
        span.className = 'construct-char construct-char-dyn';
        span.setAttribute('aria-hidden', 'true');
        span.setAttribute('data-raw-char', ch);
        if (ch === ' ') {
          span.textContent = ' ';
          span.style.display = 'inline';
        } else {
          span.textContent = ch;
        }
        span.style.opacity = '0';
        span.style.transform = 'translateY(4px)';
        createdSpans.push(span);
        frag.appendChild(span);
      }
      textNode.replaceWith(frag);
    });

    return createdSpans;
  }

  private clearInlineConstructionStyles(el: HTMLElement) {
    const props = [
      '--construct-progress',
      '--construct-gray',
      '--construct-sat',
      '--construct-bright',
      'clip-path',
      'border-radius',
      'border-color',
      'box-shadow',
      'backdrop-filter',
      'background-color',
      'filter',
      'transform',
      'opacity',
    ];
    props.forEach((p) => el.style.removeProperty(p));
  }

  /**
   * Prepares a real DOM element for progressive live construction
   */
  public prepareConstruction(elementId: string) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(elementId);
    if (!el) return;

    this.unwrapDynamicChars(el);
    this.clearInlineConstructionStyles(el);
    el.setAttribute('data-construct', 'pending');
    el.removeAttribute('data-reveal-phase');
    el.style.setProperty('--construct-progress', '0');
  }

  /**
   * Marks a real DOM element as 100% constructed
   */
  public completeConstruction(elementId: string) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(elementId);
    if (!el) return;

    const activeAgentAttr = (el.getAttribute('data-agent') || 'finisher') as CursorAgentId;

    this.unwrapDynamicChars(el);
    this.clearInlineConstructionStyles(el);

    el.setAttribute('data-construct', 'built');
    if (
      el.hasAttribute('data-landmark') ||
      el.hasAttribute('data-reveal-phase') ||
      ['SECTION', 'FOOTER', 'HEADER'].includes(el.tagName)
    ) {
      el.setAttribute('data-reveal-phase', 'glass-sealed');
    }
    el.removeAttribute('data-constructing');
    el.removeAttribute('data-agent');
    el.style.setProperty('--construct-progress', '1');
    el.style.opacity = '1';
    el.style.transform = 'none';

    const chars = el.querySelectorAll('.construct-char');
    chars.forEach((c) => {
      const owner = c.closest('[data-construct]');
      if (!owner || owner === el) {
        (c as HTMLElement).style.opacity = '1';
        (c as HTMLElement).style.transform = 'none';
      }
    });

    // Micro-vibration effect simulating physical tool "locking-in" force
    el.classList.add('element-lock-in-active');
    window.setTimeout(() => {
      el.classList.remove('element-lock-in-active');
    }, 260);

    // Procedural resonant audio pulse on element lock-in
    swarmAudio.playTaskLockPulse(920 + Math.random() * 80);

    this.domListeners.forEach((fn) =>
      fn({ elementId, agentId: activeAgentAttr, type: 'complete', progress: 1 })
    );
  }

  /**
   * Rolls back a real DOM element to pending state during reverse scrolling
   */
  public rollbackConstruction(elementId: string) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(elementId);
    if (!el) return;

    this.unwrapDynamicChars(el);
    this.clearInlineConstructionStyles(el);

    el.setAttribute('data-construct', 'pending');
    el.removeAttribute('data-reveal-phase');
    el.removeAttribute('data-constructing');
    el.removeAttribute('data-agent');
    el.style.setProperty('--construct-progress', '0');
    el.classList.remove('element-lock-in-active');

    const chars = el.querySelectorAll('.construct-char');
    chars.forEach((c) => {
      (c as HTMLElement).style.opacity = '0';
      (c as HTMLElement).style.transform = 'translateY(6px)';
    });
  }

  /**
   * Translates a DOM element into exact viewport coordinates
   */
  public getElementCoordinates(elementId: string): ElementCoordinate | null {
    if (typeof document === 'undefined') return null;
    const el = document.getElementById(elementId);
    if (!el) return null;

    const rect = el.getBoundingClientRect();
    const pad = 36;
    const rawX = rect.left + rect.width / 2;
    const rawY = rect.top + rect.height / 2;
    const clampedCenterX = Math.max(pad, Math.min(window.innerWidth - pad, rawX));
    const clampedCenterY = Math.max(pad, Math.min(window.innerHeight - pad, rawY));

    return {
      id: elementId,
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left,
      centerX: clampedCenterX,
      centerY: clampedCenterY,
    };
  }

  /**
   * Generates an organic curved SVG Bézier path between two points or construction zones.
   * Uses multi-point cubic Bézier splines with dynamic S-curve inflection and agent-specific
   * personality offsets so multi-agent cursor travel between sections feels natural, fluid, and non-rigid.
   */
  public generateCurvedPath(
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    curvature = 0.25,
    cursorId?: CursorAgentId
  ): { pathString: string; points: { x: number; y: number }[] } {
    const dx = endX - startX;
    const dy = endY - startY;
    const dist = Math.hypot(dx, dy);

    // Normal unit perpendicular vector
    const nx = -dy / (dist || 1);
    const ny = dx / (dist || 1);

    // Agent personality modifiers
    const personality = cursorId ? AGENT_PERSONALITIES[cursorId] : undefined;
    const curveBias = personality?.curveBias ?? curvature;
    const agentIdx = cursorId
      ? ['architect', 'typography', 'builder', 'editor', 'interaction', 'finisher'].indexOf(cursorId)
      : 0;

    // Distinguish short local moves vs long cross-zone transitions
    const isZoneTravel = dist > 240;

    // Organic S-Curve & Wave Inflection
    // Multi-agent travel between construction zones weaves naturally using opposite sign inflections
    const sign = agentIdx % 2 === 0 ? 1 : -1;
    const baseOffset = Math.min(180, Math.max(30, dist * curveBias));

    // For zone travel, create an organic dual-inflection cubic S-curve
    // cp1 swoops outward, cp2 counter-inflects so the cursor planes smoothly into target zone
    const cp1Offset = baseOffset * sign;
    const cp2Offset = isZoneTravel ? -baseOffset * 0.6 * sign : baseOffset * 0.45 * sign;

    // Subtle sinusoidal harmonic lift based on distance
    const liftFactor = isZoneTravel ? Math.sin((dist / 600) * Math.PI) * 22 : 0;

    const cp1x = startX + dx * 0.32 + nx * cp1Offset + ny * (liftFactor * 0.4);
    const cp1y = startY + dy * 0.32 + ny * cp1Offset - nx * (liftFactor * 0.4);

    const cp2x = startX + dx * 0.68 + nx * cp2Offset;
    const cp2y = startY + dy * 0.68 + ny * cp2Offset;

    const pathString = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

    const points: { x: number; y: number }[] = [];
    const steps = Math.min(64, Math.max(16, Math.floor(dist / 18)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;
      const uuu = uu * u;
      const ttt = tt * t;

      const px = uuu * startX + 3 * uu * t * cp1x + 3 * u * tt * cp2x + ttt * endX;
      const py = uuu * startY + 3 * uu * t * cp1y + 3 * u * tt * cp2y + ttt * endY;
      points.push({ x: px, y: py });
    }

    return { pathString, points };
  }

  /**
   * Emits a subtle destination micro-pulse at a coordinate
   */
  public emitDestinationPulse(x: number, y: number, color: string) {
    const pulseId = `pulse-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const pulse: DestinationPulse = {
      id: pulseId,
      x,
      y,
      color,
      radius: 4,
      alpha: 0.85,
    };
    this.activePulses.set(pulseId, pulse);
    this.notifyPulses();

    const tween = gsap.to(pulse, {
      radius: 24,
      alpha: 0,
      duration: 0.28,
      ease: 'power2.out',
      onUpdate: () => this.notifyPulses(),
      onComplete: () => {
        this.activePulses.delete(pulseId);
        this.notifyPulses();
      },
    });
    this.activeTweens.push(tween);
  }

  public onPulses(listener: DestinationPulseListener): () => void {
    this.pulseListeners.add(listener);
    return () => this.pulseListeners.delete(listener);
  }

  private notifyPulses() {
    const arr = Array.from(this.activePulses.values());
    this.pulseListeners.forEach((fn) => fn(arr));
  }

  public onMarquees(listener: MarqueeListener): () => void {
    this.marqueeListeners.add(listener);
    return () => this.marqueeListeners.delete(listener);
  }

  private notifyMarquees() {
    const arr = Array.from(this.activeMarquees.values());
    this.marqueeListeners.forEach((fn) => fn(arr));
  }

  public onRulers(listener: RulerListener): () => void {
    this.rulerListeners.add(listener);
    return () => this.rulerListeners.delete(listener);
  }

  private notifyRulers() {
    const arr = Array.from(this.activeRulers.values());
    this.rulerListeners.forEach((fn) => fn(arr));
  }

  public onPenAnchors(listener: PenAnchorListener): () => void {
    this.penListeners.add(listener);
    return () => this.penListeners.delete(listener);
  }

  private notifyPenAnchors() {
    const arr = Array.from(this.activePenPaths.values());
    this.penListeners.forEach((fn) => fn(arr));
  }

  public onOptionClones(listener: OptionCloneListener): () => void {
    this.cloneListeners.add(listener);
    return () => this.cloneListeners.delete(listener);
  }

  private notifyOptionClones() {
    const arr = Array.from(this.activeOptionClones.values());
    this.cloneListeners.forEach((fn) => fn(arr));
  }

  public isSectionConstructed(stageId: string): boolean {
    return this.constructedSections.has(stageId);
  }

  public markSectionConstructed(stageId: string) {
    this.constructedSections.add(stageId);
  }

  /**
   * Move a cursor agent along a curved path using CURSOR_MOTION
   */
  public moveCursorAlongPath({
    cursorId,
    targetX,
    targetY,
    targetElementId,
    duration,
    speedMultiplier = 1.0,
    ease = CURSOR_MOTION.easing,
    toolType,
    onStart,
    onUpdate,
    onComplete,
  }: {
    cursorId: CursorAgentId;
    targetX: number;
    targetY: number;
    targetElementId?: string;
    duration?: number;
    speedMultiplier?: number;
    ease?: string;
    toolType?: DesignToolType;
    onStart?: () => void;
    onUpdate?: (progress: number, x: number, y: number) => void;
    onComplete?: () => void;
  }): Promise<void> {
    return new Promise((rawResolve) => {
      const resolve = this.wrapResolver(rawResolve);
      const agent = this.agents.get(cursorId);
      if (!agent) {
        resolve();
        return;
      }

      const startX = agent.x;
      const startY = agent.y;
      const initialCoords = targetElementId ? this.getElementCoordinates(targetElementId) : null;
      const anchorX = initialCoords ? initialCoords.centerX : targetX;
      const anchorY = initialCoords ? initialCoords.centerY : targetY;

      const velocity = calculateCursorVelocity(
        startX,
        startY,
        targetX,
        targetY,
        cursorId,
        speedMultiplier
      );
      const calculatedDuration = duration ?? velocity.duration;

      let finalTargetX = targetX;
      let finalTargetY = targetY;
      let overlapCount = 0;
      this.agents.forEach((other) => {
        if (other.id !== cursorId && other.status !== 'idle') {
          const d = Math.hypot(other.x - finalTargetX, other.y - finalTargetY);
          if (d < CURSOR_MOTION.overlapSpacing) {
            overlapCount++;
          }
        }
      });
      if (overlapCount > 0) {
        finalTargetX += (overlapCount % 2 === 0 ? 1 : -1) * (overlapCount * CURSOR_MOTION.overlapSpacing * 0.7);
        finalTargetY += (overlapCount % 2 === 0 ? -1 : 1) * 8;
      }

      const { points } = this.generateCurvedPath(
        startX,
        startY,
        finalTargetX,
        finalTargetY,
        AGENT_PERSONALITIES[cursorId]?.curveBias || 0.25,
        cursorId
      );

      agent.status = 'moving';
      agent.targetX = finalTargetX;
      agent.targetY = finalTargetY;
      if (toolType) agent.toolType = toolType;
      this.notifyAgents();

      if (onStart) onStart();

      const personality = AGENT_PERSONALITIES[cursorId];
      const mass = personality?.mass || 1.0;
      const stiffness = (personality?.springStiffness || 240) * (speedMultiplier || 1.0);
      const damping = (personality?.springDamping || 24) * Math.sqrt(speedMultiplier || 1.0);
      const separationRadius = personality?.separationRadius || 54;

      let currentX = startX;
      let currentY = startY;
      let vx = agent.vx || 0;
      let vy = agent.vy || 0;
      let lastTime = performance.now();

      let lastWaypointStep = -1;

      const proxy = { progress: 0 };
      const tween = gsap.to(proxy, {
        progress: 1,
        duration: calculatedDuration,
        ease: ease || CURSOR_MOTION.easing,
        onUpdate: () => {
          const now = performance.now();
          const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;

          const p = proxy.progress;
          const idx = Math.min(points.length - 1, Math.floor(p * (points.length - 1)));
          const rawPt = points[idx] || { x: finalTargetX, y: finalTargetY };
          let scrollDeltaX = 0;
          let scrollDeltaY = 0;
          if (targetElementId) {
            const liveCoords = this.getElementCoordinates(targetElementId);
            if (liveCoords) {
              scrollDeltaX = (liveCoords.centerX - anchorX) * Math.min(1, p * 1.15);
              scrollDeltaY = (liveCoords.centerY - anchorY) * Math.min(1, p * 1.15);
            }
          }
          const targetPt = {
            x: rawPt.x + scrollDeltaX,
            y: rawPt.y + scrollDeltaY,
          };
          const liveFinalX = finalTargetX + scrollDeltaX;
          const liveFinalY = finalTargetY + scrollDeltaY;

          // Procedural waypoint audio pulse whenever agent crosses trajectory milestone
          const currentStep = Math.floor(p * 4);
          if (currentStep > lastWaypointStep && p < 0.94) {
            lastWaypointStep = currentStep;
            swarmAudio.playWaypointPulse(1100 + currentStep * 140);
          }

          // 1. Friction property: kinetic braking that increases as the agent nears final target
          const distToTarget = Math.hypot(liveFinalX - currentX, liveFinalY - currentY);
          const arrivalFrictionRadius = 150;
          let arrivalFriction = 1.0;
          if (distToTarget < arrivalFrictionRadius) {
            const proximity = 1.0 - (distToTarget / arrivalFrictionRadius);
            arrivalFriction = 1.0 + Math.pow(proximity, 1.8) * 3.2; // Deceleration braking friction
          }

          // Spring-based physics interpolation with friction damping towards target
          const effectiveDamping = damping * arrivalFriction;
          const springFx = (targetPt.x - currentX) * stiffness;
          const springFy = (targetPt.y - currentY) * stiffness;
          const dampFx = -vx * effectiveDamping;
          const dampFy = -vy * effectiveDamping;

          // 2. Active Steering Separation Behavior against overlapping swarm agents
          let steerFx = 0;
          let steerFy = 0;
          const REPULSION_POWER = 440;

          this.agents.forEach((other) => {
            if (other.id !== cursorId) {
              const dx = currentX - other.x;
              const dy = currentY - other.y;
              const dist = Math.hypot(dx, dy);

              if (dist > 0 && dist < separationRadius) {
                const overlap = (separationRadius - dist) / separationRadius;
                const force = Math.pow(overlap, 1.6) * REPULSION_POWER;
                steerFx += (dx / dist) * force;
                steerFy += (dy / dist) * force;
              } else if (dist === 0) {
                // Direct overlap contingency: lateral push
                steerFx += 40;
                steerFy -= 40;
              }
            }
          });

          // 3. Newton's 2nd Law integration: F = m*a => a = F/m
          const ax = (springFx + dampFx + steerFx) / mass;
          const ay = (springFy + dampFy + steerFy) / mass;

          vx += ax * dt;
          vy += ay * dt;

          // Max speed velocity clamp for stability
          const velMag = Math.hypot(vx, vy);
          const maxSpeed = 2400 * (speedMultiplier || 1.0);
          if (velMag > maxSpeed) {
            vx = (vx / velMag) * maxSpeed;
            vy = (vy / velMag) * maxSpeed;
          }

          currentX += vx * dt;
          currentY += vy * dt;

          // 4. Predictive Screen Boundary Collision Detection (bounce off screen edges)
          const screenPad = 24;
          const screenW = typeof window !== 'undefined' ? window.innerWidth : 1440;
          const screenH = typeof window !== 'undefined' ? window.innerHeight : 900;
          const RESTITUTION = 0.65; // Elastic bounce retention

          if (currentX < screenPad) {
            currentX = screenPad;
            vx = Math.abs(vx) * RESTITUTION + 20;
          } else if (currentX > screenW - screenPad) {
            currentX = screenW - screenPad;
            vx = -Math.abs(vx) * RESTITUTION - 20;
          }

          if (currentY < screenPad) {
            currentY = screenPad;
            vy = Math.abs(vy) * RESTITUTION + 20;
          } else if (currentY > screenH - screenPad) {
            currentY = screenH - screenPad;
            vy = -Math.abs(vy) * RESTITUTION - 20;
          }

          agent.x = currentX;
          agent.y = currentY;
          agent.vx = vx;
          agent.vy = vy;
          agent.targetX = liveFinalX;
          agent.targetY = liveFinalY;

          // Fluid rotational banking into velocity vector
          const motionAngle = velMag > 8 ? Math.atan2(vy, vx) * 0.16 : 0;
          agent.rotation = motionAngle;

          // Elastic stretch & squish based on dynamic kinetic speed
          const stretch = Math.min(1.12, Math.max(0.92, 1.0 + (velMag / 1600) * 0.1));
          agent.scale = stretch;

          // Record short subtle 3–5 segment trail along curved trajectory
          if (!agent.history) agent.history = [];
          const lastHistPt = agent.history[agent.history.length - 1];
          if (!lastHistPt || Math.hypot(currentX - lastHistPt.x, currentY - lastHistPt.y) >= 14) {
            agent.history.push({ x: currentX, y: currentY, time: Date.now() });
            if (agent.history.length > 6) {
              agent.history.shift();
            }
          }

          if (onUpdate) onUpdate(p, currentX, currentY);
        },
        onComplete: () => {
          const settledCoords = targetElementId ? this.getElementCoordinates(targetElementId) : null;
          const settledX = settledCoords ? settledCoords.centerX : finalTargetX;
          const settledY = settledCoords ? settledCoords.centerY : finalTargetY;
          // Elastic settle onto final target element
          agent.x = settledX;
          agent.y = settledY;
          agent.vx = 0;
          agent.vy = 0;
          agent.rotation = 0;
          agent.scale = 0.94;
          agent.status = 'building';
          // Anchor for idle hovering and bobbing around last constructed element
          agent.idleAnchor = { x: settledX, y: settledY };
          this.notifyAgents();

          setTimeout(() => {
            agent.scale = 1.0;
          }, 80);

          if (onComplete) onComplete();
          resolve();
        },
      });

      this.activeTweens.push(tween);
    });
  }

  /**
   * Fast event-based task handoff between two cursor agents
   */
  public async handoff({
    from,
    to,
    section,
    target,
    taskDescription,
    speedMultiplier = 1.0,
  }: {
    from: CursorAgentId;
    to: CursorAgentId;
    section: string;
    target: string;
    taskDescription: string;
    speedMultiplier?: number;
  }): Promise<void> {
    const fromAgent = this.agents.get(from);
    const toAgent = this.agents.get(to);

    if (!fromAgent || !toAgent) return;

    fromAgent.status = 'handoff';
    fromAgent.activeTask = `Signaling ${toAgent.name}`;
    this.notifyAgents();

    let targetCoords = this.getElementCoordinates(target);
    if (!targetCoords) {
      targetCoords = {
        id: target,
        x: toAgent.x + 60,
        y: toAgent.y + 30,
        width: 100,
        height: 40,
        top: toAgent.y + 30,
        left: toAgent.x + 60,
        centerX: toAgent.x + 60,
        centerY: toAgent.y + 30,
      };
    }

    const handoffRecord: CursorHandoff = {
      id: `handoff-${from}-${to}-${Date.now()}`,
      fromCursor: from,
      toCursor: to,
      section,
      targetElement: target,
      taskDescription,
      completed: false,
      progress: 0,
    };
    this.activeHandoffs.push(handoffRecord);
    this.notifyHandoff(handoffRecord);

    const epochAtStart = this.coordinationEpoch;
    this.emitDestinationPulse(targetCoords.centerX, targetCoords.centerY, fromAgent.color);

    await new Promise<void>((r) =>
      window.setTimeout(
        r,
        Math.min(55, (CURSOR_SPEED_CONFIG.handoffDelay * 1000) / Math.max(0.4, speedMultiplier))
      )
    );

    if (this.coordinationEpoch !== epochAtStart) {
      handoffRecord.completed = true;
      this.notifyHandoff(handoffRecord);
      return;
    }

    toAgent.currentTask = taskDescription;
    toAgent.currentSection = section;
    toAgent.targetElementId = target;
    toAgent.status = 'moving';
    this.notifyAgents();

    await this.moveCursorAlongPath({
      cursorId: to,
      targetX: targetCoords.centerX,
      targetY: targetCoords.centerY,
      targetElementId: target,
      duration: Math.max(0.06, Math.min(0.13, 0.13 / Math.max(0.5, speedMultiplier))),
      speedMultiplier,
      onComplete: () => {
        toAgent.status = 'building';
        handoffRecord.completed = true;
        this.notifyHandoff(handoffRecord);
      },
    });
  }

  /**
   * Cinematic Multi-Agent DOM Construction Engine
   * Implements detailed, clearly visible construction actions:
   * 1. 'typewriter': Character-by-character heading & description typing with blinking caret
   * 2. 'box-drag' / 'assembly': 7-step wireframe -> border -> background -> rounded corners -> content -> shadows/glass -> glow
   * 3. 'button-solder': Outline -> fill & radius -> label reveal -> interaction glow (clickable preserved)
   * 4. 'color-polish' / 'glass-extrude' / 'image-reveal' / 'pen-draw': Wireframe grey -> brand colors -> gradients & polish
   * 5. 'border-seal': Final verification trace & cyan lock-in seal
   */
  public triggerDOMConstruction(
    elementId: string,
    agentId: CursorAgentId,
    type: RevealType,
    baseDuration = 1.0,
    speedMultiplier = 1.0
  ): Promise<void> {
    return new Promise((rawResolve) => {
      const resolve = this.wrapResolver(rawResolve);
      const el = typeof document !== 'undefined' ? document.getElementById(elementId) : null;

      this.domListeners.forEach((fn) =>
        fn({ elementId, agentId, type, progress: 0 })
      );

      if (!el) {
        resolve();
        return;
      }

      el.setAttribute('data-construct', 'constructing');
      el.setAttribute('data-constructing', 'true');
      el.setAttribute('data-agent', agentId);

      const agent = this.agents.get(agentId);
      const agentColor = agent?.color || '#38bdf8';
      const rect = el.getBoundingClientRect();
      const computed = window.getComputedStyle(el);
      const safeSpeed = Math.max(0.25, speedMultiplier);
      const duration = Math.max(
        0.12,
        baseDuration / CURSOR_SPEED_CONFIG.constructionMultiplier / safeSpeed
      );

      // 0. ACTION: SECTION WIREFRAME SCAFFOLDING (Architect Alex: Wireframe stage before specialist handoff & glass seal)
      if (type === 'wireframe-draft') {
        el.setAttribute('data-reveal-phase', 'wireframe');
        if (agent) {
          agent.toolType = 'crosshair';
          agent.activeTask = 'Drafting Section Wireframe [+]';
          this.notifyAgents();
        }

        const marqueeId = `marquee-wireframe-${elementId}`;
        const startX = rect.left;
        const startY = rect.top;
        const draftDuration = Math.max(0.09 / safeSpeed, Math.min(0.16 / safeSpeed, duration * 0.48));
        const proxy = { p: 0 };

        const tween = gsap.to(proxy, {
          p: 1,
          duration: draftDuration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = proxy.p;
            const vw = window.innerWidth || 1440;
            const vh = window.innerHeight || 900;
            const liveRect = el.getBoundingClientRect();
            const curW = Math.max(24, liveRect.width * Math.min(1, p / 0.72));
            const curH = Math.max(24, liveRect.height * Math.min(1, p / 0.72));
            const curX = liveRect.left + curW;
            const curY = liveRect.top + curH;

            this.activeMarquees.set(marqueeId, {
              id: marqueeId,
              startX: liveRect.left || startX,
              startY: liveRect.top || startY,
              currentX: curX,
              currentY: curY,
              color: agentColor,
              label: `${Math.round(curW)} × ${Math.round(curH)} px`,
              alpha: Math.max(0.25, 0.92 * (1 - Math.max(0, (p - 0.75) / 0.25))),
              width: Math.round(curW),
              height: Math.round(curH),
            });
            this.notifyMarquees();

            if (agent) {
              agent.x = Math.max(24, Math.min(vw - 28, curX));
              agent.y = Math.max(24, Math.min(vh - 28, Math.min(vh - 36, curY)));
              if (agent.status !== 'drawing') {
                agent.status = 'drawing';
                this.notifyAgents();
              }
            }

            el.style.opacity = String(0.32 + p * 0.45);
            el.style.setProperty('--construct-gray', `${Math.round(92 - p * 25)}%`);
            el.style.setProperty('--construct-sat', '0.28');
            el.style.setProperty('--construct-progress', String(p * 0.45));

            if (p < 0.45) {
              swarmAudio.playBoxDragTick();
            }

            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: p * 0.45 })
            );
          },
          onComplete: () => {
            this.activeMarquees.delete(marqueeId);
            this.notifyMarquees();
            // Transition ready for internal specialists while retaining wireframe-to-glass scaffold
            el.setAttribute('data-reveal-phase', 'glass-forming');
            el.style.setProperty('--construct-progress', '0.5');
            el.style.opacity = '0.9';
            if (agent) {
              agent.toolType = 'cursor';
            }
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 0B. ACTION: SECTION WIREFRAME-TO-GLASS SEAL (Editor/Finisher: Translucent Glass Extrude + Cyan Perimeter Lock)
      if (type === 'glass-seal') {
        el.setAttribute('data-reveal-phase', 'glass-forming');
        if (agent) {
          agent.toolType = 'pen';
          agent.activeTask = 'Sealing Glass Surface [✓]';
          this.notifyAgents();
        }

        const penId = `pen-glass-${elementId}`;
        const sealDuration = Math.max(0.09 / safeSpeed, Math.min(0.16 / safeSpeed, duration * 0.48));
        const proxy = { p: 0 };

        const tween = gsap.to(proxy, {
          p: 1,
          duration: sealDuration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = proxy.p;
            const vw = window.innerWidth || 1440;
            const vh = window.innerHeight || 900;
            const liveRect = el.getBoundingClientRect();
            const clampedTop = Math.max(16, Math.min(vh - 24, liveRect.top));
            const clampedBottom = Math.max(clampedTop + 16, Math.min(vh - 16, liveRect.bottom));
            const corners = [
              { x: liveRect.left, y: clampedTop },
              { x: liveRect.right, y: clampedTop },
              { x: liveRect.right, y: clampedBottom },
              { x: liveRect.left, y: clampedBottom },
              { x: liveRect.left, y: clampedTop },
            ];
            const seg = p * 4;
            const idx = Math.floor(seg);
            const subT = seg - idx;
            const p1 = corners[Math.min(idx, 3)];
            const p2 = corners[Math.min(idx + 1, 4)];
            const curX = p1.x + (p2.x - p1.x) * subT;
            const curY = p1.y + (p2.y - p1.y) * subT;

            if (agent) {
              agent.x = Math.max(24, Math.min(vw - 28, curX));
              agent.y = Math.max(24, Math.min(vh - 28, curY));
              if (agent.status !== 'drawing') {
                agent.status = 'drawing';
              }
            }

            const activeAnchors = corners.slice(0, Math.min(idx + 1, 4));
            activeAnchors.push({ x: curX, y: curY });
            this.activePenPaths.set(penId, {
              id: penId,
              points: activeAnchors,
              color: agentColor || '#06b6d4',
              progress: p,
            });
            this.notifyPenAnchors();

            const grayPct = Math.round(55 * Math.max(0, 1 - p * 1.25));
            const sat = 0.45 + p * 0.55;
            el.style.setProperty('--construct-gray', `${grayPct}%`);
            el.style.setProperty('--construct-sat', sat.toFixed(2));
            el.style.setProperty('--construct-bright', (0.92 + Math.sin(p * Math.PI) * 0.14).toFixed(2));
            el.style.opacity = String(0.84 + p * 0.16);
            el.style.boxShadow = `inset 0 0 ${Math.round(32 * Math.sin(p * Math.PI))}px rgba(6, 182, 212, 0.16), 0 0 ${Math.round(
              28 * Math.sin(p * Math.PI)
            )}px rgba(6, 182, 212, 0.32)`;
            el.style.setProperty('--construct-progress', String(0.5 + p * 0.5));

            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: 0.5 + p * 0.5 })
            );
          },
          onComplete: () => {
            this.activePenPaths.delete(penId);
            this.notifyPenAnchors();
            if (agent) agent.toolType = 'cursor';
            this.completeConstruction(elementId);
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 1. ACTION: TYPEWRITER (Character-by-character reveal with blinking caret; headings faster, descriptions slower)
      if (type === 'typewriter') {
        if (agent) {
          agent.toolType = 'text';
          agent.activeTask = 'Typing Copy [I]';
          this.notifyAgents();
        }

        const chars = this.ensureTypewriterChars(el);
        const totalChars = chars.length;

        // Classify heading vs body/description copy for readable pacing
        const tag = el.tagName.toLowerCase();
        const isHeading =
          ['h1', 'h2', 'h3', 'h4'].includes(tag) ||
          elementId.includes('heading') ||
          elementId.includes('title') ||
          elementId === 'navbar-logo-text' ||
          elementId === 'manifesto-quote-text';

        const msPerChar = isHeading ? 12 : 16;
        const capSeconds = isHeading ? 0.24 : 0.3;
        const naturalTypingSec =
          totalChars > 0
            ? Math.min(capSeconds, Math.max(0.12, (totalChars * msPerChar) / 1000))
            : Math.min(0.26, baseDuration);
        const effectiveBaseSec =
          baseDuration < 0.85 ? Math.min(naturalTypingSec, baseDuration * 0.72) : naturalTypingSec;
        const typingDuration = Math.max(0.08, effectiveBaseSec / safeSpeed);

        const caret = document.createElement('span');
        caret.className = 'cursor-typing-caret-dyn';
        caret.setAttribute('aria-hidden', 'true');

        el.style.opacity = '1';
        el.style.setProperty('--construct-gray', '0%');
        el.style.setProperty('--construct-sat', '1');
        el.style.setProperty('--construct-bright', '1');

        chars.forEach((c) => {
          c.style.opacity = '0';
          c.style.transform = 'translateY(4px)';
        });

        let lastVisibleIndex = -1;
        let lastAudioMs = 0;
        const proxy = { p: 0 };

        const tween = gsap.to(proxy, {
          p: 1,
          duration: typingDuration,
          ease: 'none',
          onUpdate: () => {
            el.style.setProperty('--construct-progress', String(proxy.p));

            if (totalChars > 0) {
              const revealedCount = Math.min(totalChars, Math.ceil(proxy.p * totalChars));
              const activeIdx = Math.max(0, revealedCount - 1);

              if (activeIdx !== lastVisibleIndex) {
                for (let idx = 0; idx < totalChars; idx++) {
                  const chEl = chars[idx];
                  if (idx < revealedCount) {
                    if (chEl.style.opacity !== '1') {
                      chEl.style.opacity = '1';
                      chEl.style.transform = 'translateY(0)';
                    }
                  } else if (chEl.style.opacity !== '0') {
                    chEl.style.opacity = '0';
                    chEl.style.transform = 'translateY(4px)';
                  }
                }

                const activeChar = chars[activeIdx];
                if (activeChar && activeChar.parentNode) {
                  activeChar.after(caret);
                  const charRect = activeChar.getBoundingClientRect();
                  if (charRect.width > 0 && charRect.height > 0 && agent) {
                    const vw = window.innerWidth || 1440;
                    const vh = window.innerHeight || 900;
                    agent.x = Math.max(24, Math.min(vw - 28, charRect.right + 4));
                    agent.y = Math.max(24, Math.min(vh - 28, charRect.top + charRect.height * 0.65));
                    agent.status = 'building';
                    agent.activeTask = `Typing: "${(activeChar.textContent || '').trim() || ' '}"`;
                  }
                }

                const nowMs = performance.now();
                if (nowMs - lastAudioMs > 48) {
                  lastAudioMs = nowMs;
                  swarmAudio.playTypewriterTick();
                }

                lastVisibleIndex = activeIdx;
              }
            } else {
              el.style.opacity = String(0.2 + proxy.p * 0.8);
            }

            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: proxy.p })
            );
          },
          onComplete: () => {
            caret.remove();
            if (agent) agent.toolType = 'cursor';
            this.completeConstruction(elementId);
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 2. ACTION: 7-STEP BOX & CARD CONSTRUCTION (Wireframe -> Outline -> Background -> Rounded Corners -> Content -> Shadows/Glass -> Glow)
      if (
        type === 'box-drag' ||
        type === 'outline-draw' ||
        type === 'assembly' ||
        type === 'component' ||
        type === 'option-drag' ||
        type === 'stroke'
      ) {
        if (agent) {
          agent.toolType = type === 'option-drag' ? 'option-drag' : 'crosshair';
          agent.activeTask =
            type === 'assembly'
              ? 'Assembling Card Layers [+]'
              : type === 'option-drag'
              ? 'Cloning & Styling Card [⌥]'
              : 'Drafting Wireframe Box [+]';
          this.notifyAgents();
        }

        const marqueeId = `marquee-${elementId}`;
        const targetRadius = parseFloat(computed.borderTopLeftRadius) || 16;
        const targetBg = computed.backgroundColor;
        const cardDuration = Math.max(0.11 / safeSpeed, Math.min(0.2 / safeSpeed, duration * 0.55));

        const childContents = Array.from(el.children) as HTMLElement[];
        childContents.forEach((ch) => {
          if (!ch.hasAttribute('data-construct')) {
            ch.style.transition = 'opacity 0.18s ease, transform 0.2s ease';
            ch.style.opacity = '0.08';
          }
        });

        const proxy = { p: 0 };
        const tween = gsap.to(proxy, {
          p: 1,
          duration: cardDuration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = proxy.p;
            const vw = window.innerWidth || 1440;
            const vh = window.innerHeight || 900;
            const liveRect = el.getBoundingClientRect();

            // Step 1 (0 -> 0.25): Wireframe bounding marquee drags out to exact live dimensions
            const dragP = Math.min(1, p / 0.28);
            const curW = Math.max(12, liveRect.width * dragP);
            const curH = Math.max(12, liveRect.height * dragP);
            const curX = liveRect.left + curW;
            const curY = liveRect.top + curH;

            if (p < 0.45) {
              this.activeMarquees.set(marqueeId, {
                id: marqueeId,
                startX: liveRect.left,
                startY: liveRect.top,
                currentX: curX,
                currentY: curY,
                color: agentColor,
                label: `${Math.round(curW)} × ${Math.round(curH)} px`,
                alpha: Math.max(0.15, 0.92 * (1 - Math.max(0, (p - 0.28) / 0.17))),
                width: Math.round(curW),
                height: Math.round(curH),
                aspectRatio: `${(curW / (curH || 1)).toFixed(2)}:1`,
              });
              this.notifyMarquees();
            } else if (this.activeMarquees.has(marqueeId)) {
              this.activeMarquees.delete(marqueeId);
              this.notifyMarquees();
            }

            if (agent) {
              // Trace corner during wireframe draw, then sweep across card corners as borders/radius form
              const cornerAngle = p * Math.PI * 0.5;
              const cursorX =
                p < 0.3
                  ? curX
                  : liveRect.left + liveRect.width * (0.25 + 0.7 * Math.sin(cornerAngle));
              const cursorY =
                p < 0.3
                  ? curY
                  : liveRect.top + liveRect.height * (0.18 + 0.65 * (1 - Math.cos(cornerAngle)));
              agent.x = Math.max(24, Math.min(vw - 28, cursorX));
              agent.y = Math.max(24, Math.min(vh - 28, cursorY));
              if (agent.status !== 'drawing') {
                agent.status = 'drawing';
                this.notifyAgents();
              }
            }

            // Step 2 (0.20 -> 0.45): Border outline illuminates
            const borderP = Math.max(0, Math.min(1, (p - 0.18) / 0.28));
            el.style.borderColor =
              borderP < 1
                ? `${agentColor}${Math.round((0.35 + borderP * 0.65) * 255)
                    .toString(16)
                    .padStart(2, '0')}`
                : '';

            // Step 3 (0.35 -> 0.60): Reveal container background
            const bgP = Math.max(0, Math.min(1, (p - 0.32) / 0.28));
            if (targetBg && targetBg !== 'rgba(0, 0, 0, 0)') {
              el.style.opacity = String(0.28 + bgP * 0.72);
            } else {
              el.style.opacity = String(0.35 + p * 0.65);
            }

            // Step 4 (0.45 -> 0.70): Construct rounded corners (0px -> computed borderRadius)
            const radiusP = Math.max(0, Math.min(1, (p - 0.42) / 0.28));
            el.style.borderRadius = `${(targetRadius * radiusP).toFixed(1)}px`;

            // Step 5 (0.55 -> 0.82): Reveal card content & images progressively from monochrome
            const contentP = Math.max(0, Math.min(1, (p - 0.52) / 0.3));
            childContents.forEach((ch) => {
              if (!ch.hasAttribute('data-construct')) {
                ch.style.opacity = String(0.08 + contentP * 0.92);
              }
            });
            const grayPct = Math.round(100 * (1 - contentP));
            el.style.setProperty('--construct-gray', `${grayPct}%`);
            el.style.setProperty('--construct-sat', String(0.2 + contentP * 0.8));

            // Step 6 & 7 (0.72 -> 1.0): Apply glass blur, depth shadow & subtle agent glow
            const finishP = Math.max(0, Math.min(1, (p - 0.7) / 0.3));
            if (finishP > 0) {
              el.style.backdropFilter = `blur(${(finishP * 16).toFixed(1)}px)`;
              const glowAlpha = Math.sin(finishP * Math.PI) * 0.36;
              el.style.boxShadow = `0 ${Math.round(finishP * 18)}px ${Math.round(
                finishP * 38
              )}px rgba(0, 0, 0, 0.55), 0 0 ${Math.round(
                24 * finishP
              )}px ${agentColor}${Math.round(glowAlpha * 255)
                .toString(16)
                .padStart(2, '0')}`;
            }

            if (p < 0.35) {
              swarmAudio.playBoxDragTick();
            }

            el.style.setProperty('--construct-progress', String(p));
            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: p })
            );
          },
          onComplete: () => {
            this.activeMarquees.delete(marqueeId);
            this.notifyMarquees();
            childContents.forEach((ch) => {
              if (!ch.hasAttribute('data-construct')) {
                ch.style.removeProperty('opacity');
                ch.style.removeProperty('transition');
              }
            });
            if (agent) agent.toolType = 'cursor';
            this.completeConstruction(elementId);
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 3. ACTION: BUTTON CONSTRUCTION (Outline -> Background & Radius -> Label Reveal -> Pink Interaction Glow)
      if (type === 'button-solder') {
        if (agent) {
          agent.toolType = 'crosshair';
          agent.activeTask = 'Constructing Control [⚡]';
          this.notifyAgents();
        }

        const targetRadius = parseFloat(computed.borderTopLeftRadius) || 12;
        const btnDuration = Math.max(0.1 / safeSpeed, Math.min(0.18 / safeSpeed, duration * 0.55));
        const marqueeId = `marquee-${elementId}`;

        const proxy = { p: 0 };
        const tween = gsap.to(proxy, {
          p: 1,
          duration: btnDuration,
          ease: 'power2.out',
          onUpdate: () => {
            const p = proxy.p;
            const vw = window.innerWidth || 1440;
            const vh = window.innerHeight || 900;
            const liveRect = el.getBoundingClientRect();

            if (p < 0.35) {
              const dragP = p / 0.35;
              this.activeMarquees.set(marqueeId, {
                id: marqueeId,
                startX: liveRect.left,
                startY: liveRect.top,
                currentX: liveRect.left + liveRect.width * dragP,
                currentY: liveRect.top + liveRect.height,
                color: '#ec4899',
                label: `${Math.round(liveRect.width * dragP)} × ${Math.round(liveRect.height)} px`,
                alpha: 0.85,
              });
              this.notifyMarquees();
            } else if (this.activeMarquees.has(marqueeId)) {
              this.activeMarquees.delete(marqueeId);
              this.notifyMarquees();
            }

            if (agent) {
              agent.x = Math.max(24, Math.min(vw - 28, liveRect.left + liveRect.width * Math.min(1, p * 1.05)));
              agent.y = Math.max(24, Math.min(vh - 28, liveRect.top + liveRect.height * 0.5));
              if (agent.status !== 'welding') {
                agent.status = 'welding';
                this.notifyAgents();
              }
            }

            const radiusP = Math.max(0, Math.min(1, (p - 0.25) / 0.45));
            const labelP = Math.max(0, Math.min(1, (p - 0.45) / 0.4));
            const glowP = Math.max(0, Math.min(1, (p - 0.72) / 0.28));

            el.style.borderRadius = `${(targetRadius * radiusP).toFixed(1)}px`;
            el.style.opacity = String(0.32 + labelP * 0.68);
            el.style.transform = `scale(${(0.92 + Math.min(1, p * 1.15) * 0.08).toFixed(3)})`;
            el.style.setProperty('--construct-gray', `${Math.round((1 - labelP) * 90)}%`);
            el.style.boxShadow =
              glowP > 0
                ? `0 0 ${Math.round(18 * Math.sin(glowP * Math.PI))}px rgba(236, 72, 153, 0.55)`
                : '0 0 10px rgba(236, 72, 153, 0.22)';
            el.style.setProperty('--construct-progress', String(p));

            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: p })
            );
          },
          onComplete: () => {
            this.activeMarquees.delete(marqueeId);
            this.notifyMarquees();
            el.style.pointerEvents = 'auto';
            if (agent) agent.toolType = 'cursor';
            this.completeConstruction(elementId);
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 4. ACTION: COLOR TRANSFORMATION, GLASS POLISH & MEDIA REVEAL (Editor Morgan: Grey Wireframe -> Brand Colors -> Shadows & Polish)
      if (
        type === 'color-polish' ||
        type === 'glass-extrude' ||
        type === 'image-reveal' ||
        type === 'pen-draw'
      ) {
        if (agent) {
          agent.toolType = 'pen';
          agent.activeTask =
            type === 'image-reveal'
              ? 'Masking & Color Grading [✒]'
              : 'Applying Brand Colors & Polish [✒]';
          this.notifyAgents();
        }

        const penId = `pen-${elementId}`;
        const polishDuration = Math.max(0.1 / safeSpeed, Math.min(0.18 / safeSpeed, duration * 0.55));

        const proxy = { p: 0 };
        const tween = gsap.to(proxy, {
          p: 1,
          duration: polishDuration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = proxy.p;
            const vw = window.innerWidth || 1440;
            const vh = window.innerHeight || 900;
            const liveRect = el.getBoundingClientRect();
            const liveCorners = [
              { x: liveRect.left, y: liveRect.top },
              { x: liveRect.right, y: liveRect.top },
              { x: liveRect.right, y: liveRect.bottom },
              { x: liveRect.left, y: liveRect.bottom },
              { x: liveRect.left, y: liveRect.top },
            ];

            if (type === 'pen-draw') {
              const seg = p * 4;
              const idx = Math.floor(seg);
              const subT = seg - idx;
              const p1 = liveCorners[Math.min(idx, 3)];
              const p2 = liveCorners[Math.min(idx + 1, 4)];
              const curX = p1.x + (p2.x - p1.x) * subT;
              const curY = p1.y + (p2.y - p1.y) * subT;
              if (agent) {
                agent.x = Math.max(24, Math.min(vw - 28, curX));
                agent.y = Math.max(24, Math.min(vh - 28, curY));
                agent.status = 'drawing';
              }
              const activeAnchors = liveCorners.slice(0, Math.min(idx + 1, 4));
              activeAnchors.push({ x: curX, y: curY });
              this.activePenPaths.set(penId, {
                id: penId,
                points: activeAnchors,
                color: agentColor,
                progress: p,
              });
              this.notifyPenAnchors();
              if (Math.abs(subT - 0.05) < 0.05) {
                swarmAudio.playPenAnchor();
              }
            } else if (agent) {
              agent.x = Math.max(24, Math.min(vw - 28, liveRect.left + liveRect.width * (0.15 + 0.7 * p)));
              agent.y = Math.max(24, Math.min(vh - 28, liveRect.top + liveRect.height * (0.5 + 0.18 * Math.sin(p * Math.PI * 2))));
              agent.status = 'polishing';
            }

            // Progressive color transformation: monochrome wireframe -> base color -> vivid brand color -> shadow polish
            const grayPct = Math.round(100 * Math.max(0, 1 - p * 1.15));
            const sat = 0.15 + Math.min(1, p * 1.1) * 0.95;
            const bright = 0.78 + Math.sin(p * Math.PI) * 0.16 + p * 0.22;

            el.style.setProperty('--construct-gray', `${grayPct}%`);
            el.style.setProperty('--construct-sat', sat.toFixed(2));
            el.style.setProperty('--construct-bright', Math.min(1.12, bright).toFixed(2));
            el.style.opacity = String(0.45 + p * 0.55);

            if (type === 'image-reveal') {
              el.style.clipPath = `inset(0% 0% ${(1 - p) * 100}% 0%)`;
            } else if (type === 'glass-extrude') {
              el.style.backdropFilter = `blur(${(p * 20).toFixed(1)}px)`;
            }

            const glowIntensity = Math.sin(p * Math.PI);
            el.style.boxShadow = `0 0 ${Math.round(22 * glowIntensity)}px rgba(245, 158, 11, ${(
              0.38 * glowIntensity
            ).toFixed(2)})`;
            el.style.setProperty('--construct-progress', String(p));

            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: p })
            );
          },
          onComplete: () => {
            this.activePenPaths.delete(penId);
            this.notifyPenAnchors();
            if (agent) agent.toolType = 'cursor';
            this.completeConstruction(elementId);
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 5. ACTION: FINAL VERIFICATION & BORDER SEAL (Finisher Prince: Cyan perimeter seal)
      if (type === 'border-seal') {
        if (agent) {
          agent.toolType = 'pen';
          agent.activeTask = 'Verifying & Sealing [✓]';
          this.notifyAgents();
        }

        const penId = `pen-${elementId}`;
        const sealDuration = Math.max(0.1 / safeSpeed, Math.min(0.18 / safeSpeed, duration * 0.55));

        const proxy = { p: 0 };
        const tween = gsap.to(proxy, {
          p: 1,
          duration: sealDuration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = proxy.p;
            const liveRect = el.getBoundingClientRect();
            const liveCorners = [
              { x: liveRect.left, y: liveRect.top },
              { x: liveRect.right, y: liveRect.top },
              { x: liveRect.right, y: liveRect.bottom },
              { x: liveRect.left, y: liveRect.bottom },
              { x: liveRect.left, y: liveRect.top },
            ];
            const seg = p * 4;
            const idx = Math.floor(seg);
            const subT = seg - idx;
            const p1 = liveCorners[Math.min(idx, 3)];
            const p2 = liveCorners[Math.min(idx + 1, 4)];
            const curX = p1.x + (p2.x - p1.x) * subT;
            const curY = p1.y + (p2.y - p1.y) * subT;
            const vw = window.innerWidth || 1440;
            const vh = window.innerHeight || 900;

            if (agent) {
              agent.x = Math.max(24, Math.min(vw - 28, curX));
              agent.y = Math.max(24, Math.min(vh - 28, curY));
              agent.status = 'drawing';
            }

            const activeAnchors = liveCorners.slice(0, Math.min(idx + 1, 4));
            activeAnchors.push({ x: curX, y: curY });
            this.activePenPaths.set(penId, {
              id: penId,
              points: activeAnchors,
              color: '#06b6d4',
              progress: p,
            });
            this.notifyPenAnchors();

            el.style.opacity = String(0.55 + p * 0.45);
            el.style.boxShadow = `0 0 ${Math.round(24 * Math.sin(p * Math.PI))}px rgba(6, 182, 212, 0.45)`;
            el.style.setProperty('--construct-progress', String(p));

            this.domListeners.forEach((fn) =>
              fn({ elementId, agentId, type, progress: p })
            );
          },
          onComplete: () => {
            this.activePenPaths.delete(penId);
            this.notifyPenAnchors();
            if (agent) agent.toolType = 'cursor';
            this.completeConstruction(elementId);
            resolve();
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // 6. ACTION: RULER SNAP (Guideline pulled from top/left with snapping badge)
      if (type === 'ruler-snap') {
        if (agent) {
          agent.toolType = 'ruler';
          agent.activeTask = 'Pulling Ruler Guide [Y]';
          this.notifyAgents();
        }

        const rulerId = `ruler-${elementId}`;
        const targetY = rect.top;
        const proxy = { y: 0 };

        const tween = gsap.to(proxy, {
          y: targetY,
          duration,
          ease: 'power3.out',
          onUpdate: () => {
            const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
            const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
            const liveRect = el.getBoundingClientRect();
            const liveY = liveRect.top;
            const curY = proxy.y + (liveY - targetY);
            if (agent) {
              agent.x = Math.max(40, Math.min(vw - 28, liveRect.left + liveRect.width * 0.2));
              agent.y = Math.max(24, Math.min(vh - 28, curY));
            }

            this.activeRulers.set(rulerId, {
              id: rulerId,
              orientation: 'horizontal',
              coordinate: Math.round(curY),
              label: `Y: ${Math.round(curY)}px`,
              color: '#38bdf8',
              alpha: 0.9,
              snapped: Math.abs(curY - liveY) < 5,
            });
            this.notifyRulers();
          },
          onComplete: () => {
            swarmAudio.playRulerSnap();
            window.setTimeout(() => {
              this.activeRulers.delete(rulerId);
              this.notifyRulers();
              if (agent) agent.toolType = 'cursor';
              this.completeConstruction(elementId);
              resolve();
            }, 120);
          },
        });
        this.activeTweens.push(tween);
        return;
      }

      // Fallback smooth reveal
      const proxy = { p: 0 };
      const tween = gsap.to(proxy, {
        p: 1,
        duration,
        ease: 'power2.out',
        onUpdate: () => {
          el.style.setProperty('--construct-progress', String(proxy.p));
          el.style.opacity = String(0.3 + proxy.p * 0.7);
          this.domListeners.forEach((fn) =>
            fn({ elementId, agentId, type, progress: proxy.p })
          );
        },
        onComplete: () => {
          this.completeConstruction(elementId);
          resolve();
        },
      });
      this.activeTweens.push(tween);
    });
  }

  /**
   * Real-time Visitor Mouse Tracking & Global Idle Timer Detection:
   * Invoked once per rAF tick from CursorConstructionEngine to update pointer state
   * and reset the global idle timer without event-based React state batching.
   */
  public setVisitorMouse(x: number, y: number, nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()) {
    const hadPointer = this.visitorMouse.x > 0 && this.visitorMouse.y > 0;
    const distMoved = hadPointer ? Math.hypot(x - this.visitorMouse.x, y - this.visitorMouse.y) : Infinity;

    this.visitorMouse = { x, y };
    if (x > 0 && y > 0 && (!hadPointer || distMoved >= IDLE_FOLLOW_CONFIG.movementEpsilonPx)) {
      this.lastMouseMoveAt = nowMs;
      this.isMouseIdle = false;
      this.isMouseStagnant = false;
      this.resetGlobalMouseIdleTimer();
    }
  }

  private resetGlobalMouseIdleTimer() {
    if (typeof window === 'undefined') return;
    if (this.mouseIdleTimerId !== null) {
      window.clearTimeout(this.mouseIdleTimerId);
      this.mouseIdleTimerId = null;
    }
    this.mouseIdleTimerId = window.setTimeout(() => {
      this.mouseIdleTimerId = null;
      if (this.visitorMouse.x > 0 && this.visitorMouse.y > 0) {
        this.isMouseIdle = true;
        this.isMouseStagnant = true;
        this.idleTriggeredAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      }
    }, IDLE_FOLLOW_CONFIG.stagnantThresholdMs);
  }

  public getVisitorMouse(): { x: number; y: number } {
    return this.visitorMouse;
  }

  /**
   * Computes staggered spring-based easing & smooth lerp step toward target coordinates
   * when the global mouse idle timer triggers 'idle-follow' mode.
   */
  public stepIdleFollowPosition(
    agentId: CursorAgentId,
    agentIdx: number,
    currentX: number,
    currentY: number,
    targetX: number,
    targetY: number,
    dt: number,
    nowMs: number,
    reducedMotion = false
  ): { x: number; y: number; isIdleFollow: boolean; easeFactor: number } {
    const hasPointer = this.visitorMouse.x > 0 && this.visitorMouse.y > 0 && this.lastMouseMoveAt > 0;
    if (!hasPointer) {
      return { x: currentX, y: currentY, isIdleFollow: false, easeFactor: 0 };
    }

    let vel = this.idleSpringVelocities.get(agentId);
    if (!vel) {
      vel = { vx: 0, vy: 0 };
      this.idleSpringVelocities.set(agentId, vel);
    }

    if (reducedMotion) {
      vel.vx = 0;
      vel.vy = 0;
      return {
        x: targetX,
        y: targetY,
        isIdleFollow: this.isMouseIdle,
        easeFactor: this.isMouseIdle ? 1 : 0,
      };
    }

    if (this.isMouseIdle) {
      const staggerDelay = agentIdx * IDLE_FOLLOW_CONFIG.staggerDelayMs;
      const idleBaseMs = this.idleTriggeredAt > 0 ? this.idleTriggeredAt : this.lastMouseMoveAt + IDLE_FOLLOW_CONFIG.stagnantThresholdMs;
      const elapsedAfterStagger = Math.max(0, nowMs - idleBaseMs - staggerDelay);
      const rawProgress = Math.min(1, elapsedAfterStagger / IDLE_FOLLOW_CONFIG.gravitationDurationMs);
      // Staggered cubic ease-out envelope for formation convergence
      const easeFactor = 1 - Math.pow(1 - rawProgress, 3);

      // Staggered damped harmonic spring + smooth exponential lerp toward main user cursor
      const springStiffness = Math.max(40, 88 - agentIdx * 8.2);
      const springDamping = Math.max(9.8, 15.2 - agentIdx * 0.78);
      const ax = (targetX - currentX) * springStiffness - vel.vx * springDamping;
      const ay = (targetY - currentY) * springStiffness - vel.vy * springDamping;

      vel.vx += ax * dt;
      vel.vy += ay * dt;

      const springNextX = currentX + vel.vx * dt;
      const springNextY = currentY + vel.vy * dt;
      const lerpAlpha = 1 - Math.exp(-(6.4 + (5 - Math.min(5, agentIdx)) * 0.55) * dt);

      const nextX = currentX + (springNextX - currentX) * Math.min(1, lerpAlpha + 0.35);
      const nextY = currentY + (springNextY - currentY) * Math.min(1, lerpAlpha + 0.35);

      return {
        x: nextX,
        y: nextY,
        isIdleFollow: true,
        easeFactor,
      };
    }

    // Active mouse tracking: damp spring velocity cleanly and lerp responsively
    vel.vx *= 0.78;
    vel.vy *= 0.78;
    const activeFollowRate = 1 - Math.exp(-Math.max(5.5, 9.6 - agentIdx * 0.5) * dt);
    return {
      x: currentX + (targetX - currentX) * activeFollowRate,
      y: currentY + (targetY - currentY) * activeFollowRate,
      isIdleFollow: false,
      easeFactor: 0,
    };
  }

  /**
   * Computes staggered ease metrics (legacy/diagnostic accessor backed by global idle timer)
   */
  public getIdleFollowMetrics(
    agentIdx: number,
    nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
  ): {
    isStagnant: boolean;
    stagnantMs: number;
    easeFactor: number;
    followDamping: number;
  } {
    const hasPointer = this.visitorMouse.x > 0 && this.visitorMouse.y > 0 && this.lastMouseMoveAt > 0;
    if (!hasPointer) {
      return {
        isStagnant: false,
        stagnantMs: 0,
        easeFactor: 0,
        followDamping: 8.5,
      };
    }

    const stagnantMs = Math.max(0, nowMs - this.lastMouseMoveAt);
    const isStagnant = this.isMouseIdle || stagnantMs >= IDLE_FOLLOW_CONFIG.stagnantThresholdMs;

    if (!isStagnant) {
      return {
        isStagnant: false,
        stagnantMs,
        easeFactor: 0,
        followDamping: Math.max(5.5, 9.6 - agentIdx * 0.55),
      };
    }

    const staggerOffset = agentIdx * IDLE_FOLLOW_CONFIG.staggerDelayMs;
    const rawProgress = Math.max(
      0,
      Math.min(
        1,
        (stagnantMs - IDLE_FOLLOW_CONFIG.stagnantThresholdMs - staggerOffset) /
          IDLE_FOLLOW_CONFIG.gravitationDurationMs
      )
    );
    const easeFactor = 1 - Math.pow(1 - rawProgress, 3);
    const followDamping = Math.max(3.2, 7.6 - agentIdx * 0.72);

    return {
      isStagnant: true,
      stagnantMs,
      easeFactor,
      followDamping,
    };
  }

  /**
   * Immediately halts any in-flight scroll-triggered construction when the user stops scrolling down.
   * Reverts partially started (< 60%) elements cleanly back to 'pending' so construction visibly freezes.
   */
  public haltIncompleteScrollTasks() {
    this.killActiveTweens();
    this.activeMarquees.clear();
    this.activeRulers.clear();
    this.activePenPaths.clear();
    this.activeOptionClones.clear();

    if (typeof document !== 'undefined') {
      const canvasContainer = document.getElementById('swarm-canvas-container');
      document.querySelectorAll('[data-construct="constructing"]').forEach((el) => {
        if (el.closest('#main-navbar-header')) {
          this.completeConstruction(el.id);
          return;
        }
        const landmarkSlug = el.getAttribute('data-landmark');
        const prog = parseFloat((el as HTMLElement).style.getPropertyValue('--construct-progress') || '0');
        if (prog >= 0.6) {
          this.completeConstruction(el.id);
          if (landmarkSlug && canvasContainer) {
            canvasContainer.setAttribute(`data-landmark-${landmarkSlug}`, 'built');
          }
        } else {
          this.rollbackConstruction(el.id);
          if (landmarkSlug && canvasContainer) {
            canvasContainer.setAttribute(`data-landmark-${landmarkSlug}`, 'pending');
          }
        }
      });
    }

    this.agents.forEach((ag) => {
      ag.status = 'idle';
      ag.toolType = 'cursor';
      ag.activeTask = 'Scroll paused · Waiting';
      ag.currentTask = 'Idle · Waiting for scroll';
    });
    this.notifyAgents();
  }

  /**
   * Cleanly cancels an in-flight initial above-fold loader when the user immediately scrolls down,
   * completing any sticky navbar / scrolled-above elements so cursors lock straight onto the visible viewport section.
   */
  public haltActiveLoader() {
    this.killActiveTweens();
    this.activeMarquees.clear();
    this.activeRulers.clear();
    this.activePenPaths.clear();
    this.activeOptionClones.clear();
    this.notifyMarquees();
    this.notifyRulers();
    this.notifyPenAnchors();
    this.notifyOptionClones();

    if (typeof document !== 'undefined') {
      this.unwrapDynamicChars(document);
      document.querySelectorAll('[data-construct="constructing"]').forEach((el) => {
        if (el.closest('#main-navbar-header') || el.getBoundingClientRect().bottom < 64) {
          this.completeConstruction(el.id);
        } else {
          this.rollbackConstruction(el.id);
        }
      });
    }
  }

  /**
   * Completes non-section micro-children inside a newly constructed card or button cluster
   * so headings, descriptions, and tab buttons inside a built card never remain dimmed.
   */
  public completeMicroChildren(containerEl: HTMLElement, builtIds?: Set<string>) {
    if (!containerEl) return;
    const microChildren = containerEl.querySelectorAll<HTMLElement>('[data-construct]');
    microChildren.forEach((child) => {
      const tag = child.tagName.toLowerCase();
      if (['section', 'footer', 'header', 'article'].includes(tag) || child.hasAttribute('data-landmark')) {
        return;
      }
      if (child.getAttribute('data-construct') !== 'built') {
        if (child.id) {
          this.completeConstruction(child.id);
          builtIds?.add(child.id);
        } else {
          child.setAttribute('data-construct', 'built');
          child.style.opacity = '1';
          child.style.transform = 'none';
        }
      }
    });
  }

  public enableMouseFlocking(enabled: boolean) {
    this.isFlockingToMouse = enabled;
    if (this.flockRafId) {
      cancelAnimationFrame(this.flockRafId);
      this.flockRafId = null;
    }
  }

  /**
   * Gather all cursors around the logo/header before rebuilding
   */
  public async gatherAroundLogo(logoElementId = 'navbar-logo-text', speedMultiplier = 1.0): Promise<void> {
    const coords = this.getElementCoordinates(logoElementId) || {
      centerX: window.innerWidth * 0.25,
      centerY: 40,
    };

    const radius = 64;
    const agentIds: CursorAgentId[] = [
      'architect',
      'typography',
      'builder',
      'editor',
      'interaction',
      'finisher',
    ];
    const safeSpeed = Math.max(0.25, speedMultiplier);

    const promises = agentIds.map((id, idx) => {
      const angle = (idx / agentIds.length) * Math.PI * 2;
      const targetX = coords.centerX + Math.cos(angle) * radius;
      const targetY = coords.centerY + Math.sin(angle) * radius;

      const agent = this.agents.get(id);
      if (agent) {
        agent.status = 'moving';
        agent.activeTask = 'Gathering around logo';
      }

      return this.moveCursorAlongPath({
        cursorId: id,
        targetX,
        targetY,
        duration: Math.max(0.18, 0.85 / safeSpeed),
        ease: 'power2.inOut',
      });
    });

    await Promise.all(promises);
  }

  /**
   * Wipe any page to blank canvas for Swarm Rebuild
   */
  public wipeToBlankCanvas() {
    this.killActiveTweens();
    this.activeMarquees.clear();
    this.activeRulers.clear();
    this.activePenPaths.clear();
    this.activeOptionClones.clear();
    this.constructedSections.clear();
    this.isFlockingToMouse = false;
    if (this.flockRafId) {
      cancelAnimationFrame(this.flockRafId);
      this.flockRafId = null;
    }

    swarmAudio.playWipeSweep();

    if (typeof document !== 'undefined') {
      document.body.classList.add('devsys-constructing');
      this.unwrapDynamicChars(document);

      const allConstructable = document.querySelectorAll('[data-construct]');
      allConstructable.forEach((el) => {
        const htmlEl = el as HTMLElement;
        this.clearInlineConstructionStyles(htmlEl);
        if (htmlEl.id === 'main-navbar-header' || htmlEl.closest('#main-navbar-header')) {
          htmlEl.setAttribute('data-construct', 'built');
          htmlEl.removeAttribute('data-reveal-phase');
          htmlEl.removeAttribute('data-constructing');
          htmlEl.style.setProperty('--construct-progress', '1');
          htmlEl.style.opacity = '1';
          return;
        }
        htmlEl.setAttribute('data-construct', 'pending');
        htmlEl.removeAttribute('data-reveal-phase');
        htmlEl.removeAttribute('data-constructing');
        htmlEl.style.setProperty('--construct-progress', '0');
        htmlEl.style.opacity = '0.04';
      });

      const chars = document.querySelectorAll('.construct-char');
      chars.forEach((c) => {
        if ((c as HTMLElement).closest('#main-navbar-header')) return;
        (c as HTMLElement).style.opacity = '0';
        (c as HTMLElement).style.transform = 'translateY(8px)';
      });
    }

    this.notifyMarquees();
    this.notifyRulers();
    this.notifyPenAnchors();
    this.notifyOptionClones();
  }

  public onHandoff(listener: HandoffListener) {
    this.handoffListeners.add(listener);
    return () => this.handoffListeners.delete(listener);
  }

  public onEnergyLines(listener: EnergyLineListener) {
    this.energyLineListeners.add(listener);
    return () => this.energyLineListeners.delete(listener);
  }

  public onAgentsUpdate(listener: AgentUpdateListener) {
    this.agentListeners.add(listener);
    return () => this.agentListeners.delete(listener);
  }

  public onDOMConstruction(listener: DOMConstructionListener) {
    this.domListeners.add(listener);
    return () => this.domListeners.delete(listener);
  }

  private notifyHandoff(handoff: CursorHandoff) {
    this.handoffListeners.forEach((fn) => fn(handoff));
  }

  public notifyAgents() {
    const list = Array.from(this.agents.values());
    this.agentListeners.forEach((fn) => fn(list));
  }

  /**
   * "Go Live": Instantly reveal 100% of the website and start mouse flocking
   */
  public forceCompleteAll() {
    this.killActiveTweens();
    this.activeMarquees.clear();
    this.activeRulers.clear();
    this.activePenPaths.clear();
    this.activeOptionClones.clear();
    this.notifyMarquees();
    this.notifyRulers();
    this.notifyPenAnchors();
    this.notifyOptionClones();

    if (typeof document !== 'undefined') {
      document.body.classList.remove('devsys-constructing');
      this.unwrapDynamicChars(document);

      const allConstructable = document.querySelectorAll('[data-construct]');
      allConstructable.forEach((el) => {
        this.clearInlineConstructionStyles(el as HTMLElement);
        el.setAttribute('data-construct', 'built');
        if (
          el.hasAttribute('data-landmark') ||
          el.hasAttribute('data-reveal-phase') ||
          ['SECTION', 'FOOTER', 'HEADER'].includes(el.tagName)
        ) {
          el.setAttribute('data-reveal-phase', 'glass-sealed');
        }
        el.removeAttribute('data-constructing');
        el.removeAttribute('data-agent');
        (el as HTMLElement).style.opacity = '1';
        (el as HTMLElement).style.transform = 'none';
      });

      const chars = document.querySelectorAll('.construct-char');
      chars.forEach((c) => {
        (c as HTMLElement).style.opacity = '1';
        (c as HTMLElement).style.transform = 'none';
      });
    }

    this.agents.forEach((ag) => {
      if (ag.status !== 'docking' && ag.status !== 'docked') {
        ag.status = 'complete';
      }
      ag.activeTask = 'Docking into Swarm Vault';
      ag.currentTask = 'Complete';
      ag.toolType = 'cursor';
    });
    this.notifyAgents();

    this.enableMouseFlocking(false);
    swarmAudio.playCompleteChord();
  }

  /**
   * Reset all elements back to unconstructed/blueprint state for Replay Build
   */
  public resetForReplay() {
    this.wipeToBlankCanvas();
    this.initAgents();
    this.notifyAgents();
  }

  public destroy() {
    this.killActiveTweens();
    if (this.mouseIdleTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.mouseIdleTimerId);
      this.mouseIdleTimerId = null;
    }
    if (this.flockRafId) {
      cancelAnimationFrame(this.flockRafId);
      this.flockRafId = null;
    }
    this.handoffListeners.clear();
    this.energyLineListeners.clear();
    this.agentListeners.clear();
    this.domListeners.clear();
    this.marqueeListeners.clear();
    this.rulerListeners.clear();
    this.penListeners.clear();
    this.cloneListeners.clear();
  }
}
