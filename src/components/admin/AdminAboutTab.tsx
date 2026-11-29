import React from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import { AboutMindsetCard } from '../../types/siteContent';
import { Milestone, RigTool } from '../../types';
import {
  AdminSectionBox,
  CommaTagsEditor,
  FieldText,
  FieldTextArea,
  StringListEditor,
} from './AdminSharedControls';

export const AdminAboutTab: React.FC = () => {
  const { content, updateContent, updateAboutPage, resetSection } = useSiteContent();
  const { aboutPage, milestones, rigTools } = content;

  const updateMindsetCard = (
    listKey: 'devCards' | 'editCards',
    idx: number,
    patch: Partial<AboutMindsetCard>
  ) => {
    const copy = [...aboutPage[listKey]];
    copy[idx] = { ...copy[idx], ...patch };
    updateAboutPage({ [listKey]: copy });
  };

  const addMindsetCard = (listKey: 'devCards' | 'editCards') => {
    const newCard: AboutMindsetCard = {
      id: `${listKey}-${Date.now()}`,
      icon: listKey === 'devCards' ? 'dns' : 'movie_edit',
      title: listKey === 'devCards' ? 'New Engineering Mindset' : 'New Editorial Craft',
      description: 'Core operating philosophy and execution discipline.',
      tags: ['Latency', 'Precision'],
    };
    updateAboutPage({ [listKey]: [...aboutPage[listKey], newCard] });
  };

  const updateMilestone = (idx: number, patch: Partial<Milestone>) => {
    updateContent((prev) => {
      const next = [...prev.milestones];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, milestones: next };
    });
  };

  const updateRigTool = (idx: number, patch: Partial<RigTool>) => {
    updateContent((prev) => {
      const next = [...prev.rigTools];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, rigTools: next };
    });
  };

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between gap-2 flex-wrap">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          About Identity, Journey ({milestones.length}) &amp; Rig ({rigTools.length})
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => resetSection('aboutPage')}
            className="px-2 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
          >
            Reset Page
          </button>
          <button
            type="button"
            onClick={() => {
              resetSection('milestones');
              resetSection('rigTools');
            }}
            className="px-2 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
          >
            Reset Timeline/Rig
          </button>
        </div>
      </div>

      {/* Hero & Portrait */}
      <AdminSectionBox title="Identity Hero, Portrait & Metrics" subtitle={aboutPage.titlePrefix} defaultOpen>
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow"
            value={aboutPage.eyebrow}
            onChange={(v) => updateAboutPage({ eyebrow: v })}
          />
          <FieldText
            label="Coordinates"
            value={aboutPage.coords}
            onChange={(v) => updateAboutPage({ coords: v })}
          />
          <FieldText
            label="Status Indicator"
            value={aboutPage.statusText}
            onChange={(v) => updateAboutPage({ statusText: v })}
          />
          <FieldText
            label="Title Prefix"
            value={aboutPage.titlePrefix}
            onChange={(v) => updateAboutPage({ titlePrefix: v })}
          />
          <FieldText
            label="Dev Mode Word"
            value={aboutPage.devRoleWord}
            onChange={(v) => updateAboutPage({ devRoleWord: v })}
          />
          <FieldText
            label="Edit Mode Word"
            value={aboutPage.editRoleWord}
            onChange={(v) => updateAboutPage({ editRoleWord: v })}
          />
        </div>
        <FieldTextArea
          label="Biography"
          value={aboutPage.bio}
          onChange={(v) => updateAboutPage({ bio: v })}
          rows={3}
        />
        <FieldText
          label="Portrait Image URL"
          value={aboutPage.portraitImageUrl}
          onChange={(v) => updateAboutPage({ portraitImageUrl: v })}
          type="url"
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Portrait Badge"
            value={aboutPage.portraitBadge}
            onChange={(v) => updateAboutPage({ portraitBadge: v })}
          />
          <FieldText
            label="Portrait Node ID"
            value={aboutPage.portraitId}
            onChange={(v) => updateAboutPage({ portraitId: v })}
          />
          <FieldText
            label="Manifesto Label"
            value={aboutPage.manifestoLabel}
            onChange={(v) => updateAboutPage({ manifestoLabel: v })}
          />
          <FieldText
            label="Total Commits Stat"
            value={aboutPage.totalCommits}
            onChange={(v) => updateAboutPage({ totalCommits: v })}
          />
          <FieldText
            label="Frames Rendered Stat"
            value={aboutPage.framesRendered}
            onChange={(v) => updateAboutPage({ framesRendered: v })}
          />
          <FieldText
            label="Latency Target Stat"
            value={aboutPage.latencyTarget}
            onChange={(v) => updateAboutPage({ latencyTarget: v })}
          />
        </div>
        <FieldTextArea
          label="Manifesto Quote"
          value={aboutPage.manifestoQuote}
          onChange={(v) => updateAboutPage({ manifestoQuote: v })}
          rows={2}
        />
      </AdminSectionBox>

      {/* Dual Mindset Matrix */}
      <AdminSectionBox
        title="Dual Mindset Matrix (Dev & Edit Cards)"
        subtitle={`${aboutPage.devCards.length} dev / ${aboutPage.editCards.length} edit`}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Matrix Eyebrow"
            value={aboutPage.disciplinesEyebrow}
            onChange={(v) => updateAboutPage({ disciplinesEyebrow: v })}
          />
          <FieldText
            label="Matrix Heading"
            value={aboutPage.disciplinesHeading}
            onChange={(v) => updateAboutPage({ disciplinesHeading: v })}
          />
        </div>

        <div className="space-y-3 pt-2 border-t border-white/[0.08]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#38bdf8]">
            Engineering Architecture Cards
          </div>
          {aboutPage.devCards.map((c, idx) => (
            <div key={c.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#38bdf8]">Dev Card #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage({
                      devCards: aboutPage.devCards.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Icon"
                  value={c.icon}
                  onChange={(v) => updateMindsetCard('devCards', idx, { icon: v })}
                />
                <FieldText
                  label="Title"
                  value={c.title}
                  onChange={(v) => updateMindsetCard('devCards', idx, { title: v })}
                />
              </div>
              <FieldTextArea
                label="Description"
                value={c.description}
                onChange={(v) => updateMindsetCard('devCards', idx, { description: v })}
                rows={2}
              />
              <CommaTagsEditor
                label="Tags"
                tags={c.tags}
                onChange={(next) => updateMindsetCard('devCards', idx, { tags: next })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => addMindsetCard('devCards')}
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#38bdf8] font-mono text-xs cursor-pointer"
          >
            + Add Dev Mindset Card
          </button>
        </div>

        <div className="space-y-3 pt-2 border-t border-white/[0.08]">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#f43f5e]">
            Creative Editing Cards
          </div>
          {aboutPage.editCards.map((c, idx) => (
            <div key={c.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#f43f5e]">Edit Card #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateAboutPage({
                      editCards: aboutPage.editCards.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Icon"
                  value={c.icon}
                  onChange={(v) => updateMindsetCard('editCards', idx, { icon: v })}
                />
                <FieldText
                  label="Title"
                  value={c.title}
                  onChange={(v) => updateMindsetCard('editCards', idx, { title: v })}
                />
              </div>
              <FieldTextArea
                label="Description"
                value={c.description}
                onChange={(v) => updateMindsetCard('editCards', idx, { description: v })}
                rows={2}
              />
              <CommaTagsEditor
                label="Tags"
                tags={c.tags}
                onChange={(next) => updateMindsetCard('editCards', idx, { tags: next })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => addMindsetCard('editCards')}
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#f43f5e] font-mono text-xs cursor-pointer"
          >
            + Add Creative Mindset Card
          </button>
        </div>
      </AdminSectionBox>

      {/* Milestones CRUD */}
      <AdminSectionBox
        title="Journey Milestones Timeline"
        subtitle={`${milestones.length} eras`}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Journey Eyebrow"
            value={aboutPage.journeyEyebrow}
            onChange={(v) => updateAboutPage({ journeyEyebrow: v })}
          />
          <FieldText
            label="Journey Heading"
            value={aboutPage.journeyHeading}
            onChange={(v) => updateAboutPage({ journeyHeading: v })}
          />
        </div>
        <div className="space-y-3 pt-2 border-t border-white/[0.08]">
          {milestones.map((m, idx) => (
            <div key={m.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#34d399]">
                  {m.era} — {m.title}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({
                      ...prev,
                      milestones: prev.milestones.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Era / Year"
                  value={m.era}
                  onChange={(v) => updateMilestone(idx, { era: v })}
                />
                <FieldText
                  label="Badge"
                  value={m.badge}
                  onChange={(v) => updateMilestone(idx, { badge: v })}
                />
              </div>
              <FieldText
                label="Title"
                value={m.title}
                onChange={(v) => updateMilestone(idx, { title: v })}
              />
              <FieldText
                label="Status"
                value={m.status}
                onChange={(v) => updateMilestone(idx, { status: v })}
              />
              <FieldTextArea
                label="Short Description"
                value={m.shortDesc}
                onChange={(v) => updateMilestone(idx, { shortDesc: v })}
                rows={2}
              />
              <FieldTextArea
                label="Key Breakthrough"
                value={m.breakthrough}
                onChange={(v) => updateMilestone(idx, { breakthrough: v })}
                rows={2}
              />
              <FieldText
                label="Core Lesson"
                value={m.lesson}
                onChange={(v) => updateMilestone(idx, { lesson: v })}
              />
              <CommaTagsEditor
                label="Tech Stack Tags"
                tags={m.techTags}
                onChange={(next) => updateMilestone(idx, { techTags: next })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateContent((prev) => ({
                ...prev,
                milestones: [
                  ...prev.milestones,
                  {
                    id: `ms-${Date.now()}`,
                    era: '2026',
                    title: 'New Engineering Milestone',
                    badge: 'RELEASED',
                    shortDesc: 'Next-generation architectural breakthrough.',
                    status: 'OPERATIONAL',
                    breakthrough: 'Shipped unified edge runtime and creative post-production suite.',
                    techTags: ['TypeScript', 'Rust', 'WebGL'],
                    lesson: 'Precision under pressure scales cleanly.',
                  },
                ],
              }))
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#34d399] font-mono text-xs cursor-pointer"
          >
            + Add Milestone
          </button>
        </div>
      </AdminSectionBox>

      {/* Philosophy & Workstation Rig */}
      <AdminSectionBox title="Core Philosophy & Workstation Rig" subtitle={`${rigTools.length} tools`}>
        <FieldText
          label="Philosophy Eyebrow"
          value={aboutPage.philosophyEyebrow}
          onChange={(v) => updateAboutPage({ philosophyEyebrow: v })}
        />
        <FieldTextArea
          label="Philosophy Quote"
          value={aboutPage.philosophyQuote}
          onChange={(v) => updateAboutPage({ philosophyQuote: v })}
          rows={2}
        />
        <FieldTextArea
          label="Philosophy Description"
          value={aboutPage.philosophyDescription}
          onChange={(v) => updateAboutPage({ philosophyDescription: v })}
          rows={3}
        />
        <StringListEditor
          label="Philosophy Pillars"
          items={aboutPage.philosophyPillars}
          onChange={(next) => updateAboutPage({ philosophyPillars: next })}
          addLabel="Add Pillar"
        />

        <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <FieldText
              label="Rig Eyebrow"
              value={aboutPage.rigEyebrow}
              onChange={(v) => updateAboutPage({ rigEyebrow: v })}
            />
            <FieldText
              label="Rig Heading"
              value={aboutPage.rigHeading}
              onChange={(v) => updateAboutPage({ rigHeading: v })}
            />
          </div>
          <FieldTextArea
            label="Rig Description"
            value={aboutPage.rigDescription}
            onChange={(v) => updateAboutPage({ rigDescription: v })}
            rows={2}
          />
          {rigTools.map((tool, idx) => (
            <div key={`${tool.name}-${idx}`} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#818cf8]">{tool.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({
                      ...prev,
                      rigTools: prev.rigTools.filter((_, i) => i !== idx),
                    }))
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Tool Name"
                  value={tool.name}
                  onChange={(v) => updateRigTool(idx, { name: v })}
                />
                <label className="block space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                    Category
                  </span>
                  <select
                    value={tool.category}
                    onChange={(e) =>
                      updateRigTool(idx, { category: e.target.value as RigTool['category'] })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs text-white focus:border-[#38bdf8] focus:outline-none"
                  >
                    <option value="dev">Dev</option>
                    <option value="creative">Creative</option>
                    <option value="hardware">Hardware</option>
                  </select>
                </label>
                <FieldText
                  label="Tier"
                  value={tool.tier}
                  onChange={(v) => updateRigTool(idx, { tier: v })}
                />
                <FieldText
                  label="Status"
                  value={tool.status}
                  onChange={(v) => updateRigTool(idx, { status: v })}
                />
                <FieldText
                  label="Spec"
                  value={tool.spec}
                  onChange={(v) => updateRigTool(idx, { spec: v })}
                />
                <FieldText
                  label="Icon (Material)"
                  value={tool.icon}
                  onChange={(v) => updateRigTool(idx, { icon: v })}
                />
              </div>
              <FieldTextArea
                label="Description"
                value={tool.desc}
                onChange={(v) => updateRigTool(idx, { desc: v })}
                rows={2}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateContent((prev) => ({
                ...prev,
                rigTools: [
                  ...prev.rigTools,
                  {
                    name: 'New Workstation Tool',
                    tier: 'PRIMARY',
                    desc: 'Core production toolchain module.',
                    spec: 'NVMe / Low-Latency',
                    status: 'ONLINE',
                    icon: 'memory',
                    category: 'dev',
                  },
                ],
              }))
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#818cf8] font-mono text-xs cursor-pointer"
          >
            + Add Rig Tool
          </button>
        </div>
      </AdminSectionBox>

      {/* Terminal & Connect */}
      <AdminSectionBox title="Identity Terminal & Direct Connect">
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Terminal Host Prompt"
            value={aboutPage.terminalPromptHost}
            onChange={(v) => updateAboutPage({ terminalPromptHost: v })}
          />
          <FieldText
            label="Lines Synced"
            value={aboutPage.terminalLinesSynced}
            onChange={(v) => updateAboutPage({ terminalLinesSynced: v })}
          />
          <FieldText
            label="Enterprises Stat"
            value={aboutPage.terminalEnterprises}
            onChange={(v) => updateAboutPage({ terminalEnterprises: v })}
          />
          <FieldText
            label="Routing Label"
            value={aboutPage.terminalRouteLabel}
            onChange={(v) => updateAboutPage({ terminalRouteLabel: v })}
          />
        </div>
        <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <FieldText
              label="Connect Eyebrow"
              value={aboutPage.connectEyebrow}
              onChange={(v) => updateAboutPage({ connectEyebrow: v })}
            />
            <FieldText
              label="Connect Heading"
              value={aboutPage.connectHeading}
              onChange={(v) => updateAboutPage({ connectHeading: v })}
            />
          </div>
          <FieldTextArea
            label="Connect Description"
            value={aboutPage.connectDescription}
            onChange={(v) => updateAboutPage({ connectDescription: v })}
            rows={2}
          />
          <div className="grid grid-cols-2 gap-2">
            <FieldText
              label="GitHub Handle"
              value={aboutPage.githubHandle}
              onChange={(v) => updateAboutPage({ githubHandle: v })}
            />
            <FieldText
              label="YouTube Handle"
              value={aboutPage.youtubeHandle}
              onChange={(v) => updateAboutPage({ youtubeHandle: v })}
            />
            <FieldText
              label="Discord Handle"
              value={aboutPage.discordHandle}
              onChange={(v) => updateAboutPage({ discordHandle: v })}
            />
            <FieldText
              label="LinkedIn URL"
              value={aboutPage.linkedinUrl}
              onChange={(v) => updateAboutPage({ linkedinUrl: v })}
              type="url"
            />
            <FieldText
              label="Discord Guild ID (Server ID)"
              value={aboutPage.discordGuildId}
              onChange={(v) => updateAboutPage({ discordGuildId: v })}
            />
            <FieldText
              label="Discord Invite Code (Optional)"
              value={aboutPage.discordInviteCode}
              onChange={(v) => updateAboutPage({ discordInviteCode: v })}
            />
          </div>
          <FieldText
            label="Connect CTA Button Text"
            value={aboutPage.connectButtonText}
            onChange={(v) => updateAboutPage({ connectButtonText: v })}
          />
        </div>
      </AdminSectionBox>
    </div>
  );
};
