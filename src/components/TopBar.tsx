import { Download, FileText, Menu } from 'lucide-react';
import { STAFF_ROLE_PROFILES } from '../data/rolleroPortfolio';
import { BELINDA_BETA_EMAIL } from '../firebase';
import { GovernanceModuleId, StaffRoleKey } from '../types/governance';

interface TopBarProps {
  activeModule: GovernanceModuleId;
  activeStaffRole: StaffRoleKey;
  betaTestingAsBelinda: boolean;
  onOpenMobileNav: () => void;
  onOpenCharterModal: () => void;
  onExportCsv: () => void;
}

const MODULE_TITLES: Record<GovernanceModuleId, string> = {
  overview: 'My Role Dashboard',
  'client-onboarding': 'Onboarding & Connected Assets',
  portfolio: 'Software Products Directory',
  'stage-gates': 'Release Approvals',
  'shared-platforms': 'Shared Tech & Davi Suite',
  'omni-flow': 'OmniFlow Dispatch · Control Console',
  'relay-studio': 'Relay Studio · Social Media Agent',
  'rollero-news': 'Rollero Magazine · Access & Editorial',
  'ip-compliance': 'IP & Security Compliance',
  'capital-partners': 'Budgets & Partner Decisions',
  financials: 'Financials & P&L',
  'audit-trail': 'Activity Log',
  help: 'How-To & Help',
};

export function TopBar({
  activeModule,
  activeStaffRole,
  betaTestingAsBelinda,
  onOpenMobileNav,
  onOpenCharterModal,
  onExportCsv,
}: TopBarProps) {
  const roleLabel = STAFF_ROLE_PROFILES[activeStaffRole].shortLabel;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-xs font-medium text-blue-700 hidden sm:inline whitespace-nowrap">
            {betaTestingAsBelinda ? `Beta: ${BELINDA_BETA_EMAIL}` : roleLabel}
          </span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 truncate">
            {MODULE_TITLES[activeModule]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenCharterModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <FileText className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Charter</span>
        </button>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>
    </header>
  );
}
