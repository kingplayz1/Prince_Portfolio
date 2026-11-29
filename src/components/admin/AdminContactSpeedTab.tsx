import React, { useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import { AdminSectionBox, FieldText, FieldTextArea } from './AdminSharedControls';
import { AdminLeadsManager } from './AdminLeadsManager';

export const AdminSpeedTestTab: React.FC = () => {
  const { content, updateSpeedTestPage, resetSection } = useSiteContent();
  const { speedTestPage } = content;

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          Speed Test Diagnostic Page Copy
        </span>
        <button
          type="button"
          onClick={() => resetSection('speedTestPage')}
          className="px-2.5 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
        >
          Reset Speed Test
        </button>
      </div>

      <AdminSectionBox title="Header & Control Copy" defaultOpen>
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Eyebrow Left"
            value={speedTestPage.eyebrowLeft}
            onChange={(v) => updateSpeedTestPage({ eyebrowLeft: v })}
          />
          <FieldText
            label="Eyebrow Right"
            value={speedTestPage.eyebrowRight}
            onChange={(v) => updateSpeedTestPage({ eyebrowRight: v })}
          />
          <FieldText
            label="Title Main"
            value={speedTestPage.titleMain}
            onChange={(v) => updateSpeedTestPage({ titleMain: v })}
          />
          <FieldText
            label="Title Highlight"
            value={speedTestPage.titleHighlight}
            onChange={(v) => updateSpeedTestPage({ titleHighlight: v })}
          />
        </div>
        <FieldTextArea
          label="Subtitle Description"
          value={speedTestPage.subtitle}
          onChange={(v) => updateSpeedTestPage({ subtitle: v })}
          rows={3}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FieldText
            label="Default Network Tag"
            value={speedTestPage.defaultNetworkType}
            onChange={(v) => updateSpeedTestPage({ defaultNetworkType: v })}
          />
          <FieldText
            label="GO Trigger Label"
            value={speedTestPage.goButtonText}
            onChange={(v) => updateSpeedTestPage({ goButtonText: v })}
          />
          <FieldText
            label="Re-test Button Label"
            value={speedTestPage.againButtonText}
            onChange={(v) => updateSpeedTestPage({ againButtonText: v })}
          />
        </div>
      </AdminSectionBox>
    </div>
  );
};

export const AdminContactTab: React.FC = () => {
  const { content, updateContactPage, resetSection } = useSiteContent();
  const { contactPage } = content;

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          Contact Page Channels &amp; Form Copy
        </span>
        <button
          type="button"
          onClick={() => resetSection('contactPage')}
          className="px-2.5 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
        >
          Reset Contact
        </button>
      </div>

      <AdminSectionBox title="Page Header & Status Badges" defaultOpen>
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Back Button Label"
            value={contactPage.backLabel}
            onChange={(v) => updateContactPage({ backLabel: v })}
          />
          <FieldText
            label="Breadcrumb Label"
            value={contactPage.breadcrumbLabel}
            onChange={(v) => updateContactPage({ breadcrumbLabel: v })}
          />
        </div>
        <FieldText
          label="Main Heading"
          value={contactPage.heading}
          onChange={(v) => updateContactPage({ heading: v })}
        />
        <FieldTextArea
          label="Intro Description"
          value={contactPage.description}
          onChange={(v) => updateContactPage({ description: v })}
          rows={3}
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="SLA Badge"
            value={contactPage.slaBadge}
            onChange={(v) => updateContactPage({ slaBadge: v })}
          />
          <FieldText
            label="Availability Slots Badge"
            value={contactPage.slotsBadge}
            onChange={(v) => updateContactPage({ slotsBadge: v })}
          />
        </div>
      </AdminSectionBox>

      <AdminSectionBox title="Direct Channels & Identity Matrix">
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Channels Eyebrow"
            value={contactPage.channelsEyebrow}
            onChange={(v) => updateContactPage({ channelsEyebrow: v })}
          />
          <FieldText
            label="Channels Heading"
            value={contactPage.channelsHeading}
            onChange={(v) => updateContactPage({ channelsHeading: v })}
          />
        </div>
        <FieldText
          label="Primary Email"
          value={contactPage.email}
          onChange={(v) => updateContactPage({ email: v })}
          type="email"
        />
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="GitHub Display"
            value={contactPage.githubDisplay}
            onChange={(v) => updateContactPage({ githubDisplay: v })}
          />
          <FieldText
            label="GitHub URL"
            value={contactPage.githubUrl}
            onChange={(v) => updateContactPage({ githubUrl: v })}
            type="url"
          />
          <FieldText
            label="Discord Display"
            value={contactPage.discordDisplay}
            onChange={(v) => updateContactPage({ discordDisplay: v })}
          />
          <FieldText
            label="Discord URL"
            value={contactPage.discordUrl}
            onChange={(v) => updateContactPage({ discordUrl: v })}
            type="url"
          />
          <FieldText
            label="YouTube Display"
            value={contactPage.youtubeDisplay}
            onChange={(v) => updateContactPage({ youtubeDisplay: v })}
          />
          <FieldText
            label="YouTube URL"
            value={contactPage.youtubeUrl}
            onChange={(v) => updateContactPage({ youtubeUrl: v })}
            type="url"
          />
          <FieldText
            label="Timezone"
            value={contactPage.timezone}
            onChange={(v) => updateContactPage({ timezone: v })}
          />
          <FieldText
            label="Location"
            value={contactPage.location}
            onChange={(v) => updateContactPage({ location: v })}
          />
          <FieldText
            label="Systems Shipped Count"
            value={contactPage.systemsShipped}
            onChange={(v) => updateContactPage({ systemsShipped: v })}
          />
          <FieldText
            label="Verification Status"
            value={contactPage.verificationText}
            onChange={(v) => updateContactPage({ verificationText: v })}
          />
        </div>
      </AdminSectionBox>

      <AdminSectionBox title="Form Labels & Success Feedback">
        <div className="grid grid-cols-2 gap-3">
          <FieldText
            label="Form Eyebrow"
            value={contactPage.formEyebrow}
            onChange={(v) => updateContactPage({ formEyebrow: v })}
          />
          <FieldText
            label="Form Heading"
            value={contactPage.formHeading}
            onChange={(v) => updateContactPage({ formHeading: v })}
          />
        </div>
        <FieldText
          label="Routing Subtext"
          value={contactPage.formRoutingText}
          onChange={(v) => updateContactPage({ formRoutingText: v })}
        />
        <FieldText
          label="Submit Button Label"
          value={contactPage.submitButtonText}
          onChange={(v) => updateContactPage({ submitButtonText: v })}
        />
        <FieldText
          label="Success Title"
          value={contactPage.successTitle}
          onChange={(v) => updateContactPage({ successTitle: v })}
        />
        <FieldTextArea
          label="Success Message"
          value={contactPage.successMessage}
          onChange={(v) => updateContactPage({ successMessage: v })}
          rows={2}
        />
      </AdminSectionBox>
    </div>
  );
};

export const AdminInquiriesAndBackupTab: React.FC<{
  onShowToast?: (msg: string) => void;
  defaultSelectedLeadId?: string | null;
}> = ({ onShowToast, defaultSelectedLeadId = null }) => {
  const {
    inquiries,
    exportJson,
    importJson,
    resetAll,
  } = useSiteContent();

  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDownloadJson = () => {
    const raw = exportJson();
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `site-content-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast?.('Exported site configuration JSON');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson());
      onShowToast?.('Copied full site JSON to clipboard');
    } catch {
      setImportText(exportJson());
    }
  };

  const handleApplyImport = () => {
    const res = importJson(importText);
    if (!res.ok) {
      setImportError(res.error || 'Invalid JSON');
    } else {
      setImportError(null);
      setImportText('');
      onShowToast?.('Imported site configuration successfully');
    }
  };

  return (
    <div className="divide-y divide-white/[0.08]">
      {/* Leads CRM & Email Replies */}
      <AdminSectionBox
        title="Leads Management & Email Replies"
        subtitle={`${inquiries.length} captured leads`}
        defaultOpen
      >
        <AdminLeadsManager
          onShowToast={onShowToast}
          defaultSelectedLeadId={defaultSelectedLeadId}
        />
      </AdminSectionBox>

      {/* JSON Backup / Restore & Factory Reset */}
      <AdminSectionBox title="JSON Export / Import & Factory Reset" defaultOpen>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="py-2 px-3 rounded-lg bg-[#141424] hover:bg-[#1e1e34] border border-white/[0.1] text-[#38bdf8] font-mono text-xs cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[15px]">download</span>
            Download JSON
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="py-2 px-3 rounded-lg bg-[#141424] hover:bg-[#1e1e34] border border-white/[0.1] text-white font-mono text-xs cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[15px]">content_copy</span>
            Copy JSON
          </button>
        </div>

        <FieldTextArea
          label="Import Configuration JSON"
          value={importText}
          onChange={(v) => {
            setImportText(v);
            setImportError(null);
          }}
          rows={4}
          mono
          placeholder="Paste exported SiteContent JSON payload here..."
        />
        {importError && <p className="font-mono text-[11px] text-red-400">{importError}</p>}
        <button
          type="button"
          disabled={!importText.trim()}
          onClick={handleApplyImport}
          className="w-full py-2 rounded-lg bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 disabled:opacity-40 border border-[#38bdf8]/35 text-[#38bdf8] font-mono text-xs cursor-pointer"
        >
          Apply Imported JSON
        </button>

        <div className="pt-3 border-t border-white/[0.08]">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 font-mono text-xs cursor-pointer"
            >
              Factory Reset All Site Content
            </button>
          ) : (
            <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/40 space-y-2">
              <div className="font-mono text-[11px] text-red-200">
                Restore every page and item back to defaults?
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAll();
                    setConfirmReset(false);
                    onShowToast?.('Restored all site content to defaults');
                  }}
                  className="flex-1 py-1.5 rounded bg-red-500 hover:bg-red-400 text-white font-mono text-xs cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-1.5 rounded bg-[#181826] hover:bg-white/[0.1] text-white font-mono text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </AdminSectionBox>
    </div>
  );
};
