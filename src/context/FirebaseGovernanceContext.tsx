import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  auth,
  BELINDA_BETA_EMAIL,
  CORPORATE_DOMAIN,
  isAuthorizedCorporateEmail,
  normalizeEmail,
} from '../firebase';
import { mapFirebaseAuthError } from '../utils/accessControl';
import {
  isDaviDemoHistoryEmail,
  isDaviLeasingAgentEmail,
  isDaviPropertyManagerEmail,
  isDaviTenantDemoEmail,
} from '../data/daviHistoricalData';
import {
  buildDemoHistoryClientAccount,
  buildDemoLeasingClientAccount,
  buildDemoPropertyManagerClientAccount,
  buildDemoTenantClientAccount,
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
  authNotice: string | null;
  needsEmailVerification: boolean;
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
  signInWithEmailPassword: (
    email: string,
    password: string,
    mode: UserAccessLevel
  ) => Promise<void>;
  signInWithGoogle: (mode: UserAccessLevel) => Promise<void>;
  activateAccountWithEmailPassword: (
    email: string,
    password: string,
    mode: UserAccessLevel
  ) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshEmailVerification: () => Promise<boolean>;
  clearAuthMessages: () => void;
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
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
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

  const resolveSessionRef = useRef<((u: User | null) => Promise<void>) | null>(null);

  useEffect(() => {
    let unsubData: (() => void) | null = null;
    let cancelled = false;

    const handleAuthUser = async (nextUser: User | null) => {
      if (unsubData) {
        unsubData();
        unsubData = null;
      }

      setAuthReady(true);
      setBetaTestingAsBelinda(false);
      setPreviewClientAccount(null);

      if (!nextUser) {
        setUser(null);
        setNeedsEmailVerification(false);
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

      if (!nextUser.emailVerified) {
        setUser(nextUser);
        setNeedsEmailVerification(true);
        setUserLevel(null);
        setWorkspace(null);
        setLoadingData(false);
        return;
      }

      setNeedsEmailVerification(false);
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

      // Level 2 — Client User Lookup by verified corporate email
      try {
        const entitlements = await fetchClientEntitlementsByEmail(normalizedUserEmail);
        if (cancelled) return;

        const usable = entitlements.filter((c) => c.status !== 'Suspended');
        const fallbackAccount =
          entitlements.length === 0
            ? isDaviDemoHistoryEmail(normalizedUserEmail)
              ? buildDemoHistoryClientAccount()
              : isDaviTenantDemoEmail(normalizedUserEmail)
                ? buildDemoTenantClientAccount()
                : isDaviLeasingAgentEmail(normalizedUserEmail)
                  ? buildDemoLeasingClientAccount()
                  : isDaviPropertyManagerEmail(normalizedUserEmail)
                    ? buildDemoPropertyManagerClientAccount()
                    : null
            : null;
        const effectiveEntitlements =
          usable.length > 0 ? usable : fallbackAccount ? [fallbackAccount] : [];

        if (effectiveEntitlements.length === 0) {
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
        setClientEntitlements(effectiveEntitlements);
        setLoadingData(false);

        unsubData = subscribeClientEntitlementsByEmail(normalizedUserEmail, (items) => {
          const liveUsable = items.filter((c) => c.status !== 'Suspended');
          if (liveUsable.length > 0) {
            setClientEntitlements(liveUsable);
          } else if (items.length === 0 && isDaviDemoHistoryEmail(normalizedUserEmail)) {
            setClientEntitlements([buildDemoHistoryClientAccount()]);
          } else if (items.length === 0 && isDaviTenantDemoEmail(normalizedUserEmail)) {
            setClientEntitlements([buildDemoTenantClientAccount()]);
          } else if (items.length === 0 && isDaviLeasingAgentEmail(normalizedUserEmail)) {
            setClientEntitlements([buildDemoLeasingClientAccount()]);
          } else if (items.length === 0 && isDaviPropertyManagerEmail(normalizedUserEmail)) {
            setClientEntitlements([buildDemoPropertyManagerClientAccount()]);
          } else {
            setClientEntitlements([]);
          }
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
    };

    resolveSessionRef.current = handleAuthUser;
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      void handleAuthUser(nextUser);
    });

    return () => {
      cancelled = true;
      resolveSessionRef.current = null;
      unsubAuth();
      if (unsubData) unsubData();
    };
  }, []);

  const clearAuthMessages = useCallback(() => {
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const signInWithEmailPassword = useCallback(
    async (email: string, password: string, mode: UserAccessLevel = 'level-1-governing') => {
      setAuthError(null);
      setAuthNotice(null);
      const normalized = normalizeEmail(email);

      if (mode === 'level-1-governing' && !isAuthorizedCorporateEmail(normalized)) {
        setAuthError(
          `Rollero Staff login requires an @${CORPORATE_DOMAIN} email address. Clients should switch to Client Portal.`
        );
        return;
      }
      if (mode === 'level-2-client' && isAuthorizedCorporateEmail(normalized)) {
        setAuthError(
          `@${CORPORATE_DOMAIN} and staff accounts must sign in under Rollero Staff (Level 1).`
        );
        return;
      }

      try {
        await signInWithEmailAndPassword(auth, normalized, password);
      } catch (err) {
        setAuthError(mapFirebaseAuthError(err));
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async (mode: UserAccessLevel = 'level-1-governing') => {
    setAuthError(null);
    setAuthNotice(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cred = await signInWithPopup(auth, provider);
      const email = normalizeEmail(cred.user.email);
      if (mode === 'level-1-governing' && !isAuthorizedCorporateEmail(email)) {
        await signOut(auth);
        setAuthError(
          `"${cred.user.email}" is not an @${CORPORATE_DOMAIN} staff account. Clients should switch to Client Portal and try again.`
        );
        return;
      }
      if (mode === 'level-2-client' && isAuthorizedCorporateEmail(email)) {
        await signOut(auth);
        setAuthError(
          `@${CORPORATE_DOMAIN} and staff accounts must sign in under Rollero Staff (Level 1).`
        );
      }
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('Browser blocked the Google sign-in popup. Allow popups for this site and try again.');
        return;
      }
      if (code === 'auth/operation-not-allowed') {
        setAuthError('Google Sign-In is not enabled in Firebase Authentication yet. Enable Google under Sign-in method.');
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not yet listed under Firebase Authentication → Settings → Authorized domains.');
        return;
      }
      setAuthError(mapFirebaseAuthError(err));
    }
  }, []);

  const activateAccountWithEmailPassword = useCallback(
    async (email: string, password: string, mode: UserAccessLevel = 'level-1-governing') => {
      setAuthError(null);
      setAuthNotice(null);
      const normalized = normalizeEmail(email);

      if (mode === 'level-1-governing' && !isAuthorizedCorporateEmail(normalized)) {
        setAuthError(
          `Rollero Staff activation requires an @${CORPORATE_DOMAIN} email address.`
        );
        return false;
      }
      if (mode === 'level-2-client' && isAuthorizedCorporateEmail(normalized)) {
        setAuthError(
          `@${CORPORATE_DOMAIN} accounts belong under Rollero Staff (Level 1).`
        );
        return false;
      }

      try {
        const cred = await createUserWithEmailAndPassword(auth, normalized, password);
        await sendEmailVerification(cred.user);
        setAuthNotice(
          `Account created for ${normalized}. Check your inbox for the verification link to unlock your workspace.`
        );
        return true;
      } catch (err) {
        setAuthError(mapFirebaseAuthError(err));
        return false;
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    setAuthNotice(null);
    const normalized = normalizeEmail(email);
    try {
      await sendPasswordResetEmail(auth, normalized);
      setAuthNotice(
        `If an account exists for ${normalized}, a password reset link has been sent to that email.`
      );
      return true;
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
      return false;
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (!auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice(
        `Verification email resent to ${auth.currentUser.email}. Click the link in your inbox, then select "I’ve Verified — Continue".`
      );
      return true;
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
      return false;
    }
  }, []);

  const refreshEmailVerification = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (!auth.currentUser) return false;
    try {
      await auth.currentUser.reload();
      if (!auth.currentUser.emailVerified) {
        setAuthError(
          `Email "${auth.currentUser.email}" is not verified yet. Open the verification email in your inbox and click the link first.`
        );
        return false;
      }
      await auth.currentUser.getIdToken(true);
      setNeedsEmailVerification(false);
      await resolveSessionRef.current?.(auth.currentUser);
      return true;
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
      return false;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setPreviewClientAccount(null);
    setBetaTestingAsBelinda(false);
    setNeedsEmailVerification(false);
    setAuthError(null);
    setAuthNotice(null);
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
