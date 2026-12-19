import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
} from 'lucide-react';
import { GovernanceModuleId } from '../types/governance';
import { MarketingPageId } from '../utils/domainRouting';

interface HelpAndHowToModuleProps {
  onNavigateModule: (module: GovernanceModuleId) => void;
  onOpenPublicSite: (page?: MarketingPageId) => void;
  onOpenStandaloneProduct?: (
    product: 'davi-ecosystem' | 'omni-flow' | 'relay-studio' | 'rollero-news'
  ) => void;
}

interface QuickStartStep {
  step: string;
  title: string;
  detail: string;
  ctaLabel: string;
  targetModule: GovernanceModuleId;
}

interface ModuleGuide {
  id: GovernanceModuleId;
  name: string;
  purpose: string;
  howTo: string[];
  whoUsesIt: string;
}

interface FaqItem {
  question: string;
  answer: string;
  category: 'Access & Logins' | 'Client Setup' | 'Products' | 'Reports & Records';
}

const QUICK_START_STEPS: QuickStartStep[] = [
  {
    step: '01',
    title: 'Check your daily role dashboard',
    detail:
      'Review pending release approvals, monthly budget totals, and any items flagged for partner attention.',
    ctaLabel: 'Open Dashboard',
    targetModule: 'overview',
  },
  {
    step: '02',
    title: 'Verify live product links & repositories',
    detail:
      'Confirm each connected app (Davi Ecosystem, OmniFlow, Relay Studio, and Rollero Magazine) points to the right site and codebase.',
    ctaLabel: 'Open Onboarding',
    targetModule: 'client-onboarding',
  },
  {
    step: '03',
    title: 'Approve releases with a checklist',
    detail:
      'Before moving any product to Production, verify IP ownership, security checks, and partner sign-off.',
    ctaLabel: 'Open Approvals',
    targetModule: 'stage-gates',
  },
  {
    step: '04',
    title: 'Onboard clients with separate logins',
    detail:
      'Invite external clients using their work email and preview their exact workspace screen before they log in.',
    ctaLabel: 'Manage Clients',
    targetModule: 'client-onboarding',
  },
];

const MODULE_GUIDES: ModuleGuide[] = [
  {
    id: 'overview',
    name: 'My Role Dashboard',
    purpose:
      'Your home screen inside Rollero OS. Shows the numbers and tasks that matter most to your selected role.',
    howTo: [
      'Use the Role View selector in the bottom-left sidebar to switch between Managing Partner, Onboarding Lead, Engineering Ops, or Finance views.',
      'Click any project row or attention item to open its full detail drawer on the right.',
      'Click the quick action buttons to jump straight to Release Approvals or Onboarding.',
    ],
    whoUsesIt: 'All staff members',
  },
  {
    id: 'client-onboarding',
    name: 'Onboarding & Clients',
    purpose:
      'Manage internal staff seats, live software connections, and external client portals from one place.',
    howTo: [
      'Add a client work email, pick their product (Davi, OmniFlow, Relay Studio, or Rollero Magazine), and assign their role.',
      'Choose which modules that client is allowed to see and enter their unit allocation if applicable.',
      'Click Preview Client Portal to inspect their exact screen before inviting them to sign in.',
    ],
    whoUsesIt: 'Onboarding Leads & Managing Partners',
  },
  {
    id: 'portfolio',
    name: 'Software Products',
    purpose:
      'A single directory of every software product the company builds, operates, or licenses.',
    howTo: [
      'Filter products by stage (Seed, Alpha, Beta, Production, Maintenance) to see what is live vs. in progress.',
      'Click any row to update target platforms, staging links, monthly budget, blockers, or milestone dates.',
      'Use Export CSV in the top bar anytime to download a clean spreadsheet of the directory.',
    ],
    whoUsesIt: 'Owners & Product Teams',
  },
  {
    id: 'stage-gates',
    name: 'Release Approvals',
    purpose:
      'Prevents unfinished products from going live before required checks and owner approvals are complete.',
    howTo: [
      'Submit a stage move request with a short reason explaining what is ready.',
      'Confirm every required checklist item (IP assignment, security review, build verified) before approving.',
      'Approve or send back with remediation notes—every decision is stamped in the Activity Log.',
    ],
    whoUsesIt: 'Managing Partners & Engineering Ops',
  },
  {
    id: 'shared-platforms',
    name: 'Shared Tech & Davi',
    purpose:
      'Track the six Davi Ecosystem modules and verify which products share core infrastructure.',
    howTo: [
      'Toggle each product’s OmniFlow alignment status once verified.',
      'Update Davi module scope, stage, compliance check, and lead owner as features ship.',
      'To open Davi as its own software (outside the Rollero OS sidebar), use the Launch Standalone Software button below.',
    ],
    whoUsesIt: 'Engineering Ops & Onboarding Leads',
  },
  {
    id: 'omni-flow',
    name: 'OmniFlow Dispatch',
    purpose:
      'Operate the dispatch telemetry console, safety guardrails, and human supervisor escalations.',
    howTo: [
      'Watch incoming fleet jobs and verify hard safety stops (HOS limits, gross weight, Critical SOS).',
      'Open any escalated job to approve a Weather Bypass, 3PL Swap, or Emergency Dispatch action.',
      'Review the dispatch audit trace for every automated and supervisor-approved decision.',
    ],
    whoUsesIt: 'Operations & Supervisors',
  },
  {
    id: 'relay-studio',
    name: 'Relay Studio',
    purpose:
      'Plan, draft, and schedule social media marketing campaigns—including the Rollero OS launch kit.',
    howTo: [
      'Open Autopilot Agent to generate a campaign batch based on your weekly goal and cadence.',
      'Check Evergreen Queues to pause or resume recurring campaign topics like Rollero OS Launch.',
      'Edit drafts inside Post Studio & Calendar, then approve posts to mark them Published.',
    ],
    whoUsesIt: 'Marketing & Brand Leads',
  },
  {
    id: 'rollero-news',
    name: 'Rollero Magazine',
    purpose:
      'Oversee the publication site, editorial access permissions, and contributor or reader accounts.',
    howTo: [
      'Check connection status and provisioned reader counts from the top banner.',
      'Use Onboarding & Clients to grant Contributor or Subscriber access to specific emails.',
      'Launch the public magazine view to read live quarterly features and archives.',
    ],
    whoUsesIt: 'Editorial & Onboarding Leads',
  },
  {
    id: 'ip-compliance',
    name: 'IP & Security',
    purpose:
      'Keep clear proof of who owns every codebase, domain name, and software license.',
    howTo: [
      'Toggle IP assignment, domain custody, and open-source license checks for each entity.',
      'Open the Charter modal anytime to review company governance requirements.',
      'Preview public product landing pages directly to verify branding and links.',
    ],
    whoUsesIt: 'Partners & Compliance Leads',
  },
  {
    id: 'capital-partners',
    name: 'Budgets & Decisions',
    purpose:
      'Set monthly spending caps per product and record dual-partner sign-offs on major decisions.',
    howTo: [
      'Adjust any product’s monthly budget cap and save directly to the live register.',
      'Propose a formal resolution with dollar impact and summary notes.',
      'Collect both managing partner signatures to ratify decisions into permanent records.',
    ],
    whoUsesIt: 'Managing Partners',
  },
  {
    id: 'financials',
    name: 'Financials & P&L',
    purpose:
      'Track product revenue and monthly operating expenses to see real profit per software asset.',
    howTo: [
      'Add a Sale or Expense entry tagged to the product, category, and month (YYYY-MM).',
      'Review gross margin and budget variance across all active products.',
      'Export statement CSV files anytime for your bookkeeper or CPA.',
    ],
    whoUsesIt: 'Finance & Managing Partners',
  },
  {
    id: 'audit-trail',
    name: 'Activity Log',
    purpose:
      'Chronological history of every approval, budget edit, compliance toggle, and client change.',
    howTo: [
      'Scan recent events to confirm who changed a record and when.',
      'Click Export CSV to share a clean diligence packet with partners or accountants.',
    ],
    whoUsesIt: 'All Partners & Auditors',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Access & Logins',
    question: 'Why does clicking Portal Sign In on Davi open Davi instead of Rollero OS?',
    answer:
      'Each product landing page (Davi Ecosystem, OmniFlow, Relay Studio, and Rollero Magazine) now launches directly into that product’s own standalone software workspace—without dumping you into the Rollero OS admin sidebar. Staff can always click "Switch to Rollero OS" in the thin top bar whenever they want to return to portfolio governance.',
  },
  {
    category: 'Access & Logins',
    question: 'Can clients ever see internal budgets, partner notes, or other companies’ data?',
    answer:
      'No. Clients sign in at Level 2 and only see the single product workspace, modules, and organization assigned to their work email during onboarding.',
  },
  {
    category: 'Client Setup',
    question: 'How do I give a new client access to Davi, OmniFlow, Relay Studio, or Rollero Magazine?',
    answer:
      'Go to Onboarding & Clients, enter the client’s work email, choose their product and role, select enabled modules, and save. When the client visits that product’s Portal Sign In screen and selects "Create Password (First-Time Activation)", they verify their email and land right in their assigned software.',
  },
  {
    category: 'Products',
    question: 'Where are the Rollero OS marketing posts and walkthrough script?',
    answer:
      'Open Relay Studio inside the dashboard (or as a standalone app) to view the ready-to-schedule "Rollero OS Launch" evergreen queue and 4 pre-loaded promo posts. You can also play, copy, or download the 24-second walkthrough script on the public Rollero OS page.',
  },
  {
    category: 'Reports & Records',
    question: 'How do I export a backup spreadsheet for accounting or partner meetings?',
    answer:
      'Click "Export CSV" in the top bar for the full Portfolio Register, use Financials & P&L for profit statements, or open Activity Log to export the timestamped change history.',
  },
  {
    category: 'Reports & Records',
    question: 'Where do I update corporate phone and email details on Contact Us?',
    answer:
      'The Contact Us page is live with clean "being published shortly" placeholders and a working inquiry form. Once you share your official corporate email and phone number, they can be published immediately on that page and in client help prompts.',
  },
];

export function HelpAndHowToModule({
  onNavigateModule,
  onOpenPublicSite,
  onOpenStandaloneProduct,
}: HelpAndHowToModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<string>(FAQ_ITEMS[0].question);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredGuides = useMemo(() => {
    if (!normalizedQuery) return MODULE_GUIDES;
    return MODULE_GUIDES.filter(
      (g) =>
        g.name.toLowerCase().includes(normalizedQuery) ||
        g.purpose.toLowerCase().includes(normalizedQuery) ||
        g.whoUsesIt.toLowerCase().includes(normalizedQuery) ||
        g.howTo.some((step) => step.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const filteredFaqs = useMemo(() => {
    if (!normalizedQuery) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (f) =>
        f.question.toLowerCase().includes(normalizedQuery) ||
        f.answer.toLowerCase().includes(normalizedQuery) ||
        f.category.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  return (
    <div className="space-y-8">
      {/* Intro & Search */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>How-To &amp; Help Center</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mt-1.5 text-balance">
            Plain-English guides for running Rollero OS and launching every product
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Search below to learn how any dashboard screen works, how to invite clients, or how to
            jump straight into a standalone software workspace.
          </p>
        </div>

        <div className="w-full lg:w-[320px] shrink-0">
          <label htmlFor="help-search-input" className="sr-only">
            Search help guides and frequently asked questions
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="help-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides, Davi, CSV, login..."
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
            />
          </div>
        </div>
      </section>

      {/* Quick Start Checklist */}
      {!normalizedQuery && (
        <section className="space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            First 4 steps for new team members
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {QUICK_START_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                    Step {item.step}
                  </div>
                  <div className="font-display text-sm font-semibold text-slate-900 mt-1.5">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{item.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateModule(item.targetModule)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Standalone Product Launch Shortcuts */}
      {onOpenStandaloneProduct && !normalizedQuery && (
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="pb-4 border-b border-slate-200">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Open a standalone product app (outside the Rollero OS sidebar)
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Launch any software product directly in its own dedicated workspace view—the same way
              its landing page button does.
            </p>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { id: 'davi-ecosystem' as const, label: 'Davi Ecosystem', sub: 'Property ops software' },
              { id: 'omni-flow' as const, label: 'OmniFlow Dispatch', sub: 'Dispatch & guardrails' },
              { id: 'relay-studio' as const, label: 'Relay Studio', sub: 'Marketing & promo queue' },
              { id: 'rollero-news' as const, label: 'Rollero Magazine', sub: 'Editorial & reader app' },
            ].map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => onOpenStandaloneProduct(prod.id)}
                className="text-left p-4 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 rounded-md transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-900">
                  <span>{prod.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                </div>
                <div className="text-xs text-slate-500 mt-1">{prod.sub}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Module-by-Module Guides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-slate-900">
            How every section of Rollero OS works ({filteredGuides.length})
          </h3>
        </div>
        {filteredGuides.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-6 text-sm text-slate-600">
            No module guides match “{searchQuery}”. Try searching for “client”, “approval”,
            “budget”, or “Davi”.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGuides.map((guide) => (
              <article
                key={guide.id}
                className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-semibold text-slate-900">
                      {guide.name}
                    </h4>
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">
                      {guide.whoUsesIt}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{guide.purpose}</p>
                  <ol className="mt-3 space-y-1.5 list-decimal list-inside text-xs text-slate-700 leading-relaxed">
                    {guide.howTo.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateModule(guide.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 w-fit cursor-pointer"
                >
                  <span>Go to {guide.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Common Questions (FAQ) */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Frequently asked questions ({filteredFaqs.length})
          </h3>
        </div>
        {filteredFaqs.length === 0 ? (
          <div className="p-6 text-sm text-slate-600">
            No FAQ entries match “{searchQuery}”.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaq === faq.question;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? '' : faq.question)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div>
                      <div className="text-[11px] font-medium text-blue-700">{faq.category}</div>
                      <div className="text-sm font-medium text-slate-900 mt-0.5">{faq.question}</div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-xs text-slate-600 leading-relaxed max-w-[78ch]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Optional Phone & SMS Support Roadmap */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Customer Support Messaging &amp; Optional Phone / SMS Setup
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Right now, the floating <strong>Support</strong> button is live across the website,
              Rollero OS, and Davi portals at zero cost while testing continues and pricing is still
              being finalized.
            </p>
          </div>
          <span className="text-xs font-medium text-blue-700 whitespace-nowrap">
            In-App Live · SMS Optional
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 leading-relaxed">
          <div className="p-4 border border-slate-200 rounded-md space-y-1">
            <div className="font-semibold text-slate-900">Now: Free In-App Support</div>
            <p>
              Instant answers for common questions. Harborview tenant and manager notes route live
              to Firestore; public visitor notes save with a reference ID.
            </p>
          </div>
          <div className="p-4 border border-slate-200 rounded-md space-y-1">
            <div className="font-semibold text-slate-900">Testing SMS: Textbee.dev</div>
            <p>
              Free tier up to 300 SMS/month using an Android phone and SIM you already own. Useful
              for internal testing before paying carrier fees.
            </p>
          </div>
          <div className="p-4 border border-slate-200 rounded-md space-y-1">
            <div className="font-semibold text-slate-900">Production Line (Later)</div>
            <p>
              Connect SignalWire (~$0.50/mo) or Telnyx (~$1.00/mo) plus US A2P 10DLC registration
              (~$15/mo campaign) once pricing and sales launch.
            </p>
          </div>
        </div>
      </section>

      {/* Need More Help */}
      <section className="bg-slate-900 text-white rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold">Still stuck or need onboarding help?</h3>
          <p className="text-xs text-slate-300 mt-1">
            Visit the Contact Us page to leave a question or early-access note, or watch the
            24-second Rollero OS walkthrough on the public product page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenPublicSite('rollero-os')}
            className="px-4 py-2 text-xs font-medium text-white border border-slate-600 hover:bg-slate-800 rounded-md whitespace-nowrap cursor-pointer"
          >
            Watch Walkthrough
          </button>
          <button
            type="button"
            onClick={() => onOpenPublicSite('contact')}
            className="px-4 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-md whitespace-nowrap cursor-pointer"
          >
            Contact Support
          </button>
        </div>
      </section>
    </div>
  );
}
