import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { normalizeEmail } from '../utils/accessControl';
import {
  DAVI_DEMO_ORG_NAME,
  DAVI_TENANT_DEMO_EMAIL,
  DAVI_TENANT_DEMO_LEASE_ID,
  DAVI_TENANT_DEMO_NAME,
  DAVI_TENANT_DEMO_PROPERTY_ID,
  DAVI_TENANT_DEMO_PROPERTY_NAME,
  DAVI_TENANT_DEMO_UNIT,
  DaviPropertyId,
} from '../data/daviHistoricalData';

export type TenantRequestCategory =
  | 'Plumbing'
  | 'HVAC / Mechanical'
  | 'Safety / Electrical'
  | 'Appliance'
  | 'Unit Turn'
  | 'Lease Renewal'
  | 'General';

export type TenantRequestPriority = 'Low' | 'Standard' | 'High' | 'Emergency';
export type TenantRequestStatus = 'Submitted' | 'Scheduled' | 'In Progress' | 'Completed';
export type TenantPaymentMethod = 'ACH Bank Transfer' | 'Debit Card' | 'Check' | 'Wire';
export type TenantPaymentStatus = 'Paid' | 'Verified';

export interface DaviTenantRequest {
  id: string;
  organizationName: string;
  propertyId: DaviPropertyId;
  propertyName: string;
  unit: string;
  leaseId: string;
  tenantEmail: string;
  tenantName: string;
  title: string;
  details: string;
  category: TenantRequestCategory;
  priority: TenantRequestPriority;
  status: TenantRequestStatus;
  vendor: string;
  costUsd: number;
  managerNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DaviTenantPayment {
  id: string;
  organizationName: string;
  propertyId: DaviPropertyId;
  propertyName: string;
  unit: string;
  leaseId: string;
  tenantEmail: string;
  tenantName: string;
  period: string; // YYYY-MM
  amountUsd: number;
  method: TenantPaymentMethod;
  confirmation: string;
  status: TenantPaymentStatus;
  recordedBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DaviTenantMessage {
  id: string;
  organizationName: string;
  unit: string;
  leaseId: string;
  tenantEmail: string;
  senderEmail: string;
  senderName: string;
  senderRole: 'tenant' | 'manager';
  body: string;
  createdAt?: Timestamp | null;
}

function clamp(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function formatFirestoreTimestamp(ts?: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    const d = ts.toDate();
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

function sortByCreatedDesc<T extends { createdAt?: Timestamp | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const am = a.createdAt ? a.createdAt.toMillis() : Date.now();
    const bm = b.createdAt ? b.createdAt.toMillis() : Date.now();
    return bm - am;
  });
}

function sortByCreatedAsc<T extends { createdAt?: Timestamp | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const am = a.createdAt ? a.createdAt.toMillis() : Date.now();
    const bm = b.createdAt ? b.createdAt.toMillis() : Date.now();
    return am - bm;
  });
}

export function subscribeDaviLiveData(params: {
  mode: 'tenant' | 'manager';
  tenantEmail?: string;
  onRequests: (items: DaviTenantRequest[]) => void;
  onPayments: (items: DaviTenantPayment[]) => void;
  onMessages: (items: DaviTenantMessage[]) => void;
  onError: (msg: string) => void;
}): Unsubscribe {
  const scopedEmail = normalizeEmail(params.tenantEmail ?? DAVI_TENANT_DEMO_EMAIL);
  const reqQuery =
    params.mode === 'manager'
      ? query(collection(db, 'daviTenantRequests'), limit(50))
      : query(
          collection(db, 'daviTenantRequests'),
          where('tenantEmail', '==', scopedEmail),
          limit(50)
        );

  const payQuery =
    params.mode === 'manager'
      ? query(collection(db, 'daviTenantPayments'), limit(50))
      : query(
          collection(db, 'daviTenantPayments'),
          where('tenantEmail', '==', scopedEmail),
          limit(50)
        );

  const msgQuery =
    params.mode === 'manager'
      ? query(collection(db, 'daviTenantMessages'), limit(50))
      : query(
          collection(db, 'daviTenantMessages'),
          where('tenantEmail', '==', scopedEmail),
          limit(50)
        );

  const handleErr = (err: unknown, label: string) => {
    const message = err instanceof Error ? err.message : String(err);
    if (message.toLowerCase().includes('permission')) {
      params.onError(
        `Live ${label} sync is waiting for Firestore rules deployment on this project. Sign in again or deploy latest rules.`
      );
    } else {
      params.onError(`Unable to sync live ${label}: ${message}`);
    }
  };

  const unsubReq = onSnapshot(
    reqQuery,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as DaviTenantRequest);
      params.onRequests(sortByCreatedDesc(items));
    },
    (err) => handleErr(err, 'maintenance requests')
  );

  const unsubPay = onSnapshot(
    payQuery,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as DaviTenantPayment);
      params.onPayments(sortByCreatedDesc(items));
    },
    (err) => handleErr(err, 'rent payments')
  );

  const unsubMsg = onSnapshot(
    msgQuery,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as DaviTenantMessage);
      params.onMessages(sortByCreatedAsc(items));
    },
    (err) => handleErr(err, 'messages')
  );

  return () => {
    unsubReq();
    unsubPay();
    unsubMsg();
  };
}

export async function createDaviTenantRequest(params: {
  tenantEmail: string;
  tenantName?: string;
  unit?: string;
  leaseId?: string;
  propertyId?: DaviPropertyId;
  propertyName?: string;
  title: string;
  details: string;
  category: TenantRequestCategory;
  priority: TenantRequestPriority;
  createdByManager?: boolean;
}): Promise<void> {
  const id = makeId('REQ');
  await setDoc(doc(db, 'daviTenantRequests', id), {
    id,
    organizationName: DAVI_DEMO_ORG_NAME,
    propertyId: params.propertyId ?? DAVI_TENANT_DEMO_PROPERTY_ID,
    propertyName: clamp(params.propertyName ?? DAVI_TENANT_DEMO_PROPERTY_NAME, 120),
    unit: clamp(params.unit ?? DAVI_TENANT_DEMO_UNIT, 24),
    leaseId: clamp(params.leaseId ?? DAVI_TENANT_DEMO_LEASE_ID, 40),
    tenantEmail: clamp(normalizeEmail(params.tenantEmail), 160),
    tenantName: clamp(params.tenantName ?? DAVI_TENANT_DEMO_NAME, 120),
    title: clamp(params.title, 140),
    details: clamp(params.details, 800),
    category: params.category,
    priority: params.priority,
    status: 'Submitted' as TenantRequestStatus,
    vendor: '',
    costUsd: 0,
    managerNote: params.createdByManager ? 'Logged by property management.' : '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateDaviTenantRequest(
  reqId: string,
  patch: {
    status: TenantRequestStatus;
    vendor: string;
    costUsd: number;
    managerNote: string;
    priority: TenantRequestPriority;
  }
): Promise<void> {
  await updateDoc(doc(db, 'daviTenantRequests', reqId), {
    status: patch.status,
    vendor: clamp(patch.vendor, 120),
    costUsd: Math.max(0, Math.min(500000, Number(patch.costUsd) || 0)),
    managerNote: clamp(patch.managerNote, 500),
    priority: patch.priority,
    updatedAt: serverTimestamp(),
  });
}

export async function createDaviTenantPayment(params: {
  tenantEmail: string;
  tenantName?: string;
  recordedByEmail: string;
  period: string;
  amountUsd: number;
  method: TenantPaymentMethod;
  isManagerEntry?: boolean;
}): Promise<string> {
  const id = makeId('PAY');
  const confirmation = `HVC-${params.period.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  await setDoc(doc(db, 'daviTenantPayments', id), {
    id,
    organizationName: DAVI_DEMO_ORG_NAME,
    propertyId: DAVI_TENANT_DEMO_PROPERTY_ID,
    propertyName: DAVI_TENANT_DEMO_PROPERTY_NAME,
    unit: DAVI_TENANT_DEMO_UNIT,
    leaseId: DAVI_TENANT_DEMO_LEASE_ID,
    tenantEmail: clamp(normalizeEmail(params.tenantEmail), 160),
    tenantName: clamp(params.tenantName ?? DAVI_TENANT_DEMO_NAME, 120),
    period: params.period,
    amountUsd: Math.max(1, Math.min(50000, Number(params.amountUsd) || 0)),
    method: params.method,
    confirmation,
    status: params.isManagerEntry ? 'Verified' : 'Paid',
    recordedBy: clamp(normalizeEmail(params.recordedByEmail), 160),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return confirmation;
}

export async function verifyDaviTenantPayment(payId: string): Promise<void> {
  await updateDoc(doc(db, 'daviTenantPayments', payId), {
    status: 'Verified' as TenantPaymentStatus,
    updatedAt: serverTimestamp(),
  });
}

export async function sendDaviTenantMessage(params: {
  tenantEmail: string;
  senderEmail: string;
  senderName: string;
  senderRole: 'tenant' | 'manager';
  body: string;
}): Promise<void> {
  const id = makeId('MSG');
  await setDoc(doc(db, 'daviTenantMessages', id), {
    id,
    organizationName: DAVI_DEMO_ORG_NAME,
    unit: DAVI_TENANT_DEMO_UNIT,
    leaseId: DAVI_TENANT_DEMO_LEASE_ID,
    tenantEmail: clamp(normalizeEmail(params.tenantEmail || DAVI_TENANT_DEMO_EMAIL), 160),
    senderEmail: clamp(normalizeEmail(params.senderEmail), 160),
    senderName: clamp(params.senderName, 120),
    senderRole: params.senderRole,
    body: clamp(params.body, 1000),
    createdAt: serverTimestamp(),
  });
}
