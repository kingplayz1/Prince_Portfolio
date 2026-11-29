import React from 'react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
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
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
            <div>
              <h2 className="font-display font-bold text-lg text-white">Privacy Policy</h2>
              <span className="font-mono text-[11px] text-[#94a3b8]">Effective Date: October 2026 · Revision 2.4</span>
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
            <h3 className="font-display font-semibold text-white text-base">1. Zero-Tracker Commitment</h3>
            <p className="text-xs text-[#94a3b8]">
              Prince Bhakta ("PRINCE // DEV.SYS") operates under an engineering-first philosophy. We do not sell, rent, monetize, or broker personal user records to third-party ad networks, data brokers, or marketing aggregates.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">2. Telemetry &amp; Anonymous Performance Data</h3>
            <p className="text-xs text-[#94a3b8]">
              When using the real-time node explorer and system probe utilities, synthetic ping latency and round-trip times are measured client-side. No identifiable hardware fingerprints, geolocation coordinates, or IP logs are retained on persistent backend servers.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">3. Direct Transmission Inquiries</h3>
            <p className="text-xs text-[#94a3b8]">
              Information transmitted via the direct contact protocol (Name, Email, Scope, Message) is utilized strictly for direct communication and engineering project coordination. We enforce anti-spam filters and cryptographic transport layer security (TLS 1.3 / Force HTTPS).
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">4. Storage &amp; Cookies</h3>
            <p className="text-xs text-[#94a3b8]">
              This portfolio uses browser <code className="text-[#818cf8] bg-[#181824] px-1.5 py-0.5 rounded">localStorage</code> solely to remember UI preferences (such as audio volume, theme overrides, and cookie dismissal tokens). You can flush or inspect these anytime in your browser settings.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display font-semibold text-white text-base">5. Force HTTPS &amp; Security</h3>
            <p className="text-xs text-[#94a3b8]">
              All communication channels enforce HTTP Strict Transport Security (HSTS) and Content Security Policy upgrades. No secrets, credentials, or private repository access tokens are exposed on the client bundle.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-[#0d0d14] flex items-center justify-between font-mono text-xs">
          <span className="text-[#94a3b8]">ISO/IEC 27001 Aligned Protocol</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#818cf8] hover:bg-white text-black font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Acknowledge &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
