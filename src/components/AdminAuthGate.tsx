import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  AdminAuthStatusResponse,
  fetchAdminAuthStatus,
} from '../services/discordAuthService';

interface AdminAuthGateProps {
  brandName: string;
  onBackToSite: () => void;
  onShowToast?: (msg: string) => void;
  mode?: 'page' | 'drawer';
  children: React.ReactNode;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  brandName,
  onBackToSite,
  onShowToast,
  mode = 'page',
  children,
}) => {
  const {
    adminToken,
    setAdminToken,
    discordToken,
    discordUser,
    discordConfigured,
    discordCallbackUrl,
    discordError,
    discordLoading,
    connectWithDiscord,
    disconnectDiscord,
    unlockAdminWithDiscord,
    refreshDiscordStatus,
  } = useSiteContent();

  const [status, setStatus] = useState<AdminAuthStatusResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  // Prevents repeated auto-exchange attempts when a logged-in Discord account is denied admin access
  const attemptedDiscordIdRef = useRef<string | null>(null);

  const checkAuthStatus = useCallback(async () => {
    setIsChecking(true);
    try {
      const data = await fetchAdminAuthStatus(adminToken);
      setStatus(data);
      if (adminToken && !data.authenticated) {
        setAdminToken(null);
      }
    } catch {
      setStatus({
        authMode: 'discord',
        discordConfigured: false,
        allowlistConfigured: false,
        claimedAdminUsername: null,
        authenticated: false,
        adminUser: null,
      });
      setErrorMsg('Unable to reach backend verification service. Ensure the app server is running.');
    } finally {
      setIsChecking(false);
    }
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  useEffect(() => {
    if (!discordUser) {
      attemptedDiscordIdRef.current = null;
    }
  }, [discordUser]);

  const handleAuthorizeCurrentDiscord = useCallback(async () => {
    if (!discordToken || !discordUser) return;
    setIsAuthorizing(true);
    setErrorMsg(null);
    const result = await unlockAdminWithDiscord(discordToken);
    setIsAuthorizing(false);
    if (!result.ok) {
      setErrorMsg(result.error || 'Discord account is not authorized for Admin access.');
      return;
    }
    setStatus((prev) =>
      prev
        ? { ...prev, authenticated: true, adminUser: discordUser }
        : {
            authMode: 'discord',
            discordConfigured: true,
            allowlistConfigured: false,
            claimedAdminUsername: discordUser.username,
            authenticated: true,
            adminUser: discordUser,
          }
    );
    onShowToast?.(`Admin unlocked via @${discordUser.username}`);
  }, [discordToken, discordUser, unlockAdminWithDiscord, onShowToast]);

  // Automatically promote newly signed-in Discord session to Admin when authorized
  useEffect(() => {
    if (
      !isChecking &&
      !adminToken &&
      discordToken &&
      discordUser &&
      !isAuthorizing &&
      attemptedDiscordIdRef.current !== discordUser.id
    ) {
      attemptedDiscordIdRef.current = discordUser.id;
      void handleAuthorizeCurrentDiscord();
    }
  }, [
    isChecking,
    adminToken,
    discordToken,
    discordUser,
    isAuthorizing,
    handleAuthorizeCurrentDiscord,
  ]);

  if (adminToken && status?.authenticated) {
    return <>{children}</>;
  }

  const handleCopyCallbackUrl = () => {
    if (!discordCallbackUrl) return;
    navigator.clipboard?.writeText(discordCallbackUrl).then(() => {
      onShowToast?.('Copied Discord OAuth Redirect URI');
    });
  };

  const handleCopyDiscordId = () => {
    if (!discordUser?.id) return;
    navigator.clipboard?.writeText(discordUser.id).then(() => {
      onShowToast?.('Copied Discord Snowflake ID');
    });
  };

  const containerClass =
    mode === 'drawer'
      ? 'flex-1 w-full bg-[#08080e] text-neutral-100 flex items-center justify-center p-5 overflow-y-auto'
      : 'min-h-screen w-full bg-[#09090d] text-neutral-100 flex items-center justify-center p-6';

  const cardClass =
    mode === 'drawer'
      ? 'w-full rounded-2xl bg-[#0e0e16] border border-white/[0.1] p-5 space-y-5'
      : 'w-full max-w-md rounded-2xl bg-[#0e0e16] border border-white/[0.1] shadow-2xl p-6 sm:p-8 space-y-6';

  return (
    <div id="admin-login-screen" data-swarm-ignore="true" className={containerClass}>
      <div className={cardClass}>
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-[#5865F2] text-xl shrink-0">
              shield_lock
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-white tracking-tight truncate">
                {brandName} Admin Gate
              </h1>
              <p className="font-mono text-[11px] text-[#94a3b8] truncate">
                {isChecking
                  ? 'Verifying Discord Admin session...'
                  : 'Discord OAuth2 Owner Authentication'}
              </p>
            </div>
          </div>

          {mode === 'page' && (
            <button
              type="button"
              onClick={onBackToSite}
              className="px-2.5 py-1 rounded-lg bg-[#161624] hover:bg-[#1f1f30] border border-white/[0.08] text-xs font-mono text-[#cbd5e1] hover:text-white cursor-pointer transition-colors shrink-0"
            >
              Portfolio
            </button>
          )}
        </div>

        {isChecking ? (
          <div className="py-8 text-center font-mono text-xs text-[#94a3b8]">
            Checking Discord authorization policy...
          </div>
        ) : (
          <div className="space-y-4">
            {!discordUser ? (
              <>
                <div className="p-3.5 rounded-xl bg-[#141420] border border-white/[0.08] text-xs text-[#cbd5e1] leading-relaxed">
                  Sign in with your Discord account to authenticate and manage live site content
                  {status?.claimedAdminUsername
                    ? ` (runtime owner: @${status.claimedAdminUsername})`
                    : '.'}
                </div>

                {!discordConfigured && (
                  <div
                    id="admin-discord-setup-guide"
                    className="p-4 rounded-xl bg-[#0b0b12] border border-[#38bdf8]/30 space-y-3 text-xs"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#38bdf8] font-semibold">
                      Discord OAuth2 Setup Needed
                    </div>
                    <p className="text-[#94a3b8] leading-relaxed">
                      Set <code className="px-1 py-0.5 rounded bg-black/50 text-white font-mono">DISCORD_CLIENT_ID</code> and{' '}
                      <code className="px-1 py-0.5 rounded bg-black/50 text-white font-mono">DISCORD_CLIENT_SECRET</code> in AI Studio Secrets and add this Redirect URI in Discord Developer Portal:
                    </p>
                    <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#141420] border border-white/[0.08]">
                      <code className="font-mono text-[10px] text-[#38bdf8] truncate">
                        {discordCallbackUrl}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyCallbackUrl}
                        className="px-2 py-1 rounded bg-[#1d1d2e] hover:bg-[#2a2a42] text-white font-mono text-[10px] shrink-0 cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href="https://discord.com/developers/applications"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] text-[#818cf8] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Developer Portal</span>
                        <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          void refreshDiscordStatus();
                          void checkAuthStatus();
                        }}
                        className="px-2.5 py-1 rounded bg-[#141420] hover:bg-[#1e1e30] border border-white/[0.08] font-mono text-[10px] text-[#cbd5e1] cursor-pointer"
                      >
                        Re-check
                      </button>
                    </div>
                  </div>
                )}

                {(errorMsg || discordError) && (
                  <div
                    id="admin-auth-error"
                    role="alert"
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono text-red-300"
                  >
                    {errorMsg || discordError}
                  </div>
                )}

                <button
                  id="admin-discord-login-btn"
                  type="button"
                  disabled={discordLoading || isAuthorizing}
                  onClick={() => void connectWithDiscord(onShowToast)}
                  className="w-full py-3 px-4 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-[#5865F2]/25"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {discordLoading || isAuthorizing ? 'sync' : 'login'}
                  </span>
                  <span>
                    {discordLoading
                      ? 'Waiting for Discord...'
                      : isAuthorizing
                      ? 'Authorizing Admin...'
                      : 'Login with Discord to Unlock Admin'}
                  </span>
                </button>
              </>
            ) : (
              <>
                <div className="p-4 rounded-xl bg-[#08080e] border border-[#5865F2]/40 flex items-center gap-3">
                  <img
                    src={discordUser.avatarUrl}
                    alt={discordUser.username}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full border border-[#5865F2]/60 object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-sm text-white truncate">
                      {discordUser.globalName || discordUser.username}
                    </div>
                    <div className="font-mono text-xs text-[#818cf8] truncate">
                      @{discordUser.username}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyDiscordId}
                      className="font-mono text-[10px] text-[#94a3b8] hover:text-[#38bdf8] cursor-pointer mt-0.5 inline-flex items-center gap-1"
                    >
                      <span>ID: {discordUser.id}</span>
                      <span className="material-symbols-outlined text-[11px]">content_copy</span>
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    id="admin-auth-error"
                    role="alert"
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs font-mono text-red-300"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    id="admin-discord-login-btn"
                    type="button"
                    disabled={isAuthorizing}
                    onClick={() => void handleAuthorizeCurrentDiscord()}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isAuthorizing ? 'sync' : 'verified_user'}
                    </span>
                    <span>{isAuthorizing ? 'Verifying...' : 'Unlock Admin'}</span>
                  </button>

                  <button
                    id="admin-discord-switch-btn"
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      void disconnectDiscord(onShowToast);
                    }}
                    className="py-2.5 px-4 rounded-xl bg-[#161624] hover:bg-white/[0.1] border border-white/[0.1] text-[#cbd5e1] hover:text-white font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Switch Account
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
