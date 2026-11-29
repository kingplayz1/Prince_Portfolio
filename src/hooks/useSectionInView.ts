import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DOM_LANDMARKS } from '../utils/domScanner';

export interface SectionInViewDetail {
  sectionId: string;
  landmark: string;
  label: string;
  scrollPercent: number;
  scrollY: number;
  maxScroll: number;
  visibilityRatio: number;
  constructState: string | null;
}

interface UseSectionInViewOptions {
  /** Optional direct callback fired in rAF on scroll updates for zero-rerender DOM progress bars */
  onScrollPercent?: (percent: number) => void;
  /** Whether this hook instance should dispatch the global window 'devsys:section-in-view' event */
  dispatchEvents?: boolean;
}

const KNOWN_SECTION_LABELS: Record<string, { landmark: string; label: string }> = {
  intro: { landmark: 'hero', label: '01. Intro' },
  'hero-main-section': { landmark: 'hero', label: '01. Intro' },
  'home-stats-telemetry-section': { landmark: 'telemetry', label: 'Telemetry' },
  manifesto: { landmark: 'manifesto', label: '02. Manifesto' },
  'home-manifesto-about-section': { landmark: 'manifesto', label: '02. Manifesto' },
  'core-disciplines': { landmark: 'core-disciplines', label: '03. Core Disciplines' },
  'core-disciplines-section': { landmark: 'core-disciplines', label: '03. Core Disciplines' },
  'engineered-work': { landmark: 'engineered-work', label: '04. Engineered Work' },
  'selected-work-section': { landmark: 'engineered-work', label: '04. Engineered Work' },
  'stack-runtimes': { landmark: 'stack-runtimes', label: '05. Stack & Runtimes' },
  'home-skills-section': { landmark: 'stack-runtimes', label: '05. Stack & Runtimes' },
  'developer-terminal': { landmark: 'terminal', label: '06. Developer Terminal' },
  'terminal-sandbox': { landmark: 'terminal', label: '06. Developer Terminal' },
  'creative-broadcast': { landmark: 'broadcast', label: '07. Creative Broadcast' },
  'creative-broadcast-section': { landmark: 'broadcast', label: '07. Creative Broadcast' },
  'open-source': { landmark: 'contributions', label: '08. Open Source' },
  'open-source-section': { landmark: 'contributions', label: '08. Open Source' },
  'engagement-pricing': { landmark: 'pricing', label: '09. Engagement & Pricing' },
  'home-pricing-section': { landmark: 'pricing', label: '09. Engagement & Pricing' },
  'direct-handshake': { landmark: 'handshake', label: '10. Direct Handshake' },
  'direct-handshake-section': { landmark: 'handshake', label: '10. Direct Handshake' },
  footer: { landmark: 'footer', label: '11. Footer' },
  'main-footer-section': { landmark: 'footer', label: '11. Footer' },
};

function resolveSectionMetadata(el: HTMLElement): { landmark: string; label: string } {
  const id = el.id || '';
  if (id && KNOWN_SECTION_LABELS[id]) {
    return KNOWN_SECTION_LABELS[id];
  }

  const attrLandmark = el.getAttribute('data-landmark')?.trim();
  const attrSwarmLabel = el.getAttribute('data-swarm-landmark')?.trim();

  if (attrLandmark) {
    const spec = PORTFOLIO_DOM_LANDMARKS.find((l) => l.slug === attrLandmark);
    return {
      landmark: attrLandmark,
      label: attrSwarmLabel || spec?.key || attrLandmark,
    };
  }

  if (attrSwarmLabel) {
    return {
      landmark: id || attrSwarmLabel.toLowerCase().replace(/\s+/g, '-'),
      label: attrSwarmLabel,
    };
  }

  const heading = el.querySelector<HTMLElement>('h1, h2, h3');
  const headingText = heading?.innerText?.trim().split('\n')[0]?.slice(0, 32);
  if (headingText) {
    return {
      landmark: id || headingText.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label: headingText,
    };
  }

  return {
    landmark: id || el.tagName.toLowerCase(),
    label: id ? id.replace(/-section$/i, '').replace(/-/g, ' ') : el.tagName.toLowerCase(),
  };
}

export function computeViewportSectionState(): {
  scrollPercent: number;
  scrollY: number;
  maxScroll: number;
  active: SectionInViewDetail | null;
} {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { scrollPercent: 0, scrollY: 0, maxScroll: 1, active: null };
  }

  const vh = window.innerHeight || 900;
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const docHeight = Math.max(
    document.body?.scrollHeight || 0,
    document.documentElement?.scrollHeight || 0,
    vh
  );
  const maxScroll = Math.max(0, docHeight - vh);
  const scrollPercent =
    maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0;

  const navTopOffset = 64;
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>('main section, footer#footer, footer#main-footer-section, [data-landmark]')
  ).filter((el) => {
    if (el.closest('#main-navbar-header') || el.closest('[data-swarm-ignore]')) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'section' || tag === 'footer';
  });

  let bestEl: HTMLElement | null = null;
  let bestScore = -1;
  let bestVisRatio = 0;

  const focusY = navTopOffset + (vh - navTopOffset) * 0.36;

  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.height < 16) continue;

    const visTop = Math.max(navTopOffset, rect.top);
    const visBot = Math.min(vh, rect.bottom);
    const visHeight = Math.max(0, visBot - visTop);
    if (visHeight <= 0) continue;

    const visRatio = Math.min(1, visHeight / Math.max(1, Math.min(rect.height, vh - navTopOffset)));
    const containsFocus = rect.top <= focusY && rect.bottom >= focusY;
    const score = visHeight + (containsFocus ? 140 : 0);

    if (score > bestScore) {
      bestScore = score;
      bestEl = el;
      bestVisRatio = visRatio;
    }
  }

  if (!bestEl) {
    return { scrollPercent, scrollY, maxScroll, active: null };
  }

  const meta = resolveSectionMetadata(bestEl);
  const active: SectionInViewDetail = {
    sectionId: bestEl.id || meta.landmark,
    landmark: meta.landmark,
    label: meta.label,
    scrollPercent: Math.round(scrollPercent * 10) / 10,
    scrollY: Math.round(scrollY),
    maxScroll: Math.round(maxScroll),
    visibilityRatio: Math.round(bestVisRatio * 100) / 100,
    constructState: bestEl.getAttribute('data-construct'),
  };

  return { scrollPercent, scrollY, maxScroll, active };
}

/**
 * Tracks the user's scroll position and active visible section, dispatching
 * 'devsys:section-in-view' CustomEvents whenever the visible section or discrete
 * scroll progress changes.
 */
export function useSectionInView(options: UseSectionInViewOptions = {}) {
  const { onScrollPercent, dispatchEvents = false } = options;
  const [activeSection, setActiveSection] = useState<SectionInViewDetail | null>(null);
  const [scrollPercent, setScrollPercent] = useState<number>(0);

  const onScrollPercentRef = useRef(onScrollPercent);
  onScrollPercentRef.current = onScrollPercent;

  const lastSignatureRef = useRef<string>('');
  const lastStateSectionRef = useRef<string>('');
  const lastStatePctRef = useRef<number>(-1);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;
    let pageTimerId: number | null = null;
    let lastRunTs = 0;

    const evaluate = () => {
      rafId = null;
      lastRunTs = performance.now();
      const { scrollPercent: pct, active } = computeViewportSectionState();
      onScrollPercentRef.current?.(pct);

      const roundedPct = Math.round(pct);
      if (roundedPct !== lastStatePctRef.current) {
        lastStatePctRef.current = roundedPct;
        setScrollPercent(roundedPct);
      }

      if (active) {
        const stateSig = `${active.sectionId}:${active.landmark}:${active.constructState ?? ''}`;
        if (stateSig !== lastStateSectionRef.current) {
          lastStateSectionRef.current = stateSig;
          setActiveSection(active);
        }

        const eventSig = `${active.sectionId}:${active.landmark}:${roundedPct}:${active.constructState ?? ''}`;
        if (dispatchEvents && eventSig !== lastSignatureRef.current) {
          lastSignatureRef.current = eventSig;
          window.dispatchEvent(
            new CustomEvent<SectionInViewDetail>('devsys:section-in-view', {
              detail: active,
            })
          );
        }
      }
    };

    const scheduleEvaluate = () => {
      const now = performance.now();
      // Leading-edge synchronous evaluation when idle >= 14ms so fast/instant scrolls update immediately,
      // plus a trailing rAF to catch end-of-burst scroll positions.
      if (now - lastRunTs >= 14) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        evaluate();
        return;
      }
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(evaluate);
    };

    const handlePageChange = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      rafId = window.requestAnimationFrame(evaluate);
      if (pageTimerId !== null) {
        window.clearTimeout(pageTimerId);
      }
      pageTimerId = window.setTimeout(() => {
        pageTimerId = null;
        evaluate();
      }, 60);
    };

    // Initial evaluation on next animation frame so sibling components (Navbar, CursorConstructionEngine)
    // have attached their 'devsys:section-in-view' listeners first
    rafId = window.requestAnimationFrame(evaluate);

    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });
    window.addEventListener('devsys:page-change', handlePageChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (pageTimerId !== null) {
        window.clearTimeout(pageTimerId);
      }
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      window.removeEventListener('devsys:page-change', handlePageChange);
    };
  }, [dispatchEvents]);

  return { activeSection, scrollPercent };
}
