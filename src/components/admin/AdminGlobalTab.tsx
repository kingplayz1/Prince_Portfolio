import React from 'react';
import { useSiteContent } from '../../context/SiteContentContext';
import { AdminSectionBox, FieldColor, FieldText, FieldTextArea } from './AdminSharedControls';

export const AdminGlobalTab: React.FC = () => {
  const { content, updateGlobal, resetSection } = useSiteContent();
  const { global } = content;
  const { nav, footer } = global;

  const updateNav = (patch: Partial<typeof nav>) => {
    updateGlobal({ nav: { ...nav, ...patch } });
  };

  const updateFooter = (patch: Partial<typeof footer>) => {
    updateGlobal({ footer: { ...footer, ...patch } });
  };

  return (
    <div className="divide-y divide-white/[0.08]">
      <div className="px-4 py-2.5 bg-[#0e0e16] flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#cbd5e1]">
          Brand, Top Navbar, Theme Colors &amp; Footer
        </span>
        <button
          type="button"
          onClick={() => resetSection('global')}
          className="px-2.5 py-1 rounded bg-[#181826] hover:bg-white/[0.1] text-[#cbd5e1] font-mono text-[10px] border border-white/[0.08] cursor-pointer"
        >
          Reset Global
        </button>
      </div>

      <AdminSectionBox title="Brand Identity & Accent Colors" defaultOpen>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldText
            label="Brand Wordmark"
            value={global.brandName}
            onChange={(v) => updateGlobal({ brandName: v })}
          />
          <FieldText
            label="Brand Subtitle"
            value={global.brandSubtitle}
            onChange={(v) => updateGlobal({ brandSubtitle: v })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FieldColor
            label="Primary Accent"
            value={global.accentPrimary}
            onChange={(v) => updateGlobal({ accentPrimary: v })}
          />
          <FieldColor
            label="Secondary Accent"
            value={global.accentSecondary}
            onChange={(v) => updateGlobal({ accentSecondary: v })}
          />
          <FieldColor
            label="Success Accent"
            value={global.accentSuccess}
            onChange={(v) => updateGlobal({ accentSuccess: v })}
          />
        </div>
      </AdminSectionBox>

      <AdminSectionBox title="Navbar Labels & Buttons">
        <div className="grid grid-cols-2 gap-3">
          <FieldText label="Home Link" value={nav.home} onChange={(v) => updateNav({ home: v })} />
          <FieldText label="Work Link" value={nav.work} onChange={(v) => updateNav({ work: v })} />
          <FieldText
            label="Creative Link"
            value={nav.creative}
            onChange={(v) => updateNav({ creative: v })}
          />
          <FieldText
            label="About Link"
            value={nav.about}
            onChange={(v) => updateNav({ about: v })}
          />
          <FieldText
            label="Speed Test Link"
            value={nav.speedtest}
            onChange={(v) => updateNav({ speedtest: v })}
          />
          <FieldText
            label="Swarm Button"
            value={nav.swarmLabel}
            onChange={(v) => updateNav({ swarmLabel: v })}
          />
          <FieldText
            label="Primary CTA (Let's Talk)"
            value={nav.ctaLabel}
            onChange={(v) => updateNav({ ctaLabel: v })}
          />
        </div>
      </AdminSectionBox>

      <AdminSectionBox title="Footer Main Content & Bottom Strip">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldText
            label="Watermark Text"
            value={footer.watermarkText}
            onChange={(v) => updateFooter({ watermarkText: v })}
          />
          <FieldText
            label="Node Title"
            value={footer.nodeTitle}
            onChange={(v) => updateFooter({ nodeTitle: v })}
          />
        </div>
        <FieldTextArea
          label="Node Description"
          value={footer.nodeDescription}
          onChange={(v) => updateFooter({ nodeDescription: v })}
          rows={2}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldText
            label="Node Status Text"
            value={footer.nodeStatus}
            onChange={(v) => updateFooter({ nodeStatus: v })}
          />
          <FieldText
            label="Security Badge"
            value={footer.securityBadgeText}
            onChange={(v) => updateFooter({ securityBadgeText: v })}
          />
          <FieldText
            label="Bottom Identity"
            value={footer.bottomIdentity}
            onChange={(v) => updateFooter({ bottomIdentity: v })}
          />
          <FieldText
            label="Bottom Handle Tag"
            value={footer.bottomTag}
            onChange={(v) => updateFooter({ bottomTag: v })}
          />
        </div>
        <FieldText
          label="Bottom Role Line"
          value={footer.bottomRole}
          onChange={(v) => updateFooter({ bottomRole: v })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FieldText
            label="Edition Label"
            value={footer.editionText}
            onChange={(v) => updateFooter({ editionText: v })}
          />
          <FieldText
            label="Copyright Text"
            value={footer.copyrightText}
            onChange={(v) => updateFooter({ copyrightText: v })}
          />
        </div>
      </AdminSectionBox>

      <AdminSectionBox title="Footer Repository Links" subtitle={`${footer.repoLinks.length} links`}>
        <div className="space-y-3">
          {footer.repoLinks.map((item, idx) => (
            <div key={item.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#38bdf8]">Repo Link #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateFooter({ repoLinks: footer.repoLinks.filter((_, i) => i !== idx) })
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <FieldText
                label="Label"
                value={item.label}
                onChange={(v) => {
                  const next = [...footer.repoLinks];
                  next[idx] = { ...item, label: v };
                  updateFooter({ repoLinks: next });
                }}
              />
              <FieldText
                label="URL"
                value={item.url}
                onChange={(v) => {
                  const next = [...footer.repoLinks];
                  next[idx] = { ...item, url: v };
                  updateFooter({ repoLinks: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateFooter({
                repoLinks: [
                  ...footer.repoLinks,
                  { id: `repo-${Date.now()}`, label: 'New Repository', url: 'https://github.com/kingplayz1' },
                ],
              })
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#38bdf8] font-mono text-xs cursor-pointer"
          >
            + Add Repository Link
          </button>
        </div>
      </AdminSectionBox>

      <AdminSectionBox
        title="Footer Deployment & Social Links"
        subtitle={`${footer.deploymentLinks.length} deployments`}
      >
        <div className="space-y-3">
          {footer.deploymentLinks.map((item, idx) => (
            <div key={item.id} className="p-3 rounded-lg bg-[#101019] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#818cf8]">Deployment #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateFooter({
                      deploymentLinks: footer.deploymentLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-400 hover:text-red-300 font-mono text-[10px] cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <FieldText
                label="Label"
                value={item.label}
                onChange={(v) => {
                  const next = [...footer.deploymentLinks];
                  next[idx] = { ...item, label: v };
                  updateFooter({ deploymentLinks: next });
                }}
              />
              <FieldText
                label="URL"
                value={item.url}
                onChange={(v) => {
                  const next = [...footer.deploymentLinks];
                  next[idx] = { ...item, url: v };
                  updateFooter({ deploymentLinks: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateFooter({
                deploymentLinks: [
                  ...footer.deploymentLinks,
                  { id: `dep-${Date.now()}`, label: 'New Live Site', url: 'https://vercel.com' },
                ],
              })
            }
            className="w-full py-2 rounded-lg bg-[#141422] hover:bg-[#1c1c30] border border-white/[0.08] text-[#818cf8] font-mono text-xs cursor-pointer"
          >
            + Add Deployment Link
          </button>

          <div className="pt-2 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FieldText
              label="GitHub Handle"
              value={footer.githubHandle}
              onChange={(v) => updateFooter({ githubHandle: v })}
            />
            <FieldText
              label="GitHub URL"
              value={footer.githubUrl}
              onChange={(v) => updateFooter({ githubUrl: v })}
            />
            <FieldText
              label="YouTube Handle"
              value={footer.youtubeHandle}
              onChange={(v) => updateFooter({ youtubeHandle: v })}
            />
            <FieldText
              label="YouTube URL"
              value={footer.youtubeUrl}
              onChange={(v) => updateFooter({ youtubeUrl: v })}
            />
            <FieldText
              label="Discord Handle"
              value={footer.discordHandle}
              onChange={(v) => updateFooter({ discordHandle: v })}
            />
            <FieldText
              label="Discord URL"
              value={footer.discordUrl}
              onChange={(v) => updateFooter({ discordUrl: v })}
            />
          </div>
        </div>
      </AdminSectionBox>
    </div>
  );
};
