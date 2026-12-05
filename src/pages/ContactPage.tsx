import React, { useEffect, useRef, useState } from 'react';
import { NavPage } from '../types';
import { useSiteContent } from '../context/SiteContentContext';

interface ContactPageProps {
  onNavigate: (page: NavPage) => void;
  onShowToast: (msg: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onNavigate,
  onShowToast,
}) => {
  const { content, addInquiry, discordUser, setIsDiscordModalOpen } = useSiteContent();
  const { contactPage } = content;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('game');
  const [timeline, setTimeline] = useState('2-weeks');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pageOpenedTimestamp = useRef<number>(Date.now());

  useEffect(() => {
    pageOpenedTimestamp.current = Date.now();
  }, []);

  const validateEmail = (val: string) =>
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val.trim());

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(contactPage.email).then(() => {
      onShowToast(`Copied ${contactPage.email} to clipboard`);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (honeypot.trim() !== '') {
      setIsSent(true);
      return;
    }

    if (Date.now() - pageOpenedTimestamp.current < 350) {
      setErrorMessage('Please pause briefly before submitting your brief.');
      return;
    }

    if (name.trim().length < 2) {
      setErrorMessage('Please provide a valid name or organization.');
      return;
    }

    if (!validateEmail(email)) {
      setErrorMessage('Please provide a valid return email address.');
      return;
    }

    if (message.trim().length < 10) {
      setErrorMessage('Please outline your project scope or requirements (minimum 10 characters).');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      addInquiry({
        name: name.trim(),
        email: email.trim(),
        scope,
        timeline,
        message: message.trim(),
        source: 'contact-page',
      });
      setIsSubmitting(false);
      setIsSent(true);
      onShowToast('Inquiry sent and logged to Admin Inquiries Inbox.');
    }, 350);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setHoneypot('');
    setErrorMessage(null);
    setIsSent(false);
  };

  return (
    <div id="contact-page-root" className="w-full bg-[#08080a] text-[#f4f4f2] min-h-[calc(100vh-4rem)]">
      {/* Section 1: Contact Header & Direct Channels + Inquiry Form */}
      <section
        id="contact-hero-section"
        data-section-title="01. Direct Contact"
        data-swarm-landmark="Contact"
        className="w-full border-b border-white/[0.08] py-14 md:py-20 scroll-mt-16"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col gap-12">
          {/* Top Breadcrumb + Title */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.08] pb-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 mb-3">
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#94a3b8] hover:text-white transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">arrow_back</span>
                  <span>{contactPage.backLabel}</span>
                </button>
                <span className="text-neutral-600 font-mono text-xs">/</span>
                <span className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                  {contactPage.breadcrumbLabel}
                </span>
              </div>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl text-white uppercase tracking-tight leading-[1.04]">
                {contactPage.heading}
              </h1>
              <p className="text-[#94a3b8] text-sm sm:text-base mt-3 leading-relaxed max-w-2xl">
                {contactPage.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[#94a3b8] shrink-0">
              <span>{contactPage.slaBadge}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#10b981] font-semibold">{contactPage.slotsBadge}</span>
            </div>
          </div>

          {/* 2-Column Main Split: Channels (left) & Interactive Form (right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Direct Channels & Capabilities */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="rounded-2xl bg-[#101017] border border-white/[0.08] p-6 sm:p-7 flex flex-col gap-6">
                <div>
                  <span className="font-mono text-xs text-[#38bdf8] uppercase tracking-wider">
                    {contactPage.channelsEyebrow}
                  </span>
                  <h2 className="font-display font-bold text-2xl text-white mt-1">
                    {contactPage.channelsHeading}
                  </h2>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="p-4 rounded-xl bg-[#08080c] border border-white/[0.08] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] text-[#94a3b8] uppercase">Primary Email</div>
                      <a
                        href={`mailto:${contactPage.email}`}
                        className="font-mono text-sm text-white hover:text-[#38bdf8] transition-colors truncate block mt-0.5"
                      >
                        {contactPage.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="px-3 py-1.5 rounded-lg bg-[#161622] hover:bg-[#1e1e30] border border-white/[0.08] font-mono text-xs text-[#cbd5e1] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Copy
                    </button>
                  </div>

                  <a
                    href={contactPage.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-[#08080c] border border-white/[0.08] hover:border-[#38bdf8]/50 transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="font-mono text-[11px] text-[#94a3b8] uppercase">GitHub</div>
                      <div className="font-mono text-sm text-white group-hover:text-[#38bdf8] transition-colors mt-0.5">
                        {contactPage.githubDisplay}
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-[#94a3b8] group-hover:text-[#38bdf8]">
                      arrow_outward
                    </span>
                  </a>

                  <a
                    href={contactPage.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onShowToast(`Discord Handle: ${contactPage.discordDisplay}`)}
                    className="p-4 rounded-xl bg-[#08080c] border border-white/[0.08] hover:border-[#818cf8]/50 transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="font-mono text-[11px] text-[#94a3b8] uppercase">Discord</div>
                      <div className="font-mono text-sm text-white group-hover:text-[#818cf8] transition-colors mt-0.5">
                        {contactPage.discordDisplay}
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-[#94a3b8] group-hover:text-[#818cf8]">
                      forum
                    </span>
                  </a>

                  <a
                    href={contactPage.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-[#08080c] border border-white/[0.08] hover:border-red-400/50 transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <div className="font-mono text-[11px] text-[#94a3b8] uppercase">YouTube Studio</div>
                      <div className="font-mono text-sm text-white group-hover:text-red-400 transition-colors mt-0.5">
                        {contactPage.youtubeDisplay}
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[18px] text-[#94a3b8] group-hover:text-red-400">
                      smart_display
                    </span>
                  </a>
                </div>
              </div>

              <div className="rounded-2xl bg-[#101017] border border-white/[0.08] p-6 sm:p-7 grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[11px] text-[#94a3b8] uppercase">Timezone</div>
                  <div className="font-mono text-sm text-white font-semibold mt-1 tabular-nums">
                    {contactPage.timezone}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#94a3b8] uppercase">Location</div>
                  <div className="font-mono text-sm text-white font-semibold mt-1">
                    {contactPage.location}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#94a3b8] uppercase">Systems Shipped</div>
                  <div className="font-mono text-sm text-white font-semibold mt-1 tabular-nums">
                    {contactPage.systemsShipped}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#94a3b8] uppercase">Verification</div>
                  <div className="font-mono text-sm text-[#10b981] font-semibold mt-1">
                    {contactPage.verificationText}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Project Brief Form */}
            <div className="lg:col-span-7 rounded-2xl bg-[#101017] border border-white/[0.08] p-6 sm:p-8 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
                <div>
                  <span className="font-mono text-xs text-[#818cf8] uppercase tracking-wider">
                    {contactPage.formEyebrow}
                  </span>
                  <h2 className="font-display font-bold text-2xl text-white mt-0.5">
                    {contactPage.formHeading}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#94a3b8]">{contactPage.formRoutingText}</span>
              </div>

              {!isSent ? (
                <>
                  <div
                    id="contact-discord-verify-bar"
                    className="mb-5 p-4 rounded-xl bg-gradient-to-r from-[#08080c] to-[#0d0d14] border border-[#5865F2]/20 flex flex-wrap items-center justify-between gap-3 relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#5865F2]/5 via-transparent to-transparent" />
                    {discordUser ? (
                      <>
                        <div className="flex items-center gap-3 min-w-0 relative z-10">
                          <div className="relative shrink-0">
                            <img
                              src={discordUser.avatarUrl}
                              alt={discordUser.username}
                              className="w-8 h-8 rounded-full border-2 border-[#5865F2]/60 object-cover shadow-[0_0_12px_rgba(88,101,242,0.3)]"
                            />
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#5865F2] border-2 border-[#08080c]" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-mono text-xs text-[#94a3b8] uppercase tracking-wider mb-0.5">
                              Discord Verified
                            </div>
                            <div className="font-mono text-sm text-white truncate flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[14px] text-[#5865F2]">verified</span>
                              <span className="text-[#818cf8]">@{discordUser.username}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!name.trim()) {
                              setName(discordUser.globalName || discordUser.username);
                            }
                            if (!email.trim() && discordUser.email) {
                              setEmail(discordUser.email);
                            }
                            onShowToast('Populated brief fields from Discord profile');
                          }}
                          className="px-4 py-1.5 rounded-lg bg-[#5865F2]/15 hover:bg-[#5865F2]/25 border border-[#5865F2]/40 font-mono text-[11px] text-white cursor-pointer transition-all shrink-0 relative z-10 hover:shadow-[0_0_15px_rgba(88,101,242,0.2)]"
                        >
                          <span className="material-symbols-outlined text-[13px] mr-1.5">person_add</span>
                          Use Discord Profile
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5 relative z-10">
                          <span className="w-6 h-6 rounded-full bg-[#5865F2]/15 border border-[#5865F2]/30 flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-[18px] text-[#5865F2]">badge</span>
                          </span>
                          <span className="font-mono text-xs text-[#94a3b8] hidden sm:inline">
                            Verify your Discord handle to auto-fill the brief
                          </span>
                        </div>
                        <button
                          id="contact-discord-signin-btn"
                          type="button"
                          onClick={() => setIsDiscordModalOpen(true)}
                          className="px-4 py-1.5 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] text-white font-mono text-[11px] font-semibold cursor-pointer transition-all shrink-0 relative z-10 shadow-[0_0_15px_rgba(88,101,242,0.3)] hover:shadow-[0_0_25px_rgba(88,101,242,0.5)] flex items-center gap-2"
                        >
                          <span className="material-symbols-outlined text-[14px]">login</span>
                          <span>Sign In with Discord</span>
                        </button>
                      </>
                    )}
                  </div>

                  {errorMessage && (
                    <div className="mb-5 p-3.5 rounded-xl bg-[#ef4444]/15 border border-[#ef4444]/30 text-xs text-[#fca5a5] flex items-center gap-2 font-mono">
                      <span className="material-symbols-outlined text-sm">warning</span>
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-page-name"
                          className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1.5"
                        >
                          Your Name / Organization *
                        </label>
                        <input
                          id="contact-page-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Vance · Studio Lead"
                          className="w-full bg-[#08080c] rounded-xl px-4 py-3 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none placeholder:text-neutral-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-page-email"
                          className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1.5"
                        >
                          Return Email Address *
                        </label>
                        <input
                          id="contact-page-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@studio.com"
                          className="w-full bg-[#08080c] rounded-xl px-4 py-3 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none placeholder:text-neutral-600"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-page-scope"
                          className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1.5"
                        >
                          Discipline / Scope
                        </label>
                        <select
                          id="contact-page-scope"
                          value={scope}
                          onChange={(e) => setScope(e.target.value)}
                          className="w-full bg-[#08080c] rounded-xl px-4 py-3 text-xs font-mono text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none cursor-pointer"
                        >
                          <option value="game" className="bg-[#101017]">
                            Game Systems (FiveM 128-tick / HUD / Admin)
                          </option>
                          <option value="web" className="bg-[#101017]">
                            Web &amp; UI Applications (React / Next.js / 3D)
                          </option>
                          <option value="backend" className="bg-[#101017]">
                            Backend &amp; Bot Clusters (Lavalink / APIs)
                          </option>
                          <option value="creative" className="bg-[#101017]">
                            Motion Design &amp; Video Editing
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-page-timeline"
                          className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1.5"
                        >
                          Target Timeline
                        </label>
                        <select
                          id="contact-page-timeline"
                          value={timeline}
                          onChange={(e) => setTimeline(e.target.value)}
                          className="w-full bg-[#08080c] rounded-xl px-4 py-3 text-xs font-mono text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none cursor-pointer"
                        >
                          <option value="48-hour" className="bg-[#101017]">
                            48-Hour Diagnostic / Audit
                          </option>
                          <option value="2-weeks" className="bg-[#101017]">
                            2-Week Build Sprint
                          </option>
                          <option value="monthly" className="bg-[#101017]">
                            Ongoing Monthly Retainer
                          </option>
                          <option value="flexible" className="bg-[#101017]">
                            Flexible / Exploratory
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-page-message"
                        className="block font-mono text-[11px] text-[#94a3b8] uppercase mb-1.5"
                      >
                        Project Specifications &amp; Goals *
                      </label>
                      <textarea
                        id="contact-page-message"
                        required
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe your stack, target player/user concurrency, deliverables, or creative direction..."
                        className="w-full bg-[#08080c] rounded-xl p-4 text-sm text-white border border-white/[0.08] focus:border-[#818cf8] focus:outline-none placeholder:text-neutral-600"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/[0.08]">
                      <span className="font-mono text-xs text-[#94a3b8] flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[15px] text-[#10b981]">
                          lock
                        </span>
                        <span>Direct Encrypted Channel</span>
                      </span>

                      <button
                        id="contact-page-submit-btn"
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 rounded-xl bg-white hover:bg-[#818cf8] text-black hover:text-white font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            <span>Sending Inquiry...</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[16px]">send</span>
                            <span>{contactPage.submitButtonText}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="py-10 text-center space-y-4">
                  <span className="material-symbols-outlined text-[#10b981] text-[52px]">
                    check_circle
                  </span>
                  <h3 className="font-display font-bold text-2xl text-white">
                    {contactPage.successTitle}
                  </h3>
                  <p className="text-sm text-[#94a3b8] max-w-md mx-auto leading-relaxed">
                    {contactPage.successMessage} (<strong className="text-white">{name}</strong> ·{' '}
                    <strong className="text-white">{email}</strong>)
                  </p>
                  <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-5 py-2.5 rounded-xl bg-[#181824] hover:bg-[#222232] text-white font-mono text-xs uppercase border border-white/[0.08] cursor-pointer transition-colors"
                    >
                      Send Another Message
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('home')}
                      className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#818cf8] text-black hover:text-white font-mono text-xs uppercase font-bold cursor-pointer transition-colors"
                    >
                      Return to Portfolio
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
