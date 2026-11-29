import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AdminTabId, InquiryRecord, InquiryReplyRecord, SiteContent } from '../types/siteContent';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import {
  authorizeAdminWithDiscordToken,
  deleteServerLead,
  DiscordUserProfile,
  fetchDiscordAuthStatus,
  fetchServerLeads,
  logoutAdminSession,
  logoutDiscordSession,
  requestDiscordAuthUrl,
  submitPublicLead,
  subscribeDiscordOAuthCallback,
  updateServerLead,
} from '../services/discordAuthService';

export type { DiscordUserProfile };

const CONTENT_STORAGE_KEY = 'devsys_site_cms_v1';
const INQUIRIES_STORAGE_KEY = 'devsys_inquiries_v1';

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function deepMergeWithDefaults<T>(defaults: T, incoming: unknown): T {
  if (Array.isArray(defaults)) {
    return (Array.isArray(incoming) ? incoming : defaults) as unknown as T;
  }
  if (!isPlainObject(defaults) || !isPlainObject(incoming)) {
    return defaults;
  }
  const result: Record<string, unknown> = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const defVal = (defaults as Record<string, unknown>)[key];
    if (key in incoming && incoming[key] !== undefined) {
      if (Array.isArray(defVal)) {
        result[key] = Array.isArray(incoming[key]) ? incoming[key] : defVal;
      } else if (isPlainObject(defVal)) {
        result[key] = deepMergeWithDefaults(defVal, incoming[key]);
      } else if (typeof incoming[key] === typeof defVal) {
        result[key] = incoming[key];
      }
    }
  }
  return result as T;
}

function cloneDefaults(): SiteContent {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)) as SiteContent;
}

interface SiteContentContextValue {
  content: SiteContent;
  setContent: React.Dispatch<React.SetStateAction<SiteContent>>;
  updateContent: (updater: (prev: SiteContent) => SiteContent) => void;
  updateGlobal: (patch: Partial<SiteContent['global']>) => void;
  updateHome: <K extends keyof SiteContent['home']>(
    section: K,
    patch: Partial<SiteContent['home'][K]>
  ) => void;
  updateWorkPage: (patch: Partial<SiteContent['workPage']>) => void;
  updateCreativePage: (patch: Partial<SiteContent['creativePage']>) => void;
  updateAboutPage: (patch: Partial<SiteContent['aboutPage']>) => void;
  updateSpeedTestPage: (patch: Partial<SiteContent['speedTestPage']>) => void;
  updateContactPage: (patch: Partial<SiteContent['contactPage']>) => void;
  resetSection: (section: keyof SiteContent) => void;
  resetAll: () => void;
  importJson: (rawJson: string) => { ok: boolean; error?: string };
  exportJson: () => string;
  lastSavedAt: number | null;
  // Admin Drawer UI State
  isAdminOpen: boolean;
  setIsAdminOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeAdminTab: AdminTabId;
  setActiveAdminTab: React.Dispatch<React.SetStateAction<AdminTabId>>;
  adminDockSide: 'left' | 'right';
  setAdminDockSide: React.Dispatch<React.SetStateAction<'left' | 'right'>>;
  // Inquiries & Leads CRM
  inquiries: InquiryRecord[];
  addInquiry: (entry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status'>) => void;
  updateInquiryStatus: (id: string, status: InquiryRecord['status']) => void;
  updateInquiryNotes: (id: string, notes: string) => void;
  addInquiryReply: (id: string, reply: InquiryReplyRecord) => void;
  deleteInquiry: (id: string) => void;
  clearInquiries: () => void;
  refreshLeads: () => Promise<void>;
  // In-memory Admin Auth Token (never stored in localStorage/sessionStorage)
  adminToken: string | null;
  setAdminToken: React.Dispatch<React.SetStateAction<string | null>>;
  // In-memory Discord OAuth2 State
  discordToken: string | null;
  discordUser: DiscordUserProfile | null;
  discordConfigured: boolean;
  discordCallbackUrl: string;
  discordError: string | null;
  discordLoading: boolean;
  isDiscordModalOpen: boolean;
  setIsDiscordModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  refreshDiscordStatus: () => Promise<void>;
  connectWithDiscord: (onToast?: (msg: string) => void) => Promise<void>;
  disconnectDiscord: (onToast?: (msg: string) => void) => Promise<void>;
  unlockAdminWithDiscord: (tokenOverride?: string) => Promise<{ ok: boolean; error?: string }>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(() => {
    if (typeof window === 'undefined') return cloneDefaults();
    try {
      const saved = window.localStorage.getItem(CONTENT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return deepMergeWithDefaults(cloneDefaults(), parsed);
      }
    } catch {
      // ignore corrupted storage and fall back to defaults
    }
    return cloneDefaults();
  });

  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTabId>('home');
  const [adminDockSide, setAdminDockSide] = useState<'left' | 'right'>('left');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // In-memory Discord OAuth2 state
  const [discordToken, setDiscordToken] = useState<string | null>(null);
  const [discordUser, setDiscordUser] = useState<DiscordUserProfile | null>(null);
  const [discordConfigured, setDiscordConfigured] = useState(false);
  const [discordCallbackUrl, setDiscordCallbackUrl] = useState(() =>
    typeof window !== 'undefined' ? `${window.location.origin}/api/auth/discord/callback` : ''
  );
  const [discordError, setDiscordError] = useState<string | null>(null);
  const [discordLoading, setDiscordLoading] = useState(false);
  const [isDiscordModalOpen, setIsDiscordModalOpen] = useState(false);

  // Persist content changes to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
      setLastSavedAt(Date.now());
    } catch {
      // ignore storage quota errors
    }
  }, [content]);

  // Sync accent CSS variables & browser title dynamically
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.setProperty('--site-accent-primary', content.global.accentPrimary);
    root.style.setProperty('--site-accent-secondary', content.global.accentSecondary);
    root.style.setProperty('--site-accent-success', content.global.accentSuccess);
    if (content.global.brandName.trim()) {
      document.title = `${content.global.brandName} — ${content.global.brandSubtitle}`;
    }
  }, [
    content.global.accentPrimary,
    content.global.accentSecondary,
    content.global.accentSuccess,
    content.global.brandName,
    content.global.brandSubtitle,
  ]);

  // Persist inquiries
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
    } catch {
      // ignore
    }
  }, [inquiries]);

  // Keyboard shortcut Alt+Shift+A to toggle Side Admin Panel
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setIsAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updateContent = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setContent((prev) => updater(prev));
  }, []);

  const updateGlobal = useCallback((patch: Partial<SiteContent['global']>) => {
    setContent((prev) => ({
      ...prev,
      global: { ...prev.global, ...patch },
    }));
  }, []);

  const updateHome = useCallback(
    <K extends keyof SiteContent['home']>(section: K, patch: Partial<SiteContent['home'][K]>) => {
      setContent((prev) => ({
        ...prev,
        home: {
          ...prev.home,
          [section]: { ...prev.home[section], ...patch },
        },
      }));
    },
    []
  );

  const updateWorkPage = useCallback((patch: Partial<SiteContent['workPage']>) => {
    setContent((prev) => ({
      ...prev,
      workPage: { ...prev.workPage, ...patch },
    }));
  }, []);

  const updateCreativePage = useCallback((patch: Partial<SiteContent['creativePage']>) => {
    setContent((prev) => ({
      ...prev,
      creativePage: { ...prev.creativePage, ...patch },
    }));
  }, []);

  const updateAboutPage = useCallback((patch: Partial<SiteContent['aboutPage']>) => {
    setContent((prev) => ({
      ...prev,
      aboutPage: { ...prev.aboutPage, ...patch },
    }));
  }, []);

  const updateSpeedTestPage = useCallback((patch: Partial<SiteContent['speedTestPage']>) => {
    setContent((prev) => ({
      ...prev,
      speedTestPage: { ...prev.speedTestPage, ...patch },
    }));
  }, []);

  const updateContactPage = useCallback((patch: Partial<SiteContent['contactPage']>) => {
    setContent((prev) => ({
      ...prev,
      contactPage: { ...prev.contactPage, ...patch },
    }));
  }, []);

  const resetSection = useCallback((section: keyof SiteContent) => {
    const fresh = cloneDefaults();
    setContent((prev) => ({
      ...prev,
      [section]: fresh[section],
    }));
  }, []);

  const resetAll = useCallback(() => {
    setContent(cloneDefaults());
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(content, null, 2);
  }, [content]);

  const importJson = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (!isPlainObject(parsed)) {
        return { ok: false, error: 'Invalid JSON object root.' };
      }
      setContent(deepMergeWithDefaults(cloneDefaults(), parsed));
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Failed to parse JSON.' };
    }
  }, []);

  const refreshLeads = useCallback(async () => {
    if (!adminToken) return;
    try {
      const serverItems = await fetchServerLeads(adminToken);
      if (serverItems.length === 0) return;
      setInquiries((prev) => {
        const merged = new Map<string, InquiryRecord>();
        for (const localItem of prev) {
          merged.set(localItem.id, localItem);
        }
        for (const srvItem of serverItems) {
          const existing = merged.get(srvItem.id);
          merged.set(srvItem.id, {
            ...existing,
            ...srvItem,
            notes: srvItem.notes || existing?.notes || '',
            replies:
              Array.isArray(srvItem.replies) && srvItem.replies.length > 0
                ? srvItem.replies
                : existing?.replies || [],
          });
        }
        return Array.from(merged.values()).sort((a, b) => b.createdAt - a.createdAt);
      });
    } catch {
      // Ignore passive sync errors
    }
  }, [adminToken]);

  useEffect(() => {
    if (adminToken) {
      void refreshLeads();
    }
  }, [adminToken, refreshLeads]);

  const addInquiry = useCallback(
    (entry: Omit<InquiryRecord, 'id' | 'createdAt' | 'status'>) => {
      const tempId = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const next: InquiryRecord = {
        ...entry,
        id: tempId,
        createdAt: Date.now(),
        status: 'new',
        notes: '',
        replies: [],
      };
      setInquiries((prev) => [next, ...prev]);

      // Persist lead to backend CRM endpoint for Admin replies
      void submitPublicLead({
        name: entry.name,
        email: entry.email,
        scope: entry.scope,
        timeline: entry.timeline,
        message: entry.message,
        source: entry.source,
      }).then((serverLead) => {
        if (!serverLead) return;
        setInquiries((prev) =>
          prev.map((item) => (item.id === tempId ? serverLead : item))
        );
      });
    },
    []
  );

  const updateInquiryStatus = useCallback(
    (id: string, status: InquiryRecord['status']) => {
      setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      if (adminToken) {
        void updateServerLead(adminToken, id, { status });
      }
    },
    [adminToken]
  );

  const updateInquiryNotes = useCallback(
    (id: string, notes: string) => {
      setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, notes } : item)));
      if (adminToken) {
        void updateServerLead(adminToken, id, { notes });
      }
    },
    [adminToken]
  );

  const addInquiryReply = useCallback((id: string, reply: InquiryReplyRecord) => {
    setInquiries((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'replied',
              replies: [reply, ...(item.replies || [])],
            }
          : item
      )
    );
  }, []);

  const deleteInquiry = useCallback(
    (id: string) => {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      if (adminToken) {
        void deleteServerLead(adminToken, id);
      }
    },
    [adminToken]
  );

  const clearInquiries = useCallback(() => {
    setInquiries([]);
  }, []);

  const refreshDiscordStatus = useCallback(async () => {
    try {
      const data = await fetchDiscordAuthStatus(discordToken);
      if (!data) return;
      setDiscordConfigured(data.configured);
      if (data.callbackUrl) {
        setDiscordCallbackUrl(data.callbackUrl);
      }
      if (data.authenticated && data.user) {
        setDiscordUser(data.user);
      } else if (discordToken && !data.authenticated) {
        setDiscordToken(null);
        setDiscordUser(null);
        setAdminToken(null);
      }
    } catch {
      // Backend status unavailable silently ignored on initial passive check
    }
  }, [discordToken]);

  useEffect(() => {
    void refreshDiscordStatus();
  }, [refreshDiscordStatus]);

  useEffect(() => {
    return subscribeDiscordOAuthCallback({
      onStartExchange: () => {
        setDiscordLoading(true);
        setDiscordError(null);
      },
      onAuthenticated: (result) => {
        setDiscordToken(result.token);
        setDiscordUser(result.user);
        setDiscordError(null);
        setDiscordLoading(false);
      },
      onError: (message) => {
        setDiscordLoading(false);
        setDiscordError(message);
      },
    });
  }, []);

  const connectWithDiscord = useCallback(async (onToast?: (msg: string) => void) => {
    if (typeof window === 'undefined') return;
    setDiscordError(null);
    setDiscordLoading(true);
    try {
      const data = await requestDiscordAuthUrl();

      if (data.callbackUrl) {
        setDiscordCallbackUrl(data.callbackUrl);
      }

      if (!data.ok || !data.url) {
        setDiscordConfigured(data.configured);
        const errText =
          data.error ||
          'Discord OAuth credentials are not configured yet on the server.';
        setDiscordError(errText);
        onToast?.(errText);
        setDiscordLoading(false);
        return;
      }

      // Open Discord's external authorize URL directly (never the app container route)
      const popup = window.open(
        data.url,
        'discord_oauth_popup',
        'width=560,height=720,menubar=no,toolbar=no,status=no'
      );

      if (!popup) {
        const blockedMsg = 'Please allow popups for this site to sign in with Discord.';
        setDiscordError(blockedMsg);
        onToast?.(blockedMsg);
        setDiscordLoading(false);
        return;
      }

      // If user closes popup manually before completing OAuth, reset loading indicator gracefully
      const closeWatch = window.setInterval(() => {
        if (popup.closed) {
          window.clearInterval(closeWatch);
          setDiscordLoading(false);
        }
      }, 600);
    } catch {
      const errMsg = 'Unable to initiate Discord login. Check server connection.';
      setDiscordError(errMsg);
      onToast?.(errMsg);
      setDiscordLoading(false);
    }
  }, []);

  const unlockAdminWithDiscord = useCallback(
    async (tokenOverride?: string): Promise<{ ok: boolean; error?: string }> => {
      const activeDiscordToken = tokenOverride || discordToken;
      if (!activeDiscordToken) {
        return { ok: false, error: 'Sign in with Discord first to unlock Admin.' };
      }
      try {
        const res = await authorizeAdminWithDiscordToken(activeDiscordToken);
        if (!res.ok || !res.token) {
          return {
            ok: false,
            error: res.error || 'Discord account is not authorized to access Admin.',
          };
        }
        setAdminToken(res.token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to verify Admin Discord authorization with server.' };
      }
    },
    [discordToken]
  );

  const disconnectDiscord = useCallback(
    async (onToast?: (msg: string) => void) => {
      try {
        if (discordToken) {
          await logoutDiscordSession(discordToken);
        }
        if (adminToken) {
          await logoutAdminSession(adminToken);
        }
      } catch {
        // Ignore network failures on client sign-out cleanup
      } finally {
        if (typeof window !== 'undefined') {
          const authStorageKeys = [
            'devsys_discord_auth_v1',
            'devsys_admin_auth_v1',
            'discord_auth_state',
            'discord_user',
            'admin_token',
          ];
          for (const key of authStorageKeys) {
            try {
              window.localStorage.removeItem(key);
              window.sessionStorage.removeItem(key);
            } catch {
              // ignore storage access issues
            }
          }
        }
        setDiscordToken(null);
        setDiscordUser(null);
        setAdminToken(null);
        setDiscordError(null);
        onToast?.('Signed out and cleared authentication session');
      }
    },
    [discordToken, adminToken]
  );

  return (
    <SiteContentContext.Provider
      value={{
        content,
        setContent,
        updateContent,
        updateGlobal,
        updateHome,
        updateWorkPage,
        updateCreativePage,
        updateAboutPage,
        updateSpeedTestPage,
        updateContactPage,
        resetSection,
        resetAll,
        importJson,
        exportJson,
        lastSavedAt,
        isAdminOpen,
        setIsAdminOpen,
        activeAdminTab,
        setActiveAdminTab,
        adminDockSide,
        setAdminDockSide,
        inquiries,
        addInquiry,
        updateInquiryStatus,
        updateInquiryNotes,
        addInquiryReply,
        deleteInquiry,
        clearInquiries,
        refreshLeads,
        adminToken,
        setAdminToken,
        discordToken,
        discordUser,
        discordConfigured,
        discordCallbackUrl,
        discordError,
        discordLoading,
        isDiscordModalOpen,
        setIsDiscordModalOpen,
        refreshDiscordStatus,
        connectWithDiscord,
        disconnectDiscord,
        unlockAdminWithDiscord,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
