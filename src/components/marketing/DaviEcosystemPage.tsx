import { ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { MarketingPageId } from './LandingHeader';
import { MarketingImage } from './MarketingImage';

interface DaviEcosystemPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
}

interface DaviModulePromo {
  id: string;
  number: string;
  name: string;
  tier: 'Core Platform' | 'Add-On Module';
  headline: string;
  summary: string;
  capabilities: string[];
  outcomeMetric: string;
}

const DAVI_MODULES_PROMO: DaviModulePromo[] = [
  {
    id: 'DAVI-01',
    number: '01.',
    name: 'Davi AI Portfolio Manager',
    tier: 'Core Platform',
    headline: 'Autonomous portfolio performance monitoring & predictive yield modeling',
    summary:
      'Serves as the central intelligence engine for Davidson AI LLC—continuously evaluating asset occupancy, NOI trajectories, and capital allocation opportunities across multi-property portfolios.',
    capabilities: [
      'Real-time asset yield and cap-rate sensitivity modeling',
      'Automated anomaly detection across revenue and expense lines',
      'Cross-property portfolio optimization benchmarks',
    ],
    outcomeMetric: 'Unified executive visibility across entire property holdings',
  },
  {
    id: 'DAVI-02',
    number: '02.',
    name: 'Davi Compliance',
    tier: 'Add-On Module',
    headline: 'Automated regulatory verification & municipal ordinance mapping',
    summary:
      'Tracks shifting city, county, and state housing statutes in real time, generating verifiable audit trails before notices, renewals, or filings leave your organization.',
    capabilities: [
      'Multi-state municipal ordinance and rent-control rule mapping',
      'Pre-execution compliance checks on tenant notices and renewals',
      'Immutable regulatory audit logs ready for legal review',
    ],
    outcomeMetric: 'Zero missed municipal statutory deadlines across jurisdictions',
  },
  {
    id: 'DAVI-03',
    number: '03.',
    name: 'Davi Financials & Accounting',
    tier: 'Add-On Module',
    headline: 'Real-time ledger maintenance, rent roll reconciliation & fiscal forecasting',
    summary:
      'Eliminates manual month-end close bottlenecks by automating rent-roll matching, operating expense categorization, and investor-ready P&L and cash flow reporting.',
    capabilities: [
      'Automated bank feed and rent-roll ledger reconciliation',
      'Property-level GAAP P&L statements and variance tracking',
      'Rolling 12-month cash flow and reserve forecasting',
    ],
    outcomeMetric: 'Continuous real-time financial close and ledger accuracy',
  },
  {
    id: 'DAVI-04',
    number: '04.',
    name: 'Davi Leasing & Screening',
    tier: 'Add-On Module',
    headline: 'AI-driven tenant screening, automated lease drafting & vacancy syndication',
    summary:
      'Accelerates unit turn velocity by automating multi-channel listing syndication, standardized applicant verification, and compliant lease packet generation.',
    capabilities: [
      'Automated vacancy syndication and prospect tour scheduling',
      'Fair-housing-aligned applicant income and identity screening',
      'Jurisdiction-matched lease agreement drafting and execution',
    ],
    outcomeMetric: 'Faster lease conversion with standardized underwriting criteria',
  },
  {
    id: 'DAVI-05',
    number: '05.',
    name: 'Davi Maintenance & Asset Operations',
    tier: 'Add-On Module',
    headline: 'Predictive maintenance scheduling, vendor dispatching & work order control',
    summary:
      'Routes resident service requests directly to vetted vendors based on urgency, warranty status, and asset history—reducing unplanned capital repairs.',
    capabilities: [
      'Automated triage and priority routing of resident work orders',
      'Vendor dispatch, SLA tracking, and invoice matching',
      'Preventive HVAC, plumbing, and structural asset schedules',
    ],
    outcomeMetric: 'Lower reactive repair spend through preventive asset telemetry',
  },
  {
    id: 'DAVI-06',
    number: '06.',
    name: 'Davi Resident & Owner Experience',
    tier: 'Add-On Module',
    headline: 'Integrated portal engines for tenant communication & owner reporting',
    summary:
      'Delivers a cohesive digital front door where residents manage payments and requests while property owners inspect live statements, occupancy, and asset updates.',
    capabilities: [
      'Self-service resident communication, payments, and notices',
      'Transparent owner dashboards with live asset & financial summaries',
      'Shared messaging timeline synced with OmniFlow AI workflows',
    ],
    outcomeMetric: 'Single source of communication for operators, owners, and residents',
  },
];

export function DaviEcosystemPage({ onNavigatePage }: DaviEcosystemPageProps) {
  const [selectedId, setSelectedId] = useState<string>('DAVI-01');
  const [bundledAddOns, setBundledAddOns] = useState<string[]>([
    'DAVI-02',
    'DAVI-03',
    'DAVI-04',
    'DAVI-05',
    'DAVI-06',
  ]);
  const [contactEmail, setContactEmail] = useState('');
  const [unitCount, setUnitCount] = useState('250 - 1,000 Units');
  const [submitted, setSubmitted] = useState(false);

  const activeModule =
    DAVI_MODULES_PROMO.find((m) => m.id === selectedId) ?? DAVI_MODULES_PROMO[0];

  function toggleAddOn(id: string) {
    if (id === 'DAVI-01') return; // Core platform always included
    setBundledAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700">
                Davidson AI LLC · Flagship Property Lifecycle Suite
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', lineHeight: 1.08 }}
              >
                Davi AI Portfolio Ecosystem
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                An autonomous artificial intelligence and property operations platform built under
                ROLLERO Assets LLC. Start with Davi AI Portfolio Manager and activate five
                specialized add-on modules covering compliance, accounting, leasing, maintenance, and
                resident experience.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#davi-bundle-configurator"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>Configure Add-On Modules</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onNavigatePage('rollero-os')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-800 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                <span>Powered by Rollero OS</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[400px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/davi_ecosystem_showcase_1796156559158.jpg"
                alt="Contemporary multi-family property managed by the Davi AI Portfolio Ecosystem"
                fallbackTitle="Davi AI Portfolio Ecosystem"
                fallbackSubtitle="Autonomous Property Management & Regulatory Compliance"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-column summary strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">6</div>
            <div className="text-xs font-medium text-slate-900 mt-1">Integrated Modules</div>
            <div className="text-xs text-slate-500 mt-0.5">1 core engine + 5 modular add-ons</div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">24/7</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Ordinance & Ledger Monitoring
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Continuous compliance and rent-roll checks
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              OmniFlow
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">Multi-Agent Backbone</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Autonomous task routing across workflows
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              Web + Portal
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Operator, Owner & Resident UI
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Built on Rollero OS & ZephyrShield security
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Module Spotlight + Full 6-Module Architecture */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-5 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">Complete Suite Breakdown</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
            Six core and add-on modules built for the full property lifecycle
          </h2>
        </div>

        {/* Interactive Inspector */}
        <div className="mt-8 bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 divide-y divide-slate-200">
            {DAVI_MODULES_PROMO.map((mod) => {
              const isSelected = mod.id === activeModule.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedId(mod.id)}
                  className={`w-full text-left px-6 py-4 transition-colors duration-150 ${
                    isSelected ? 'bg-slate-900 text-white' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {mod.number} {mod.tier}
                  </div>
                  <div
                    className={`font-display text-sm font-semibold mt-0.5 ${
                      isSelected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {mod.name}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                {activeModule.number} {activeModule.tier} · {activeModule.id}
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900 mt-2 text-balance">
                {activeModule.name}
              </h3>
              <p className="text-sm font-medium text-slate-800 mt-2">{activeModule.headline}</p>
              <p className="text-sm text-slate-600 leading-relaxed mt-4">
                {activeModule.summary}
              </p>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-900 mb-3">
                  Included Capabilities
                </div>
                <ul className="space-y-2.5">
                  {activeModule.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check
                        className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Operational Outcome: </span>
              {activeModule.outcomeMetric}
            </div>
          </div>
        </div>

        {/* All 6 Modules Editorial Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DAVI_MODULES_PROMO.map((mod) => (
            <div
              key={mod.id}
              className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {mod.number} {mod.tier}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 mt-1.5">
                  {mod.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">{mod.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(mod.id)}
                className="mt-4 text-xs font-semibold text-blue-700 hover:text-blue-800 self-start"
              >
                Inspect Module Spec
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Add-On Configurator & Deployment Request */}
      <section
        id="davi-bundle-configurator"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <div className="text-xs font-medium text-blue-700">Modular Activation</div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1.5">
              Select your Davi Ecosystem add-on modules
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Every deployment begins with Davi AI Portfolio Manager. Toggle the operational add-ons
              required for your real estate portfolio.
            </p>

            <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
              {DAVI_MODULES_PROMO.map((mod) => {
                const isCore = mod.id === 'DAVI-01';
                const checked = isCore || bundledAddOns.includes(mod.id);
                return (
                  <label
                    key={mod.id}
                    className={`py-3.5 flex items-center justify-between gap-4 ${
                      isCore ? 'cursor-default' : 'cursor-pointer hover:bg-slate-50 px-2 -mx-2 rounded'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">{mod.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{mod.headline}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-500">
                        {isCore ? 'Core Required' : 'Add-On'}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isCore}
                        onChange={() => toggleAddOn(mod.id)}
                        className="w-4 h-4 accent-blue-700 rounded border-slate-300"
                      />
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-md p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Selected Configuration</div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {1 + bundledAddOns.length} of 6 Modules
              </div>
              <div className="text-xs text-slate-600 mt-2">
                Core Manager + {bundledAddOns.length} active add-on modules selected
              </div>

              {submitted ? (
                <div className="mt-6 p-4 bg-white border border-slate-200 rounded-md">
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Ecosystem Deployment Brief Prepared</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Your configuration ({1 + bundledAddOns.length} modules for {unitCount}) has been
                    logged for Davidson AI LLC onboarding at {contactEmail}.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!contactEmail.includes('@')) return;
                    setSubmitted(true);
                  }}
                  className="mt-6 space-y-3"
                >
                  <div>
                    <label
                      htmlFor="davi-units"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Portfolio Scale
                    </label>
                    <select
                      id="davi-units"
                      value={unitCount}
                      onChange={(e) => setUnitCount(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Under 250 Units">Under 250 Units</option>
                      <option value="250 - 1,000 Units">250 - 1,000 Units</option>
                      <option value="1,000 - 5,000 Units">1,000 - 5,000 Units</option>
                      <option value="5,000+ Institutional Portfolio">
                        5,000+ Institutional Portfolio
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="davi-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Operator Work Email
                    </label>
                    <input
                      id="davi-email"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="operations@propertygroup.com"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
                  >
                    Request Davi Deployment Briefing
                  </button>
                </form>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500">
              Backed by OmniFlow AI orchestration, ObsidianVault encrypted storage, and
              ZephyrShield perimeter defense.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
