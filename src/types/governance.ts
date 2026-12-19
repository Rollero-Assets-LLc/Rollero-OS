export type GovernanceModuleId =
  | 'overview'
  | 'portfolio'
  | 'stage-gates'
  | 'shared-platforms'
  | 'ip-compliance'
  | 'capital-partners'
  | 'financials'
  | 'client-onboarding'
  | 'rollero-news'
  | 'omni-flow'
  | 'relay-studio'
  | 'audit-trail'
  | 'help';

export type UserAccessLevel = 'level-1-governing' | 'level-2-client';

export type StaffRoleKey =
  | 'managing-partner'
  | 'onboarding-lead'
  | 'engineering-ops'
  | 'finance-compliance';

export type ClientRoleKey =
  | 'portfolio-owner'
  | 'property-manager'
  | 'compliance-finance'
  | 'maintenance-ops'
  | 'tenant-resident'
  | 'news-reader'
  | 'news-contributor'
  | 'omniflow-supervisor'
  | 'omniflow-operator'
  | 'relay-director'
  | 'relay-editor';

export type LifecycleStage =
  | 'Seed / Charter'
  | 'Alpha / Build'
  | 'Beta / Pilot'
  | 'Production'
  | 'Maintenance'
  | 'Cancelled / Archived';

export type GovernanceStanding = 'Nominal' | 'Review Due' | 'Gate Blocked';

export type PlatformTarget =
  | 'Web'
  | 'Web / iOS'
  | 'Web / iOS / Android'
  | 'Cloud API / SDK'
  | 'Desktop / Edge';

export type StagingEnvironment =
  | 'Local / Dev'
  | 'Preview / Staging'
  | 'Beta Channel'
  | 'Live Production';

export type PartnerName = 'Pedro Guerrero-Davidson' | 'Belinda Nanez';

export interface GateCriteriaState {
  ipAssignmentSigned: boolean;
  zephyrSecurityAudit: boolean;
  omniFlowAligned: boolean;
  releaseBuildVerified: boolean;
  partnerSignOff: boolean;
}

export interface PortfolioEntity {
  index: number;
  id: string; // ENT-001 .. ENT-004
  name: string;
  productDescription: string;
  platform: PlatformTarget;
  stagingEnvironment: StagingEnvironment;
  externalPlatforms: string[];
  stage: LifecycleStage;
  standing: GovernanceStanding;
  leadPartner: PartnerName;
  monthlyBudgetUsd: number;
  omniFlowRole: 'Orchestration Core' | 'Consumer' | 'Optional / Planned';
  sharedDependencies: string[]; // e.g., ['ENT-004']
  ipAssigned: boolean;
  domainCustodyVerified: boolean;
  ossLicenseAudited: boolean;
  targetMilestone: string;
  blockerSummary: string | null;
  lastReviewed: string;
  gateCriteria: GateCriteriaState;
}

export interface DaviSubmodule {
  id: string;
  name: string;
  scope: string;
  stage: LifecycleStage;
  standing: GovernanceStanding;
  complianceVerified: boolean;
  ownerLead: PartnerName;
  lastUpdated: string;
}

export interface StageGateRequest {
  id: string;
  entityId: string;
  fromStage: LifecycleStage;
  toStage: LifecycleStage;
  requestedBy: PartnerName;
  requestedDate: string;
  rationale: string;
  status: 'Pending Review' | 'Approved' | 'Remediation Required' | 'Cancelled';
}

export interface PartnerResolution {
  id: string;
  title: string;
  sectionRef: string;
  proposedBy: PartnerName;
  date: string;
  capitalImpactUsd: number;
  pedroApproved: boolean;
  belindaApproved: boolean;
  status: 'Pending Co-Signature' | 'Ratified';
  summary: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: PartnerName;
  module: GovernanceModuleId;
  entityId: string;
  action: string;
  detail: string;
}

export type FinancialEntryType = 'Sale' | 'Expense';

export type FinancialCategory =
  | 'Subscription Revenue'
  | 'Enterprise License'
  | 'Usage / API Metering'
  | 'Cloud & AI Inference'
  | 'Engineering & R&D'
  | 'Sales & Marketing'
  | 'Compliance & Security';

export interface FinancialEntry {
  id: string;
  entityId: string;
  type: FinancialEntryType;
  category: FinancialCategory;
  period: string; // YYYY-MM
  amountUsd: number;
  description: string;
  recordedBy: PartnerName;
}

export interface StaffAccount {
  id: string;
  workspaceId: string;
  ownerUid: string;
  allowedEmails: string[];
  email: string;
  displayName: string;
  role: string;
  staffRoleKey: StaffRoleKey;
  assignedDuties: string[];
  accessLevel: 'Level 1 — Rollero OS Governance';
  isBetaTestAccount: boolean;
  status: 'Active' | 'Beta Ready' | 'Suspended';
  notes: string;
}

export interface OverseenAsset {
  id: string;
  workspaceId: string;
  ownerUid: string;
  allowedEmails: string[];
  entityId: string;
  name: string;
  connectionStatus: 'Awaiting Project Access' | 'Connected' | 'Telemetry Active' | 'Paused';
  environment: 'Sandbox / Beta' | 'Staging' | 'Production';
  repositoryUrl: string;
  productionUrl: string;
  firebaseProjectId: string;
  overseenModules: string[];
  clientOnboardingEnabled: boolean;
  leadOperatorEmail: string;
  notes: string;
  lastSyncedAt: string;
}

export interface ClientAccount {
  id: string;
  workspaceId: string;
  ownerUid: string;
  allowedEmails: string[];
  clientEmail: string;
  clientName: string;
  organizationName: string;
  clientRoleKey: ClientRoleKey;
  assignedDuties: string[];
  assetId: string;
  assetName: string;
  enabledModules: string[];
  unitAllocation: number;
  status: 'Onboarding' | 'Beta Testing' | 'Active' | 'Suspended';
  onboardedBy: string;
  notes: string;
}

export interface StaffRoleProfile {
  key: StaffRoleKey;
  title: string;
  shortLabel: string;
  description: string;
  primaryModules: GovernanceModuleId[];
  defaultDuties: string[];
  primaryActionModule: GovernanceModuleId;
  primaryActionLabel: string;
}

export interface ClientRoleProfile {
  key: ClientRoleKey;
  title: string;
  shortLabel: string;
  description: string;
  defaultModules: string[];
  defaultDuties: string[];
  focusWorkflows: { title: string; detail: string; metricLabel: string }[];
}
