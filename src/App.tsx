import { useEffect, useMemo, useRef, useState } from 'react';
import { AuditTrailModule } from './components/AuditTrailModule';
import { AuthGate } from './components/AuthGate';
import { CapitalPartnersModule } from './components/CapitalPartnersModule';
import { CharterModal } from './components/CharterModal';
import { ClientPortalShell } from './components/ClientPortalShell';
import { EntityInspectorDrawer } from './components/EntityInspectorDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FinancialsModule } from './components/FinancialsModule';
import { HelpAndHowToModule } from './components/HelpAndHowToModule';
import { IpComplianceModule } from './components/IpComplianceModule';
import { PublicSiteShell } from './components/marketing/PublicSiteShell';
import { OnboardingAndAssetsModule } from './components/OnboardingAndAssetsModule';
import { OverviewModule } from './components/OverviewModule';
import { PortfolioRegistryModule } from './components/PortfolioRegistryModule';
import { RolleroNewsPortal } from './components/news/RolleroNewsPortal';
import { OmniFlowDispatchWorkspace } from './components/products/OmniFlowDispatchWorkspace';
import { RelayStudioWorkspace } from './components/products/RelayStudioWorkspace';
import { SharedPlatformsModule } from './components/SharedPlatformsModule';
import { Sidebar } from './components/Sidebar';
import { StageGateModule } from './components/StageGateModule';
import { SupportChatWidget } from './components/SupportChatWidget';
import { TopBar } from './components/TopBar';
import {
  FirebaseGovernanceProvider,
  useFirebaseGovernance,
} from './context/FirebaseGovernanceContext';
import {
  CLIENT_ROLE_PROFILES,
  INITIAL_DAVI_SUBMODULES,
  OMNIFLOW_ASSET_ID,
  RELAY_STUDIO_ASSET_ID,
  RELAY_STUDIO_SUBMODULES,
  ROLLERO_NEWS_ASSET_ID,
  ROLLERO_NEWS_SUBMODULES,
  OMNIFLOW_SUBMODULES,
} from './data/rolleroPortfolio';
import {
  DAVI_DEMO_ORG_NAME,
  DAVI_MAINTENANCE_SUPERVISOR_NAME,
  isDaviMaintenanceSupervisorEmail,
} from './data/daviHistoricalData';
import {
  ClientAccount,
  ClientRoleKey,
  DaviSubmodule,
  GovernanceModuleId,
  LifecycleStage,
  OverseenAsset,
  PortfolioEntity,
} from './types/governance';
import { resolveNewsAccessPolicy } from './utils/accessControl';
import {
  getPortalProjectFromPage,
  getProjectDomainConfigForPage,
  MarketingPageId,
  PortalProjectTarget,
  PROJECT_DOMAIN_CONFIGS,
  resolveDomainContext,
} from './utils/domainRouting';
import {
  countPendingStageGates,
  filterComplianceFlaggedProjects,
} from './utils/projectLifecycle';

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

type StandaloneProductKey = 'davi-ecosystem' | 'omni-flow' | 'relay-studio' | 'rollero-news';

function isStandaloneProduct(target: PortalProjectTarget | null): target is StandaloneProductKey {
  return (
    target === 'davi-ecosystem' ||
    target === 'omni-flow' ||
    target === 'relay-studio' ||
    target === 'rollero-news'
  );
}

function buildStaffStandaloneAccount(
  product: StandaloneProductKey,
  userEmail: string,
  daviModules: DaviSubmodule[],
  overseenAssets: OverseenAsset[]
): ClientAccount {
  const specs: Record<
    StandaloneProductKey,
    { assetId: string; assetName: string; roleKey: ClientRoleKey; modules: string[]; units: number }
  > = {
    'davi-ecosystem': {
      assetId: 'ENT-001',
      assetName: 'Davi AI Portfolio Ecosystem',
      roleKey: 'portfolio-owner',
      modules: (daviModules.length ? daviModules : INITIAL_DAVI_SUBMODULES).map((m) => m.id),
      units: 1000,
    },
    'omni-flow': {
      assetId: OMNIFLOW_ASSET_ID,
      assetName: 'OmniFlow Dispatch',
      roleKey: 'omniflow-supervisor',
      modules: OMNIFLOW_SUBMODULES.map((m) => m.id),
      units: 42,
    },
    'relay-studio': {
      assetId: RELAY_STUDIO_ASSET_ID,
      assetName: 'Relay Studio (HivePilot)',
      roleKey: 'relay-director',
      modules: RELAY_STUDIO_SUBMODULES.map((m) => m.id),
      units: 4,
    },
    'rollero-news': {
      assetId: ROLLERO_NEWS_ASSET_ID,
      assetName: 'Rollero Magazine',
      roleKey: 'news-contributor',
      modules: ROLLERO_NEWS_SUBMODULES.map((m) => m.id),
      units: 1,
    },
  };
  const spec = specs[product];
  const asset = overseenAssets.find((a) => a.entityId === spec.assetId);
  const isFrankSupervisor =
    product === 'davi-ecosystem' && isDaviMaintenanceSupervisorEmail(userEmail);
  const effectiveRoleKey: ClientRoleKey = isFrankSupervisor ? 'maintenance-ops' : spec.roleKey;
  const roleProfile = CLIENT_ROLE_PROFILES[effectiveRoleKey];
  return {
    id: `standalone-${product}`,
    workspaceId: 'staff-standalone',
    ownerUid: 'staff',
    allowedEmails: [userEmail],
    clientEmail: userEmail,
    clientName: isFrankSupervisor
      ? `${DAVI_MAINTENANCE_SUPERVISOR_NAME} (Maintenance Supervisor)`
      : 'ROLLERO Staff Operator',
    organizationName: isFrankSupervisor ? DAVI_DEMO_ORG_NAME : (asset?.name ?? spec.assetName),
    clientRoleKey: effectiveRoleKey,
    assignedDuties: roleProfile.defaultDuties,
    assetId: spec.assetId,
    assetName: spec.assetName,
    enabledModules: isFrankSupervisor ? roleProfile.defaultModules : spec.modules,
    unitAllocation: isFrankSupervisor ? 240 : spec.units,
    status: 'Active',
    onboardedBy: userEmail,
    notes: isFrankSupervisor
      ? 'Maintenance Supervisor landing session for Harborview Residential Group.'
      : 'Standalone product launch session.',
  };
}

function GovernanceShell() {
  const {
    user,
    authReady,
    loadingData,
    authError,
    authNotice,
    needsEmailVerification,
    userLevel,
    workspace,
    activePartner,
    activeStaffRole,
    betaTestingAsBelinda,
    previewClientAccount,
    entities,
    daviModules,
    stageGateRequests,
    resolutions,
    financialEntries,
    staffAccounts,
    overseenAssets,
    clientAccounts,
    clientEntitlements,
    auditEvents,
    signInWithEmailPassword,
    signInWithGoogle,
    activateAccountWithEmailPassword,
    sendPasswordReset,
    resendVerificationEmail,
    refreshEmailVerification,
    clearAuthMessages,
    signOutUser,
    switchPartnerPersona,
    setActiveStaffRole,
    toggleBetaBelindaSession,
    setPreviewClientAccount,
    updateEntity,
    updateDaviModule,
    submitStageGateRequest,
    decideStageGateRequest,
    cancelGateRequest,
    removeGateRequest,
    proposeResolution,
    signResolution,
    recordFinancialEntry,
    removeFinancialEntry,
    provisionStaffAccount,
    editStaffAccount,
    updateOverseenAsset,
    onboardClientAccount,
    editClientAccount,
    revokeClientAccount,
    updateAllowedEmails,
    resetBaseline,
  } = useFirebaseGovernance();

  const initialDomain = useMemo(
    () =>
      resolveDomainContext(
        typeof window !== 'undefined' ? window.location.hostname : '',
        typeof window !== 'undefined' ? window.location.search : '',
        typeof window !== 'undefined' ? window.location.pathname : ''
      ),
    []
  );

  const [activePage, setActivePage] = useState<MarketingPageId>(initialDomain.initialPage);
  const [portalProject, setPortalProject] = useState<PortalProjectTarget | null>(
    initialDomain.portalTarget
  );
  const [activeModule, setActiveModule] = useState<GovernanceModuleId>(
    initialDomain.config.portalModule
  );
  const [portfolioStageFilter, setPortfolioStageFilter] = useState<LifecycleStage | 'All'>('All');
  const [inspectedEntityId, setInspectedEntityId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [charterModalOpen, setCharterModalOpen] = useState(false);
  const [activeSurface, setActiveSurface] = useState<'public' | 'portal'>(
    initialDomain.initialSurface
  );
  const [standaloneProduct, setStandaloneProduct] = useState<StandaloneProductKey | null>(
    isStandaloneProduct(initialDomain.portalTarget) ? initialDomain.portalTarget : null
  );
  const didAutoRouteSupervisor = useRef(false);

  useEffect(() => {
    const config = getProjectDomainConfigForPage(activePage);
    document.title = config.pageTitle;
  }, [activePage]);

  useEffect(() => {
    if (!user) {
      didAutoRouteSupervisor.current = false;
      return;
    }
    if (
      !didAutoRouteSupervisor.current &&
      activeSurface === 'portal' &&
      !needsEmailVerification &&
      isDaviMaintenanceSupervisorEmail(user.email)
    ) {
      didAutoRouteSupervisor.current = true;
      setStandaloneProduct('davi-ecosystem');
      setPortalProject('davi-ecosystem');
    }
  }, [activeSurface, needsEmailVerification, user]);

  function handleOpenPortal(targetProject?: PortalProjectTarget | null) {
    const resolvedTarget = targetProject ?? getPortalProjectFromPage(activePage);
    setPortalProject(resolvedTarget);
    if (isStandaloneProduct(resolvedTarget)) {
      setStandaloneProduct(resolvedTarget);
    } else {
      setStandaloneProduct(null);
    }
    const config = PROJECT_DOMAIN_CONFIGS[resolvedTarget ?? 'landing'];
    setActiveModule(config.portalModule);
    setActiveSurface('portal');
  }

  if (activeSurface === 'public') {
    return (
      <PublicSiteShell
        activePage={activePage}
        onNavigatePage={(page) => {
          setActivePage(page);
          setPortalProject(getPortalProjectFromPage(page));
        }}
        isSignedIn={Boolean(user && !needsEmailVerification)}
        userEmail={user?.email ?? ''}
        userLevel={userLevel}
        overseenAssets={overseenAssets}
        clientAccounts={clientAccounts}
        clientEntitlements={clientEntitlements}
        onOpenPortal={handleOpenPortal}
        onOpenOnboarding={() => {
          setPortalProject('rollero-os');
          setActiveModule('client-onboarding');
          setActiveSurface('portal');
        }}
        onSignOut={user ? signOutUser : undefined}
      />
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm text-slate-500">Initializing ROLLERO OS Partner Portal...</div>
      </div>
    );
  }

  if (!user || needsEmailVerification) {
    return (
      <AuthGate
        onSignIn={signInWithEmailPassword}
        onSignInWithGoogle={signInWithGoogle}
        onActivateAccount={activateAccountWithEmailPassword}
        onResetPassword={sendPasswordReset}
        onResendVerification={resendVerificationEmail}
        onRefreshVerification={refreshEmailVerification}
        onSignOutUnverified={signOutUser}
        onClearMessages={clearAuthMessages}
        needsEmailVerification={needsEmailVerification}
        pendingUserEmail={user?.email}
        error={authError}
        notice={authNotice}
        portalProject={portalProject}
        onBackToSite={() => setActiveSurface('public')}
      />
    );
  }

  const preferredAssetId = PROJECT_DOMAIN_CONFIGS[portalProject ?? 'landing'].preferredAssetId;

  if (userLevel === 'level-2-client') {
    return (
      <ClientPortalShell
        clientEntitlements={clientEntitlements}
        daviModules={daviModules}
        overseenAssets={overseenAssets}
        preferredAssetId={preferredAssetId}
        userEmail={user.email ?? 'Client'}
        isStaffPreview={false}
        onOpenPublicSite={() => setActiveSurface('public')}
        onSignOut={async () => {
          await signOutUser();
          setActiveSurface('public');
        }}
      />
    );
  }

  if (previewClientAccount) {
    const daviAsset = overseenAssets.find((a) => a.entityId === 'ENT-001');
    return (
      <ClientPortalShell
        clientEntitlements={[previewClientAccount]}
        daviModules={daviModules}
        overseenAssets={overseenAssets}
        daviAsset={daviAsset}
        preferredAssetId={previewClientAccount.assetId}
        userEmail={user.email ?? 'Staff'}
        isStaffPreview={true}
        onExitPreview={() => setPreviewClientAccount(null)}
        onOpenPublicSite={() => setActiveSurface('public')}
        onSignOut={async () => {
          await signOutUser();
          setActiveSurface('public');
        }}
      />
    );
  }

  if (standaloneProduct) {
    const daviAsset = overseenAssets.find((a) => a.entityId === 'ENT-001');
    const targetConfig = PROJECT_DOMAIN_CONFIGS[standaloneProduct];
    const standaloneAccount = buildStaffStandaloneAccount(
      standaloneProduct,
      user.email ?? 'staff@rolleroassets.com',
      daviModules,
      overseenAssets
    );
    return (
      <ClientPortalShell
        clientEntitlements={[standaloneAccount]}
        daviModules={daviModules}
        overseenAssets={overseenAssets}
        daviAsset={daviAsset}
        preferredAssetId={standaloneAccount.assetId}
        userEmail={user.email ?? 'Staff'}
        isStaffPreview={true}
        standaloneLabel={targetConfig.softwareTitle}
        onSwitchToRolleroOs={() => {
          setStandaloneProduct(null);
          setPortalProject('rollero-os');
          setActiveModule('overview');
        }}
        onOpenPublicSite={() => {
          setActivePage(targetConfig.marketingPage);
          setActiveSurface('public');
        }}
        onSignOut={async () => {
          await signOutUser();
          setStandaloneProduct(null);
          setActiveSurface('public');
        }}
      />
    );
  }

  const inspectedEntity = entities.find((e) => e.id === inspectedEntityId) ?? null;
  const pendingGateCount = countPendingStageGates(stageGateRequests);
  const flaggedEntityCount = filterComplianceFlaggedProjects(entities).length;

  function handleNavigateModule(module: GovernanceModuleId, stageFilter?: LifecycleStage | 'All') {
    if (stageFilter !== undefined) {
      setPortfolioStageFilter(stageFilter);
    } else if (module === 'portfolio') {
      setPortfolioStageFilter('All');
    }
    setActiveModule(module);
  }

  function handleExportRegisterCsv() {
    const headers = [
      'Entity ID',
      'Operating LLC',
      'Product / Description',
      'Target Platform',
      'Staging Environment',
      'External Platforms',
      'Lifecycle Stage',
      'Standing',
      'Lead Partner',
      'Monthly Budget USD',
      'IP Assigned',
      'Domain Custody',
      'OSS Audited',
      'Last Reviewed',
    ];
    const rows = entities.map((e) => [
      e.id,
      e.name,
      e.productDescription,
      e.platform,
      e.stagingEnvironment,
      e.externalPlatforms.join('; '),
      e.stage,
      e.standing,
      e.leadPartner,
      String(e.monthlyBudgetUsd),
      String(e.ipAssigned),
      String(e.domainCustodyVerified),
      String(e.ossLicenseAudited),
      e.lastReviewed,
    ]);
    downloadCsv('ROLLERO_Portfolio_Register.csv', headers, rows);
  }

  function handleExportAuditCsv() {
    const headers = ['ID', 'Timestamp', 'Actor', 'Module', 'Entity ID', 'Action', 'Detail'];
    const rows = auditEvents.map((ev) => [
      ev.id,
      ev.timestamp,
      ev.actor,
      ev.module,
      ev.entityId,
      ev.action,
      ev.detail,
    ]);
    downloadCsv('ROLLERO_Governance_Audit_Trail.csv', headers, rows);
  }

  async function handleToggleComplianceField(
    entity: PortfolioEntity,
    field: 'ipAssigned' | 'domainCustodyVerified' | 'ossLicenseAudited'
  ) {
    const nextVal = !entity[field];
    const patch: Partial<PortfolioEntity> = { [field]: nextVal };
    if (field === 'ipAssigned') {
      patch.gateCriteria = { ...entity.gateCriteria, ipAssignmentSigned: nextVal };
      if (nextVal && entity.standing === 'Gate Blocked' && !entity.blockerSummary?.includes('audit')) {
        patch.standing = 'Nominal';
        patch.blockerSummary = null;
      }
    }
    await updateEntity(entity.id, patch, {
      module: 'ip-compliance',
      action: 'Compliance Custody Updated',
      detail: `${entity.name} (${entity.id}) ${field} set to ${nextVal}.`,
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={(mod) => handleNavigateModule(mod)}
        activeStaffRole={activeStaffRole}
        onChangeStaffRole={setActiveStaffRole}
        betaTestingAsBelinda={betaTestingAsBelinda}
        userEmail={user.email ?? 'Partner'}
        onSignOut={async () => {
          await signOutUser();
          setActiveSurface('public');
        }}
        onOpenPublicSite={() => setActiveSurface('public')}
        pendingGateCount={pendingGateCount}
        flaggedEntityCount={flaggedEntityCount}
        clientCount={clientAccounts.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeModule={activeModule}
          activeStaffRole={activeStaffRole}
          betaTestingAsBelinda={betaTestingAsBelinda}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenCharterModal={() => setCharterModalOpen(true)}
          onExportCsv={handleExportRegisterCsv}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {loadingData ? (
            <div className="space-y-6" aria-label="Loading governance records">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-28 bg-white border border-slate-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 bg-white border border-slate-200 rounded-lg animate-pulse" />
            </div>
          ) : (
            <>
              {activeModule === 'overview' && (
                <OverviewModule
                  entities={entities}
                  daviModules={daviModules}
                  stageGateRequests={stageGateRequests}
                  staffAccounts={staffAccounts}
                  overseenAssets={overseenAssets}
                  clientAccounts={clientAccounts}
                  financialEntries={financialEntries}
                  activePartner={activePartner}
                  activeStaffRole={activeStaffRole}
                  betaTestingAsBelinda={betaTestingAsBelinda}
                  onSelectStaffRole={setActiveStaffRole}
                  onSwitchPartner={switchPartnerPersona}
                  onToggleBetaBelinda={toggleBetaBelindaSession}
                  onNavigateModule={handleNavigateModule}
                  onInspectEntity={(id) => setInspectedEntityId(id)}
                  onResetBaseline={resetBaseline}
                />
              )}

              {activeModule === 'client-onboarding' && (
                <OnboardingAndAssetsModule
                  staffAccounts={staffAccounts}
                  overseenAssets={overseenAssets}
                  clientAccounts={clientAccounts}
                  daviModules={daviModules}
                  betaTestingAsBelinda={betaTestingAsBelinda}
                  onToggleBetaBelinda={toggleBetaBelindaSession}
                  onProvisionStaff={provisionStaffAccount}
                  onEditStaff={editStaffAccount}
                  onUpdateAsset={updateOverseenAsset}
                  onOnboardClient={onboardClientAccount}
                  onEditClient={editClientAccount}
                  onRevokeClient={revokeClientAccount}
                  onPreviewClient={(client) => setPreviewClientAccount(client)}
                />
              )}

              {activeModule === 'portfolio' && (
                <PortfolioRegistryModule
                  key={portfolioStageFilter}
                  entities={entities}
                  initialStageFilter={portfolioStageFilter}
                  onInspectEntity={(id) => setInspectedEntityId(id)}
                  onRestoreDefaults={resetBaseline}
                />
              )}

              {activeModule === 'stage-gates' && (
                <StageGateModule
                  entities={entities}
                  requests={stageGateRequests}
                  onInspectEntity={(id) => setInspectedEntityId(id)}
                  onDecideRequest={decideStageGateRequest}
                  onSubmitRequest={submitStageGateRequest}
                  onCancelRequest={cancelGateRequest}
                  onDeleteRequest={removeGateRequest}
                />
              )}

              {activeModule === 'shared-platforms' && (
                <SharedPlatformsModule
                  entities={entities}
                  daviModules={daviModules}
                  onInspectEntity={(id) => setInspectedEntityId(id)}
                  onUpdateDaviModule={updateDaviModule}
                  onToggleOmniFlowAlignment={async (entity) => {
                    const nextAligned = !entity.gateCriteria.omniFlowAligned;
                    await updateEntity(
                      entity.id,
                      {
                        gateCriteria: { ...entity.gateCriteria, omniFlowAligned: nextAligned },
                      },
                      {
                        module: 'shared-platforms',
                        action: 'OmniFlow Alignment Updated',
                        detail: `${entity.name} (${entity.id}) OmniFlow AI Engine alignment marked ${
                          nextAligned ? 'Aligned' : 'Pending'
                        }.`,
                      }
                    );
                  }}
                />
              )}

              {activeModule === 'omni-flow' && (() => {
                const omniAsset = overseenAssets.find((a) => a.entityId === OMNIFLOW_ASSET_ID);
                return (
                  <OmniFlowDispatchWorkspace
                    accessLevel="level-1-staff"
                    userEmail={user.email ?? 'Staff'}
                    roleLabel="Rollero Staff · Supervisor & Telemetry Command"
                    connectionStatus={omniAsset?.connectionStatus ?? 'Connected'}
                    canResolveEscalations={true}
                    onOpenOnboarding={() => handleNavigateModule('client-onboarding')}
                  />
                );
              })()}

              {activeModule === 'relay-studio' && (() => {
                const relayAsset = overseenAssets.find((a) => a.entityId === RELAY_STUDIO_ASSET_ID);
                return (
                  <RelayStudioWorkspace
                    accessLevel="level-1-staff"
                    roleLabel="Rollero Staff · Full Studio & Brand Oversight"
                    connectionStatus={relayAsset?.connectionStatus ?? 'Connected'}
                    enabledModules={
                      relayAsset?.overseenModules.length
                        ? relayAsset.overseenModules
                        : RELAY_STUDIO_SUBMODULES.map((m) => m.id)
                    }
                    onOpenOnboarding={() => handleNavigateModule('client-onboarding')}
                  />
                );
              })()}

              {activeModule === 'rollero-news' && (() => {
                const newsAsset = overseenAssets.find((a) => a.entityId === ROLLERO_NEWS_ASSET_ID);
                const newsPolicy = resolveNewsAccessPolicy({
                  userLevel: 'level-1-governing',
                  assetConnectionStatus: newsAsset?.connectionStatus,
                });
                const newsReaders = clientAccounts.filter(
                  (c) => c.assetId === ROLLERO_NEWS_ASSET_ID
                );
                return (
                  <RolleroNewsPortal
                    accessLevel="level-1-staff"
                    userEmail={user.email ?? 'Staff'}
                    roleLabel={newsPolicy.roleLabel}
                    canEditEditorial={newsPolicy.canEditEditorial}
                    enabledModules={newsPolicy.enabledModules}
                    connectionStatus={newsAsset?.connectionStatus ?? 'Connected'}
                    provisionedReaderCount={newsReaders.length}
                    embedMode="workspace"
                    onOpenOnboarding={() => handleNavigateModule('client-onboarding')}
                  />
                );
              })()}

              {activeModule === 'ip-compliance' && (
                <IpComplianceModule
                  entities={entities}
                  onToggleComplianceField={handleToggleComplianceField}
                  onOpenCharterModal={() => setCharterModalOpen(true)}
                  onInspectEntity={(id) => setInspectedEntityId(id)}
                  onPreviewSubdomain={(page) => {
                    setActivePage(page);
                    setPortalProject(getPortalProjectFromPage(page));
                    setActiveSurface('public');
                  }}
                />
              )}

              {activeModule === 'capital-partners' && (
                <CapitalPartnersModule
                  entities={entities}
                  resolutions={resolutions}
                  activePartner={activePartner}
                  allowedEmails={workspace?.allowedEmails ?? []}
                  ownerEmail={workspace?.ownerEmail ?? user.email ?? ''}
                  onUpdateBudget={async (entity, nextBudget) => {
                    await updateEntity(
                      entity.id,
                      { monthlyBudgetUsd: nextBudget },
                      {
                        module: 'capital-partners',
                        action: 'Capital Allocation Adjusted',
                        detail: `Updated ${entity.name} (${entity.id}) monthly cap to $${nextBudget.toLocaleString()}.`,
                      }
                    );
                  }}
                  onProposeResolution={proposeResolution}
                  onSignResolution={signResolution}
                  onUpdateAllowedEmails={updateAllowedEmails}
                />
              )}

              {activeModule === 'financials' && (
                <FinancialsModule
                  entities={entities}
                  entries={financialEntries}
                  activePartner={activePartner}
                  onRecordEntry={recordFinancialEntry}
                  onDeleteEntry={removeFinancialEntry}
                  onExportStatementCsv={downloadCsv}
                  onInspectEntity={(id) => setInspectedEntityId(id)}
                />
              )}

              {activeModule === 'audit-trail' && (
                <AuditTrailModule events={auditEvents} onExportAuditCsv={handleExportAuditCsv} />
              )}

              {activeModule === 'help' && (
                <HelpAndHowToModule
                  onNavigateModule={handleNavigateModule}
                  onOpenPublicSite={(page) => {
                    if (page) {
                      setActivePage(page);
                      setPortalProject(getPortalProjectFromPage(page));
                    }
                    setActiveSurface('public');
                  }}
                  onOpenStandaloneProduct={(product) => {
                    setPortalProject(product);
                    setStandaloneProduct(product);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      <EntityInspectorDrawer
        entity={inspectedEntity}
        daviModules={daviModules}
        onClose={() => setInspectedEntityId(null)}
        onSaveEntity={async (entityId, patch, action, detail) => {
          await updateEntity(entityId, patch, {
            module: 'portfolio',
            action,
            detail,
          });
        }}
      />

      <CharterModal open={charterModalOpen} onClose={() => setCharterModalOpen(false)} />

      <SupportChatWidget
        surfaceLabel="Rollero OS Portal"
        userEmail={user.email ?? ''}
        userName={activePartner}
        userRole="staff"
        onNavigateContact={() => {
          setActivePage('contact');
          setActiveSurface('public');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseGovernanceProvider>
        <GovernanceShell />
      </FirebaseGovernanceProvider>
    </ErrorBoundary>
  );
}
