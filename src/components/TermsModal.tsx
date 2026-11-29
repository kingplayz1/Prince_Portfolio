import React from 'react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="bg-[#101017] border border-white/[0.12] rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-[#0d0d14]">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#818cf8]" />
            <div>
              <h2 className="font-display font-bold text-lg text-white">Terms &amp; Conditions</h2>
              <span className="font-mono text-[11px] text-[#94a3b8]">Effective Date: October 2026 · Systems License</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#cbd5e1] font-sans leading-relaxed">
          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">1. Intellectual Property &amp; Open Source Code</h3>
            <p className="text-xs text-[#94a3b8]">
              All open-source repositories linked (including FiveM HUD, KingPanel, Herobrine Plugins, EnemyX, DarkBeat, and DG Status) are distributed under their respective GitHub licenses (MIT or GPL-3.0). Proprietary server netcode implementations and commercial client platforms remain the intellectual property of Prince Bhakta and respective client entities.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">2. Acceptable Use &amp; Automated Probing</h3>
            <p className="text-xs text-[#94a3b8]">
              You may explore, test, inspect code snippets, and simulate real-time telemetry within normal user concurrency. Automated denial-of-service, flood attacks against the real-time simulation endpoints, or unauthorized malicious decompilation of proprietary binaries is strictly prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">3. Commission Engagements</h3>
            <p className="text-xs text-[#94a3b8]">
              Any development commissions (e.g. custom FiveM Lua runtimes, full-stack web platforms, discord audio bot infrastructure) are governed by individual engineering statements of work (SOW) specifying milestone deliverables, SLAs, and warranty periods.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">4. Disclaimer of Warranty</h3>
            <p className="text-xs text-[#94a3b8]">
              This portfolio and live demonstration code are provided on an "as-is" and "as-available" basis without representations or warranties of any kind regarding third-party service uptime (e.g. Discord API, FiveM CFX master list, GitHub edge availability).
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-[#0d0d14] flex items-center justify-between font-mono text-xs">
          <span className="text-[#94a3b8]">Developer License Agreement</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white hover:bg-neutral-200 text-black font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Agree &amp; Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
