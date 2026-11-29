import { CursorAgentId, ConstructionStage, RevealType } from '../types/cursorBuilder';

/**
 * DOM Target Registry & Choreography Pipeline (Swarm Site Architecture)
 * 
 * 1. Discovers and registers every eligible visible website element:
 *    - Containers: div, section, article, header, footer, nav
 *    - Typography: h1, h2, h3, h4, p, span, strong, em
 *    - Controls: button, a, input, textarea
 *    - Media: img, svg
 *    - Cards and interactive components
 * 2. Filters out zero-dimension, display: none, and purely decorative nodes.
 * 3. Partitions targets into the 8 canonical construction stages.
 * 4. Batches coordinate reads to prevent layout thrashing.
 */

export type SwarmTargetCategory =
  | 'layout'
  | 'structure'
  | 'typography'
  | 'refinement'
  | 'interaction'
  | 'verification';

export interface RegisteredDOMTarget {
  id: string;
  element: HTMLElement;
  category: SwarmTargetCategory;
  assignedAgent: CursorAgentId;
  assignedStage: ConstructionStage;
  revealType: RevealType;
  actionText: string;
  duration: number;
  priority: number;
  rect: {
    top: number;
    left: number;
    bottom: number;
    right: number;
    width: number;
    height: number;
    centerX: number;
    centerY: number;
  };
  depth: number;
  zIndex: number;
  tag: string;
  landmark?: string;
  textSnippet?: string;
}

export interface DOMLandmarkSpec {
  slug: string;
  key: string;
  aliases: string[];
  sectionId: string;
  landmarkIds: string[];
  stage: ConstructionStage;
  leadAgent: CursorAgentId;
}

export const PORTFOLIO_DOM_LANDMARKS: DOMLandmarkSpec[] = [
  {
    slug: 'manifesto',
    key: 'Manifesto',
    aliases: ['manifesto', '02. manifesto', '02-manifesto', 'home-manifesto-about-section'],
    sectionId: 'manifesto',
    landmarkIds: [
      'manifesto',
      'manifesto-eyebrow',
      'manifesto-quote-text',
      'manifesto-copy-p1',
      'manifesto-copy-p2',
    ],
    stage: 'stage_typography',
    leadAgent: 'typography',
  },
  {
    slug: 'core-disciplines',
    key: 'Core Disciplines',
    aliases: ['core disciplines', 'core-disciplines', '03. core disciplines', 'core-disciplines-section'],
    sectionId: 'core-disciplines',
    landmarkIds: [
      'core-disciplines',
      'core-disciplines-eyebrow',
      'core-disciplines-heading',
      'core-disciplines-tabs',
      'discipline-card-engineering',
      'discipline-card-editorial',
      'discipline-card-games',
      'discipline-card-broadcast',
    ],
    stage: 'stage_typography',
    leadAgent: 'builder',
  },
  {
    slug: 'engineered-work',
    key: 'Engineered Work',
    aliases: ['engineered work', 'enginereed work', 'engineered-work', 'selected work', 'selected-work-section'],
    sectionId: 'engineered-work',
    landmarkIds: [
      'engineered-work',
      'engineered-work-eyebrow',
      'engineered-work-heading',
      'engineered-work-view-all-btn',
      'project-card-kingpanel',
      'project-card-fivem-hud',
      'project-card-darkbeat',
    ],
    stage: 'stage_structure',
    leadAgent: 'builder',
  },
  {
    slug: 'stack-runtimes',
    key: 'Stack & Runtimes',
    aliases: ['stack & runtimes', 'stack and runtimes', 'stack-runtimes', 'skills', 'home-skills-section'],
    sectionId: 'stack-runtimes',
    landmarkIds: [
      'stack-runtimes',
      'skills-eyebrow',
      'skills-section-heading',
      'skills-tech-grid',
      'skills-telemetry-bar',
    ],
    stage: 'stage_refinement',
    leadAgent: 'editor',
  },
  {
    slug: 'broadcast',
    key: 'Broadcast',
    aliases: ['broadcast', 'creative broadcast', 'creative-broadcast', 'creative-broadcast-section'],
    sectionId: 'creative-broadcast',
    landmarkIds: [
      'creative-broadcast',
      'creative-broadcast-eyebrow',
      'creative-broadcast-heading',
      'creative-reel-btn',
      'creative-video-card-0',
      'creative-video-card-1',
      'creative-video-card-2',
    ],
    stage: 'stage_refinement',
    leadAgent: 'editor',
  },
  {
    slug: 'terminal',
    key: 'Terminal',
    aliases: ['terminal', 'developer terminal', 'developer-terminal', 'runtime sandbox', 'terminal-sandbox'],
    sectionId: 'developer-terminal',
    landmarkIds: [
      'developer-terminal',
      'terminal-heading',
      'terminal-quick-cmds',
      'terminal-window-chassis',
      'terminal-titlebar',
      'terminal-footer-telemetry',
    ],
    stage: 'stage_interaction',
    leadAgent: 'interaction',
  },
  {
    slug: 'contributions',
    key: 'Contributions',
    aliases: ['contributions', 'codebase & contributions', 'open source', 'open-source', 'open-source-section'],
    sectionId: 'open-source',
    landmarkIds: [
      'open-source',
      'open-source-eyebrow',
      'open-source-heading',
      'open-source-github-btn',
      'repo-card-streetrush',
      'repo-card-lavalink',
    ],
    stage: 'stage_interaction',
    leadAgent: 'builder',
  },
  {
    slug: 'engagement-models',
    key: 'Engagement Models',
    aliases: ['engagement models', 'engagement-models', 'engagement-pricing'],
    sectionId: 'engagement-pricing',
    landmarkIds: [
      'engagement-pricing',
      'pricing-eyebrow',
      'pricing-availability-badge',
      'pricing-intro-copy',
    ],
    stage: 'stage_verification',
    leadAgent: 'architect',
  },
  {
    slug: 'pricing',
    key: 'Pricing',
    aliases: ['pricing', 'pricing tiers', 'engagement & pricing', 'home-pricing-section'],
    sectionId: 'engagement-pricing',
    landmarkIds: [
      'pricing-section-heading',
      'pricing-tiers-grid',
      'pricing-tier-audit',
      'pricing-tier-sprint',
      'pricing-tier-retainer',
    ],
    stage: 'stage_verification',
    leadAgent: 'builder',
  },
  {
    slug: 'handshake',
    key: 'Handshake',
    aliases: ['handshake', 'direct handshake', 'direct-handshake', 'direct consultation', 'direct-handshake-section'],
    sectionId: 'direct-handshake',
    landmarkIds: [
      'terminal-handshake-eyebrow',
      'direct-handshake',
      'handshake-status-pill',
      'handshake-heading',
      'handshake-copy',
      'handshake-cta-buttons',
      'handshake-consult-btn',
      'handshake-speedtest-btn',
      'handshake-direct-links',
    ],
    stage: 'stage_interaction',
    leadAgent: 'interaction',
  },
  {
    slug: 'footer',
    key: 'Footer',
    aliases: ['footer', 'main-footer-section'],
    sectionId: 'footer',
    landmarkIds: [
      'footer',
      'footer-watermark-brand',
      'footer-col-node',
      'footer-rebuild-btn',
      'footer-col-repos',
      'footer-col-deployments',
      'footer-col-legal',
      'footer-bottom-strip',
    ],
    stage: 'stage_verification',
    leadAgent: 'finisher',
  },
];

export function resolveDOMLandmark(el: HTMLElement): string | undefined {
  const explicitAttr =
    el.getAttribute('data-landmark') ||
    el.getAttribute('data-swarm-landmark') ||
    el.closest('[data-landmark]')?.getAttribute('data-landmark') ||
    el.closest('[data-swarm-landmark]')?.getAttribute('data-swarm-landmark');
  if (explicitAttr) {
    const norm = explicitAttr.trim().toLowerCase();
    const spec = PORTFOLIO_DOM_LANDMARKS.find(
      (s) =>
        s.slug === norm ||
        s.key.toLowerCase() === norm ||
        s.aliases.some((a) => a.toLowerCase() === norm)
    );
    return spec ? spec.slug : norm;
  }

  const id = el.id || '';
  for (const spec of PORTFOLIO_DOM_LANDMARKS) {
    if (
      spec.landmarkIds.includes(id) ||
      (spec.sectionId && (id === spec.sectionId || Boolean(el.closest(`#${spec.sectionId}`))))
    ) {
      return spec.slug;
    }
  }
  return undefined;
}

export class DOMTargetRegistry {
  private static instance: DOMTargetRegistry | null = null;
  private targets: Map<string, RegisteredDOMTarget> = new Map();
  private resizeObserver: ResizeObserver | null = null;
  private mutationObserver: MutationObserver | null = null;
  private isScanning = false;
  private lastScanTimestamp = 0;
  private boundRefresh = () => this.refreshCoordinates();

  private constructor() {
    this.setupObservers();
  }

  public static getInstance(): DOMTargetRegistry {
    if (!DOMTargetRegistry.instance) {
      DOMTargetRegistry.instance = new DOMTargetRegistry();
    }
    return DOMTargetRegistry.instance;
  }

  private setupObservers() {
    if (typeof window === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      this.refreshCoordinates();
    });

    try {
      this.resizeObserver.observe(document.body);
    } catch {
      // Fallback for restricted environments
    }

    this.mutationObserver = new MutationObserver((mutations) => {
      const hasAddedNodes = mutations.some((m) => m.addedNodes.length > 0);
      if (hasAddedNodes && Date.now() - this.lastScanTimestamp > 800) {
        this.scanAndRegister(document.body);
      }
    });

    try {
      this.mutationObserver.observe(document.body, { childList: true, subtree: true });
    } catch {
      // Fallback
    }

    window.addEventListener('resize', this.boundRefresh, { passive: true });
    window.addEventListener('scroll', this.boundRefresh, { passive: true });
  }

  /**
   * Scans root element and registers all visible, eligible DOM targets
   */
  public scanAndRegister(root: HTMLElement = document.body): RegisteredDOMTarget[] {
    if (typeof window === 'undefined' || !root || this.isScanning) {
      return Array.from(this.targets.values());
    }

    this.isScanning = true;
    this.lastScanTimestamp = Date.now();

    // Query all eligible semantic, text, media, card, and interactive elements
    const selector = [
      'header',
      'nav',
      'section',
      'article',
      'footer',
      'div[id]',
      'div[class*="rounded-2xl"]',
      'div[class*="rounded-3xl"]',
      'h1',
      'h2',
      'h3',
      'h4',
      'p',
      'span[class*="font-"]:not(.construct-char):not(.material-symbols-outlined)',
      'strong',
      'em',
      'button',
      'a[href]',
      'img',
      'svg',
      'input',
      'textarea',
      '[data-construct]',
      '[data-landmark]',
      '[data-swarm-landmark]',
    ].join(',');

    const candidateElements = Array.from(root.querySelectorAll<HTMLElement>(selector));

    // Batch READ: Compute viewport/document coordinates and styles
    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    const discoveredTargets: RegisteredDOMTarget[] = [];
    const seenElements = new Set<HTMLElement>();

    candidateElements.forEach((el, index) => {
      // Exclude overlay canvases, cursor layer, HUD controls, and decorative ambient blurs
      if (
        el.closest('#swarm-canvas-container') ||
        el.closest('#swarm-cursors-layer') ||
        el.closest('#swarm-svg-layer') ||
        el.closest('#swarm-hud-root') ||
        el.closest('[data-swarm-ignore]') ||
        el.id === 'root' ||
        el.id === 'swarm-canvas' ||
        el.id === 'hero-ambient-glow' ||
        el.getAttribute('aria-hidden') === 'true' ||
        el.classList.contains('construct-char') ||
        el.classList.contains('material-symbols-outlined') ||
        ((el.tagName === 'SPAN' || el.tagName === 'SVG') && Boolean(el.closest('button, a[href]'))) ||
        seenElements.has(el)
      ) {
        return;
      }

      const rect = el.getBoundingClientRect();

      // Filter zero-dimension or tiny decorative elements
      if (rect.width < 12 || rect.height < 12) return;

      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return;
      }

      const isConstructControlled =
        el.hasAttribute('data-construct') ||
        el.hasAttribute('data-construct-type') ||
        Boolean(el.closest('[data-construct]'));

      if (parseFloat(style.opacity) === 0 && !isConstructControlled) {
        return;
      }

      seenElements.add(el);

      const tag = el.tagName.toLowerCase();
      const constructType = el.getAttribute('data-construct-type');
      const text = el.innerText?.trim() || '';

      // Determine Category, Persona & Reveal Action across the 6 specialized personas
      let category: SwarmTargetCategory = 'structure';
      let assignedAgent: CursorAgentId = 'builder';
      let assignedStage: ConstructionStage = 'stage_structure';
      let revealType: RevealType = 'box-drag';
      let actionText = '';
      let duration = 0.52;

      // 1. Verification, Seals & Footer -> Finisher (Cyan)
      if (
        tag === 'footer' ||
        el.id.includes('footer') ||
        el.id.includes('seal') ||
        el.id.includes('telemetry') ||
        constructType === 'border-seal'
      ) {
        category = 'verification';
        assignedAgent = 'finisher';
        assignedStage = 'stage_verification';
        revealType = 'border-seal';
        actionText = `Verifying System Seal (Finisher)`;
        duration = 0.56;
      }
      // 2. Layout containers & frames -> Architect (Blue)
      else if (
        ['header', 'nav', 'section', 'article'].includes(tag) ||
        el.id.includes('header') ||
        el.id.includes('section') ||
        el.id.includes('frame') ||
        constructType === 'outline' ||
        constructType === 'box-drag'
      ) {
        category = 'layout';
        assignedAgent = 'architect';
        assignedStage = 'stage_layout';
        revealType = 'box-drag';
        actionText = `Drafting Layout Bounds [+] (Architect)`;
        duration = 0.54;
      }
      // 3. Headings & Typography -> Typography (Purple)
      else if (
        ['h1', 'h2', 'h3', 'h4'].includes(tag) ||
        el.id.includes('heading') ||
        el.id.includes('title') ||
        el.id.includes('quote') ||
        tag === 'p' ||
        tag === 'span' ||
        tag === 'strong' ||
        tag === 'em' ||
        constructType === 'text'
      ) {
        category = 'typography';
        assignedAgent = 'typography';
        assignedStage = 'stage_typography';
        revealType = 'typewriter';
        const snippet = text.slice(0, 22);
        actionText = snippet
          ? `Typesetting "${snippet}..." [I] (Typography)`
          : `Typesetting Copy [I] (Typography)`;
        duration = Math.min(0.68, Math.max(0.42, text.length * 0.015 + 0.38));
      }
      // 4. Media, SVG Vectors & Styling -> Editor (Amber)
      else if (
        ['img', 'picture', 'video', 'svg'].includes(tag) ||
        el.id.includes('portrait') ||
        el.id.includes('preview') ||
        el.id.includes('reel') ||
        constructType === 'image' ||
        constructType === 'pen-draw' ||
        constructType === 'glass'
      ) {
        category = 'refinement';
        assignedAgent = 'editor';
        assignedStage = 'stage_refinement';
        revealType =
          tag === 'img' || constructType === 'image'
            ? 'image-reveal'
            : constructType === 'glass'
            ? 'glass-extrude'
            : 'pen-draw';
        actionText = `Refining Vector & Glass [✒] (Editor)`;
        duration = 0.52;
      }
      // 5. Buttons, Links & Interactive Controls -> Interaction (Pink)
      else if (
        ['button', 'a', 'input', 'textarea'].includes(tag) ||
        el.getAttribute('role') === 'button' ||
        el.id.includes('btn') ||
        el.id.includes('button') ||
        el.id.includes('cta') ||
        constructType === 'button'
      ) {
        category = 'interaction';
        assignedAgent = 'interaction';
        assignedStage = 'stage_interaction';
        revealType = 'button-solder';
        const btnLabel = text.slice(0, 16) || 'Control';
        actionText = `Soldering [${btnLabel}] (Interaction)`;
        duration = 0.48;
      }
      // 6. Components, Bento cards & general structural blocks -> Builder (Green)
      else {
        category = 'structure';
        assignedAgent = 'builder';
        assignedStage = 'stage_structure';
        revealType = 'assembly';
        actionText = `Assembling Component Chassis (Builder)`;
        duration = 0.5;
      }

      // Calculate DOM depth & z-index
      let depth = 0;
      let parent = el.parentElement;
      while (parent && parent !== document.body) {
        depth++;
        parent = parent.parentElement;
      }

      const parsedZ = parseInt(style.zIndex, 10);
      const zIndex = isNaN(parsedZ) ? depth : parsedZ;

      const pageX = rect.left + scrollX;
      const pageY = rect.top + scrollY;

      const elementId =
        el.id || `dom-target-${tag}-${index}-${Math.floor(pageX)}-${Math.floor(pageY)}`;
      if (!el.id) {
        el.id = elementId;
      }

      const landmark = resolveDOMLandmark(el);

      discoveredTargets.push({
        id: elementId,
        element: el,
        category,
        assignedAgent,
        assignedStage,
        revealType,
        actionText,
        duration,
        priority: index,
        rect: {
          top: pageY,
          left: pageX,
          bottom: pageY + rect.height,
          right: pageX + rect.width,
          width: rect.width,
          height: rect.height,
          centerX: pageX + rect.width / 2,
          centerY: pageY + rect.height / 2,
        },
        depth,
        zIndex,
        tag,
        landmark,
        textSnippet: text.slice(0, 32),
      });
    });

    this.targets.clear();
    discoveredTargets.forEach((t) => this.targets.set(t.id, t));

    this.isScanning = false;
    return discoveredTargets;
  }

  /**
   * Fast coordinates refresh avoiding layout thrashing
   */
  public refreshCoordinates() {
    if (typeof window === 'undefined' || this.targets.size === 0) return;

    const scrollX = window.scrollX || window.pageXOffset;
    const scrollY = window.scrollY || window.pageYOffset;

    this.targets.forEach((target) => {
      if (!target.element || !target.element.isConnected) return;
      const rect = target.element.getBoundingClientRect();
      const pageX = rect.left + scrollX;
      const pageY = rect.top + scrollY;

      target.rect.top = pageY;
      target.rect.left = pageX;
      target.rect.bottom = pageY + rect.height;
      target.rect.right = pageX + rect.width;
      target.rect.width = rect.width;
      target.rect.height = rect.height;
      target.rect.centerX = pageX + rect.width / 2;
      target.rect.centerY = pageY + rect.height / 2;
    });
  }

  public getTargetById(id: string): RegisteredDOMTarget | undefined {
    return this.targets.get(id);
  }

  public getAllTargets(): RegisteredDOMTarget[] {
    return Array.from(this.targets.values());
  }

  public getTargetsForStage(stage: ConstructionStage): RegisteredDOMTarget[] {
    return Array.from(this.targets.values()).filter((t) => t.assignedStage === stage);
  }

  public getTargetsForAgent(agentId: CursorAgentId): RegisteredDOMTarget[] {
    return Array.from(this.targets.values()).filter(
      (t) => t.assignedAgent === agentId || (agentId === 'builder' && t.assignedAgent === 'designer')
    );
  }

  public getTargetsForLandmark(landmarkName: string): RegisteredDOMTarget[] {
    const norm = landmarkName.trim().toLowerCase();
    const matchedSpec = PORTFOLIO_DOM_LANDMARKS.find(
      (spec) =>
        spec.slug === norm ||
        spec.key.toLowerCase() === norm ||
        spec.aliases.some((alias) => alias.toLowerCase() === norm)
    );
    const targetSlug = matchedSpec ? matchedSpec.slug : norm;
    const targetKey = matchedSpec ? matchedSpec.key.toLowerCase() : norm;

    return Array.from(this.targets.values()).filter((t) => {
      if (t.landmark) {
        const tl = t.landmark.toLowerCase();
        if (tl === targetSlug || tl === targetKey) return true;
      }
      if (matchedSpec) {
        return (
          matchedSpec.landmarkIds.includes(t.id) ||
          Boolean(t.element.closest(`#${matchedSpec.sectionId}`))
        );
      }
      return false;
    });
  }

  /**
   * Globally initializes proper data-construct & data-landmark attributes on all discovered
   * page sections, landmark elements, and newly mounted components.
   */
  public initializeGlobalConstructAttributes(
    root: HTMLElement = document.body,
    defaultState: 'pending' | 'built' = 'pending'
  ): RegisteredDOMTarget[] {
    const targets = this.scanAndRegister(root);

    PORTFOLIO_DOM_LANDMARKS.forEach((spec) => {
      const sectionEl = document.getElementById(spec.sectionId);
      if (sectionEl) {
        if (!sectionEl.hasAttribute('data-landmark')) {
          sectionEl.setAttribute('data-landmark', spec.slug);
        }
        if (!sectionEl.hasAttribute('data-swarm-landmark')) {
          sectionEl.setAttribute('data-swarm-landmark', spec.key);
        }
        if (!sectionEl.hasAttribute('data-construct')) {
          sectionEl.setAttribute('data-construct', defaultState);
        }
      }

      spec.landmarkIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (!el.hasAttribute('data-construct')) {
          el.setAttribute('data-construct', defaultState);
        }
      });
    });

    targets.forEach((target) => {
      const el = target.element;
      if (!el || !el.isConnected) return;
      if (el.closest('#main-navbar-header')) return;
      if (!el.hasAttribute('data-construct')) {
        if (
          ['section', 'article', 'footer', 'h1', 'h2', 'h3', 'h4', 'button', 'img'].includes(
            target.tag
          ) ||
          target.landmark ||
          el.className?.toString().includes('rounded-2xl') ||
          el.className?.toString().includes('rounded-3xl')
        ) {
          el.setAttribute('data-construct', defaultState);
        }
      }
      if (!el.hasAttribute('data-construct-type') && el.hasAttribute('data-construct')) {
        const inferredType =
          target.category === 'typography'
            ? 'text'
            : target.category === 'interaction'
            ? 'button'
            : target.category === 'verification'
            ? 'border-seal'
            : target.category === 'layout'
            ? 'outline'
            : target.tag === 'img'
            ? 'image'
            : 'glass';
        el.setAttribute('data-construct-type', inferredType);
      }
    });

    return targets;
  }

  public getLandmarksSummary(): Array<{
    slug: string;
    key: string;
    sectionId: string;
    registeredCount: number;
    targetIds: string[];
  }> {
    return PORTFOLIO_DOM_LANDMARKS.map((spec) => {
      const matched = this.getTargetsForLandmark(spec.slug);
      return {
        slug: spec.slug,
        key: spec.key,
        sectionId: spec.sectionId,
        registeredCount: matched.length,
        targetIds: matched.map((m) => m.id),
      };
    });
  }

  public destroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.boundRefresh);
      window.removeEventListener('scroll', this.boundRefresh);
    }
    this.targets.clear();
  }
}

export const domTargetRegistry = DOMTargetRegistry.getInstance();
