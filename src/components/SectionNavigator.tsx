import React, { useEffect, useState } from 'react';
import { NavPage } from '../types';
import { computeViewportSectionState, SectionInViewDetail } from '../hooks/useSectionInView';

interface NavSectionItem {
  id: string;
  label: string;
  landmark: string;
}

interface SectionNavigatorProps {
  currentPage: NavPage;
}

function collectPageSections(): NavSectionItem[] {
  if (typeof document === 'undefined') return [];
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>(
      'main section[data-section-title], main section[id], footer#footer, footer#main-footer-section'
    )
  ).filter((el) => {
    if (el.closest('#main-navbar-header') || el.closest('[data-swarm-ignore]')) return false;
    // Skip slim telemetry strip without dedicated title unless it has one
    if (el.id === 'home-stats-telemetry-section' && !el.hasAttribute('data-section-title')) {
      return false;
    }
    return Boolean(el.id);
  });

  const seen = new Set<string>();
  const items: NavSectionItem[] = [];

  for (const el of nodes) {
    if (seen.has(el.id)) continue;
    seen.add(el.id);

    const explicitTitle = el.getAttribute('data-section-title')?.trim();
    const swarmLabel = el.getAttribute('data-swarm-landmark')?.trim();
    const landmark = el.getAttribute('data-landmark')?.trim() || el.id;

    let label = explicitTitle || swarmLabel || '';
    if (!label) {
      const heading = el.querySelector<HTMLElement>('h1, h2, h3');
      label = heading?.innerText?.trim().split('\n')[0]?.slice(0, 28) || el.id;
    }

    items.push({
      id: el.id,
      label,
      landmark,
    });
  }

  return items;
}

/**
 * Floating Section Navigator overlay that appears when the user scrolls down,
 * displaying the page sections and highlighting the currently visible section.
 */
export const SectionNavigator: React.FC<SectionNavigatorProps> = ({ currentPage }) => {
  const [sections, setSections] = useState<NavSectionItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [activeLandmark, setActiveLandmark] = useState<string>('');
  const [scrollY, setScrollY] = useState<number>(0);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const refreshSections = () => {
      const next = collectPageSections();
      setSections(next);
      const state = computeViewportSectionState();
      setScrollY(state.scrollY);
      if (state.active) {
        setActiveId(state.active.sectionId);
        setActiveLandmark(state.active.landmark);
      }
    };

    const handleSectionInView = (event: Event) => {
      const detail = (event as CustomEvent<SectionInViewDetail>).detail;
      if (!detail) return;
      setScrollY(detail.scrollY);
      setActiveId(detail.sectionId);
      setActiveLandmark(detail.landmark);
    };

    const handleDirectScroll = () => {
      setScrollY(window.scrollY || window.pageYOffset || 0);
    };

    const rafId = window.requestAnimationFrame(refreshSections);
    const timerId = window.setTimeout(refreshSections, 120);

    window.addEventListener('scroll', handleDirectScroll, { passive: true });
    window.addEventListener('devsys:section-in-view', handleSectionInView);
    window.addEventListener('devsys:page-change', refreshSections);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('scroll', handleDirectScroll);
      window.removeEventListener('devsys:section-in-view', handleSectionInView);
      window.removeEventListener('devsys:page-change', refreshSections);
    };
  }, [currentPage]);

  const isVisible = scrollY > 80 && sections.length > 1;

  const handleJumpTo = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (typeof window !== 'undefined') {
      if (window.location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', `#${sectionId}`);
      }
      window.dispatchEvent(new CustomEvent('devsys:deep-link', { detail: sectionId }));
    }
    const rect = target.getBoundingClientRect();
    const targetTop = Math.max(0, rect.top + (window.scrollY || window.pageYOffset || 0) - 64);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
    setMobileOpen(false);
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Desktop Floating Section Navigator Rail */}
      <aside
        id="section-navigator-overlay"
        data-swarm-ignore="true"
        aria-label="Section Navigator"
        className="fixed right-4 top-[54%] -translate-y-1/2 z-40 hidden lg:flex flex-col items-end pointer-events-auto"
      >
        <div className="rounded-2xl bg-[#0b0b12]/90 backdrop-blur-xl border border-white/[0.1] shadow-[0_16px_40px_rgba(0,0,0,0.65)] overflow-hidden transition-all duration-200 max-w-[216px]">
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-white/[0.08]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8] font-semibold whitespace-nowrap">
              Sections
            </span>
            <button
              id="section-navigator-toggle"
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? 'Expand section navigator' : 'Collapse section navigator'}
              className="w-6 h-6 rounded-md bg-white/[0.04] hover:bg-white/[0.1] text-[#cbd5e1] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">
                {isCollapsed ? 'unfold_more' : 'unfold_less'}
              </span>
            </button>
          </div>

          {!isCollapsed && (
            <nav className="p-1.5 flex flex-col gap-0.5 max-h-[54vh] overflow-y-auto">
              {sections.map((sec) => {
                const isActive =
                  activeId === sec.id ||
                  (activeLandmark !== '' && sec.landmark === activeLandmark);
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    data-nav-target={sec.id}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleJumpTo(sec.id);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg font-mono text-[11px] transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#38bdf8]/15 text-white font-semibold'
                        : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span
                      className={`w-[2px] h-3 rounded-full shrink-0 transition-colors ${
                        isActive ? 'bg-[#38bdf8]' : 'bg-white/20'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate max-w-[162px]">{sec.label}</span>
                  </a>
                );
              })}
            </nav>
          )}
        </div>
      </aside>

      {/* Mobile Compact Section Jump Drawer Trigger */}
      <div
        id="mobile-section-navigator"
        data-swarm-ignore="true"
        className="fixed bottom-16 right-3 z-40 lg:hidden flex flex-col items-end gap-2 pointer-events-auto"
      >
        {mobileOpen && (
          <div className="w-60 max-h-[50vh] overflow-y-auto rounded-2xl bg-[#0b0b12]/95 backdrop-blur-xl border border-white/[0.12] p-2 shadow-2xl">
            <div className="px-2.5 py-1.5 border-b border-white/[0.08] mb-1 font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
              Jump to Section
            </div>
            <div className="flex flex-col gap-0.5">
              {sections.map((sec) => {
                const isActive =
                  activeId === sec.id ||
                  (activeLandmark !== '' && sec.landmark === activeLandmark);
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    data-nav-target={sec.id}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleJumpTo(sec.id);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg font-mono text-[11px] flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-[#38bdf8]/15 text-white font-semibold'
                        : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span
                      className={`w-[2px] h-3 rounded-full shrink-0 ${
                        isActive ? 'bg-[#38bdf8]' : 'bg-white/20'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{sec.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="h-9 px-3 rounded-xl bg-[#0b0b12]/90 backdrop-blur-xl border border-white/[0.12] text-white font-mono text-[11px] flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">
            {mobileOpen ? 'close' : 'list'}
          </span>
          <span className="truncate max-w-[130px]">
            {sections.find((s) => s.id === activeId || s.landmark === activeLandmark)?.label || 'Sections'}
          </span>
        </button>
      </div>
    </>
  );
};
