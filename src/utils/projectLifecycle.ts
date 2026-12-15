import { LifecycleStage, PortfolioEntity, StageGateRequest } from '../types/governance';

export function isProjectCancelled(entity: Pick<PortfolioEntity, 'stage'>): boolean {
  return entity.stage === 'Cancelled / Archived';
}

export function filterActiveProjects(entities: PortfolioEntity[]): PortfolioEntity[] {
  return entities.filter((e) => !isProjectCancelled(e));
}

export function filterAttentionProjects(entities: PortfolioEntity[]): PortfolioEntity[] {
  return entities.filter((e) => !isProjectCancelled(e) && e.standing !== 'Nominal');
}

export function filterComplianceFlaggedProjects(entities: PortfolioEntity[]): PortfolioEntity[] {
  return entities.filter(
    (e) =>
      !isProjectCancelled(e) &&
      (e.standing !== 'Nominal' || !e.ipAssigned || !e.domainCustodyVerified)
  );
}

export function buildCancelProjectPatch(
  entity: Pick<PortfolioEntity, 'name' | 'monthlyBudgetUsd'>,
  reason?: string
): Partial<PortfolioEntity> {
  const cleanReason = (reason ?? '').trim();
  return {
    stage: 'Cancelled / Archived',
    standing: 'Nominal',
    monthlyBudgetUsd: 0,
    blockerSummary: cleanReason
      ? `Cancelled / archived: ${cleanReason}`.slice(0, 320)
      : `${entity.name} cancelled / archived in Rollero OS.`.slice(0, 320),
  };
}

export function buildRestoreProjectPatch(
  targetStage: LifecycleStage = 'Seed / Charter'
): Partial<PortfolioEntity> {
  const safeStage: LifecycleStage =
    targetStage === 'Cancelled / Archived' ? 'Seed / Charter' : targetStage;
  return {
    stage: safeStage,
    standing: 'Review Due',
    blockerSummary: null,
  };
}

export function canCancelStageGateRequest(req: Pick<StageGateRequest, 'status'>): boolean {
  return req.status === 'Pending Review' || req.status === 'Remediation Required';
}

export function canDeleteStageGateRequest(req: Pick<StageGateRequest, 'status'>): boolean {
  return req.status !== 'Approved';
}

export function countPendingStageGates(requests: Pick<StageGateRequest, 'status'>[]): number {
  return requests.filter((r) => r.status === 'Pending Review').length;
}
