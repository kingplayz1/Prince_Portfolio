import React, { useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import { ProjectItem } from '../../types';
import {
  AdminSectionBox,
  CommaTagsEditor,
  FieldText,
  FieldTextArea,
} from './AdminSharedControls';

export const AdminProjectsTab: React.FC = () => {
  const { content, updateContent, updateWorkPage, resetSection } = useSiteContent();
  const { workPage, projects } = content;
  const [search, setSearch] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');

  const filtered = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.num.includes(q)
    );
  });

  const activeProject = projects.find((p) => p.id === selectedProjectId) || filtered[0] || null;

  const updateProjectField = (id: string, patch: Partial<ProjectItem>) => {
    updateContent((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleAddProject = () => {
    const numStr = String(projects.length + 1).padStart(2, '0');
    const newProj: ProjectItem = {
      id: `custom-project-${Date.now()}`,
      num: numStr,
      title: `New System ${numStr}`,
      category: 'web',
      categoryLabel: 'CUSTOM ARCHITECTURE',
      techTags: ['TypeScript', 'React', 'Node.js'],
      badge: 'PRODUCTION',
      badgeType: 'primary',
      shortDesc: 'Concise architectural summary of this production module.',
      fullDesc: 'Detailed technical breakdown explaining system topology, latency guarantees, and design.',
      imageUrl: projects[0]?.imageUrl || '',
      imageAlt: 'System workstation preview',
      stats: {
        label1: 'LATENCY',
        val1: '< 5ms',
        label2: 'UPTIME',
        val2: '99.99%',
        label3: 'THROUGHPUT',
        val3: 'HIGH',
      },
      metrics: {
        left: 'LATENCY: < 5ms',
        right: 'UPTIME: 99.99%',
      },
      codeTitle: 'CORE ENTRYPOINT',
      codeLang: 'TYPESCRIPT',
      codeSnippet: `export async function bootSystem() {\n  return { ok: true, mode: 'production' };\n}`,
      nodes: ['Edge Gateway', 'Core Runtime', 'State Store'],
      version: 'v1.0.0',
      status: 'operational',
      lastPingMs: 8,
    };

    updateContent((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
    setSelectedProjectId(newProj.id);
  };

  const handleDeleteProject = (id: string) => {
    const remaining = projects.filter((p) => p.id !== id);
    updateContent((prev) => ({
      ...prev,
      projects: remaining,
    }));
    setSelectedProjectId(remaining[0]?.id || '');
  };

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          Selected Work Page &amp; All {projects.length} Projects
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => resetSection('workPage')}
            className="px-2 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
          >
            Reset Header
          </button>
          <button
            type="button"
            onClick={() => resetSection('projects')}
            className="px-2 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
          >
            Reset Projects
          </button>
        </div>
      </div>

      {/* Work Page Header & Metrics */}
      <AdminSectionBox title="Work Page Header & KPI Strip" subtitle={workPage.title}>
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow Index"
            value={workPage.eyebrowIndex}
            onChange={(v) => updateWorkPage({ eyebrowIndex: v })}
          />
          <FieldText
            label="Eyebrow Subtitle"
            value={workPage.eyebrowSub}
            onChange={(v) => updateWorkPage({ eyebrowSub: v })}
          />
          <FieldText
            label="Page Title"
            value={workPage.title}
            onChange={(v) => updateWorkPage({ title: v })}
          />
          <FieldText
            label="Year Suffix"
            value={workPage.titleYear}
            onChange={(v) => updateWorkPage({ titleYear: v })}
          />
        </div>
        <FieldText
          label="Status Count Pill"
          value={workPage.eyebrowStatus}
          onChange={(v) => updateWorkPage({ eyebrowStatus: v })}
        />
        <FieldTextArea
          label="Hero Description"
          value={workPage.description}
          onChange={(v) => updateWorkPage({ description: v })}
          rows={3}
        />
        <div className="grid grid-cols-2 gap-2">
          <FieldText
            label="Metric 1 Label"
            value={workPage.metric1Label}
            onChange={(v) => updateWorkPage({ metric1Label: v })}
          />
          <FieldText
            label="Metric 1 Value"
            value={workPage.metric1Value}
            onChange={(v) => updateWorkPage({ metric1Value: v })}
          />
          <FieldText
            label="Metric 2 Label"
            value={workPage.metric2Label}
            onChange={(v) => updateWorkPage({ metric2Label: v })}
          />
          <FieldText
            label="Metric 2 Value"
            value={workPage.metric2Value}
            onChange={(v) => updateWorkPage({ metric2Value: v })}
          />
          <FieldText
            label="Metric 3 Label"
            value={workPage.metric3Label}
            onChange={(v) => updateWorkPage({ metric3Label: v })}
          />
          <FieldText
            label="Metric 3 Value"
            value={workPage.metric3Value}
            onChange={(v) => updateWorkPage({ metric3Value: v })}
          />
        </div>
      </AdminSectionBox>

      {/* Work Page Featured Codebase & Bottom CTA */}
      <AdminSectionBox
        title="Codebase Repositories & Bottom CTA"
        subtitle={`${workPage.featuredRepos.length} repositories`}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Repos Eyebrow"
            value={workPage.reposEyebrow}
            onChange={(v) => updateWorkPage({ reposEyebrow: v })}
          />
          <FieldText
            label="Repos Heading"
            value={workPage.reposHeading}
            onChange={(v) => updateWorkPage({ reposHeading: v })}
          />
        </div>
        <FieldTextArea
          label="Repos Description"
          value={workPage.reposDescription}
          onChange={(v) => updateWorkPage({ reposDescription: v })}
          rows={2}
        />
        <div className="space-y-2">
          {workPage.featuredRepos.map((repo, idx) => (
            <div key={idx} className="p-2.5 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Repo Slug"
                  value={repo.name}
                  onChange={(v) => {
                    const next = [...workPage.featuredRepos];
                    next[idx] = { ...repo, name: v };
                    updateWorkPage({ featuredRepos: next });
                  }}
                />
                <FieldText
                  label="Title"
                  value={repo.title}
                  onChange={(v) => {
                    const next = [...workPage.featuredRepos];
                    next[idx] = { ...repo, title: v };
                    updateWorkPage({ featuredRepos: next });
                  }}
                />
              </div>
              <FieldTextArea
                label="Description"
                value={repo.desc}
                onChange={(v) => {
                  const next = [...workPage.featuredRepos];
                  next[idx] = { ...repo, desc: v };
                  updateWorkPage({ featuredRepos: next });
                }}
                rows={2}
              />
            </div>
          ))}
        </div>
        <div className="pt-2 border-t border-white/[0.08] space-y-2">
          <FieldText
            label="CTA Badge"
            value={workPage.ctaBadge}
            onChange={(v) => updateWorkPage({ ctaBadge: v })}
          />
          <FieldText
            label="CTA Heading"
            value={workPage.ctaHeading}
            onChange={(v) => updateWorkPage({ ctaHeading: v })}
          />
          <FieldTextArea
            label="CTA Description"
            value={workPage.ctaDescription}
            onChange={(v) => updateWorkPage({ ctaDescription: v })}
            rows={2}
          />
          <FieldText
            label="CTA Button Text"
            value={workPage.ctaButtonText}
            onChange={(v) => updateWorkPage({ ctaButtonText: v })}
          />
        </div>
      </AdminSectionBox>

      {/* Full CRUD Project Editor */}
      <AdminSectionBox
        title="Projects CRUD Editor (Home + Work + Case Study)"
        subtitle={`Editing ${activeProject?.title || 'Select project'}`}
        defaultOpen
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title or #..."
            className="flex-1 px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs text-white focus:border-[#38bdf8] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddProject}
            className="px-3 py-2 rounded-lg bg-[#38bdf8] text-black font-mono text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            + Add
          </button>
        </div>

        <label className="block space-y-1">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
            Select Project to Modify ({filtered.length} shown)
          </span>
          <select
            value={activeProject?.id || ''}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs font-mono text-white"
          >
            {filtered.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.num} · {p.title} ({p.categoryLabel})
              </option>
            ))}
          </select>
        </label>

        {activeProject && (
          <div className="p-3.5 rounded-xl bg-[#101019] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
              <span className="font-mono text-xs font-bold text-[#818cf8]">
                #{activeProject.num} · {activeProject.title}
              </span>
              <button
                type="button"
                onClick={() => handleDeleteProject(activeProject.id)}
                className="px-2.5 py-1 rounded bg-red-500/15 hover:bg-red-500/25 text-red-400 font-mono text-[10px] border border-red-500/30 cursor-pointer"
              >
                Delete Project
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <FieldText
                label="Index #"
                value={activeProject.num}
                onChange={(v) => updateProjectField(activeProject.id, { num: v })}
              />
              <label className="block space-y-1 col-span-2">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                  Category
                </span>
                <select
                  value={activeProject.category}
                  onChange={(e) =>
                    updateProjectField(activeProject.id, {
                      category: e.target.value as ProjectItem['category'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs font-mono text-white"
                >
                  <option value="game">Game Systems</option>
                  <option value="web">Web &amp; UI</option>
                  <option value="backend">Backend &amp; Bots</option>
                </select>
              </label>
            </div>

            <FieldText
              label="Project Title"
              value={activeProject.title}
              onChange={(v) => updateProjectField(activeProject.id, { title: v })}
            />

            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Category Label"
                value={activeProject.categoryLabel}
                onChange={(v) => updateProjectField(activeProject.id, { categoryLabel: v })}
              />
              <FieldText
                label="Badge Text"
                value={activeProject.badge}
                onChange={(v) => updateProjectField(activeProject.id, { badge: v })}
              />
              <FieldText
                label="Version"
                value={activeProject.version || ''}
                onChange={(v) => updateProjectField(activeProject.id, { version: v })}
              />
              <FieldText
                label="Last Ping (ms)"
                type="number"
                value={String(activeProject.lastPingMs ?? 10)}
                onChange={(v) =>
                  updateProjectField(activeProject.id, { lastPingMs: Number(v) || 0 })
                }
              />
            </div>

            <FieldTextArea
              label="Short Description (Cards)"
              value={activeProject.shortDesc}
              onChange={(v) => updateProjectField(activeProject.id, { shortDesc: v })}
              rows={2}
            />
            <FieldTextArea
              label="Full Architecture Breakdown (Case Study Drawer)"
              value={activeProject.fullDesc}
              onChange={(v) => updateProjectField(activeProject.id, { fullDesc: v })}
              rows={3}
            />

            <CommaTagsEditor
              label="Tech Stack Tags"
              tags={activeProject.techTags}
              onChange={(techTags) => updateProjectField(activeProject.id, { techTags })}
            />

            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Live URL"
                value={activeProject.liveUrl || ''}
                onChange={(v) => updateProjectField(activeProject.id, { liveUrl: v })}
              />
              <FieldText
                label="GitHub Repo URL"
                value={activeProject.repo || ''}
                onChange={(v) => updateProjectField(activeProject.id, { repo: v })}
              />
            </div>

            <FieldText
              label="Image URL / Asset Path"
              value={activeProject.imageUrl}
              onChange={(v) => updateProjectField(activeProject.id, { imageUrl: v })}
            />

            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Card Metric Left"
                value={activeProject.metrics.left}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    metrics: { ...activeProject.metrics, left: v },
                  })
                }
              />
              <FieldText
                label="Card Metric Right"
                value={activeProject.metrics.right}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    metrics: { ...activeProject.metrics, right: v },
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Stat 1 Label"
                value={activeProject.stats.label1}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    stats: { ...activeProject.stats, label1: v },
                  })
                }
              />
              <FieldText
                label="Stat 1 Value"
                value={activeProject.stats.val1}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    stats: { ...activeProject.stats, val1: v },
                  })
                }
              />
              <FieldText
                label="Stat 2 Label"
                value={activeProject.stats.label2}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    stats: { ...activeProject.stats, label2: v },
                  })
                }
              />
              <FieldText
                label="Stat 2 Value"
                value={activeProject.stats.val2}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    stats: { ...activeProject.stats, val2: v },
                  })
                }
              />
              <FieldText
                label="Stat 3 Label"
                value={activeProject.stats.label3}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    stats: { ...activeProject.stats, label3: v },
                  })
                }
              />
              <FieldText
                label="Stat 3 Value"
                value={activeProject.stats.val3}
                onChange={(v) =>
                  updateProjectField(activeProject.id, {
                    stats: { ...activeProject.stats, val3: v },
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <FieldText
                label="Code Snippet Title"
                value={activeProject.codeTitle}
                onChange={(v) => updateProjectField(activeProject.id, { codeTitle: v })}
              />
              <FieldText
                label="Code Language"
                value={activeProject.codeLang}
                onChange={(v) => updateProjectField(activeProject.id, { codeLang: v })}
              />
            </div>
            <FieldTextArea
              label="Code Snippet"
              value={activeProject.codeSnippet}
              onChange={(v) => updateProjectField(activeProject.id, { codeSnippet: v })}
              rows={4}
              mono
            />
          </div>
        )}
      </AdminSectionBox>
    </div>
  );
};
