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
      'Every product runs on Rollero OS with built-in zero-trust security boundaries and encrypted data custody—meaning customers deploy integrated AI workflows without stitching together fragmented security or UX systems.',
    points: [
      'Single sign-on and clean role isolation across operator, resident, and partner portals',
      'End-to-end audit trails logging every automated decision, timestamp, and SLA metric',
      'Native cross-platform execution across Web, iOS, and cloud API services',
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
      'Teams build autonomous workflows on OmniFlow and Rollero OS—connecting data feeds, document parsing, and real-time operational rules.',
  },
  {
    stage: '03. Guardrail & Security Verification',
    purpose:
      'Every automated workflow passes zero-trust perimeter testing, encrypted custody checks, and edge-case accuracy validation before rollout.',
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
                About ROLLERO Assets · Denver, Colorado
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', lineHeight: 1.08 }}
              >
                Denver-based applied AI software built to transform everyday operations.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                ROLLERO Assets is a Denver-based artificial intelligence software company dedicated
                to building reliable, practical technology that eliminates slow, fragmented manual
                work across property operations, audio separation, social media creation,
                healthcare, legal, and education platforms. We combine autonomous AI agents with
                deterministic business rules so teams move faster with full audit traceability.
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
                alt="ROLLERO Assets Denver-based software engineering and applied AI headquarters"
                fallbackTitle="ROLLERO Assets"
                fallbackSubtitle="Denver-Based Applied AI & Software Systems"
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

      {/* 3. Leadership & Founders */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-900 min-h-[260px]">
            <MarketingImage
              src="/src/assets/images/omniflow_orchestration_1796156559731.jpg"
              alt="Precision optical prisms representing multi-agent AI process coordination at Denver-based ROLLERO Assets"
              fallbackTitle="Leadership & Founders"
              fallbackSubtitle="Denver, Colorado · People-First Applied AI"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                Leadership &amp; Founders · Denver, Colorado
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-1.5 text-balance">
                Operational experience, servant leadership, and practical software delivery
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">
                Headquartered in Denver, Colorado, ROLLERO Assets pairs frontline housing,
                regulatory, and hands-on operational leadership with modern AI engineering—building
                dependable software across Davi Ecosystem, ClarityStem, HivePilot, and OmniFlow so
                teams spend less time on administrative friction and more time serving people.
              </p>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Pedro Guerrero II Bio */}
          <article className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Pedro Guerrero II
                  </h3>
                  <div className="text-xs font-medium text-blue-700 mt-0.5">
                    Founder &amp; Chief Executive Officer · Housing Operations &amp; AI Software Integration
                  </div>
                </div>
                <a
                  href="/assets/aistudio/Pedro_Guerrero_II_-_Rollero_Assets_Bio_aaa1cb48.pdf"
                  download="Pedro_Guerrero_II_Rollero_Assets_Bio.pdf"
                  className="text-xs font-medium text-slate-600 hover:text-blue-700 whitespace-nowrap"
                >
                  Bio PDF
                </a>
              </div>

              <div className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
                <p>
                  Pedro Guerrero II is the Founder of ROLLERO Assets. Before stepping into AI
                  software development, he spent more than 12 years on the front lines of housing
                  leadership and community operations—including serving as Executive Director of
                  the Fort Lupton Housing Authority and leading multi-family and HUD-subsidized
                  properties.
                </p>
                <p>
                  Backed by an Associate Degree in Business Management and 10 specialized
                  regulatory certifications across HUD, NAHRO, and Quadel—including Certified
                  Occupancy Specialist (COS), Public Housing Manager (PHM), AHM, UPCS/REAC, and
                  EIV—he streamlined compliance across hundreds of resident files and cut
                  maintenance vendor costs by over 50%.
                </p>
                <p>
                  From 2019 to 2021, Pedro served as a minister for Volunteers of America Colorado
                  and facilitated retreats with the Ignatian Spirituality Project for individuals in
                  recovery from homelessness and addiction. He founded ROLLERO Assets to pair
                  servant leadership and regulatory fluency with modern AI automation across the
                  Davi Ecosystem, OmniFlow, and Rollero OS.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="font-semibold text-slate-900">Housing Leadership</div>
                <div className="sm:col-span-2 text-slate-600">
                  12+ years in public &amp; affordable housing; former Executive Director, Fort
                  Lupton Housing Authority
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="font-semibold text-slate-900">Credentials</div>
                <div className="sm:col-span-2 text-slate-600">
                  A.S. Business Management; 10 HUD/NAHRO/Quadel certifications (COS, PHM, AHM,
                  UPCS/REAC, EIV)
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="font-semibold text-slate-900">Community Service</div>
                <div className="sm:col-span-2 text-slate-600">
                  Volunteers of America Colorado minister (2019–2021) &amp; Ignatian Spirituality
                  Project leader
                </div>
              </div>
            </div>
          </article>

          {/* Belinda Nanez Bio */}
          <article className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Belinda Nanez
                  </h3>
                  <div className="text-xs font-medium text-blue-700 mt-0.5">
                    Managing Partner &amp; Project Manager · Client Delivery &amp; Operations
                  </div>
                </div>
                <a
                  href="/assets/aistudio/Belinda_Nanez_-_Rollero_Assets_Bio__1__fb521bac.pdf"
                  download="Belinda_Nanez_Rollero_Assets_Bio.pdf"
                  className="text-xs font-medium text-slate-600 hover:text-blue-700 whitespace-nowrap"
                >
                  Bio PDF
                </a>
              </div>

              <div className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
                <p>
                  Belinda Nanez is Managing Partner and Project Manager at ROLLERO Assets, where
                  she keeps client relationships strong, timelines organized, and deployments moving
                  forward with care and precision across ClarityStem, HivePilot, and the Davi
                  Ecosystem.
                </p>
                <p>
                  Before joining ROLLERO leadership, Belinda built a diverse hands-on operational
                  background spanning fast-paced assembly line production, precision manufacturing
                  for Ericsson telecommunications components, and convenience store operations—where
                  she advanced to Assistant Manager overseeing inventory control, refrigeration
                  systems, and daily facility and grounds maintenance.
                </p>
                <p>
                  Equally formative are her years as a homemaker and mother of five, managing a
                  busy household of seven—balancing family budgets, complex daily schedules, youth
                  softball, school volunteering, and early childhood learning. At ROLLERO Assets,
                  she brings that grounded work ethic, resourcefulness, and people-first warmth from
                  project kickoff through launch.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="font-semibold text-slate-900">Operations &amp; Management</div>
                <div className="sm:col-span-2 text-slate-600">
                  Assistant Manager leading inventory, refrigeration &amp; facility ops, plus
                  Ericsson precision manufacturing
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="font-semibold text-slate-900">Logistics &amp; Stewardship</div>
                <div className="sm:col-span-2 text-slate-600">
                  Multi-schedule coordination, household budgeting, and resource optimization across
                  a family of seven
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="font-semibold text-slate-900">Client Trust</div>
                <div className="sm:col-span-2 text-slate-600">
                  Local community engagement, school volunteering &amp; responsive client delivery
                  oversight
                </div>
              </div>
            </div>
          </article>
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
