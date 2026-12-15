import { ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { DAVI_APP_URL, INITIAL_ENTITIES } from '../../data/rolleroPortfolio';
import { MarketingPageId } from './LandingHeader';
import { MarketingImage } from './MarketingImage';

interface HomeLandingPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
}

type PortfolioSector = 'all' | 'applied-ai' | 'core-infra' | 'data-compute';

const SECTOR_GROUPS: Record<Exclude<PortfolioSector, 'all'>, { label: string; ids: string[] }> = {
  'applied-ai': {
    label: 'Applied AI & Vertical Software',
    ids: ['ENT-001', 'ENT-003', 'ENT-006', 'ENT-007', 'ENT-014', 'ENT-017', 'ENT-018'],
  },
  'core-infra': {
    label: 'Core OS, Security & Orchestration',
    ids: ['ENT-011', 'ENT-013', 'ENT-015', 'ENT-020', 'ENT-005', 'ENT-012'],
  },
  'data-compute': {
    label: 'Data, Telemetry & Grid Compute',
    ids: ['ENT-002', 'ENT-004', 'ENT-008', 'ENT-009', 'ENT-010', 'ENT-016', 'ENT-019'],
  },
};

const PROCESS_IMPROVEMENTS = [
  {
    index: '01.',
    title: 'Continuous Financial Close & Forecasting',
    before: '10–14 days reconciling bank feeds, rent rolls, and spreadsheets each month.',
    withAi:
      'Automated daily ledger matching, categorized expense routing, and live 12-month cash flow models.',
  },
  {
    index: '02.',
    title: 'Real-Time Regulatory & Ordinance Validation',
    before: 'Slow manual legal checks and costly penalties from outdated municipal templates.',
    withAi:
      'City, county, and state housing rules verified automatically before notices or leases ship.',
  },
  {
    index: '03.',
    title: 'Autonomous Campaign & Workflow Execution',
    before: 'Disconnected point apps requiring constant manual handoffs and agency retainers.',
    withAi:
      'OmniFlow AI agents coordinate multi-step tasks across marketing, leasing, and maintenance SLAs.',
  },
];

function cleanProductName(name: string): string {
  return name.replace(/,?\s+LLC$/i, '');
}

export function HomeLandingPage({ onNavigatePage }: HomeLandingPageProps) {
  const [sector, setSector] = useState<PortfolioSector>('all');
  const [showAllSystems, setShowAllSystems] = useState(false);
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('Davi AI Portfolio Ecosystem');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleEntities = useMemo(() => {
    if (sector === 'all') {
      return showAllSystems ? INITIAL_ENTITIES : INITIAL_ENTITIES.slice(0, 8);
    }
    const allowed = new Set(SECTOR_GROUPS[sector].ids);
    return INITIAL_ENTITIES.filter((e) => allowed.has(e.id));
  }, [sector, showAllSystems]);

  function handleSelectSolutionInquiry(productName: string) {
    setInterest(cleanProductName(productName));
    const el = document.getElementById('contact-briefing');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleBriefingSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setFormError('Please enter your name and a valid business email address.');
      return;
    }
    if (!message.trim()) {
      setFormError('Please provide brief context about the processes you want to automate.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  }

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Proposition */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700">
                ROLLERO Assets · Applied AI Process Automation
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                Implementing practical AI to automate complex business processes.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                ROLLERO Assets builds specialized artificial intelligence software that eliminates
                manual bottlenecks across property management, marketing operations, financial
                reconciliation, and day-to-day enterprise execution—replacing fragmented legacy
                tools with cohesive autonomous workflows.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigatePage('davi-ecosystem')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                <span>Explore Davi AI Ecosystem</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('about')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-800 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>How We Implement AI</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/hero_rollero_assets_1796156558454.jpg"
                alt="ROLLERO Assets software headquarters and applied AI workspace"
                fallbackTitle="ROLLERO Assets"
                fallbackSubtitle="Applied AI Process Automation & Operating Systems"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip directly below hero */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">45%–60%</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Lower Legacy Tool Spend
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Consolidate fragmented point apps into autonomous suites
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              OmniFlow
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Multi-Agent Workflow Engine
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Automates triage, compliance checks, and approvals
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">1</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Unified Shell — Rollero OS
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Consistent Web, iOS, Android, and Edge execution layer
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">20</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Focused Software Systems
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Applied AI, security, analytics, and operational infrastructure
            </div>
          </div>
        </div>
      </section>

      {/* 2. How We Implement AI Tech to Improve Processes (Asymmetric Bento Grid) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-slate-500">
              How We Use AI to Improve Processes
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2 text-balance">
              Turning slow manual checklists into audited autonomous workflows
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              We embed artificial intelligence directly inside operational pipelines—connecting data
              ingestion, rule verification, task routing, and human sign-off so teams eliminate
              repetitive overhead and act on real-time facts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('about')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 self-start sm:self-end"
          >
            <span>Explore Our AI Methodology</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                01. Process-First AI Engineering
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mt-2">
                Rebuilding high-friction operations around autonomous execution
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-[65ch]">
                Organizations waste countless hours copying numbers across accounting systems,
                waiting on external legal checks, chasing maintenance vendors, and coordinating
                multi-channel campaigns by hand. Our software pairs predictive AI models with
                deterministic rules so routine execution happens continuously in the background while
                teams focus on high-judgment decisions.
              </p>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-slate-200">
                {PROCESS_IMPROVEMENTS.map((item) => (
                  <div key={item.index} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-900">
                      {item.index} {item.title}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      <span className="font-medium text-slate-700">Manual drag: </span>
                      {item.before}
                    </p>
                    <p className="text-xs text-blue-700 leading-relaxed">
                      <span className="font-semibold">With ROLLERO AI: </span>
                      {item.withAi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                <span>Workflow Bottleneck Mapping</span>
                <span aria-hidden="true">·</span>
                <span>Rule-Checked AI Execution</span>
                <span aria-hidden="true">·</span>
                <span>Full Audit Traceability</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigatePage('davi-ecosystem')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <span>See Autonomous Savings in Action</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
            <div className="h-44 border-b border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/omniflow_orchestration_1796156559731.jpg"
                alt="Optical glass prisms symbolizing OmniFlow AI multi-agent workflow orchestration"
                fallbackTitle="OmniFlow AI Engine"
                fallbackSubtitle="Multi-Agent Process Orchestration"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="text-xs font-medium text-blue-700">
                02. OmniFlow AI Orchestration
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                Multi-agent routing with accountability
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                OmniFlow AI coordinates specialized agents across data classification, statutory
                validation, SLA escalation, and customer notifications—eliminating dropped handoffs
                between departments.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                03. Core Operating Layer — Rollero OS
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 mt-2">
                Shared shell &amp; information systems
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-2.5">
                Rollero OS unifies authentication, clean tabular ledgers, real-time event buses, and
                cross-platform delivery across Web, iOS, Android, and cloud edge nodes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('rollero-os')}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 self-start"
            >
              <span>Inspect Rollero OS</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                04. Security, Encryption &amp; Human Oversight
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mt-2">
                Autonomous speed without sacrificing security or compliance
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-[65ch]">
                Faster processes never require loosening controls. Under Managing Partners Pedro
                Guerrero-Davidson (CEO) and Belinda Nanez (Project Manager), every ROLLERO platform
                enforces cryptographic storage (ObsidianVault), zero-trust perimeter defense
                (ZephyrShield), and deterministic audit trails on automated actions.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span>Zero-Trust Perimeter Defense</span>
              <span aria-hidden="true">·</span>
              <span>Encrypted Key &amp; Ledger Custody</span>
              <span aria-hidden="true">·</span>
              <span>Verifiable Audit Trails</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Flagship Platforms Spotlight (Davi AI Ecosystem + Rollero OS) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-slate-500">Flagship Platforms</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
              Core platforms built for autonomous execution
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Select a platform to inspect problems solved, capabilities, and cost savings
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <article className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-video border-b border-slate-200 bg-slate-900">
                <MarketingImage
                  src="/src/assets/images/davi_ecosystem_showcase_1796156559158.jpg"
                  alt="Modern multi-family property managed by Davi AI Portfolio Ecosystem"
                  fallbackTitle="Davi AI Portfolio Ecosystem"
                  fallbackSubtitle="6-Module Property Management & Compliance Suite"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div className="text-xs font-medium text-slate-500">
                  Property Lifecycle Suite · 6 Integrated AI Modules
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1.5">
                  Davi AI Portfolio Ecosystem
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-3">
                  Eliminate disconnected property ERPs, slow month-end closes, and emergency repair
                  overruns. Unites predictive yield modeling, automated municipal compliance, daily
                  accounting reconciliation, AI tenant screening, SLA maintenance dispatch, and
                  owner/resident portals at 45%–60% lower cost than legacy stacks.
                </p>
              </div>
            </div>
            <div className="px-6 sm:px-8 pb-6 sm:pb-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigatePage('davi-ecosystem')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              >
                <span>Explore Davi Solutions &amp; Savings</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <a
                href={DAVI_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <span>Log In to Davi</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-video border-b border-slate-200 bg-slate-900">
                <MarketingImage
                  src="/src/assets/images/rollero_os_architecture_1796156559780.jpg"
                  alt="Modular anodized obsidian hardware and glass layers representing Rollero OS architecture"
                  fallbackTitle="Rollero OS / Rollero IS"
                  fallbackSubtitle="Core Operating System & Shared Component Shell"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div className="text-xs font-medium text-slate-500">
                  Core Operating Layer · Shared Architecture &amp; Security Shell
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1.5">
                  Rollero OS
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-3">
                  The foundational operating environment and information systems fabric connecting
                  ROLLERO applications across Web, iOS, Android, and Edge—integrating identity
                  governance, OmniFlow telemetry, and encrypted vault services in one unified
                  kernel.
                </p>
              </div>
            </div>
            <div className="px-6 sm:px-8 pb-6 sm:pb-8">
              <button
                type="button"
                onClick={() => onNavigatePage('rollero-os')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              >
                <span>Explore Rollero OS Architecture</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 4. Applied AI Software Directory */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-slate-500">
                Specialized Software Systems
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                The ROLLERO AI &amp; Infrastructure Suite
              </h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
              role="tablist"
              aria-label="Filter software platforms by category"
            >
              {(
                [
                  { id: 'all', label: 'All 20 Solutions' },
                  { id: 'applied-ai', label: 'Applied AI & SaaS' },
                  { id: 'core-infra', label: 'Core OS & Security' },
                  { id: 'data-compute', label: 'Data & Compute' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={sector === tab.id}
                  onClick={() => setSector(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    sector === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 divide-y md:divide-y-0">
            {visibleEntities.map((entity) => {
              const isDavi = entity.id === 'ENT-001';
              const isRolleroOs = entity.id === 'ENT-015';
              const displayName = cleanProductName(entity.name);
              return (
                <div
                  key={entity.id}
                  className="py-4 border-b border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {entity.platform} · {entity.stage}
                    </div>
                    <div className="font-display text-sm font-semibold text-slate-900 mt-1">
                      {displayName}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {entity.productDescription}
                    </p>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    {isDavi ? (
                      <button
                        type="button"
                        onClick={() => onNavigatePage('davi-ecosystem')}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-800 text-left"
                      >
                        Solutions &amp; Cost Savings
                      </button>
                    ) : isRolleroOs ? (
                      <button
                        type="button"
                        onClick={() => onNavigatePage('rollero-os')}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-800 text-left"
                      >
                        Platform Architecture
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectSolutionInquiry(entity.name)}
                        className="text-xs font-medium text-slate-600 hover:text-blue-700 text-left"
                      >
                        Request Workflow Demo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {sector === 'all' && (
            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">
                Showing {visibleEntities.length} of {INITIAL_ENTITIES.length} systems
              </span>
              <button
                type="button"
                onClick={() => setShowAllSystems((prev) => !prev)}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                {showAllSystems ? 'Show fewer systems' : `View all ${INITIAL_ENTITIES.length} systems`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. Client Walkthrough & Process Automation Contact */}
      <section id="contact-briefing" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">Client Solutions Desk</div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-2 text-balance">
                Schedule a product walkthrough or AI workflow assessment
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">
                Tell us which manual workflows or disconnected tools are slowing down your team.
                We will walk through how Davi Ecosystem, Gavi AI Marketing, or OmniFlow AI can
                automate those processes and cut annual software spend.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 space-y-2 text-xs text-slate-600">
              <div className="font-semibold text-slate-900">Managing Partners</div>
              <div>Pedro Guerrero-Davidson · Partner &amp; Chief Executive Officer</div>
              <div>Belinda Nanez · Partner &amp; Project Manager</div>
              <div className="font-mono text-slate-500 pt-1">inquiries@rolleroassets.com</div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="h-full border border-slate-200 rounded-md p-8 bg-slate-50 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Workflow Assessment Request Recorded</span>
                </div>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  Thank you, {name}. Your request regarding <strong>{interest}</strong> has been
                  prepared for our solutions team. You may submit another inquiry below if needed.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="mt-5 px-4 py-2 text-xs font-medium text-slate-800 border border-slate-300 bg-white rounded-md self-start hover:bg-slate-50"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleBriefingSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Organization
                    </label>
                    <input
                      id="contact-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Meridian Property Group"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Business Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-interest"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Platform or Process Area
                    </label>
                    <select
                      id="contact-interest"
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Davi AI Portfolio Ecosystem">
                        Davi AI Portfolio Ecosystem
                      </option>
                      <option value="Gavi AI Marketing">Gavi AI Marketing</option>
                      <option value="Rollero OS">Rollero OS</option>
                      <option value="OmniFlow AI Engine">OmniFlow AI Engine</option>
                      {INITIAL_ENTITIES.filter(
                        (e) =>
                          e.id !== 'ENT-001' &&
                          e.id !== 'ENT-006' &&
                          e.id !== 'ENT-013' &&
                          e.id !== 'ENT-015'
                      ).map((ent) => {
                        const clean = cleanProductName(ent.name);
                        return (
                          <option key={ent.id} value={clean}>
                            {clean}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Processes to Automate &amp; Goals
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your current tools, portfolio or team size, and which workflows take too much manual time..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>

                {formError && <p className="text-xs text-red-700">{formError}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                >
                  <span>Request Workflow Walkthrough</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
