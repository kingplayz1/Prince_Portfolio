import React, { useState, useEffect, useRef } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  onShowToast,
}) => {
  const { content, addInquiry } = useSiteContent();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('game');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Anti-bot honeypot
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formOpenedTimestamp = useRef<number>(Date.now());

  useEffect(() => {
    if (isOpen) {
      formOpenedTimestamp.current = Date.now();
      setErrorMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const validateEmail = (val: string) => {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val.trim());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // 1. Anti-Bot Honeypot verification
    if (honeypot.trim() !== '') {
      // Silent rejection of automated bot submission
      setIsSent(true);
      return;
    }

    // 2. Anti-Bot Submission Timing (too fast = bot scraper)
    const timeElapsed = Date.now() - formOpenedTimestamp.current;
    if (timeElapsed < 1200) {
      setErrorMessage('Rapid automated transmission detected. Please try again.');
      return;
    }

    // 3. Validation: Name
    if (name.trim().length < 2) {
      setErrorMessage('Please provide a valid name or organization.');
      return;
    }

    // 4. Validation: Email
    if (!validateEmail(email)) {
      setErrorMessage('Please provide a valid return transmission email address.');
      return;
    }

    // 5. Validation: Message
    if (message.trim().length < 10) {
      setErrorMessage('Please describe your project scope or concurrency requirements (minimum 10 characters).');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      addInquiry({
        name: name.trim(),
        email: email.trim(),
        scope,
        timeline: 'flexible',
        message: message.trim(),
        source: 'contact-modal',
      });
      setIsSubmitting(false);
      setIsSent(true);
      onShowToast(`Transmission dispatched to ${content.global.brandName}!`);
    }, 550);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setHoneypot('');
    setErrorMessage(null);
    setIsSent(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#101017] border border-white/[0.12] rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-wider font-semibold text-white">
              Encrypted Uplink · Direct Transmission
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {!isSent ? (
          <>
            <p className="text-xs text-[#94a3b8] mb-5 leading-relaxed">
              Inquiries regarding FiveM game systems, high-concurrency multiplayer architectures, full-stack web platforms, or custom Discord audio bots route directly to Prince Bhakta.
            </p>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-[#ef4444]/15 border border-[#ef4444]/30 text-xs text-[#fca5a5] flex items-center gap-2 font-mono">
                <span className="material-symbols-outlined text-sm">warning</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Invisible Honeypot Field for Spam Bot Trapping */}
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  name="website_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1">
                  Your Name / Studio / Org *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Vance · Lead Systems Architect"
                  className="w-full bg-[#08080a] rounded-xl p-3 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none placeholder:text-neutral-600 font-sans"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1">
                  Return Transmission Address (Email) *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@domain.com"
                  className="w-full bg-[#08080a] rounded-xl p-3 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none placeholder:text-neutral-600 font-sans"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1">
                  Project Discipline / Scope
                </label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="w-full bg-[#08080a] rounded-xl p-3 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none font-mono text-xs cursor-pointer"
                >
                  <option value="game" className="bg-[#101017]">Game Systems (FiveM 128-tick / HUD / Admin)</option>
                  <option value="web" className="bg-[#101017]">Web &amp; UI Applications (Next.js / React / 3D)</option>
                  <option value="backend" className="bg-[#101017]">Backend &amp; Bot Orchestration (DarkBeat / Lavalink / APIs)</option>
                  <option value="creative" className="bg-[#101017]">Motion Design &amp; Creative Direction</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1">
                  Transmission Brief / Specifications *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Outline concurrency requirements, target deadlines, or technical specs..."
                  className="w-full bg-[#08080a] rounded-xl p-3 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none placeholder:text-neutral-600 font-sans"
                ></textarea>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#94a3b8]">
                  <span className="material-symbols-outlined text-[14px] text-[#10b981]">lock</span>
                  <span>TLS 1.3 Force HTTPS</span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="font-mono text-xs text-[#94a3b8] hover:text-white uppercase tracking-wider px-3 py-2 cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 bg-white hover:bg-neutral-200 text-black font-bold text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>DISPATCHING...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[16px]">send</span>
                        <span>DISPATCH TRANSMISSION</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </>
        ) : (
          <div className="py-6 text-center space-y-3">
            <span className="material-symbols-outlined text-[#10b981] text-[48px]">
              check_circle
            </span>
            <h4 className="font-display font-bold text-xl text-white">
              Transmission Acknowledged
            </h4>
            <p className="text-xs text-[#94a3b8] max-w-sm mx-auto leading-relaxed">
              Telemetry payload received and integrity verified. Prince Bhakta will review your specifications and route a direct reply to{' '}
              <strong className="text-white">{email || 'your email'}</strong> within 24 hours.
            </p>
            <div className="pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 bg-[#181824] hover:bg-[#20202e] rounded-xl text-xs font-mono uppercase text-white border border-white/[0.08] cursor-pointer"
              >
                Close Channel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
