import {
  Activity,
  BarChart3,
  Building2,
  FileCheck2,
  GitBranch,
  HelpCircle,
  History,
  Layers,
  Newspaper,
  Radio,
  Scale,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { STAFF_ROLE_PROFILES } from '../data/rolleroPortfolio';
import { BELINDA_BETA_EMAIL } from '../firebase';
import { GovernanceModuleId, StaffRoleKey } from '../types/governance';

interface SidebarProps {
  activeModule: GovernanceModuleId;
  onSelectModule: (id: GovernanceModuleId) => void;
  activeStaffRole: StaffRoleKey;
  onChangeStaffRole: (role: StaffRoleKey) => void;
  betaTestingAsBelinda: boolean;
  userEmail: string;
  onSignOut: () => void;
  onOpenPublicSite?: () => void;
  pendingGateCount: number;
  flaggedEntityCount: number;
  clientCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_GROUPS: {
  heading: string;
  items: {
    id: GovernanceModuleId;
    label: string;
    icon: typeof Activity;
  }[];
}[] = [
  {
    heading: 'Daily Operations',
    items: [
      { id: 'overview', label: 'My Role Dashboard', icon: Activity },
      { id: 'client-onboarding', label: 'Onboarding & Clients', icon: Users },
      { id: 'portfolio', label: 'Software Products', icon: Building2 },
    ],
  },
  {
    heading: 'Product & Security',
    items: [
      { id: 'stage-gates', label: 'Release Approvals', icon: GitBranch },
      { id: 'shared-platforms', label: 'Shared Tech & Davi', icon: Layers },
      { id: 'omni-flow', label: 'OmniFlow Dispatch', icon: Radio },
      { id: 'relay-studio', label: 'Relay Studio', icon: Sparkles },
      { id: 'rollero-news', label: 'Rollero Magazine', icon: Newspaper },
      { id: 'ip-compliance', label: 'IP & Security', icon: FileCheck2 },
    ],
  },
  {
    heading: 'Finance & Records',
    items: [
      { id: 'capital-partners', label: 'Budgets & Decisions', icon: Scale },
      { id: 'financials', label: 'Financials & P&L', icon: BarChart3 },
      { id: 'audit-trail', label: 'Activity Log', icon: History },
      { id: 'help', label: 'How-To & Help', icon: HelpCircle },
    ],
  },
];

export function Sidebar({
  activeModule,
  onSelectModule,
  activeStaffRole,
  onChangeStaffRole,
  betaTestingAsBelinda,
  userEmail,
  onSignOut,
  onOpenPublicSite,
  pendingGateCount,
  flaggedEntityCount,
  clientCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const currentRoleProfile = STAFF_ROLE_PROFILES[activeStaffRole];
  const displayEmail = betaTestingAsBelinda ? BELINDA_BETA_EMAIL : userEmail;

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[260px]">
      <div className="px-6 h-16 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 block whitespace-nowrap">
            ROLLERO OS
          </span>
          <span className="text-[11px] text-slate-500 block whitespace-nowrap">
            Staff Portal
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

      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto" aria-label="Workspace Modules">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">
              {group.heading}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                const isRolePrimary = currentRoleProfile.primaryModules.includes(item.id);
                const badgeCount =
                  item.id === 'stage-gates'
                    ? pendingGateCount
                    : item.id === 'ip-compliance'
                      ? flaggedEntityCount
                      : item.id === 'client-onboarding'
                        ? clientCount
                        : 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectModule(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-700 whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 text-white font-medium'
                        : isRolePrimary
                          ? 'text-slate-900 hover:bg-slate-100 font-medium'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-normal'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-white'
                            : isRolePrimary
                              ? 'text-blue-700'
                              : 'text-slate-400'
                        }`}
                      />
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
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3 shrink-0">
        <div>
          <label
            htmlFor="sidebar-staff-role"
            className="block text-[11px] font-medium text-slate-500 mb-1"
          >
            Role View
          </label>
          <select
            id="sidebar-staff-role"
            value={activeStaffRole}
            onChange={(e) => onChangeStaffRole(e.target.value as StaffRoleKey)}
            className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
          >
            {Object.values(STAFF_ROLE_PROFILES).map((profile) => (
              <option key={profile.key} value={profile.key}>
                {profile.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-600 truncate" title={displayEmail}>
            {displayEmail}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            {onOpenPublicSite && (
              <button
                type="button"
                onClick={onOpenPublicSite}
                className="text-[11px] font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                Website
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
