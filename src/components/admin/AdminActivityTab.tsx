import React, { useCallback, useEffect, useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import {
  DiscordActivityEvent,
  fetchAdminLoginActivity,
} from '../../services/discordAuthService';

const EVENT_LABEL_MAP: Record<DiscordActivityEvent['eventType'], string> = {
  discord_oauth_login: 'OAuth Sign-In',
  admin_unlocked: 'Admin Unlocked',
  admin_access_denied: 'Access Denied',
  admin_locked: 'Workspace Locked',
  discord_logout: 'Discord Logout',
};

const OUTCOME_COLOR_MAP: Record<DiscordActivityEvent['outcome'], string> = {
  success: 'text-[#10b981]',
  denied: 'text-[#f43f5e]',
  info: 'text-[#38bdf8]',
};

export const AdminActivityTab: React.FC = () => {
  const { adminToken } = useSiteContent();
  const [events, setEvents] = useState<DiscordActivityEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadActivity = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminLoginActivity(adminToken);
      setEvents(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Discord login activity.');
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    void loadActivity();
  }, [loadActivity]);

  return (
    <div id="admin-activity-dashboard" className="divide-y divide-white/[0.08]">
      <div className="px-4 py-3 bg-[#0e0e16] flex items-center justify-between gap-3">
        <div>
          <h3 className="font-mono text-xs font-semibold text-white">
            Discord Login &amp; Admin Access Activity
          </h3>
          <p className="font-mono text-[10px] text-[#94a3b8] tabular-nums mt-0.5">
            {events.length} recent authentication events recorded
          </p>
        </div>

        <button
          id="admin-activity-refresh-btn"
          type="button"
          disabled={loading}
          onClick={() => void loadActivity()}
          className="px-2.5 py-1.5 rounded-lg bg-[#181826] hover:bg-[#222236] border border-white/[0.1] text-[#cbd5e1] hover:text-white font-mono text-[10px] uppercase tracking-wider cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <span
            className={`material-symbols-outlined text-[14px] ${
              loading ? 'animate-spin' : ''
            }`}
          >
            refresh
          </span>
          <span>Refresh</span>
        </button>
      </div>

      <div className="p-4 space-y-3">
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 font-mono text-xs text-red-300">
            {error}
          </div>
        )}

        {loading && events.length === 0 ? (
          <div className="py-8 text-center font-mono text-xs text-[#94a3b8]">
            Loading recent Discord authentication logs...
          </div>
        ) : events.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#0e0e16] border border-white/[0.08] text-center space-y-1.5">
            <div className="font-mono text-xs text-white">No login activity recorded yet</div>
            <p className="text-[11px] text-[#94a3b8]">
              Recent Discord OAuth sign-ins, admin unlocks, lock actions, and logouts appear here with timestamps.
            </p>
          </div>
        ) : (
          <div id="admin-activity-list" className="space-y-2.5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 rounded-xl bg-[#0e0e16] border border-white/[0.08] flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img
                    src={ev.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png'}
                    alt={ev.username}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-white/[0.12] object-cover shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span
                        className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                          OUTCOME_COLOR_MAP[ev.outcome]
                        }`}
                      >
                        {EVENT_LABEL_MAP[ev.eventType] || ev.eventType}
                      </span>
                      <span className="text-neutral-600 font-mono text-[10px]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-xs text-white truncate">
                        @{ev.username}
                      </span>
                    </div>
                    <p className="text-xs text-[#cbd5e1] leading-snug">{ev.detail}</p>
                    <div className="font-mono text-[10px] text-[#64748b] tabular-nums">
                      Discord ID {ev.discordId}
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono text-[10px] text-[#94a3b8] tabular-nums shrink-0 whitespace-nowrap">
                  <div>{new Date(ev.timestamp).toLocaleDateString()}</div>
                  <div className="text-[#64748b]">
                    {new Date(ev.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
