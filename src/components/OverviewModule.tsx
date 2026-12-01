import { ArrowRight } from 'lucide-react';
import { GOVERNANCE_MODULE_SPECS, LIFECYCLE_STAGES } from '../data/rolleroPortfolio';
import {
  DaviSubmodule,
  GovernanceModuleId,
  LifecycleStage,
  PortfolioEntity,
  StageGateRequest,
} from '../types/governance';
import { StageLabel, StandingIndicator } from './StatusText';

interface OverviewModuleProps {
  entities: PortfolioEntity[];
  daviModules: DaviSubmodule[];
  stageGateRequests: StageGateRequest[];
  onNavigateModule: (module: GovernanceModuleId, stageFilter?: LifecycleStage | 'All') => void;
  onInspectEntity: (entityId: string) => void;
}

export function OverviewModule({
  entities,
  daviModules,
  stageGateRequests,
  onNavigateModule,
  onInspectEntity,
}: OverviewModuleProps) {
  const productionCount = entities.filter((e) => e.stage === 'Production').length;
  const activeBuildCount = entities.filter(
    (e) => e.stage === 'Alpha / Build' || e.stage === 'Beta / Pilot' || e.stage === 'Seed / Charter'
  ).length;
  const pendingGates = stageGateRequests.filter((r) => r.status === 'Pending Review');
  const attentionEntities = entities.filter((e) => e.standing !== 'Nominal');
  const ipVerifiedCount = entities.filter((e) => e.ipAssigned && e.domainCustodyVerified).length;
  const totalMonthlyBudget = entities.reduce((sum, e) => sum + e.monthlyBudgetUsd, 0);

  return (
    <div className="space-y-8">
      {/* 4-column flat KPI strip */}
      <section aria-label="Portfolio Key Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Operating Subsidiaries</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {entities.length}
              </span>
              <span className="text-xs text-slate-500">ENT-001 to ENT-020</span>
            </div>
            <div className="text-xs text-slate-600 mt-1.5">
              {productionCount} in Production · {activeBuildCount} in Development
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Pending Stage-Gate Reviews</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {pendingGates.length}
              </span>
              <span className="text-xs text-slate-500">Awaiting Partner Sign-Off</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('stage-gates')}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              <span>Open Stage-Gate Board</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Section 3.1 IP & Domain Custody</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {ipVerifiedCount}/{entities.length}
              </span>
              <span className="text-xs text-slate-500">Fully Vested</span>
            </div>
            <div className="text-xs text-slate-600 mt-1.5">
              {attentionEntities.length} entities flagged for review or blocked
            </div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Monthly Capital Allocation</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                ${totalMonthlyBudget.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">/ month</span>
            </div>
            <div className="text-xs text-slate-600 mt-1.5">
              {daviModules.length} Davi Ecosystem sub-modules tracked
            </div>
          </div>
        </div>
      </section>

      {/* Lifecycle Distribution + Immediate Partner Attention Queue */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Lifecycle Stage Distribution
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Click any stage row to filter the 20-entity portfolio registry.
            </p>

            <div className="mt-5 divide-y divide-slate-200 border-t border-b border-slate-200">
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
                        {stageEntities.map((e) => e.id).join(', ') || 'No entities'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-20 h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-slate-800"
                          style={{ width: `${pct}%` }}
                        />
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
            <span>Shared Backbone: OmniFlow AI Engine (ENT-013)</span>
            <button
              type="button"
              onClick={() => onNavigateModule('shared-platforms')}
              className="font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Inspect Dependencies
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Owner Attention & Compliance Queue
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Entities with open stage-gate blockers, unverified IP assignments, or pending
                reviews.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('ip-compliance')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              View All Custody
            </button>
          </div>

          {attentionEntities.length === 0 && pendingGates.length === 0 ? (
            <div className="mt-6 py-10 text-center border border-dashed border-slate-200 rounded-md">
              <div className="text-sm font-medium text-slate-900">All 20 Entities Nominal</div>
              <p className="text-xs text-slate-500 mt-1">
                No compliance flags or pending stage-gate approvals require attention.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
              {attentionEntities.map((entity) => (
                <div
                  key={entity.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {entity.id}
                      </span>
                      <span className="font-medium text-slate-900 truncate">{entity.name}</span>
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
                    Inspect Entity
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
                        <span className="font-mono text-xs font-semibold text-blue-700">
                          {gate.id}
                        </span>
                        <span className="font-medium text-slate-900 truncate">
                          {target ? `${target.name} (${target.id})` : gate.entityId}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-slate-600">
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
                      Review Gate
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Recommended Governance Modules Blueprint */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Governance Module Architecture
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Eight operational modules built to oversee multi-stage and post-launch software holdings
              under ROLLERO Assets LLC.
            </p>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            Click any module to open
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {GOVERNANCE_MODULE_SPECS.map((spec) => (
            <div
              key={spec.id}
              className="py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
            >
              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={() => onNavigateModule(spec.id)}
                  className="text-sm font-semibold text-slate-900 hover:text-blue-700 text-left transition-colors"
                >
                  {spec.title}
                </button>
              </div>
              <div className="lg:col-span-4 text-xs text-slate-600">{spec.mechanism}</div>
              <div className="lg:col-span-4 text-xs text-slate-700 font-medium">
                {spec.outcome}
              </div>
              <div className="lg:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() => onNavigateModule(spec.id)}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                >
                  Open
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
