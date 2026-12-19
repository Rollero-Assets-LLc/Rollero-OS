import {
  AuditEvent,
  ClientRoleKey,
  ClientRoleProfile,
  DaviSubmodule,
  FinancialCategory,
  FinancialEntry,
  LifecycleStage,
  PartnerResolution,
  PlatformTarget,
  PortfolioEntity,
  StaffRoleKey,
  StaffRoleProfile,
  StageGateRequest,
  StagingEnvironment,
} from '../types/governance';

export const CHARTER_PDF_PATH =
  '/assets/aistudio/ROLLERO_Assets_LLC_-_Master_Governance_Package_5de81d44.pdf';

export const DAVI_APP_URL = 'https://daviecosystem.rolleroassets.com';
export const DAVI_REPO_URL = 'https://github.com/cristian80207-boop/Davi-Ai-Portfolio-Ecosystem';
export const ROLLERO_NEWS_ASSET_ID = 'NEWS-001';
export const ROLLERO_NEWS_ASSET_NAME = 'RolleroNews (Rollero Magazine)';
export const ROLLERO_NEWS_REPO_URL = 'https://github.com/cristian80207-boop/rollero-magazine';
export const OMNIFLOW_ASSET_ID = 'ENT-004';
export const OMNIFLOW_ASSET_NAME = 'OmniFlow Dispatch';
export const OMNIFLOW_APP_URL = 'https://omniflow.rolleroassets.com';
export const OMNIFLOW_REPO_URL = 'https://github.com/cristian80207-boop/OmniFlow';
export const RELAY_STUDIO_ASSET_ID = 'ENT-003';
export const RELAY_STUDIO_ASSET_NAME = 'Relay Studio (HivePilot)';
export const RELAY_STUDIO_APP_URL = 'https://relaystudio.rolleroassets.com';
export const RELAY_STUDIO_REPO_URL = 'https://github.com/cristian80207-boop/RelayStudio';

export interface OverseenSubmoduleSpec {
  id: string;
  name: string;
  scope: string;
}

export const ROLLERO_NEWS_SUBMODULES: OverseenSubmoduleSpec[] = [
  {
    id: 'NEWS-CURRENT',
    name: 'Current Issue & Cover Features',
    scope: 'Quarterly broadsheet lead stories and full-length infrastructure/AI feature essays.',
  },
  {
    id: 'NEWS-AI',
    name: 'AI & Computing Reports',
    scope: 'Regional dispatches from Palo Alto, Europe & Nordics, and Asia-Pacific AI hubs.',
  },
  {
    id: 'NEWS-DISPATCH',
    name: 'Department Index & Dispatches',
    scope: 'Searchable cross-department essay archive and saved Reading List workflow.',
  },
  {
    id: 'NEWS-ARCHIVE',
    name: 'Quarterly Print & Monograph Archive',
    scope: 'Back issues (Vol. IV No. 09–12), Zurich print specifications, and Dispatch preferences.',
  },
  {
    id: 'NEWS-EDITORIAL',
    name: "Editor's Essay & Publishing Desk",
    scope: 'Authoring and publishing Editor’s Essays across quarterly print & digital editions.',
  },
];

export const OMNIFLOW_SUBMODULES: OverseenSubmoduleSpec[] = [
  {
    id: 'OMNI-PIPELINE',
    name: 'Agent Telemetry & Dispatch Pipeline',
    scope: 'Live fleet telemetry intake, autonomous route sequencing, and confidence scoring.',
  },
  {
    id: 'OMNI-GUARDRAILS',
    name: 'Deterministic Safety Barriers',
    scope: 'Hard gates for Critical SOS, DOT HOS (<45m), Gross Weight (>80k lbs), and VIP SLAs.',
  },
  {
    id: 'OMNI-ESCALATIONS',
    name: 'Supervisor Escalation Queue',
    scope: 'Human-in-the-loop remediation for frozen units (Weather Bypass, 3PL Swap, Emergency Dispatch).',
  },
  {
    id: 'OMNI-AUDIT',
    name: 'Dispatch Governance Audit Log',
    scope: 'Immutable timestamped record of autonomous optimizations, freezes, and supervisor actions.',
  },
];

export const RELAY_STUDIO_SUBMODULES: OverseenSubmoduleSpec[] = [
  {
    id: 'RELAY-AUTOPILOT',
    name: 'Autonomous Social Strategy Agent',
    scope: 'Cadence-driven autonomous campaign generation tuned to brand voice and target audience.',
  },
  {
    id: 'RELAY-CATEGORIES',
    name: 'Evergreen Content Categories',
    scope: 'FIFO/Shuffle recurring content queues with weekly publishing targets and pause controls.',
  },
  {
    id: 'RELAY-COMPOSER',
    name: 'Multi-Platform Post Studio',
    scope: 'Platform-tailored post variants across LinkedIn, X, Instagram, Facebook, Threads, and TikTok.',
  },
  {
    id: 'RELAY-CALENDAR',
    name: 'Schedule & Release Queue',
    scope: 'Automated weekly publishing time slots and draft-to-scheduled promotion approvals.',
  },
  {
    id: 'RELAY-PROFILES',
    name: 'Connected Social Profiles',
    scope: 'Channel handle health, follower metrics, engagement rate telemetry, and posting windows.',
  },
];

export const ACTIVE_LIFECYCLE_STAGES: LifecycleStage[] = [
  'Seed / Charter',
  'Alpha / Build',
  'Beta / Pilot',
  'Production',
  'Maintenance',
];

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  ...ACTIVE_LIFECYCLE_STAGES,
  'Cancelled / Archived',
];

export const TARGET_PLATFORMS: PlatformTarget[] = [
  'Web',
  'Web / iOS',
  'Web / iOS / Android',
  'Cloud API / SDK',
  'Desktop / Edge',
];

export const STAGING_ENVIRONMENTS: StagingEnvironment[] = [
  'Local / Dev',
  'Preview / Staging',
  'Beta Channel',
  'Live Production',
];

export const EXTERNAL_PLATFORM_OPTIONS: string[] = [
  'GitHub',
  'Firebase Hosting',
  'Google Cloud Run',
  'Apple TestFlight',
  'Google Play Internal',
  'Vercel',
  'AWS / EKS',
  'Sentry',
  'Linear',
  'Docker Registry',
];

export const GOVERNANCE_MODULE_SPECS = [
  {
    id: 'overview' as const,
    title: '01. Executive Portfolio Command',
    mechanism: 'Portfolio-wide stage distribution & immediate partner attention queue',
    outcome: 'Gives managing partners instant visibility into all 4 active projects without chasing engineering updates.',
  },
  {
    id: 'portfolio' as const,
    title: '02. Entity & Lifecycle Registry',
    mechanism: 'Standardized ENT-001 to ENT-004 ledger with Web/iOS target tracking and inspection drawers',
    outcome: 'Maintains continuity and single-source ownership across active platforms at every maturity level.',
  },
  {
    id: 'stage-gates' as const,
    title: '03. Stage-Gate Release Governance',
    mechanism: 'Mandatory pre-promotion checklists (IP assignment, security audit, orchestration readiness)',
    outcome: 'Prevents premature production launches across Web, iOS, and API channels without owner sign-off.',
  },
  {
    id: 'shared-platforms' as const,
    title: '04. Shared Infrastructure & Ecosystem Matrix',
    mechanism: 'Dependency mapping for OmniFlow (ENT-004), Rollero OS standards, and the 6-module Davi Ecosystem',
    outcome: 'Stops core workflow changes from breaking connected applications and external client integrations.',
  },
  {
    id: 'ip-compliance' as const,
    title: '05. IP Assignment & Legal Custody',
    mechanism: 'Section 1.2 & 3.1 verification tracking for codebases, domains, algorithms, and OSS licenses',
    outcome: 'Guarantees every active software asset remains cleanly vested under ROLLERO Assets LLC control.',
  },
  {
    id: 'capital-partners' as const,
    title: '06. Capital Allocation & Partner Resolutions',
    mechanism: 'Monthly R&D burn caps per project and dual-partner resolution ratification (Section 2.1)',
    outcome: 'Aligns capital deployment with development stage and enforces joint managing partner governance.',
  },
  {
    id: 'financials' as const,
    title: '07. Post-Launch Financials & Analytics',
    mechanism: 'Per-product sales & expense ledger generating GAAP-style P&L statements and margin analytics',
    outcome: 'Tracks launched product revenue, gross margins, and budget variance across production systems.',
  },
  {
    id: 'client-onboarding' as const,
    title: '08. Client Onboarding & Overseen Assets',
    mechanism: 'Level 1 staff roster (including @rolleroassets.com beta seats), external product links starting with Davi, and Level 2 client role provisioning',
    outcome: 'Connects live software products to Rollero OS and assigns role-tailored client dashboards at onboarding.',
  },
  {
    id: 'audit-trail' as const,
    title: '09. Immutable Governance Audit Trail',
    mechanism: 'Chronological, exportable ledger of every gate approval, IP verification, and budget change',
    outcome: 'Produces institutional-grade diligence records for partners, auditors, and future acquirers.',
  },
];

export const STAFF_ROLE_PROFILES: Record<StaffRoleKey, StaffRoleProfile> = {
  'managing-partner': {
    key: 'managing-partner',
    title: 'Managing Partner / Executive',
    shortLabel: 'Managing Partner',
    description:
      'Portfolio-wide oversight across Davi Ecosystem, ClarityStem, HivePilot, and OmniFlow, plus stage-gate sign-off and dual-partner resolutions.',
    primaryModules: ['overview', 'portfolio', 'stage-gates', 'capital-partners', 'financials', 'audit-trail'],
    defaultDuties: [
      'Approve Beta-to-Production stage-gate promotions',
      'Co-sign Section 2.1 capital and operating resolutions',
      'Review monthly portfolio burn and post-launch SaaS margins',
      'Oversee Section 3.1 IP custody and standing exceptions',
    ],
    primaryActionModule: 'stage-gates',
    primaryActionLabel: 'Review Stage-Gate Queue',
  },
  'onboarding-lead': {
    key: 'onboarding-lead',
    title: 'Client Onboarding & Asset Lead',
    shortLabel: 'Onboarding Lead',
    description:
      'Connects overseen software assets (starting with Davi Ecosystem) and provisions Level 2 client workspaces based on each user’s role and duties.',
    primaryModules: ['overview', 'client-onboarding', 'shared-platforms', 'portfolio'],
    defaultDuties: [
      'Link live Davi Ecosystem repository, project ID, and production URL',
      'Provision client user emails and assign role-based software dashboards',
      'Verify enabled Davi modules (DAVI-01 to DAVI-06) and unit allocations during onboarding',
      'Run beta walkthroughs via belinda@rolleroassets.com and client preview portals',
    ],
    primaryActionModule: 'client-onboarding',
    primaryActionLabel: 'Open Onboarding & Assets',
  },
  'engineering-ops': {
    key: 'engineering-ops',
    title: 'Engineering & Platform Operations',
    shortLabel: 'Engineering Ops',
    description:
      'Maintains shared OmniFlow AI workflow orchestration, Rollero OS platform security standards, ClarityStem & HivePilot releases, and Davi module health.',
    primaryModules: ['overview', 'shared-platforms', 'stage-gates', 'client-onboarding'],
    defaultDuties: [
      'Maintain OmniFlow (ENT-004) alignment across internal apps and client healthcare, legal & education platforms',
      'Verify Web, iOS, and Cloud Run staging deployments across ClarityStem, HivePilot, and Davi',
      'Monitor Davi submodule readiness (DAVI-01 through DAVI-06) and sync health',
      'Resolve pre-production technical and security integration blockers',
    ],
    primaryActionModule: 'shared-platforms',
    primaryActionLabel: 'Inspect Shared Platforms',
  },
  'finance-compliance': {
    key: 'finance-compliance',
    title: 'Finance, IP & Compliance Officer',
    shortLabel: 'Finance & Compliance',
    description:
      'Audits monthly SaaS sales/expenses, Section 3.1 IP & domain custody, municipal/regulatory mapping, and immutable governance logs.',
    primaryModules: ['overview', 'financials', 'ip-compliance', 'audit-trail'],
    defaultDuties: [
      'Record monthly subscription revenue, licensing, and AI inference expenses',
      'Verify IP assignment, registrar DNS custody, and OSS license audits',
      'Track budget variance against monthly divisional caps',
      'Export CSV audit trails for diligence and compliance reviews',
    ],
    primaryActionModule: 'financials',
    primaryActionLabel: 'Open Financials & P&L',
  },
};

export const DAVI_CLIENT_ROLE_PROFILES: Record<
  | 'portfolio-owner'
  | 'property-manager'
  | 'compliance-finance'
  | 'maintenance-ops'
  | 'tenant-resident',
  ClientRoleProfile
> = {
  'portfolio-owner': {
    key: 'portfolio-owner',
    title: 'Portfolio Owner / Principal',
    shortLabel: 'Portfolio Owner',
    description:
      'Executive portfolio view inside Davi AI Portfolio Ecosystem focused on yield performance, owner financials, and portfolio-wide compliance standing.',
    defaultModules: ['DAVI-01', 'DAVI-02', 'DAVI-03'],
    defaultDuties: [
      'Monitor portfolio NOI, yield modeling, and occupancy trends across properties',
      'Approve monthly financial statements and capital reserve allocations',
      'Review autonomous municipal ordinance compliance posture across jurisdictions',
      'Track owner reporting cadence and asset valuation summaries',
    ],
    focusWorkflows: [
      {
        title: 'Autonomous Yield & Asset Performance',
        detail: 'Real-time portfolio yield optimization and reserve forecasting via DAVI-01.',
        metricLabel: 'Yield & NOI Command',
      },
      {
        title: 'Owner Statements & Accounting Close',
        detail: 'Automated monthly owner packets and rent roll reconciliation via DAVI-03.',
        metricLabel: 'Close & Reporting',
      },
      {
        title: 'Jurisdictional Compliance Posture',
        detail: 'Continuous ordinance tracking across active municipal districts via DAVI-02.',
        metricLabel: 'Compliance Coverage',
      },
    ],
  },
  'property-manager': {
    key: 'property-manager',
    title: 'Regional / Property Manager',
    shortLabel: 'Property Manager',
    description:
      'Day-to-day leasing velocity, AI tenant screening, lease drafting, maintenance escalations, and resident communications.',
    defaultModules: ['DAVI-01', 'DAVI-04', 'DAVI-05', 'DAVI-06'],
    defaultDuties: [
      'Review AI-screened applicant packets and approve qualified lease agreements',
      'Track upcoming lease expirations, renewals, and vacancy syndication channels',
      'Oversee work-order SLAs and escalated resident communications',
      'Coordinate unit turn schedules between leasing and field maintenance',
    ],
    focusWorkflows: [
      {
        title: 'AI Leasing & Screening Pipeline',
        detail: 'Automated applicant verification, fraud checks, and lease generation via DAVI-04.',
        metricLabel: 'Leasing Velocity',
      },
      {
        title: 'Resident Experience & Renewals',
        detail: '24/7 autonomous resident triage, notices, and renewal workflows via DAVI-06.',
        metricLabel: 'Resident Satisfaction',
      },
      {
        title: 'Unit Turn & Vendor Coordination',
        detail: 'Preventive inspection and vendor dispatch oversight via DAVI-05.',
        metricLabel: 'Turn Readiness',
      },
    ],
  },
  'compliance-finance': {
    key: 'compliance-finance',
    title: 'Compliance & Accounting Officer',
    shortLabel: 'Compliance & Finance',
    description:
      'Focused on regulatory adherence, fair-housing audit trails, trust accounting, rent roll reconciliation, and financial controls.',
    defaultModules: ['DAVI-02', 'DAVI-03'],
    defaultDuties: [
      'Audit automated municipal notice templates and statutory deadline logs',
      'Reconcile trust accounts, security deposits, and monthly rent rolls',
      'Verify screening and lease compliance records prior to audit windows',
      'Export fiscal ledgers and tax-ready property schedules',
    ],
    focusWorkflows: [
      {
        title: 'Regulatory & Municipal Ordinance Audit',
        detail: 'Automated statutory checks and timestamped audit logs via DAVI-02.',
        metricLabel: 'Zero-Violation Checks',
      },
      {
        title: 'Automated Ledger & Trust Reconciliation',
        detail: 'Continuous bank-to-rent-roll matching and variance alerts via DAVI-03.',
        metricLabel: 'Ledger Accuracy',
      },
      {
        title: 'Audit Packet Export',
        detail: 'Instant exportable compliance and fiscal diligence bundles.',
        metricLabel: 'Audit Readiness',
      },
    ],
  },
  'maintenance-ops': {
    key: 'maintenance-ops',
    title: 'Maintenance & Asset Operations Lead',
    shortLabel: 'Maintenance Ops',
    description:
      'Field operations dashboard for predictive maintenance scheduling, automated vendor dispatch, and resident work-order resolution.',
    defaultModules: ['DAVI-05', 'DAVI-06'],
    defaultDuties: [
      'Triage incoming AI-categorized maintenance tickets by urgency and trade',
      'Dispatch approved contractors and track completion photos and SLA adherence',
      'Monitor preventive HVAC, plumbing, and seasonal inspection schedules',
      'Update residents automatically on technician ETA and work-order closure',
    ],
    focusWorkflows: [
      {
        title: 'Predictive Dispatch & Vendor Routing',
        detail: 'Automated severity scoring and trade matching via DAVI-05.',
        metricLabel: 'SLA Response Time',
      },
      {
        title: 'Resident Work-Order Updates',
        detail: 'Two-way status notifications and scheduling confirmations via DAVI-06.',
        metricLabel: 'Resident Updates',
      },
      {
        title: 'Preventive Capex Calendar',
        detail: 'Recurring asset inspection schedules to reduce emergency repairs.',
        metricLabel: 'Preventive Completion',
      },
    ],
  },
  'tenant-resident': {
    key: 'tenant-resident',
    title: 'Tenant / Resident Portal',
    shortLabel: 'Tenant / Resident',
    description:
      'Resident self-service portal to review lease details, pay monthly rent, submit maintenance requests, and message property management.',
    defaultModules: ['DAVI-01', 'DAVI-02', 'DAVI-05'],
    defaultDuties: [
      'Review active lease term, unit details, and monthly rent balance',
      'Submit and track maintenance requests for your apartment',
      'Record monthly rent payments and download payment receipts',
      'Message Harborview property management with questions or renewal requests',
    ],
    focusWorkflows: [
      {
        title: 'Online Rent Ledger & Receipts',
        detail: 'View your full tenancy payment history and record monthly payments.',
        metricLabel: 'Payment Standing',
      },
      {
        title: 'Maintenance Request Tracking',
        detail: 'Submit repair tickets and follow live status updates from dispatch.',
        metricLabel: 'Open Requests',
      },
      {
        title: 'Direct Property Team Messaging',
        detail: 'Send messages and renewal inquiries straight to management.',
        metricLabel: 'Active Thread',
      },
    ],
  },
};

export const NEWS_CLIENT_ROLE_PROFILES: Record<
  'news-reader' | 'news-contributor',
  ClientRoleProfile
> = {
  'news-reader': {
    key: 'news-reader',
    title: 'Subscriber / Institutional Reader',
    shortLabel: 'Subscriber / Reader',
    description:
      'Authenticated access to Rollero Magazine quarterly issues, AI computing dispatches, Reading List bookmarks, and print monograph requests.',
    defaultModules: ['NEWS-CURRENT', 'NEWS-AI', 'NEWS-DISPATCH', 'NEWS-ARCHIVE'],
    defaultDuties: [
      'Read current quarterly lead essays, winter features, and AI dispatches',
      'Filter regional technology reports across Palo Alto, Europe, and Asia-Pacific',
      'Curate saved essays inside your browser Reading List',
      'Manage quarterly print & digital dispatch delivery preferences',
    ],
    focusWorkflows: [
      {
        title: 'Quarterly Issues & Cover Features',
        detail: 'Full digital access to cover stories and archival citations.',
        metricLabel: 'Subscriber Access',
      },
      {
        title: 'Palo Alto & Global AI Desk',
        detail: 'Regional enterprise AI and semiconductor briefings.',
        metricLabel: 'Global Coverage',
      },
      {
        title: 'Back Issue Archive',
        detail: 'Searchable archive across Vol. IV editions.',
        metricLabel: 'Archive Unlocked',
      },
    ],
  },
  'news-contributor': {
    key: 'news-contributor',
    title: 'Editorial Contributor & Desk Editor',
    shortLabel: 'Editorial Contributor',
    description:
      'Full reader access plus permission to compose, revise, and assign Editor’s Essays to quarterly print and digital editions of Rollero Magazine.',
    defaultModules: [
      'NEWS-CURRENT',
      'NEWS-AI',
      'NEWS-DISPATCH',
      'NEWS-ARCHIVE',
      'NEWS-EDITORIAL',
    ],
    defaultDuties: [
      'Draft and revise Editor’s Essays assigned to Vol. IV quarterly issues',
      'Review OmniFlow and infrastructure benchmarks before print publication',
      'Audit archival citations and cross-department dispatches',
      'Verify final issue copy across digital and print channels',
    ],
    focusWorkflows: [
      {
        title: "Editor's Essay Composer",
        detail: 'Update issue opening essays, pull quotes, and editorial notes.',
        metricLabel: 'Editorial Write',
      },
      {
        title: 'Department & AI Desk Index',
        detail: 'Inspect cross-desk dispatches and regional coverage.',
        metricLabel: 'Full Index',
      },
      {
        title: 'Quarterly Monograph Proofing',
        detail: 'Coordinate digital archive alignment with Zurich print runs.',
        metricLabel: 'Issue Proofing',
      },
    ],
  },
};

export const OMNIFLOW_CLIENT_ROLE_PROFILES: Record<
  'omniflow-supervisor' | 'omniflow-operator',
  ClientRoleProfile
> = {
  'omniflow-supervisor': {
    key: 'omniflow-supervisor',
    title: 'Dispatch Supervisor & Escalation Lead',
    shortLabel: 'Dispatch Supervisor',
    description:
      'Full OmniFlow Dispatch control including deterministic safety barrier monitoring, human-in-the-loop escalation resolution, and fleet audit logs.',
    defaultModules: ['OMNI-PIPELINE', 'OMNI-GUARDRAILS', 'OMNI-ESCALATIONS', 'OMNI-AUDIT'],
    defaultDuties: [
      'Review FROZEN_ESCALATED dispatches triggered by DOT HOS, weight, or SOS barriers',
      'Authorize Weather Bypass, Regional 3PL Swap, or Emergency Dispatch remediations',
      'Audit model route-confidence scores below the 85% deterministic safety gate',
      'Maintain SLA compliance across VIP and regulated consignment corridors',
    ],
    focusWorkflows: [
      {
        title: 'Supervisor Escalation Queue',
        detail: 'Resolve frozen dispatches with auditable remediation codes via OMNI-ESCALATIONS.',
        metricLabel: 'Human-in-the-Loop',
      },
      {
        title: 'Deterministic Safety Barriers',
        detail: 'Enforce SOS, HOS <45m, and 80,000 lb axle limits via OMNI-GUARDRAILS.',
        metricLabel: 'Zero Bypass',
      },
      {
        title: 'Dispatch Telemetry Trace',
        detail: 'Verify confidence gating and autonomous corridor resequencing via OMNI-AUDIT.',
        metricLabel: 'Full Traceability',
      },
    ],
  },
  'omniflow-operator': {
    key: 'omniflow-operator',
    title: 'Operations Telemetry Analyst',
    shortLabel: 'Telemetry Analyst',
    description:
      'Monitor live OmniFlow dispatch telemetry, deterministic guardrail states, and trace timelines with read-only escalation visibility.',
    defaultModules: ['OMNI-PIPELINE', 'OMNI-GUARDRAILS', 'OMNI-AUDIT'],
    defaultDuties: [
      'Monitor autonomous corridor resequencing across active corridors',
      'Flag approaching DOT Hours-of-Service thresholds before gate freeze',
      'Verify delayed shipment ETAs against client VIP SLA windows',
    ],
    focusWorkflows: [
      {
        title: 'Live Fleet Telemetry Feed',
        detail: 'Track speed, remaining HOS, axle load, and delay predictions via OMNI-PIPELINE.',
        metricLabel: 'Live Feed',
      },
      {
        title: 'Guardrail Compliance Readout',
        detail: 'Inspect active deterministic thresholds across corridors via OMNI-GUARDRAILS.',
        metricLabel: 'Audit Ready',
      },
    ],
  },
};

export const RELAY_STUDIO_CLIENT_ROLE_PROFILES: Record<
  'relay-director' | 'relay-editor',
  ClientRoleProfile
> = {
  'relay-director': {
    key: 'relay-director',
    title: 'Brand Director & Autopilot Owner',
    shortLabel: 'Brand Director',
    description:
      'Full Relay Studio (HivePilot) access covering Autopilot strategy generation, evergreen category queues, publishing calendar, and social profiles.',
    defaultModules: [
      'RELAY-AUTOPILOT',
      'RELAY-CATEGORIES',
      'RELAY-COMPOSER',
      'RELAY-CALENDAR',
      'RELAY-PROFILES',
    ],
    defaultDuties: [
      'Set brand voice guidelines and autonomous publishing cadence in Autopilot',
      'Tune evergreen category FIFO/Shuffle weights and weekly post targets',
      'Approve scheduled cross-platform post variants before queue release',
      'Audit connected social profile engagement rates and posting windows',
    ],
    focusWorkflows: [
      {
        title: 'Autonomous Strategy Agent',
        detail: 'Generate multi-platform campaign batches aligned to brand voice via RELAY-AUTOPILOT.',
        metricLabel: 'Autopilot Active',
      },
      {
        title: 'Evergreen Category Queues',
        detail: 'Recycle high-performing pillars automatically via RELAY-CATEGORIES.',
        metricLabel: 'Evergreen Loops',
      },
      {
        title: 'Multi-Channel Post Studio',
        detail: 'Publish tailored variants for LinkedIn, X, Instagram, and Threads via RELAY-COMPOSER.',
        metricLabel: 'Cross-Platform',
      },
    ],
  },
  'relay-editor': {
    key: 'relay-editor',
    title: 'Content Producer & Queue Editor',
    shortLabel: 'Content Producer',
    description:
      'Focused workspace for drafting platform post variants, curating evergreen category queues, and managing the release calendar.',
    defaultModules: ['RELAY-CATEGORIES', 'RELAY-COMPOSER', 'RELAY-CALENDAR'],
    defaultDuties: [
      'Draft platform-tailored copy and hashtags inside Post Studio',
      'Assign approved posts into evergreen FIFO or Shuffle category queues',
      'Verify weekly calendar slot coverage across active brand pillars',
    ],
    focusWorkflows: [
      {
        title: 'Post Studio & Variants',
        detail: 'Refine channel-specific hooks and visual assets via RELAY-COMPOSER.',
        metricLabel: 'Editorial Queue',
      },
      {
        title: 'Weekly Publishing Calendar',
        detail: 'Balance cadence slots across product drops and insights via RELAY-CALENDAR.',
        metricLabel: 'Scheduled Slots',
      },
    ],
  },
};

export const CLIENT_ROLE_PROFILES: Record<ClientRoleKey, ClientRoleProfile> = {
  ...DAVI_CLIENT_ROLE_PROFILES,
  ...NEWS_CLIENT_ROLE_PROFILES,
  ...OMNIFLOW_CLIENT_ROLE_PROFILES,
  ...RELAY_STUDIO_CLIENT_ROLE_PROFILES,
};

export function getClientRoleProfilesForAsset(assetId: string): ClientRoleProfile[] {
  if (assetId === ROLLERO_NEWS_ASSET_ID) {
    return Object.values(NEWS_CLIENT_ROLE_PROFILES);
  }
  if (assetId === OMNIFLOW_ASSET_ID) {
    return Object.values(OMNIFLOW_CLIENT_ROLE_PROFILES);
  }
  if (assetId === RELAY_STUDIO_ASSET_ID) {
    return Object.values(RELAY_STUDIO_CLIENT_ROLE_PROFILES);
  }
  return Object.values(DAVI_CLIENT_ROLE_PROFILES);
}

export function getSubmodulesForAsset(
  assetId: string,
  daviModules: OverseenSubmoduleSpec[]
): OverseenSubmoduleSpec[] {
  if (assetId === ROLLERO_NEWS_ASSET_ID) return ROLLERO_NEWS_SUBMODULES;
  if (assetId === OMNIFLOW_ASSET_ID) return OMNIFLOW_SUBMODULES;
  if (assetId === RELAY_STUDIO_ASSET_ID) return RELAY_STUDIO_SUBMODULES;
  return daviModules;
}

export const SALE_CATEGORIES: FinancialCategory[] = [
  'Subscription Revenue',
  'Enterprise License',
  'Usage / API Metering',
];

export const EXPENSE_CATEGORIES: FinancialCategory[] = [
  'Cloud & AI Inference',
  'Engineering & R&D',
  'Sales & Marketing',
  'Compliance & Security',
];

export const INITIAL_ENTITIES: PortfolioEntity[] = [
  {
    index: 1,
    id: 'ENT-001',
    name: 'Davi Ecosystem',
    productDescription:
      'Property management AI and regulatory compliance SaaS; 6 integrated modules (DAVI-01 to DAVI-06) covering portfolio performance, compliance, financials, leasing, maintenance, and resident experience.',
    platform: 'Web',
    stagingEnvironment: 'Live Production',
    externalPlatforms: ['GitHub', 'Firebase Hosting', 'Google Cloud Run', 'Sentry', 'Linear'],
    stage: 'Production',
    standing: 'Nominal',
    leadPartner: 'Pedro Guerrero-Davidson',
    monthlyBudgetUsd: 24500,
    omniFlowRole: 'Consumer',
    sharedDependencies: ['ENT-004'],
    ipAssigned: true,
    domainCustodyVerified: true,
    ossLicenseAudited: true,
    targetMilestone: 'Multi-state municipal ordinance expansion (Q1)',
    blockerSummary: null,
    lastReviewed: '2026-11-28',
    gateCriteria: {
      ipAssignmentSigned: true,
      zephyrSecurityAudit: true,
      omniFlowAligned: true,
      releaseBuildVerified: true,
      partnerSignOff: true,
    },
  },
  {
    index: 2,
    id: 'ENT-002',
    name: 'ClarityStem',
    productDescription:
      'Audio layer and AI voice separator app that isolates vocals, dialogue, and instrumentation into studio-clean multi-track stems.',
    platform: 'Web / iOS',
    stagingEnvironment: 'Beta Channel',
    externalPlatforms: ['GitHub', 'Apple TestFlight', 'Google Cloud Run', 'Sentry'],
    stage: 'Beta / Pilot',
    standing: 'Nominal',
    leadPartner: 'Belinda Nanez',
    monthlyBudgetUsd: 14000,
    omniFlowRole: 'Consumer',
    sharedDependencies: ['ENT-004'],
    ipAssigned: true,
    domainCustodyVerified: true,
    ossLicenseAudited: true,
    targetMilestone: 'Real-time voice stem isolation & iOS Beta channel validation',
    blockerSummary: null,
    lastReviewed: '2026-11-29',
    gateCriteria: {
      ipAssignmentSigned: true,
      zephyrSecurityAudit: true,
      omniFlowAligned: true,
      releaseBuildVerified: true,
      partnerSignOff: false,
    },
  },
  {
    index: 3,
    id: 'ENT-003',
    name: 'HivePilot',
    productDescription:
      'Autonomous AI social media agent for campaign strategy, audience growth, and multi-platform content creation.',
    platform: 'Web',
    stagingEnvironment: 'Beta Channel',
    externalPlatforms: ['GitHub', 'Firebase Hosting', 'Google Cloud Run', 'Linear'],
    stage: 'Beta / Pilot',
    standing: 'Review Due',
    leadPartner: 'Belinda Nanez',
    monthlyBudgetUsd: 16500,
    omniFlowRole: 'Consumer',
    sharedDependencies: ['ENT-004'],
    ipAssigned: true,
    domainCustodyVerified: true,
    ossLicenseAudited: true,
    targetMilestone: 'Multi-platform publishing queue & strategy agent Beta audit',
    blockerSummary: 'Awaiting final multi-platform API rate-limit & security sign-off prior to Production promotion.',
    lastReviewed: '2026-11-27',
    gateCriteria: {
      ipAssignmentSigned: true,
      zephyrSecurityAudit: false,
      omniFlowAligned: true,
      releaseBuildVerified: true,
      partnerSignOff: false,
    },
  },
  {
    index: 4,
    id: 'ENT-004',
    name: 'OmniFlow',
    productDescription:
      'Implements custom AI agent workflows and automation directly into existing client platforms across healthcare, legal, education, and enterprise operations.',
    platform: 'Cloud API / SDK',
    stagingEnvironment: 'Live Production',
    externalPlatforms: ['GitHub', 'Google Cloud Run', 'Docker Registry', 'Sentry', 'Linear'],
    stage: 'Production',
    standing: 'Nominal',
    leadPartner: 'Pedro Guerrero-Davidson',
    monthlyBudgetUsd: 26000,
    omniFlowRole: 'Orchestration Core',
    sharedDependencies: [],
    ipAssigned: true,
    domainCustodyVerified: true,
    ossLicenseAudited: true,
    targetMilestone: 'Enterprise workflow connectors for healthcare, legal & education platforms',
    blockerSummary: null,
    lastReviewed: '2026-11-30',
    gateCriteria: {
      ipAssignmentSigned: true,
      zephyrSecurityAudit: true,
      omniFlowAligned: true,
      releaseBuildVerified: true,
      partnerSignOff: true,
    },
  },
];

export const INITIAL_DAVI_SUBMODULES: DaviSubmodule[] = [
  {
    id: 'DAVI-01',
    name: 'Davi AI Portfolio Manager',
    scope: 'Autonomous portfolio performance monitoring, predictive yield modeling, and asset optimization.',
    stage: 'Production',
    standing: 'Nominal',
    complianceVerified: true,
    ownerLead: 'Pedro Guerrero-Davidson',
    lastUpdated: '2026-11-28',
  },
  {
    id: 'DAVI-02',
    name: 'Davi Compliance',
    scope: 'Automated regulatory compliance verification, municipal ordinance mapping, and audit trailing.',
    stage: 'Production',
    standing: 'Nominal',
    complianceVerified: true,
    ownerLead: 'Belinda Nanez',
    lastUpdated: '2026-11-29',
  },
  {
    id: 'DAVI-03',
    name: 'Davi Financials & Accounting',
    scope: 'Real-time ledger maintenance, automated rent roll reconciliation, and fiscal forecasting.',
    stage: 'Production',
    standing: 'Nominal',
    complianceVerified: true,
    ownerLead: 'Pedro Guerrero-Davidson',
    lastUpdated: '2026-11-27',
  },
  {
    id: 'DAVI-04',
    name: 'Davi Leasing & Screening',
    scope: 'AI-driven tenant screening workflow, automated lease agreement drafting, and vacancy syndication.',
    stage: 'Beta / Pilot',
    standing: 'Review Due',
    complianceVerified: false,
    ownerLead: 'Belinda Nanez',
    lastUpdated: '2026-11-22',
  },
  {
    id: 'DAVI-05',
    name: 'Davi Maintenance & Asset Operations',
    scope: 'Predictive maintenance scheduling, vendor dispatching, and work order management.',
    stage: 'Beta / Pilot',
    standing: 'Nominal',
    complianceVerified: true,
    ownerLead: 'Belinda Nanez',
    lastUpdated: '2026-11-25',
  },
  {
    id: 'DAVI-06',
    name: 'Davi Resident & Owner Experience',
    scope: 'Integrated portal engines for tenant communication and transparent owner reporting.',
    stage: 'Alpha / Build',
    standing: 'Nominal',
    complianceVerified: true,
    ownerLead: 'Pedro Guerrero-Davidson',
    lastUpdated: '2026-11-20',
  },
];

export const INITIAL_STAGE_GATE_REQUESTS: StageGateRequest[] = [
  {
    id: 'SGR-104',
    entityId: 'ENT-002',
    fromStage: 'Beta / Pilot',
    toStage: 'Production',
    requestedBy: 'Belinda Nanez',
    requestedDate: '2026-11-29',
    rationale: 'ClarityStem audio layer separation & iOS voice isolation models passed pilot accuracy benchmarks.',
    status: 'Pending Review',
  },
  {
    id: 'SGR-105',
    entityId: 'ENT-003',
    fromStage: 'Beta / Pilot',
    toStage: 'Production',
    requestedBy: 'Belinda Nanez',
    requestedDate: '2026-11-27',
    rationale: 'HivePilot multi-platform content scheduling & strategy workflows verified; completing security & rate-limit audit prior to Production launch.',
    status: 'Remediation Required',
  },
];

export const INITIAL_RESOLUTIONS: PartnerResolution[] = [
  {
    id: 'RES-2026-09',
    title: 'Authorize Q1 OmniFlow Enterprise Platform Integration Connectors',
    sectionRef: 'Section 1.4 & 2.1',
    proposedBy: 'Pedro Guerrero-Davidson',
    date: '2026-11-26',
    capitalImpactUsd: 26000,
    pedroApproved: true,
    belindaApproved: false,
    status: 'Pending Co-Signature',
    summary: 'Approves dedicated OmniFlow (ENT-004) workflow isolation to serve external healthcare, legal, and education platforms alongside Davi Ecosystem and HivePilot.',
  },
  {
    id: 'RES-2026-08',
    title: 'Enforce Section 3.1 IP Assignment Prerequisite for All Alpha-to-Beta Gates',
    sectionRef: 'Section 3.1',
    proposedBy: 'Belinda Nanez',
    date: '2026-11-18',
    capitalImpactUsd: 0,
    pedroApproved: true,
    belindaApproved: true,
    status: 'Ratified',
    summary: 'Blocks any software product from entering Beta / Pilot until codebase IP assignment and domain custody are verified under ROLLERO Assets LLC.',
  },
  {
    id: 'RES-2026-07',
    title: 'Consolidate Davi Ecosystem Compliance & Leasing Screening Audit',
    sectionRef: 'Section 1.5',
    proposedBy: 'Belinda Nanez',
    date: '2026-11-12',
    capitalImpactUsd: 6500,
    pedroApproved: true,
    belindaApproved: true,
    status: 'Ratified',
    summary: 'Allocates regulatory counsel review to Davi Leasing & Screening (DAVI-04) prior to multi-state municipal launch.',
  },
];

export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'AUD-904',
    timestamp: '2026-11-30 16:42',
    actor: 'Pedro Guerrero-Davidson',
    module: 'shared-platforms',
    entityId: 'ENT-004',
    action: 'Infrastructure Verification',
    detail: 'Confirmed OmniFlow (ENT-004) agent workflow pipelines across healthcare, legal, education, and internal ROLLERO products.',
  },
  {
    id: 'AUD-903',
    timestamp: '2026-11-29 14:15',
    actor: 'Belinda Nanez',
    module: 'stage-gates',
    entityId: 'ENT-002',
    action: 'Stage-Gate Submission',
    detail: 'Submitted ClarityStem (ENT-002) for Beta / Pilot to Production promotion review.',
  },
  {
    id: 'AUD-902',
    timestamp: '2026-11-28 11:05',
    actor: 'Pedro Guerrero-Davidson',
    module: 'stage-gates',
    entityId: 'ENT-003',
    action: 'Security Review Queued',
    detail: 'Queued HivePilot (ENT-003) multi-platform social publishing security and rate-limit verification.',
  },
  {
    id: 'AUD-901',
    timestamp: '2026-11-26 09:30',
    actor: 'Belinda Nanez',
    module: 'capital-partners',
    entityId: 'ENT-001',
    action: 'Budget Allocation Confirmed',
    detail: 'Verified $24,500 monthly allocation for Davi Ecosystem (ENT-001).',
  },
];

export const INITIAL_FINANCIAL_ENTRIES: FinancialEntry[] = [
  // ENT-001 Davi Ecosystem (Production)
  {
    id: 'FIN-1001',
    entityId: 'ENT-001',
    type: 'Sale',
    category: 'Subscription Revenue',
    period: '2026-09',
    amountUsd: 42800,
    description: 'Davi Ecosystem SaaS recurring portfolio subscriptions (Sep)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1002',
    entityId: 'ENT-001',
    type: 'Expense',
    category: 'Cloud & AI Inference',
    period: '2026-09',
    amountUsd: 8900,
    description: 'Property compliance inference & database hosting (Sep)',
    recordedBy: 'Belinda Nanez',
  },
  {
    id: 'FIN-1003',
    entityId: 'ENT-001',
    type: 'Expense',
    category: 'Engineering & R&D',
    period: '2026-09',
    amountUsd: 13200,
    description: 'Davi Compliance & Leasing module engineering (Sep)',
    recordedBy: 'Belinda Nanez',
  },
  {
    id: 'FIN-1004',
    entityId: 'ENT-001',
    type: 'Sale',
    category: 'Subscription Revenue',
    period: '2026-10',
    amountUsd: 47500,
    description: 'Davi Ecosystem SaaS recurring portfolio subscriptions (Oct)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1005',
    entityId: 'ENT-001',
    type: 'Expense',
    category: 'Cloud & AI Inference',
    period: '2026-10',
    amountUsd: 9400,
    description: 'Cloud Run & Gemini compliance parsing (Oct)',
    recordedBy: 'Belinda Nanez',
  },
  {
    id: 'FIN-1006',
    entityId: 'ENT-001',
    type: 'Expense',
    category: 'Engineering & R&D',
    period: '2026-10',
    amountUsd: 13500,
    description: 'Davi Financials ledger reconciliation sprint (Oct)',
    recordedBy: 'Belinda Nanez',
  },
  {
    id: 'FIN-1007',
    entityId: 'ENT-001',
    type: 'Sale',
    category: 'Subscription Revenue',
    period: '2026-11',
    amountUsd: 53400,
    description: 'Davi Ecosystem SaaS recurring portfolio subscriptions (Nov)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1008',
    entityId: 'ENT-001',
    type: 'Sale',
    category: 'Enterprise License',
    period: '2026-11',
    amountUsd: 14000,
    description: 'Multi-state property operator annual enterprise onboarding',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1009',
    entityId: 'ENT-001',
    type: 'Expense',
    category: 'Cloud & AI Inference',
    period: '2026-11',
    amountUsd: 10200,
    description: 'Production inference, storage & Firestore operations (Nov)',
    recordedBy: 'Belinda Nanez',
  },
  {
    id: 'FIN-1010',
    entityId: 'ENT-001',
    type: 'Expense',
    category: 'Compliance & Security',
    period: '2026-11',
    amountUsd: 4200,
    description: 'Municipal ordinance legal mapping audit (Nov)',
    recordedBy: 'Belinda Nanez',
  },
  // ENT-004 OmniFlow (Production)
  {
    id: 'FIN-1011',
    entityId: 'ENT-004',
    type: 'Sale',
    category: 'Enterprise License',
    period: '2026-09',
    amountUsd: 31200,
    description: 'OmniFlow AI workflow deployments across legal & education platforms (Sep)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1012',
    entityId: 'ENT-004',
    type: 'Expense',
    category: 'Cloud & AI Inference',
    period: '2026-09',
    amountUsd: 11800,
    description: 'Orchestration backbone model routing & workers (Sep)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1013',
    entityId: 'ENT-004',
    type: 'Sale',
    category: 'Usage / API Metering',
    period: '2026-10',
    amountUsd: 36800,
    description: 'Healthcare & enterprise platform workflow automation metering (Oct)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1014',
    entityId: 'ENT-004',
    type: 'Expense',
    category: 'Engineering & R&D',
    period: '2026-10',
    amountUsd: 14100,
    description: 'OmniFlow client SDK & connector isolation engineering (Oct)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1015',
    entityId: 'ENT-004',
    type: 'Sale',
    category: 'Enterprise License',
    period: '2026-11',
    amountUsd: 41900,
    description: 'Healthcare, legal & education AI workflow enterprise seats (Nov)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
  {
    id: 'FIN-1016',
    entityId: 'ENT-004',
    type: 'Expense',
    category: 'Cloud & AI Inference',
    period: '2026-11',
    amountUsd: 13400,
    description: 'Dedicated agent workflow execution cluster (Nov)',
    recordedBy: 'Pedro Guerrero-Davidson',
  },
];
