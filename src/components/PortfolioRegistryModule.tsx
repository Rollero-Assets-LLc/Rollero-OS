import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  EXTERNAL_PLATFORM_OPTIONS,
  LIFECYCLE_STAGES,
  TARGET_PLATFORMS,
} from '../data/rolleroPortfolio';
import {
  GovernanceStanding,
  LifecycleStage,
  PlatformTarget,
  PortfolioEntity,
} from '../types/governance';
import { StageLabel, StandingIndicator } from './StatusText';

interface PortfolioRegistryModuleProps {
  entities: PortfolioEntity[];
  initialStageFilter?: LifecycleStage | 'All';
  onInspectEntity: (entityId: string) => void;
  onRestoreDefaults?: () => Promise<void>;
}

export function PortfolioRegistryModule({
  entities,
  initialStageFilter = 'All',
  onInspectEntity,
  onRestoreDefaults,
}: PortfolioRegistryModuleProps) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<LifecycleStage | 'All'>(initialStageFilter);
  const [platformFilter, setPlatformFilter] = useState<PlatformTarget | 'All'>('All');
  const [externalPlatformFilter, setExternalPlatformFilter] = useState<string>('All');
  const [standingFilter, setStandingFilter] = useState<GovernanceStanding | 'All'>('All');
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  async function handleRestore() {
    if (!onRestoreDefaults) return;
    setRestoreError(null);
    setRestoring(true);
    try {
      await onRestoreDefaults();
    } catch (err) {
      setRestoreError(
        err instanceof Error ? err.message : 'Unable to load default software products.'
      );
    } finally {
      setRestoring(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entities.filter((e) => {
      if (stageFilter !== 'All' && e.stage !== stageFilter) return false;
      if (platformFilter !== 'All' && e.platform !== platformFilter) return false;
      if (
        externalPlatformFilter !== 'All' &&
        !e.externalPlatforms.includes(externalPlatformFilter)
      ) {
        return false;
      }
      if (standingFilter !== 'All' && e.standing !== standingFilter) return false;
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.productDescription.toLowerCase().includes(q) ||
        e.externalPlatforms.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [entities, search, stageFilter, platformFilter, externalPlatformFilter, standingFilter]);

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, divisions, or platforms..."
              aria-label="Search software products"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by target platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value as PlatformTarget | 'All')}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
            >
              <option value="All">All Device Targets</option>
              {TARGET_PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by hosting platform"
              value={externalPlatformFilter}
              onChange={(e) => setExternalPlatformFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-700"
            >
              <option value="All">All Hosting Tools</option>
              {EXTERNAL_PLATFORM_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {(['All', 'Nominal', 'Review Due', 'Gate Blocked'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStandingFilter(st)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    standingFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'All' ? 'All Standings' : st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setStageFilter('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              stageFilter === 'All'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            All Stages ({entities.length})
          </button>
          {LIFECYCLE_STAGES.map((stage) => {
            const count = entities.filter((e) => e.stage === stage).length;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  stageFilter === stage
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {stage} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* High-density Portfolio Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Entity ID</th>
                <th className="py-3 px-4 whitespace-nowrap">Operating LLC / Division</th>
                <th className="py-3 px-4 whitespace-nowrap">Target & Environment</th>
                <th className="py-3 px-4 whitespace-nowrap">External Stack</th>
                <th className="py-3 px-4 whitespace-nowrap">Lifecycle Stage</th>
                <th className="py-3 px-4 whitespace-nowrap">Standing</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Monthly Cap</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-6 text-center">
                    {entities.length === 0 ? (
                      <div className="max-w-md mx-auto space-y-3">
                        <div className="font-display text-base font-semibold text-slate-900">
                          No software products loaded yet
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Your workspace directory is currently empty. Click below to restore the 4
                          default Rollero software products (Davi Ecosystem, ClarityStem, HivePilot,
                          and OmniFlow).
                        </p>
                        {restoreError && (
                          <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                            {restoreError}
                          </div>
                        )}
                        {onRestoreDefaults && (
                          <button
                            type="button"
                            disabled={restoring}
                            onClick={() => void handleRestore()}
                            className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md cursor-pointer"
                          >
                            {restoring ? 'Loading products...' : 'Load Default Software Products (4)'}
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-slate-500">
                        No software products match the active search or platform filters.
                      </span>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((entity) => {
                  const isCancelled = entity.stage === 'Cancelled / Archived';
                  return (
                    <tr
                      key={entity.id}
                      onClick={() => onInspectEntity(entity.id)}
                      className={`transition-colors duration-100 cursor-pointer ${
                        isCancelled ? 'bg-slate-50/70 opacity-75 hover:opacity-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {entity.id}
                      </td>
                      <td className="py-3 px-4 min-w-[230px]">
                        <div className="font-medium text-slate-900">{entity.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">
                          {entity.productDescription}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">
                        <div className="font-medium text-slate-800">{entity.platform}</div>
                        <div className="text-slate-500">{entity.stagingEnvironment}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 min-w-[200px]">
                        {entity.externalPlatforms.join(' · ')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StageLabel stage={entity.stage} />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StandingIndicator standing={entity.standing} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        ${entity.monthlyBudgetUsd.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectEntity(entity.id);
                          }}
                          className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
                        >
                          Open Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
