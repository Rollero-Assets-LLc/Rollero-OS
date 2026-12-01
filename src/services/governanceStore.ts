import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_AUDIT_EVENTS,
  INITIAL_DAVI_SUBMODULES,
  INITIAL_ENTITIES,
  INITIAL_FINANCIAL_ENTRIES,
  INITIAL_RESOLUTIONS,
  INITIAL_STAGE_GATE_REQUESTS,
} from '../data/rolleroPortfolio';
import { db, handleFirestoreError, OperationType } from '../firebase';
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

export interface GovernanceWorkspace {
  id: string;
  name: string;
  ownerUid: string;
  ownerEmail: string;
  allowedEmails: string[];
  seeded: boolean;
}

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function clampNullableString(value: string | null, maxLength: number): string | null {
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed.slice(0, maxLength);
}

function clampBudget(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(Math.round(value), 10_000_000);
}

function formatDateNow(): string {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}

function formatTimestampNow(): string {
  const now = new Date();
  return `${now.toISOString().slice(0, 10)} ${now.toISOString().slice(11, 16)}`;
}

function makeEventId(): string {
  return `AUD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function ensureUserProfile(user: User): Promise<PartnerName> {
  const profilePath = `users/${user.uid}`;
  const profileRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data.partnerPersona === 'Belinda Nanez') return 'Belinda Nanez';
      return 'Pedro Guerrero-Davidson';
    }
    const email = clampString(user.email ?? '', 160);
    const displayName = clampString(user.displayName || email || 'Managing Partner', 120);
    await setDoc(profileRef, {
      uid: user.uid,
      displayName,
      email,
      partnerPersona: 'Pedro Guerrero-Davidson',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return 'Pedro Guerrero-Davidson';
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function updateUserPartnerPersona(
  user: User,
  partnerPersona: PartnerName
): Promise<void> {
  const profilePath = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      displayName: clampString(user.displayName || user.email || 'Managing Partner', 120),
      partnerPersona,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }
}

export async function resolveOrProvisionWorkspace(user: User): Promise<GovernanceWorkspace> {
  const email = clampString(user.email ?? '', 160);
  const workspacesCol = collection(db, 'workspaces');

  let workspace: GovernanceWorkspace | null = null;

  try {
    const ownedSnap = await getDocs(query(workspacesCol, where('ownerUid', '==', user.uid)));
    if (!ownedSnap.empty) {
      const d = ownedSnap.docs[0].data();
      workspace = {
        id: String(d.id),
        name: String(d.name),
        ownerUid: String(d.ownerUid),
        ownerEmail: String(d.ownerEmail),
        allowedEmails: Array.isArray(d.allowedEmails) ? d.allowedEmails.map(String) : [email],
        seeded: Boolean(d.seeded),
      };
    } else if (email) {
      const sharedSnap = await getDocs(
        query(workspacesCol, where('allowedEmails', 'array-contains', email))
      );
      if (!sharedSnap.empty) {
        const d = sharedSnap.docs[0].data();
        workspace = {
          id: String(d.id),
          name: String(d.name),
          ownerUid: String(d.ownerUid),
          ownerEmail: String(d.ownerEmail),
          allowedEmails: Array.isArray(d.allowedEmails) ? d.allowedEmails.map(String) : [email],
          seeded: Boolean(d.seeded),
        };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'workspaces');
  }

  if (!workspace) {
    const wsId = user.uid;
    const wsPath = `workspaces/${wsId}`;
    const newWs: GovernanceWorkspace = {
      id: wsId,
      name: 'ROLLERO Assets LLC',
      ownerUid: user.uid,
      ownerEmail: email,
      allowedEmails: [email],
      seeded: false,
    };
    try {
      await setDoc(doc(db, 'workspaces', wsId), {
        ...newWs,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      workspace = newWs;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, wsPath);
    }
  }

  if (!workspace.seeded) {
    await seedWorkspaceCollections(workspace);
    workspace = { ...workspace, seeded: true };
  } else {
    // Backfill financialEntries for workspaces created prior to the Financials module
    const isOwner = workspace.ownerUid === user.uid;
    const accessFilter = isOwner
      ? where('ownerUid', '==', workspace.ownerUid)
      : where('allowedEmails', 'array-contains', email);
    try {
      const finSnap = await getDocs(
        query(collection(db, 'workspaces', workspace.id, 'financialEntries'), accessFilter, limit(1))
      );
      if (finSnap.empty) {
        const batch = writeBatch(db);
        for (const entry of INITIAL_FINANCIAL_ENTRIES) {
          const ref = doc(db, 'workspaces', workspace.id, 'financialEntries', entry.id);
          batch.set(ref, {
            ...entry,
            ownerUid: workspace.ownerUid,
            allowedEmails: workspace.allowedEmails,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `workspaces/${workspace.id}/financialEntries`);
    }
  }

  return workspace;
}

export async function seedWorkspaceCollections(workspace: GovernanceWorkspace): Promise<void> {
  const wsPath = `workspaces/${workspace.id}`;
  try {
    const batch = writeBatch(db);
    const { ownerUid, allowedEmails } = workspace;

    for (const entity of INITIAL_ENTITIES) {
      const ref = doc(db, 'workspaces', workspace.id, 'entities', entity.id);
      batch.set(ref, {
        ...entity,
        ownerUid,
        allowedEmails,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const mod of INITIAL_DAVI_SUBMODULES) {
      const ref = doc(db, 'workspaces', workspace.id, 'daviModules', mod.id);
      batch.set(ref, {
        ...mod,
        ownerUid,
        allowedEmails,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const req of INITIAL_STAGE_GATE_REQUESTS) {
      const ref = doc(db, 'workspaces', workspace.id, 'stageGateRequests', req.id);
      batch.set(ref, {
        ...req,
        ownerUid,
        allowedEmails,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const res of INITIAL_RESOLUTIONS) {
      const ref = doc(db, 'workspaces', workspace.id, 'partnerResolutions', res.id);
      batch.set(ref, {
        ...res,
        ownerUid,
        allowedEmails,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const entry of INITIAL_FINANCIAL_ENTRIES) {
      const ref = doc(db, 'workspaces', workspace.id, 'financialEntries', entry.id);
      batch.set(ref, {
        ...entry,
        ownerUid,
        allowedEmails,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const ev of INITIAL_AUDIT_EVENTS) {
      const ref = doc(db, 'workspaces', workspace.id, 'auditEvents', ev.id);
      batch.set(ref, {
        ...ev,
        ownerUid,
        allowedEmails,
        createdAt: serverTimestamp(),
      });
    }

    batch.update(doc(db, 'workspaces', workspace.id), {
      seeded: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, wsPath);
  }
}

export function subscribeWorkspaceData(
  workspace: GovernanceWorkspace,
  user: User,
  handlers: {
    onEntities: (items: PortfolioEntity[]) => void;
    onDaviModules: (items: DaviSubmodule[]) => void;
    onStageGateRequests: (items: StageGateRequest[]) => void;
    onResolutions: (items: PartnerResolution[]) => void;
    onFinancialEntries: (items: FinancialEntry[]) => void;
    onAuditEvents: (items: AuditEvent[]) => void;
  }
): Unsubscribe {
  const isOwner = workspace.ownerUid === user.uid;
  const userEmail = user.email ?? '';
  const accessFilter = isOwner
    ? where('ownerUid', '==', workspace.ownerUid)
    : where('allowedEmails', 'array-contains', userEmail);

  const entitiesPath = `workspaces/${workspace.id}/entities`;
  let backfillTriggered = false;
  const unsubEntities = onSnapshot(
    query(collection(db, 'workspaces', workspace.id, 'entities'), accessFilter),
    (snapshot) => {
      const missingMigration: PortfolioEntity[] = [];
      const list = snapshot.docs
        .map((d) => {
          const raw = d.data() as PortfolioEntity;
          const baseline = INITIAL_ENTITIES.find((b) => b.id === raw.id);
          if (!raw.externalPlatforms || !raw.stagingEnvironment) {
            const normalized: PortfolioEntity = {
              ...raw,
              platform: raw.platform ?? baseline?.platform ?? 'Web',
              stagingEnvironment:
                raw.stagingEnvironment ?? baseline?.stagingEnvironment ?? 'Preview / Staging',
              externalPlatforms:
                raw.externalPlatforms ?? baseline?.externalPlatforms ?? ['GitHub'],
            };
            missingMigration.push(normalized);
            return normalized;
          }
          return raw;
        })
        .sort((a, b) => a.index - b.index);

      if (missingMigration.length > 0 && !backfillTriggered) {
        backfillTriggered = true;
        const batch = writeBatch(db);
        for (const item of missingMigration) {
          batch.update(doc(db, 'workspaces', workspace.id, 'entities', item.id), {
            platform: item.platform,
            stagingEnvironment: item.stagingEnvironment,
            externalPlatforms: item.externalPlatforms,
            updatedAt: serverTimestamp(),
          });
        }
        void batch.commit().catch((err) => {
          console.error('Entity platform backfill skipped:', err);
        });
      }

      handlers.onEntities(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, entitiesPath)
  );

  const daviPath = `workspaces/${workspace.id}/daviModules`;
  const unsubDavi = onSnapshot(
    query(collection(db, 'workspaces', workspace.id, 'daviModules'), accessFilter),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => d.data() as DaviSubmodule)
        .sort((a, b) => a.id.localeCompare(b.id));
      handlers.onDaviModules(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, daviPath)
  );

  const gatesPath = `workspaces/${workspace.id}/stageGateRequests`;
  const unsubGates = onSnapshot(
    query(collection(db, 'workspaces', workspace.id, 'stageGateRequests'), accessFilter),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => d.data() as StageGateRequest)
        .sort((a, b) => b.requestedDate.localeCompare(a.requestedDate));
      handlers.onStageGateRequests(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, gatesPath)
  );

  const resPath = `workspaces/${workspace.id}/partnerResolutions`;
  const unsubRes = onSnapshot(
    query(collection(db, 'workspaces', workspace.id, 'partnerResolutions'), accessFilter),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => d.data() as PartnerResolution)
        .sort((a, b) => b.date.localeCompare(a.date));
      handlers.onResolutions(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, resPath)
  );

  const finPath = `workspaces/${workspace.id}/financialEntries`;
  const unsubFin = onSnapshot(
    query(collection(db, 'workspaces', workspace.id, 'financialEntries'), accessFilter),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => d.data() as FinancialEntry)
        .sort((a, b) => b.period.localeCompare(a.period) || a.entityId.localeCompare(b.entityId));
      handlers.onFinancialEntries(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, finPath)
  );

  const auditPath = `workspaces/${workspace.id}/auditEvents`;
  const unsubAudit = onSnapshot(
    query(collection(db, 'workspaces', workspace.id, 'auditEvents'), accessFilter),
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => d.data() as AuditEvent)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      handlers.onAuditEvents(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, auditPath)
  );

  return () => {
    unsubEntities();
    unsubDavi();
    unsubGates();
    unsubRes();
    unsubFin();
    unsubAudit();
  };
}

export async function appendAuditEvent(
  workspace: GovernanceWorkspace,
  actor: PartnerName,
  module: GovernanceModuleId,
  entityId: string,
  action: string,
  detail: string
): Promise<void> {
  const id = makeEventId();
  const path = `workspaces/${workspace.id}/auditEvents/${id}`;
  try {
    await setDoc(doc(db, 'workspaces', workspace.id, 'auditEvents', id), {
      id,
      ownerUid: workspace.ownerUid,
      allowedEmails: workspace.allowedEmails,
      timestamp: formatTimestampNow(),
      actor,
      module,
      entityId: clampString(entityId, 32),
      action: clampString(action, 120),
      detail: clampString(detail, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveEntityUpdate(
  workspace: GovernanceWorkspace,
  entityId: string,
  patch: Partial<
    Pick<
      PortfolioEntity,
      | 'platform'
      | 'stagingEnvironment'
      | 'externalPlatforms'
      | 'stage'
      | 'standing'
      | 'leadPartner'
      | 'monthlyBudgetUsd'
      | 'omniFlowRole'
      | 'sharedDependencies'
      | 'ipAssigned'
      | 'domainCustodyVerified'
      | 'ossLicenseAudited'
      | 'targetMilestone'
      | 'blockerSummary'
      | 'lastReviewed'
      | 'gateCriteria'
    >
  >,
  audit?: { actor: PartnerName; module: GovernanceModuleId; action: string; detail: string }
): Promise<void> {
  const path = `workspaces/${workspace.id}/entities/${entityId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
    lastReviewed: patch.lastReviewed ? clampString(patch.lastReviewed, 32) : formatDateNow(),
  };

  if (patch.platform !== undefined) payload.platform = patch.platform;
  if (patch.stagingEnvironment !== undefined) {
    payload.stagingEnvironment = patch.stagingEnvironment;
  }
  if (patch.externalPlatforms !== undefined) {
    payload.externalPlatforms = patch.externalPlatforms
      .map((p) => clampString(p, 32))
      .filter(Boolean)
      .slice(0, 10);
  }
  if (patch.stage !== undefined) payload.stage = patch.stage;
  if (patch.standing !== undefined) payload.standing = patch.standing;
  if (patch.leadPartner !== undefined) payload.leadPartner = patch.leadPartner;
  if (patch.monthlyBudgetUsd !== undefined) {
    payload.monthlyBudgetUsd = clampBudget(patch.monthlyBudgetUsd);
  }
  if (patch.omniFlowRole !== undefined) payload.omniFlowRole = patch.omniFlowRole;
  if (patch.sharedDependencies !== undefined) {
    payload.sharedDependencies = patch.sharedDependencies.slice(0, 10);
  }
  if (patch.ipAssigned !== undefined) payload.ipAssigned = patch.ipAssigned;
  if (patch.domainCustodyVerified !== undefined) {
    payload.domainCustodyVerified = patch.domainCustodyVerified;
  }
  if (patch.ossLicenseAudited !== undefined) payload.ossLicenseAudited = patch.ossLicenseAudited;
  if (patch.targetMilestone !== undefined) {
    payload.targetMilestone = clampString(patch.targetMilestone, 240);
  }
  if (patch.blockerSummary !== undefined) {
    payload.blockerSummary = clampNullableString(patch.blockerSummary, 320);
  }
  if (patch.gateCriteria !== undefined) payload.gateCriteria = patch.gateCriteria;

  try {
    await updateDoc(doc(db, 'workspaces', workspace.id, 'entities', entityId), payload);
    if (audit) {
      await appendAuditEvent(
        workspace,
        audit.actor,
        audit.module,
        entityId,
        audit.action,
        audit.detail
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveDaviModuleUpdate(
  workspace: GovernanceWorkspace,
  moduleId: string,
  patch: Partial<Pick<DaviSubmodule, 'stage' | 'standing' | 'complianceVerified' | 'ownerLead'>>,
  actor: PartnerName,
  action: string,
  detail: string
): Promise<void> {
  const path = `workspaces/${workspace.id}/daviModules/${moduleId}`;
  try {
    await updateDoc(doc(db, 'workspaces', workspace.id, 'daviModules', moduleId), {
      ...patch,
      lastUpdated: formatDateNow(),
      updatedAt: serverTimestamp(),
    });
    await appendAuditEvent(workspace, actor, 'shared-platforms', moduleId, action, detail);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createStageGateRequest(
  workspace: GovernanceWorkspace,
  params: {
    entityId: string;
    fromStage: LifecycleStage;
    toStage: LifecycleStage;
    requestedBy: PartnerName;
    rationale: string;
  }
): Promise<void> {
  const id = `SGR-${Date.now().toString(36).toUpperCase()}`;
  const path = `workspaces/${workspace.id}/stageGateRequests/${id}`;
  try {
    await setDoc(doc(db, 'workspaces', workspace.id, 'stageGateRequests', id), {
      id,
      ownerUid: workspace.ownerUid,
      allowedEmails: workspace.allowedEmails,
      entityId: params.entityId,
      fromStage: params.fromStage,
      toStage: params.toStage,
      requestedBy: params.requestedBy,
      requestedDate: formatDateNow(),
      rationale: clampString(params.rationale, 500),
      status: 'Pending Review',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await appendAuditEvent(
      workspace,
      params.requestedBy,
      'stage-gates',
      params.entityId,
      'Stage-Gate Submission',
      `Requested promotion from ${params.fromStage} to ${params.toStage}.`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resolveStageGateRequest(
  workspace: GovernanceWorkspace,
  request: StageGateRequest,
  entity: PortfolioEntity,
  decision: 'Approved' | 'Remediation Required',
  actor: PartnerName
): Promise<void> {
  const reqPath = `workspaces/${workspace.id}/stageGateRequests/${request.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'workspaces', workspace.id, 'stageGateRequests', request.id), {
      status: decision,
      updatedAt: serverTimestamp(),
    });

    if (decision === 'Approved') {
      batch.update(doc(db, 'workspaces', workspace.id, 'entities', entity.id), {
        stage: request.toStage,
        standing: 'Nominal',
        blockerSummary: null,
        lastReviewed: formatDateNow(),
        gateCriteria: {
          ...entity.gateCriteria,
          partnerSignOff: true,
        },
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(doc(db, 'workspaces', workspace.id, 'entities', entity.id), {
        standing: 'Review Due',
        blockerSummary: clampString(
          `Stage-Gate remediation requested for ${request.toStage} promotion.`,
          320
        ),
        lastReviewed: formatDateNow(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    await appendAuditEvent(
      workspace,
      actor,
      'stage-gates',
      entity.id,
      decision === 'Approved' ? 'Stage-Gate Approved' : 'Remediation Requested',
      decision === 'Approved'
        ? `Promoted ${entity.name} (${entity.id}) from ${request.fromStage} to ${request.toStage}.`
        : `Flagged ${entity.name} (${entity.id}) for remediation before ${request.toStage}.`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, reqPath);
  }
}

export async function createPartnerResolution(
  workspace: GovernanceWorkspace,
  params: {
    title: string;
    sectionRef: string;
    proposedBy: PartnerName;
    capitalImpactUsd: number;
    summary: string;
  }
): Promise<void> {
  const id = `RES-${Date.now().toString(36).toUpperCase()}`;
  const path = `workspaces/${workspace.id}/partnerResolutions/${id}`;
  const pedroApproved = params.proposedBy === 'Pedro Guerrero-Davidson';
  const belindaApproved = params.proposedBy === 'Belinda Nanez';

  try {
    await setDoc(doc(db, 'workspaces', workspace.id, 'partnerResolutions', id), {
      id,
      ownerUid: workspace.ownerUid,
      allowedEmails: workspace.allowedEmails,
      title: clampString(params.title, 200),
      sectionRef: clampString(params.sectionRef, 80),
      proposedBy: params.proposedBy,
      date: formatDateNow(),
      capitalImpactUsd: clampBudget(params.capitalImpactUsd),
      pedroApproved,
      belindaApproved,
      status: 'Pending Co-Signature',
      summary: clampString(params.summary, 600),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await appendAuditEvent(
      workspace,
      params.proposedBy,
      'capital-partners',
      'ROLLERO-PARENT',
      'Resolution Proposed',
      `Proposed ${id}: ${clampString(params.title, 200)}`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function coSignPartnerResolution(
  workspace: GovernanceWorkspace,
  resolution: PartnerResolution,
  signer: PartnerName
): Promise<void> {
  const path = `workspaces/${workspace.id}/partnerResolutions/${resolution.id}`;
  const pedroApproved =
    signer === 'Pedro Guerrero-Davidson' ? true : resolution.pedroApproved;
  const belindaApproved =
    signer === 'Belinda Nanez' ? true : resolution.belindaApproved;
  const status: PartnerResolution['status'] =
    pedroApproved && belindaApproved ? 'Ratified' : 'Pending Co-Signature';

  try {
    await updateDoc(doc(db, 'workspaces', workspace.id, 'partnerResolutions', resolution.id), {
      pedroApproved,
      belindaApproved,
      status,
      updatedAt: serverTimestamp(),
    });
    await appendAuditEvent(
      workspace,
      signer,
      'capital-partners',
      'ROLLERO-PARENT',
      status === 'Ratified' ? 'Resolution Ratified' : 'Partner Co-Signed',
      `${signer} signed ${resolution.id} (${status}).`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateWorkspaceAllowedEmails(
  workspace: GovernanceWorkspace,
  nextEmails: string[],
  actor: PartnerName
): Promise<GovernanceWorkspace> {
  const normalized = Array.from(
    new Set([workspace.ownerEmail, ...nextEmails.map((e) => e.trim().toLowerCase()).filter(Boolean)])
  ).slice(0, 10);

  const wsPath = `workspaces/${workspace.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'workspaces', workspace.id), {
      allowedEmails: normalized,
      updatedAt: serverTimestamp(),
    });

    for (const entity of INITIAL_ENTITIES) {
      batch.update(doc(db, 'workspaces', workspace.id, 'entities', entity.id), {
        allowedEmails: normalized,
        updatedAt: serverTimestamp(),
      });
    }
    for (const mod of INITIAL_DAVI_SUBMODULES) {
      batch.update(doc(db, 'workspaces', workspace.id, 'daviModules', mod.id), {
        allowedEmails: normalized,
        updatedAt: serverTimestamp(),
      });
    }

    const finSnap = await getDocs(
      query(
        collection(db, 'workspaces', workspace.id, 'financialEntries'),
        where('ownerUid', '==', workspace.ownerUid)
      )
    );
    for (const finDoc of finSnap.docs) {
      batch.update(finDoc.ref, {
        allowedEmails: normalized,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    const updatedWs = { ...workspace, allowedEmails: normalized };
    await appendAuditEvent(
      updatedWs,
      actor,
      'capital-partners',
      'ROLLERO-PARENT',
      'Partner Access Updated',
      `Updated authorized partner email roster (${normalized.length} active).`
    );
    return updatedWs;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, wsPath);
  }
}

export async function createFinancialEntry(
  workspace: GovernanceWorkspace,
  params: {
    entityId: string;
    type: FinancialEntryType;
    category: FinancialCategory;
    period: string;
    amountUsd: number;
    description: string;
    recordedBy: PartnerName;
  }
): Promise<void> {
  const id = `FIN-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  const path = `workspaces/${workspace.id}/financialEntries/${id}`;
  const safeAmount = Math.max(1, clampBudget(params.amountUsd));

  try {
    await setDoc(doc(db, 'workspaces', workspace.id, 'financialEntries', id), {
      id,
      ownerUid: workspace.ownerUid,
      allowedEmails: workspace.allowedEmails,
      entityId: params.entityId,
      type: params.type,
      category: params.category,
      period: params.period,
      amountUsd: safeAmount,
      description: clampString(params.description, 300),
      recordedBy: params.recordedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await appendAuditEvent(
      workspace,
      params.recordedBy,
      'financials',
      params.entityId,
      `${params.type} Recorded`,
      `${params.period} · ${params.category}: $${safeAmount.toLocaleString()} (${clampString(params.description, 120)})`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFinancialEntry(
  workspace: GovernanceWorkspace,
  entry: FinancialEntry,
  actor: PartnerName
): Promise<void> {
  const path = `workspaces/${workspace.id}/financialEntries/${entry.id}`;
  try {
    await deleteDoc(doc(db, 'workspaces', workspace.id, 'financialEntries', entry.id));
    await appendAuditEvent(
      workspace,
      actor,
      'financials',
      entry.entityId,
      'Financial Entry Removed',
      `Removed ${entry.id} (${entry.type} · $${entry.amountUsd.toLocaleString()}).`
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreBaselineWorkspace(
  workspace: GovernanceWorkspace,
  actor: PartnerName
): Promise<void> {
  const wsPath = `workspaces/${workspace.id}`;
  try {
    const batch = writeBatch(db);
    const { allowedEmails } = workspace;

    for (const entity of INITIAL_ENTITIES) {
      const ref = doc(db, 'workspaces', workspace.id, 'entities', entity.id);
      batch.update(ref, {
        platform: entity.platform,
        stagingEnvironment: entity.stagingEnvironment,
        externalPlatforms: entity.externalPlatforms,
        stage: entity.stage,
        standing: entity.standing,
        leadPartner: entity.leadPartner,
        monthlyBudgetUsd: entity.monthlyBudgetUsd,
        omniFlowRole: entity.omniFlowRole,
        sharedDependencies: entity.sharedDependencies,
        ipAssigned: entity.ipAssigned,
        domainCustodyVerified: entity.domainCustodyVerified,
        ossLicenseAudited: entity.ossLicenseAudited,
        targetMilestone: entity.targetMilestone,
        blockerSummary: entity.blockerSummary,
        lastReviewed: entity.lastReviewed,
        gateCriteria: entity.gateCriteria,
        allowedEmails,
        updatedAt: serverTimestamp(),
      });
    }

    for (const mod of INITIAL_DAVI_SUBMODULES) {
      const ref = doc(db, 'workspaces', workspace.id, 'daviModules', mod.id);
      batch.update(ref, {
        stage: mod.stage,
        standing: mod.standing,
        complianceVerified: mod.complianceVerified,
        ownerLead: mod.ownerLead,
        lastUpdated: mod.lastUpdated,
        allowedEmails,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    await appendAuditEvent(
      workspace,
      actor,
      'overview',
      'ROLLERO-PARENT',
      'Baseline Restored',
      'Restored all 20 operating LLCs and 6 Davi sub-modules to initial governance baseline.'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, wsPath);
  }
}
