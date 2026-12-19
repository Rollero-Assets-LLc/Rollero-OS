import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  CLIENT_ROLE_PROFILES,
  getClientRoleProfilesForAsset,
  INITIAL_DAVI_SUBMODULES,
  OMNIFLOW_ASSET_ID,
  RELAY_STUDIO_ASSET_ID,
  ROLLERO_NEWS_ASSET_ID,
} from '../data/rolleroPortfolio';
import { BELINDA_BETA_EMAIL } from '../firebase';
import {
  ClientAccount,
  ClientRoleKey,
  DaviSubmodule,
  OverseenAsset,
} from '../types/governance';
import { resolveNewsAccessPolicy } from '../utils/accessControl';
import { RolleroNewsPortal } from './news/RolleroNewsPortal';
import { DaviHistoricalDatabase } from './davi/DaviHistoricalDatabase';
import { DaviTenantPortal } from './davi/DaviTenantPortal';
import { OmniFlowDispatchWorkspace } from './products/OmniFlowDispatchWorkspace';
import { RelayStudioWorkspace } from './products/RelayStudioWorkspace';
import {
  DAVI_DEMO_HISTORY_EMAIL,
  DAVI_LEASING_AGENT_NAME,
  DAVI_MAINTENANCE_SUPERVISOR_NAME,
  DAVI_PROPERTY_MANAGER_NAME,
  DAVI_TENANT_DEMO_NAME,
  isDaviDemoHistoryEmail,
  isDaviLeasingAgentEmail,
  isDaviMaintenanceSupervisorEmail,
  isDaviPropertyManagerEmail,
  isDaviTenantDemoEmail,
} from '../data/daviHistoricalData';
import { SupportChatWidget } from './SupportChatWidget';

interface ClientPortalShellProps {
  clientEntitlements: ClientAccount[];
  daviModules?: DaviSubmodule[];
  overseenAssets?: OverseenAsset[];
  daviAsset?: OverseenAsset;
  preferredAssetId?: string;
  userEmail: string;
  isStaffPreview: boolean;
  standaloneLabel?: string;
  onExitPreview?: () => void;
  onSwitchToRolleroOs?: () => void;
  onOpenPublicSite: () => void;
  onSignOut: () => void;
}

const DAVI_HELP_ITEMS = [
  {
    q: 'How do I check off daily work inside Davi?',
    a: 'Click any duty inside Today’s Checklist to mark it done. Use the Role dropdown (when previewing as staff) to see different checklists for Portfolio Owners, Property Managers, Compliance & Finance, and Maintenance Ops.',
  },
  {
    q: 'How do I switch between Davi and Rollero OS?',
    a: 'Staff members can click "Switch to Rollero OS" in the dark top bar to return to the full portfolio governance hub (budgets, release approvals, and client onboarding). Client logins only see their own Davi workspace.',
  },
  {
    q: 'How do I add more Davi modules for an organization?',
    a: 'Inside Rollero OS, open Onboarding & Clients, edit the client seat, and toggle any combination of DAVI-01 through DAVI-06 modules.',
  },
];

export function ClientPortalShell({
  clientEntitlements,
  daviModules,
  overseenAssets,
  daviAsset,
  preferredAssetId,
  userEmail,
  isStaffPreview,
  standaloneLabel,
  onExitPreview,
  onSwitchToRolleroOs,
  onOpenPublicSite,
  onSignOut,
}: ClientPortalShellProps) {
  const [selectedClientIndex, setSelectedClientIndex] = useState(() => {
    if (!preferredAssetId) return 0;
    const match = clientEntitlements.findIndex((c) => c.assetId === preferredAssetId);
    return match >= 0 ? match : 0;
  });

  useEffect(() => {
    if (!preferredAssetId) return;
    const match = clientEntitlements.findIndex((c) => c.assetId === preferredAssetId);
    if (match >= 0) {
      setSelectedClientIndex(match);
    }
  }, [preferredAssetId, clientEntitlements]);

  const isMaintenanceSupervisor = isDaviMaintenanceSupervisorEmail(userEmail);
  const activeClient = clientEntitlements[selectedClientIndex] ?? clientEntitlements[0];
  const isLeasingAgent = isDaviLeasingAgentEmail(activeClient?.clientEmail);
  const isPropertyManager = isDaviPropertyManagerEmail(activeClient?.clientEmail);
  const [previewRoleOverride, setPreviewRoleOverride] = useState<ClientRoleKey | null>(() =>
    isMaintenanceSupervisor ? 'maintenance-ops' : null
  );
  const [completedDuties, setCompletedDuties] = useState<Record<string, boolean>>({});
  const [openDaviHelp, setOpenDaviHelp] = useState<string>(DAVI_HELP_ITEMS[0].q);
  const [staffShowDemoHistory, setStaffShowDemoHistory] = useState<boolean>(
    () => isMaintenanceSupervisor
  );

  if (!activeClient) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-6 text-center space-y-3">
          <h1 className="font-display text-lg font-semibold text-slate-900">
            Account Setup in Progress
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your workspace for <span className="font-mono">{userEmail}</span> isn’t active yet.
            Contact your ROLLERO Assets onboarding lead ({BELINDA_BETA_EMAIL}) to finish setup.
          </p>
          <button
            type="button"
            onClick={onSignOut}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const activeAsset =
    overseenAssets?.find((a) => a.entityId === activeClient.assetId) ??
    (activeClient.assetId === 'ENT-001' ? daviAsset : undefined);
  const availableRolePresets = getClientRoleProfilesForAsset(activeClient.assetId);
  const validOverride =
    previewRoleOverride && availableRolePresets.some((p) => p.key === previewRoleOverride)
      ? previewRoleOverride
      : null;

  const effectiveRoleKey: ClientRoleKey =
    isStaffPreview && validOverride ? validOverride : activeClient.clientRoleKey;
  const roleProfile = CLIENT_ROLE_PROFILES[effectiveRoleKey];

  const availableModules = daviModules?.length ? daviModules : INITIAL_DAVI_SUBMODULES;
  const visibleModules =
    isStaffPreview && validOverride
      ? availableModules.filter((m) => roleProfile.defaultModules.includes(m.id))
      : availableModules.filter((m) => activeClient.enabledModules.includes(m.id));

  const duties =
    isStaffPreview && validOverride
      ? roleProfile.defaultDuties
      : activeClient.assignedDuties?.length
        ? activeClient.assignedDuties
        : roleProfile.defaultDuties;

  const doneCount = duties.filter((d) => completedDuties[d]).length;

  function toggleDuty(duty: string) {
    setCompletedDuties((prev) => ({
      ...prev,
      [duty]: !prev[duty],
    }));
  }

  const isRolleroNews = activeClient.assetId === ROLLERO_NEWS_ASSET_ID;
  const newsPolicy = isRolleroNews
    ? resolveNewsAccessPolicy({
        userLevel: 'level-2-client',
        clientStatus: activeClient.status,
        clientRoleKey: effectiveRoleKey,
        clientModules:
          isStaffPreview && validOverride
            ? roleProfile.defaultModules
            : activeClient.enabledModules,
        assetConnectionStatus: activeAsset?.connectionStatus,
      })
    : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {isStaffPreview && (
        <div className="bg-slate-900 text-white px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-blue-300">
              {standaloneLabel ? `${standaloneLabel} · Standalone` : 'Client Preview'}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>
            <span>
              {standaloneLabel ? (
                <>
                  Signed in as <span className="font-mono">{userEmail}</span>
                </>
              ) : (
                <>
                  Viewing portal as <span className="font-mono">{activeClient.clientEmail}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="preview-client-role" className="text-slate-300">
              Role View:
            </label>
            <select
              id="preview-client-role"
              value={effectiveRoleKey}
              onChange={(e) => setPreviewRoleOverride(e.target.value as ClientRoleKey)}
              className="px-2 py-1 text-xs bg-slate-800 border border-slate-700 rounded text-white"
            >
              {availableRolePresets.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.title}
                </option>
              ))}
            </select>
            {(onSwitchToRolleroOs || onExitPreview) && (
              <button
                type="button"
                onClick={onSwitchToRolleroOs ?? onExitPreview}
                className="inline-flex items-center gap-1 px-3 py-1 bg-white text-slate-900 font-medium rounded hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{standaloneLabel ? 'Switch to Rollero OS' : 'Back to Rollero OS'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Client Workspace Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-display font-bold text-slate-900 whitespace-nowrap">
              {activeClient.assetName}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium text-blue-700 truncate">
              {activeClient.organizationName}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            Welcome, {activeClient.clientName} · {roleProfile.shortLabel} · {activeClient.status}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {clientEntitlements.length > 1 && (
            <select
              aria-label="Switch organization workspace"
              value={selectedClientIndex}
              onChange={(e) => {
                setSelectedClientIndex(Number(e.target.value));
                setPreviewRoleOverride(null);
              }}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            >
              {clientEntitlements.map((c, idx) => (
                <option key={c.id} value={idx}>
                  {c.organizationName} ({CLIENT_ROLE_PROFILES[c.clientRoleKey].shortLabel})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onOpenPublicSite}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            Website
          </button>
          {!isStaffPreview && (
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
            >
              Sign Out
            </button>
          )}
        </div>
      </header>

      {isRolleroNews && newsPolicy ? (
        !newsPolicy.allowed ? (
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-6 text-center space-y-2">
              <h1 className="font-display text-lg font-semibold text-slate-900">
                {newsPolicy.roleLabel}
              </h1>
              <p className="text-xs text-slate-600 leading-relaxed">{newsPolicy.blockReason}</p>
            </div>
          </main>
        ) : (
          <RolleroNewsPortal
            accessLevel="level-2-client"
            userEmail={activeClient.clientEmail}
            roleLabel={newsPolicy.roleLabel}
            organizationName={activeClient.organizationName}
            canEditEditorial={newsPolicy.canEditEditorial}
            enabledModules={newsPolicy.enabledModules}
            connectionStatus={activeAsset?.connectionStatus ?? 'Connected'}
            embedMode="standalone"
          />
        )
      ) : activeClient.assetId === OMNIFLOW_ASSET_ID ? (
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          <OmniFlowDispatchWorkspace
            accessLevel="level-2-client"
            userEmail={activeClient.clientEmail}
            roleLabel={roleProfile.shortLabel}
            organizationName={activeClient.organizationName}
            connectionStatus={activeAsset?.connectionStatus ?? 'Connected'}
            canResolveEscalations={
              effectiveRoleKey === 'omniflow-supervisor' ||
              activeClient.enabledModules.includes('OMNI-ESCALATIONS')
            }
          />
        </main>
      ) : activeClient.assetId === RELAY_STUDIO_ASSET_ID ? (
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          <RelayStudioWorkspace
            accessLevel="level-2-client"
            roleLabel={roleProfile.shortLabel}
            organizationName={activeClient.organizationName}
            connectionStatus={activeAsset?.connectionStatus ?? 'Connected'}
            enabledModules={
              isStaffPreview && validOverride
                ? roleProfile.defaultModules
                : activeClient.enabledModules
            }
          />
        </main>
      ) : activeClient.assetId === 'ENT-001' &&
        (effectiveRoleKey === 'tenant-resident' ||
          (!isStaffPreview && isDaviTenantDemoEmail(activeClient.clientEmail))) ? (
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          <DaviTenantPortal
            tenantEmail={activeClient.clientEmail}
            tenantName={
              isDaviTenantDemoEmail(activeClient.clientEmail)
                ? DAVI_TENANT_DEMO_NAME
                : activeClient.clientName
            }
          />
        </main>
      ) : (
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Role & Duties Summary Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Your Role</div>
            <div className="font-display text-base font-semibold text-slate-900 mt-1.5">
              {roleProfile.shortLabel}
            </div>
            <div className="text-xs text-slate-600 mt-1">{activeClient.clientName}</div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Managed Portfolio Units</div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1.5">
              {activeClient.unitAllocation.toLocaleString()}
            </div>
            <div className="text-xs text-slate-600 mt-1">{activeClient.organizationName}</div>
          </div>

          <div className="p-5">
            <div className="text-xs font-medium text-slate-500">Enabled Davi Tools</div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1.5">
              {visibleModules.length}
            </div>
            <div className="text-xs text-slate-600 mt-1">
              {doneCount}/{duties.length} daily tasks checked
            </div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Account Status</div>
              <div className="text-sm font-semibold text-blue-700 mt-1.5">
                {activeClient.status}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenPublicSite}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap cursor-pointer"
            >
              <span>Davi Product Page</span>
            </button>
          </div>
        </section>

        {/* 20-Year Historical Portfolio Database & Live Tenant Queue */}
        {isDaviDemoHistoryEmail(activeClient.clientEmail) ||
        isLeasingAgent ||
        isPropertyManager ||
        isMaintenanceSupervisor ||
        (isStaffPreview && staffShowDemoHistory) ? (
          <div className="space-y-2">
            {!isDaviDemoHistoryEmail(activeClient.clientEmail) &&
              !isLeasingAgent &&
              !isPropertyManager &&
              !isMaintenanceSupervisor &&
              isStaffPreview && (
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setStaffShowDemoHistory(false)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Hide 20-Yr Demo Portfolio
                  </button>
                </div>
              )}
            <DaviHistoricalDatabase
              organizationName={activeClient.organizationName}
              attachedEmail={
                isDaviDemoHistoryEmail(activeClient.clientEmail) ||
                isLeasingAgent ||
                isPropertyManager
                  ? activeClient.clientEmail
                  : DAVI_DEMO_HISTORY_EMAIL
              }
              operatorEmail={
                isMaintenanceSupervisor
                  ? userEmail
                  : isDaviDemoHistoryEmail(activeClient.clientEmail) ||
                      isLeasingAgent ||
                      isPropertyManager
                    ? activeClient.clientEmail
                    : userEmail
              }
              operatorName={
                isMaintenanceSupervisor
                  ? DAVI_MAINTENANCE_SUPERVISOR_NAME
                  : isPropertyManager
                    ? DAVI_PROPERTY_MANAGER_NAME
                    : isLeasingAgent
                      ? DAVI_LEASING_AGENT_NAME
                      : isDaviDemoHistoryEmail(activeClient.clientEmail)
                        ? 'Harborview Portfolio Team'
                        : activeClient.clientName
              }
              initialTab={
                isMaintenanceSupervisor
                  ? 'maintenance'
                  : isPropertyManager
                    ? 'live'
                    : isLeasingAgent
                      ? 'leases'
                      : 'financials'
              }
              focusMaintenance={isMaintenanceSupervisor}
            />
          </div>
        ) : isStaffPreview ? (
          <section className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-900">20-Year Demo Portfolio (2006–2026):</span>{' '}
              Attached to client login <span className="font-mono text-slate-800">{DAVI_DEMO_HISTORY_EMAIL}</span>.
            </div>
            <button
              type="button"
              onClick={() => setStaffShowDemoHistory(true)}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              Preview 20-Yr Demo Ledger
            </button>
          </section>
        ) : null}

        {/* Role-Specific Daily Checklist + Workflows */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-blue-700">Today’s Checklist</div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {doneCount}/{duties.length}
              </span>
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-1">
              {roleProfile.shortLabel} Duties
            </h2>
            <p className="text-xs text-slate-600 mt-1">{roleProfile.description}</p>

            <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
              {duties.map((duty) => {
                const done = Boolean(completedDuties[duty]);
                return (
                  <button
                    key={duty}
                    type="button"
                    onClick={() => toggleDuty(duty)}
                    className="w-full py-3 flex items-start gap-2.5 text-left hover:bg-slate-50 px-1"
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

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Your Key Workflows
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Automated workflows tailored to your {roleProfile.shortLabel} seat.
                </p>
              </div>
              <Layers className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-3 divide-y divide-slate-200">
              {roleProfile.focusWorkflows.map((wf) => (
                <div
                  key={wf.title}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{wf.title}</div>
                    <p className="text-xs text-slate-600 mt-0.5">{wf.detail}</p>
                  </div>
                  <span className="text-xs font-semibold text-blue-700 whitespace-nowrap">
                    {wf.metricLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enabled Davi Submodules Scoped to Client */}
        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Your Enabled Davi Ecosystem Tools
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configured for {activeClient.organizationName} during onboarding.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
              <span>Private Organization Workspace</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleModules.map((mod) => (
              <div key={mod.id} className="p-4 border border-slate-200 rounded-md space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-900">{mod.name}</div>
                  <span className="text-xs font-medium text-blue-700 whitespace-nowrap">
                    {mod.stage}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{mod.scope}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Built-in How-To & Help Section */}
        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              How-To &amp; Help inside Davi
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {DAVI_HELP_ITEMS.map((item) => {
              const isOpen = openDaviHelp === item.q;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDaviHelp(isOpen ? '' : item.q)}
                    className="w-full px-6 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="text-sm font-medium text-slate-900">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="px-6 pb-4 text-xs text-slate-600 leading-relaxed max-w-[78ch]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
      )}

      <SupportChatWidget
        surfaceLabel={
          activeClient.assetId === 'ENT-001'
            ? effectiveRoleKey === 'tenant-resident' ||
              (!isStaffPreview && isDaviTenantDemoEmail(activeClient.clientEmail))
              ? 'Davi Resident Portal'
              : 'Davi Operations Workspace'
            : activeClient.assetName
        }
        userEmail={userEmail}
        userName={
          isMaintenanceSupervisor
            ? DAVI_MAINTENANCE_SUPERVISOR_NAME
            : isPropertyManager
              ? DAVI_PROPERTY_MANAGER_NAME
              : isLeasingAgent
                ? DAVI_LEASING_AGENT_NAME
                : isDaviTenantDemoEmail(activeClient.clientEmail)
                  ? DAVI_TENANT_DEMO_NAME
                  : activeClient.clientName
        }
        userRole={
          activeClient.assetId === 'ENT-001'
            ? effectiveRoleKey === 'tenant-resident' ||
              (!isStaffPreview && isDaviTenantDemoEmail(activeClient.clientEmail))
              ? 'tenant'
              : isDaviDemoHistoryEmail(activeClient.clientEmail) ||
                  isLeasingAgent ||
                  isPropertyManager ||
                  isMaintenanceSupervisor
                ? 'manager'
                : 'staff'
            : 'staff'
        }
        canRouteToHarborviewLive={
          activeClient.assetId === 'ENT-001' &&
          (isDaviTenantDemoEmail(userEmail) ||
            isDaviDemoHistoryEmail(userEmail) ||
            isLeasingAgent ||
            isPropertyManager ||
            isMaintenanceSupervisor)
        }
      />
    </div>
  );
}
