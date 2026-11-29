import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Runtime HMAC signing secret (prefers env var, falls back to per-boot cryptographic secret)
const SESSION_SIGNING_KEY =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const OAUTH_STATE_TTL_MS = 1000 * 60 * 10; // 10 minutes
const OAUTH_EXCHANGE_TTL_MS = 1000 * 60; // 60 seconds

interface ClaimedCredential {
  salt: string;
  hashHex: string;
  claimedAt: number;
}

export interface DiscordUserProfile {
  id: string;
  username: string;
  globalName: string | null;
  avatarUrl: string;
  email: string | null;
  verified: boolean;
}

interface PendingDiscordState {
  createdAt: number;
  redirectUri: string;
  openerOrigin: string;
}

interface PendingDiscordExchange {
  createdAt: number;
  user: DiscordUserProfile;
}

// First-run owner claim when ADMIN_DISCORD_IDS and ADMIN_DISCORD_EMAILS are not configured in env
let claimedAdminOwner: { id: string; username: string } | null = null;

// Revoked tokens set for explicit Lock / Sign Out
const revokedTokens = new Set<string>();

// Short-lived Discord OAuth2 CSRF state and single-use code exchange stores
const pendingDiscordStates = new Map<string, PendingDiscordState>();
const pendingDiscordExchanges = new Map<string, PendingDiscordExchange>();

interface DiscordActivityEvent {
  id: string;
  eventType:
    | 'discord_oauth_login'
    | 'admin_unlocked'
    | 'admin_access_denied'
    | 'admin_locked'
    | 'discord_logout';
  outcome: 'success' | 'denied' | 'info';
  discordId: string;
  username: string;
  globalName: string | null;
  avatarUrl: string;
  detail: string;
  timestamp: number;
}

interface ServerLeadReplyRecord {
  id: string;
  subject: string;
  body: string;
  sentAt: number;
  sentBy: string;
  deliveryMode: 'smtp' | 'resend' | 'recorded';
}

interface ServerLeadRecord {
  id: string;
  name: string;
  email: string;
  scope: string;
  timeline: string;
  message: string;
  createdAt: number;
  status: 'new' | 'reviewed' | 'replied';
  source: 'contact-page' | 'contact-modal';
  notes: string;
  replies: ServerLeadReplyRecord[];
}

const discordActivityLog: DiscordActivityEvent[] = [];
const serverLeads: ServerLeadRecord[] = [];

function recordDiscordActivity(entry: Omit<DiscordActivityEvent, 'id' | 'timestamp'>) {
  discordActivityLog.unshift({
    ...entry,
    id: `act-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: Date.now(),
  });
  if (discordActivityLog.length > 60) {
    discordActivityLog.length = 60;
  }
}

const DISCORD_SNOWFLAKE_RE = /^[0-9]{17,22}$/;
const DISCORD_INVITE_RE = /^[a-zA-Z0-9-]{2,32}$/;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function getMailConfig() {
  const resendKey = process.env.RESEND_API_KEY?.trim() || '';
  const resendFrom = process.env.RESEND_FROM?.trim() || 'onboarding@resend.dev';
  const smtpHost = process.env.SMTP_HOST?.trim() || '';
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'bhaktaprince008@gmail.com';

  if (resendKey) {
    return {
      configured: true,
      provider: 'resend' as const,
      senderAddress: resendFrom,
      resendKey,
      resendFrom,
    };
  }
  if (smtpHost && smtpUser && smtpPass) {
    return {
      configured: true,
      provider: 'smtp' as const,
      senderAddress: smtpFrom,
      smtpHost,
      smtpPort,
      smtpUser,
      smtpPass,
      smtpFrom,
    };
  }
  return {
    configured: false,
    provider: 'none' as const,
    senderAddress: smtpFrom,
  };
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const bufA = sha256Buffer(a);
  const bufB = sha256Buffer(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseCsvEnv(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function authorizeDiscordForAdmin(
  user: DiscordUserProfile
): { allowed: boolean; mode: 'allowlist' | 'claimed'; reason?: string } {
  const allowedIds = parseCsvEnv(process.env.ADMIN_DISCORD_IDS);
  const allowedEmails = parseCsvEnv(process.env.ADMIN_DISCORD_EMAILS).map((e) => e.toLowerCase());
  const hasAllowlist = allowedIds.length > 0 || allowedEmails.length > 0;

  if (hasAllowlist) {
    const idMatch = allowedIds.includes(user.id);
    const emailMatch =
      Boolean(user.verified && user.email) && allowedEmails.includes(user.email!.toLowerCase());
    if (idMatch || emailMatch) {
      return { allowed: true, mode: 'allowlist' };
    }
    return {
      allowed: false,
      mode: 'allowlist',
      reason: `Discord account @${user.username} (ID: ${user.id}) is not on the server ADMIN_DISCORD_IDS / ADMIN_DISCORD_EMAILS allowlist.`,
    };
  }

  // Preview mode fallback before ADMIN_DISCORD_IDS/EMAILS are configured in Secrets:
  // Lock ownership to the first verified Discord login (or owner email) on this runtime.
  if (!claimedAdminOwner) {
    claimedAdminOwner = { id: user.id, username: user.username };
    return { allowed: true, mode: 'claimed' };
  }

  if (claimedAdminOwner.id === user.id) {
    return { allowed: true, mode: 'claimed' };
  }

  return {
    allowed: false,
    mode: 'claimed',
    reason: `Admin workspace is locked to Discord owner @${claimedAdminOwner.username}. Configure ADMIN_DISCORD_IDS in Secrets to authorize additional accounts.`,
  };
}

function signTokenPayload(payloadObj: Record<string, unknown>): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({ ...payloadObj, exp: expiresAt, jti: nonce }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function issueAdminSessionToken(user: DiscordUserProfile): { token: string; expiresAt: number } {
  return signTokenPayload({ typ: 'admin', user });
}

function issueDiscordSessionToken(user: DiscordUserProfile): { token: string; expiresAt: number } {
  return signTokenPayload({ typ: 'discord', user });
}

function verifySignedToken(
  authHeader: string | undefined,
  expectedType: 'admin' | 'discord'
): { valid: boolean; token?: string; decoded?: Record<string, unknown> } {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false };
  }
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken || revokedTokens.has(rawToken)) {
    return { valid: false };
  }
  const parts = rawToken.split('.');
  if (parts.length !== 2) {
    return { valid: false };
  }
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  if (!timingSafeCompareStrings(sig, expectedSig)) {
    return { valid: false };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
    if (decoded.typ !== expectedType) {
      return { valid: false };
    }
    if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return { valid: false };
    }
    return { valid: true, token: rawToken, decoded };
  } catch {
    return { valid: false };
  }
}

function verifySessionToken(
  authHeader: string | undefined
): { valid: boolean; token?: string; user?: DiscordUserProfile | null } {
  const result = verifySignedToken(authHeader, 'admin');
  const user =
    result.valid && result.decoded && typeof result.decoded.user === 'object'
      ? (result.decoded.user as DiscordUserProfile)
      : null;
  return { valid: result.valid, token: result.token, user };
}

function isAllowedClientOrigin(candidate: string | undefined): candidate is string {
  if (!candidate) return false;
  try {
    const parsed = new URL(candidate);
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

function resolveDiscordRedirectUri(requestedOrigin?: string): string {
  const envAppUrl = process.env.APP_URL?.trim();
  if (envAppUrl && envAppUrl !== 'MY_APP_URL') {
    try {
      const parsed = new URL(envAppUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.origin}/api/auth/discord/callback`;
      }
    } catch {
      // Fall through cleanly
    }
  }
  if (isAllowedClientOrigin(requestedOrigin)) {
    const parsed = new URL(requestedOrigin);
    return `${parsed.origin}/api/auth/discord/callback`;
  }
  return `http://localhost:${PORT}/api/auth/discord/callback`;
}

function prunePendingOAuthMaps() {
  const now = Date.now();
  for (const [k, v] of pendingDiscordStates.entries()) {
    if (now - v.createdAt > OAUTH_STATE_TTL_MS) {
      pendingDiscordStates.delete(k);
    }
  }
  for (const [k, v] of pendingDiscordExchanges.entries()) {
    if (now - v.createdAt > OAUTH_EXCHANGE_TTL_MS) {
      pendingDiscordExchanges.delete(k);
    }
  }
}

function buildDiscordAvatarUrl(id: string, avatarHash: string | null | undefined): string {
  if (avatarHash && /^[a-zA-Z0-9_-]+$/.test(avatarHash) && /^[0-9]+$/.test(id)) {
    const ext = avatarHash.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${id}/${avatarHash}.${ext}?size=128`;
  }
  try {
    const idx = Number((BigInt(id) >> 22n) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
}

function buildDiscordGuildIconUrl(id: string, iconHash: string | null | undefined): string | null {
  if (iconHash && /^[a-zA-Z0-9_-]+$/.test(iconHash) && DISCORD_SNOWFLAKE_RE.test(id)) {
    const ext = iconHash.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/icons/${id}/${iconHash}.${ext}?size=128`;
  }
  return null;
}

function sanitizeDiscordInviteUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'discord.com' ||
        parsed.hostname === 'discord.gg' ||
        parsed.hostname === 'discordapp.com')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeSafeDiscordMediaUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl) return 'https://cdn.discordapp.com/embed/avatars/0.png';
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' && parsed.hostname === 'cdn.discordapp.com') {
      return parsed.toString();
    }
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
}

function sendPopupResultHtml(
  res: Response,
  payload: Record<string, unknown>,
  targetOrigin: string,
  heading: string,
  detail: string
) {
  const serializedPayload = JSON.stringify(payload).replace(/</g, '\\u003c');
  const serializedOrigin = JSON.stringify(targetOrigin || '*').replace(/</g, '\\u003c');
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en">
  <head><meta charset="utf-8" /><title>${esc(heading)}</title></head>
  <body style="margin:0;background:#08080a;color:#f4f4f2;font-family:monospace;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px;text-align:center;">
    <div>
      <h2 style="margin:0 0 8px 0;font-size:16px;">${esc(heading)}</h2>
      <p style="margin:0;font-size:12px;color:#94a3b8;">${esc(detail)}</p>
    </div>
    <script>
      (function () {
        var data = ${serializedPayload};
        var target = ${serializedOrigin};
        if (window.opener) {
          try {
            window.opener.postMessage(data, target);
          } catch (e) {
            window.opener.postMessage(data, '*');
          }
          window.close();
        } else {
          setTimeout(function () { window.location.href = '/'; }, 1200);
        }
      })();
    </script>
  </body>
</html>`);
}

async function fetchJsonWithTimeout<T>(url: string, headers: Record<string, string> = {}): Promise<{
  ok: boolean;
  status: number;
  data: T | null;
}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', ...headers },
      signal: controller.signal,
    });
    const data = (await response.json().catch(() => null)) as T | null;
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '128kb' }));

  // Admin Auth Status (Discord OAuth2 based)
  app.get('/api/admin/auth/status', (req: Request, res: Response) => {
    const discordConfigured = Boolean(
      process.env.DISCORD_CLIENT_ID?.trim() && process.env.DISCORD_CLIENT_SECRET?.trim()
    );
    const allowlistConfigured =
      parseCsvEnv(process.env.ADMIN_DISCORD_IDS).length > 0 ||
      parseCsvEnv(process.env.ADMIN_DISCORD_EMAILS).length > 0;
    const session = verifySessionToken(req.headers.authorization);
    res.json({
      authMode: 'discord',
      discordConfigured,
      allowlistConfigured,
      claimedAdminUsername: claimedAdminOwner?.username || null,
      authenticated: session.valid,
      adminUser: session.user || null,
    });
  });

  // Authorize Admin Workspace using verified Discord OAuth2 session token
  app.post('/api/admin/auth/discord', (req: Request, res: Response) => {
    const discordSession = verifySignedToken(req.headers.authorization, 'discord');
    const user =
      discordSession.valid &&
      discordSession.decoded &&
      typeof discordSession.decoded.user === 'object'
        ? (discordSession.decoded.user as DiscordUserProfile)
        : null;

    if (!discordSession.valid || !user) {
      res.status(401).json({
        error: 'Valid Discord authentication session is required to unlock Admin.',
      });
      return;
    }

    const authz = authorizeDiscordForAdmin(user);
    if (!authz.allowed) {
      recordDiscordActivity({
        eventType: 'admin_access_denied',
        outcome: 'denied',
        discordId: user.id,
        username: user.username,
        globalName: user.globalName,
        avatarUrl: user.avatarUrl,
        detail: authz.reason || 'Denied Admin workspace unlock',
      });
      res.status(403).json({
        error: authz.reason || 'Discord account is not authorized for Admin access.',
      });
      return;
    }

    recordDiscordActivity({
      eventType: 'admin_unlocked',
      outcome: 'success',
      discordId: user.id,
      username: user.username,
      globalName: user.globalName,
      avatarUrl: user.avatarUrl,
      detail:
        authz.mode === 'allowlist'
          ? 'Unlocked Admin Panel via allowlist policy'
          : 'Unlocked Admin Panel as verified runtime owner',
    });

    const { token, expiresAt } = issueAdminSessionToken(user);
    res.json({ token, expiresAt, mode: authz.mode, user });
  });

  // Explicit Admin Session Lock / Sign Out
  app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
    const check = verifySessionToken(req.headers.authorization);
    if (check.token) {
      revokedTokens.add(check.token);
      if (check.user) {
        recordDiscordActivity({
          eventType: 'admin_locked',
          outcome: 'info',
          discordId: check.user.id,
          username: check.user.username,
          globalName: check.user.globalName,
          avatarUrl: check.user.avatarUrl,
          detail: 'Admin session locked & token revoked',
        });
      }
    }
    res.json({ ok: true });
  });

  // Authenticated Admin Profile & Role Fetch
  app.get('/api/admin/profile', async (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid || !session.user) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }

    const user = session.user;
    const allowlistConfigured =
      parseCsvEnv(process.env.ADMIN_DISCORD_IDS).length > 0 ||
      parseCsvEnv(process.env.ADMIN_DISCORD_EMAILS).length > 0;

    let primaryRole = allowlistConfigured ? 'Owner · Allowlist Admin' : 'Owner · Site Administrator';
    const guildRoles: string[] = [];

    const botToken = process.env.DISCORD_BOT_TOKEN?.trim() || '';
    const envGuildId = process.env.DISCORD_GUILD_ID?.trim() || '';
    if (botToken && DISCORD_SNOWFLAKE_RE.test(envGuildId) && DISCORD_SNOWFLAKE_RE.test(user.id)) {
      const [memberRes, rolesRes] = await Promise.all([
        fetchJsonWithTimeout<{ roles?: string[] }>(
          `https://discord.com/api/v10/guilds/${envGuildId}/members/${user.id}`,
          { Authorization: `Bot ${botToken}` }
        ),
        fetchJsonWithTimeout<Array<{ id: string; name: string; position?: number }>>(
          `https://discord.com/api/v10/guilds/${envGuildId}/roles`,
          { Authorization: `Bot ${botToken}` }
        ),
      ]);
      if (memberRes.ok && memberRes.data?.roles && rolesRes.ok && Array.isArray(rolesRes.data)) {
        const memberRoleSet = new Set(memberRes.data.roles);
        const matched = rolesRes.data
          .filter((r) => memberRoleSet.has(r.id) && r.name !== '@everyone')
          .sort((a, b) => (b.position || 0) - (a.position || 0));
        for (const r of matched.slice(0, 4)) {
          guildRoles.push(r.name);
        }
        if (guildRoles.length > 0) {
          primaryRole = `${primaryRole} (${guildRoles[0]})`;
        }
      }
    }

    res.json({
      id: user.id,
      username: user.username,
      globalName: user.globalName,
      avatarUrl: user.avatarUrl,
      email: user.email,
      verified: user.verified,
      role: primaryRole,
      guildRoles,
      authMode: allowlistConfigured ? 'allowlist' : 'claimed',
    });
  });

  // Recent Discord Login & Admin Access Activity Log
  app.get('/api/admin/auth/activity', (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    res.json({ events: discordActivityLog });
  });

  // --- Leads Capture, Management & Email Reply Routes ---
  app.post('/api/leads', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? stripCrlf(req.body.name) : '';
    const email = typeof req.body?.email === 'string' ? stripCrlf(req.body.email) : '';
    const scope = typeof req.body?.scope === 'string' ? stripCrlf(req.body.scope) : 'general';
    const timeline =
      typeof req.body?.timeline === 'string' ? stripCrlf(req.body.timeline) : 'flexible';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const source = req.body?.source === 'contact-modal' ? 'contact-modal' : 'contact-page';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Please provide a valid name.' });
      return;
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 10 || message.length > 5000) {
      res.status(400).json({ error: 'Message must be between 10 and 5000 characters.' });
      return;
    }

    const record: ServerLeadRecord = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      email,
      scope: scope || 'general',
      timeline: timeline || 'flexible',
      message,
      createdAt: Date.now(),
      status: 'new',
      source,
      notes: '',
      replies: [],
    };
    serverLeads.unshift(record);
    if (serverLeads.length > 200) {
      serverLeads.length = 200;
    }
    res.status(201).json({ lead: record });
  });

  app.get('/api/admin/leads', (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    res.json({ leads: serverLeads });
  });

  app.patch('/api/admin/leads/:id', (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    const leadId = req.params.id;
    const lead = serverLeads.find((item) => item.id === leadId);
    if (!lead) {
      res.status(404).json({ error: 'Lead not found on server.' });
      return;
    }
    const nextStatus = req.body?.status;
    if (nextStatus === 'new' || nextStatus === 'reviewed' || nextStatus === 'replied') {
      lead.status = nextStatus;
    }
    if (typeof req.body?.notes === 'string') {
      lead.notes = req.body.notes.slice(0, 2000);
    }
    res.json({ lead });
  });

  app.delete('/api/admin/leads/:id', (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    const idx = serverLeads.findIndex((item) => item.id === req.params.id);
    if (idx !== -1) {
      serverLeads.splice(idx, 1);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/mail/status', (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }
    const cfg = getMailConfig();
    res.json({
      configured: cfg.configured,
      provider: cfg.provider,
      senderAddress: cfg.senderAddress,
    });
  });

  app.post('/api/admin/leads/reply', async (req: Request, res: Response) => {
    const session = verifySessionToken(req.headers.authorization);
    if (!session.valid || !session.user) {
      res.status(401).json({ error: 'Admin authentication required.' });
      return;
    }

    const leadId = typeof req.body?.leadId === 'string' ? req.body.leadId.trim() : '';
    const toEmail = typeof req.body?.toEmail === 'string' ? stripCrlf(req.body.toEmail) : '';
    const recipientName =
      typeof req.body?.recipientName === 'string' ? stripCrlf(req.body.recipientName) : '';
    const subject = typeof req.body?.subject === 'string' ? stripCrlf(req.body.subject) : '';
    const replyBody = typeof req.body?.replyBody === 'string' ? req.body.replyBody.trim() : '';

    if (!EMAIL_RE.test(toEmail)) {
      res.status(400).json({ error: 'Valid recipient email address is required.' });
      return;
    }
    if (subject.length < 2 || subject.length > 200) {
      res.status(400).json({ error: 'Reply subject must be between 2 and 200 characters.' });
      return;
    }
    if (replyBody.length < 2 || replyBody.length > 10000) {
      res.status(400).json({ error: 'Reply message must be between 2 and 10000 characters.' });
      return;
    }

    const cfg = getMailConfig();
    const sentBy = `@${session.user.username}`;
    let deliveryMode: 'smtp' | 'resend' | 'recorded' = 'recorded';
    let delivered = false;
    let deliveryError: string | null = null;

    if (cfg.provider === 'resend') {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${cfg.resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: cfg.resendFrom,
            to: [toEmail],
            subject,
            text: replyBody,
          }),
        });
        if (resendRes.ok) {
          deliveryMode = 'resend';
          delivered = true;
        } else {
          const errJson = (await resendRes.json().catch(() => ({}))) as { message?: string };
          deliveryError = errJson.message || `Resend returned HTTP ${resendRes.status}`;
        }
      } catch {
        deliveryError = 'Network error dispatching email via Resend.';
      }
    } else if (cfg.provider === 'smtp') {
      try {
        const transporter = nodemailer.createTransport({
          host: cfg.smtpHost,
          port: cfg.smtpPort,
          secure: cfg.smtpPort === 465,
          auth: {
            user: cfg.smtpUser,
            pass: cfg.smtpPass,
          },
        });
        await transporter.sendMail({
          from: cfg.smtpFrom,
          to: recipientName ? `"${recipientName.replace(/"/g, '')}" <${toEmail}>` : toEmail,
          subject,
          text: replyBody,
        });
        deliveryMode = 'smtp';
        delivered = true;
      } catch (err) {
        deliveryError = err instanceof Error ? err.message : 'SMTP delivery failed.';
      }
    }

    if (cfg.configured && !delivered) {
      res.status(502).json({
        error: deliveryError || 'Failed to send email reply via configured mail transport.',
      });
      return;
    }

    const replyRecord: ServerLeadReplyRecord = {
      id: `rep-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      subject,
      body: replyBody,
      sentAt: Date.now(),
      sentBy,
      deliveryMode,
    };

    const existingLead = serverLeads.find((l) => l.id === leadId);
    if (existingLead) {
      existingLead.status = 'replied';
      existingLead.replies.unshift(replyRecord);
    }

    const mailtoUrl = `mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(replyBody)}`;

    res.json({
      ok: true,
      delivered,
      deliveryMode,
      replyRecord,
      mailtoUrl,
      setupHint: cfg.configured
        ? null
        : 'Server SMTP/Resend secrets are not configured yet. Reply was logged to the lead timeline and can also be launched in your mail app.',
    });
  });

  // --- Discord OAuth2 Routes ---

  app.get('/api/auth/discord/status', (req: Request, res: Response) => {
    const clientId = process.env.DISCORD_CLIENT_ID?.trim();
    const clientSecret = process.env.DISCORD_CLIENT_SECRET?.trim();
    const configured = Boolean(clientId && clientSecret);
    const originParam = typeof req.query.origin === 'string' ? req.query.origin : undefined;
    const callbackUrl = resolveDiscordRedirectUri(originParam);
    const session = verifySignedToken(req.headers.authorization, 'discord');
    const user =
      session.valid && session.decoded && typeof session.decoded.user === 'object'
        ? (session.decoded.user as DiscordUserProfile)
        : null;

    res.json({
      configured,
      callbackUrl,
      authenticated: Boolean(user),
      user,
    });
  });

  app.get('/api/auth/discord/url', (req: Request, res: Response) => {
    const clientId = process.env.DISCORD_CLIENT_ID?.trim();
    const clientSecret = process.env.DISCORD_CLIENT_SECRET?.trim();
    const originParam = typeof req.query.origin === 'string' ? req.query.origin : undefined;
    const redirectUri = resolveDiscordRedirectUri(originParam);

    if (!clientId || !clientSecret) {
      res.status(503).json({
        configured: false,
        callbackUrl: redirectUri,
        error:
          'Discord OAuth is not configured yet. Add DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET in AI Studio Secrets.',
      });
      return;
    }

    prunePendingOAuthMaps();
    if (pendingDiscordStates.size > 500) {
      pendingDiscordStates.clear();
    }

    const state = crypto.randomBytes(24).toString('hex');
    const openerOrigin = isAllowedClientOrigin(originParam)
      ? new URL(originParam).origin
      : new URL(redirectUri).origin;

    pendingDiscordStates.set(state, {
      createdAt: Date.now(),
      redirectUri,
      openerOrigin,
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'identify email',
      state,
      prompt: 'consent',
    });

    res.json({
      configured: true,
      url: `https://discord.com/api/oauth2/authorize?${params.toString()}`,
      redirectUri,
    });
  });

  const handleDiscordCallback = async (req: Request, res: Response) => {
    const errorParam = typeof req.query.error === 'string' ? req.query.error : '';
    const stateParam = typeof req.query.state === 'string' ? req.query.state : '';
    const codeParam = typeof req.query.code === 'string' ? req.query.code : '';

    prunePendingOAuthMaps();
    const stateRecord = stateParam ? pendingDiscordStates.get(stateParam) : undefined;
    if (stateParam) {
      pendingDiscordStates.delete(stateParam);
    }

    const targetOrigin = stateRecord?.openerOrigin || '*';

    if (errorParam) {
      sendPopupResultHtml(
        res,
        { type: 'DISCORD_OAUTH_ERROR', error: 'Discord authorization was cancelled.' },
        targetOrigin,
        'Discord Sign-In Cancelled',
        'You can close this window and return to the app.'
      );
      return;
    }

    if (!stateRecord || !codeParam) {
      sendPopupResultHtml(
        res,
        { type: 'DISCORD_OAUTH_ERROR', error: 'Invalid or expired Discord OAuth state.' },
        targetOrigin,
        'Authentication Error',
        'Invalid or expired authorization session. Please try again.'
      );
      return;
    }

    const clientId = process.env.DISCORD_CLIENT_ID?.trim();
    const clientSecret = process.env.DISCORD_CLIENT_SECRET?.trim();
    if (!clientId || !clientSecret) {
      sendPopupResultHtml(
        res,
        { type: 'DISCORD_OAUTH_ERROR', error: 'Server missing Discord OAuth credentials.' },
        targetOrigin,
        'Configuration Error',
        'Discord OAuth environment credentials are missing.'
      );
      return;
    }

    try {
      const tokenBody = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code: codeParam,
        redirect_uri: stateRecord.redirectUri,
      });

      const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: tokenBody.toString(),
      });

      if (!tokenRes.ok) {
        sendPopupResultHtml(
          res,
          { type: 'DISCORD_OAUTH_ERROR', error: 'Failed to exchange Discord authorization code.' },
          targetOrigin,
          'Discord Token Exchange Failed',
          'Please confirm the Redirect URI matches your Discord Developer Portal settings.'
        );
        return;
      }

      const tokenJson = (await tokenRes.json()) as { access_token?: string };
      if (!tokenJson.access_token) {
        throw new Error('Missing access_token in Discord token response.');
      }

      const meRes = await fetch('https://discord.com/api/users/@me', {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      });

      if (!meRes.ok) {
        throw new Error('Failed to fetch Discord user profile.');
      }

      const meJson = (await meRes.json()) as {
        id: string;
        username: string;
        global_name?: string | null;
        avatar?: string | null;
        email?: string | null;
        verified?: boolean;
      };

      const user: DiscordUserProfile = {
        id: String(meJson.id),
        username: String(meJson.username),
        globalName: meJson.global_name ? String(meJson.global_name) : null,
        avatarUrl: buildDiscordAvatarUrl(String(meJson.id), meJson.avatar),
        email: meJson.email ? String(meJson.email) : null,
        verified: Boolean(meJson.verified),
      };

      const exchangeCode = crypto.randomBytes(24).toString('hex');
      pendingDiscordExchanges.set(exchangeCode, {
        createdAt: Date.now(),
        user,
      });

      sendPopupResultHtml(
        res,
        { type: 'DISCORD_OAUTH_SUCCESS', exchangeCode },
        targetOrigin,
        'Discord Connected',
        'Authentication successful. Returning to application...'
      );
    } catch {
      sendPopupResultHtml(
        res,
        { type: 'DISCORD_OAUTH_ERROR', error: 'Unable to complete Discord sign-in.' },
        targetOrigin,
        'Discord Authentication Error',
        'Something went wrong communicating with Discord.'
      );
    }
  };

  app.get(['/api/auth/discord/callback', '/api/auth/discord/callback/'], handleDiscordCallback);

  app.post('/api/auth/discord/exchange', (req: Request, res: Response) => {
    const exchangeCode = typeof req.body?.exchangeCode === 'string' ? req.body.exchangeCode.trim() : '';
    prunePendingOAuthMaps();

    if (!exchangeCode) {
      res.status(400).json({ error: 'Exchange code is required.' });
      return;
    }

    const record = pendingDiscordExchanges.get(exchangeCode);
    if (!record) {
      res.status(401).json({ error: 'Invalid or expired Discord exchange code.' });
      return;
    }
    pendingDiscordExchanges.delete(exchangeCode);

    recordDiscordActivity({
      eventType: 'discord_oauth_login',
      outcome: 'success',
      discordId: record.user.id,
      username: record.user.username,
      globalName: record.user.globalName,
      avatarUrl: record.user.avatarUrl,
      detail: 'Completed Discord OAuth2 sign-in',
    });

    const { token, expiresAt } = issueDiscordSessionToken(record.user);
    res.json({ token, expiresAt, user: record.user });
  });

  app.post('/api/auth/discord/logout', (req: Request, res: Response) => {
    const check = verifySignedToken(req.headers.authorization, 'discord');
    if (check.token) {
      revokedTokens.add(check.token);
      const user =
        check.decoded && typeof check.decoded.user === 'object'
          ? (check.decoded.user as DiscordUserProfile)
          : null;
      if (user) {
        recordDiscordActivity({
          eventType: 'discord_logout',
          outcome: 'info',
          discordId: user.id,
          username: user.username,
          globalName: user.globalName,
          avatarUrl: user.avatarUrl,
          detail: 'Signed out of Discord session',
        });
      }
    }
    res.json({ ok: true });
  });

  // --- Live Discord Community Stats & Voice Channel Activity Proxy ---
  app.get('/api/discord/community', async (req: Request, res: Response) => {
    const queryGuildId = typeof req.query.guildId === 'string' ? req.query.guildId.trim() : '';
    const queryInviteCode = typeof req.query.inviteCode === 'string' ? req.query.inviteCode.trim() : '';

    if (queryGuildId && !DISCORD_SNOWFLAKE_RE.test(queryGuildId)) {
      res.status(400).json({ error: 'Invalid Discord Guild ID format (expected 17-22 digit ID).' });
      return;
    }

    if (queryInviteCode && !DISCORD_INVITE_RE.test(queryInviteCode)) {
      res.status(400).json({ error: 'Invalid Discord Invite Code format.' });
      return;
    }

    const envGuildId = process.env.DISCORD_GUILD_ID?.trim() || '';
    const envInviteCode = process.env.DISCORD_INVITE_CODE?.trim() || '';
    const botToken = process.env.DISCORD_BOT_TOKEN?.trim() || '';

    const effectiveGuildId =
      queryGuildId || (DISCORD_SNOWFLAKE_RE.test(envGuildId) ? envGuildId : '');
    let effectiveInviteCode =
      queryInviteCode || (DISCORD_INVITE_RE.test(envInviteCode) ? envInviteCode : '');

    if (!effectiveGuildId && !effectiveInviteCode) {
      res.json({
        configured: false,
        guildId: null,
        inviteCode: null,
        serverName: null,
        iconUrl: null,
        inviteUrl: null,
        totalMembers: null,
        onlineMembers: null,
        activeVoiceMembers: 0,
        widgetEnabled: false,
        widgetError: null,
        voiceChannels: [],
        onlinePreview: [],
        fetchedAt: new Date().toISOString(),
      });
      return;
    }

    interface DiscordWidgetPayload {
      id?: string;
      name?: string;
      instant_invite?: string | null;
      presence_count?: number;
      channels?: Array<{ id: string; name: string; position: number }>;
      members?: Array<{
        id: string;
        username: string;
        status?: string;
        avatar_url?: string;
        channel_id?: string;
        mute?: boolean;
        deaf?: boolean;
        self_mute?: boolean;
        self_deaf?: boolean;
        suppress?: boolean;
        game?: { name?: string };
      }>;
    }

    interface DiscordInvitePayload {
      code?: string;
      approximate_member_count?: number;
      approximate_presence_count?: number;
      guild?: { id?: string; name?: string; icon?: string | null };
    }

    interface DiscordBotGuildPayload {
      id?: string;
      name?: string;
      icon?: string | null;
      approximate_member_count?: number;
      approximate_presence_count?: number;
    }

    interface DiscordBotChannel {
      id: string;
      name?: string;
      type: number;
      position?: number;
    }

    let serverName: string | null = null;
    let iconUrl: string | null = null;
    let inviteUrl: string | null = null;
    let totalMembers: number | null = null;
    let onlineMembers: number | null = null;
    let widgetEnabled = false;
    let widgetError: string | null = null;

    const voiceChannels: Array<{
      id: string;
      name: string;
      position: number;
      activeCount: number;
      participants: Array<{
        id: string;
        username: string;
        avatarUrl: string;
        status: string;
        gameName: string | null;
        muted: boolean;
        deafened: boolean;
      }>;
    }> = [];

    const onlinePreview: Array<{
      id: string;
      username: string;
      avatarUrl: string;
      status: string;
      gameName: string | null;
      inVoice: boolean;
    }> = [];

    // 1. Fetch Discord Widget API (live voice channels + active voice participants + presence_count)
    if (effectiveGuildId) {
      const widgetRes = await fetchJsonWithTimeout<DiscordWidgetPayload>(
        `https://discord.com/api/guilds/${effectiveGuildId}/widget.json`
      );
      if (widgetRes.ok && widgetRes.data) {
        widgetEnabled = true;
        const w = widgetRes.data;
        if (typeof w.name === 'string' && w.name.trim()) {
          serverName = w.name.trim();
        }
        if (typeof w.presence_count === 'number') {
          onlineMembers = w.presence_count;
        }
        const safeInstantInvite = sanitizeDiscordInviteUrl(w.instant_invite);
        if (safeInstantInvite) {
          inviteUrl = safeInstantInvite;
          if (!effectiveInviteCode) {
            const match = safeInstantInvite.match(/(?:discord\.com\/invite|discord\.gg)\/([a-zA-Z0-9-]{2,32})/);
            if (match?.[1]) {
              effectiveInviteCode = match[1];
            }
          }
        }

        const rawMembers = Array.isArray(w.members) ? w.members : [];
        const rawChannels = Array.isArray(w.channels) ? w.channels : [];

        for (const ch of rawChannels) {
          const participants = rawMembers
            .filter((m) => m.channel_id === ch.id)
            .map((m) => ({
              id: String(m.id),
              username: String(m.username || 'Member'),
              avatarUrl: sanitizeSafeDiscordMediaUrl(m.avatar_url),
              status: String(m.status || 'online'),
              gameName: typeof m.game?.name === 'string' ? m.game.name : null,
              muted: Boolean(m.mute || m.self_mute || m.suppress),
              deafened: Boolean(m.deaf || m.self_deaf),
            }));
          voiceChannels.push({
            id: String(ch.id),
            name: String(ch.name || 'Voice Channel'),
            position: typeof ch.position === 'number' ? ch.position : 0,
            activeCount: participants.length,
            participants,
          });
        }

        voiceChannels.sort((a, b) => b.activeCount - a.activeCount || a.position - b.position);

        for (const m of rawMembers.slice(0, 12)) {
          onlinePreview.push({
            id: String(m.id),
            username: String(m.username || 'Member'),
            avatarUrl: sanitizeSafeDiscordMediaUrl(m.avatar_url),
            status: String(m.status || 'online'),
            gameName: typeof m.game?.name === 'string' ? m.game.name : null,
            inVoice: Boolean(m.channel_id),
          });
        }
      } else if (widgetRes.status === 403) {
        widgetError =
          'Discord Server Widget is disabled. Enable "Server Widget" in Discord Server Settings -> Engagement.';
      } else if (widgetRes.status === 404) {
        widgetError = 'Discord server not found for the configured Guild ID.';
      } else if (!widgetRes.ok) {
        widgetError = 'Unable to reach Discord Guild Widget API.';
      }
    }

    // 2. Fetch Discord Invite API (provides total approximate_member_count & guild metadata without bot token)
    if (effectiveInviteCode) {
      const inviteRes = await fetchJsonWithTimeout<DiscordInvitePayload>(
        `https://discord.com/api/v10/invites/${effectiveInviteCode}?with_counts=true`
      );
      if (inviteRes.ok && inviteRes.data) {
        const inv = inviteRes.data;
        if (typeof inv.approximate_member_count === 'number') {
          totalMembers = inv.approximate_member_count;
        }
        if (onlineMembers === null && typeof inv.approximate_presence_count === 'number') {
          onlineMembers = inv.approximate_presence_count;
        }
        if (!serverName && typeof inv.guild?.name === 'string') {
          serverName = inv.guild.name;
        }
        if (!iconUrl && inv.guild?.id) {
          iconUrl = buildDiscordGuildIconUrl(inv.guild.id, inv.guild.icon);
        }
        if (!inviteUrl && inv.code && DISCORD_INVITE_RE.test(inv.code)) {
          inviteUrl = `https://discord.gg/${inv.code}`;
        }
      }
    }

    // 3. Optional Discord Bot Token enrichment (when DISCORD_BOT_TOKEN & Guild ID are set)
    if (botToken && effectiveGuildId) {
      const botGuildRes = await fetchJsonWithTimeout<DiscordBotGuildPayload>(
        `https://discord.com/api/v10/guilds/${effectiveGuildId}?with_counts=true`,
        { Authorization: `Bot ${botToken}` }
      );
      if (botGuildRes.ok && botGuildRes.data) {
        if (typeof botGuildRes.data.approximate_member_count === 'number') {
          totalMembers = botGuildRes.data.approximate_member_count;
        }
        if (typeof botGuildRes.data.approximate_presence_count === 'number') {
          onlineMembers = botGuildRes.data.approximate_presence_count;
        }
        if (!serverName && botGuildRes.data.name) {
          serverName = botGuildRes.data.name;
        }
        if (!iconUrl && botGuildRes.data.id) {
          iconUrl = buildDiscordGuildIconUrl(botGuildRes.data.id, botGuildRes.data.icon);
        }
      }

      if (voiceChannels.length === 0) {
        const botChannelsRes = await fetchJsonWithTimeout<DiscordBotChannel[]>(
          `https://discord.com/api/v10/guilds/${effectiveGuildId}/channels`,
          { Authorization: `Bot ${botToken}` }
        );
        if (botChannelsRes.ok && Array.isArray(botChannelsRes.data)) {
          for (const ch of botChannelsRes.data) {
            if (ch.type === 2 || ch.type === 13) {
              voiceChannels.push({
                id: String(ch.id),
                name: String(ch.name || 'Voice'),
                position: typeof ch.position === 'number' ? ch.position : 0,
                activeCount: 0,
                participants: [],
              });
            }
          }
          voiceChannels.sort((a, b) => a.position - b.position);
        }
      }
    }

    const activeVoiceMembers = voiceChannels.reduce((acc, ch) => acc + ch.activeCount, 0);

    res.json({
      configured: true,
      guildId: effectiveGuildId || null,
      inviteCode: effectiveInviteCode || null,
      serverName,
      iconUrl,
      inviteUrl,
      totalMembers,
      onlineMembers,
      activeVoiceMembers,
      widgetEnabled,
      widgetError,
      voiceChannels,
      onlinePreview,
      fetchedAt: new Date().toISOString(),
    });
  });

  // --- GitHub Latest User Repositories Proxy (5-minute cache) ---
  const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
  const githubReposCache = new Map<string, { expiresAt: number; repos: unknown[] }>();

  app.get('/api/github/repos', async (req: Request, res: Response) => {
    const rawUser = typeof req.query.username === 'string' ? req.query.username.trim() : 'kingplayz1';
    if (!GITHUB_USERNAME_RE.test(rawUser)) {
      res.status(400).json({ error: 'Invalid GitHub username.' });
      return;
    }

    const cacheKey = rawUser.toLowerCase();
    const cached = githubReposCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ username: rawUser, source: 'cache', repos: cached.repos });
      return;
    }

    try {
      const ghHeaders: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'devsys-portfolio-app',
      };
      const ghToken = process.env.GITHUB_TOKEN?.trim();
      if (ghToken) {
        ghHeaders.Authorization = `Bearer ${ghToken}`;
      }

      const ghRes = await fetchJsonWithTimeout<
        Array<{
          id: number;
          name: string;
          full_name: string;
          description: string | null;
          html_url: string;
          stargazers_count: number;
          forks_count: number;
          language: string | null;
          pushed_at: string;
          updated_at: string;
          fork: boolean;
          archived: boolean;
          topics?: string[];
        }>
      >(
        `https://api.github.com/users/${encodeURIComponent(rawUser)}/repos?sort=pushed&direction=desc&per_page=20`,
        ghHeaders
      );

      if (!ghRes.ok || !Array.isArray(ghRes.data)) {
        if (cached) {
          res.json({ username: rawUser, source: 'stale-cache', repos: cached.repos });
          return;
        }
        res.status(ghRes.status || 502).json({ error: 'Unable to fetch GitHub repositories right now.' });
        return;
      }

      const cleaned = ghRes.data
        .filter((r) => !r.archived)
        .map((r) => ({
          id: r.id,
          name: r.name,
          full_name: r.full_name,
          description: r.description,
          html_url: r.html_url,
          stargazers_count: r.stargazers_count || 0,
          forks_count: r.forks_count || 0,
          language: r.language || 'Code',
          pushed_at: r.pushed_at,
          updated_at: r.updated_at,
          fork: Boolean(r.fork),
          topics: Array.isArray(r.topics) ? r.topics : [],
        }));

      githubReposCache.set(cacheKey, {
        expiresAt: Date.now() + 1000 * 60 * 5,
        repos: cleaned,
      });

      res.json({ username: rawUser, source: 'live', repos: cleaned });
    } catch {
      res.status(502).json({ error: 'Failed to reach GitHub API.' });
    }
  });

  // --- SpeedTest Server Diagnostic & Streaming Throughput Endpoints ---
  const SPEEDTEST_CHUNK = crypto.randomBytes(65536);

  app.get('/api/speedtest/info', async (req: Request, res: Response) => {
    const fwd = req.headers['x-forwarded-for'];
    const rawIp =
      (typeof fwd === 'string' ? fwd.split(',')[0].trim() : Array.isArray(fwd) ? fwd[0] : '') ||
      req.socket.remoteAddress ||
      '127.0.0.1';
    const cleanIp = rawIp.replace(/^::ffff:/, '');
    const isLoopback =
      cleanIp === '127.0.0.1' ||
      cleanIp === '::1' ||
      cleanIp.startsWith('10.') ||
      cleanIp.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(cleanIp);

    let isp = isLoopback ? 'Direct App Runtime / Localhost' : 'Cloud Edge Peering';
    let location = isLoopback ? 'Local Network' : 'Cloud Edge';

    if (!isLoopback) {
      const geo = await fetchJsonWithTimeout<{
        success?: boolean;
        connection?: { isp?: string; org?: string };
        city?: string;
        country_code?: string;
      }>(`https://ipwho.is/${encodeURIComponent(cleanIp)}`);
      if (geo.ok && geo.data?.success !== false) {
        isp = geo.data?.connection?.isp || geo.data?.connection?.org || isp;
        if (geo.data?.city && geo.data?.country_code) {
          location = `${geo.data.city}, ${geo.data.country_code}`;
        }
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ip: cleanIp,
      isp,
      location,
      timestamp: Date.now(),
    });
  });

  app.get('/api/speedtest/ping', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.status(200).json({ ok: true, t: Date.now() });
  });

  app.get('/api/speedtest/download', (req: Request, res: Response) => {
    const requested = Number(req.query.bytes);
    const totalBytes = Number.isFinite(requested)
      ? Math.max(1024, Math.min(25_000_000, Math.floor(requested)))
      : 1_000_000;

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', String(totalBytes));
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('X-Accel-Buffering', 'no');

    let sent = 0;
    let closed = false;

    const onClose = () => {
      closed = true;
    };
    req.on('close', onClose);
    res.on('close', onClose);

    const pushChunks = () => {
      while (!closed && sent < totalBytes) {
        const remaining = totalBytes - sent;
        const slice =
          remaining >= SPEEDTEST_CHUNK.length
            ? SPEEDTEST_CHUNK
            : SPEEDTEST_CHUNK.subarray(0, remaining);
        sent += slice.length;
        const ok = res.write(slice);
        if (!ok) {
          res.once('drain', pushChunks);
          return;
        }
      }
      if (!closed && sent >= totalBytes) {
        res.end();
      }
    };

    pushChunks();
  });

  app.post('/api/speedtest/upload', (req: Request, res: Response) => {
    const startedAt = Date.now();
    let receivedBytes = 0;
    const MAX_UPLOAD_BYTES = 30_000_000;
    let aborted = false;

    res.setHeader('Cache-Control', 'no-store');

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      receivedBytes += chunk.length;
      if (receivedBytes > MAX_UPLOAD_BYTES) {
        aborted = true;
        res.status(413).json({ error: 'Upload probe payload exceeds limit.' });
        req.destroy();
      }
    });

    req.on('end', () => {
      if (aborted || res.headersSent) return;
      res.status(200).json({
        ok: true,
        receivedBytes,
        elapsedMs: Date.now() - startedAt,
      });
    });

    req.on('error', () => {
      if (!res.headersSent) {
        res.status(400).json({ error: 'Upload stream interrupted.' });
      }
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] Listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

createServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
