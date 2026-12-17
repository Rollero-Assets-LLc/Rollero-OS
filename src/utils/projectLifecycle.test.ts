import assert from 'node:assert/strict';
import test from 'node:test';
import { PortfolioEntity, StageGateRequest } from '../types/governance';
import {
  buildCancelProjectPatch,
  buildRestoreProjectPatch,
  canCancelStageGateRequest,
  canDeleteStageGateRequest,
  countPendingStageGates,
  filterActiveProjects,
  filterAttentionProjects,
  filterComplianceFlaggedProjects,
  isProjectCancelled,
} from './projectLifecycle';

const sampleEntity = (overrides: Partial<PortfolioEntity> = {}): PortfolioEntity => ({
  index: 1,
  id: 'ENT-002',
  name: 'ClarityStem',
  productDescription: 'Audio layer and voice separator app',
  platform: 'Web',
  stagingEnvironment: 'Preview / Staging',
  externalPlatforms: ['GitHub'],
  stage: 'Beta / Pilot',
  standing: 'Review Due',
  leadPartner: 'Pedro Guerrero-Davidson',
  monthlyBudgetUsd: 4500,
  omniFlowRole: 'Consumer',
  sharedDependencies: [],
  ipAssigned: true,
  domainCustodyVerified: true,
  ossLicenseAudited: true,
  targetMilestone: 'Pilot launch',
  blockerSummary: 'Pending sign-off',
  lastReviewed: '2026-12-01',
  gateCriteria: {
    ipAssignmentSigned: true,
    zephyrSecurityAudit: true,
    omniFlowAligned: false,
    releaseBuildVerified: true,
    partnerSignOff: false,
  },
  ...overrides,
});

test('isProjectCancelled identifies Cancelled / Archived entities', () => {
  assert.equal(isProjectCancelled(sampleEntity()), false);
  assert.equal(isProjectCancelled(sampleEntity({ stage: 'Cancelled / Archived' })), true);
});

test('buildCancelProjectPatch zeroes budget, clears alert standing, and formats reason', () => {
  const patch = buildCancelProjectPatch(sampleEntity(), 'Deprioritized for Q1');
  assert.equal(patch.stage, 'Cancelled / Archived');
  assert.equal(patch.standing, 'Nominal');
  assert.equal(patch.monthlyBudgetUsd, 0);
  assert.equal(patch.blockerSummary, 'Cancelled / archived: Deprioritized for Q1');

  const defaultPatch = buildCancelProjectPatch(sampleEntity(), '   ');
  assert.equal(defaultPatch.blockerSummary, 'ClarityStem cancelled / archived in Rollero OS.');
});

test('buildRestoreProjectPatch restores from Cancelled / Archived to an active stage', () => {
  const patch = buildRestoreProjectPatch('Cancelled / Archived');
  assert.equal(patch.stage, 'Seed / Charter');
  assert.equal(patch.standing, 'Review Due');
  assert.equal(patch.blockerSummary, null);

  const customPatch = buildRestoreProjectPatch('Beta / Pilot');
  assert.equal(customPatch.stage, 'Beta / Pilot');
});

test('active, attention, and compliance filters exclude Cancelled / Archived projects', () => {
  const active = sampleEntity({ id: 'ENT-001', stage: 'Production', standing: 'Nominal' });
  const flagged = sampleEntity({ id: 'ENT-002', stage: 'Beta / Pilot', standing: 'Gate Blocked' });
  const cancelled = sampleEntity({
    id: 'ENT-003',
    stage: 'Cancelled / Archived',
    standing: 'Gate Blocked',
    ipAssigned: false,
  });

  const all = [active, flagged, cancelled];
  assert.deepEqual(
    filterActiveProjects(all).map((e) => e.id),
    ['ENT-001', 'ENT-002']
  );
  assert.deepEqual(
    filterAttentionProjects(all).map((e) => e.id),
    ['ENT-002']
  );
  assert.deepEqual(
    filterComplianceFlaggedProjects(all).map((e) => e.id),
    ['ENT-002']
  );
});

test('stage-gate request cancellation, deletion, and pending count guards', () => {
  const pending: StageGateRequest = {
    id: 'SGR-1',
    entityId: 'ENT-002',
    fromStage: 'Alpha / Build',
    toStage: 'Beta / Pilot',
    requestedBy: 'Belinda Nanez',
    requestedDate: '2026-12-01',
    rationale: 'Ready for beta',
    status: 'Pending Review',
  };
  const remediation: StageGateRequest = { ...pending, id: 'SGR-2', status: 'Remediation Required' };
  const approved: StageGateRequest = { ...pending, id: 'SGR-3', status: 'Approved' };
  const cancelled: StageGateRequest = { ...pending, id: 'SGR-4', status: 'Cancelled' };

  assert.equal(canCancelStageGateRequest(pending), true);
  assert.equal(canCancelStageGateRequest(remediation), true);
  assert.equal(canCancelStageGateRequest(approved), false);
  assert.equal(canCancelStageGateRequest(cancelled), false);

  assert.equal(canDeleteStageGateRequest(approved), false);
  assert.equal(canDeleteStageGateRequest(cancelled), true);
  assert.equal(countPendingStageGates([pending, remediation, approved, cancelled]), 1);
});
