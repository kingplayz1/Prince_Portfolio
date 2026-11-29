import React, { useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import { VideoShowcase } from '../../types';
import {
  AdminSectionBox,
  CommaTagsEditor,
  FieldColor,
  FieldText,
  FieldTextArea,
} from './AdminSharedControls';

export const AdminCreativeTab: React.FC = () => {
  const { content, updateContent, updateCreativePage, resetSection } = useSiteContent();
  const { creativePage, videos } = content;
  const [search, setSearch] = useState('');
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id || '');

  const filteredVideos = videos.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      v.title.toLowerCase().includes(q) ||
      v.categoryLabel.toLowerCase().includes(q) ||
      v.software.toLowerCase().includes(q)
    );
  });

  const activeVideo = videos.find((v) => v.id === selectedVideoId) || filteredVideos[0] || null;

  const updateVideoField = (id: string, patch: Partial<VideoShowcase>) => {
    updateContent((prev) => ({
      ...prev,
      videos: prev.videos.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    }));
  };

  const handleAddVideo = () => {
    const newVideo: VideoShowcase = {
      id: `custom-reel-${Date.now()}`,
      title: 'New Motion Edit',
      category: 'mograph',
      categoryLabel: 'MOTION DESIGN',
      tag1: '4K60',
      tag2: '3D COMP',
      duration: '01:15',
      imageUrl: videos[0]?.imageUrl || '',
      imageAlt: 'Video edit thumbnail preview',
      software: 'After Effects + Premiere',
      description: 'Custom high-velocity frame-synced edit with sound design and kinetic typography.',
      impressions: '250K+',
      specs: {
        res: '3840x2160',
        fps: '60 FPS',
        render: 'ProRes 422 HQ',
        color: 'ACEScg / Rec.709',
        workflow: 'Linear Timeline',
        stack: ['After Effects', 'Premiere Pro', 'DaVinci Resolve'],
      },
    };
    updateContent((prev) => ({
      ...prev,
      videos: [newVideo, ...prev.videos],
    }));
    setSelectedVideoId(newVideo.id);
  };

  const handleDeleteVideo = (id: string) => {
    const remaining = videos.filter((v) => v.id !== id);
    updateContent((prev) => ({
      ...prev,
      videos: remaining,
    }));
    setSelectedVideoId(remaining[0]?.id || '');
  };

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          Creative Page &amp; {videos.length} Video Showcases
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => resetSection('creativePage')}
            className="px-2 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
          >
            Reset Page
          </button>
          <button
            type="button"
            onClick={() => resetSection('videos')}
            className="px-2 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
          >
            Reset Videos
          </button>
        </div>
      </div>

      {/* Header & Showreel */}
      <AdminSectionBox title="Creative Hero & Master Showreel" subtitle={creativePage.title} defaultOpen>
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow Index"
            value={creativePage.eyebrowIndex}
            onChange={(v) => updateCreativePage({ eyebrowIndex: v })}
          />
          <FieldText
            label="Eyebrow Subtitle"
            value={creativePage.eyebrowSub}
            onChange={(v) => updateCreativePage({ eyebrowSub: v })}
          />
        </div>
        <FieldText
          label="Page Title"
          value={creativePage.title}
          onChange={(v) => updateCreativePage({ title: v })}
        />
        <FieldTextArea
          label="Description"
          value={creativePage.description}
          onChange={(v) => updateCreativePage({ description: v })}
          rows={3}
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Showreel Header"
            value={creativePage.showreelHeader}
            onChange={(v) => updateCreativePage({ showreelHeader: v })}
          />
          <FieldText
            label="Showreel Watermark"
            value={creativePage.showreelWatermark}
            onChange={(v) => updateCreativePage({ showreelWatermark: v })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <FieldText
              label="Showreel Poster Image URL"
              value={creativePage.showreelImageUrl}
              onChange={(v) => updateCreativePage({ showreelImageUrl: v })}
              type="url"
            />
          </div>
          <FieldText
            label="Duration (Sec)"
            value={String(creativePage.showreelTotalSec)}
            onChange={(v) =>
              updateCreativePage({ showreelTotalSec: Math.max(10, Number(v) || 140) })
            }
            type="number"
          />
        </div>
      </AdminSectionBox>

      {/* Showcases & NLE */}
      <AdminSectionBox title="Showcases Heading & NLE Timeline" subtitle={creativePage.nleProjectTitle}>
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Showcases Eyebrow"
            value={creativePage.showcasesEyebrow}
            onChange={(v) => updateCreativePage({ showcasesEyebrow: v })}
          />
          <FieldText
            label="Showcases Heading"
            value={creativePage.showcasesHeading}
            onChange={(v) => updateCreativePage({ showcasesHeading: v })}
          />
          <FieldText
            label="NLE Eyebrow"
            value={creativePage.nleEyebrow}
            onChange={(v) => updateCreativePage({ nleEyebrow: v })}
          />
          <FieldText
            label="NLE Heading"
            value={creativePage.nleHeading}
            onChange={(v) => updateCreativePage({ nleHeading: v })}
          />
        </div>
        <FieldText
          label="NLE Project File Name"
          value={creativePage.nleProjectTitle}
          onChange={(v) => updateCreativePage({ nleProjectTitle: v })}
        />
        <FieldText
          label="NLE Footer Summary"
          value={creativePage.nleFooterSummary}
          onChange={(v) => updateCreativePage({ nleFooterSummary: v })}
        />
      </AdminSectionBox>

      {/* Videos CRUD */}
      <AdminSectionBox
        title="Video Showcases Library (Full CRUD)"
        subtitle={`${videos.length} items`}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-[#12121c] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white"
            />
            <button
              type="button"
              onClick={handleAddVideo}
              className="px-3 py-1.5 rounded-lg bg-[#f43f5e]/15 hover:bg-[#f43f5e]/25 border border-[#f43f5e]/30 text-[#fb7185] font-mono text-xs cursor-pointer whitespace-nowrap"
            >
              + New Video
            </button>
          </div>

          <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
            {filteredVideos.map((v) => {
              const isSelected = activeVideo?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVideoId(v.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[#f43f5e]/15 border-[#f43f5e]/50 text-white'
                      : 'bg-[#101019] border-white/[0.06] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-medium truncate">
                    <span className="font-mono text-[#fb7185] mr-1.5">[{v.category}]</span>
                    {v.title}
                  </span>
                  <span className="font-mono text-[10px] opacity-75 shrink-0">{v.duration}</span>
                </button>
              );
            })}
          </div>

          {activeVideo && (
            <div className="p-3.5 rounded-xl bg-[#0e0e17] border border-white/[0.1] space-y-3">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                <span className="font-mono text-xs font-semibold text-[#fb7185] truncate">
                  Editing: {activeVideo.title}
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteVideo(activeVideo.id)}
                  className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/25 text-red-300 font-mono text-[10px] border border-red-500/30 cursor-pointer shrink-0"
                >
                  Delete Video
                </button>
              </div>

              <FieldText
                label="Title"
                value={activeVideo.title}
                onChange={(val) => updateVideoField(activeVideo.id, { title: val })}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                    Category
                  </span>
                  <select
                    value={activeVideo.category}
                    onChange={(e) =>
                      updateVideoField(activeVideo.id, {
                        category: e.target.value as VideoShowcase['category'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] text-xs text-white focus:border-[#38bdf8] focus:outline-none"
                  >
                    <option value="fivem">FiveM</option>
                    <option value="valorant">Valorant</option>
                    <option value="dev">Dev</option>
                    <option value="mograph">MoGraph</option>
                  </select>
                </label>
                <FieldText
                  label="Category Label"
                  value={activeVideo.categoryLabel}
                  onChange={(val) => updateVideoField(activeVideo.id, { categoryLabel: val })}
                />
                <FieldText
                  label="Duration"
                  value={activeVideo.duration}
                  onChange={(val) => updateVideoField(activeVideo.id, { duration: val })}
                />
                <FieldText
                  label="Impressions"
                  value={activeVideo.impressions}
                  onChange={(val) => updateVideoField(activeVideo.id, { impressions: val })}
                />
                <FieldText
                  label="Tag 1"
                  value={activeVideo.tag1}
                  onChange={(val) => updateVideoField(activeVideo.id, { tag1: val })}
                />
                <FieldText
                  label="Tag 2"
                  value={activeVideo.tag2}
                  onChange={(val) => updateVideoField(activeVideo.id, { tag2: val })}
                />
              </div>

              <FieldText
                label="Software Suite"
                value={activeVideo.software}
                onChange={(val) => updateVideoField(activeVideo.id, { software: val })}
              />
              <FieldText
                label="Thumbnail Image URL"
                value={activeVideo.imageUrl}
                onChange={(val) => updateVideoField(activeVideo.id, { imageUrl: val })}
                type="url"
              />
              <FieldText
                label="Image Alt Text"
                value={activeVideo.imageAlt}
                onChange={(val) => updateVideoField(activeVideo.id, { imageAlt: val })}
              />
              <FieldTextArea
                label="Description"
                value={activeVideo.description}
                onChange={(val) => updateVideoField(activeVideo.id, { description: val })}
                rows={3}
              />

              <div className="pt-2 border-t border-white/[0.08] space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
                  Technical Delivery Specs
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <FieldText
                    label="Resolution"
                    value={activeVideo.specs.res}
                    onChange={(val) =>
                      updateVideoField(activeVideo.id, {
                        specs: { ...activeVideo.specs, res: val },
                      })
                    }
                  />
                  <FieldText
                    label="Frame Rate"
                    value={activeVideo.specs.fps}
                    onChange={(val) =>
                      updateVideoField(activeVideo.id, {
                        specs: { ...activeVideo.specs, fps: val },
                      })
                    }
                  />
                  <FieldText
                    label="Codec / Render"
                    value={activeVideo.specs.render}
                    onChange={(val) =>
                      updateVideoField(activeVideo.id, {
                        specs: { ...activeVideo.specs, render: val },
                      })
                    }
                  />
                  <FieldText
                    label="Color Space"
                    value={activeVideo.specs.color}
                    onChange={(val) =>
                      updateVideoField(activeVideo.id, {
                        specs: { ...activeVideo.specs, color: val },
                      })
                    }
                  />
                </div>
                <FieldText
                  label="Workflow"
                  value={activeVideo.specs.workflow}
                  onChange={(val) =>
                    updateVideoField(activeVideo.id, {
                      specs: { ...activeVideo.specs, workflow: val },
                    })
                  }
                />
                <CommaTagsEditor
                  label="Toolchain Stack"
                  tags={activeVideo.specs.stack}
                  onChange={(next) =>
                    updateVideoField(activeVideo.id, {
                      specs: { ...activeVideo.specs, stack: next },
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </AdminSectionBox>

      {/* YouTube Channel Hub */}
      <AdminSectionBox
        title="YouTube Broadcast Hub & Uploads"
        subtitle={`${creativePage.youtubeUploads.length} featured uploads`}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Channel Title"
            value={creativePage.youtubeTitle}
            onChange={(v) => updateCreativePage({ youtubeTitle: v })}
          />
          <FieldText
            label="Channel Handle"
            value={creativePage.youtubeHandle}
            onChange={(v) => updateCreativePage({ youtubeHandle: v })}
          />
          <FieldText
            label="Channel Tags"
            value={creativePage.youtubeTags}
            onChange={(v) => updateCreativePage({ youtubeTags: v })}
          />
          <FieldText
            label="Status Text"
            value={creativePage.youtubeStatus}
            onChange={(v) => updateCreativePage({ youtubeStatus: v })}
          />
          <FieldText
            label="Subscribe Button Label"
            value={creativePage.youtubeSubscribeText}
            onChange={(v) => updateCreativePage({ youtubeSubscribeText: v })}
          />
          <FieldText
            label="Channel URL"
            value={creativePage.youtubeUrl}
            onChange={(v) => updateCreativePage({ youtubeUrl: v })}
            type="url"
          />
        </div>

        <div className="pt-2 border-t border-white/[0.08] space-y-3">
          {creativePage.youtubeUploads.map((u, idx) => (
            <div key={u.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#f43f5e]">Upload #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateCreativePage({
                      youtubeUploads: creativePage.youtubeUploads.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <FieldText
                label="Title"
                value={u.title}
                onChange={(val) => {
                  const next = [...creativePage.youtubeUploads];
                  next[idx] = { ...u, title: val };
                  updateCreativePage({ youtubeUploads: next });
                }}
              />
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Duration"
                  value={u.duration}
                  onChange={(val) => {
                    const next = [...creativePage.youtubeUploads];
                    next[idx] = { ...u, duration: val };
                    updateCreativePage({ youtubeUploads: next });
                  }}
                />
                <FieldText
                  label="Meta Info"
                  value={u.meta}
                  onChange={(val) => {
                    const next = [...creativePage.youtubeUploads];
                    next[idx] = { ...u, meta: val };
                    updateCreativePage({ youtubeUploads: next });
                  }}
                />
              </div>
              <FieldText
                label="Thumbnail Image URL"
                value={u.imageUrl}
                onChange={(val) => {
                  const next = [...creativePage.youtubeUploads];
                  next[idx] = { ...u, imageUrl: val };
                  updateCreativePage({ youtubeUploads: next });
                }}
                type="url"
              />
              <FieldText
                label="Video URL"
                value={u.url}
                onChange={(val) => {
                  const next = [...creativePage.youtubeUploads];
                  next[idx] = { ...u, url: val };
                  updateCreativePage({ youtubeUploads: next });
                }}
                type="url"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateCreativePage({
                youtubeUploads: [
                  ...creativePage.youtubeUploads,
                  {
                    id: `yt-${Date.now()}`,
                    title: 'New YouTube Showcase Upload',
                    duration: '04:20',
                    meta: 'JUST NOW • 4K60',
                    imageUrl: creativePage.showreelImageUrl,
                    url: creativePage.youtubeUrl,
                  },
                ],
              })
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#f43f5e] font-mono text-xs cursor-pointer"
          >
            + Add YouTube Upload
          </button>
        </div>
      </AdminSectionBox>

      {/* Editorial Disciplines & Bottom CTA */}
      <AdminSectionBox
        title="Editorial Philosophy Cards & Bottom CTA"
        subtitle={`${creativePage.editorialCards.length} cards`}
      >
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Editorial Eyebrow"
            value={creativePage.editorialEyebrow}
            onChange={(v) => updateCreativePage({ editorialEyebrow: v })}
          />
          <FieldText
            label="Editorial Heading"
            value={creativePage.editorialHeading}
            onChange={(v) => updateCreativePage({ editorialHeading: v })}
          />
        </div>

        <div className="space-y-3">
          {creativePage.editorialCards.map((card, idx) => (
            <div key={card.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#38bdf8]">Card #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateCreativePage({
                      editorialCards: creativePage.editorialCards.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Icon (Material)"
                  value={card.icon}
                  onChange={(val) => {
                    const next = [...creativePage.editorialCards];
                    next[idx] = { ...card, icon: val };
                    updateCreativePage({ editorialCards: next });
                  }}
                />
                <FieldColor
                  label="Accent Color"
                  value={card.accentColor}
                  onChange={(val) => {
                    const next = [...creativePage.editorialCards];
                    next[idx] = { ...card, accentColor: val };
                    updateCreativePage({ editorialCards: next });
                  }}
                />
              </div>
              <FieldText
                label="Title"
                value={card.title}
                onChange={(val) => {
                  const next = [...creativePage.editorialCards];
                  next[idx] = { ...card, title: val };
                  updateCreativePage({ editorialCards: next });
                }}
              />
              <FieldTextArea
                label="Description"
                value={card.description}
                onChange={(val) => {
                  const next = [...creativePage.editorialCards];
                  next[idx] = { ...card, description: val };
                  updateCreativePage({ editorialCards: next });
                }}
                rows={2}
              />
              <div className="grid grid-cols-2 gap-2">
                <FieldText
                  label="Left Spec"
                  value={card.leftSpec}
                  onChange={(val) => {
                    const next = [...creativePage.editorialCards];
                    next[idx] = { ...card, leftSpec: val };
                    updateCreativePage({ editorialCards: next });
                  }}
                />
                <FieldText
                  label="Right Spec"
                  value={card.rightSpec}
                  onChange={(val) => {
                    const next = [...creativePage.editorialCards];
                    next[idx] = { ...card, rightSpec: val };
                    updateCreativePage({ editorialCards: next });
                  }}
                />
              </div>
              <FieldText
                label="Timeline Highlight Trigger"
                value={card.triggerLabel}
                onChange={(val) => {
                  const next = [...creativePage.editorialCards];
                  next[idx] = { ...card, triggerLabel: val };
                  updateCreativePage({ editorialCards: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateCreativePage({
                editorialCards: [
                  ...creativePage.editorialCards,
                  {
                    id: `ed-${Date.now()}`,
                    icon: 'auto_fix_high',
                    title: 'New Post-Production Pillar',
                    description: 'Describe pacing, sound design, or visual grading architecture.',
                    leftSpec: 'PIPELINE: ACEScg',
                    rightSpec: 'SYNC: 1MS',
                    accentColor: '#38bdf8',
                    triggerLabel: 'Audio Reactive Sync Engine',
                  },
                ],
              })
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#38bdf8] font-mono text-xs cursor-pointer"
          >
            + Add Editorial Card
          </button>
        </div>

        <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
          <FieldText
            label="CTA Badge"
            value={creativePage.ctaBadge}
            onChange={(v) => updateCreativePage({ ctaBadge: v })}
          />
          <FieldText
            label="CTA Heading"
            value={creativePage.ctaHeading}
            onChange={(v) => updateCreativePage({ ctaHeading: v })}
          />
          <FieldTextArea
            label="CTA Description"
            value={creativePage.ctaDescription}
            onChange={(v) => updateCreativePage({ ctaDescription: v })}
            rows={2}
          />
          <FieldText
            label="CTA Button Text"
            value={creativePage.ctaButtonText}
            onChange={(v) => updateCreativePage({ ctaButtonText: v })}
          />
        </div>
      </AdminSectionBox>
    </div>
  );
};
