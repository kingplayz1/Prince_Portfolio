import React, { useRef } from 'react';
import { useSectionInView } from '../hooks/useSectionInView';

export const ScrollProgressBar: React.FC = () => {
  const fillRef = useRef<HTMLDivElement | null>(null);

  const { scrollPercent, activeSection } = useSectionInView({
    dispatchEvents: true,
    onScrollPercent: (pct) => {
      if (fillRef.current) {
        fillRef.current.style.width = `${pct.toFixed(2)}%`;
      }
    },
  });

  return (
    <div
      id="top-scroll-progress-bar"
      data-swarm-ignore="true"
      data-scroll-percent={scrollPercent}
      data-active-section={activeSection?.landmark || ''}
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={scrollPercent}
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-white/[0.04]"
    >
      <div
        id="top-scroll-progress-fill"
        ref={fillRef}
        className="h-full w-0 bg-gradient-to-r from-[#38bdf8] via-[#818cf8] to-[#a855f7] shadow-[0_0_10px_rgba(56,189,248,0.55)] transition-[width] duration-75 ease-out"
      />
    </div>
  );
};
