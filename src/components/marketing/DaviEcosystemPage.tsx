import { ArrowRight, Check, CheckCircle2, ExternalLink, LogIn, Minus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DAVI_APP_URL } from '../../data/rolleroPortfolio';
import { MarketingPageId } from './LandingHeader';
import { MarketingImage } from './MarketingImage';

interface DaviEcosystemPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
}

interface DaviClientModule {
  id: string;
  number: string;
  name: string;
  tier: 'Core Platform' | 'Add-On Module';
  headline: string;
  clientProblem: string;
  howDaviSolvesIt: string;
  competitorsReplaced: string;
  daviUnitPriceMo: number;
  legacyUnitPriceMo: number;
  daviPricingLabel: string;
  autonomousOutcome: string;
  capabilities: string[];
}

const DAVI_CLIENT_MODULES: DaviClientModule[] = [
  {
    id: 'DAVI-01',
    number: '01.',
    name: 'Davi AI Portfolio Manager',
    tier: 'Core Platform',
    headline: 'Spot NOI leakage, occupancy dips, and refinancing windows before month-end',
    clientProblem:
      'Most property teams run portfolios off backward-looking spreadsheets assembled weeks after rent closes—missing concession creep, renewal bottlenecks, and expense spikes until quarterly NOI has already dropped.',
    howDaviSolvesIt:
      'Continuously monitors unit-level revenue, lease expirations, and cap-rate sensitivity across every property, surfacing real-time yield alerts and recommended rent or budget adjustments automatically.',
    competitorsReplaced: 'Yardi Investment Accounting, AppFolio Max Analytics, manual Excel roll-ups',
    daviUnitPriceMo: 1.25,
    legacyUnitPriceMo: 2.35,
    daviPricingLabel: '$1.25 / unit / mo (Core)',
    autonomousOutcome: 'Reclaims 12–18 analyst hrs/mo and flags asset margin leaks in real time',
    capabilities: [
      'Live asset yield, DSCR, and cap-rate sensitivity modeling',
      'Automated anomaly detection across rent collections and operating expenses',
      'Cross-property portfolio benchmarks and renewal risk prioritization',
    ],
  },
  {
    id: 'DAVI-02',
    number: '02.',
    name: 'Davi Compliance',
    tier: 'Add-On Module',
    headline: 'Prevent costly statutory errors across municipal housing ordinances',
    clientProblem:
      'City, county, and state rent-control caps, notice periods, and eviction rules change constantly. One misdated notice or non-compliant fee can void a legal filing and trigger $5,000–$25,000 in penalties or lost rent.',
    howDaviSolvesIt:
      'Maps local housing ordinances in real time and validates every resident notice, fee assessment, and lease renewal before it goes out—automatically sealing an audit-ready legal trail.',
    competitorsReplaced: 'External landlord-tenant legal retainers ($1,500+/mo) & manual checklists',
    daviUnitPriceMo: 0.45,
    legacyUnitPriceMo: 1.25,
    daviPricingLabel: '+$0.45 / unit / mo',
    autonomousOutcome: 'Eliminates routine compliance retainers and prevents voided statutory notices',
    capabilities: [
      'Real-time city, county, and state rent-cap and notice rule mapping',
      'Automated pre-send validation on notices, late fees, and lease renewals',
      'Timestamped legal audit logs ready for housing authority review',
    ],
  },
  {
    id: 'DAVI-03',
    number: '03.',
    name: 'Davi Financials & Accounting',
    tier: 'Add-On Module',
    headline: 'Turn a 14-day manual month-end close into continuous daily reconciliation',
    clientProblem:
      'Property controllers and bookkeepers lose 10–14 days every month matching bank feeds to rent rolls, chasing uncategorized vendor invoices, and reformatting P&Ls for property owners.',
    howDaviSolvesIt:
      'Automatically reconciles bank feeds against rent rolls daily, codes vendor expenses by property GL rule, and updates GAAP-ready property P&Ls and rolling 12-month cash flow forecasts without manual data entry.',
    competitorsReplaced: 'RealPage Accounting, Yardi Voyager GL add-ons, outsourced bookkeeping',
    daviUnitPriceMo: 0.55,
    legacyUnitPriceMo: 1.4,
    daviPricingLabel: '+$0.55 / unit / mo',
    autonomousOutcome: 'Cuts month-end close effort by 70%+ (~24–40 controller hours saved monthly)',
    capabilities: [
      'Continuous automated bank feed and rent-roll reconciliation',
      'Rule-driven vendor invoice coding and budget variance alerts',
      'Instant GAAP property P&Ls, balance sheets, and 12-month cash flow forecasts',
    ],
  },
  {
    id: 'DAVI-04',
    number: '04.',
    name: 'Davi Leasing & Screening',
    tier: 'Add-On Module',
    headline: 'Fill vacant units faster without agency markups or compliance risk',
    clientProblem:
      'Every vacant apartment costs $50–$90 per day in lost rent while leasing agents manually syndicate listings, coordinate tours, verify income across separate bureaus, and assemble state-specific lease packets.',
    howDaviSolvesIt:
      'Autonomously syndicates vacancies, books qualified prospect tours 24/7, runs fair-housing-standardized identity and income verification, and drafts jurisdiction-matched leases ready for instant signature.',
    competitorsReplaced: 'Buildium Leasing, TurboTenant, standalone screening & e-sign vendors',
    daviUnitPriceMo: 0.4,
    legacyUnitPriceMo: 1.0,
    daviPricingLabel: '+$0.40 / unit / mo',
    autonomousOutcome: 'Cuts average unit turn time by 5–9 days without hidden applicant surcharges',
    capabilities: [
      '24/7 automated listing syndication and tour coordination',
      'Fair-housing-aligned income, credit, and identity screening',
      'Auto-generated state and municipal compliant lease packets',
    ],
  },
  {
    id: 'DAVI-05',
    number: '05.',
    name: 'Davi Maintenance & Asset Operations',
    tier: 'Add-On Module',
    headline: 'Stop minor work orders from becoming $2,500 after-hours emergency dispatches',
    clientProblem:
      'Unfiltered resident maintenance queues leave urgent leaks buried under routine requests and skip warranty checks—triggering avoidable emergency overtime rates that inflate repair budgets by 20%–35%.',
    howDaviSolvesIt:
      'Triages incoming resident tickets by severity, checks active appliance or structural warranties first, dispatches vetted vendors under SLA rules, and schedules preventive upkeep before equipment fails.',
    competitorsReplaced: 'Property Meld, Latchel, AppFolio Smart Maintenance add-ons',
    daviUnitPriceMo: 0.35,
    legacyUnitPriceMo: 1.05,
    daviPricingLabel: '+$0.35 / unit / mo',
    autonomousOutcome: 'Lowers reactive emergency dispatch spend by 20%–35% across units',
    capabilities: [
      'AI triage, severity scoring, and resident troubleshooting prompts',
      'Automated vendor dispatch, SLA enforcement, and invoice matching',
      'Preventive HVAC, plumbing, and capital equipment schedules',
    ],
  },
  {
    id: 'DAVI-06',
    number: '06.',
    name: 'Davi Resident & Owner Experience',
    tier: 'Add-On Module',
    headline: 'Give residents instant self-service and owners live asset visibility',
    clientProblem:
      'Clunky resident payment portals trigger support calls and late checks, while property owners email asset managers every week asking for current occupancy, delinquency, and distribution numbers.',
    howDaviSolvesIt:
      'Provides a unified self-service portal where residents handle ACH/card payments, renewals, and tickets—while owners log into live read-only dashboards synced straight from Davi Financials.',
    competitorsReplaced: 'Separate resident payment apps & owner reporting add-ons',
    daviUnitPriceMo: 0.25,
    legacyUnitPriceMo: 0.9,
    daviPricingLabel: '+$0.25 / unit / mo',
    autonomousOutcome: 'Cuts routine tenant & owner status inquiries by 60%+ each month',
    capabilities: [
      'Self-service resident payments, autopay, renewal sign-offs, and notices',
      'Live read-only owner portal showing occupancy, NOI, and distributions',
      'Unified messaging timeline backed by OmniFlow AI workflow routing',
    ],
  },
];

interface ScaleBenchmark {
  label: string;
  units: number;
  volumeDiscount: number; // multiplier on per-unit pricing for larger portfolios
  legacySetupFee: number;
  daviSetupFee: number;
  hoursSavedPerYearBase: number;
  opSavingsPerUnitYr: number; // modeled avoided emergency dispatch + faster vacancy turns + reclaimed staff time
  yardiAnnual: number;
  appfolioAnnual: number;
  realpageAnnual: number;
}

const CLIENT_SCALE_TIERS: ScaleBenchmark[] = [
  {
    label: '250 Units',
    units: 250,
    volumeDiscount: 1.0,
    legacySetupFee: 8500,
    daviSetupFee: 0,
    hoursSavedPerYearBase: 260,
    opSavingsPerUnitYr: 48,
    yardiAnnual: 24900,
    appfolioAnnual: 21000,
    realpageAnnual: 23400,
  },
  {
    label: '1,000 Units',
    units: 1000,
    volumeDiscount: 0.94,
    legacySetupFee: 18000,
    daviSetupFee: 1500,
    hoursSavedPerYearBase: 620,
    opSavingsPerUnitYr: 44,
    yardiAnnual: 84000,
    appfolioAnnual: 66000,
    realpageAnnual: 78000,
  },
  {
    label: '2,500 Units',
    units: 2500,
    volumeDiscount: 0.88,
    legacySetupFee: 32000,
    daviSetupFee: 2500,
    hoursSavedPerYearBase: 1240,
    opSavingsPerUnitYr: 40,
    yardiAnnual: 192000,
    appfolioAnnual: 156000,
    realpageAnnual: 180000,
  },
  {
    label: '5,000 Units',
    units: 5000,
    volumeDiscount: 0.82,
    legacySetupFee: 55000,
    daviSetupFee: 2500,
    hoursSavedPerYearBase: 2150,
    opSavingsPerUnitYr: 36,
    yardiAnnual: 354000,
    appfolioAnnual: 294000,
    realpageAnnual: 330000,
  },
];

type MatrixValue = 'full' | 'addon' | 'none' | string;

interface CompetitorFeatureRow {
  capability: string;
  davi: MatrixValue;
  yardi: MatrixValue;
  appfolio: MatrixValue;
  realpage: MatrixValue;
}

export function DaviEcosystemPage({ onNavigatePage }: DaviEcosystemPageProps) {
  const [selectedId, setSelectedId] = useState<string>('DAVI-01');
  const [bundledAddOns, setBundledAddOns] = useState<string[]>([
    'DAVI-02',
    'DAVI-03',
    'DAVI-04',
    'DAVI-05',
    'DAVI-06',
  ]);
  const [scaleIdx, setScaleIdx] = useState<number>(1); // Default 1,000 Units
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeModule =
    DAVI_CLIENT_MODULES.find((m) => m.id === selectedId) ?? DAVI_CLIENT_MODULES[0];
  const activeScale = CLIENT_SCALE_TIERS[scaleIdx];

  const activeModulesList = DAVI_CLIENT_MODULES.filter(
    (m) => m.id === 'DAVI-01' || bundledAddOns.includes(m.id)
  );

  // Selected-bundle annual software math vs legacy multi-vendor cost
  const daviPerUnitMo = activeModulesList.reduce((sum, m) => sum + m.daviUnitPriceMo, 0);
  const legacyPerUnitMo = activeModulesList.reduce((sum, m) => sum + m.legacyUnitPriceMo, 0);

  const daviSelectedAnnual = Math.round(
    daviPerUnitMo * activeScale.units * 12 * activeScale.volumeDiscount
  );
  const legacySelectedAnnual = Math.round(
    legacyPerUnitMo * activeScale.units * 12 * activeScale.volumeDiscount
  );

  const fullSuiteDaviAnnual = Math.round(
    DAVI_CLIENT_MODULES.reduce((s, m) => s + m.daviUnitPriceMo, 0) *
      activeScale.units *
      12 *
      activeScale.volumeDiscount
  );

  const annualSoftwareSavings = Math.max(0, legacySelectedAnnual - daviSelectedAnnual);
  const onboardingSavings = Math.max(0, activeScale.legacySetupFee - activeScale.daviSetupFee);
  const moduleRatio = activeModulesList.length / DAVI_CLIENT_MODULES.length;
  const autonomousHoursSavedYr = Math.round(activeScale.hoursSavedPerYearBase * moduleRatio);
  const modeledOperationalSavingsYr = Math.round(
    activeScale.units * activeScale.opSavingsPerUnitYr * moduleRatio
  );
  const combinedYearOneSavings =
    annualSoftwareSavings + onboardingSavings + modeledOperationalSavingsYr;

  const competitorMatrix: CompetitorFeatureRow[] = [
    {
      capability: 'AI Yield, DSCR & Cap-Rate Modeling (DAVI-01)',
      davi: 'full',
      yardi: 'addon',
      appfolio: 'none',
      realpage: 'addon',
    },
    {
      capability: 'Automated Municipal Ordinance & Notice Validation (DAVI-02)',
      davi: 'full',
      yardi: 'none',
      appfolio: 'none',
      realpage: 'none',
    },
    {
      capability: 'Daily Bank & Rent-Roll Close Automation (DAVI-03)',
      davi: 'full',
      yardi: 'full',
      appfolio: 'addon',
      realpage: 'full',
    },
    {
      capability: '24/7 AI Leasing, Fair-Housing Screening & Local Leases (DAVI-04)',
      davi: 'full',
      yardi: 'addon',
      appfolio: 'full',
      realpage: 'addon',
    },
    {
      capability: 'Predictive Maintenance Triage & SLA Vendor Dispatch (DAVI-05)',
      davi: 'full',
      yardi: 'addon',
      appfolio: 'addon',
      realpage: 'addon',
    },
    {
      capability: 'Unified Resident Self-Service & Live Owner Portal (DAVI-06)',
      davi: 'full',
      yardi: 'addon',
      appfolio: 'full',
      realpage: 'addon',
    },
    {
      capability: 'Autonomous Cross-Workflow Execution (OmniFlow AI)',
      davi: 'full',
      yardi: 'none',
      appfolio: 'none',
      realpage: 'none',
    },
    {
      capability: `Onboarding & Setup Fee (${activeScale.label})`,
      davi: activeScale.daviSetupFee === 0 ? '$0' : `$${activeScale.daviSetupFee.toLocaleString()}`,
      yardi: `$${activeScale.legacySetupFee.toLocaleString()}+`,
      appfolio: `$${Math.round(activeScale.legacySetupFee * 0.5).toLocaleString()}+`,
      realpage: `$${Math.round(activeScale.legacySetupFee * 0.85).toLocaleString()}+`,
    },
    {
      capability: `Full-Suite Annual Software Cost (${activeScale.label})`,
      davi: `$${fullSuiteDaviAnnual.toLocaleString()} / yr`,
      yardi: `$${activeScale.yardiAnnual.toLocaleString()}+ / yr`,
      appfolio: `$${activeScale.appfolioAnnual.toLocaleString()}+ / yr`,
      realpage: `$${activeScale.realpageAnnual.toLocaleString()}+ / yr`,
    },
  ];

  function toggleAddOn(id: string) {
    if (id === 'DAVI-01') return;
    setBundledAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function renderMatrixCell(value: MatrixValue, highlight = false) {
    if (value === 'full') {
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-medium ${
            highlight ? 'text-blue-700' : 'text-slate-800'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Included AI</span>
        </span>
      );
    }
    if (value === 'addon') {
      return <span className="text-slate-500">Paid Add-On / 3rd Party</span>;
    }
    if (value === 'none') {
      return (
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Not Included</span>
        </span>
      );
    }
    return (
      <span
        className={`font-mono tabular-nums ${
          highlight ? 'font-semibold text-blue-700' : 'text-slate-700'
        }`}
      >
        {value}
      </span>
    );
  }

  function handleBookingSubmit(e: FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@')) return;
    setSubmitted(true);
  }

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Client Hero */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700">
                Davi AI Portfolio Ecosystem · Autonomous Property Operations Suite
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.3rem)', lineHeight: 1.08 }}
              >
                Automate property ops and cut your software spend in half.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                Property managers and real estate operators lose thousands every month stitching
                together legacy ERPs (Yardi, AppFolio, RealPage), external compliance counsel, manual
                Excel closes, and emergency repair vendors. Davi replaces all six bottlenecks with
                one autonomous AI suite—built to save your team money and hours from month one.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={DAVI_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Log In to Davi</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="#davi-client-roi"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>Calculate Savings</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="#davi-bundle-configurator"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-700 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                <span>Configure Add-Ons</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[400px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/davi_ecosystem_showcase_1796156559158.jpg"
                alt="Modern multi-family residential property managed autonomously with the Davi AI Portfolio Ecosystem"
                fallbackTitle="Davi AI Portfolio Ecosystem"
                fallbackSubtitle="Autonomous Operations for Property Teams"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-column Client Value Proof Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              45%–60%
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Lower Annual Software Cost
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Consolidates 4–6 legacy PropTech & compliance tools
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              70% Faster
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Monthly Financial Close
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Replaces 10–14 day manual rent-roll reconciliation
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              20%–35%
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Lower Emergency Repair Spend
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              AI ticket triage & warranty checks prevent overtime calls
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              $0–$2,500
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Guided Portfolio Onboarding
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Avoid $8,500–$55,000+ legacy ERP implementation fees
            </div>
          </div>
        </div>
      </section>

      {/* 2. Client Problems Solved & Autonomous Solutions (Core + All 5 Add-On Modules) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-slate-500">
              How Davi Solves Your Biggest Operational Bottlenecks
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
              Six modules built to eliminate manual work, vendor bloat, and avoidable penalties
            </h2>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            Select a module to inspect how we solve it
          </span>
        </div>

        {/* Interactive Split Inspector */}
        <div className="mt-8 bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 divide-y divide-slate-200">
            {DAVI_CLIENT_MODULES.map((mod) => {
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
                    className={`flex items-center justify-between gap-2 text-[11px] font-medium ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    <span>
                      {mod.number} {mod.tier}
                    </span>
                    <span className="font-mono tabular-nums">{mod.daviPricingLabel}</span>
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
              <p className="text-sm font-medium text-slate-800 mt-1.5">{activeModule.headline}</p>

              <div className="mt-6 space-y-5">
                <div className="pb-4 border-b border-slate-200">
                  <div className="text-xs font-semibold text-slate-900">
                    The Problem You Deal With Today
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mt-1.5">
                    {activeModule.clientProblem}
                  </p>
                </div>

                <div className="pb-4 border-b border-slate-200">
                  <div className="text-xs font-semibold text-blue-700">
                    How Davi Solves It Autonomously
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed mt-1.5">
                    {activeModule.howDaviSolvesIt}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {activeModule.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5 text-xs text-slate-700">
                        <Check
                          className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">Tools & Fees Replaced</div>
                    <div className="text-slate-600 mt-1 leading-relaxed">
                      {activeModule.competitorsReplaced}
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Your Software Savings</div>
                    <div className="text-slate-600 mt-1 leading-relaxed">
                      <span className="font-mono font-semibold text-blue-700 tabular-nums">
                        ${activeModule.daviUnitPriceMo.toFixed(2)}/unit/mo
                      </span>{' '}
                      vs. ~
                      <span className="font-mono tabular-nums">
                        ${activeModule.legacyUnitPriceMo.toFixed(2)}/unit/mo
                      </span>{' '}
                      incumbent spend
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-emerald-700 font-medium">
              Autonomous Impact: {activeModule.autonomousOutcome}
            </div>
          </div>
        </div>

        {/* All 6 Modules At-a-Glance Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DAVI_CLIENT_MODULES.map((mod) => (
            <div
              key={mod.id}
              className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {mod.number} {mod.tier}
                  </span>
                  <span className="font-mono font-medium text-blue-700 tabular-nums">
                    ${mod.daviUnitPriceMo.toFixed(2)}/unit/mo
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 mt-1.5">
                  {mod.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  <span className="font-semibold text-slate-800">Solves: </span>
                  {mod.clientProblem}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                <span className="text-emerald-700 font-medium truncate">
                  {mod.autonomousOutcome}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedId(mod.id)}
                  className="font-semibold text-blue-700 hover:text-blue-800 shrink-0"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Autonomous Savings Calculator & Competitor Feature/Cost Comparison */}
      <section
        id="davi-client-roi"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-blue-700">
                Autonomous Savings & TCO Calculator
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                How much do you save by switching to Davi?
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Reflects your {activeModulesList.length} selected modules below ({1 + bundledAddOns.length}{' '}
                of 6 active). Select your portfolio size to compare against legacy stacks.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
              role="tablist"
              aria-label="Select property portfolio unit scale"
            >
              {CLIENT_SCALE_TIERS.map((tier, idx) => (
                <button
                  key={tier.label}
                  type="button"
                  role="tab"
                  aria-selected={scaleIdx === idx}
                  onClick={() => setScaleIdx(idx)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    scaleIdx === idx
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 border border-slate-200 rounded-md divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="p-5">
              <div className="text-xs text-slate-500">
                Legacy Multi-Vendor Stack ({activeScale.label})
              </div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                ${legacySelectedAnnual.toLocaleString()} / yr
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Plus ~${activeScale.legacySetupFee.toLocaleString()} typical ERP onboarding fees
              </div>
            </div>

            <div className="p-5 bg-blue-50/40">
              <div className="text-xs font-medium text-blue-700">
                Your Selected Davi Suite ({activeModulesList.length} of 6 Modules)
              </div>
              <div className="font-mono text-2xl font-semibold text-blue-700 tabular-nums mt-1">
                ${daviSelectedAnnual.toLocaleString()} / yr
              </div>
              <div className="text-xs text-slate-600 mt-1">
                ${Math.round(daviSelectedAnnual / 12).toLocaleString()}/mo · Save $
                {annualSoftwareSavings.toLocaleString()}/yr on software alone
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs text-slate-500">
                Total Year-1 Savings (Software + Autonomous Ops)
              </div>
              <div className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
                ${combinedYearOneSavings.toLocaleString()} saved
              </div>
              <div className="text-xs text-slate-600 mt-1">
                Reclaims ~<span className="font-mono tabular-nums">{autonomousHoursSavedYr.toLocaleString()}</span>{' '}
                staff hrs/yr &amp; ~${modeledOperationalSavingsYr.toLocaleString()} in operational waste
              </div>
            </div>
          </div>
        </div>

        {/* Direct Competitor Feature & Cost Matrix */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                AI Capabilities & Pricing Comparison: Davi vs. Legacy Incumbents ({activeScale.label})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Compare native autonomous capabilities and annual software fees at your selected{' '}
                {activeScale.label.toLowerCase()} portfolio tier.
              </p>
            </div>
            <span className="font-mono text-xs text-blue-700 font-medium tabular-nums whitespace-nowrap">
              Full Suite: ${fullSuiteDaviAnnual.toLocaleString()} / yr
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                  <th className="py-3.5 px-4">AI Capability / Cost Metric</th>
                  <th className="py-3.5 px-4 text-blue-700 bg-blue-50/50 whitespace-nowrap">
                    Davi AI Ecosystem
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Yardi Voyager</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">AppFolio Max</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">RealPage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {competitorMatrix.map((row) => (
                  <tr key={row.capability} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-medium text-slate-900">{row.capability}</td>
                    <td className="py-3.5 px-4 bg-blue-50/25 whitespace-nowrap">
                      {renderMatrixCell(row.davi, true)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{renderMatrixCell(row.yardi)}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderMatrixCell(row.appfolio)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderMatrixCell(row.realpage)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Add-On Configurator & Client Walkthrough Booking */}
      <section
        id="davi-bundle-configurator"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <div className="text-xs font-medium text-blue-700">Build Your Autonomous Suite</div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1.5">
              Select the Davi modules your portfolio needs
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Start with Davi AI Portfolio Manager and toggle any combination of add-ons. Your savings
              calculator above updates automatically as you customize your stack.
            </p>

            <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
              {DAVI_CLIENT_MODULES.map((mod) => {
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
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        {mod.daviPricingLabel}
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
              <div className="text-xs font-medium text-slate-500">
                Your Custom Estimate ({activeScale.label})
              </div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                ${Math.round(daviSelectedAnnual / 12).toLocaleString()} / mo
              </div>
              <div className="text-xs text-emerald-700 font-medium mt-1">
                Saves ${annualSoftwareSavings.toLocaleString()}/yr in software vs. legacy tools + ~
                {autonomousHoursSavedYr.toLocaleString()} staff hrs/yr
              </div>

              {submitted ? (
                <div className="mt-6 p-4 bg-white border border-slate-200 rounded-md">
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Portfolio Savings Walkthrough Scheduled</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Thank you, {contactName}. We have logged your custom configuration (
                    {activeModulesList.length} modules for {activeScale.label}) and will send a
                    tailored migration and ROI plan to {contactEmail}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Adjust Portfolio Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="mt-6 space-y-3">
                  <div>
                    <label
                      htmlFor="davi-scale-select"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Portfolio Size
                    </label>
                    <select
                      id="davi-scale-select"
                      value={scaleIdx}
                      onChange={(e) => setScaleIdx(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      {CLIENT_SCALE_TIERS.map((tier, idx) => (
                        <option key={tier.label} value={idx}>
                          {tier.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="davi-client-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="davi-client-name"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Morgan Ellis"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="davi-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Work Email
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
                    Get My Custom Migration &amp; Savings Plan
                  </button>
                </form>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <a
                href={DAVI_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log In to Davi</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onNavigatePage('rollero-os')}
                className="font-medium text-slate-700 hover:text-blue-700 whitespace-nowrap"
              >
                Explore Rollero OS
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
