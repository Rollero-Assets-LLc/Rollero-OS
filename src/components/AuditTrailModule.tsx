import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuditEvent, GovernanceModuleId } from '../types/governance';

interface AuditTrailModuleProps {
  events: AuditEvent[];
  onExportAuditCsv: () => void;
}

export function AuditTrailModule({ events, onExportAuditCsv }: AuditTrailModuleProps) {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<GovernanceModuleId | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (moduleFilter !== 'all' && ev.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        ev.entityId.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q) ||
        ev.detail.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q)
      );
    });
  }, [events, search, moduleFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter audit events by entity, partner, or action..."
            aria-label="Search audit events"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <select
            aria-label="Filter by governance module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value as GovernanceModuleId | 'all')}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
          >
            <option value="all">All Modules</option>
            <option value="overview">Overview</option>
            <option value="portfolio">Portfolio Registry</option>
            <option value="stage-gates">Stage-Gate Board</option>
            <option value="shared-platforms">Shared Platforms</option>
            <option value="ip-compliance">IP & Compliance</option>
            <option value="capital-partners">Capital & Partners</option>
            <option value="financials">Financials & P&L</option>
            <option value="client-onboarding">Onboarding & Assets</option>
            <option value="rollero-news">RolleroNews</option>
            <option value="audit-trail">Activity Log</option>
          </select>

          <button
            type="button"
            onClick={onExportAuditCsv}
            className="px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            Export Audit CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                <th className="py-3 px-4 whitespace-nowrap">Entity</th>
                <th className="py-3 px-4 whitespace-nowrap">Action</th>
                <th className="py-3 px-4 whitespace-nowrap">Partner</th>
                <th className="py-3 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-4 text-center text-slate-500">
                    No audit trail records match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {ev.timestamp}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {ev.entityId}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {ev.action}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{ev.actor}</td>
                    <td className="py-3 px-4 text-slate-600">{ev.detail}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
