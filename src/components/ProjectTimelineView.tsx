import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PROJECTS_TIMELINE_DATA } from '../data/timelineData';

interface ProjectTimelineViewProps {
  onShowToast: (msg: string) => void;
}

export const ProjectTimelineView: React.FC<ProjectTimelineViewProps> = ({ onShowToast }) => {
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'game' | 'web' | 'backend'>('all');

  const filteredEvents = PROJECTS_TIMELINE_DATA.filter((item) => {
    const matchesYear = selectedYear === 'all' || item.year === selectedYear;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesYear && matchesCategory;
  });

  return (
    <div className="w-full bg-[#0a0a10] border border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#818cf8]/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/[0.08] pb-6 relative z-10">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-ping" />
            <span className="text-white font-bold tracking-wider uppercase">
              PROJECT TIMELINE &amp; MILESTONE ARCHIVE
            </span>
            <span className="text-[#64748b]">·</span>
            <span className="text-[#38bdf8] font-mono">2023 — 2026 EVOLUTION</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            Chronological Systems Roadmap &amp; Releases
          </h2>
          <p className="text-xs text-[#94a3b8] max-w-2xl leading-relaxed">
            Historical milestones detailing the technical progression from foundational FiveM netcode loops to distributed audio clusters and high-traffic web applications.
          </p>
        </div>

        {/* Year Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#101017] p-1.5 rounded-xl border border-white/[0.08] shrink-0 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSelectedYear('all')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              selectedYear === 'all'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            All Years (18)
          </button>
          {[2026, 2025, 2024, 2023].map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(yr)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedYear === yr
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Category Sub-filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 pb-4 relative z-10 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[#94a3b8] uppercase text-[11px]">Filter Category:</span>
          <div className="flex items-center gap-1 bg-[#101017] p-1 rounded-lg border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded text-[11px] cursor-pointer transition-colors ${
                selectedCategory === 'all' ? 'bg-[#181824] text-white font-bold' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('game')}
              className={`px-2.5 py-1 rounded text-[11px] cursor-pointer transition-colors ${
                selectedCategory === 'game' ? 'bg-[#181824] text-[#10b981] font-bold' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              Game Systems
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('web')}
              className={`px-2.5 py-1 rounded text-[11px] cursor-pointer transition-colors ${
                selectedCategory === 'web' ? 'bg-[#181824] text-[#38bdf8] font-bold' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              Web &amp; UI
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('backend')}
              className={`px-2.5 py-1 rounded text-[11px] cursor-pointer transition-colors ${
                selectedCategory === 'backend' ? 'bg-[#181824] text-[#818cf8] font-bold' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              Backend &amp; Bots
            </button>
          </div>
        </div>

        <span className="text-[#94a3b8] text-[11px]">
          Showing <strong className="text-white">{filteredEvents.length}</strong> recorded milestones
        </span>
      </div>

      {/* Timeline Stream */}
      <div className="relative pt-4 pl-4 sm:pl-8 border-l border-white/[0.1] space-y-8 my-4 ml-2 sm:ml-4">
        {filteredEvents.map((event, index) => {
          const categoryColor =
            event.category === 'game'
              ? '#10b981'
              : event.category === 'web'
              ? '#38bdf8'
              : '#818cf8';

          return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -15 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="relative group"
            >
              {/* Glowing Node on Timeline Track */}
              <div
                className="absolute -left-[21px] sm:-left-[37px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-[#0a0a10] transition-transform group-hover:scale-125"
                style={{ backgroundColor: categoryColor }}
              />

              {/* Event Card */}
              <div className="bg-[#101017] hover:bg-[#141420] border border-white/[0.08] hover:border-white/[0.16] rounded-2xl p-5 sm:p-6 transition-all duration-200 flex flex-col gap-3 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-[11px] px-2.5 py-0.5 rounded-md border font-semibold"
                      style={{
                        backgroundColor: `${categoryColor}15`,
                        borderColor: `${categoryColor}35`,
                        color: categoryColor,
                      }}
                    >
                      {event.quarter}
                    </span>
                    <span className="text-white/20 text-xs">/</span>
                    <span className="font-mono text-xs text-[#94a3b8]">{event.date}</span>
                    <span className="text-white/20 text-xs">/</span>
                    <span className="font-mono text-xs text-white font-bold">{event.projectTitle}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#94a3b8] bg-[#0a0a0f] px-2 py-0.5 rounded border border-white/10">
                      {event.version}
                    </span>
                    <span className="font-mono text-[10px] text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded border border-[#10b981]/30 uppercase">
                      {event.impactTag}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display font-bold text-lg text-white group-hover:text-[#818cf8] transition-colors">
                    {event.milestoneTitle}
                  </h3>
                  <p className="text-xs text-[#cbd5e1] font-sans leading-relaxed">
                    {event.summary}
                  </p>
                </div>

                {/* Metrics Achieved Pill & Links */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-mono">
                  <div className="flex items-center gap-2 bg-[#08080a] px-3 py-1.5 rounded-lg border border-white/[0.06]">
                    <span className="material-symbols-outlined text-sm text-[#10b981]">check_circle</span>
                    <span className="text-[#94a3b8]">Verified: <strong className="text-white">{event.metricsAchieved}</strong></span>
                  </div>

                  <div className="flex items-center gap-3">
                    {event.linkUrl && (
                      <a
                        href={event.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onShowToast(`Navigating to ${event.projectTitle}`)}
                        className="text-[#38bdf8] hover:text-white flex items-center gap-1 hover:underline"
                      >
                        <span>Live Site</span>
                        <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                      </a>
                    )}
                    {event.repoUrl && (
                      <a
                        href={event.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onShowToast(`Opening GitHub repo: ${event.projectTitle}`)}
                        className="text-[#94a3b8] hover:text-white flex items-center gap-1 hover:underline"
                      >
                        <span>Repository</span>
                        <span className="material-symbols-outlined text-[13px]">code</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
