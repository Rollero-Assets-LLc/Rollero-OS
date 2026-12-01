import { Download, FileText, Menu, RotateCcw } from 'lucide-react';
import { GovernanceModuleId } from '../types/governance';

interface TopBarProps {
  activeModule: GovernanceModuleId;
  onOpenMobileNav: () => void;
  onOpenCharterModal: () => void;
  onExportCsv: () => void;
  onResetDemoState: () => void;
}

const MODULE_TITLES: Record<GovernanceModuleId, string> = {
  overview: 'Executive Overview',
  portfolio: 'Entity Portfolio & Lifecycle Registry',
  'stage-gates': 'Stage-Gate & Release Approvals',
  'shared-platforms': 'Shared Infrastructure & Ecosystems',
  'ip-compliance': 'IP Assignment & Legal Custody',
  'capital-partners': 'Capital Allocation & Partner Governance',
  financials: 'Post-Launch Financials & Analytics',
  'audit-trail': 'Governance Audit Trail',
};

export function TopBar({
  activeModule,
  onOpenMobileNav,
  onOpenCharterModal,
  onExportCsv,
  onResetDemoState,
}: TopBarProps) {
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
          <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
            ROLLERO Assets LLC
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
          onClick={onResetDemoState}
          title="Restore initial governance baseline"
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Baseline</span>
        </button>
        <button
          type="button"
          onClick={onOpenCharterModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <FileText className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Charter PDF</span>
        </button>
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Export Register</span>
        </button>
      </div>
    </header>
  );
}
