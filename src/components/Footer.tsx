import React from 'react';
import { NavPage } from '../types';
import { ConstructionStage } from '../types/cursorBuilder';
import { useSiteContent } from '../context/SiteContentContext';

interface FooterProps {
  onShowToast: (msg: string) => void;
  onNavigate?: (page: NavPage) => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenCookies?: () => void;
  constructionStage?: ConstructionStage;
}

export const Footer: React.FC<FooterProps> = ({
  onShowToast,
  onNavigate,
  onOpenPrivacy,
  onOpenTerms,
  onOpenCookies,
  constructionStage,
}) => {
  const { content } = useSiteContent();
  const { footer } = content.global;

  return (
    <footer
      id="footer"
      data-landmark="footer"
      data-swarm-landmark="Footer"
      data-section-title="11. Footer"
      data-construct="pending"
      data-construct-type="glass"
      className={`mt-auto w-full flex flex-col justify-between bg-[#08080c] border-t pt-14 pb-32 lg:pb-16 relative overflow-x-clip scroll-mt-16 transition-all duration-500 shrink-0 ${
        constructionStage === 'stage07_footer' ||
        constructionStage === 'stage_verification'
          ? 'border-[#06b6d4] shadow-[0_0_60px_rgba(6,182,212,0.25)] construction-wireframe-active'
          : 'border-white/[0.08]'
      }`}
    >
      {/* Subtle background cyber grid */}
      <div className="absolute inset-0 bg-grid-cyber opacity-15 pointer-events-none" />

      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 flex-1 flex flex-col justify-between gap-10 relative z-20 pointer-events-auto">
        {/* Monolithic Watermark Brand Name */}
        <div id="footer-watermark-brand" data-construct="pending" data-construct-type="text" className="w-full select-none pointer-events-none overflow-hidden relative">
          <div className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl uppercase font-black text-white/[0.04] tracking-tighter whitespace-nowrap leading-none transition-opacity duration-300">
            {footer.watermarkText}
          </div>
        </div>

        {/* 4-Column Middle Navigation & Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-white/[0.08] text-xs font-mono">
          {/* Col 1: System Node Info & Swarm Trigger */}
          <div id="footer-col-node" data-construct="pending" data-construct-type="glass" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#818cf8]" />
              <span className="text-white font-bold uppercase tracking-wider text-sm">
                {footer.nodeTitle}
              </span>
            </div>
            <p className="text-[#94a3b8] font-sans text-xs leading-relaxed">
              {footer.nodeDescription}
            </p>
            <div className="flex items-center gap-2 text-[11px] text-[#10b981] pt-1 font-mono">
              <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              <span>{footer.nodeStatus}</span>
            </div>

            {/* Quick Swarm Rebuild Action */}
            <div className="pt-2">
              <button
                id="footer-rebuild-btn"
                data-construct="pending"
                data-construct-type="button"
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('devsys:replay-construction'));
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#141424] hover:bg-[#1e1e36] text-[#38bdf8] border border-[#38bdf8]/30 font-mono text-xs transition-all cursor-pointer shadow-sm group"
                title="Wipe page to blank canvas and rebuild with multiplayer swarm (Alt+Shift+S)"
              >
                <span className="material-symbols-outlined text-[16px] group-hover:rotate-180 transition-transform duration-500">
                  auto_mode
                </span>
                <span className="font-semibold">{content.global.nav.swarmLabel}</span>
                <span className="text-[9px] px-1 py-0.2 rounded bg-black/60 text-neutral-400 font-sans border border-white/5">
                  ⌥⇧S
                </span>
              </button>
            </div>
          </div>

          {/* Col 2: Direct Repositories */}
          <div id="footer-col-repos" data-construct="pending" data-construct-type="glass" className="flex flex-col gap-2.5">
            <span className="text-white font-bold uppercase tracking-wider text-[11px] text-neutral-300 pb-1 border-b border-white/[0.04]">
              {footer.reposHeading}
            </span>
            {footer.repoLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onShowToast(`Opening ${link.label}...`)}
                className="text-[#94a3b8] hover:text-[#38bdf8] transition-colors flex items-center gap-1.5 group"
              >
                <span className="material-symbols-outlined text-[13px] text-neutral-500 group-hover:text-[#38bdf8]">
                  arrow_outward
                </span>
                <span>{link.label}</span>
              </a>
            ))}
          </div>

          {/* Col 3: Live Deployments */}
          <div id="footer-col-deployments" data-construct="pending" data-construct-type="glass" className="flex flex-col gap-2.5">
            <span className="text-white font-bold uppercase tracking-wider text-[11px] text-neutral-300 pb-1 border-b border-white/[0.04]">
              {footer.deploymentsHeading}
            </span>
            {footer.deploymentLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onShowToast(`Opening ${link.label}...`)}
                className="text-[#94a3b8] hover:text-[#c084fc] transition-colors flex items-center gap-1.5 group"
              >
                <span className="material-symbols-outlined text-[13px] text-neutral-500 group-hover:text-[#c084fc]">
                  public
                </span>
                <span>{link.label}</span>
              </a>
            ))}
          </div>

          {/* Col 4: Security, SpeedTest, Admin & Legal */}
          <div id="footer-col-legal" data-construct="pending" data-construct-type="glass" className="flex flex-col gap-2.5">
            <span className="text-white font-bold uppercase tracking-wider text-[11px] text-neutral-300 pb-1 border-b border-white/[0.04]">
              {footer.legalHeading}
            </span>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-left text-[#94a3b8] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[13px] text-neutral-500">lock</span>
              <span>Privacy Policy</span>
            </button>
            <button
              type="button"
              onClick={onOpenTerms}
              className="text-left text-[#94a3b8] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[13px] text-neutral-500">gavel</span>
              <span>Terms &amp; Conditions</span>
            </button>
            <button
              type="button"
              onClick={onOpenCookies}
              className="text-left text-[#94a3b8] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[13px] text-neutral-500">cookie</span>
              <span>Cookie Preferences</span>
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('speedtest')}
                className="text-left text-[#38bdf8] hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 font-semibold pt-1"
              >
                <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">speed</span>
                <span>{footer.speedtestLinkText}</span>
              </button>
            )}
            <div className="text-[10px] text-neutral-500 pt-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
              <span>{footer.securityBadgeText}</span>
            </div>
          </div>
        </div>

        {/* Bottom Strip: Identity, Social Handles & Copyright */}
        <div id="footer-bottom-strip" data-construct="pending" data-construct-type="outline" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pt-2">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs uppercase tracking-wider text-white font-semibold flex items-center gap-2">
              <span>{footer.bottomIdentity}</span>
              <span className="text-[10px] text-[#818cf8] font-normal">{footer.bottomTag}</span>
            </span>
            <span className="text-xs text-[#94a3b8]">
              {footer.bottomRole}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-[#94a3b8]">
            <a
              href={footer.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onShowToast('Navigating to GitHub repository...')}
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              <span>GitHub</span>
              <span className="text-neutral-500">{footer.githubHandle}</span>
            </a>
            <a
              href={footer.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onShowToast(`Opening YouTube ${footer.youtubeHandle}...`)}
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              <span>YouTube</span>
              <span className="text-neutral-500">{footer.youtubeHandle}</span>
            </a>
            <a
              href={footer.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onShowToast(`Discord tag: ${footer.discordHandle}`)}
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              <span>Discord</span>
              <span className="text-neutral-500">{footer.discordHandle}</span>
            </a>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1 text-[11px] font-mono text-[#94a3b8]">
            <span>{footer.editionText}</span>
            <span>{footer.copyrightText}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
