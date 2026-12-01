import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  auth,
  CORPORATE_DOMAIN,
  googleProvider,
  isAuthorizedCorporateEmail,
} from '../firebase';
import {
  coSignPartnerResolution,
  createFinancialEntry,
  createPartnerResolution,
  createStageGateRequest,
  deleteFinancialEntry,
  ensureUserProfile,
  GovernanceWorkspace,
  resolveOrProvisionWorkspace,
  resolveStageGateRequest,
  restoreBaselineWorkspace,
  saveDaviModuleUpdate,
  saveEntityUpdate,
  subscribeWorkspaceData,
  updateUserPartnerPersona,
  updateWorkspaceAllowedEmails,
} from '../services/governanceStore';
import {
  AuditEvent,
  DaviSubmodule,
  FinancialCategory,
  FinancialEntry,
  FinancialEntryType,
  GovernanceModuleId,
  LifecycleStage,
  PartnerName,
  PartnerResolution,
  PortfolioEntity,
  StageGateRequest,
} from '../types/governance';

interface FirebaseGovernanceContextValue {
  user: User | null;
  authReady: boolean;
  loadingData: boolean;
  authError: string | null;
  workspace: GovernanceWorkspace | null;
  activePartner: PartnerName;
  entities: PortfolioEntity[];
  daviModules: DaviSubmodule[];
  stageGateRequests: StageGateRequest[];
  resolutions: PartnerResolution[];
  financialEntries: FinancialEntry[];
  auditEvents: AuditEvent[];
  signInWithGoogle: (corporateEmailHint?: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  switchPartnerPersona: (partner: PartnerName) => Promise<void>;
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
  updateAllowedEmails: (emails: string[]) => Promise<void>;
  resetBaseline: () => Promise<void>;
}

const FirebaseGovernanceContext = createContext<FirebaseGovernanceContextValue | null>(null);

export function FirebaseGovernanceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<GovernanceWorkspace | null>(null);
  const [activePartner, setActivePartner] = useState<PartnerName>('Pedro Guerrero-Davidson');

  const [entities, setEntities] = useState<PortfolioEntity[]>([]);
  const [daviModules, setDaviModules] = useState<DaviSubmodule[]>([]);
  const [stageGateRequests, setStageGateRequests] = useState<StageGateRequest[]>([]);
  const [resolutions, setResolutions] = useState<PartnerResolution[]>([]);
  const [financialEntries, setFinancialEntries] = useState<FinancialEntry[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);

  useEffect(() => {
    let unsubData: (() => void) | null = null;
    let cancelled = false;

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (unsubData) {
        unsubData();
        unsubData = null;
      }

      if (nextUser && !isAuthorizedCorporateEmail(nextUser.email)) {
        await signOut(auth);
        if (!cancelled) {
          setUser(null);
          setWorkspace(null);
          setAuthReady(true);
          setLoadingData(false);
          setAuthError(
            `Access restricted: "${nextUser.email}" is not an authorized @${CORPORATE_DOMAIN} corporate account.`
          );
        }
        return;
      }

      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setWorkspace(null);
        setEntities([]);
        setDaviModules([]);
        setStageGateRequests([]);
        setResolutions([]);
        setFinancialEntries([]);
        setAuditEvents([]);
        setLoadingData(false);
        return;
      }

      setLoadingData(true);
      setAuthError(null);

      try {
        const persona = await ensureUserProfile(nextUser);
        if (cancelled) return;
        setActivePartner(persona);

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
          onAuditEvents: setAuditEvents,
        });
      } catch (err) {
        if (!cancelled) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load Firebase workspace.');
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

  const signInWithGoogle = useCallback(async (corporateEmailHint?: string) => {
    setAuthError(null);
    const trimmedHint = corporateEmailHint?.trim().toLowerCase();
    if (trimmedHint && !trimmedHint.endsWith(`@${CORPORATE_DOMAIN}`)) {
      setAuthError(`Please enter a corporate email ending in @${CORPORATE_DOMAIN}.`);
      return;
    }

    googleProvider.setCustomParameters({
      hd: CORPORATE_DOMAIN,
      prompt: 'select_account',
      ...(trimmedHint ? { login_hint: trimmedHint } : {}),
    });

    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedCorporateEmail(cred.user.email)) {
        await signOut(auth);
        setAuthError(
          `Access restricted: "${cred.user.email}" is not a @${CORPORATE_DOMAIN} corporate email.`
        );
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Corporate Google sign-in failed.');
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const switchPartnerPersona = useCallback(
    async (partner: PartnerName) => {
      setActivePartner(partner);
      if (user) {
        await updateUserPartnerPersona(user, partner);
      }
    },
    [user]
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
        workspace,
        activePartner,
        entities,
        daviModules,
        stageGateRequests,
        resolutions,
        financialEntries,
        auditEvents,
        signInWithGoogle,
        signOutUser,
        switchPartnerPersona,
        updateEntity,
        updateDaviModule,
        submitStageGateRequest,
        decideStageGateRequest,
        proposeResolution,
        signResolution,
        recordFinancialEntry,
        removeFinancialEntry,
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
