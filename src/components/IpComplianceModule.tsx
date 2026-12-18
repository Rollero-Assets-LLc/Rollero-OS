import { ExternalLink, FileText, Globe } from 'lucide-react';
import { useState } from 'react';
import { PortfolioEntity } from '../types/governance';
import {
  DOMAIN_REGISTRY_LIST,
  FIREBASE_HOSTING_SITES,
  FIREBASE_PROJECT_ID,
  MarketingPageId,
} from '../utils/domainRouting';
import { StandingIndicator } from './StatusText';

interface IpComplianceModuleProps {
  entities: PortfolioEntity[];
  onToggleComplianceField: (
    entity: PortfolioEntity,
    field: 'ipAssigned' | 'domainCustodyVerified' | 'ossLicenseAudited'
  ) => Promise<void>;
  onOpenCharterModal: () => void;
  onInspectEntity: (entityId: string) => void;
  onPreviewSubdomain?: (page: MarketingPageId) => void;
}

export function IpComplianceModule({
  entities,
  onToggleComplianceField,
  onOpenCharterModal,
  onInspectEntity,
  onPreviewSubdomain,
}: IpComplianceModuleProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const ipCount = entities.filter((e) => e.ipAssigned).length;
  const domainCount = entities.filter((e) => e.domainCustodyVerified).length;
  const ossCount = entities.filter((e) => e.ossLicenseAudited).length;

  return (
    <div className="space-y-6">
      {/* Legal Mandate Header */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <div className="text-xs font-medium text-slate-500">
            Part I Section 1.2 & Part II Section 3.1 · Intellectual Property Assignment
          </div>
          <h2 className="font-display text-base font-semibold text-slate-900 mt-1">
            Parent Entity IP Custody & Compliance Register
          </h2>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            All proprietary codebases, algorithms, designs, patents, trademarks, domains, and
            documentation developed across ENT-001 through ENT-004 vest exclusively under ROLLERO
            Assets LLC control.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            IP: {ipCount}/{entities.length} · Domains: {domainCount}/{entities.length} · OSS:{' '}
            {ossCount}/{entities.length}
          </div>
          <button
            type="button"
            onClick={onOpenCharterModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Open Signed Charter PDF</span>
          </button>
        </div>
      </section>

      {/* Compliance Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Entity</th>
                <th className="py-3 px-4 whitespace-nowrap">Standing</th>
                <th className="py-3 px-4 whitespace-nowrap">Sec 3.1 IP Assignment</th>
                <th className="py-3 px-4 whitespace-nowrap">Domain & Brand Custody</th>
                <th className="py-3 px-4 whitespace-nowrap">OSS License Audit</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Last Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {entities.map((entity) => (
                <tr key={entity.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onInspectEntity(entity.id)}
                      className="text-left hover:text-blue-700"
                    >
                      <span className="font-mono font-semibold text-slate-500 mr-2">
                        {entity.id}
                      </span>
                      <span className="font-medium text-slate-900">{entity.name}</span>
                    </button>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StandingIndicator standing={entity.standing} />
                  </td>
                  {(
                    [
                      ['ipAssigned', 'Executed', 'Missing IP'],
                      ['domainCustodyVerified', 'Parent Custody', 'Transfer Pending'],
                      ['ossLicenseAudited', 'Audited', 'Audit Due'],
                    ] as const
                  ).map(([field, trueLabel, falseLabel]) => {
                    const active = entity[field];
                    const key = `${entity.id}-${field}`;
                    return (
                      <td key={field} className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          disabled={busyKey === key}
                          onClick={async () => {
                            setBusyKey(key);
                            try {
                              await onToggleComplianceField(entity, field);
                            } finally {
                              setBusyKey(null);
                            }
                          }}
                          className={`px-2.5 py-1 rounded border text-xs font-medium transition-colors ${
                            active
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
                          }`}
                        >
                          {active ? trueLabel : falseLabel}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 text-right font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {entity.lastReviewed}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Firebase Hosting & Subdomain Architecture Register */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-blue-700">
              <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Firebase Hosting Custom Domains · Project {FIREBASE_PROJECT_ID}</span>
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
              www.rolleroassets.com &amp; Project Subdomain Routing
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Connect each subdomain in Firebase Hosting Console and DNS registrar; Portal Sign In
              on every project opens that project&apos;s software login directly.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Host / Subdomain</th>
                <th className="py-3 px-4 whitespace-nowrap">Project Experience</th>
                <th className="py-3 px-4 whitespace-nowrap">Portal Sign In Destination</th>
                <th className="py-3 px-4 whitespace-nowrap">DNS &amp; Auth Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {DOMAIN_REGISTRY_LIST.map((route) => (
                <tr key={route.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                    {route.hostname}
                  </td>
                  <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{route.label}</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {route.softwareTitle}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    App Route Active · Add CNAME/A in Firebase
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {onPreviewSubdomain && (
                      <button
                        type="button"
                        onClick={() => onPreviewSubdomain(route.marketingPage)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <span>Open View</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5-Site Multi-Hosting Target Register for Local Folders */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <div className="text-xs font-medium text-blue-700">
            5 Firebase Hosting Sites · Project {FIREBASE_PROJECT_ID}
          </div>
          <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
            Hosting Targets &amp; Local Folder Deploy Links
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Each local project folder deploys into its dedicated site under{' '}
            <span className="font-mono">{FIREBASE_PROJECT_ID}</span> using{' '}
            <span className="font-mono">firebase deploy --only hosting:&lt;site-id&gt;</span>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Firebase Site ID</th>
                <th className="py-3 px-4 whitespace-nowrap">Default URL</th>
                <th className="py-3 px-4 whitespace-nowrap">Mapped Subdomain</th>
                <th className="py-3 px-4 whitespace-nowrap">Local Folder Link Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {FIREBASE_HOSTING_SITES.map((site) => (
                <tr key={site.siteId} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                    {site.siteId}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                    {site.defaultDomain}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                    {site.customDomain}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    firebase target:apply hosting {site.deployTarget} {site.siteId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
