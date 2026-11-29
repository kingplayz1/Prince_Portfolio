export interface DiscordUserProfile {
  id: string;
  username: string;
  globalName: string | null;
  avatarUrl: string;
  email: string | null;
  verified: boolean;
}

export interface DiscordAuthStatusResponse {
  configured: boolean;
  callbackUrl: string;
  authenticated: boolean;
  user: DiscordUserProfile | null;
}

export interface DiscordAuthUrlResponse {
  ok: boolean;
  configured: boolean;
  url?: string;
  callbackUrl?: string;
  error?: string;
}

export interface DiscordExchangeResult {
  token: string;
  expiresAt?: number;
  user: DiscordUserProfile;
}

export interface AdminAuthStatusResponse {
  authMode: 'discord';
  discordConfigured: boolean;
  allowlistConfigured: boolean;
  claimedAdminUsername: string | null;
  authenticated: boolean;
  adminUser: DiscordUserProfile | null;
}

export interface AdminDiscordAuthResult {
  ok: boolean;
  status: number;
  token?: string;
  expiresAt?: number;
  mode?: 'allowlist' | 'claimed';
  user?: DiscordUserProfile;
  error?: string;
}

export interface DiscordVoiceParticipant {
  id: string;
  username: string;
  avatarUrl: string;
  status: string;
  gameName: string | null;
  muted: boolean;
  deafened: boolean;
}

export interface DiscordVoiceChannelActivity {
  id: string;
  name: string;
  position: number;
  activeCount: number;
  participants: DiscordVoiceParticipant[];
}

export interface DiscordOnlineMemberPreview {
  id: string;
  username: string;
  avatarUrl: string;
  status: string;
  gameName: string | null;
  inVoice: boolean;
}

export interface DiscordCommunityStats {
  configured: boolean;
  guildId: string | null;
  inviteCode: string | null;
  serverName: string | null;
  iconUrl: string | null;
  inviteUrl: string | null;
  totalMembers: number | null;
  onlineMembers: number | null;
  activeVoiceMembers: number;
  widgetEnabled: boolean;
  widgetError: string | null;
  voiceChannels: DiscordVoiceChannelActivity[];
  onlinePreview: DiscordOnlineMemberPreview[];
  fetchedAt: string;
  error?: string;
}

/**
 * Validates that incoming OAuth postMessage events originate strictly from
 * the current window origin, localhost, 127.0.0.1, or a `.run.app` preview origin.
 */
export function isTrustedDiscordOAuthOrigin(rawOrigin: string): boolean {
  if (typeof window !== 'undefined' && rawOrigin === window.location.origin) {
    return true;
  }
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    return (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname.endsWith('.run.app')
    );
  } catch {
    return false;
  }
}

/**
 * Queries the backend server for live Discord OAuth2 configuration and
 * validates the active in-memory Bearer token if present.
 */
export async function fetchDiscordAuthStatus(
  token: string | null
): Promise<DiscordAuthStatusResponse | null> {
  if (typeof window === 'undefined') return null;
  const headers: HeadersInit = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(
    `/api/auth/discord/status?origin=${encodeURIComponent(window.location.origin)}`,
    { headers }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as Partial<DiscordAuthStatusResponse>;
  return {
    configured: Boolean(data.configured),
    callbackUrl:
      typeof data.callbackUrl === 'string' && data.callbackUrl
        ? data.callbackUrl
        : `${window.location.origin}/api/auth/discord/callback`,
    authenticated: Boolean(data.authenticated),
    user: data.authenticated && data.user ? data.user : null,
  };
}

/**
 * Requests a fresh Discord authorize URL with server-generated CSRF state.
 */
export async function requestDiscordAuthUrl(): Promise<DiscordAuthUrlResponse> {
  if (typeof window === 'undefined') {
    return { ok: false, configured: false, error: 'Browser environment required.' };
  }
  const res = await fetch(
    `/api/auth/discord/url?origin=${encodeURIComponent(window.location.origin)}`
  );
  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    configured?: boolean;
    callbackUrl?: string;
    error?: string;
  };
  return {
    ok: res.ok && Boolean(data.url),
    configured: Boolean(data.configured),
    url: data.url,
    callbackUrl: data.callbackUrl,
    error: data.error,
  };
}

/**
 * Exchanges the single-use OAuth callback exchangeCode for a signed server session
 * token, then re-validates user profile state directly against /api/auth/discord/status.
 */
export async function exchangeDiscordCallbackCode(
  exchangeCode: string
): Promise<DiscordExchangeResult> {
  const res = await fetch('/api/auth/discord/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ exchangeCode }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    token?: string;
    expiresAt?: number;
    user?: DiscordUserProfile;
    error?: string;
  };

  if (!res.ok || !payload.token || !payload.user) {
    throw new Error(payload.error || 'Failed to complete Discord sign-in.');
  }

  // Verify the newly issued Bearer token directly against the server's status endpoint
  const verifiedStatus = await fetchDiscordAuthStatus(payload.token);
  const authoritativeUser =
    verifiedStatus?.authenticated && verifiedStatus.user ? verifiedStatus.user : payload.user;

  return {
    token: payload.token,
    expiresAt: payload.expiresAt,
    user: authoritativeUser,
  };
}

/**
 * Revokes the active Discord Bearer session token on the server.
 */
export async function logoutDiscordSession(token: string): Promise<void> {
  await fetch('/api/auth/discord/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export interface DiscordCallbackHandlers {
  onStartExchange: () => void;
  onAuthenticated: (result: DiscordExchangeResult) => void;
  onError: (message: string) => void;
}

/**
 * Subscribes to cross-window Discord OAuth2 callback responses delivered via
 * window.postMessage from the OAuth popup, exchanges single-use codes on the server,
 * and invokes callbacks to update application auth context cleanly.
 */
export function subscribeDiscordOAuthCallback(handlers: DiscordCallbackHandlers): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleMessage = async (event: MessageEvent) => {
    if (!isTrustedDiscordOAuthOrigin(event.origin)) {
      return;
    }

    const data = event.data as {
      type?: string;
      exchangeCode?: string;
      error?: string;
    } | null;

    if (!data || typeof data !== 'object') return;

    if (data.type === 'DISCORD_OAUTH_ERROR') {
      handlers.onError(data.error || 'Discord authentication failed.');
      return;
    }

    if (data.type === 'DISCORD_OAUTH_SUCCESS' && typeof data.exchangeCode === 'string') {
      handlers.onStartExchange();
      try {
        const result = await exchangeDiscordCallbackCode(data.exchangeCode);
        handlers.onAuthenticated(result);
      } catch (err) {
        handlers.onError(
          err instanceof Error ? err.message : 'Network error completing Discord login.'
        );
      }
    }
  };

  window.addEventListener('message', handleMessage);
  return () => window.removeEventListener('message', handleMessage);
}

/**
 * Checks whether the current in-memory admin session token is authorized on the server.
 */
export async function fetchAdminAuthStatus(
  adminToken: string | null
): Promise<AdminAuthStatusResponse> {
  const headers: HeadersInit = {};
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  const res = await fetch('/api/admin/auth/status', { headers });
  if (!res.ok) {
    throw new Error('Failed to check admin authentication status.');
  }
  return (await res.json()) as AdminAuthStatusResponse;
}

/**
 * Exchanges a verified Discord user Bearer token for an Admin Workspace session token
 * when the Discord user is authorized by server policy.
 */
export async function authorizeAdminWithDiscordToken(
  discordToken: string
): Promise<AdminDiscordAuthResult> {
  const res = await fetch('/api/admin/auth/discord', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${discordToken}`,
      'Content-Type': 'application/json',
    },
  });
  const payload = (await res.json().catch(() => ({}))) as {
    token?: string;
    expiresAt?: number;
    mode?: 'allowlist' | 'claimed';
    user?: DiscordUserProfile;
    error?: string;
  };
  return {
    ok: res.ok && Boolean(payload.token),
    status: res.status,
    token: payload.token,
    expiresAt: payload.expiresAt,
    mode: payload.mode,
    user: payload.user,
    error: payload.error,
  };
}

/**
 * Revokes the active Admin Workspace token on the server.
 */
export async function logoutAdminSession(adminToken: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
}

import type { InquiryRecord, InquiryReplyRecord } from '../types/siteContent';

export interface AdminProfileResponse extends DiscordUserProfile {
  role: string;
  guildRoles: string[];
  authMode: 'allowlist' | 'claimed';
}

export type DiscordActivityEventType =
  | 'discord_oauth_login'
  | 'admin_unlocked'
  | 'admin_access_denied'
  | 'admin_locked'
  | 'discord_logout';

export interface DiscordActivityEvent {
  id: string;
  timestamp: number;
  eventType: DiscordActivityEventType;
  outcome: 'success' | 'denied' | 'info';
  discordId: string;
  username: string;
  globalName: string | null;
  avatarUrl: string;
  detail: string;
}

export interface AdminMailStatusResponse {
  configured: boolean;
  provider: 'resend' | 'smtp' | 'none';
  senderAddress: string | null;
}

export interface SendLeadReplyPayload {
  leadId: string;
  toEmail: string;
  recipientName?: string;
  subject: string;
  replyBody: string;
}

export interface SendLeadReplyResponse {
  ok: boolean;
  delivered: boolean;
  deliveryMode: 'smtp' | 'resend' | 'recorded';
  replyRecord: InquiryReplyRecord;
  mailtoUrl: string;
  setupHint: string | null;
}

/**
 * Fetches authenticated Discord avatar, username, and resolved server/guild role.
 */
export async function fetchAdminProfile(adminToken: string): Promise<AdminProfileResponse> {
  const res = await fetch('/api/admin/profile', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const data = (await res.json().catch(() => ({}))) as Partial<AdminProfileResponse> & {
    error?: string;
  };
  if (!res.ok || !data.id || !data.username) {
    throw new Error(data.error || 'Failed to load authenticated admin profile.');
  }
  return {
    id: data.id,
    username: data.username,
    globalName: data.globalName ?? null,
    avatarUrl: data.avatarUrl || 'https://cdn.discordapp.com/embed/avatars/0.png',
    email: data.email ?? null,
    verified: Boolean(data.verified),
    role: data.role || 'Site Administrator',
    guildRoles: Array.isArray(data.guildRoles) ? data.guildRoles : [],
    authMode: data.authMode === 'allowlist' ? 'allowlist' : 'claimed',
  };
}

/**
 * Fetches recent Discord OAuth2 login and admin portal access events with timestamps.
 */
export async function fetchAdminLoginActivity(adminToken: string): Promise<DiscordActivityEvent[]> {
  const res = await fetch('/api/admin/auth/activity', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const data = (await res.json().catch(() => ({}))) as {
    events?: DiscordActivityEvent[];
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load Discord login activity.');
  }
  return Array.isArray(data.events) ? data.events : [];
}

/**
 * Submits a public contact inquiry lead to the backend server for CRM persistence and replies.
 */
export async function submitPublicLead(entry: {
  name: string;
  email: string;
  scope: string;
  timeline: string;
  message: string;
  source: 'contact-page' | 'contact-modal';
}): Promise<InquiryRecord | null> {
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { lead?: InquiryRecord };
  return data.lead ?? null;
}

export async function fetchServerLeads(adminToken: string): Promise<InquiryRecord[]> {
  const res = await fetch('/api/admin/leads', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!res.ok) return [];
  const data = (await res.json().catch(() => ({}))) as { leads?: InquiryRecord[] };
  return Array.isArray(data.leads) ? data.leads : [];
}

export async function updateServerLead(
  adminToken: string,
  leadId: string,
  patch: { status?: InquiryRecord['status']; notes?: string }
): Promise<InquiryRecord | null> {
  const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(patch),
  });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { lead?: InquiryRecord };
  return data.lead ?? null;
}

export async function deleteServerLead(adminToken: string, leadId: string): Promise<boolean> {
  const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  return res.ok;
}

export async function fetchAdminMailStatus(adminToken: string): Promise<AdminMailStatusResponse> {
  const res = await fetch('/api/admin/mail/status', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const data = (await res.json().catch(() => ({}))) as Partial<AdminMailStatusResponse>;
  return {
    configured: Boolean(data.configured),
    provider: data.provider === 'resend' || data.provider === 'smtp' ? data.provider : 'none',
    senderAddress: data.senderAddress ?? null,
  };
}

export async function sendLeadEmailReply(
  adminToken: string,
  payload: SendLeadReplyPayload
): Promise<SendLeadReplyResponse> {
  const res = await fetch('/api/admin/leads/reply', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<SendLeadReplyResponse> & {
    error?: string;
  };
  if (!res.ok || !data.replyRecord) {
    throw new Error(data.error || 'Failed to send reply email.');
  }
  return {
    ok: Boolean(data.ok),
    delivered: Boolean(data.delivered),
    deliveryMode: data.deliveryMode || 'recorded',
    replyRecord: data.replyRecord,
    mailtoUrl: data.mailtoUrl || `mailto:${encodeURIComponent(payload.toEmail)}`,
    setupHint: data.setupHint ?? null,
  };
}

/**
 * Fetches live Discord community member counts and active voice channel occupancy
 * from the server's Discord Widget / Invite / Guild proxy endpoint.
 */
export async function fetchDiscordCommunityStats(
  guildId?: string,
  inviteCode?: string
): Promise<DiscordCommunityStats> {
  const params = new URLSearchParams();
  if (guildId?.trim()) params.set('guildId', guildId.trim());
  if (inviteCode?.trim()) params.set('inviteCode', inviteCode.trim());
  const qs = params.toString();
  const res = await fetch(`/api/discord/community${qs ? `?${qs}` : ''}`);
  const data = (await res.json().catch(() => ({}))) as Partial<DiscordCommunityStats> & {
    error?: string;
  };

  if (!res.ok) {
    return {
      configured: true,
      guildId: guildId?.trim() || null,
      inviteCode: inviteCode?.trim() || null,
      serverName: null,
      iconUrl: null,
      inviteUrl: null,
      totalMembers: null,
      onlineMembers: null,
      activeVoiceMembers: 0,
      widgetEnabled: false,
      widgetError: data.error || 'Failed to fetch Discord community status.',
      voiceChannels: [],
      onlinePreview: [],
      fetchedAt: new Date().toISOString(),
      error: data.error,
    };
  }

  return {
    configured: Boolean(data.configured),
    guildId: data.guildId ?? null,
    inviteCode: data.inviteCode ?? null,
    serverName: data.serverName ?? null,
    iconUrl: data.iconUrl ?? null,
    inviteUrl: data.inviteUrl ?? null,
    totalMembers: typeof data.totalMembers === 'number' ? data.totalMembers : null,
    onlineMembers: typeof data.onlineMembers === 'number' ? data.onlineMembers : null,
    activeVoiceMembers: typeof data.activeVoiceMembers === 'number' ? data.activeVoiceMembers : 0,
    widgetEnabled: Boolean(data.widgetEnabled),
    widgetError: data.widgetError ?? null,
    voiceChannels: Array.isArray(data.voiceChannels) ? data.voiceChannels : [],
    onlinePreview: Array.isArray(data.onlinePreview) ? data.onlinePreview : [],
    fetchedAt: data.fetchedAt || new Date().toISOString(),
  };
}
