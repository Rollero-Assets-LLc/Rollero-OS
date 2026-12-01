import { useState } from 'react';
import { EXTERNAL_PLATFORM_OPTIONS, LIFECYCLE_STAGES } from '../data/rolleroPortfolio';
import {
  DaviSubmodule,
  GovernanceStanding,
  LifecycleStage,
  PortfolioEntity,
} from '../types/governance';
import { StageLabel, StandingIndicator } from './StatusText';

interface SharedPlatformsModuleProps {
  entities: PortfolioEntity[];
  daviModules: DaviSubmodule[];
  onInspectEntity: (entityId: string) => void;
  onUpdateDaviModule: (
    moduleId: string,
    patch: Partial<Pick<DaviSubmodule, 'stage' | 'standing' | 'complianceVerified'>>,
    action: string,
    detail: string
  ) => Promise<void>;
  onToggleOmniFlowAlignment: (entity: PortfolioEntity) => Promise<void>;
}

const CORE_INFRA_IDS = ['ENT-013', 'ENT-015', 'ENT-020', 'ENT-011', 'ENT-009'];

export function SharedPlatformsModule({
  entities,
  daviModules,
  onInspectEntity,
  onUpdateDaviModule,
  onToggleOmniFlowAlignment,
}: SharedPlatformsModuleProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedExternal, setSelectedExternal] = useState<string>(EXTERNAL_PLATFORM_OPTIONS[0]);

  const omniConsumers = entities.filter((e) => e.omniFlowRole === 'Consumer');
  const omniPlanned = entities.filter((e) => e.omniFlowRole === 'Optional / Planned');
  const entitiesOnSelectedExternal = entities.filter((e) =>
    e.externalPlatforms.includes(selectedExternal)
  );

  return (
    <div className="space-y-8">
      {/* External Development, Staging & Distribution Platforms */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="pb-4 border-b border-slate-200">
          <div className="text-xs font-medium text-slate-500">
            Pre-Release & Multi-Platform Infrastructure
          </div>
          <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
            External Engineering, Cloud & Beta Distribution Platforms
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Oversight of external platforms used across unfinished and active builds (GitHub,
            Firebase Hosting, Cloud Run, Apple TestFlight, Google Play Internal, Vercel, AWS,
            Sentry, Linear).
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {EXTERNAL_PLATFORM_OPTIONS.map((platformName) => {
            const count = entities.filter((e) => e.externalPlatforms.includes(platformName)).length;
            const active = selectedExternal === platformName;
            return (
              <button
                key={platformName}
                type="button"
                onClick={() => setSelectedExternal(platformName)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {platformName} ({count})
              </button>
            );
          })}
        </div>

        <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
          {entitiesOnSelectedExternal.length === 0 ? (
            <div className="py-6 text-xs text-slate-500 text-center">
              No operating LLCs currently use {selectedExternal}.
            </div>
          ) : (
            entitiesOnSelectedExternal.map((ent) => (
              <div
                key={ent.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-500">{ent.id}</span>
                    <span className="font-medium text-slate-900">{ent.name}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <StageLabel stage={ent.stage} />
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Target: {ent.platform} · Environment: {ent.stagingEnvironment}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectEntity(ent.id)}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap self-start sm:self-center"
                >
                  Configure Stack
                </button>
              </div>
            ))
          )}
        </div>
      </section>
      {/* Section 1.4: OmniFlow AI Engine */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Section 1.4 · Special Operating Platform
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
              OmniFlow AI Engine (ENT-013) — Shared Orchestration Backbone
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Dynamic workflow generation, multi-agent AI task routing, and autonomous step
              execution across portfolio companies.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-700 tabular-nums shrink-0">
            {omniConsumers.length} Active Consumers · {omniPlanned.length} Optional / Planned
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4 whitespace-nowrap">Entity</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Lifecycle Stage</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Orchestration Role</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Engine Alignment</th>
                <th className="py-2.5 pl-4 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {entities.map((entity) => (
                <tr key={entity.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-4">
                    <span className="font-mono text-xs font-semibold text-slate-500 mr-2">
                      {entity.id}
                    </span>
                    <span className="text-xs font-medium text-slate-900">{entity.name}</span>
                  </td>
                  <td className="py-2.5 px-4">
                    <StageLabel stage={entity.stage} />
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">{entity.omniFlowRole}</td>
                  <td className="py-2.5 px-4 text-xs">
                    <span
                      className={
                        entity.gateCriteria.omniFlowAligned
                          ? 'text-emerald-700 font-medium'
                          : 'text-amber-700 font-medium'
                      }
                    >
                      {entity.gateCriteria.omniFlowAligned ? 'Aligned' : 'Pending Integration'}
                    </span>
                  </td>
                  <td className="py-2.5 pl-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyId === entity.id}
                      onClick={async () => {
                        setBusyId(entity.id);
                        try {
                          await onToggleOmniFlowAlignment(entity);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="text-xs font-medium text-blue-700 hover:text-blue-800 mr-3"
                    >
                      {entity.gateCriteria.omniFlowAligned ? 'Mark Pending' : 'Verify Alignment'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectEntity(entity.id)}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 1.5: The Davi Ecosystem */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Section 1.5 · ENT-001 Davidson AI LLC
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
              The Davi Ecosystem — Six Core Property & AI Modules
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onInspectEntity('ENT-001')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap self-start sm:self-auto"
          >
            Inspect Parent ENT-001
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-200">
          {daviModules.map((mod) => (
            <div
              key={mod.id}
              className="py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
            >
              <div className="lg:col-span-5 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-500">{mod.id}</span>
                  <span className="font-semibold text-slate-900">{mod.name}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{mod.scope}</p>
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label={`Stage for ${mod.name}`}
                  value={mod.stage}
                  disabled={busyId === mod.id}
                  onChange={async (e) => {
                    const nextStage = e.target.value as LifecycleStage;
                    setBusyId(mod.id);
                    try {
                      await onUpdateDaviModule(
                        mod.id,
                        { stage: nextStage },
                        'Davi Module Stage Updated',
                        `Updated ${mod.name} (${mod.id}) stage to ${nextStage}.`
                      );
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {LIFECYCLE_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  aria-label={`Standing for ${mod.name}`}
                  value={mod.standing}
                  disabled={busyId === mod.id}
                  onChange={async (e) => {
                    const nextStanding = e.target.value as GovernanceStanding;
                    setBusyId(mod.id);
                    try {
                      await onUpdateDaviModule(
                        mod.id,
                        { standing: nextStanding },
                        'Davi Module Standing Updated',
                        `Set ${mod.name} (${mod.id}) standing to ${nextStanding}.`
                      );
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="Nominal">Nominal</option>
                  <option value="Review Due">Review Due</option>
                  <option value="Gate Blocked">Gate Blocked</option>
                </select>
              </div>

              <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-3">
                <StandingIndicator standing={mod.standing} />
                <button
                  type="button"
                  disabled={busyId === mod.id}
                  onClick={async () => {
                    setBusyId(mod.id);
                    try {
                      await onUpdateDaviModule(
                        mod.id,
                        { complianceVerified: !mod.complianceVerified },
                        'Davi Compliance Toggled',
                        `${mod.name} (${mod.id}) compliance marked ${
                          !mod.complianceVerified ? 'Verified' : 'Unverified'
                        }.`
                      );
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded border whitespace-nowrap ${
                    mod.complianceVerified
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {mod.complianceVerified ? 'Compliance Verified' : 'Verify Compliance'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Shared Infrastructure Blast Radius */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Core Shared Infrastructure Dependencies
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Downstream subsidiary blast radius for core ROLLERO platform divisions.
        </p>

        <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
          {CORE_INFRA_IDS.map((coreId) => {
            const coreEntity = entities.find((e) => e.id === coreId);
            if (!coreEntity) return null;
            const dependents = entities.filter((e) => e.sharedDependencies.includes(coreId));

            return (
              <div key={coreId} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-700">{coreEntity.id}</span>
                    <span className="font-semibold text-slate-900">{coreEntity.name}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <StageLabel stage={coreEntity.stage} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{coreEntity.productDescription}</p>
                </div>

                <div className="text-xs text-slate-600 shrink-0 sm:text-right">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {dependents.length}
                  </span>{' '}
                  dependent LLCs
                  <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                    {dependents.map((d) => d.id).join(', ')}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
