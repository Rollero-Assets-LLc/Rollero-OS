import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, UserCheck } from 'lucide-react';
import { LIFECYCLE_STAGES, STAFF_ROLE_PROFILES } from '../data/rolleroPortfolio';
import { BELINDA_BETA_EMAIL } from '../firebase';
import {
  ClientAccount,
  DaviSubmodule,
  FinancialEntry,
  GovernanceModuleId,
  LifecycleStage,
  OverseenAsset,
  PartnerName,
  PortfolioEntity,
  StaffAccount,
  StaffRoleKey,
  StageGateRequest,
} from '../types/governance';
import {
  filterActiveProjects,
  filterAttentionProjects,
  isProjectCancelled,
} from '../utils/projectLifecycle';
import { StageLabel, StandingIndicator } from './StatusText';

interface OverviewModuleProps {
  entities: PortfolioEntity[];
  daviModules: DaviSubmodule[];
  stageGateRequests: StageGateRequest[];
  staffAccounts: StaffAccount[];
  overseenAssets: OverseenAsset[];
  clientAccounts: ClientAccount[];
  financialEntries: FinancialEntry[];
  activePartner: PartnerName;
  activeStaffRole: StaffRoleKey;
  betaTestingAsBelinda: boolean;
  onSelectStaffRole: (role: StaffRoleKey) => void;
  onSwitchPartner: (partner: PartnerName) => Promise<void>;
  onToggleBetaBelinda: (enabled: boolean) => Promise<void>;
  onNavigateModule: (module: GovernanceModuleId, stageFilter?: LifecycleStage | 'All') => void;
  onInspectEntity: (entityId: string) => void;
  onResetBaseline: () => Promise<void>;
}

export function OverviewModule({
  entities,
  daviModules,
  stageGateRequests,
  staffAccounts,
  overseenAssets,
  clientAccounts,
  financialEntries,
  activePartner,
  activeStaffRole,
  betaTestingAsBelinda,
  onSelectStaffRole,
  onSwitchPartner,
  onToggleBetaBelinda,
  onNavigateModule,
  onInspectEntity,
  onResetBaseline,
}: OverviewModuleProps) {
  const [checkedDuties, setCheckedDuties] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const activeEntities = filterActiveProjects(entities);
  const cancelledCount = entities.filter((e) => isProjectCancelled(e)).length;
  const productionCount = entities.filter((e) => e.stage === 'Production').length;
  const activeBuildCount = entities.filter(
    (e) => e.stage === 'Alpha / Build' || e.stage === 'Beta / Pilot' || e.stage === 'Seed / Charter'
  ).length;
  const pendingGates = stageGateRequests.filter((r) => r.status === 'Pending Review');
  const attentionEntities = filterAttentionProjects(entities);
  const ipVerifiedCount = activeEntities.filter(
    (e) => e.ipAssigned && e.domainCustodyVerified
  ).length;
  const totalMonthlyBudget = activeEntities.reduce((sum, e) => sum + e.monthlyBudgetUsd, 0);

  const totalSalesUsd = financialEntries
    .filter((f) => f.type === 'Sale')
    .reduce((sum, f) => sum + f.amountUsd, 0);
  const totalExpenseUsd = financialEntries
    .filter((f) => f.type === 'Expense')
    .reduce((sum, f) => sum + f.amountUsd, 0);
  const omniFlowAlignedCount = entities.filter((e) => e.gateCriteria.omniFlowAligned).length;
  const daviAsset = overseenAssets.find((a) => a.entityId === 'ENT-001');

  const roleProfile = STAFF_ROLE_PROFILES[activeStaffRole];
  const matchedStaff = staffAccounts.find((s) =>
    betaTestingAsBelinda
      ? s.email === BELINDA_BETA_EMAIL
      : s.staffRoleKey === activeStaffRole
  );
  const activeDuties = matchedStaff?.assignedDuties?.length
    ? matchedStaff.assignedDuties
    : roleProfile.defaultDuties;
  const completedDutyCount = activeDuties.filter((d) => checkedDuties[d]).length;

  function toggleDuty(duty: string) {
    setCheckedDuties((prev) => ({
      ...prev,
      [duty]: !prev[duty],
    }));
  }

  return (
    <div className="space-y-6">
      {/* Staff Role Welcome & Quick Switching Bar */}
      <section
        aria-label="Rollero OS Staff Role Dashboard"
        className="bg-white border border-slate-200 rounded-lg p-6"
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-blue-700">
              {betaTestingAsBelinda
                ? `Beta Session: ${BELINDA_BETA_EMAIL}`
                : `Signed in as ${activePartner}`}
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-1">
              {roleProfile.title} Workspace
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl">
              {roleProfile.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void onToggleBetaBelinda(!betaTestingAsBelinda)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                betaTestingAsBelinda
                  ? 'bg-blue-700 border-blue-700 text-white hover:bg-blue-800'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {betaTestingAsBelinda ? 'Testing as Belinda' : 'Switch to Belinda (Beta)'}
              </span>
            </button>

            <select
              aria-label="Active signing partner"
              value={activePartner}
              onChange={(e) => void onSwitchPartner(e.target.value as PartnerName)}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
            >
              <option value="Pedro Guerrero-Davidson">Signing as: Pedro G.</option>
              <option value="Belinda Nanez">Signing as: Belinda N.</option>
            </select>
          </div>
        </div>

        {/* Clean Role Switcher Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-md w-fit">
          {Object.values(STAFF_ROLE_PROFILES).map((profile) => {
            const selected = profile.key === activeStaffRole;
            return (
              <button
                key={profile.key}
                type="button"
                onClick={() => onSelectStaffRole(profile.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {profile.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-medium text-slate-500">
                Your Role Checklist (Click to mark complete)
              </span>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {completedDutyCount}/{activeDuties.length} done
              </span>
            </div>
            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {activeDuties.map((duty) => {
                const done = Boolean(checkedDuties[duty]);
                return (
                  <button
                    key={duty}
                    type="button"
                    onClick={() => toggleDuty(duty)}
                    className="w-full py-2.5 px-1 flex items-start gap-2.5 text-left hover:bg-slate-50 transition-colors"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        done ? 'text-emerald-600' : 'text-blue-700'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-xs leading-relaxed ${
                        done ? 'line-through text-slate-400' : 'text-slate-700'
                      }`}
                    >
                      {duty}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-md p-5 space-y-4">
            <div className="text-xs font-medium text-slate-500">Role Snapshot & Quick Start</div>

            {activeStaffRole === 'onboarding-lead' && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">Overseen Products</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {overseenAssets.filter((a) => a.connectionStatus === 'Connected').length}/
                    {overseenAssets.length || 4}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 truncate">
                    {daviAsset?.name ?? 'Davi'}, OmniFlow, Relay &amp; Mag
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Onboarded Clients</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {clientAccounts.length}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {staffAccounts.length} active staff seats
                  </div>
                </div>
              </div>
            )}

            {activeStaffRole === 'managing-partner' && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">Pending Approvals</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {pendingGates.length}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {productionCount} products live
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Monthly Budget Cap</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    ${totalMonthlyBudget.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    Across {entities.length} products
                  </div>
                </div>
              </div>
            )}

            {activeStaffRole === 'engineering-ops' && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">OmniFlow Aligned</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {omniFlowAlignedCount}/{entities.length}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {daviModules.filter((m) => m.standing === 'Nominal').length}/{daviModules.length}{' '}
                    Davi modules ready
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">In Development</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {activeBuildCount}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    Seed, Alpha & Beta builds
                  </div>
                </div>
              </div>
            )}

            {activeStaffRole === 'finance-compliance' && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">Recorded Revenue</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    ${totalSalesUsd.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    ${totalExpenseUsd.toLocaleString()} expenses logged
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">IP & Domain Verified</div>
                  <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                    {ipVerifiedCount}/{entities.length}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {attentionEntities.length} reviews open
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigateModule(roleProfile.primaryActionModule)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
              >
                <span>{roleProfile.primaryActionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateModule('client-onboarding')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md whitespace-nowrap"
                >
                  Onboard Client
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateModule('portfolio')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md whitespace-nowrap"
                >
                  Browse Products
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column flat KPI strip */}
      <section aria-label="Portfolio Key Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Software Products</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {activeEntities.length}
              </span>
              <span className="text-xs text-slate-500">
                {productionCount} live · {activeBuildCount} building
                {cancelledCount > 0 ? ` · ${cancelledCount} cancelled` : ''}
              </span>
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Pending Release Approvals</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {pendingGates.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigateModule('stage-gates')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Open Queue
              </button>
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">IP & Domain Verified</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {ipVerifiedCount}/{activeEntities.length}
              </span>
              <span className="text-xs text-slate-500">
                {attentionEntities.length} flagged
              </span>
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Monthly Budget Cap</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                ${totalMonthlyBudget.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">/ month</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stage Progress + Needs Attention */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Products by Stage
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Click any stage to filter the software directory.
            </p>

            <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
              {LIFECYCLE_STAGES.map((stage) => {
                const stageEntities = entities.filter((e) => e.stage === stage);
                const pct =
                  entities.length > 0 ? Math.round((stageEntities.length / entities.length) * 100) : 0;

                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => onNavigateModule('portfolio', stage)}
                    className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors duration-150 px-1"
                  >
                    <div className="min-w-0">
                      <StageLabel stage={stage} />
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {stageEntities.map((e) => e.name.replace(/,?\s+LLC$/i, '')).join(', ') ||
                          'None'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                        <div className="h-full bg-slate-800" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-mono text-xs font-medium text-slate-900 tabular-nums w-6 text-right">
                        {stageEntities.length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-2 flex items-center justify-between text-xs text-slate-500">
            <span>Shared Core: OmniFlow AI</span>
            <button
              type="button"
              onClick={() => onNavigateModule('shared-platforms')}
              className="font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              View Shared Tech
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Needs Your Attention
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Items waiting for review, compliance verification, or release approval.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('ip-compliance')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              IP &amp; Security
            </button>
          </div>

          {attentionEntities.length === 0 && pendingGates.length === 0 ? (
            <div className="mt-6 py-10 text-center border border-dashed border-slate-200 rounded-md">
              <div className="text-sm font-medium text-slate-900">Everything is up to date</div>
              <p className="text-xs text-slate-500 mt-1">
                No compliance issues or pending release approvals need action right now.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
              {attentionEntities.map((entity) => (
                <div
                  key={entity.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-slate-900 truncate">
                        {entity.name.replace(/,?\s+LLC$/i, '')}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <StandingIndicator standing={entity.standing} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {entity.blockerSummary || entity.targetMilestone}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectEntity(entity.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    Open Details
                  </button>
                </div>
              ))}

              {pendingGates.map((gate) => {
                const target = entities.find((e) => e.id === gate.entityId);
                return (
                  <div
                    key={gate.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium text-slate-900 truncate">
                          {target ? target.name.replace(/,?\s+LLC$/i, '') : gate.entityId}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-blue-700 font-medium">
                          {gate.fromStage} to {gate.toStage}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{gate.rationale}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateModule('stage-gates')}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      Review Request
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Safe Baseline Restore Footer Control */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>All workspace changes save automatically to Firebase.</span>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="text-slate-700 font-medium">Restore sample baseline data?</span>
            <button
              type="button"
              onClick={async () => {
                await onResetBaseline();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset Sample Data</span>
          </button>
        )}
      </div>
    </div>
  );
}
