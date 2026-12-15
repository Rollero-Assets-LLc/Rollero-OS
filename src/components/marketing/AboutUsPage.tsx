import { ArrowRight, Check } from 'lucide-react';
import { INITIAL_ENTITIES } from '../../data/rolleroPortfolio';
import { MarketingPageId } from './LandingHeader';
import { MarketingImage } from './MarketingImage';

interface AboutUsPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
}

const AI_IMPLEMENTATION_PILLARS = [
  {
    index: '01.',
    title: 'Map the Real Operational Bottleneck First',
    summary:
      'Instead of wrapping legacy forms in a generic chat box, we pinpoint where teams lose hours and margin—like 14-day rent-roll reconciliations, shifting municipal housing rules, or reactive maintenance chaos—and automate the underlying steps.',
    points: [
      'Replace manual spreadsheet roll-ups with continuous ingestion and variance detection',
      'Eliminate duplicate data entry across accounting, compliance, leasing, and vendor tools',
      'Surface concrete decisions and recommended actions directly inside operator workflows',
    ],
  },
  {
    index: '02.',
    title: 'Pair Autonomous Agents With Deterministic Guardrails',
    summary:
      'Production business processes require strict accuracy. We combine OmniFlow AI multi-agent orchestration with deterministic rule verification so automation moves quickly without risking statutory errors or bad ledger entries.',
    points: [
      'Pre-execution checks validate local rent-control ordinances and fee rules before notices ship',
      'GAAP-structured accounting rules verify every rent roll match and expense posting',
      'Human-in-the-loop approval thresholds keep teams in control of high-stakes actions',
    ],
  },
  {
    index: '03.',
    title: 'Unify Delivery, Security & Telemetry on One Core',
    summary:
      'Every product runs on Rollero OS with built-in ZephyrShield security boundaries and ObsidianVault encryption—meaning customers deploy integrated AI workflows without stitching together fragmented security or UX systems.',
    points: [
      'Single sign-on and clean role isolation across operator, resident, and partner portals',
      'End-to-end audit trails logging every automated decision, timestamp, and SLA metric',
      'Native cross-platform execution across Web, iOS, Android, and cloud edge services',
    ],
  },
];

const AI_DELIVERY_PIPELINE = [
  {
    stage: '01. Workflow Audit & Process Mapping',
    purpose:
      'We analyze manual handoffs, compliance checkpoints, and vendor costs across an industry workflow to define exact automation targets.',
  },
  {
    stage: '02. Multi-Agent Pipeline Engineering',
    purpose:
      'Teams build autonomous workflows on OmniFlow AI and Rollero OS—connecting data feeds, document parsing, and real-time operational rules.',
  },
  {
    stage: '03. Guardrail & Security Verification',
    purpose:
      'Every automated workflow passes ZephyrShield perimeter testing, ObsidianVault encryption checks, and edge-case accuracy validation before rollout.',
  },
  {
    stage: '04. Production Deployment & Savings Tracking',
    purpose:
      'Platforms launch into live customer environments with measurable tracking on close speed, turnaround time, and replaced software spend.',
  },
  {
    stage: '05. Continuous Autonomous Optimization',
    purpose:
      'Live telemetry feeds back into model thresholds and routing rules so workflows continuously recover more staff hours and reduce operational waste.',
  },
];

export function AboutUsPage({ onNavigatePage }: AboutUsPageProps) {
  const productionCount = INITIAL_ENTITIES.filter(
    (e) => e.stage === 'Production' || e.stage === 'Maintenance'
  ).length;
  const betaCount = INITIAL_ENTITIES.filter((e) => e.stage === 'Beta / Pilot').length;

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700">
                About ROLLERO Assets · How We Engineer Applied AI
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', lineHeight: 1.08 }}
              >
                Implementing practical AI to transform everyday business operations.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                ROLLERO Assets builds specialized artificial intelligence software designed to
                replace slow, fragmented manual work across real estate, marketing, finance, and
                enterprise operations. We combine autonomous AI agents with deterministic business
                rules so teams work faster, make fewer errors, and eliminate bloated legacy tools.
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
                onClick={() => onNavigatePage('overview', 'contact-briefing')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-800 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Schedule a Workflow Review</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[400px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/hero_rollero_assets_1796156558454.jpg"
                alt="ROLLERO Assets software engineering and applied AI headquarters"
                fallbackTitle="ROLLERO Assets"
                fallbackSubtitle="Applied AI Process Automation & Software Systems"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-column summary strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {INITIAL_ENTITIES.length}
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Specialized AI Platforms
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Vertical software &amp; shared core systems
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {productionCount}
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Live Production Products
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Running commercial customer workflows today
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {betaCount}
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Active Customer Pilots
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Validating Web, iOS, and Android deployments
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">24/7</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Autonomous Process Execution
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Continuous monitoring, triage, and reconciliation
            </div>
          </div>
        </div>
      </section>

      {/* 2. How We Implement AI Tech to Improve Processes */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl pb-5 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">AI Implementation Methodology</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
            How we implement artificial intelligence to fix slow, expensive processes
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Most software adds superficial AI prompts on top of broken workflows. We rebuild the
            process end to end so automated systems verify rules, route tasks, and close loops
            reliably.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {AI_IMPLEMENTATION_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="bg-white border border-slate-200 rounded-lg p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-medium text-blue-700">{pillar.index}</div>
                <h3 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2.5">{pillar.summary}</p>
              </div>
              <ul className="mt-6 pt-5 border-t border-slate-200 space-y-2.5">
                {pillar.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                    <Check className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Leadership & Engineering Stewardship */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-900 min-h-[280px]">
            <MarketingImage
              src="/src/assets/images/omniflow_orchestration_1796156559731.jpg"
              alt="Precision optical prisms representing multi-agent AI process coordination at ROLLERO Assets"
              fallbackTitle="Engineering Leadership"
              fallbackSubtitle="Applied AI Architecture & Delivery"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Leadership &amp; Delivery</div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-1.5 text-balance">
                Hands-on architecture and operational rigor across every product
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">
                ROLLERO Assets combines systems architecture, applied multi-agent AI, and strict
                product delivery standards to ensure every platform delivers measurable efficiency
                for our clients.
              </p>

              <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="font-display text-base font-semibold text-slate-900">
                      Pedro Guerrero-Davidson
                    </div>
                    <div className="text-xs font-medium text-blue-700">
                      Managing Partner &amp; Chief Executive Officer
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                    Architects ROLLERO’s core AI orchestration, security, and platform systems—leading
                    product engineering for the Davi AI Portfolio Ecosystem, OmniFlow AI, Rollero
                    OS, ObsidianVault, and ZephyrShield.
                  </p>
                </div>

                <div className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="font-display text-base font-semibold text-slate-900">
                      Belinda Nanez
                    </div>
                    <div className="text-xs font-medium text-blue-700">
                      Managing Partner &amp; Project Manager
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                    Directs product commercialization, client workflow onboarding, and release
                    quality across Gavi AI Marketing, ChronoDash, MetricsVault, Kinetic 12, and
                    PulseForge.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigatePage('davi-ecosystem')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              >
                <span>Explore Davi AI Solutions</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('rollero-os')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Inspect Rollero OS Platform
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Five-Stage AI Delivery & Reliability Pipeline */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="pb-5 border-b border-slate-200">
            <div className="text-xs font-medium text-slate-500">From Bottleneck to Automation</div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              How every ROLLERO AI capability moves from blueprint to production
            </h2>
          </div>

          <div className="mt-4 divide-y divide-slate-200">
            {AI_DELIVERY_PIPELINE.map((item) => (
              <div
                key={item.stage}
                className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
              >
                <div className="md:col-span-4 font-display text-sm font-semibold text-slate-900">
                  {item.stage}
                </div>
                <div className="md:col-span-8 text-sm text-slate-600">{item.purpose}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
