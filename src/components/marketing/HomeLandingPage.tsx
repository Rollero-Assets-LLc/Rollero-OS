import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { INITIAL_ENTITIES } from '../../data/rolleroPortfolio';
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

export function HomeLandingPage({ onNavigatePage }: HomeLandingPageProps) {
  const [sector, setSector] = useState<PortfolioSector>('all');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('Davi AI Portfolio Ecosystem');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleEntities = useMemo(() => {
    if (sector === 'all') return INITIAL_ENTITIES;
    const allowed = new Set(SECTOR_GROUPS[sector].ids);
    return INITIAL_ENTITIES.filter((e) => allowed.has(e.id));
  }, [sector]);

  function handleBriefingSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setFormError('Please enter your name and a valid business email address.');
      return;
    }
    if (!message.trim()) {
      setFormError('Please provide brief context for your inquiry.');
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
              <div className="text-xs font-medium text-slate-500">
                ROLLERO Assets LLC · Technology Holding & AI Studio
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                Building, capitalizing, and scaling specialized AI software companies.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                ROLLERO Assets LLC is the parent holding entity behind twenty focused software and
                artificial intelligence divisions. We architect unified infrastructure, own our
                intellectual property outright, and take applied platforms from initial specification
                to commercial production.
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
                onClick={() => onNavigatePage('rollero-os')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-800 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Discover Rollero OS</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/hero_rollero_assets_1796156558454.jpg"
                alt="ROLLERO Assets LLC institutional studio headquarters overlooking modern skyline"
                fallbackTitle="ROLLERO Assets LLC"
                fallbackSubtitle="Master Software Holding & AI Infrastructure"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip directly below hero */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">20</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Operating Software Divisions
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Purpose-built LLCs across AI, cloud, and telemetry
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">6</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Davi AI Ecosystem Modules
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Full property lifecycle automation suite
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">1</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Unified Shell — Rollero OS
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Shared Web, iOS, and Edge operating foundation
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">100%</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Direct IP & Brand Custody
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Proprietary codebases vested under ROLLERO Assets LLC
            </div>
          </div>
        </div>
      </section>

      {/* 2. Who We Are & What We Do (Asymmetric Bento Grid) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500">Who We Are & What We Do</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2 text-balance">
            An integrated software holding engineered for compounding infrastructure.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Instead of building isolated point tools from scratch, every ROLLERO operating division
            inherits shared AI orchestration, security perimeters, and interface systems from day
            one.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                01. Vertical AI Software Origination
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mt-2">
                Dedicated operating companies built for high-complexity industries
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-[65ch]">
                We originate, capitalize, and operate vertical software businesses where regulatory
                precision, real-time analytics, and autonomous workflows create durable enterprise
                value. Flagship commercial suites include Davidson AI and the Davi Ecosystem for
                institutional real estate, Gavi AI Marketing for growth intelligence, and Stock Pilot
                AI for algorithmic market research.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span>Property Lifecycle AI</span>
              <span aria-hidden="true">·</span>
              <span>Algorithmic Market Intelligence</span>
              <span aria-hidden="true">·</span>
              <span>Enterprise Telemetry & Metrics</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between">
            <div className="h-44 border-b border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/omniflow_orchestration_1796156559731.jpg"
                alt="Optical glass prisms symbolizing OmniFlow AI multi-agent workflow orchestration"
                fallbackTitle="OmniFlow AI Engine"
                fallbackSubtitle="Shared Multi-Agent Orchestration"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="text-xs font-medium text-blue-700">
                02. OmniFlow AI Orchestration
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 mt-1.5">
                Autonomous multi-agent routing
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                OmniFlow AI serves as our shared execution backbone—generating dynamic workflows,
                coordinating model steps, and enforcing tenant isolation across portfolio apps.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                03. Core Operating Layer — Rollero OS
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 mt-2">
                Shared shell & information systems
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-2.5">
                Rollero OS unifies authentication, shared interface component systems, information
                routing, and edge deployment across Web, iOS, Android, and desktop clients.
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
                04. Institutional Stewardship & Security Custody
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mt-2">
                Full lifecycle oversight under unified holding ownership
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-[65ch]">
                Under Managing Partners Pedro Guerrero-Davidson (CEO) and Belinda Nanez (Project
                Manager), ROLLERO Assets LLC retains 100% ownership of proprietary codebases,
                cryptographic keys (ObsidianVault), and zero-trust perimeter defense
                (ZephyrShield)—guiding every subsidiary through disciplined stage-gates into
                sustainable commercial operation.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span>Zero-Trust Perimeter Defense</span>
              <span aria-hidden="true">·</span>
              <span>Cryptographic Key Custody</span>
              <span aria-hidden="true">·</span>
              <span>Stage-Gate Engineering Discipline</span>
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
              Two pillars driving the ROLLERO ecosystem
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Select a platform for full module and architectural specifications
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
                  Davidson AI LLC · Applied Property Intelligence
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1.5">
                  Davi AI Portfolio Ecosystem
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-3">
                  A six-module artificial intelligence and property lifecycle platform uniting
                  predictive yield modeling, automated municipal compliance, real-time rent-roll
                  accounting, AI tenant screening, predictive maintenance dispatch, and owner/resident
                  portals.
                </p>
              </div>
            </div>
            <div className="px-6 sm:px-8 pb-6 sm:pb-8">
              <button
                type="button"
                onClick={() => onNavigatePage('davi-ecosystem')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              >
                <span>View All 6 Davi Modules</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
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
                  RolleroOS LLC · Core Operating Systems & Shell Framework
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mt-1.5">
                  Rollero OS
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-3">
                  The foundational operating environment, shared UI shell, and information systems
                  fabric powering ROLLERO applications across Web, iOS, Android, and Edge. Integrates
                  identity governance, real-time telemetry, and encrypted vault services in one
                  cohesive kernel.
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

      {/* 4. Operating Companies Directory (Promotional Portfolio Spectrum) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-slate-500">
                Twenty Specialized Divisions
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                The ROLLERO Assets Portfolio
              </h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
              role="tablist"
              aria-label="Filter portfolio divisions by discipline"
            >
              {(
                [
                  { id: 'all', label: 'All 20 Divisions' },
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
              return (
                <div
                  key={entity.id}
                  className="py-4 border-b border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {entity.id} · {entity.platform}
                    </div>
                    <div className="font-display text-sm font-semibold text-slate-900 mt-1">
                      {entity.name}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {entity.productDescription}
                    </p>
                  </div>
                  {(isDavi || isRolleroOs) && (
                    <button
                      type="button"
                      onClick={() => onNavigatePage(isDavi ? 'davi-ecosystem' : 'rollero-os')}
                      className="mt-2.5 text-xs font-semibold text-blue-700 hover:text-blue-800 text-left self-start"
                    >
                      View Product Page
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Executive Briefing & Partnership Contact */}
      <section id="contact-briefing" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Institutional Inquiries</div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-2 text-balance">
                Schedule a platform demonstration or holding briefing
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">
                Connect with ROLLERO Assets leadership regarding enterprise licensing for the Davi AI
                Portfolio Ecosystem, Rollero OS architecture integration, or strategic division
                partnerships.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 space-y-2 text-xs text-slate-600">
              <div className="font-semibold text-slate-900">Managing Partners</div>
              <div>Pedro Guerrero-Davidson · Partner & Chief Executive Officer</div>
              <div>Belinda Nanez · Partner & Project Manager</div>
              <div className="font-mono text-slate-500 pt-1">inquiries@rolleroassets.com</div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="h-full border border-slate-200 rounded-md p-8 bg-slate-50 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Briefing Request Recorded</span>
                </div>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  Thank you, {name}. Your inquiry regarding <strong>{interest}</strong> has been
                  prepared for our managing partners. You may submit another inquiry below if
                  needed.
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
                      Platform or Inquiry Area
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
                      <option value="Rollero OS">Rollero OS</option>
                      <option value="OmniFlow AI Engine">OmniFlow AI Engine</option>
                      <option value="ROLLERO Assets Holding Briefing">
                        ROLLERO Assets Holding Briefing
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Scope & Objectives
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share portfolio size, target deployment modules, or partnership goals..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>

                {formError && <p className="text-xs text-red-700">{formError}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
                >
                  <span>Request Executive Briefing</span>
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
