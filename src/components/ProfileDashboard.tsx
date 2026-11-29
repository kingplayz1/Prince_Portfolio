import React, { useCallback, useEffect, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  AdminProfileResponse,
  fetchAdminProfile,
} from '../services/discordAuthService';

interface ProfileDashboardProps {
  compact?: boolean;
  onShowToast?: (msg: string) => void;
}

function isSafeAvatarUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const ProfileDashboard: React.FC<ProfileDashboardProps> = ({
  compact = true,
  onShowToast,
}) => {
  const { adminToken, discordUser } = useSiteContent();
  const [profile, setProfile] = useState<AdminProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminProfile(adminToken);
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch Discord profile.');
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const activeUser = profile || (discordUser
    ? {
        ...discordUser,
        role: 'Site Administrator',
        guildRoles: [] as string[],
        authMode: 'claimed' as const,
      }
    : null);

  if (!adminToken || !activeUser) {
    return null;
  }

  const safeAvatar = isSafeAvatarUrl(activeUser.avatarUrl)
    ? activeUser.avatarUrl
    : 'https://cdn.discordapp.com/embed/avatars/0.png';

  const handleCopyId = () => {
    navigator.clipboard?.writeText(activeUser.id).then(() => {
      onShowToast?.('Copied Discord Snowflake ID');
    });
  };

  return (
    <section
      id="admin-profile-dashboard"
      aria-label="Authenticated Discord Profile Dashboard"
      className={`${
        compact
          ? 'px-4 py-3 bg-[#0a0a12] border-b border-white/[0.08]'
          : 'p-5 rounded-xl bg-[#0e0e16] border border-white/[0.08]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            id="profile-dashboard-avatar"
            src={safeAvatar}
            alt={activeUser.username}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full border border-[#5865F2]/60 object-cover shrink-0 bg-[#141422]"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                id="profile-dashboard-displayname"
                className="font-display font-bold text-sm text-white truncate"
              >
                {activeUser.globalName || activeUser.username}
              </span>
              <span
                id="profile-dashboard-role"
                className="font-mono text-[10px] uppercase tracking-wider text-[#38bdf8] truncate"
              >
                {activeUser.role}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-[#94a3b8] mt-0.5">
              <span id="profile-dashboard-username" className="text-[#818cf8]">
                @{activeUser.username}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleCopyId}
                title="Copy Discord Snowflake ID"
                className="hover:text-white transition-colors cursor-pointer tabular-nums"
              >
                ID {activeUser.id}
              </button>
              {activeUser.email && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[160px]">{activeUser.email}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          id="profile-dashboard-refresh-btn"
          type="button"
          disabled={loading}
          onClick={() => void loadProfile()}
          title="Refresh authenticated Discord profile"
          className="px-2.5 py-1.5 rounded-lg bg-[#141422] hover:bg-[#1e1e30] border border-white/[0.08] text-[#cbd5e1] hover:text-white font-mono text-[10px] uppercase tracking-wider cursor-pointer disabled:opacity-50 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
        >
          <span
            className={`material-symbols-outlined text-[14px] ${
              loading ? 'animate-spin' : ''
            }`}
          >
            refresh
          </span>
          <span>Sync</span>
        </button>
      </div>

      {activeUser.guildRoles.length > 0 && (
        <div className="mt-2 pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#94a3b8]">
          <span className="uppercase tracking-wider text-[#64748b]">Guild Roles:</span>
          <span className="text-[#cbd5e1]">{activeUser.guildRoles.join(' · ')}</span>
        </div>
      )}

      {error && (
        <p className="mt-2 font-mono text-[10px] text-amber-300" role="status">
          {error}
        </p>
      )}
    </section>
  );
};
