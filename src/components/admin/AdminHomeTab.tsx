import React, { useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import { TrendingRepoItem } from '../../types/siteContent';
import {
  AdminSectionBox,
  FieldColor,
  FieldText,
  FieldTextArea,
  StringListEditor,
} from './AdminSharedControls';

interface AdminHomeTabProps {
  onFocusSection: (sectionId: string) => void;
}

export const AdminHomeTab: React.FC<AdminHomeTabProps> = ({ onFocusSection }) => {
  const { content, updateHome, resetSection } = useSiteContent();
  const { home, projects } = content;
  const [isRefreshingTrending, setIsRefreshingTrending] = useState(false);
  const [trendingSyncStatus, setTrendingSyncStatus] = useState<string | null>(null);

  const handleRefreshTrendingFromApi = async () => {
    setIsRefreshingTrending(true);
    setTrendingSyncStatus(null);
    const username = (home.openSource.githubUsername || 'kingplayz1').trim();
    try {
      const [userRes, fivemRes, tsRes] = await Promise.all([
        fetch(`/api/github/repos?username=${encodeURIComponent(username)}`).catch(() => null),
        fetch('https://api.github.com/search/repositories?q=fivem&sort=stars&order=desc&per_page=4'),
        fetch('https://api.github.com/search/repositories?q=topic:typescript+stars:>5000&sort=stars&order=desc&per_page=4'),
      ]);

      const userJson =
        userRes && userRes.ok
          ? ((await userRes.json().catch(() => ({}))) as {
              repos?: Array<{
                id: number;
                name: string;
                full_name: string;
                description?: string | null;
                html_url: string;
                stargazers_count?: number;
                forks_count?: number;
                language?: string;
                pushed_at?: string;
              }>;
            })
          : { repos: [] };

      const fivemJson = fivemRes.ok
        ? ((await fivemRes.json()) as {
            items?: Array<{
              id: number;
              full_name: string;
              description?: string;
              html_url: string;
              stargazers_count?: number;
              forks_count?: number;
              language?: string;
            }>;
          })
        : { items: [] };

      const tsJson = tsRes.ok
        ? ((await tsRes.json()) as {
            items?: Array<{
              id: number;
              full_name: string;
              description?: string;
              html_url: string;
              stargazers_count?: number;
              forks_count?: number;
              language?: string;
            }>;
          })
        : { items: [] };

      const mapped: TrendingRepoItem[] = [
        ...(userJson.repos || [])
          .filter((r) => r.name.toLowerCase() !== username.toLowerCase())
          .slice(0, 6)
          .map((r) => ({
            id: `trend-owner-${r.id}`,
            keyword: ((r.language || '').toLowerCase() === 'lua' ||
            `${r.full_name} ${r.description || ''}`.toLowerCase().includes('fivem')
              ? 'fivem'
              : 'typescript') as 'fivem' | 'typescript',
            fullName: r.full_name,
            description: r.description || `Latest repository maintained by @${username}.`,
            url: r.html_url,
            stars: r.stargazers_count || 0,
            forks: r.forks_count || 0,
            language: r.language || 'Code',
            updatedLabel: `My Latest · @${username}`,
          })),
        ...(fivemJson.items || []).map((r) => ({
          id: `trend-fivem-${r.id}`,
          keyword: 'fivem' as const,
          fullName: r.full_name,
          description: r.description || 'Trending FiveM open-source package.',
          url: r.html_url,
          stars: r.stargazers_count || 0,
          forks: r.forks_count || 0,
          language: r.language || 'Lua',
          updatedLabel: 'Live GitHub Sync · FiveM',
        })),
        ...(tsJson.items || []).map((r) => ({
          id: `trend-ts-${r.id}`,
          keyword: 'typescript' as const,
          fullName: r.full_name,
          description: r.description || 'Trending TypeScript open-source project.',
          url: r.html_url,
          stars: r.stargazers_count || 0,
          forks: r.forks_count || 0,
          language: r.language || 'TypeScript',
          updatedLabel: 'Live GitHub Sync · TypeScript',
        })),
      ];

      if (mapped.length > 0) {
        updateHome('openSource', { trendingRepos: mapped });
        setTrendingSyncStatus(`Synced ${mapped.length} latest & trending repos from GitHub API.`);
      } else {
        throw new Error('GitHub Search API rate limit or network error.');
      }
    } catch (err: any) {
      setTrendingSyncStatus(err?.message || 'Unable to sync from GitHub API right now.');
    } finally {
      setIsRefreshingTrending(false);
    }
  };

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          Home Page (All 10 Sections + Telemetry)
        </span>
        <button
          type="button"
          onClick={() => resetSection('home')}
          className="px-2.5 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
        >
          Reset Home
        </button>
      </div>

      {/* 01. HERO */}
      <AdminSectionBox
        title="01. Intro & Hero Portrait"
        subtitle={`${home.hero.firstName} ${home.hero.lastName}`}
        defaultOpen
        onJumpToSection={() => onFocusSection('intro')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldText
            label="Section Eyebrow"
            value={home.hero.eyebrow}
            onChange={(v) => updateHome('hero', { eyebrow: v })}
          />
          <FieldText
            label="Status Year"
            value={home.hero.statusYear}
            onChange={(v) => updateHome('hero', { statusYear: v })}
          />
        </div>
        <FieldText
          label="Availability Pill Text"
          value={home.hero.statusText}
          onChange={(v) => updateHome('hero', { statusText: v })}
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="First Name (Line 1)"
            value={home.hero.firstName}
            onChange={(v) => updateHome('hero', { firstName: v })}
          />
          <FieldText
            label="Last Name (Accent)"
            value={home.hero.lastName}
            onChange={(v) => updateHome('hero', { lastName: v })}
          />
        </div>
        <StringListEditor
          label="Role Titles"
          items={home.hero.roles}
          onChange={(roles) => updateHome('hero', { roles })}
          addLabel="Add Role"
        />
        <FieldTextArea
          label="Hero Bio Description"
          value={home.hero.bio}
          onChange={(v) => updateHome('hero', { bio: v })}
          rows={3}
        />

        <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
          <div className="font-mono text-[10px] uppercase text-[#38bdf8]">
            Focus Perspective Switcher
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FieldText
              label="Switcher Heading"
              value={home.hero.personaSwitchHeading}
              onChange={(v) => updateHome('hero', { personaSwitchHeading: v })}
            />
            <FieldText
              label="Switcher Right Hint"
              value={home.hero.personaSwitchRight}
              onChange={(v) => updateHome('hero', { personaSwitchRight: v })}
            />
            <FieldText
              label="Systems Tab Label"
              value={home.hero.systemsTabLabel}
              onChange={(v) => updateHome('hero', { systemsTabLabel: v })}
            />
            <FieldText
              label="Creative Tab Label"
              value={home.hero.creativeTabLabel}
              onChange={(v) => updateHome('hero', { creativeTabLabel: v })}
            />
            <FieldText
              label="Systems Readout"
              value={home.hero.systemsReadout}
              onChange={(v) => updateHome('hero', { systemsReadout: v })}
            />
            <FieldText
              label="Systems Stack"
              value={home.hero.systemsStack}
              onChange={(v) => updateHome('hero', { systemsStack: v })}
            />
            <FieldText
              label="Creative Readout"
              value={home.hero.creativeReadout}
              onChange={(v) => updateHome('hero', { creativeReadout: v })}
            />
            <FieldText
              label="Creative Stack"
              value={home.hero.creativeStack}
              onChange={(v) => updateHome('hero', { creativeStack: v })}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
          <div className="font-mono text-[10px] uppercase text-[#818cf8]">Action Buttons & Portrait</div>
          <div className="grid grid-cols-2 gap-3">
            <FieldText
              label="Explore Button"
              value={home.hero.ctaWorkText}
              onChange={(v) => updateHome('hero', { ctaWorkText: v })}
            />
            <FieldText
              label="Terminal Button"
              value={home.hero.ctaTerminalText}
              onChange={(v) => updateHome('hero', { ctaTerminalText: v })}
            />
            <FieldText
              label="Speed Test Button"
              value={home.hero.ctaSpeedtestText}
              onChange={(v) => updateHome('hero', { ctaSpeedtestText: v })}
            />
            <FieldText
              label="Replay Build Button"
              value={home.hero.ctaReplayText}
              onChange={(v) => updateHome('hero', { ctaReplayText: v })}
            />
            <FieldText
              label="Contact Link Button"
              value={home.hero.ctaTalkText}
              onChange={(v) => updateHome('hero', { ctaTalkText: v })}
            />
            <FieldText
              label="Location Marker"
              value={home.hero.locationBadge}
              onChange={(v) => updateHome('hero', { locationBadge: v })}
            />
          </div>
          <FieldText
            label="Portrait Image URL"
            value={home.hero.portraitImageUrl}
            onChange={(v) => updateHome('hero', { portraitImageUrl: v })}
          />
          <div className="grid grid-cols-3 gap-2">
            <FieldText
              label="Top Badge"
              value={home.hero.portraitTopLabel}
              onChange={(v) => updateHome('hero', { portraitTopLabel: v })}
            />
            <FieldText
              label="Bottom Left"
              value={home.hero.portraitBottomLeft}
              onChange={(v) => updateHome('hero', { portraitBottomLeft: v })}
            />
            <FieldText
              label="Bottom Right"
              value={home.hero.portraitBottomRight}
              onChange={(v) => updateHome('hero', { portraitBottomRight: v })}
            />
          </div>
        </div>
      </AdminSectionBox>

      {/* TELEMETRY STRIP */}
      <AdminSectionBox
        title="Telemetry Stats Strip"
        subtitle={`${home.telemetry.metrics.length} metric counters`}
        onJumpToSection={() => onFocusSection('home-stats-telemetry-section')}
      >
        {home.telemetry.metrics.map((m, idx) => (
          <div key={m.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label={`Stat #${idx + 1} Label`}
                value={m.label}
                onChange={(v) => {
                  const next = [...home.telemetry.metrics];
                  next[idx] = { ...m, label: v };
                  updateHome('telemetry', { metrics: next });
                }}
              />
              <FieldText
                label="Value"
                value={m.value}
                onChange={(v) => {
                  const next = [...home.telemetry.metrics];
                  next[idx] = { ...m, value: v };
                  updateHome('telemetry', { metrics: next });
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Subtext"
                value={m.subtext}
                onChange={(v) => {
                  const next = [...home.telemetry.metrics];
                  next[idx] = { ...m, subtext: v };
                  updateHome('telemetry', { metrics: next });
                }}
              />
              <FieldColor
                label="Color"
                value={m.color}
                onChange={(v) => {
                  const next = [...home.telemetry.metrics];
                  next[idx] = { ...m, color: v };
                  updateHome('telemetry', { metrics: next });
                }}
              />
            </div>
          </div>
        ))}
        <FieldText
          label="Timeline CTA Button"
          value={home.telemetry.ctaButtonText}
          onChange={(v) => updateHome('telemetry', { ctaButtonText: v })}
        />
      </AdminSectionBox>

      {/* 02. MANIFESTO */}
      <AdminSectionBox
        title="02. Manifesto"
        subtitle={home.manifesto.quoteLine1}
        onJumpToSection={() => onFocusSection('manifesto')}
      >
        <div className="grid grid-cols-3 gap-2">
          <FieldText
            label="Eyebrow"
            value={home.manifesto.eyebrow}
            onChange={(v) => updateHome('manifesto', { eyebrow: v })}
          />
          <FieldText
            label="Center Label"
            value={home.manifesto.centerLabel}
            onChange={(v) => updateHome('manifesto', { centerLabel: v })}
          />
          <FieldText
            label="Right Label"
            value={home.manifesto.rightLabel}
            onChange={(v) => updateHome('manifesto', { rightLabel: v })}
          />
        </div>
        <FieldText
          label="Quote Line 1"
          value={home.manifesto.quoteLine1}
          onChange={(v) => updateHome('manifesto', { quoteLine1: v })}
        />
        <FieldText
          label="Quote Line 2 (Gradient)"
          value={home.manifesto.quoteLine2}
          onChange={(v) => updateHome('manifesto', { quoteLine2: v })}
        />
        <FieldTextArea
          label="Main Paragraph"
          value={home.manifesto.paragraph1}
          onChange={(v) => updateHome('manifesto', { paragraph1: v })}
          rows={3}
        />
        <FieldTextArea
          label="Secondary Monospace Note"
          value={home.manifesto.paragraph2}
          onChange={(v) => updateHome('manifesto', { paragraph2: v })}
          rows={2}
        />
      </AdminSectionBox>

      {/* 03. CORE DISCIPLINES */}
      <AdminSectionBox
        title="03. Core Disciplines"
        subtitle={`${home.disciplines.cards.length} pillar cards`}
        onJumpToSection={() => onFocusSection('core-disciplines')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.disciplines.eyebrow}
            onChange={(v) => updateHome('disciplines', { eyebrow: v })}
          />
          <FieldText
            label="Section Heading"
            value={home.disciplines.heading}
            onChange={(v) => updateHome('disciplines', { heading: v })}
          />
        </div>
        {home.disciplines.cards.map((card, idx) => (
          <div key={card.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#38bdf8]">{card.eyebrow}</span>
              <FieldColor
                label="Accent"
                value={card.accentColor}
                onChange={(v) => {
                  const next = [...home.disciplines.cards];
                  next[idx] = { ...card, accentColor: v };
                  updateHome('disciplines', { cards: next });
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Label"
                value={card.eyebrow}
                onChange={(v) => {
                  const next = [...home.disciplines.cards];
                  next[idx] = { ...card, eyebrow: v };
                  updateHome('disciplines', { cards: next });
                }}
              />
              <FieldText
                label="Title"
                value={card.title}
                onChange={(v) => {
                  const next = [...home.disciplines.cards];
                  next[idx] = { ...card, title: v };
                  updateHome('disciplines', { cards: next });
                }}
              />
            </div>
            <FieldTextArea
              label="Description"
              value={card.description}
              onChange={(v) => {
                const next = [...home.disciplines.cards];
                next[idx] = { ...card, description: v };
                updateHome('disciplines', { cards: next });
              }}
              rows={2}
            />
            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Stack Footer Line"
                value={card.footerStack}
                onChange={(v) => {
                  const next = [...home.disciplines.cards];
                  next[idx] = { ...card, footerStack: v };
                  updateHome('disciplines', { cards: next });
                }}
              />
              <FieldText
                label="Material Icon Name"
                value={card.icon}
                onChange={(v) => {
                  const next = [...home.disciplines.cards];
                  next[idx] = { ...card, icon: v };
                  updateHome('disciplines', { cards: next });
                }}
              />
            </div>
          </div>
        ))}
      </AdminSectionBox>

      {/* 04. FEATURED WORK */}
      <AdminSectionBox
        title="04. Engineered Work (Featured)"
        subtitle={home.engineeredWork.heading}
        onJumpToSection={() => onFocusSection('engineered-work')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.engineeredWork.eyebrow}
            onChange={(v) => updateHome('engineeredWork', { eyebrow: v })}
          />
          <FieldText
            label="Heading"
            value={home.engineeredWork.heading}
            onChange={(v) => updateHome('engineeredWork', { heading: v })}
          />
          <FieldText
            label="Status Badge Text"
            value={home.engineeredWork.statusText}
            onChange={(v) => updateHome('engineeredWork', { statusText: v })}
          />
          <FieldText
            label="View All Label"
            value={home.engineeredWork.viewAllText}
            onChange={(v) => updateHome('engineeredWork', { viewAllText: v })}
          />
        </div>
        <div className="space-y-2 pt-1">
          {[0, 1, 2].map((slot) => (
            <label key={slot} className="block space-y-1">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                Featured Slot #{slot + 1} (Edit details in Projects tab)
              </span>
              <select
                value={home.engineeredWork.featuredProjectIds[slot] || ''}
                onChange={(e) => {
                  const next: [string, string, string] = [...home.engineeredWork.featuredProjectIds] as [
                    string,
                    string,
                    string
                  ];
                  next[slot] = e.target.value;
                  updateHome('engineeredWork', { featuredProjectIds: next });
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs font-mono text-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.num} — {p.title}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </AdminSectionBox>

      {/* 05. STACK & RUNTIMES */}
      <AdminSectionBox
        title="05. Stack & Runtimes"
        subtitle={`${home.stack.items.length} tech cards`}
        onJumpToSection={() => onFocusSection('stack-runtimes')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.stack.eyebrow}
            onChange={(v) => updateHome('stack', { eyebrow: v })}
          />
          <FieldText
            label="Heading"
            value={home.stack.heading}
            onChange={(v) => updateHome('stack', { heading: v })}
          />
          <FieldText
            label="Hint Text"
            value={home.stack.hintText}
            onChange={(v) => updateHome('stack', { hintText: v })}
          />
          <FieldText
            label="Loaded Counter Suffix"
            value={home.stack.loadedText}
            onChange={(v) => updateHome('stack', { loadedText: v })}
          />
        </div>
        <div className="space-y-2.5">
          {home.stack.items.map((tech, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#38bdf8]">{tech.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateHome('stack', {
                      items: home.stack.items.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Tech Name"
                  value={tech.name}
                  onChange={(v) => {
                    const next = [...home.stack.items];
                    next[idx] = { ...tech, name: v };
                    updateHome('stack', { items: next });
                  }}
                />
                <FieldText
                  label="Category"
                  value={tech.cat}
                  onChange={(v) => {
                    const next = [...home.stack.items];
                    next[idx] = { ...tech, cat: v };
                    updateHome('stack', { items: next });
                  }}
                />
              </div>
              <FieldText
                label="Parameter Telemetry Line"
                value={tech.meta}
                onChange={(v) => {
                  const next = [...home.stack.items];
                  next[idx] = { ...tech, meta: v };
                  updateHome('stack', { items: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateHome('stack', {
                items: [
                  ...home.stack.items,
                  { name: 'New Tool', cat: 'Runtime', icon: 'code', meta: 'High-efficiency module' },
                ],
              })
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#38bdf8] font-mono text-xs cursor-pointer"
          >
            + Add Tech Stack Item
          </button>
        </div>
      </AdminSectionBox>

      {/* 06. DEVELOPER TERMINAL */}
      <AdminSectionBox
        title="06. Developer Terminal"
        subtitle={home.terminal.shellTitle}
        onJumpToSection={() => onFocusSection('developer-terminal')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.terminal.eyebrow}
            onChange={(v) => updateHome('terminal', { eyebrow: v })}
          />
          <FieldText
            label="Heading"
            value={home.terminal.heading}
            onChange={(v) => updateHome('terminal', { heading: v })}
          />
          <FieldText
            label="Shell Window Title"
            value={home.terminal.shellTitle}
            onChange={(v) => updateHome('terminal', { shellTitle: v })}
          />
          <FieldText
            label="Node Version"
            value={home.terminal.nodeVersion}
            onChange={(v) => updateHome('terminal', { nodeVersion: v })}
          />
          <FieldText
            label="Default Memory"
            value={home.terminal.defaultMem}
            onChange={(v) => updateHome('terminal', { defaultMem: v })}
          />
          <FieldText
            label="Default Ping"
            value={home.terminal.defaultPing}
            onChange={(v) => updateHome('terminal', { defaultPing: v })}
          />
        </div>
        <FieldText
          label="Footer Status Text"
          value={home.terminal.statusText}
          onChange={(v) => updateHome('terminal', { statusText: v })}
        />
        <StringListEditor
          label="Initial Terminal Boot Logs"
          items={home.terminal.bootLogs}
          onChange={(bootLogs) => updateHome('terminal', { bootLogs })}
          addLabel="Add Boot Line"
        />
      </AdminSectionBox>

      {/* 07. CREATIVE BROADCAST */}
      <AdminSectionBox
        title="07. Creative Broadcast"
        subtitle={home.broadcast.heading}
        onJumpToSection={() => onFocusSection('creative-broadcast')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.broadcast.eyebrow}
            onChange={(v) => updateHome('broadcast', { eyebrow: v })}
          />
          <FieldText
            label="Heading"
            value={home.broadcast.heading}
            onChange={(v) => updateHome('broadcast', { heading: v })}
          />
          <FieldText
            label="Player Button"
            value={home.broadcast.reelBtnText}
            onChange={(v) => updateHome('broadcast', { reelBtnText: v })}
          />
          <FieldText
            label="YouTube Button Label"
            value={home.broadcast.youtubeBtnText}
            onChange={(v) => updateHome('broadcast', { youtubeBtnText: v })}
          />
        </div>
        <FieldText
          label="YouTube Channel URL"
          value={home.broadcast.youtubeUrl}
          onChange={(v) => updateHome('broadcast', { youtubeUrl: v })}
        />
      </AdminSectionBox>

      {/* 08. OPEN SOURCE */}
      <AdminSectionBox
        title="08. Open Source, GitHub & Trending"
        subtitle={`${home.openSource.repos.length} featured · ${home.openSource.trendingRepos.length} trending`}
        onJumpToSection={() => onFocusSection('open-source')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.openSource.eyebrow}
            onChange={(v) => updateHome('openSource', { eyebrow: v })}
          />
          <FieldText
            label="Heading"
            value={home.openSource.heading}
            onChange={(v) => updateHome('openSource', { heading: v })}
          />
          <FieldText
            label="GitHub Button Text"
            value={home.openSource.githubBtnText}
            onChange={(v) => updateHome('openSource', { githubBtnText: v })}
          />
          <FieldText
            label="GitHub URL"
            value={home.openSource.githubUrl}
            onChange={(v) => updateHome('openSource', { githubUrl: v })}
          />
          <FieldText
            label="GitHub Stats Username"
            value={home.openSource.githubUsername}
            onChange={(v) => updateHome('openSource', { githubUsername: v })}
          />
          <FieldText
            label="Trending Section Heading"
            value={home.openSource.trendingHeading}
            onChange={(v) => updateHome('openSource', { trendingHeading: v })}
          />
        </div>
        <FieldTextArea
          label="Trending Section Subheading"
          value={home.openSource.trendingSubheading}
          onChange={(v) => updateHome('openSource', { trendingSubheading: v })}
          rows={2}
        />

        {home.openSource.repos.map((repo, idx) => (
          <div key={repo.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#10b981]">{repo.title}</span>
              <button
                type="button"
                onClick={() =>
                  updateHome('openSource', {
                    repos: home.openSource.repos.filter((_, i) => i !== idx),
                  })
                }
                className="text-red-400 font-mono text-[10px] cursor-pointer"
              >
                Delete
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Category"
                value={repo.category}
                onChange={(v) => {
                  const next = [...home.openSource.repos];
                  next[idx] = { ...repo, category: v };
                  updateHome('openSource', { repos: next });
                }}
              />
              <FieldText
                label="Badge"
                value={repo.badge}
                onChange={(v) => {
                  const next = [...home.openSource.repos];
                  next[idx] = { ...repo, badge: v };
                  updateHome('openSource', { repos: next });
                }}
              />
            </div>
            <FieldText
              label="Package Title"
              value={repo.title}
              onChange={(v) => {
                const next = [...home.openSource.repos];
                next[idx] = { ...repo, title: v };
                updateHome('openSource', { repos: next });
              }}
            />
            <FieldTextArea
              label="Description"
              value={repo.description}
              onChange={(v) => {
                const next = [...home.openSource.repos];
                next[idx] = { ...repo, description: v };
                updateHome('openSource', { repos: next });
              }}
              rows={2}
            />
            <FieldText
              label="Git Clone Command"
              value={repo.cloneCommand}
              onChange={(v) => {
                const next = [...home.openSource.repos];
                next[idx] = { ...repo, cloneCommand: v };
                updateHome('openSource', { repos: next });
              }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            updateHome('openSource', {
              repos: [
                ...home.openSource.repos,
                {
                  id: `os-repo-${Date.now()}`,
                  category: 'NEW PACKAGE',
                  badge: 'RELEASE',
                  title: 'New Open Source Package',
                  description: 'Describe what this package builds or optimizes.',
                  cloneCommand: 'git clone https://github.com/kingplayz1/new-package',
                  accentColor: '#818cf8',
                },
              ],
            })
          }
          className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#10b981] font-mono text-xs cursor-pointer"
        >
          + Add Open Source Repo Card
        </button>

        {/* Trending FiveM & TypeScript Repositories CRUD */}
        <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#38bdf8]">
              Trending Repositories (FiveM &amp; TypeScript)
            </span>
            <button
              id="admin-refresh-trending-btn"
              type="button"
              onClick={() => void handleRefreshTrendingFromApi()}
              disabled={isRefreshingTrending}
              className="px-2.5 py-1 rounded bg-[#141422] hover:bg-[#1c1c30] border border-[#38bdf8]/40 text-[#38bdf8] font-mono text-[10px] cursor-pointer disabled:opacity-60"
            >
              {isRefreshingTrending ? 'Syncing GitHub...' : 'Refresh Trending from GitHub API'}
            </button>
          </div>
          {trendingSyncStatus && (
            <p className="font-mono text-[10px] text-[#10b981]">{trendingSyncStatus}</p>
          )}

          {home.openSource.trendingRepos.map((item, idx) => (
            <div
              key={item.id}
              data-admin-trending-row={item.id}
              className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-[#38bdf8] truncate">
                  {item.fullName}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateHome('openSource', {
                      trendingRepos: home.openSource.trendingRepos.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 font-mono text-[10px] cursor-pointer shrink-0"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                    Keyword Track
                  </span>
                  <select
                    value={item.keyword}
                    onChange={(e) => {
                      const next = [...home.openSource.trendingRepos];
                      next[idx] = { ...item, keyword: e.target.value as 'fivem' | 'typescript' };
                      updateHome('openSource', { trendingRepos: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs font-mono text-white"
                  >
                    <option value="fivem">fivem</option>
                    <option value="typescript">typescript</option>
                  </select>
                </label>
                <FieldText
                  label="Language"
                  value={item.language}
                  onChange={(v) => {
                    const next = [...home.openSource.trendingRepos];
                    next[idx] = { ...item, language: v };
                    updateHome('openSource', { trendingRepos: next });
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Repo (owner/name)"
                  value={item.fullName}
                  onChange={(v) => {
                    const next = [...home.openSource.trendingRepos];
                    next[idx] = { ...item, fullName: v };
                    updateHome('openSource', { trendingRepos: next });
                  }}
                />
                <FieldText
                  label="Tag / Updated Label"
                  value={item.updatedLabel}
                  onChange={(v) => {
                    const next = [...home.openSource.trendingRepos];
                    next[idx] = { ...item, updatedLabel: v };
                    updateHome('openSource', { trendingRepos: next });
                  }}
                />
              </div>
              <FieldText
                label="GitHub URL"
                value={item.url}
                onChange={(v) => {
                  const next = [...home.openSource.trendingRepos];
                  next[idx] = { ...item, url: v };
                  updateHome('openSource', { trendingRepos: next });
                }}
              />
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Stars"
                  value={String(item.stars)}
                  onChange={(v) => {
                    const next = [...home.openSource.trendingRepos];
                    next[idx] = { ...item, stars: Number(v.replace(/[^0-9]/g, '')) || 0 };
                    updateHome('openSource', { trendingRepos: next });
                  }}
                />
                <FieldText
                  label="Forks"
                  value={String(item.forks)}
                  onChange={(v) => {
                    const next = [...home.openSource.trendingRepos];
                    next[idx] = { ...item, forks: Number(v.replace(/[^0-9]/g, '')) || 0 };
                    updateHome('openSource', { trendingRepos: next });
                  }}
                />
              </div>
              <FieldTextArea
                label="Description"
                value={item.description}
                onChange={(v) => {
                  const next = [...home.openSource.trendingRepos];
                  next[idx] = { ...item, description: v };
                  updateHome('openSource', { trendingRepos: next });
                }}
                rows={2}
              />
            </div>
          ))}

          <button
            id="admin-add-trending-repo-btn"
            type="button"
            onClick={() =>
              updateHome('openSource', {
                trendingRepos: [
                  ...home.openSource.trendingRepos,
                  {
                    id: `trend-custom-${Date.now()}`,
                    keyword: 'typescript',
                    fullName: 'kingplayz1/custom-ts-engine',
                    description: 'High-throughput TypeScript library engineered for real-time telemetry and NUI communication.',
                    url: 'https://github.com/kingplayz1',
                    stars: 420,
                    forks: 65,
                    language: 'TypeScript',
                    updatedLabel: 'Trending · Curated',
                  },
                ],
              })
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#38bdf8] font-mono text-xs cursor-pointer"
          >
            + Add Trending Repository
          </button>
        </div>
      </AdminSectionBox>

      {/* 09. ENGAGEMENT & PRICING */}
      <AdminSectionBox
        title="09. Engagement & Pricing Tiers"
        subtitle={`${home.pricing.tiers.length} pricing tiers`}
        onJumpToSection={() => onFocusSection('engagement-pricing')}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={home.pricing.eyebrow}
            onChange={(v) => updateHome('pricing', { eyebrow: v })}
          />
          <FieldText
            label="Availability Pill"
            value={home.pricing.availabilityText}
            onChange={(v) => updateHome('pricing', { availabilityText: v })}
          />
        </div>
        <FieldText
          label="Section Heading"
          value={home.pricing.heading}
          onChange={(v) => updateHome('pricing', { heading: v })}
        />
        <FieldTextArea
          label="Intro Copy"
          value={home.pricing.introCopy}
          onChange={(v) => updateHome('pricing', { introCopy: v })}
          rows={2}
        />

        {home.pricing.tiers.map((tier, idx) => (
          <div key={tier.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#38bdf8]">{tier.title}</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 font-mono text-[10px] text-[#cbd5e1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tier.featured}
                    onChange={(e) => {
                      const next = [...home.pricing.tiers];
                      next[idx] = { ...tier, featured: e.target.checked };
                      updateHome('pricing', { tiers: next });
                    }}
                  />
                  Featured
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateHome('pricing', {
                      tiers: home.pricing.tiers.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Tier Label"
                value={tier.tierLabel}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, tierLabel: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
              <FieldText
                label="SLA / Duration Tag"
                value={tier.slaBadge}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, slaBadge: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
              <FieldText
                label="Title"
                value={tier.title}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, title: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
              <FieldText
                label="CTA Button"
                value={tier.ctaText}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, ctaText: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
              <FieldText
                label="Price"
                value={tier.price}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, price: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
              <FieldText
                label="Cadence"
                value={tier.cadence}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, cadence: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
            </div>
            {tier.featured && (
              <FieldText
                label="Featured Ribbon Text"
                value={tier.featuredBanner}
                onChange={(v) => {
                  const next = [...home.pricing.tiers];
                  next[idx] = { ...tier, featuredBanner: v };
                  updateHome('pricing', { tiers: next });
                }}
              />
            )}
            <FieldTextArea
              label="Tier Description"
              value={tier.description}
              onChange={(v) => {
                const next = [...home.pricing.tiers];
                next[idx] = { ...tier, description: v };
                updateHome('pricing', { tiers: next });
              }}
              rows={2}
            />
            <StringListEditor
              label="Included Deliverables"
              items={tier.features}
              onChange={(features) => {
                const next = [...home.pricing.tiers];
                next[idx] = { ...tier, features };
                updateHome('pricing', { tiers: next });
              }}
              addLabel="Add Feature"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            updateHome('pricing', {
              tiers: [
                ...home.pricing.tiers,
                {
                  id: `tier-${Date.now()}`,
                  tierLabel: 'Tier 04 · Custom',
                  slaBadge: 'CUSTOM SLA',
                  title: 'Custom Architecture',
                  description: 'Tailored full-stack or creative engineering sprint.',
                  price: '$2,500',
                  cadence: '/ engagement',
                  featured: false,
                  featuredBanner: '',
                  features: ['Dedicated engineering sprint', 'Full source code handoff'],
                  ctaText: 'Start Inquiry',
                },
              ],
            })
          }
          className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#38bdf8] font-mono text-xs cursor-pointer"
        >
          + Add Pricing Tier
        </button>
      </AdminSectionBox>

      {/* 10. DIRECT HANDSHAKE */}
      <AdminSectionBox
        title="10. Direct Handshake CTA"
        subtitle={home.handshake.email}
        onJumpToSection={() => onFocusSection('direct-handshake')}
      >
        <FieldText
          label="Status Pill"
          value={home.handshake.statusPill}
          onChange={(v) => updateHome('handshake', { statusPill: v })}
        />
        <FieldText
          label="Heading"
          value={home.handshake.heading}
          onChange={(v) => updateHome('handshake', { heading: v })}
        />
        <FieldTextArea
          label="Copy"
          value={home.handshake.copy}
          onChange={(v) => updateHome('handshake', { copy: v })}
          rows={2}
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Primary Consult Button"
            value={home.handshake.consultBtnText}
            onChange={(v) => updateHome('handshake', { consultBtnText: v })}
          />
          <FieldText
            label="Speed Test Button"
            value={home.handshake.speedtestBtnText}
            onChange={(v) => updateHome('handshake', { speedtestBtnText: v })}
          />
          <FieldText
            label="Email Address"
            value={home.handshake.email}
            onChange={(v) => updateHome('handshake', { email: v })}
          />
          <FieldText
            label="GitHub Display"
            value={home.handshake.githubText}
            onChange={(v) => updateHome('handshake', { githubText: v })}
          />
          <FieldText
            label="GitHub URL"
            value={home.handshake.githubUrl}
            onChange={(v) => updateHome('handshake', { githubUrl: v })}
          />
          <FieldText
            label="YouTube Display"
            value={home.handshake.youtubeText}
            onChange={(v) => updateHome('handshake', { youtubeText: v })}
          />
        </div>
        <FieldText
          label="YouTube URL"
          value={home.handshake.youtubeUrl}
          onChange={(v) => updateHome('handshake', { youtubeUrl: v })}
        />
      </AdminSectionBox>
    </div>
  );
};
