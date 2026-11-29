import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

interface DiscordAuthModalProps {
  onShowToast: (msg: string) => void;
}

function isSafeHttpsUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const DiscordAuthModal: React.FC<DiscordAuthModalProps> = ({ onShowToast }) => {
  const {
    isDiscordModalOpen,
    setIsDiscordModalOpen,
    discordUser,
    discordConfigured,
    discordCallbackUrl,
    discordError,
    discordLoading,
    connectWithDiscord,
    disconnectDiscord,
    refreshDiscordStatus,
  } = useSiteContent();

  if (!isDiscordModalOpen) return null;

  const handleCopyCallbackUrl = () => {
    if (!discordCallbackUrl) return;
    navigator.clipboard?.writeText(discordCallbackUrl).then(() => {
      onShowToast('Copied Discord OAuth Redirect URI');
    });
  };

  const safeAvatar =
    discordUser && isSafeHttpsUrl(discordUser.avatarUrl)
      ? discordUser.avatarUrl
      : 'https://cdn.discordapp.com/embed/avatars/0.png';

  return (
    <div
      id="discord-auth-modal"
      data-swarm-ignore="true"
      className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={() => setIsDiscordModalOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#101017] border border-white/[0.12] shadow-2xl p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#5865F2]/20 border border-[#5865F2]/40 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px] text-[#818cf8]">forum</span>
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-white tracking-tight">
                Discord Account Authentication
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                OAuth2 Identity · Identify + Email
              </p>
            </div>
          </div>

          <button
            id="discord-modal-close-btn"
            type="button"
            onClick={() => setIsDiscordModalOpen(false)}
            aria-label="Close Discord login modal"
            className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {discordUser ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#08080e] border border-[#5865F2]/35 flex items-center gap-3.5">
              <img
                src={safeAvatar}
                alt={discordUser.username}
                className="w-12 h-12 rounded-full border border-[#5865F2]/60 object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-white truncate">
                    {discordUser.globalName || discordUser.username}
                  </span>
                  {discordUser.verified && (
                    <span className="px-1.5 py-0.5 rounded bg-[#10b981]/15 border border-[#10b981]/30 font-mono text-[9px] uppercase text-[#10b981]">
                      Verified
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-[#818cf8] truncate">
                  @{discordUser.username}
                </div>
                {discordUser.email && (
                  <div className="font-mono text-[11px] text-[#94a3b8] truncate mt-0.5">
                    {discordUser.email}
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#141420] border border-white/[0.06] font-mono text-[11px] text-[#94a3b8] flex items-center justify-between">
              <span>Discord Snowflake ID</span>
              <span className="text-white tabular-nums">{discordUser.id}</span>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                id="discord-signout-btn"
                type="button"
                onClick={async () => {
                  await disconnectDiscord(onShowToast);
                  setIsDiscordModalOpen(false);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-300 font-mono text-xs uppercase font-bold tracking-wider transition-colors cursor-pointer"
              >
                Logout Discord
              </button>
              <button
                type="button"
                onClick={() => setIsDiscordModalOpen(false)}
                className="py-2.5 px-4 rounded-xl bg-white hover:bg-[#38bdf8] text-black font-mono text-xs uppercase font-bold tracking-wider transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-[#cbd5e1] leading-relaxed">
              Sign in with your verified Discord account via OAuth2 to authenticate community sessions and pre-fill inquiry details.
            </p>

            {discordError && (
              <div
                id="discord-oauth-error"
                role="alert"
                className="p-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono text-red-300"
              >
                {discordError}
              </div>
            )}

            {!discordConfigured ? (
              <div
                id="discord-setup-guide"
                className="p-4 rounded-xl bg-[#0b0b12] border border-[#38bdf8]/30 space-y-3 text-xs"
              >
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#38bdf8] font-semibold">
                  Server Credentials Setup Needed
                </div>
                <p className="text-[#94a3b8] leading-relaxed">
                  Add <code className="px-1 py-0.5 rounded bg-black/50 text-white font-mono">DISCORD_CLIENT_ID</code> and{' '}
                  <code className="px-1 py-0.5 rounded bg-black/50 text-white font-mono">DISCORD_CLIENT_SECRET</code> in AI Studio Secrets, and register this Redirect URI in the Discord Developer Portal:
                </p>

                <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#141420] border border-white/[0.08]">
                  <code className="font-mono text-[11px] text-[#38bdf8] truncate">
                    {discordCallbackUrl}
                  </code>
                  <button
                    id="discord-copy-redirect-btn"
                    type="button"
                    onClick={handleCopyCallbackUrl}
                    className="px-2 py-1 rounded bg-[#1d1d2e] hover:bg-[#2a2a42] text-white font-mono text-[10px] shrink-0 cursor-pointer"
                  >
                    Copy
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <a
                    href="https://discord.com/developers/applications"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-[#818cf8] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Discord Developer Portal</span>
                    <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void refreshDiscordStatus()}
                    className="px-2.5 py-1 rounded bg-[#141420] hover:bg-[#1e1e30] border border-white/[0.08] font-mono text-[10px] text-[#cbd5e1] hover:text-white cursor-pointer"
                  >
                    Re-check Server
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-[#08080e] border border-white/[0.08] flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[#94a3b8]">Redirect URI Active</span>
                <button
                  type="button"
                  onClick={handleCopyCallbackUrl}
                  className="text-[#38bdf8] hover:underline truncate max-w-[230px] cursor-pointer"
                  title={discordCallbackUrl}
                >
                  Copy Callback URL
                </button>
              </div>
            )}

            <button
              id="discord-oauth-connect-btn"
              type="button"
              disabled={discordLoading}
              onClick={() => void connectWithDiscord(onShowToast)}
              className="w-full py-3 px-4 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-[#5865F2]/25"
            >
              <span className="material-symbols-outlined text-[17px]">
                {discordLoading ? 'sync' : 'login'}
              </span>
              <span>
                {discordLoading ? 'Waiting for Discord...' : 'Continue with Discord'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
