import {
  Activity,
  BarChart3,
  Building2,
  FileCheck2,
  GitBranch,
  History,
  Layers,
  Scale,
  X,
} from 'lucide-react';
import { GovernanceModuleId, PartnerName } from '../types/governance';

interface SidebarProps {
  activeModule: GovernanceModuleId;
  onSelectModule: (id: GovernanceModuleId) => void;
  activePartner: PartnerName;
  onSwitchPartner: (partner: PartnerName) => void;
  userEmail: string;
  onSignOut: () => void;
  onOpenPublicSite?: () => void;
  pendingGateCount: number;
  flaggedEntityCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: GovernanceModuleId;
  label: string;
  icon: typeof Activity;
}[] = [
  { id: 'overview', label: 'Executive Overview', icon: Activity },
  { id: 'portfolio', label: 'Portfolio Registry', icon: Building2 },
  { id: 'stage-gates', label: 'Stage-Gate Board', icon: GitBranch },
  { id: 'shared-platforms', label: 'Shared Platforms', icon: Layers },
  { id: 'ip-compliance', label: 'IP & Compliance', icon: FileCheck2 },
  { id: 'capital-partners', label: 'Capital & Partners', icon: Scale },
  { id: 'financials', label: 'Financials & P&L', icon: BarChart3 },
  { id: 'audit-trail', label: 'Audit Trail', icon: History },
];

export function Sidebar({
  activeModule,
  onSelectModule,
  activePartner,
  onSwitchPartner,
  userEmail,
  onSignOut,
  onOpenPublicSite,
  pendingGateCount,
  flaggedEntityCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[260px]">
      <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 block whitespace-nowrap">
            ROLLERO Assets LLC
          </span>
          <span className="text-xs text-slate-500 block mt-0.5 whitespace-nowrap">
            Portfolio Governance
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Governance Modules">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          const badgeCount =
            item.id === 'stage-gates'
              ? pendingGateCount
              : item.id === 'ip-compliance'
                ? flaggedEntityCount
                : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectModule(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-normal'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {badgeCount > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ml-2 ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3">
        <div>
          <div className="text-xs font-medium text-slate-500 mb-2">Acting Managing Partner</div>
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                { name: 'Pedro Guerrero-Davidson', role: 'Partner / CEO' },
                { name: 'Belinda Nanez', role: 'Partner / Project Mgr' },
              ] as const
            ).map((partner) => {
              const selected = activePartner === partner.name;
              return (
                <button
                  key={partner.name}
                  type="button"
                  onClick={() => onSwitchPartner(partner.name)}
                  className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 ${
                    selected
                      ? 'bg-white border-slate-300 text-slate-900 font-medium'
                      : 'bg-transparent border-transparent text-slate-600 hover:bg-white hover:border-slate-200'
                  }`}
                >
                  <div className="truncate">{partner.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">{partner.role}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500 truncate" title={userEmail}>
            {userEmail}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            {onOpenPublicSite && (
              <button
                type="button"
                onClick={onOpenPublicSite}
                className="text-[11px] font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Public Site
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="text-[11px] font-medium text-slate-700 hover:text-slate-900 underline underline-offset-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
