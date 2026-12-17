import { ArrowRight, Check, LogIn } from 'lucide-react';
import { useState } from 'react';
import { MarketingPageId } from './LandingHeader';
import { MarketingImage } from './MarketingImage';

interface RolleroOsPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
  onOpenPortal?: () => void;
}

interface OsLayer {
  id: string;
  index: string;
  name: string;
  division: string;
  summary: string;
  capabilities: string[];
  targets: string;
}

const OS_LAYERS: OsLayer[] = [
  {
    id: 'shell-kernel',
    index: '01.',
    name: 'Core Shell & Workspace Kernel',
    division: 'Rollero OS Core',
    summary:
      'Provides the standardized multi-tenant application frame, routing architecture, and corporate identity boundary shared across ROLLERO software products.',
    capabilities: [
      'Unified corporate SSO and role-scoped workspace isolation',
      'Consistent top-bar, navigation shell, and responsive drawer primitives',
      'Zero-downtime configuration sync across Web, iOS, Android, and Edge targets',
    ],
    targets: 'Web · iOS · Android · Desktop / Edge',
  },
  {
    id: 'shared-ui',
    index: '02.',
    name: 'Shared Component & Design System',
    division: 'Rollero OS Core',
    summary:
      'Eliminates redundant front-end engineering by supplying pre-audited accessible tables, tabular financial ledgers, stage selectors, and document viewers.',
    capabilities: [
      'Tabular numeric ledgers and GAAP statement components',
      'WCAG AA contrast-verified layout and form primitives',
      'Cross-platform token consistency across all ROLLERO AI platforms',
    ],
    targets: 'Shared Package · All Product Suites',
  },
  {
    id: 'rollero-os-telemetry',
    index: '03.',
    name: 'OmniFlow & Workflow Telemetry Bridge',
    division: 'OmniFlow Orchestration Layer',
    summary:
      'Connects every interface running on Rollero OS directly to OmniFlow AI agent workflows, operational telemetry, and cross-platform execution across healthcare, legal, education, and property systems.',
    capabilities: [
      'Native event bus to OmniFlow multi-agent workflow pipelines',
      'Standardized audit event logging and operational metrics capture',
      'Real-time status reporting and SLA tracking across active products',
    ],
    targets: 'Cloud API · Multi-Agent Pipelines',
  },
  {
    id: 'security-custody',
    index: '04.',
    name: 'Zero-Trust Perimeter & Key Custody',
    division: 'Rollero OS Security Boundary',
    summary:
      'Enforces encrypted storage, workspace role isolation, and automated security checks at the operating-system boundary so every product inherits institutional security posture out of the box.',
    capabilities: [
      'Automated perimeter defense and role-isolated workspace routing',
      'Encrypted key management and immutable audit log archiving',
      'Strict tenant ownership boundaries enforced at the database layer',
    ],
    targets: 'Cloud Run · Edge Gateways · Firestore',
  },
];

const CONNECTED_SUITES = [
  {
    name: 'Davi Ecosystem',
    entity: 'Property Lifecycle Automation · Production',
    usage: 'Runs operator, resident, and owner portals atop Rollero OS shell and compliance primitives.',
  },
  {
    name: 'ClarityStem',
    entity: 'Audio Layer & Voice Separator · Beta / Pilot',
    usage: 'Leverages Rollero OS Web and iOS deployment channels, identity controls, and stage-gate tracking.',
  },
  {
    name: 'HivePilot',
    entity: 'Autonomous Social Media Agent · Beta / Pilot',
    usage: 'Uses shared Rollero OS workspace isolation and OmniFlow agent orchestration for multi-platform campaigns.',
  },
  {
    name: 'OmniFlow',
    entity: 'Embedded AI Workflow Automation · Production',
    usage: 'Implements custom AI agent workflows into existing healthcare, legal, education, and enterprise platforms.',
  },
];

export function RolleroOsPage({ onNavigatePage, onOpenPortal }: RolleroOsPageProps) {
  const [activeLayerId, setActiveLayerId] = useState<string>(OS_LAYERS[0].id);
  const activeLayer = OS_LAYERS.find((l) => l.id === activeLayerId) ?? OS_LAYERS[0];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="text-xs font-medium text-blue-700">
                Rollero OS · Core Operating Systems &amp; Shared AI Shell
              </div>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 mt-3 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', lineHeight: 1.08 }}
              >
                Rollero OS — One operating layer uniting every ROLLERO software platform.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mt-5 max-w-[58ch]">
                Rollero OS delivers the core shell framework, shared interface components, identity
                guardrails, and real-time telemetry plumbing across our Web, iOS, Android, and Edge
                products.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {onOpenPortal && (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Portal Sign In · Rollero OS</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigatePage('overview', 'contact-briefing')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>Request Rollero OS Briefing</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('davi-ecosystem')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-800 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                <span>See Davi Ecosystem on Rollero OS</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[400px] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              <MarketingImage
                src="/src/assets/images/rollero_os_architecture_1796156559780.jpg"
                alt="Modular anodized slate and glass layers illustrating Rollero OS unified architecture"
                fallbackTitle="Rollero OS"
                fallbackSubtitle="Core Operating System & Shared Component Shell"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 4-column architecture strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">4</div>
            <div className="text-xs font-medium text-slate-900 mt-1">Execution Targets</div>
            <div className="text-xs text-slate-500 mt-0.5">Web, iOS, Android, and Edge</div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">4</div>
            <div className="text-xs font-medium text-slate-900 mt-1">Architectural Layers</div>
            <div className="text-xs text-slate-500 mt-0.5">Kernel, UI, Telemetry, Security</div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">4</div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Active Product Lines
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Davi, ClarityStem, HivePilot &amp; OmniFlow
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              Zero-Trust
            </div>
            <div className="text-xs font-medium text-slate-900 mt-1">
              Integrated Security Boundary
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Role isolation &amp; encrypted custody
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 4-Layer Architecture Explorer */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-5 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">System Stack</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
            Inside the Rollero OS architecture
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 space-y-3">
            {OS_LAYERS.map((layer) => {
              const selected = layer.id === activeLayer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerId(layer.id)}
                  className={`w-full text-left p-5 rounded-lg border transition-colors duration-150 ${
                    selected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-900'
                  }`}
                >
                  <div
                    className={`text-xs font-medium ${
                      selected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {layer.index} {layer.division}
                  </div>
                  <div className="font-display text-base font-semibold mt-1">{layer.name}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-blue-700">
                {activeLayer.index} {activeLayer.division}
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-900 mt-2">
                {activeLayer.name}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">{activeLayer.summary}</p>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-900 mb-3">
                  Core Engineering Deliverables
                </div>
                <ul className="space-y-2.5">
                  {activeLayer.capabilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check
                        className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span>Supported Environments</span>
              <span className="font-mono text-slate-900">{activeLayer.targets}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Connected Platforms */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="pb-5 border-b border-slate-200">
            <div className="text-xs font-medium text-slate-500">Portfolio Adoption</div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Production platforms running on Rollero OS
            </h2>
          </div>

          <div className="mt-4 divide-y divide-slate-200">
            {CONNECTED_SUITES.map((suite) => (
              <div
                key={suite.name}
                className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-center"
              >
                <div className="md:col-span-4">
                  <div className="font-display text-sm font-semibold text-slate-900">
                    {suite.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{suite.entity}</div>
                </div>
                <div className="md:col-span-8 text-sm text-slate-600">{suite.usage}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
