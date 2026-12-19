import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, MessageSquare, Send, Wrench } from 'lucide-react';
import {
  DAVI_TENANT_DEMO_EMAIL,
  DAVI_TENANT_DEMO_NAME,
  DAVI_TENANT_DEMO_UNIT,
} from '../../data/daviHistoricalData';
import {
  createDaviTenantRequest,
  DaviTenantMessage,
  DaviTenantPayment,
  DaviTenantRequest,
  formatFirestoreTimestamp,
  sendDaviTenantMessage,
  subscribeDaviLiveData,
  TenantRequestCategory,
  TenantRequestPriority,
  TenantRequestStatus,
  updateDaviTenantRequest,
  verifyDaviTenantPayment,
} from '../../services/daviLiveStore';

function formatUsd(val: number): string {
  return `$${Math.round(val).toLocaleString('en-US')}`;
}

interface RequestDraft {
  status: TenantRequestStatus;
  vendor: string;
  costUsd: string;
  priority: TenantRequestPriority;
  managerNote: string;
}

interface DaviLiveOperationsPanelProps {
  operatorEmail: string;
  operatorName: string;
  focusMode?: 'all' | 'maintenance';
}

export function DaviLiveOperationsPanel({
  operatorEmail,
  operatorName,
  focusMode = 'all',
}: DaviLiveOperationsPanelProps) {
  const [requests, setRequests] = useState<DaviTenantRequest[]>([]);
  const [payments, setPayments] = useState<DaviTenantPayment[]>([]);
  const [messages, setMessages] = useState<DaviTenantMessage[]>([]);
  const [drafts, setDrafts] = useState<Record<string, RequestDraft>>({});
  const [syncError, setSyncError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Supervisor new work-order form
  const [showNewWo, setShowNewWo] = useState(false);
  const [woTitle, setWoTitle] = useState('');
  const [woCategory, setWoCategory] = useState<TenantRequestCategory>('HVAC / Mechanical');
  const [woPriority, setWoPriority] = useState<TenantRequestPriority>('Standard');
  const [woDetails, setWoDetails] = useState('');

  // Reply box
  const [replyBody, setReplyBody] = useState('');

  useEffect(() => {
    setSyncError(null);
    const unsub = subscribeDaviLiveData({
      mode: 'manager',
      onRequests: (items) => {
        setRequests(items);
        setDrafts((prev) => {
          const next = { ...prev };
          for (const item of items) {
            if (!next[item.id]) {
              next[item.id] = {
                status: item.status,
                vendor: item.vendor,
                costUsd: String(item.costUsd || 0),
                priority: item.priority,
                managerNote: item.managerNote,
              };
            }
          }
          return next;
        });
      },
      onPayments: setPayments,
      onMessages: setMessages,
      onError: setSyncError,
    });
    return unsub;
  }, []);

  async function handleSaveRequest(req: DaviTenantRequest) {
    const draft = drafts[req.id];
    if (!draft) return;
    setSyncError(null);
    setNotice(null);
    setBusyId(req.id);
    try {
      await updateDaviTenantRequest(req.id, {
        status: draft.status,
        vendor: draft.vendor,
        costUsd: Number(draft.costUsd) || 0,
        priority: draft.priority,
        managerNote: draft.managerNote,
      });
      setNotice(`Updated ticket ${req.id} (${draft.status}). Resident sees this change immediately.`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to update ticket.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateWorkOrder(e: FormEvent) {
    e.preventDefault();
    if (woTitle.trim().length < 3) return;
    setSyncError(null);
    setNotice(null);
    setBusyId('new-wo');
    try {
      await createDaviTenantRequest({
        tenantEmail: DAVI_TENANT_DEMO_EMAIL,
        tenantName: DAVI_TENANT_DEMO_NAME,
        title: woTitle,
        details: woDetails || `Scheduled by ${operatorName}.`,
        category: woCategory,
        priority: woPriority,
        createdByManager: true,
      });
      setWoTitle('');
      setWoDetails('');
      setShowNewWo(false);
      setNotice('New work order dispatched and visible to Unit 304 resident.');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to create work order.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerifyPayment(pay: DaviTenantPayment) {
    setSyncError(null);
    setNotice(null);
    setBusyId(pay.id);
    try {
      await verifyDaviTenantPayment(pay.id);
      setNotice(`Verified payment ${pay.confirmation} (${formatUsd(pay.amountUsd)}).`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to verify payment.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSendReply(e: FormEvent) {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setSyncError(null);
    setNotice(null);
    setBusyId('reply');
    try {
      await sendDaviTenantMessage({
        tenantEmail: DAVI_TENANT_DEMO_EMAIL,
        senderEmail: operatorEmail,
        senderName: operatorName,
        senderRole: 'manager',
        body: replyBody,
      });
      setReplyBody('');
      setNotice(`Reply sent to ${DAVI_TENANT_DEMO_NAME} (${DAVI_TENANT_DEMO_EMAIL}).`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to send reply.');
    } finally {
      setBusyId(null);
    }
  }

  const openCount = requests.filter((r) => r.status !== 'Completed').length;

  return (
    <div className="space-y-6">
      {syncError && (
        <div role="alert" className="px-4 py-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
          {syncError}
        </div>
      )}
      {notice && (
        <div role="status" className="px-4 py-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Live Maintenance Dispatch Queue */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Live Tenant Maintenance Queue ({openCount} open · {requests.length} total)
              </h3>
              <p className="text-xs text-slate-500">
                Synced live with {DAVI_TENANT_DEMO_NAME} ({DAVI_TENANT_DEMO_EMAIL} · Unit {DAVI_TENANT_DEMO_UNIT})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowNewWo((v) => !v)}
            className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            {showNewWo ? 'Close Form' : 'Log Work Order'}
          </button>
        </div>

        {showNewWo && (
          <form onSubmit={handleCreateWorkOrder} className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={woTitle}
                onChange={(e) => setWoTitle(e.target.value)}
                placeholder="Work order summary (e.g., Replace smoke detector battery)"
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
              <select
                value={woCategory}
                onChange={(e) => setWoCategory(e.target.value as TenantRequestCategory)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="HVAC / Mechanical">HVAC / Mechanical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Safety / Electrical">Safety / Electrical</option>
                <option value="Appliance">Appliance</option>
                <option value="Unit Turn">Unit Turn</option>
                <option value="Lease Renewal">Lease Renewal</option>
                <option value="General">General</option>
              </select>
              <select
                value={woPriority}
                onChange={(e) => setWoPriority(e.target.value as TenantRequestPriority)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="Low">Low</option>
                <option value="Standard">Standard</option>
                <option value="High">High</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={woDetails}
                onChange={(e) => setWoDetails(e.target.value)}
                placeholder="Optional dispatch notes / entry window..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
              <button
                type="submit"
                disabled={busyId === 'new-wo'}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap cursor-pointer"
              >
                Create Ticket
              </button>
            </div>
          </form>
        )}

        {requests.length === 0 ? (
          <div className="p-5 border border-slate-200 rounded-lg text-xs text-slate-500">
            No live tenant tickets yet. Requests submitted by {DAVI_TENANT_DEMO_NAME} ({DAVI_TENANT_DEMO_EMAIL}) appear here automatically in real time.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {requests.map((req) => {
              const draft = drafts[req.id] ?? {
                status: req.status,
                vendor: req.vendor,
                costUsd: String(req.costUsd || 0),
                priority: req.priority,
                managerNote: req.managerNote,
              };
              const updateDraft = (patch: Partial<RequestDraft>) =>
                setDrafts((prev) => ({ ...prev, [req.id]: { ...draft, ...patch } }));

              return (
                <div key={req.id} className="p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-xs text-slate-500">
                        <span className="font-mono">{req.id}</span> · {req.propertyName} Unit {req.unit} · {req.tenantName} ({req.category}) · {formatFirestoreTimestamp(req.createdAt)}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{req.title}</div>
                      <p className="text-xs text-slate-600">{req.details}</p>
                    </div>
                    <span className="text-xs font-semibold text-blue-700 whitespace-nowrap">
                      Current: {req.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 items-center">
                    <select
                      aria-label={`Status for ${req.id}`}
                      value={draft.status}
                      onChange={(e) => updateDraft({ status: e.target.value as TenantRequestStatus })}
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <select
                      aria-label={`Priority for ${req.id}`}
                      value={draft.priority}
                      onChange={(e) => updateDraft({ priority: e.target.value as TenantRequestPriority })}
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Low">Low</option>
                      <option value="Standard">Standard</option>
                      <option value="High">High</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                    <input
                      type="text"
                      value={draft.vendor}
                      onChange={(e) => updateDraft({ vendor: e.target.value })}
                      placeholder="Assign vendor..."
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                    />
                    <input
                      type="number"
                      min="0"
                      max="500000"
                      value={draft.costUsd}
                      onChange={(e) => updateDraft({ costUsd: e.target.value })}
                      placeholder="Cost USD"
                      className="px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md tabular-nums"
                    />
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => handleSaveRequest(req)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer"
                    >
                      {busyId === req.id ? 'Saving...' : 'Save Update'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={draft.managerNote}
                    onChange={(e) => updateDraft({ managerNote: e.target.value })}
                    placeholder="Note to resident (ETA, technician name, completion details)..."
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md"
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {focusMode === 'all' && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              Live Tenant Rent Payments ({payments.length})
            </h3>
          </div>
          {payments.length === 0 ? (
            <div className="p-4 border border-slate-200 rounded-lg text-xs text-slate-500">
              No live rent payments recorded yet. Payments made by {DAVI_TENANT_DEMO_NAME} appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-2.5 px-3 font-medium">Period</th>
                    <th className="py-2.5 px-3 font-medium">Resident</th>
                    <th className="py-2.5 px-3 font-medium">Confirmation</th>
                    <th className="py-2.5 px-3 font-medium">Method</th>
                    <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-900 tabular-nums">{pay.period}</td>
                      <td className="py-2.5 px-3 text-slate-700">{pay.tenantName} · Unit {pay.unit}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{pay.confirmation}</td>
                      <td className="py-2.5 px-3 text-slate-600">{pay.method}</td>
                      <td className="py-2.5 px-3 font-mono text-right font-semibold text-slate-900 tabular-nums">
                        {formatUsd(pay.amountUsd)}
                      </td>
                      <td className={`py-2.5 px-3 font-medium ${pay.status === 'Verified' ? 'text-emerald-700' : 'text-blue-700'}`}>
                        {pay.status}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {pay.status === 'Verified' ? (
                          <span className="text-slate-400">Reconciled</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === pay.id}
                            onClick={() => handleVerifyPayment(pay)}
                            className="px-2.5 py-1 text-xs font-medium text-blue-700 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded cursor-pointer"
                          >
                            Verify
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Two-way Resident Message Thread */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-900">
            Resident Messages — {DAVI_TENANT_DEMO_NAME} (Unit {DAVI_TENANT_DEMO_UNIT})
          </h3>
        </div>
        <div className="border border-slate-200 rounded-lg p-4 space-y-2.5 max-h-[260px] overflow-y-auto bg-slate-50">
          {messages.length === 0 ? (
            <p className="text-xs text-slate-500">
              No messages yet. Send a quick note to {DAVI_TENANT_DEMO_NAME} below or wait for a resident inquiry.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3 rounded-md text-xs space-y-1 border ${
                  msg.senderRole === 'manager'
                    ? 'bg-blue-50 border-blue-200 ml-4 sm:ml-8'
                    : 'bg-white border-slate-200 mr-4 sm:mr-8'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-slate-500">
                  <span className="font-medium text-slate-900">{msg.senderName}</span>
                  <span className="whitespace-nowrap">{formatFirestoreTimestamp(msg.createdAt)}</span>
                </div>
                <p className="text-slate-800 leading-relaxed">{msg.body}</p>
              </div>
            ))
          )}
        </div>
        <form onSubmit={handleSendReply} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder={`Reply to ${DAVI_TENANT_DEMO_NAME} as ${operatorName}...`}
            className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
          />
          <button
            type="submit"
            disabled={busyId === 'reply' || !replyBody.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Send Reply</span>
          </button>
        </form>
      </section>
    </div>
  );
}
