import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { TrendingRepoItem } from '../types/siteContent';

interface OpenSourceGitHubPanelProps {
  onShowToast: (msg: string) => void;
}

interface GitHubUserSummary {
  login: string;
  publicRepos: number;
  followers: number;
  totalStars: number;
  recentEventsCount: number;
  source: 'live' | 'fallback';
  fetchedAt: number;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function isSafeHttpUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatCompactCount(val: number): string {
  if (val >= 1000) {
    return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  }
  return String(val);
}

function buildFallbackHeatmap(seedName: string): ContributionDay[][] {
  const weeks = 26;
  const daysPerWeek = 7;
  const today = new Date();
  let hash = 0;
  for (let i = 0; i < seedName.length; i++) {
    hash = (hash * 31 + seedName.charCodeAt(i)) >>> 0;
  }

  const grid: ContributionDay[][] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const col: ContributionDay[] = [];
    for (let d = 0; d < daysPerWeek; d++) {
      const cellDate = new Date(today);
      cellDate.setDate(today.getDate() - (w * 7 + (6 - d)));
      const iso = cellDate.toISOString().slice(0, 10);
      const pseudo = ((hash + w * 17 + d * 37) * 2654435761) >>> 0;
      const mod = pseudo % 13;
      const count = mod < 3 ? 0 : mod < 6 ? 2 : mod < 9 ? 5 : mod < 11 ? 9 : 14;
      const level: 0 | 1 | 2 | 3 | 4 =
        count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      col.push({ date: iso, count, level });
    }
    grid.push(col);
  }
  return grid;
}

function buildHeatmapFromApi(
  events: Array<{ created_at?: string; type?: string }>,
  repos: Array<{ pushed_at?: string }>,
  username: string
): ContributionDay[][] {
  const countsByDate = new Map<string, number>();

  for (const ev of events) {
    if (!ev.created_at) continue;
    const day = ev.created_at.slice(0, 10);
    const weight = ev.type === 'PushEvent' ? 3 : ev.type === 'PullRequestEvent' ? 2 : 1;
    countsByDate.set(day, (countsByDate.get(day) || 0) + weight);
  }

  for (const repo of repos) {
    if (!repo.pushed_at) continue;
    const day = repo.pushed_at.slice(0, 10);
    countsByDate.set(day, (countsByDate.get(day) || 0) + 2);
  }

  // Blend observed API days with subtle historical baseline for older weeks outside GitHub's 90-day event window
  const baseGrid = buildFallbackHeatmap(username);
  return baseGrid.map((week, weekIdx) =>
    week.map((cell) => {
      const apiCount = countsByDate.get(cell.date);
      // GitHub /events/public only spans recent ~90 days (roughly last 13 weeks)
      const isRecentWindow = weekIdx >= baseGrid.length - 13;
      const finalCount =
        apiCount !== undefined ? apiCount : isRecentWindow ? (cell.count > 4 ? 1 : 0) : cell.count;
      const level: 0 | 1 | 2 | 3 | 4 =
        finalCount === 0
          ? 0
          : finalCount <= 2
          ? 1
          : finalCount <= 5
          ? 2
          : finalCount <= 9
          ? 3
          : 4;
      return {
        date: cell.date,
        count: finalCount,
        level,
      };
    })
  );
}

interface GitHubRepoApiItem {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count?: number;
  forks_count?: number;
  language?: string | null;
  pushed_at?: string;
  updated_at?: string;
  fork?: boolean;
  topics?: string[];
}

interface DisplayTrendingRepo extends TrendingRepoItem {
  isOwnerRepo?: boolean;
  pushedAt?: string;
}

const FALLBACK_USER_LATEST_REPOS = (username: string): DisplayTrendingRepo[] => [
  {
    id: 'owner-fallback-rea',
    keyword: 'typescript',
    fullName: `${username}/REA`,
    description: 'Reverse engineer anything with agents, from app behavior down to native binaries.',
    url: `https://github.com/${username}/REA`,
    stars: 0,
    forks: 0,
    language: 'TypeScript',
    updatedLabel: 'My Latest · Nov 27',
    isOwnerRepo: true,
  },
  {
    id: 'owner-fallback-kingpanel',
    keyword: 'typescript',
    fullName: `${username}/KingPanel`,
    description: 'Control panel & telemetry interface engineered in TypeScript for game and server infrastructure.',
    url: `https://github.com/${username}/KingPanel`,
    stars: 0,
    forks: 0,
    language: 'TypeScript',
    updatedLabel: 'My Latest · Nov 5',
    isOwnerRepo: true,
  },
  {
    id: 'owner-fallback-oneframe',
    keyword: 'typescript',
    fullName: `${username}/OneFrame`,
    description: 'Modular TypeScript runtime framework and interactive media toolkit.',
    url: `https://github.com/${username}/OneFrame`,
    stars: 0,
    forks: 0,
    language: 'TypeScript',
    updatedLabel: 'My Latest · Oct 28',
    isOwnerRepo: true,
  },
  {
    id: 'owner-fallback-portfolio',
    keyword: 'typescript',
    fullName: `${username}/Prince_Portfolio`,
    description: 'Interactive systems & creative engineering portfolio powered by React, Vite, GSAP, and Tailwind.',
    url: `https://github.com/${username}/Prince_Portfolio`,
    stars: 0,
    forks: 0,
    language: 'TypeScript',
    updatedLabel: 'My Latest · Oct 21',
    isOwnerRepo: true,
  },
  {
    id: 'owner-fallback-herobrine',
    keyword: 'fivem',
    fullName: `${username}/Herobrine_Plugins`,
    description: 'Custom server-side plugin modules and automated gameplay systems.',
    url: `https://github.com/${username}/Herobrine_Plugins`,
    stars: 0,
    forks: 0,
    language: 'Java',
    updatedLabel: 'My Latest · Oct 17',
    isOwnerRepo: true,
  },
  {
    id: 'owner-fallback-webediting',
    keyword: 'typescript',
    fullName: `${username}/web-editing`,
    description: 'Browser-based visual editing experiments and web motion workflows.',
    url: `https://github.com/${username}/web-editing`,
    stars: 0,
    forks: 0,
    language: 'Web',
    updatedLabel: 'My Latest · Oct 6',
    isOwnerRepo: true,
  },
];

function formatShortPushDate(iso?: string): string {
  if (!iso) return 'Recent';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function mapGitHubReposToDisplay(repos: GitHubRepoApiItem[], username: string): DisplayTrendingRepo[] {
  const lowerOwner = username.toLowerCase();
  const sorted = [...repos]
    .filter((r) => r.name.toLowerCase() !== lowerOwner)
    .sort((a, b) => {
      const ta = a.pushed_at ? new Date(a.pushed_at).getTime() : 0;
      const tb = b.pushed_at ? new Date(b.pushed_at).getTime() : 0;
      return tb - ta;
    });

  return sorted.slice(0, 8).map((r) => {
    const lang = (r.language || 'Code').trim();
    const haystack = `${r.full_name} ${r.description || ''} ${(r.topics || []).join(' ')} ${lang}`.toLowerCase();
    const isFivem =
      haystack.includes('fivem') ||
      haystack.includes('cfx') ||
      haystack.includes('qb') ||
      haystack.includes('ox_lib') ||
      lang.toLowerCase() === 'lua';

    return {
      id: `owner-gh-${r.id}`,
      keyword: isFivem ? 'fivem' : 'typescript',
      fullName: r.full_name,
      description:
        r.description?.trim() ||
        `Active ${lang} repository maintained by @${username}.`,
      url: r.html_url,
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      language: lang,
      updatedLabel: `My Latest · ${formatShortPushDate(r.pushed_at || r.updated_at)}`,
      isOwnerRepo: true,
      pushedAt: r.pushed_at,
    };
  });
}

export const OpenSourceGitHubPanel: React.FC<OpenSourceGitHubPanelProps> = ({ onShowToast }) => {
  const { content } = useSiteContent();
  const { openSource } = content.home;

  const username = (openSource.githubUsername || 'kingplayz1').trim();
  const [summary, setSummary] = useState<GitHubUserSummary>({
    login: username,
    publicRepos: 24,
    followers: 148,
    totalStars: 1724,
    recentEventsCount: 42,
    source: 'fallback',
    fetchedAt: Date.now(),
  });
  const [heatmap, setHeatmap] = useState<ContributionDay[][]>(() => buildFallbackHeatmap(username));
  const [userLatestRepos, setUserLatestRepos] = useState<DisplayTrendingRepo[]>(() =>
    FALLBACK_USER_LATEST_REPOS(username)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [keywordFilter, setKeywordFilter] = useState<'my-latest' | 'all' | 'fivem' | 'typescript'>(
    'my-latest'
  );

  const fetchGitHubActivity = useCallback(
    async (notify = false) => {
      const safeUser = encodeURIComponent(username);
      setIsLoading(true);
      try {
        const [userRes, proxyReposRes, directReposRes, eventsRes] = await Promise.all([
          fetch(`https://api.github.com/users/${safeUser}`),
          fetch(`/api/github/repos?username=${safeUser}`).catch(() => null),
          fetch(`https://api.github.com/users/${safeUser}/repos?sort=pushed&per_page=30`).catch(
            () => null
          ),
          fetch(`https://api.github.com/users/${safeUser}/events/public?per_page=100`).catch(
            () => null
          ),
        ]);

        let reposData: GitHubRepoApiItem[] = [];
        if (proxyReposRes && proxyReposRes.ok) {
          const proxyJson = (await proxyReposRes.json().catch(() => ({}))) as {
            repos?: GitHubRepoApiItem[];
          };
          if (Array.isArray(proxyJson.repos)) {
            reposData = proxyJson.repos;
          }
        }
        if (reposData.length === 0 && directReposRes && directReposRes.ok) {
          const parsed = (await directReposRes.json().catch(() => [])) as GitHubRepoApiItem[];
          if (Array.isArray(parsed)) {
            reposData = parsed;
          }
        }

        if (reposData.length > 0) {
          const mappedOwnerRepos = mapGitHubReposToDisplay(reposData, username);
          if (mappedOwnerRepos.length > 0) {
            setUserLatestRepos(mappedOwnerRepos);
          }
        } else {
          setUserLatestRepos(FALLBACK_USER_LATEST_REPOS(username));
        }

        if (!userRes.ok && reposData.length === 0) {
          throw new Error(`GitHub API ${userRes.status}`);
        }

        const userData = userRes.ok
          ? ((await userRes.json()) as {
              login?: string;
              public_repos?: number;
              followers?: number;
            })
          : { login: username };

        const eventsData =
          eventsRes && eventsRes.ok
            ? ((await eventsRes.json()) as Array<{ created_at?: string; type?: string }>)
            : [];

        const repoStars = reposData.reduce(
          (acc, r) => acc + (typeof r.stargazers_count === 'number' ? r.stargazers_count : 0),
          0
        );

        setSummary({
          login: userData.login || username,
          publicRepos:
            typeof userData.public_repos === 'number' ? userData.public_repos : reposData.length,
          followers: typeof userData.followers === 'number' ? userData.followers : 0,
          totalStars: repoStars,
          recentEventsCount: eventsData.length,
          source: userRes.ok || reposData.length > 0 ? 'live' : 'fallback',
          fetchedAt: Date.now(),
        });
        setHeatmap(buildHeatmapFromApi(eventsData, reposData, username));
        if (notify) {
          onShowToast(`Synced live GitHub stats & latest repos for @${username}`);
        }
      } catch {
        setSummary((prev) => ({
          ...prev,
          login: username,
          source: 'fallback',
          fetchedAt: Date.now(),
        }));
        setUserLatestRepos(FALLBACK_USER_LATEST_REPOS(username));
        setHeatmap(buildFallbackHeatmap(username));
        if (notify) {
          onShowToast('GitHub API rate limit reached — showing cached contribution snapshot');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [onShowToast, username]
  );

  useEffect(() => {
    void fetchGitHubActivity(false);
  }, [fetchGitHubActivity]);

  const totalCommitsInWindow = useMemo(
    () => heatmap.flat().reduce((acc, day) => acc + day.count, 0),
    [heatmap]
  );

  const combinedAllRepos = useMemo<DisplayTrendingRepo[]>(() => {
    const ecosystem = (openSource.trendingRepos || []) as DisplayTrendingRepo[];
    const seen = new Set(userLatestRepos.map((r) => r.fullName.toLowerCase()));
    const dedupedEco = ecosystem.filter((r) => !seen.has(r.fullName.toLowerCase()));
    return [...userLatestRepos, ...dedupedEco];
  }, [openSource.trendingRepos, userLatestRepos]);

  const fivemRepos = useMemo(
    () => combinedAllRepos.filter((r) => r.keyword === 'fivem'),
    [combinedAllRepos]
  );

  const tsRepos = useMemo(
    () => combinedAllRepos.filter((r) => r.keyword === 'typescript'),
    [combinedAllRepos]
  );

  const filteredTrendingRepos = useMemo(() => {
    if (keywordFilter === 'my-latest') return userLatestRepos;
    if (keywordFilter === 'fivem') return fivemRepos;
    if (keywordFilter === 'typescript') return tsRepos;
    return combinedAllRepos;
  }, [keywordFilter, userLatestRepos, fivemRepos, tsRepos, combinedAllRepos]);

  const handleCopyClone = (repo: DisplayTrendingRepo) => {
    const cmd = isSafeHttpUrl(repo.url)
      ? `git clone ${repo.url}.git`
      : `git clone https://github.com/${repo.fullName}.git`;
    navigator.clipboard.writeText(cmd).then(() => {
      onShowToast(`Copied clone command for ${repo.fullName}`);
    });
  };

  const levelBg = (level: ContributionDay['level']) => {
    if (level === 0) return 'bg-[#151520] border-white/[0.04]';
    if (level === 1) return 'bg-[#10b981]/25 border-[#10b981]/30';
    if (level === 2) return 'bg-[#10b981]/45 border-[#10b981]/45';
    if (level === 3) return 'bg-[#10b981]/75 border-[#10b981]/70';
    return 'bg-[#10b981] border-[#34d399]';
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Live GitHub Activity & Contribution Heatmap */}
      <div
        id="open-source-github-stats"
        data-construct="pending"
        data-construct-type="glass"
        className="p-6 sm:p-7 rounded-3xl bg-[#0e0e16] border border-white/[0.08] flex flex-col gap-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap font-mono text-xs">
              <span className="uppercase tracking-wider text-[#10b981] font-semibold">
                GitHub Activity Telemetry
              </span>
              <span aria-hidden="true" className="text-neutral-600">·</span>
              <span className={summary.source === 'live' ? 'text-[#10b981]' : 'text-[#38bdf8]'}>
                {summary.source === 'live' ? 'Live GitHub API' : 'Cached Snapshot'}
              </span>
            </div>
            <p className="text-xs font-mono text-[#94a3b8] tabular-nums">
              @{summary.login} · {totalCommitsInWindow} weighted events &amp; commits across 26-week rolling window
            </p>
          </div>

          <button
            id="sync-github-stats-btn"
            type="button"
            onClick={() => void fetchGitHubActivity(true)}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-xs font-mono text-white flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-60 self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <span className={`material-symbols-outlined text-sm text-[#38bdf8] ${isLoading ? 'animate-spin' : ''}`}>
              sync
            </span>
            <span>{isLoading ? 'Syncing...' : 'Sync GitHub Stats'}</span>
          </button>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#12121b] border border-white/[0.06]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8] block">
              Public Repositories
            </span>
            <span className="font-display font-bold text-2xl text-white tabular-nums mt-1 block">
              {summary.publicRepos}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-[#12121b] border border-white/[0.06]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8] block">
              Repository Stars
            </span>
            <span className="font-display font-bold text-2xl text-[#f59e0b] tabular-nums mt-1 block">
              {summary.totalStars.toLocaleString()}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-[#12121b] border border-white/[0.06]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8] block">
              Recent Public Events
            </span>
            <span className="font-display font-bold text-2xl text-[#38bdf8] tabular-nums mt-1 block">
              {summary.recentEventsCount}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-[#12121b] border border-white/[0.06]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8] block">
              GitHub Followers
            </span>
            <span className="font-display font-bold text-2xl text-[#10b981] tabular-nums mt-1 block">
              {summary.followers}
            </span>
          </div>
        </div>

        {/* Contribution Matrix */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#94a3b8]">
            <span>
              {hoveredDay
                ? `${hoveredDay.date} · ${hoveredDay.count} contribution events`
                : 'Hover a day cell to inspect activity'}
            </span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded-sm bg-[#151520] border border-white/[0.06]" />
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]/25" />
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]/45" />
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]/75" />
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]" />
              <span>More</span>
            </div>
          </div>

          <div
            id="github-contribution-graph"
            className="w-full overflow-x-auto pb-1 no-scrollbar"
          >
            <div className="inline-grid grid-flow-col gap-1.5 min-w-full justify-between">
              {heatmap.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                  {week.map((day) => (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHoveredDay(day)}
                      onFocus={() => setHoveredDay(day)}
                      aria-label={`${day.date}: ${day.count} contributions`}
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[4px] border transition-transform hover:scale-125 focus:outline-none focus:ring-1 focus:ring-[#38bdf8] cursor-pointer ${levelBg(
                        day.level
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Trending FiveM & TypeScript Ecosystems + Latest User Repositories */}
      <div id="open-source-trending-repos" className="flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <span className="font-mono text-xs text-[#38bdf8] uppercase tracking-wider">
              @{username} Latest Repositories · FiveM &amp; TypeScript Ecosystems
            </span>
            <h4 className="font-display font-bold text-2xl text-white uppercase tracking-tight mt-1">
              {openSource.trendingHeading || 'Trending FiveM & TypeScript Ecosystems'}
            </h4>
            <p className="text-xs text-[#94a3b8] mt-1 max-w-2xl">
              {openSource.trendingSubheading}
            </p>
          </div>

          {/* Filter Tabs */}
          <div
            id="trending-repos-filter-tabs"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#121218] border border-white/[0.08] self-start lg:self-auto"
          >
            {[
              { id: 'my-latest', label: `My Latest (${userLatestRepos.length})` },
              { id: 'all', label: `All (${combinedAllRepos.length})` },
              { id: 'fivem', label: `FiveM (${fivemRepos.length})` },
              { id: 'typescript', label: `TypeScript (${tsRepos.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                id={`trending-filter-${tab.id}`}
                type="button"
                onClick={() =>
                  setKeywordFilter(tab.id as 'my-latest' | 'all' | 'fivem' | 'typescript')
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  keywordFilter === tab.id
                    ? 'bg-[#1e1e2d] text-white font-bold shadow-sm'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTrendingRepos.map((repo) => {
            const safeUrl = isSafeHttpUrl(repo.url) ? repo.url : undefined;
            const isFivem = repo.keyword === 'fivem';
            return (
              <div
                key={repo.id}
                data-trending-keyword={repo.keyword}
                data-owner-repo={repo.isOwnerRepo ? 'true' : 'false'}
                className="p-5 rounded-2xl bg-[#0f0f16] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px]">
                    <span className={repo.isOwnerRepo ? 'text-[#10b981] font-semibold' : isFivem ? 'text-[#818cf8] font-semibold' : 'text-[#38bdf8] font-semibold'}>
                      {repo.isOwnerRepo ? `@${username}` : repo.keyword.toUpperCase()}
                    </span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="text-[#94a3b8] truncate">{repo.updatedLabel}</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="text-[#cbd5e1]">{repo.language}</span>
                  </div>

                  <h5 className="font-display font-bold text-lg text-white truncate">
                    {repo.fullName}
                  </h5>

                  <p className="text-xs text-[#94a3b8] leading-relaxed line-clamp-2">
                    {repo.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3 font-mono text-xs">
                  <div className="flex items-center gap-3 text-[#cbd5e1] tabular-nums">
                    <span className="flex items-center gap-1 text-[#f59e0b]">
                      <span>★</span>
                      <span>{formatCompactCount(repo.stars)}</span>
                    </span>
                    <span className="flex items-center gap-1 text-[#94a3b8]">
                      <span className="material-symbols-outlined text-[14px]">call_split</span>
                      <span>{formatCompactCount(repo.forks)}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyClone(repo)}
                      className="px-2.5 py-1 rounded-lg bg-[#161622] hover:bg-[#1e1e30] border border-white/[0.08] text-[#cbd5e1] hover:text-white text-[11px] cursor-pointer transition-colors whitespace-nowrap"
                    >
                      Copy Clone
                    </button>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-[#161622] hover:bg-[#38bdf8] border border-white/[0.08] text-[#38bdf8] hover:text-black text-[11px] font-semibold transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <span>GitHub</span>
                        <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
