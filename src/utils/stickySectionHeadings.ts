import { useEffect } from 'react';

const DEFAULT_ACCENTS = [
  '#38bdf8',
  '#818cf8',
  '#10b981',
  '#a855f7',
  '#f59e0b',
  '#06b6d4',
];

function parseSectionHeading(rawTitle: string, fallbackIndex: number): { index: string; title: string } {
  const trimmed = rawTitle.trim();
  const match = trimmed.match(/^(\d{2})\.\s*(.+)$/);
  if (match) {
    return { index: match[1], title: match[2].trim() };
  }
  const index = String(fallbackIndex).padStart(2, '0');
  return { index, title: trimmed };
}

/**
 * Automatically injects persistent, right-pinned sticky semantic headings into
 * any page section (e.g., subpages or footer) that does not already render an
 * explicit StickySectionLabel component.
 */
export function injectStickySectionHeadings(root: ParentNode = document): () => void {
  if (typeof document === 'undefined') return () => {};

  const sections = Array.from(
    root.querySelectorAll<HTMLElement>(
      'main section[data-section-title], main section[id], footer#footer, footer#main-footer-section'
    )
  ).filter((el) => {
    if (el.closest('#main-navbar-header') || el.closest('[data-swarm-ignore]')) return false;
    if (el.id === 'home-stats-telemetry-section' && !el.hasAttribute('data-section-title')) {
      return false;
    }
    return true;
  });

  const injectedNodes: HTMLElement[] = [];

  sections.forEach((section, idx) => {
    // Skip sections that already contain a React-managed StickySectionLabel
    if (section.querySelector('[data-sticky-section-label="true"]')) {
      return;
    }

    const explicitTitle = section.getAttribute('data-section-title')?.trim();
    const swarmLandmark = section.getAttribute('data-swarm-landmark')?.trim();
    let rawLabel = explicitTitle || swarmLandmark || '';

    if (!rawLabel) {
      const heading = section.querySelector<HTMLElement>('h1, h2, h3');
      rawLabel = heading?.innerText?.trim().split('\n')[0]?.slice(0, 32) || '';
    }
    if (!rawLabel) return;

    // Ensure CSS sticky positioning is not blocked by overflow: hidden on the section
    const computedOverflowX = window.getComputedStyle(section).overflowX;
    const computedOverflowY = window.getComputedStyle(section).overflowY;
    if (computedOverflowX === 'hidden' || computedOverflowY === 'hidden') {
      section.style.overflowX = 'clip';
      section.style.overflowY = 'visible';
    }

    const { index, title } = parseSectionHeading(rawLabel, idx + 1);
    const accent = DEFAULT_ACCENTS[idx % DEFAULT_ACCENTS.length];

    const wrapper = document.createElement('div');
    wrapper.setAttribute('data-sticky-section-label', 'true');
    wrapper.setAttribute('data-injected-sticky-heading', 'true');
    wrapper.setAttribute('data-align', 'right');
    wrapper.className =
      'hidden md:block md:sticky md:top-16 z-20 w-full h-0 overflow-visible pointer-events-none';

    const container = document.createElement('div');
    container.className = 'max-w-[1440px] mx-auto px-6 md:px-12 flex justify-end';

    const tab = document.createElement('div');
    tab.className =
      'pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#08080a] border-b border-l border-r border-white/[0.08] rounded-b-md';

    const labelSpan = document.createElement('span');
    labelSpan.className =
      'font-mono text-[11px] font-semibold uppercase tracking-wider text-white whitespace-nowrap shrink-0 flex items-center gap-1.5';

    const indexSpan = document.createElement('span');
    indexSpan.style.color = accent;
    indexSpan.textContent = `${index}.`;

    const titleSpan = document.createElement('span');
    titleSpan.textContent = title;

    const accentBar = document.createElement('span');
    accentBar.className = 'w-[3px] h-3 rounded-[1px] shrink-0';
    accentBar.style.backgroundColor = accent;
    accentBar.setAttribute('aria-hidden', 'true');

    labelSpan.appendChild(indexSpan);
    labelSpan.appendChild(titleSpan);
    tab.appendChild(labelSpan);
    tab.appendChild(accentBar);
    container.appendChild(tab);
    wrapper.appendChild(container);

    section.insertBefore(wrapper, section.firstChild);
    injectedNodes.push(wrapper);
  });

  return () => {
    injectedNodes.forEach((node) => {
      if (node.parentNode) {
        node.parentNode.removeChild(node);
      }
    });
  };
}

/**
 * React hook that ensures every active page section has a persistent,
 * right-pinned sticky semantic heading whenever the view changes.
 */
export function useStickySectionHeadings(routeKey: string): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cleanup: (() => void) | undefined;
    const rafId = window.requestAnimationFrame(() => {
      cleanup = injectStickySectionHeadings(document);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      cleanup?.();
    };
  }, [routeKey]);
}
