import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileText,
  MessageSquare,
  Send,
  Wrench,
} from 'lucide-react';
import {
  DAVI_DEMO_ORG_NAME,
  DAVI_PROPERTIES,
  DAVI_TENANT_DEMO_EMAIL,
  DAVI_TENANT_DEMO_NAME,
  PEDRO_GUERRERO_HISTORICAL_PAYMENTS,
  PEDRO_GUERRERO_HISTORICAL_WORK_ORDERS,
  PEDRO_GUERRERO_LEASE,
} from '../../data/daviHistoricalData';
import {
  createDaviTenantPayment,
  createDaviTenantRequest,
  DaviTenantMessage,
  DaviTenantPayment,
  DaviTenantRequest,
  formatFirestoreTimestamp,
  sendDaviTenantMessage,
  subscribeDaviLiveData,
  TenantPaymentMethod,
  TenantRequestCategory,
  TenantRequestPriority,
} from '../../services/daviLiveStore';

type TenantTab = 'lease' | 'payments' | 'maintenance' | 'messages';

function formatUsd(val: number): string {
  return `$${Math.round(val).toLocaleString('en-US')}`;
}

const UPCOMING_PERIODS = ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05'];

interface DaviTenantPortalProps {
  tenantEmail: string;
  tenantName?: string;
}

export function DaviTenantPortal({
  tenantEmail,
  tenantName = DAVI_TENANT_DEMO_NAME,
}: DaviTenantPortalProps) {
  const [activeTab, setActiveTab] = useState<TenantTab>('lease');
  const [liveRequests, setLiveRequests] = useState<DaviTenantRequest[]>([]);
  const [livePayments, setLivePayments] = useState<DaviTenantPayment[]>([]);
  const [liveMessages, setLiveMessages] = useState<DaviTenantMessage[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Payment form state
  const [payPeriod, setPayPeriod] = useState<string>('2026-12');
  const [payAmount, setPayAmount] = useState<string>(String(PEDRO_GUERRERO_LEASE.monthlyRentUsd));
  const [payMethod, setPayMethod] = useState<TenantPaymentMethod>('ACH Bank Transfer');

  // Maintenance request form state
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState<TenantRequestCategory>('Plumbing');
  const [reqPriority, setReqPriority] = useState<TenantRequestPriority>('Standard');
  const [reqDetails, setReqDetails] = useState('');

  // Message form state
  const [msgBody, setMsgBody] = useState('');

  const scopedEmail = tenantEmail || DAVI_TENANT_DEMO_EMAIL;
  const property = DAVI_PROPERTIES.find((p) => p.id === PEDRO_GUERRERO_LEASE.propertyId) ?? DAVI_PROPERTIES[0];

  useEffect(() => {
    setSyncError(null);
    const unsub = subscribeDaviLiveData({
      mode: 'tenant',
      tenantEmail: scopedEmail,
      onRequests: setLiveRequests,
      onPayments: setLivePayments,
      onMessages: setLiveMessages,
      onError: (msg) => setSyncError(msg),
    });
    return unsub;
  }, [scopedEmail]);

  const dec2026Paid = useMemo(
    () => livePayments.some((p) => p.period === '2026-12'),
    [livePayments]
  );

  const openRequestsCount = useMemo(
    () => liveRequests.filter((r) => r.status !== 'Completed').length,
    [liveRequests]
  );

  const allPayments = useMemo(() => {
    const liveRows = livePayments.map((p) => ({
      id: p.id,
      period: p.period,
      dateLabel: formatFirestoreTimestamp(p.createdAt),
      amountUsd: p.amountUsd,
      method: p.method,
      confirmation: p.confirmation,
      status: p.status,
      isLive: true,
    }));
    const historicalRows = PEDRO_GUERRERO_HISTORICAL_PAYMENTS.map((p) => ({
      id: p.id,
      period: p.period,
      dateLabel: p.paidDate,
      amountUsd: p.amountUsd,
      method: p.method,
      confirmation: p.confirmation,
      status: p.status,
      isLive: false,
    }));
    return [...liveRows, ...historicalRows];
  }, [livePayments]);

  async function handleSubmitPayment(e: FormEvent) {
    e.preventDefault();
    setSyncError(null);
    setActionNotice(null);
    const numericAmount = Number(payAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setSyncError('Enter a valid payment amount greater than $0.');
      return;
    }
    setSubmitting(true);
    try {
      const confirmation = await createDaviTenantPayment({
        tenantEmail: scopedEmail,
        tenantName,
        recordedByEmail: scopedEmail,
        period: payPeriod,
        amountUsd: numericAmount,
        method: payMethod,
      });
      setActionNotice(
        `Rent payment of ${formatUsd(numericAmount)} for ${payPeriod} recorded (Confirmation ${confirmation}).`
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to record rent payment.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitRequest(e: FormEvent) {
    e.preventDefault();
    setSyncError(null);
    setActionNotice(null);
    if (reqTitle.trim().length < 3) {
      setSyncError('Enter a short summary of the issue (at least 3 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await createDaviTenantRequest({
        tenantEmail: scopedEmail,
        tenantName,
        title: reqTitle,
        details: reqDetails || 'Submitted through Davi Tenant Portal.',
        category: reqCategory,
        priority: reqPriority,
      });
      setReqTitle('');
      setReqDetails('');
      setActionNotice('Maintenance request sent directly to Harborview property management.');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendMessage(e: FormEvent) {
    e.preventDefault();
    setSyncError(null);
    setActionNotice(null);
    if (!msgBody.trim()) return;
    setSubmitting(true);
    try {
      await sendDaviTenantMessage({
        tenantEmail: scopedEmail,
        senderEmail: scopedEmail,
        senderName: tenantName,
        senderRole: 'tenant',
        body: msgBody,
      });
      setMsgBody('');
      setActionNotice('Message sent to Harborview property management.');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Resident Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Resident &amp; Unit</div>
          <div className="font-display text-base font-semibold text-slate-900 mt-1">
            {property.name} · Unit {PEDRO_GUERRERO_LEASE.unit}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {tenantName} · Lease <span className="font-mono">{PEDRO_GUERRERO_LEASE.id}</span>
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Rent (2026-12)</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {dec2026Paid ? '$0' : formatUsd(PEDRO_GUERRERO_LEASE.monthlyRentUsd)}
          </div>
          <div
            className={`text-xs font-medium mt-1 ${
              dec2026Paid ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {dec2026Paid ? 'December 2026 Paid' : `Due ${formatUsd(PEDRO_GUERRERO_LEASE.monthlyRentUsd)}`}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Open Maintenance Tickets</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {openRequestsCount}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {liveRequests.length} live submitted · {PEDRO_GUERRERO_HISTORICAL_WORK_ORDERS.length} past records
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Lease Term</div>
          <div className="text-sm font-semibold text-slate-900 mt-1.5 font-mono tabular-nums">
            {PEDRO_GUERRERO_LEASE.leaseStart} → {PEDRO_GUERRERO_LEASE.leaseEnd}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Resident since {PEDRO_GUERRERO_LEASE.moveInDate} · {PEDRO_GUERRERO_LEASE.renewals} renewals
          </div>
        </div>
      </section>

      {syncError && (
        <div
          role="alert"
          className="px-4 py-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
        >
          {syncError}
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          className="px-4 py-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Main Resident Panel */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 sm:px-6 border-b border-slate-200 overflow-x-auto">
          <div className="flex items-center gap-6">
            {(
              [
                { id: 'lease', label: 'My Lease', icon: FileText },
                { id: 'payments', label: `Rent & Payments (${allPayments.length})`, icon: CreditCard },
                { id: 'maintenance', label: `Maintenance (${liveRequests.length + PEDRO_GUERRERO_HISTORICAL_WORK_ORDERS.length})`, icon: Wrench },
                { id: 'messages', label: `Messages (${liveMessages.length})`, icon: MessageSquare },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setActionNotice(null);
                  }}
                  className={`py-3.5 inline-flex items-center gap-1.5 text-xs font-medium border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-700 text-blue-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === 'lease' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <div className="text-xs font-medium text-blue-700">{DAVI_DEMO_ORG_NAME}</div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 mt-1">
                    Active Residential Lease Summary
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {property.address}, {property.cityState} — Unit {PEDRO_GUERRERO_LEASE.unit}.
                    Every payment, repair ticket, and message you submit here syncs in real time with
                    Harborview property management.
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-3 border-t border-slate-200 text-xs">
                  <div>
                    <dt className="text-slate-500">Resident Name</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">{tenantName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Portal Email</dt>
                    <dd className="font-mono text-slate-900 mt-0.5">{scopedEmail}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Lease ID</dt>
                    <dd className="font-mono text-slate-900 mt-0.5">{PEDRO_GUERRERO_LEASE.id}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Monthly Base Rent</dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                      {formatUsd(PEDRO_GUERRERO_LEASE.monthlyRentUsd)} / month
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Security Deposit Held</dt>
                    <dd className="font-mono text-slate-900 tabular-nums mt-0.5">
                      {formatUsd(PEDRO_GUERRERO_LEASE.securityDepositUsd)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Standing</dt>
                    <dd className="font-medium text-emerald-700 mt-0.5">
                      {PEDRO_GUERRERO_LEASE.paymentStanding} ({PEDRO_GUERRERO_LEASE.status})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Original Move-In</dt>
                    <dd className="font-mono text-slate-900 tabular-nums mt-0.5">
                      {PEDRO_GUERRERO_LEASE.moveInDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Assigned Parking</dt>
                    <dd className="text-slate-900 mt-0.5">Garage Bay #18 (Level P1)</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 space-y-3 bg-slate-50">
                <h3 className="text-sm font-semibold text-slate-900">Quick Actions</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Test the full live workflow between your resident seat and Harborview management.
                </p>
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('payments')}
                    className="w-full px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md text-left flex items-center justify-between cursor-pointer"
                  >
                    <span>Pay Monthly Rent ({payPeriod})</span>
                    <span className="font-mono tabular-nums">{formatUsd(PEDRO_GUERRERO_LEASE.monthlyRentUsd)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('maintenance')}
                    className="w-full px-4 py-2.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md text-left cursor-pointer"
                  >
                    Submit a Maintenance Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReqCategory('Lease Renewal');
                      setReqTitle('Request early renewal quote for 2027–2028 term');
                      setActiveTab('maintenance');
                    }}
                    className="w-full px-4 py-2.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md text-left cursor-pointer"
                  >
                    Request Lease Renewal Terms
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className="w-full px-4 py-2.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md text-left cursor-pointer"
                  >
                    Message Harborview Property Team
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitPayment}
                className="p-5 border border-slate-200 rounded-lg bg-slate-50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label htmlFor="tenant-pay-period" className="block text-xs font-medium text-slate-700 mb-1">
                    Rent Period
                  </label>
                  <select
                    id="tenant-pay-period"
                    value={payPeriod}
                    onChange={(e) => setPayPeriod(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    {UPCOMING_PERIODS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tenant-pay-amount" className="block text-xs font-medium text-slate-700 mb-1">
                    Amount (USD)
                  </label>
                  <input
                    id="tenant-pay-amount"
                    type="number"
                    min="1"
                    max="50000"
                    step="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="tenant-pay-method" className="block text-xs font-medium text-slate-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    id="tenant-pay-method"
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as TenantPaymentMethod)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="ACH Bank Transfer">ACH Bank Transfer</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Check">Check</option>
                    <option value="Wire">Wire</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer"
                >
                  {submitting ? 'Recording...' : 'Record Rent Payment'}
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-3 font-medium">Period</th>
                      <th className="py-2.5 px-3 font-medium">Recorded</th>
                      <th className="py-2.5 px-3 font-medium">Confirmation</th>
                      <th className="py-2.5 px-3 font-medium">Method</th>
                      <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                      <th className="py-2.5 pl-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allPayments.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-3 font-mono font-medium text-slate-900 tabular-nums">
                          {row.period}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                          {row.dateLabel}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                          {row.confirmation}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{row.method}</td>
                        <td className="py-2.5 px-3 font-mono text-right font-semibold text-slate-900 tabular-nums">
                          {formatUsd(row.amountUsd)}
                        </td>
                        <td className="py-2.5 pl-3 whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              row.status === 'Verified' ? 'text-emerald-700' : 'text-blue-700'
                            }`}
                          >
                            {row.status}
                          </span>
                          {row.isLive && (
                            <span className="text-slate-400"> · Live</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitRequest}
                className="p-5 border border-slate-200 rounded-lg bg-slate-50 space-y-3"
              >
                <h3 className="text-sm font-semibold text-slate-900">Submit a Maintenance or Lease Request</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-1">
                    <label htmlFor="tenant-req-title" className="block text-xs font-medium text-slate-700 mb-1">
                      Issue Summary
                    </label>
                    <input
                      id="tenant-req-title"
                      type="text"
                      required
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      placeholder="e.g., Kitchen sink slow drain"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="tenant-req-cat" className="block text-xs font-medium text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      id="tenant-req-cat"
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value as TenantRequestCategory)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Plumbing">Plumbing</option>
                      <option value="HVAC / Mechanical">HVAC / Mechanical</option>
                      <option value="Safety / Electrical">Safety / Electrical</option>
                      <option value="Appliance">Appliance</option>
                      <option value="Unit Turn">Unit Turn</option>
                      <option value="Lease Renewal">Lease Renewal</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="tenant-req-prio" className="block text-xs font-medium text-slate-700 mb-1">
                      Priority
                    </label>
                    <select
                      id="tenant-req-prio"
                      value={reqPriority}
                      onChange={(e) => setReqPriority(e.target.value as TenantRequestPriority)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="Low">Low</option>
                      <option value="Standard">Standard</option>
                      <option value="High">High</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="tenant-req-details" className="block text-xs font-medium text-slate-700 mb-1">
                    Details / Best Time for Entry
                  </label>
                  <textarea
                    id="tenant-req-details"
                    rows={2}
                    value={reqDetails}
                    onChange={(e) => setReqDetails(e.target.value)}
                    placeholder="Share location in Unit 304 and any scheduling preferences..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </form>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-700">Live Requests</h3>
                {liveRequests.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    No open live requests submitted yet. Use the form above to send a ticket straight to property management.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {liveRequests.map((req) => (
                      <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono">{req.id}</span>
                            <span aria-hidden="true">·</span>
                            <span>{req.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{req.priority}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatFirestoreTimestamp(req.createdAt)}</span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900">{req.title}</div>
                          <p className="text-xs text-slate-600">{req.details}</p>
                          {(req.vendor || req.managerNote) && (
                            <p className="text-xs text-blue-700 pt-1">
                              {req.vendor ? `Vendor: ${req.vendor}` : ''}
                              {req.vendor && req.managerNote ? ' · ' : ''}
                              {req.managerNote ? `Management Note: ${req.managerNote}` : ''}
                            </p>
                          )}
                        </div>
                        <span
                          className={`text-xs font-semibold whitespace-nowrap ${
                            req.status === 'Completed'
                              ? 'text-emerald-700'
                              : req.status === 'In Progress'
                                ? 'text-blue-700'
                                : req.status === 'Scheduled'
                                  ? 'text-amber-700'
                                  : 'text-slate-700'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-semibold text-slate-700">Past Completed Unit 304 Records</h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {PEDRO_GUERRERO_HISTORICAL_WORK_ORDERS.map((wo) => (
                    <div key={wo.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-medium text-slate-900">{wo.title}</div>
                        <div className="text-slate-500 mt-0.5">
                          <span className="font-mono">{wo.id}</span> · {wo.completedDate} · {wo.vendor}
                        </div>
                      </div>
                      <span className="font-medium text-emerald-700 whitespace-nowrap">{wo.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-lg p-4 space-y-3 max-h-[380px] overflow-y-auto bg-slate-50">
                <div className="p-3 bg-white border border-slate-200 rounded-md text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="font-medium text-slate-900">Harborview Property Management</span>
                    <span>Welcome Thread</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    Welcome back, {tenantName}. Use this thread to message our leasing and maintenance
                    office directly—replies sync in real time with the Harborview team dashboard.
                  </p>
                </div>
                {liveMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-md text-xs space-y-1 border ${
                      msg.senderRole === 'tenant'
                        ? 'bg-blue-50 border-blue-200 ml-4 sm:ml-10'
                        : 'bg-white border-slate-200 mr-4 sm:mr-10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-slate-500">
                      <span className="font-medium text-slate-900">{msg.senderName}</span>
                      <span className="whitespace-nowrap">{formatFirestoreTimestamp(msg.createdAt)}</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed">{msg.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="Write a message to Harborview property management..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                />
                <button
                  type="submit"
                  disabled={submitting || !msgBody.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
