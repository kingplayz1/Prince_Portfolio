import React from 'react';
import { NavPage } from '../types';

interface Custom404Props {
  onNavigate: (page: NavPage) => void;
}

export const Custom404: React.FC<Custom404Props> = ({ onNavigate }) => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6 bg-[#08080a] text-neutral-100 font-mono">
      <div className="max-w-xl w-full bg-[#101017] border border-white/[0.12] rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#818cf8]/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="flex items-center gap-2.5 mb-6 text-xs text-[#818cf8]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] animate-ping" />
          <span className="font-bold uppercase tracking-wider">ERROR 404 · SECTOR NOT FOUND</span>
        </div>

        <div className="space-y-4 mb-8">
          <h1 className="font-display font-extrabold text-5xl sm:text-6xl text-white tracking-tight">
            404<span className="text-[#818cf8]">.SYS</span>
          </h1>
          <p className="text-sm text-[#94a3b8] font-sans leading-relaxed">
            The requested memory sector or telemetry vector does not exist on this cluster. The route may have been decommissioned or rescheduled.
          </p>
        </div>

        <div className="bg-[#08080a] rounded-xl p-4 border border-white/[0.08] mb-8 font-mono text-xs text-[#cbd5e1] space-y-1.5">
          <div className="text-[#64748b]">// Diagnostic Dump:</div>
          <div>&gt; HOST_STATUS: 128Hz Tick OK</div>
          <div>&gt; ROUTE_RESOLVER: TARGET_INVALID_OR_STALE</div>
          <div className="text-[#ef4444]">&gt; HTTP_RESPONSE: 404 [Page Missing]</div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-5 py-2.5 bg-white hover:bg-neutral-200 text-black font-semibold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">home</span>
            <span>Return to Core</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('work')}
            className="px-4 py-2.5 bg-[#181824] hover:bg-[#20202e] text-white text-xs rounded-xl border border-white/[0.1] transition-colors cursor-pointer flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">code</span>
            <span>Inspect Systems</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('creative')}
            className="px-4 py-2.5 bg-[#181824] hover:bg-[#20202e] text-white text-xs rounded-xl border border-white/[0.1] transition-colors cursor-pointer flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">movie</span>
            <span>Creative Studio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
