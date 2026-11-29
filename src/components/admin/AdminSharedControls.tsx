import React, { useState } from 'react';

export const AdminSectionBox: React.FC<{
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  onJumpToSection?: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, defaultOpen = false, onJumpToSection, children }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-white/[0.08] last:border-b-0">
      <div className="flex items-center justify-between gap-2 py-3 px-4 bg-[#101018] hover:bg-[#141420] transition-colors">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex-1 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <div className="font-mono text-xs font-semibold text-white truncate">{title}</div>
            {subtitle && (
              <div className="font-mono text-[10px] text-[#94a3b8] truncate mt-0.5">{subtitle}</div>
            )}
          </div>
          <span className="material-symbols-outlined text-[18px] text-[#94a3b8] shrink-0">
            {open ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {onJumpToSection && (
          <button
            type="button"
            onClick={onJumpToSection}
            title="Scroll live preview to this section"
            className="px-2 py-1 rounded bg-white/[0.05] hover:bg-white/[0.12] text-[#38bdf8] font-mono text-[10px] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Focus
          </button>
        )}
      </div>

      {open && <div className="p-4 bg-[#09090f] space-y-3.5">{children}</div>}
    </div>
  );
};

export const FieldText: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: 'text' | 'url' | 'email' | 'number';
}> = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <label className="block space-y-1">
    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
      {label}
    </span>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white placeholder:text-neutral-600 transition-colors"
    />
  </label>
);

export const FieldTextArea: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  mono?: boolean;
  placeholder?: string;
}> = ({ label, value, onChange, rows = 3, mono = false, placeholder }) => (
  <label className="block space-y-1">
    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
      {label}
    </span>
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white placeholder:text-neutral-600 transition-colors ${
        mono ? 'font-mono leading-relaxed' : ''
      }`}
    />
  </label>
);

export const FieldColor: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <label className="block space-y-1">
    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
      {label}
    </span>
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#38bdf8'}
        onChange={(e) => onChange(e.target.value)}
        className="w-9 h-8 rounded bg-[#12121c] border border-white/[0.1] cursor-pointer shrink-0 p-0.5"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#12121c] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none font-mono text-xs text-white"
      />
    </div>
  </label>
);

export const StringListEditor: React.FC<{
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
}> = ({ label, items, onChange, addLabel = 'Add Line' }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
        {label} ({items.length})
      </span>
      <button
        type="button"
        onClick={() => onChange([...items, 'New item'])}
        className="px-2 py-1 rounded bg-[#161624] hover:bg-[#1e1e32] border border-white/[0.08] text-[#38bdf8] font-mono text-[10px] cursor-pointer whitespace-nowrap"
      >
        + {addLabel}
      </button>
    </div>
    <div className="space-y-1.5">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          <input
            type="text"
            value={item}
            onChange={(e) => {
              const copy = [...items];
              copy[idx] = e.target.value;
              onChange(copy);
            }}
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#12121c] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white font-mono"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            title="Remove item"
            className="w-7 h-7 rounded bg-[#181216] hover:bg-red-500/20 text-red-400 border border-white/[0.08] flex items-center justify-center cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[14px]">delete</span>
          </button>
        </div>
      ))}
    </div>
  </div>
);

export const CommaTagsEditor: React.FC<{
  label: string;
  tags: string[];
  onChange: (next: string[]) => void;
}> = ({ label, tags, onChange }) => (
  <label className="block space-y-1">
    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#94a3b8]">
      {label} (comma separated)
    </span>
    <input
      type="text"
      value={tags.join(', ')}
      onChange={(e) =>
        onChange(
          e.target.value
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      }
      className="w-full px-3 py-2 rounded-lg bg-[#12121c] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs font-mono text-white"
    />
  </label>
);
