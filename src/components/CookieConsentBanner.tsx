import React, { useState, useEffect } from 'react';
import { CookiePreferences } from '../types';

interface CookieConsentBannerProps {
  onShowToast: (msg: string) => void;
  forceOpen?: boolean;
  onCloseSettings?: () => void;
}

const STORAGE_KEY = 'cookie_consent_v1';

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onShowToast,
  forceOpen = false,
  onCloseSettings,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    performance: true,
    analytics: false,
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setIsVisible(true);
    } else {
      try {
        setPreferences(JSON.parse(saved));
      } catch {
        setIsVisible(true);
      }
    }
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setShowModal(true);
    }
  }, [forceOpen]);

  const savePreferences = (prefs: CookiePreferences) => {
    setPreferences(prefs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    setIsVisible(false);
    setShowModal(false);
    if (onCloseSettings) onCloseSettings();
    onShowToast('Privacy & telemetry preferences locked');
  };

  const handleAcceptAll = () => {
    savePreferences({
      essential: true,
      performance: true,
      analytics: true,
    });
  };

  const handleRejectNonEssential = () => {
    savePreferences({
      essential: true,
      performance: false,
      analytics: false,
    });
  };

  if (!isVisible && !showModal) return null;

  return (
    <>
      {/* HUD Floating Bottom Banner */}
      {isVisible && !showModal && (
        <div className="fixed bottom-4 left-4 right-4 md:left-8 md:right-8 z-50 max-w-4xl mx-auto animate-fade-in">
          <div className="bg-[#101017]/95 backdrop-blur-md border border-white/[0.14] rounded-2xl p-5 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#818cf8]/15 border border-[#818cf8]/30 flex items-center justify-center shrink-0 text-[#818cf8]">
                <span className="material-symbols-outlined text-lg">shield</span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                    Privacy &amp; Telemetry Protocol
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                  <span className="font-mono text-[10px] text-[#10b981]">GDPR Compliant</span>
                </div>
                <p className="text-xs text-[#94a3b8] leading-relaxed max-w-2xl">
                  We run zero commercial advertising trackers. We utilize only essential session storage and optional client-side performance telemetry to guarantee sub-millisecond node monitoring.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0 font-mono text-xs">
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="px-3.5 py-2 rounded-lg bg-[#181824] hover:bg-[#20202e] text-[#94a3b8] hover:text-white border border-white/[0.08] transition-colors cursor-pointer"
              >
                Customize
              </button>
              <button
                type="button"
                onClick={handleRejectNonEssential}
                className="px-4 py-2 rounded-lg bg-[#181824] hover:bg-[#20202e] text-white border border-white/[0.1] transition-colors cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-5 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-bold transition-all shadow-md cursor-pointer"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preferences Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => {
            setShowModal(false);
            if (onCloseSettings) onCloseSettings();
          }}
        >
          <div
            className="bg-[#101017] border border-white/[0.14] rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#818cf8]" />
                <h3 className="font-display font-bold text-lg text-white">
                  Telemetry &amp; Storage Preferences
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  if (onCloseSettings) onCloseSettings();
                }}
                className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="space-y-4 font-sans text-xs">
              {/* Essential */}
              <div className="p-3.5 rounded-xl bg-[#08080a] border border-white/[0.06] flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-mono font-bold text-white uppercase tracking-wider text-[11px]">
                    Strictly Essential (Required)
                  </span>
                  <span className="text-[#94a3b8] leading-relaxed">
                    Maintains UI state, navigation persistence, and security verification. Cannot be disabled.
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded border border-[#10b981]/30 shrink-0">
                  ACTIVE
                </span>
              </div>

              {/* Performance / Edge Telemetry */}
              <div className="p-3.5 rounded-xl bg-[#08080a] border border-white/[0.06] flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-mono font-bold text-white uppercase tracking-wider text-[11px]">
                    Performance &amp; Edge Probing
                  </span>
                  <span className="text-[#94a3b8] leading-relaxed">
                    Permits live ping latency sampling for server nodes, FiveM telemetry, and uptime stats.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.performance}
                  onChange={(e) =>
                    setPreferences({ ...preferences, performance: e.target.checked })
                  }
                  className="w-5 h-5 rounded border-white/20 text-[#818cf8] focus:ring-0 cursor-pointer mt-1"
                />
              </div>

              {/* Privacy Analytics */}
              <div className="p-3.5 rounded-xl bg-[#08080a] border border-white/[0.06] flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-mono font-bold text-white uppercase tracking-wider text-[11px]">
                    Internal Diagnostics (Anonymized)
                  </span>
                  <span className="text-[#94a3b8] leading-relaxed">
                    Collects local error counts and load times without tracking across other domains or sharing data.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.analytics}
                  onChange={(e) =>
                    setPreferences({ ...preferences, analytics: e.target.checked })
                  }
                  className="w-5 h-5 rounded border-white/20 text-[#818cf8] focus:ring-0 cursor-pointer mt-1"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/[0.08] mt-6 flex items-center justify-end gap-3 font-mono text-xs">
              <button
                type="button"
                onClick={handleRejectNonEssential}
                className="px-4 py-2.5 rounded-lg bg-[#181824] hover:bg-[#20202e] text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => savePreferences(preferences)}
                className="px-5 py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-bold transition-all shadow-md cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
