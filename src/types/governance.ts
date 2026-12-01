export type GovernanceModuleId =
  | 'overview'
  | 'portfolio'
  | 'stage-gates'
  | 'shared-platforms'
  | 'ip-compliance'
  | 'capital-partners'
  | 'financials'
  | 'audit-trail';

export type LifecycleStage =
  | 'Seed / Charter'
  | 'Alpha / Build'
  | 'Beta / Pilot'
  | 'Production'
  | 'Maintenance';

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
  id: string; // ENT-001 .. ENT-020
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
  sharedDependencies: string[]; // e.g., ['ENT-013', 'ENT-015', 'ENT-020']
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
  status: 'Pending Review' | 'Approved' | 'Remediation Required';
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
