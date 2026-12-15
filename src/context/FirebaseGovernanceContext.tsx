import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  auth,
  BELINDA_BETA_EMAIL,
  CORPORATE_DOMAIN,
  googleProvider,
  isAuthorizedCorporateEmail,
  normalizeEmail,
} from '../firebase';
import {
  cancelStageGateRequest,
  coSignPartnerResolution,
  createClientAccount,
  createFinancialEntry,
  createPartnerResolution,
  createStaffAccount,
  createStageGateRequest,
  deleteFinancialEntry,
  deleteStageGateRequest,
  ensureUserProfile,
  fetchClientEntitlementsByEmail,
  GovernanceWorkspace,
  removeClientAccount,
  resolveOrProvisionWorkspace,
  resolveStageGateRequest,
  restoreBaselineWorkspace,
  saveDaviModuleUpdate,
  saveEntityUpdate,
  saveOverseenAsset,
  subscribeClientEntitlementsByEmail,
  subscribeWorkspaceData,
  updateClientAccount,
  updateStaffAccount,
  updateUserPartnerPersona,
  updateWorkspaceAllowedEmails,
} from '../services/governanceStore';
import {
  AuditEvent,
  ClientAccount,
  DaviSubmodule,
  FinancialCategory,
  FinancialEntry,
  FinancialEntryType,
  GovernanceModuleId,
  LifecycleStage,
  OverseenAsset,
  PartnerName,
  PartnerResolution,
  PortfolioEntity,
  StaffAccount,
  StaffRoleKey,
  StageGateRequest,
  UserAccessLevel,
} from '../types/governance';

interface FirebaseGovernanceContextValue {
  user: User | null;
  authReady: boolean;
  loadingData: boolean;
  authError: string | null;
  userLevel: UserAccessLevel | null;
  workspace: GovernanceWorkspace | null;
  activePartner: PartnerName;
  activeStaffRole: StaffRoleKey;
  betaTestingAsBelinda: boolean;
  previewClientAccount: ClientAccount | null;
  entities: PortfolioEntity[];
  daviModules: DaviSubmodule[];
  stageGateRequests: StageGateRequest[];
  resolutions: PartnerResolution[];
  financialEntries: FinancialEntry[];
  staffAccounts: StaffAccount[];
  overseenAssets: OverseenAsset[];
  clientAccounts: ClientAccount[];
  clientEntitlements: ClientAccount[];
  auditEvents: AuditEvent[];
  signInWithGoogle: (emailHint?: string, mode?: UserAccessLevel) => Promise<void>;
  signOutUser: () => Promise<void>;
  switchPartnerPersona: (partner: PartnerName) => Promise<void>;
  setActiveStaffRole: (role: StaffRoleKey) => void;
  toggleBetaBelindaSession: (enabled: boolean) => Promise<void>;
  setPreviewClientAccount: (client: ClientAccount | null) => void;
  updateEntity: (
    entityId: string,
    patch: Parameters<typeof saveEntityUpdate>[2],
    audit?: { module: GovernanceModuleId; action: string; detail: string }
  ) => Promise<void>;
  updateDaviModule: (
    moduleId: string,
    patch: Parameters<typeof saveDaviModuleUpdate>[2],
    action: string,
    detail: string
  ) => Promise<void>;
  submitStageGateRequest: (params: {
    entityId: string;
    fromStage: LifecycleStage;
    toStage: LifecycleStage;
    rationale: string;
  }) => Promise<void>;
  decideStageGateRequest: (
    request: StageGateRequest,
    entity: PortfolioEntity,
    decision: 'Approved' | 'Remediation Required'
  ) => Promise<void>;
  cancelGateRequest: (request: StageGateRequest) => Promise<void>;
  removeGateRequest: (request: StageGateRequest) => Promise<void>;
  proposeResolution: (params: {
    title: string;
    sectionRef: string;
    capitalImpactUsd: number;
    summary: string;
  }) => Promise<void>;
  signResolution: (resolution: PartnerResolution) => Promise<void>;
  recordFinancialEntry: (params: {
    entityId: string;
    type: FinancialEntryType;
    category: FinancialCategory;
    period: string;
    amountUsd: number;
    description: string;
  }) => Promise<void>;
  removeFinancialEntry: (entry: FinancialEntry) => Promise<void>;
  provisionStaffAccount: (params: Parameters<typeof createStaffAccount>[1]) => Promise<void>;
  editStaffAccount: (
    staffId: string,
    patch: Parameters<typeof updateStaffAccount>[2]
  ) => Promise<void>;
  updateOverseenAsset: (
    assetId: string,
    patch: Parameters<typeof saveOverseenAsset>[2]
  ) => Promise<void>;
  onboardClientAccount: (params: Parameters<typeof createClientAccount>[1]) => Promise<void>;
  editClientAccount: (
    clientId: string,
    patch: Parameters<typeof updateClientAccount>[2]
  ) => Promise<void>;
  revokeClientAccount: (client: ClientAccount) => Promise<void>;
  updateAllowedEmails: (emails: string[]) => Promise<void>;
  resetBaseline: () => Promise<void>;
}

const FirebaseGovernanceContext = createContext<FirebaseGovernanceContextValue | null>(null);

export function FirebaseGovernanceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userLevel, setUserLevel] = useState<UserAccessLevel | null>(null);
  const [workspace, setWorkspace] = useState<GovernanceWorkspace | null>(null);
  const [activePartner, setActivePartner] = useState<PartnerName>('Pedro Guerrero-Davidson');
  const [activeStaffRole, setActiveStaffRole] = useState<StaffRoleKey>('managing-partner');
  const [betaTestingAsBelinda, setBetaTestingAsBelinda] = useState(false);
  const [previewClientAccount, setPreviewClientAccount] = useState<ClientAccount | null>(null);

  const [entities, setEntities] = useState<PortfolioEntity[]>([]);
  const [daviModules, setDaviModules] = useState<DaviSubmodule[]>([]);
  const [stageGateRequests, setStageGateRequests] = useState<StageGateRequest[]>([]);
  const [resolutions, setResolutions] = useState<PartnerResolution[]>([]);
  const [financialEntries, setFinancialEntries] = useState<FinancialEntry[]>([]);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>([]);
  const [overseenAssets, setOverseenAssets] = useState<OverseenAsset[]>([]);
  const [clientAccounts, setClientAccounts] = useState<ClientAccount[]>([]);
  const [clientEntitlements, setClientEntitlements] = useState<ClientAccount[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);

  useEffect(() => {
    let unsubData: (() => void) | null = null;
    let cancelled = false;

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (unsubData) {
        unsubData();
        unsubData = null;
      }

      setAuthReady(true);
      setBetaTestingAsBelinda(false);
      setPreviewClientAccount(null);

      if (!nextUser) {
        setUser(null);
        setUserLevel(null);
        setWorkspace(null);
        setEntities([]);
        setDaviModules([]);
        setStageGateRequests([]);
        setResolutions([]);
        setFinancialEntries([]);
        setStaffAccounts([]);
        setOverseenAssets([]);
        setClientAccounts([]);
        setClientEntitlements([]);
        setAuditEvents([]);
        setLoadingData(false);
        return;
      }

      setLoadingData(true);
      setAuthError(null);

      const normalizedUserEmail = normalizeEmail(nextUser.email);

      if (isAuthorizedCorporateEmail(nextUser.email)) {
        setUser(nextUser);
        setUserLevel('level-1-governing');

        try {
          const persona = await ensureUserProfile(nextUser);
          if (cancelled) return;
          setActivePartner(persona);
          if (normalizedUserEmail === BELINDA_BETA_EMAIL || persona === 'Belinda Nanez') {
            setActiveStaffRole('onboarding-lead');
            if (normalizedUserEmail === BELINDA_BETA_EMAIL) {
              setBetaTestingAsBelinda(true);
            }
          } else {
            setActiveStaffRole('managing-partner');
          }

          const ws = await resolveOrProvisionWorkspace(nextUser);
          if (cancelled) return;
          setWorkspace(ws);

          unsubData = subscribeWorkspaceData(ws, nextUser, {
            onEntities: (items) => {
              setEntities(items);
              setLoadingData(false);
            },
            onDaviModules: setDaviModules,
            onStageGateRequests: setStageGateRequests,
            onResolutions: setResolutions,
            onFinancialEntries: setFinancialEntries,
            onStaffAccounts: setStaffAccounts,
            onOverseenAssets: setOverseenAssets,
            onClientAccounts: setClientAccounts,
            onAuditEvents: setAuditEvents,
          });
        } catch (err) {
          if (!cancelled) {
            setAuthError(err instanceof Error ? err.message : 'Unable to load Firebase workspace.');
            setLoadingData(false);
          }
        }
        return;
      }

      // Level 2 — Client User Lookup by verified Google email
      try {
        const entitlements = await fetchClientEntitlementsByEmail(normalizedUserEmail);
        if (cancelled) return;

        const usable = entitlements.filter((c) => c.status !== 'Suspended');
        if (usable.length === 0) {
          await signOut(auth);
          if (!cancelled) {
            setUser(null);
            setUserLevel(null);
            setWorkspace(null);
            setClientEntitlements([]);
            setLoadingData(false);
            setAuthError(
              entitlements.length > 0
                ? `Client account "${nextUser.email}" is currently suspended. Contact ROLLERO Assets staff.`
                : `No active client workspace was found for "${nextUser.email}". Contact ROLLERO Assets staff (belinda@${CORPORATE_DOMAIN}) to complete onboarding.`
            );
          }
          return;
        }

        setUser(nextUser);
        setUserLevel('level-2-client');
        setWorkspace(null);
        setClientEntitlements(usable);
        setLoadingData(false);

        unsubData = subscribeClientEntitlementsByEmail(normalizedUserEmail, (items) => {
          setClientEntitlements(items.filter((c) => c.status !== 'Suspended'));
        });
      } catch (err) {
        await signOut(auth);
        if (!cancelled) {
          setUser(null);
          setUserLevel(null);
          setAuthError(
            err instanceof Error
              ? err.message
              : 'Unable to verify client portal access.'
          );
          setLoadingData(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubAuth();
      if (unsubData) unsubData();
    };
  }, []);

  const signInWithGoogle = useCallback(
    async (emailHint?: string, mode: UserAccessLevel = 'level-1-governing') => {
      setAuthError(null);
      const trimmedHint = normalizeEmail(emailHint);
      if (mode === 'level-1-governing' && trimmedHint && !trimmedHint.endsWith(`@${CORPORATE_DOMAIN}`)) {
        setAuthError(`Rollero OS staff login requires a @${CORPORATE_DOMAIN} email address.`);
        return;
      }

      if (trimmedHint && mode === 'level-1-governing') {
        googleProvider.setCustomParameters({
          hd: CORPORATE_DOMAIN,
          prompt: 'select_account',
          login_hint: trimmedHint,
        });
      } else if (trimmedHint) {
        googleProvider.setCustomParameters({
          prompt: 'select_account',
          login_hint: trimmedHint,
        });
      } else {
        googleProvider.setCustomParameters({
          prompt: 'select_account',
        });
      }

      try {
        await signInWithPopup(auth, googleProvider);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      }
    },
    []
  );

  const signOutUser = useCallback(async () => {
    setPreviewClientAccount(null);
    setBetaTestingAsBelinda(false);
    await signOut(auth);
  }, []);

  const switchPartnerPersona = useCallback(
    async (partner: PartnerName) => {
      setActivePartner(partner);
      if (partner === 'Belinda Nanez') {
        setActiveStaffRole('onboarding-lead');
      }
      if (user && userLevel === 'level-1-governing') {
        await updateUserPartnerPersona(user, partner);
      }
    },
    [user, userLevel]
  );

  const toggleBetaBelindaSession = useCallback(
    async (enabled: boolean) => {
      setBetaTestingAsBelinda(enabled);
      if (enabled) {
        const belindaSeat = staffAccounts.find((s) => s.email === BELINDA_BETA_EMAIL);
        setActivePartner('Belinda Nanez');
        setActiveStaffRole(belindaSeat?.staffRoleKey ?? 'onboarding-lead');
        if (user && userLevel === 'level-1-governing') {
          await updateUserPartnerPersona(user, 'Belinda Nanez');
        }
      } else {
        setActivePartner('Pedro Guerrero-Davidson');
        setActiveStaffRole('managing-partner');
        if (user && userLevel === 'level-1-governing') {
          await updateUserPartnerPersona(user, 'Pedro Guerrero-Davidson');
        }
      }
    },
    [staffAccounts, user, userLevel]
  );

  const updateEntity = useCallback(
    async (
      entityId: string,
      patch: Parameters<typeof saveEntityUpdate>[2],
      audit?: { module: GovernanceModuleId; action: string; detail: string }
    ) => {
      if (!workspace) return;
      await saveEntityUpdate(
        workspace,
        entityId,
        patch,
        audit ? { ...audit, actor: activePartner } : undefined
      );
    },
    [workspace, activePartner]
  );

  const updateDaviModule = useCallback(
    async (
      moduleId: string,
      patch: Parameters<typeof saveDaviModuleUpdate>[2],
      action: string,
      detail: string
    ) => {
      if (!workspace) return;
      await saveDaviModuleUpdate(workspace, moduleId, patch, activePartner, action, detail);
    },
    [workspace, activePartner]
  );

  const submitStageGateRequest = useCallback(
    async (params: {
      entityId: string;
      fromStage: LifecycleStage;
      toStage: LifecycleStage;
      rationale: string;
    }) => {
      if (!workspace) return;
      await createStageGateRequest(workspace, {
        ...params,
        requestedBy: activePartner,
      });
    },
    [workspace, activePartner]
  );

  const decideStageGateRequest = useCallback(
    async (
      request: StageGateRequest,
      entity: PortfolioEntity,
      decision: 'Approved' | 'Remediation Required'
    ) => {
      if (!workspace) return;
      await resolveStageGateRequest(workspace, request, entity, decision, activePartner);
    },
    [workspace, activePartner]
  );

  const cancelGateRequest = useCallback(
    async (request: StageGateRequest) => {
      if (!workspace) return;
      await cancelStageGateRequest(workspace, request, activePartner);
    },
    [workspace, activePartner]
  );

  const removeGateRequest = useCallback(
    async (request: StageGateRequest) => {
      if (!workspace) return;
      await deleteStageGateRequest(workspace, request, activePartner);
    },
    [workspace, activePartner]
  );

  const proposeResolution = useCallback(
    async (params: {
      title: string;
      sectionRef: string;
      capitalImpactUsd: number;
      summary: string;
    }) => {
      if (!workspace) return;
      await createPartnerResolution(workspace, {
        ...params,
        proposedBy: activePartner,
      });
    },
    [workspace, activePartner]
  );

  const signResolution = useCallback(
    async (resolution: PartnerResolution) => {
      if (!workspace) return;
      await coSignPartnerResolution(workspace, resolution, activePartner);
    },
    [workspace, activePartner]
  );

  const recordFinancialEntry = useCallback(
    async (params: {
      entityId: string;
      type: FinancialEntryType;
      category: FinancialCategory;
      period: string;
      amountUsd: number;
      description: string;
    }) => {
      if (!workspace) return;
      await createFinancialEntry(workspace, {
        ...params,
        recordedBy: activePartner,
      });
    },
    [workspace, activePartner]
  );

  const removeFinancialEntry = useCallback(
    async (entry: FinancialEntry) => {
      if (!workspace) return;
      await deleteFinancialEntry(workspace, entry, activePartner);
    },
    [workspace, activePartner]
  );

  const provisionStaffAccount = useCallback(
    async (params: Parameters<typeof createStaffAccount>[1]) => {
      if (!workspace) return;
      await createStaffAccount(workspace, params, activePartner);
    },
    [workspace, activePartner]
  );

  const editStaffAccount = useCallback(
    async (staffId: string, patch: Parameters<typeof updateStaffAccount>[2]) => {
      if (!workspace) return;
      await updateStaffAccount(workspace, staffId, patch, activePartner);
    },
    [workspace, activePartner]
  );

  const updateOverseenAsset = useCallback(
    async (assetId: string, patch: Parameters<typeof saveOverseenAsset>[2]) => {
      if (!workspace) return;
      await saveOverseenAsset(workspace, assetId, patch, activePartner);
    },
    [workspace, activePartner]
  );

  const onboardClientAccount = useCallback(
    async (params: Parameters<typeof createClientAccount>[1]) => {
      if (!workspace) return;
      await createClientAccount(workspace, params, activePartner);
    },
    [workspace, activePartner]
  );

  const editClientAccount = useCallback(
    async (clientId: string, patch: Parameters<typeof updateClientAccount>[2]) => {
      if (!workspace) return;
      await updateClientAccount(workspace, clientId, patch, activePartner);
    },
    [workspace, activePartner]
  );

  const revokeClientAccount = useCallback(
    async (client: ClientAccount) => {
      if (!workspace) return;
      await removeClientAccount(workspace, client, activePartner);
      if (previewClientAccount?.id === client.id) {
        setPreviewClientAccount(null);
      }
    },
    [workspace, activePartner, previewClientAccount]
  );

  const updateAllowedEmails = useCallback(
    async (emails: string[]) => {
      if (!workspace) return;
      const updated = await updateWorkspaceAllowedEmails(workspace, emails, activePartner);
      setWorkspace(updated);
    },
    [workspace, activePartner]
  );

  const resetBaseline = useCallback(async () => {
    if (!workspace) return;
    await restoreBaselineWorkspace(workspace, activePartner);
  }, [workspace, activePartner]);

  return (
    <FirebaseGovernanceContext.Provider
      value={{
        user,
        authReady,
        loadingData,
        authError,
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
        signInWithGoogle,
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
      }}
    >
      {children}
    </FirebaseGovernanceContext.Provider>
  );
}

export function useFirebaseGovernance() {
  const ctx = useContext(FirebaseGovernanceContext);
  if (!ctx) {
    throw new Error('useFirebaseGovernance must be used within FirebaseGovernanceProvider');
  }
  return ctx;
}
