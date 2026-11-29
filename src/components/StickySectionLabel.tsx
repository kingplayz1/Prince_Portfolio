import React from 'react';

interface StickySectionLabelProps {
  index: string;
  title: string;
  context?: string;
  accentColor?: string;
}

/**
 * Semantic sticky section bar that persists just beneath the fixed navbar
 * while the user scrolls within its parent section, clarifying current context.
 */
export const StickySectionLabel: React.FC<StickySectionLabelProps> = ({
  index,
  title,
  context,
  accentColor = '#38bdf8',
}) => {
  return (
    <div
      data-sticky-section-label="true"
      data-align="right"
      className="hidden md:block md:sticky md:top-16 z-20 w-full h-0 overflow-visible pointer-events-none"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex justify-end">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-[#08080a] border-b border-l border-r border-white/[0.08] rounded-b-md">
          {context && (
            <>
              <span className="font-mono text-[10px] text-[#94a3b8] truncate max-w-[200px] hidden lg:inline">
                {context}
              </span>
              <span className="text-neutral-700 font-mono text-[10px] hidden lg:inline" aria-hidden="true">
                ·
              </span>
            </>
          )}
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white whitespace-nowrap shrink-0 flex items-center gap-1.5">
            <span style={{ color: accentColor }}>{index}.</span>
            <span>{title}</span>
          </span>
          <span
            className="w-[3px] h-3 rounded-[1px] shrink-0"
            style={{ backgroundColor: accentColor }}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
};
