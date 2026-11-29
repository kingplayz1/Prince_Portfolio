import React, { useCallback, useEffect, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  DiscordCommunityStats,
  fetchDiscordCommunityStats,
} from '../services/discordAuthService';

interface DiscordCommunityActivityProps {
  onShowToast?: (msg: string) => void;
}

export const DiscordCommunityActivity: React.FC<DiscordCommunityActivityProps> = ({
  onShowToast,
}) => {
  const { content, setIsAdminOpen, setActiveAdminTab } = useSiteContent();
  const { aboutPage } = content;

  const [stats, setStats] = useState<DiscordCommunityStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadCommunity = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setFetchError(null);
      try {
        const data = await fetchDiscordCommunityStats(
          aboutPage.discordGuildId,
          aboutPage.discordInviteCode
        );
        setStats(data);
        if (data.error) {
          setFetchError(data.error);
        } else if (isManualRefresh) {
          onShowToast?.('Refreshed live Discord community activity');
        }
      } catch {
        setFetchError('Unable to reach server Discord community endpoint.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [aboutPage.discordGuildId, aboutPage.discordInviteCode, onShowToast]
  );

  useEffect(() => {
    void loadCommunity(false);
  }, [loadCommunity]);

  const handleOpenAboutAdmin = () => {
    setActiveAdminTab('about');
    setIsAdminOpen(true);
  };

  return (
    <section
      id="discord-community-section"
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <span className="font-mono text-xs text-[#818cf8] uppercase tracking-widest block mb-1">
            06. Live Discord Community
          </span>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight flex items-center gap-3">
            {stats?.iconUrl && (
              <img
                src={stats.iconUrl}
                alt={stats.serverName || 'Discord server icon'}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-lg object-cover border border-white/[0.12] shrink-0"
              />
            )}
            <span>
              {stats?.serverName
                ? `${stats.serverName} · Community Pulse`
                : 'Discord Server Telemetry & Voice Activity'}
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="discord-community-refresh-btn"
            type="button"
            disabled={loading || refreshing}
            onClick={() => void loadCommunity(true)}
            className="px-3.5 py-2 rounded-lg bg-[#141422] hover:bg-[#1d1d30] border border-white/[0.08] font-mono text-xs text-[#cbd5e1] hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <span
              className={`material-symbols-outlined text-[15px] text-[#38bdf8] ${
                refreshing ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
            <span>{refreshing ? 'Syncing...' : 'Refresh Stats'}</span>
          </button>

          {stats?.inviteUrl && (
            <a
              id="discord-community-join-link"
              href={stats.inviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-[#5865F2] hover:bg-[#4752C4] text-white font-mono text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[15px]">forum</span>
              <span>Join Server</span>
            </a>
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-[#101017] rounded-2xl p-6 border border-white/[0.08] grid grid-cols-1 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-24 rounded-xl bg-[#08080a] border border-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      ) : !stats?.configured ? (
        <div
          id="discord-community-unconfigured"
          className="bg-[#101017] rounded-2xl p-6 md:p-8 border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-wider text-[#38bdf8]">
              Live Discord Server Connection Required
            </div>
            <h3 className="font-display font-bold text-lg text-white">
              Connect Your Discord Guild to Stream Live Member &amp; Voice Counts
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Add <code className="px-1 py-0.5 rounded bg-black/50 text-white font-mono">DISCORD_GUILD_ID</code> (and optional{' '}
              <code className="px-1 py-0.5 rounded bg-black/50 text-white font-mono">DISCORD_INVITE_CODE</code>) in server environment secrets or the About section of Site Admin, and enable <strong className="text-neutral-200">Server Widget</strong> in your Discord Server Settings.
            </p>
          </div>

          <button
            id="discord-community-configure-btn"
            type="button"
            onClick={handleOpenAboutAdmin}
            className="px-4 py-2.5 rounded-xl bg-[#181826] hover:bg-[#222236] border border-[#38bdf8]/40 text-[#38bdf8] font-mono text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>Configure Guild ID in Admin</span>
          </button>
        </div>
      ) : (
        <div
          id="discord-community-dashboard"
          className="bg-[#101017] rounded-2xl p-6 md:p-7 border border-white/[0.08] space-y-6"
        >
          {fetchError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 font-mono text-xs text-red-300"
            >
              {fetchError}
            </div>
          )}

          {stats.widgetError && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 font-mono text-xs text-amber-200 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[16px] text-amber-400 shrink-0 mt-0.5">
                info
              </span>
              <span>{stats.widgetError}</span>
            </div>
          )}

          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                Total Members
              </div>
              <div
                id="discord-stat-total-members"
                className="font-mono text-2xl font-bold text-white tabular-nums mt-1"
              >
                {stats.totalMembers !== null ? stats.totalMembers.toLocaleString() : '—'}
              </div>
              <div className="font-mono text-[11px] text-neutral-500 mt-1">
                {stats.totalMembers !== null
                  ? 'Verified via Discord API'
                  : 'Add invite code for total'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                Online Now
              </div>
              <div
                id="discord-stat-online-members"
                className="font-mono text-2xl font-bold text-[#5ee151] tabular-nums mt-1"
              >
                {stats.onlineMembers !== null ? stats.onlineMembers.toLocaleString() : '—'}
              </div>
              <div className="font-mono text-[11px] text-neutral-500 mt-1">
                Active presence count
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                In Voice Channels
              </div>
              <div
                id="discord-stat-voice-active"
                className="font-mono text-2xl font-bold text-[#a2e7ff] tabular-nums mt-1"
              >
                {stats.activeVoiceMembers.toLocaleString()}
              </div>
              <div className="font-mono text-[11px] text-neutral-500 mt-1">
                Real-time voice occupancy
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                Voice Rooms
              </div>
              <div
                id="discord-stat-voice-channels"
                className="font-mono text-2xl font-bold text-[#c4c0ff] tabular-nums mt-1"
              >
                {stats.voiceChannels.length.toLocaleString()}
              </div>
              <div className="font-mono text-[11px] text-neutral-500 mt-1">
                {stats.widgetEnabled ? 'Widget telemetry active' : 'Channel directory'}
              </div>
            </div>
          </div>

          {/* Voice Channel Activity Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-neutral-400">
              <span className="uppercase tracking-wider text-neutral-300">
                Live Voice Channel Activity
              </span>
              <span className="tabular-nums">
                Updated {new Date(stats.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>

            {stats.voiceChannels.length === 0 ? (
              <div className="p-5 rounded-xl bg-[#08080a] border border-white/[0.06] font-mono text-xs text-neutral-400">
                No public voice channels exposed yet. Enable Discord Server Widget to inspect live rooms and active speakers.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.voiceChannels.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-4 rounded-xl bg-[#08080a] border border-white/[0.06] flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`material-symbols-outlined text-[17px] shrink-0 ${
                            ch.activeCount > 0 ? 'text-[#5ee151]' : 'text-neutral-500'
                          }`}
                        >
                          volume_up
                        </span>
                        <span className="font-display font-semibold text-sm text-white truncate">
                          {ch.name}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[11px] tabular-nums shrink-0 ${
                          ch.activeCount > 0 ? 'text-[#5ee151] font-semibold' : 'text-neutral-500'
                        }`}
                      >
                        {ch.activeCount} {ch.activeCount === 1 ? 'active' : 'active'}
                      </span>
                    </div>

                    {ch.participants.length > 0 ? (
                      <ul className="space-y-2">
                        {ch.participants.map((member) => (
                          <li
                            key={member.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={member.avatarUrl}
                                alt={member.username}
                                referrerPolicy="no-referrer"
                                className="w-6 h-6 rounded-full object-cover border border-white/[0.12] shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-mono text-white truncate">
                                  {member.username}
                                </div>
                                {member.gameName && (
                                  <div className="font-mono text-[10px] text-[#a2e7ff] truncate">
                                    {member.gameName}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 text-neutral-400">
                              {member.muted && (
                                <span
                                  className="material-symbols-outlined text-[14px] text-amber-400"
                                  title="Muted"
                                >
                                  mic_off
                                </span>
                              )}
                              {member.deafened && (
                                <span
                                  className="material-symbols-outlined text-[14px] text-red-400"
                                  title="Deafened"
                                >
                                  headset_off
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="font-mono text-[11px] text-neutral-500 py-1">
                        Voice channel idle
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
