import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import {
  AdminMailStatusResponse,
  fetchAdminMailStatus,
  sendLeadEmailReply,
} from '../../services/discordAuthService';
import { InquiryRecord } from '../../types/siteContent';

interface AdminLeadsManagerProps {
  onShowToast?: (msg: string) => void;
  defaultSelectedLeadId?: string | null;
}

const REPLY_TEMPLATES = [
  {
    id: 'scoping',
    label: 'Discovery & Architecture Call',
    buildSubject: (inq: InquiryRecord, brand: string) =>
      `Re: ${inq.scope.toUpperCase()} Project Inquiry — ${brand}`,
    buildBody: (inq: InquiryRecord, brand: string) =>
      `Hi ${inq.name},\n\nThanks for reaching out about your ${inq.scope} project (${inq.timeline} timeline). I have reviewed your brief and would love to walk through architecture, deliverables, and exact sprint availability.\n\nLet me know a couple of time slots that work well for you this week.\n\nBest regards,\n${brand}`,
  },
  {
    id: 'estimate',
    label: 'Next Steps & Estimate',
    buildSubject: (inq: InquiryRecord, brand: string) =>
      `Next Steps on Your ${inq.scope.toUpperCase()} Brief — ${brand}`,
    buildBody: (inq: InquiryRecord, brand: string) =>
      `Hi ${inq.name},\n\nThank you for sending your specifications. Based on your ${inq.timeline} target, we can structure this into clear engineering milestones with source handoff and telemetry verification.\n\nCould you confirm any priority deadlines or repository access details so I can prepare an itemized estimate?\n\nBest regards,\n${brand}`,
  },
];

export const AdminLeadsManager: React.FC<AdminLeadsManagerProps> = ({
  onShowToast,
  defaultSelectedLeadId = null,
}) => {
  const {
    content,
    inquiries,
    adminToken,
    updateInquiryStatus,
    updateInquiryNotes,
    addInquiryReply,
    deleteInquiry,
    clearInquiries,
    refreshLeads,
  } = useSiteContent();

  const [filterStatus, setFilterStatus] = useState<'all' | InquiryRecord['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReplyLeadId, setActiveReplyLeadId] = useState<string | null>(defaultSelectedLeadId);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replySending, setReplySending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replyNotice, setReplyNotice] = useState<{
    message: string;
    mailtoUrl?: string;
  } | null>(null);
  const [mailStatus, setMailStatus] = useState<AdminMailStatusResponse | null>(null);

  const loadMailStatus = useCallback(async () => {
    if (!adminToken) return;
    try {
      const status = await fetchAdminMailStatus(adminToken);
      setMailStatus(status);
    } catch {
      setMailStatus(null);
    }
  }, [adminToken]);

  useEffect(() => {
    void loadMailStatus();
  }, [loadMailStatus]);

  useEffect(() => {
    if (defaultSelectedLeadId) {
      const match = inquiries.find((item) => item.id === defaultSelectedLeadId);
      if (match) {
        setActiveReplyLeadId(match.id);
        setReplySubject(`Re: ${match.scope.toUpperCase()} Inquiry — ${content.global.brandName}`);
        setReplyBody(
          `Hi ${match.name},\n\nThanks for reaching out regarding your ${match.scope} project.\n\nBest regards,\n${content.global.brandName}`
        );
        setReplyError(null);
        setReplyNotice(null);
      }
    }
  }, [defaultSelectedLeadId, inquiries, content.global.brandName]);

  const visibleInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const statusOk = filterStatus === 'all' || inq.status === filterStatus;
      const queryOk =
        !q ||
        inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.scope.toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [inquiries, filterStatus, searchQuery]);

  const openReplyComposer = (inq: InquiryRecord) => {
    if (activeReplyLeadId === inq.id) {
      setActiveReplyLeadId(null);
      return;
    }
    setActiveReplyLeadId(inq.id);
    setReplySubject(`Re: ${inq.scope.toUpperCase()} Inquiry — ${content.global.brandName}`);
    setReplyBody(
      `Hi ${inq.name},\n\nThank you for sending your project brief. I reviewed your requirements for ${inq.scope} (${inq.timeline} timeline) and would be glad to discuss the implementation plan.\n\nBest regards,\n${content.global.brandName}`
    );
    setReplyError(null);
    setReplyNotice(null);
  };

  const applyTemplate = (inq: InquiryRecord, templateId: string) => {
    const tpl = REPLY_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setReplySubject(tpl.buildSubject(inq, content.global.brandName));
    setReplyBody(tpl.buildBody(inq, content.global.brandName));
  };

  const handleSendReply = async (inq: InquiryRecord) => {
    if (!adminToken) {
      setReplyError('Authenticate Admin session with Discord before sending replies.');
      return;
    }
    if (replySubject.trim().length < 2) {
      setReplyError('Please enter an email subject line.');
      return;
    }
    if (replyBody.trim().length < 2) {
      setReplyError('Please write a reply message before sending.');
      return;
    }

    setReplySending(true);
    setReplyError(null);
    setReplyNotice(null);

    try {
      const result = await sendLeadEmailReply(adminToken, {
        leadId: inq.id,
        toEmail: inq.email,
        recipientName: inq.name,
        subject: replySubject.trim(),
        replyBody: replyBody.trim(),
      });

      addInquiryReply(inq.id, result.replyRecord);

      if (result.delivered) {
        onShowToast?.(`Reply email sent to ${inq.email} (${result.deliveryMode.toUpperCase()})`);
        setReplyNotice({
          message: `Email delivered to ${inq.email} via ${result.deliveryMode.toUpperCase()}.`,
        });
      } else {
        onShowToast?.(`Reply saved to lead timeline (${inq.email})`);
        setReplyNotice({
          message:
            result.setupHint ||
            'Reply logged to lead thread. Configure SMTP/Resend secrets for automated server dispatch or open your mail client below.',
          mailtoUrl: result.mailtoUrl,
        });
      }
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to send reply email.');
    } finally {
      setReplySending(false);
    }
  };

  return (
    <div id="admin-leads-manager" className="space-y-4">
      {/* Controls Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 flex-wrap">
            {(['all', 'new', 'reviewed', 'replied'] as const).map((status) => (
              <button
                key={status}
                id={`leads-filter-${status}`}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-2.5 py-1 rounded font-mono text-[10px] uppercase cursor-pointer border transition-colors ${
                  filterStatus === status
                    ? 'bg-[#38bdf8]/20 text-[#38bdf8] border-[#38bdf8]/40 font-semibold'
                    : 'bg-[#12121c] text-[#94a3b8] border-white/[0.08] hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              id="leads-refresh-btn"
              type="button"
              onClick={() => {
                void refreshLeads();
                void loadMailStatus();
                onShowToast?.('Synced leads with server');
              }}
              className="px-2 py-1 rounded bg-[#141422] hover:bg-[#1e1e30] border border-white/[0.08] text-[#cbd5e1] hover:text-white font-mono text-[10px] cursor-pointer whitespace-nowrap"
            >
              Sync Leads
            </button>
            {inquiries.length > 0 && (
              <button
                type="button"
                onClick={clearInquiries}
                className="px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-300 font-mono text-[10px] border border-red-500/25 cursor-pointer whitespace-nowrap"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        <input
          id="leads-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search lead name, email, scope, or brief..."
          className="w-full px-3 py-2 rounded-lg bg-[#0b0b12] border border-white/[0.08] focus:border-[#38bdf8] focus:outline-none text-xs text-white placeholder:text-neutral-600"
        />

        {/* Server Mail Transport Status Line */}
        <div className="px-3 py-2 rounded-lg bg-[#0c0c14] border border-white/[0.06] flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
          <span className="text-[#94a3b8]">Outbound Mail Transport</span>
          {mailStatus?.configured ? (
            <span className="text-[#10b981] font-semibold">
              Active ({mailStatus.provider.toUpperCase()}
              {mailStatus.senderAddress ? ` · ${mailStatus.senderAddress}` : ''})
            </span>
          ) : (
            <span className="text-amber-300">
              SMTP / Resend optional · Replies log &amp; launch mail client
            </span>
          )}
        </div>
      </div>

      {/* Lead List */}
      {visibleInquiries.length === 0 ? (
        <div className="p-5 rounded-xl bg-[#101019] border border-white/[0.06] text-center space-y-1.5">
          <div className="font-mono text-xs text-white">No leads matching current filter</div>
          <div className="text-[11px] text-[#94a3b8]">
            Client inquiries submitted via the Contact page or Get In Touch modal appear here ready for status tracking and email replies.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleInquiries.map((inq) => {
            const isReplying = activeReplyLeadId === inq.id;
            const replies = inq.replies || [];

            return (
              <article
                key={inq.id}
                data-lead-id={inq.id}
                className="p-4 rounded-xl bg-[#0e0e16] border border-white/[0.09] space-y-3"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{inq.name}</div>
                    <a
                      href={`mailto:${inq.email}`}
                      className="font-mono text-[11px] text-[#38bdf8] hover:underline truncate block"
                    >
                      {inq.email}
                    </a>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${inq.name}`}
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiryStatus(inq.id, e.target.value as InquiryRecord['status'])
                      }
                      className="px-2 py-1 rounded bg-[#161624] border border-white/[0.1] font-mono text-[10px] text-white cursor-pointer focus:outline-none focus:border-[#38bdf8]"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="replied">Replied</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => openReplyComposer(inq)}
                      className={`px-2.5 py-1 rounded font-mono text-[10px] font-semibold uppercase tracking-wider cursor-pointer border transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
                        isReplying
                          ? 'bg-[#38bdf8] text-black border-[#38bdf8]'
                          : 'bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 text-[#38bdf8] border-[#38bdf8]/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[13px]">reply</span>
                      <span>{isReplying ? 'Close Reply' : 'Reply Email'}</span>
                    </button>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] text-[#94a3b8] tabular-nums">
                  <span>Scope: {inq.scope}</span>
                  <span aria-hidden="true">·</span>
                  <span>Timeline: {inq.timeline}</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(inq.createdAt).toLocaleString()}</span>
                  <span aria-hidden="true">·</span>
                  <span>{inq.source}</span>
                </div>

                {/* Client Message */}
                <div className="p-3 rounded-lg bg-[#08080e] border border-white/[0.06] text-xs text-[#e2e8f0] leading-relaxed whitespace-pre-wrap">
                  {inq.message}
                </div>

                {/* Internal CRM Notes */}
                <div className="space-y-1">
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                    Internal Lead Notes
                  </label>
                  <input
                    type="text"
                    value={inq.notes || ''}
                    onChange={(e) => updateInquiryNotes(inq.id, e.target.value)}
                    placeholder="Add follow-up status, quote estimate, or Discord handle notes..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#08080e] border border-white/[0.07] focus:border-[#38bdf8] focus:outline-none text-xs text-[#cbd5e1] placeholder:text-neutral-600"
                  />
                </div>

                {/* Reply Thread */}
                {replies.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#10b981]">
                      Sent Replies ({replies.length})
                    </div>
                    <div className="space-y-1.5">
                      {replies.map((rep) => (
                        <div
                          key={rep.id}
                          className="p-2.5 rounded-lg bg-[#0a1216] border border-[#10b981]/25 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#94a3b8]">
                            <span className="text-white font-semibold truncate">
                              {rep.subject}
                            </span>
                            <span className="shrink-0 tabular-nums">
                              {rep.deliveryMode.toUpperCase()} ·{' '}
                              {new Date(rep.sentAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#cbd5e1] whitespace-pre-wrap leading-relaxed">
                            {rep.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Email Reply Composer */}
                {isReplying && (
                  <div
                    id={`lead-reply-composer-${inq.id}`}
                    className="p-3.5 rounded-xl bg-[#08080e] border border-[#38bdf8]/40 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#38bdf8] font-semibold">
                        Compose Email Reply → {inq.email}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {REPLY_TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => applyTemplate(inq, tpl.id)}
                            className="px-2 py-0.5 rounded bg-[#141422] hover:bg-[#1d1d30] border border-white/[0.08] font-mono text-[9px] text-[#cbd5e1] cursor-pointer"
                          >
                            {tpl.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <input
                        id="lead-reply-subject"
                        type="text"
                        value={replySubject}
                        onChange={(e) => setReplySubject(e.target.value)}
                        placeholder="Email subject..."
                        className="w-full px-3 py-2 rounded-lg bg-[#101019] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white"
                      />
                      <textarea
                        id="lead-reply-body"
                        rows={5}
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder="Write your reply message to the lead..."
                        className="w-full px-3 py-2 rounded-lg bg-[#101019] border border-white/[0.1] focus:border-[#38bdf8] focus:outline-none text-xs text-white leading-relaxed"
                      />
                    </div>

                    {replyError && (
                      <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 font-mono text-[11px] text-red-300">
                        {replyError}
                      </div>
                    )}

                    {replyNotice && (
                      <div className="p-2.5 rounded-lg bg-[#10b981]/10 border border-[#10b981]/30 space-y-1.5">
                        <p className="font-mono text-[11px] text-[#10b981]">{replyNotice.message}</p>
                        {replyNotice.mailtoUrl && (
                          <a
                            href={replyNotice.mailtoUrl}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#38bdf8] hover:underline"
                          >
                            <span>Open Draft in Mail Client</span>
                            <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                          </a>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <a
                        href={`mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent(
                          replySubject
                        )}&body=${encodeURIComponent(replyBody)}`}
                        className="font-mono text-[10px] text-[#94a3b8] hover:text-[#38bdf8] inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[13px]">mail</span>
                        <span>Open in Mail App</span>
                      </a>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveReplyLeadId(null)}
                          className="px-3 py-1.5 rounded-lg bg-[#141422] hover:bg-[#1e1e30] text-[#cbd5e1] font-mono text-[10px] uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          id="lead-send-reply-btn"
                          type="button"
                          disabled={replySending}
                          onClick={() => void handleSendReply(inq)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#38bdf8] hover:bg-[#7dd3fc] text-black font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-[14px]">send</span>
                          <span>{replySending ? 'Sending...' : 'Send Reply Email'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Row */}
                <div className="flex items-center justify-between pt-1 border-t border-white/[0.06]">
                  <span className="font-mono text-[10px] text-[#64748b] tabular-nums">
                    Lead ID {inq.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteInquiry(inq.id)}
                    className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                  >
                    Delete Lead
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
