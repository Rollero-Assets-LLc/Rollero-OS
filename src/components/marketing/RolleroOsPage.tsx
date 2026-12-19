import { ArrowRight, Check, ChevronDown, ChevronUp, Copy, HelpCircle, LogIn } from 'lucide-react';
import { useState } from 'react';
import { MarketingPageId } from './LandingHeader';
import { RolleroOsWalkthroughPlayer } from './RolleroOsWalkthroughPlayer';

interface RolleroOsPageProps {
  onNavigatePage: (page: MarketingPageId, sectionId?: string) => void;
  onOpenPortal?: () => void;
}

const PROBLEMS_SOLVED = [
  {
    index: '01.',
    problem: 'Updates are scattered across emails, chats, and spreadsheets',
    solution:
      'Every active project sits in one live directory showing its current stage, owner, budget, and next milestone.',
    outcome: 'Know where every project stands in under 10 seconds.',
  },
  {
    index: '02.',
    problem: 'Things go live before owners actually sign off',
    solution:
      'Built-in release checklists hold promotions until required checks are verified and managing partners approve them.',
    outcome: 'Zero surprise launches and clear ownership on every go-live.',
  },
  {
    index: '03.',
    problem: 'Client logins get mixed up with internal company tools',
    solution:
      'Two separate sign-in levels keep your team in the main hub while giving each client a private portal with only their assigned tools.',
    outcome: 'Onboard new clients safely in minutes using their work email.',
  },
  {
    index: '04.',
    problem: 'It is hard to tell what each project costs or earns',
    solution:
      'Track monthly budget caps, sales, and expenses side by side for every product—with automatic profit summaries and CSV exports.',
    outcome: 'See what makes money before the end of the quarter.',
  },
  {
    index: '05.',
    problem: 'Nobody remembers who owns a website, domain, or codebase',
    solution:
      'One ownership register connects every live website, repository link, security check, and hosting site under one roof.',
    outcome: 'Protect your company assets when staff or vendors change.',
  },
  {
    index: '06.',
    problem: 'No clear history of who approved or changed something',
    solution:
      'Every status move, approval, budget edit, and client setup creates a timestamped entry in your activity log.',
    outcome: 'Clean records ready for partners, accountants, or buyers.',
  },
];

interface RoleGuide {
  id: string;
  label: string;
  headline: string;
  summary: string;
  howTo: { step: string; detail: string }[];
}

const ROLE_GUIDES: RoleGuide[] = [
  {
    id: 'owners',
    label: 'Owners & Partners',
    headline: 'Run the whole portfolio without chasing daily status messages',
    summary:
      'Start on your role dashboard to review open approvals, see flagged items, approve budgets, and co-sign major decisions together.',
    howTo: [
      {
        step: 'Open My Role Dashboard',
        detail: 'Check pending approvals, active budgets, and any products needing attention.',
      },
      {
        step: 'Approve or hold releases',
        detail: 'Open Release Approvals to confirm checklists before moving a project to Production.',
      },
      {
        step: 'Co-sign key decisions',
        detail: 'Record partner sign-offs inside Budgets & Decisions so nothing relies on buried texts.',
      },
    ],
  },
  {
    id: 'onboarding',
    label: 'Onboarding Leads',
    headline: 'Set up new clients with the exact tools and checklist they need',
    summary:
      'Invite external clients using their work email, pick their role, choose their modules, and preview their exact screen before they log in.',
    howTo: [
      {
        step: 'Open Onboarding & Clients',
        detail: 'Verify the linked product URL and repository for each live app.',
      },
      {
        step: 'Add the client work email',
        detail: 'Pick their product (Davi, OmniFlow, Relay Studio, or Rollero Magazine) and role.',
      },
      {
        step: 'Preview their portal',
        detail: 'Click preview to confirm they only see their assigned workspace—never internal records.',
      },
    ],
  },
  {
    id: 'ops',
    label: 'Product & Tech Teams',
    headline: 'Track live builds and open your product workspaces from one menu',
    summary:
      'Move cleanly between the software directory, Davi modules, OmniFlow dispatch console, Relay Studio campaign queue, and Rollero Magazine.',
    howTo: [
      {
        step: 'Update project milestones',
        detail: 'Open any product drawer in Software Products to update stage, platform, or blockers.',
      },
      {
        step: 'Operate live workspaces',
        detail: 'Launch OmniFlow Dispatch, Relay Studio, or Rollero Magazine directly from the sidebar.',
      },
      {
        step: 'Confirm ownership & security',
        detail: 'Check off website, domain, and license items inside IP & Security.',
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Records',
    headline: 'Keep every dollar, receipt, and change easy to explain',
    summary:
      'Record product revenue and monthly expenses directly alongside your active projects, then export spreadsheets with one click.',
    howTo: [
      {
        step: 'Log sales & expenses',
        detail: 'Add entries under Financials & P&L tagged to the exact product and category.',
      },
      {
        step: 'Compare against budget caps',
        detail: 'Spot projects drifting over their monthly plan before costs pile up.',
      },
      {
        step: 'Export your activity log',
        detail: 'Click Export CSV in the top bar for clean records for accountants or board reviews.',
      },
    ],
  },
];

const COMPETITOR_PRICING = [
  {
    tool: 'ClickUp / monday.com / Jira',
    category: 'Project tracking',
    typicalCost: '$7–$19 / user / mo',
    gap: 'Great for task lists, but no client portals, dual-partner sign-offs, or asset ownership ledger.',
  },
  {
    tool: 'Notion',
    category: 'Docs & wiki',
    typicalCost: '$10–$20 / user / mo',
    gap: 'Flexible blank pages, but you have to build and maintain approvals, P&L, and access boundaries yourself.',
  },
  {
    tool: 'Ninety.io / Bloom Growth / Trainual',
    category: 'Business OS & playbooks',
    typicalCost: '$12–$16 / user / mo or $149–$299 / mo',
    gap: 'Built for internal meetings and SOPs—not managing multiple live software apps and external client logins.',
  },
  {
    tool: 'Vanta / Drata',
    category: 'Compliance & audit logs',
    typicalCost: '$7,500–$15,000+ / year',
    gap: 'Built for enterprise SOC 2 audits; heavy and expensive for lean multi-product teams.',
  },
  {
    tool: 'Rollero OS (Target Positioning)',
    category: 'All-in-one Hub + Client Portals',
    typicalCost: '$99–$299 / mo flat (suggested)',
    gap: 'Brings projects, release approvals, budgets, ownership checks, activity logs, and client portals into one app.',
    highlight: true,
  },
];

const PROMO_SNIPPETS = [
  {
    id: 'promo-linkedin',
    channel: 'LinkedIn Launch Post',
    image: '/src/assets/images/rollero_os_scene_founder_1797657077040.jpg',
    caption:
      'Most growing businesses run out of 5 disconnected tools: one for tasks, one for approvals, one for budgets, and messy email chains for client access.\n\nWe built Rollero OS to put all of it in one calm place—live project tracking, owner sign-offs before launch, separate client portals, and simple profit reporting.\n\nWatch the 24-second walkthrough at www.rolleroassets.com/rollero-os',
  },
  {
    id: 'promo-client',
    channel: 'Instagram / Video Hook',
    image: '/src/assets/images/rollero_os_scene_client_1797657076145.jpg',
    caption:
      'Onboard a new client in 2 minutes—without ever exposing your internal company spreadsheets.\n\nWith Rollero OS, your team gets the full dashboard and your clients get their own clean portal with just their tools and checklist.\n\nSee how it works → www.rolleroassets.com/rollero-os',
  },
  {
    id: 'promo-x',
    channel: 'X / Threads Short Post',
    image: '/src/assets/images/rollero_os_scene_approval_1797657076295.jpg',
    caption:
      'Stop paying for Jira + Notion + spreadsheets + separate client portals.\n\nRollero OS combines projects, owner release approvals, budgets, domain ownership, and client logins in one workspace.\n\nTry the walkthrough: www.rolleroassets.com/rollero-os',
  },
];

const ROLLERO_OS_FAQS = [
  {
    q: 'How do I get started inside Rollero OS?',
    a: 'Sign in with your corporate email, open My Role Dashboard to see open items, and visit How-To & Help in the left sidebar anytime for step-by-step guides.',
  },
  {
    q: 'Does clicking Portal Sign In on Davi or OmniFlow send me into Rollero OS?',
    a: 'No. Clicking Portal Sign In on Davi Ecosystem, OmniFlow Dispatch, Relay Studio, or Rollero Magazine opens that product’s own standalone software workspace. Staff can switch back to Rollero OS in one click from the top bar.',
  },
  {
    q: 'How do I invite a new client safely?',
    a: 'Open Onboarding & Clients inside Rollero OS, enter the client’s work email, pick their product and role, and preview their screen before sharing access. Clients never see internal budgets or partner records.',
  },
  {
    q: 'Where do I use the animated walkthrough video and promo posts?',
    a: 'Copy or download the script from the 24-second walkthrough player above, or open Relay Studio where the "Rollero OS Launch" queue and 4 ready-to-schedule posts are already waiting.',
  },
];

export function RolleroOsPage({ onNavigatePage, onOpenPortal }: RolleroOsPageProps) {
  const [activeRoleId, setActiveRoleId] = useState<string>(ROLE_GUIDES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<string>(ROLLERO_OS_FAQS[0].q);

  const activeRole = ROLE_GUIDES.find((r) => r.id === activeRoleId) ?? ROLE_GUIDES[0];

  async function handleCopyPromo(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2200);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero — Plain language problem & promise */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="text-xs font-medium text-blue-700">
              Rollero OS · All-in-One Business &amp; Client Portal Hub
            </div>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 text-balance"
              style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', lineHeight: 1.08 }}
            >
              Run every project, approval, budget, and client login from one calm place.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-[60ch]">
              Stop juggling five disconnected apps, buried emails, and messy spreadsheets just to
              know what is live and who approved it. Rollero OS gives owners, teams, and clients one
              simple software home that keeps everyone organized and accountable.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onOpenPortal && (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Open Rollero OS</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Contact Us for a Demo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#walkthrough-video"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-700 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                <span>Watch 24s Walkthrough</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="text-xs font-medium text-slate-500">
                What Rollero OS replaces
              </div>
              <div className="divide-y divide-slate-200 text-sm">
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-slate-600">Scattered status spreadsheets</span>
                  <span className="font-medium text-slate-900">1 Live Directory</span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-slate-600">Approval emails &amp; texts</span>
                  <span className="font-medium text-slate-900">Release Checklists</span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-slate-600">Mixed-up client access</span>
                  <span className="font-medium text-slate-900">Private Client Portals</span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-slate-600">Mystery project spending</span>
                  <span className="font-medium text-slate-900">Budgets &amp; Profit View</span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-slate-600">Missing audit history</span>
                  <span className="font-medium text-slate-900">Exportable Log</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Plain-language summary strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">1 Hub</div>
            <div className="text-xs font-medium text-slate-900 mt-1">All Projects Together</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Davi, OmniFlow, Relay Studio &amp; Rollero Magazine
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">2 Logins</div>
            <div className="text-xs font-medium text-slate-900 mt-1">Staff vs. Client Access</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Clients only see their assigned workspace
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">100%</div>
            <div className="text-xs font-medium text-slate-900 mt-1">Tracked Approvals</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Every change stamped with who and when
            </div>
          </div>
          <div className="p-5">
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">$0 Extra</div>
            <div className="text-xs font-medium text-slate-900 mt-1">CSV Reports Anytime</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Your records stay ready for accountants
            </div>
          </div>
        </div>
      </section>

      {/* 2. Animated Video Walkthrough Showcase */}
      <section
        id="walkthrough-video"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5 scroll-mt-24"
      >
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-blue-700">Animated Walkthrough</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
            Watch how a real team uses Rollero OS in 24 seconds
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            Play the guided walkthrough below, turn on Read Aloud for voiceover, or copy the ready-to-use
            script into Relay Studio to promote Rollero OS on social media.
          </p>
        </div>

        <RolleroOsWalkthroughPlayer
          onOpenRelayStudio={() => onNavigatePage('relay-studio')}
        />
      </section>

      {/* 3. Problems Solved — Plain language */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl pb-5 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">Problems We Solve</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
            Six everyday business headaches—fixed in plain English
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {PROBLEMS_SOLVED.map((item) => (
            <article
              key={item.index}
              className="bg-white border border-slate-200 rounded-lg p-6 sm:p-7 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="text-xs font-medium text-blue-700">{item.index} The Problem</div>
                <h3 className="font-display text-lg font-semibold text-slate-900 mt-1">
                  {item.problem}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-3">
                  <span className="font-semibold text-slate-900">How Rollero OS solves it: </span>
                  {item.solution}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200 text-xs font-medium text-slate-800">
                Result: {item.outcome}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. What You Can Do With Rollero OS (and How) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-5 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">Step-by-Step Guide</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
            What you can do with Rollero OS—and how
          </h2>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-md w-fit">
          {ROLE_GUIDES.map((role) => {
            const selected = role.id === activeRole.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setActiveRoleId(role.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {role.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <div className="text-xs font-medium text-blue-700">{activeRole.label}</div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1.5 text-balance">
              {activeRole.headline}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">{activeRole.summary}</p>
            {onOpenPortal && (
              <button
                type="button"
                onClick={onOpenPortal}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
              >
                <span>Try This Inside Rollero OS</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-8">
            {activeRole.howTo.map((item, idx) => (
              <div key={item.step} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums mt-0.5">
                  0{idx + 1}.
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{item.step}</div>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Market Comparison & Pricing Benchmarks */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl pb-5 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">Market Pricing Comparison</div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5 text-balance">
            How Rollero OS compares to stitching separate tools together
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Public competitor pricing benchmarks (2025–2026) vs. consolidating projects, approvals,
            finances, and client portals into one workspace.
          </p>
        </div>

        <div className="mt-6 bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[680px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
              <tr>
                <th className="py-3.5 px-5">Software Option</th>
                <th className="py-3.5 px-5">Primary Focus</th>
                <th className="py-3.5 px-5">Typical Pricing</th>
                <th className="py-3.5 px-5">What’s Missing or Included</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {COMPETITOR_PRICING.map((row) => (
                <tr key={row.tool} className={row.highlight ? 'bg-blue-50/60' : 'bg-white'}>
                  <td className="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">
                    {row.tool}
                  </td>
                  <td className="py-4 px-5 text-slate-600 whitespace-nowrap">{row.category}</td>
                  <td className="py-4 px-5 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {row.typicalCost}
                  </td>
                  <td className="py-4 px-5 text-slate-600 leading-relaxed">{row.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Relay Studio Ready-to-Post Marketing Kit */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-blue-700">Marketing Kit for Relay Studio</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
              Ready-to-post launch copy to promote Rollero OS
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('relay-studio')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Relay Studio</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PROMO_SNIPPETS.map((item) => {
            const copied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={`${item.channel} visual for Rollero OS`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500">{item.channel}</div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line mt-2">
                      {item.caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyPromo(item.id, item.caption)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? 'Copied for Relay Studio' : 'Copy Post Caption'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 7. How-To & Help FAQ */}
      <section
        id="help-and-faq"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>How-To &amp; Help</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1.5">
              Quick answers before you jump in
            </h2>
          </div>
          {onOpenPortal && (
            <button
              type="button"
              onClick={onOpenPortal}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap cursor-pointer"
            >
              Open Full Help Center inside Rollero OS →
            </button>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {ROLLERO_OS_FAQS.map((item) => {
            const isOpen = openFaq === item.q;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? '' : item.q)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {isOpen && (
                  <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed max-w-[76ch]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Bottom Conversion Block */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-lg p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Ready to replace messy spreadsheets with one simple workspace?
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Reach out for a quick walkthrough or sign in directly if your corporate email is
              already set up.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigatePage('contact')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-md whitespace-nowrap cursor-pointer"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            {onOpenPortal && (
              <button
                type="button"
                onClick={onOpenPortal}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white border border-slate-600 hover:bg-slate-800 rounded-md whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Portal Sign In</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
