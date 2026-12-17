import { FormEvent, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { LIFECYCLE_STAGES } from '../data/rolleroPortfolio';
import { CORPORATE_DOMAIN } from '../firebase';
import { PartnerName, PartnerResolution, PortfolioEntity } from '../types/governance';

interface CapitalPartnersModuleProps {
  entities: PortfolioEntity[];
  resolutions: PartnerResolution[];
  activePartner: PartnerName;
  allowedEmails: string[];
  ownerEmail: string;
  onUpdateBudget: (entity: PortfolioEntity, nextBudget: number) => Promise<void>;
  onProposeResolution: (params: {
    title: string;
    sectionRef: string;
    capitalImpactUsd: number;
    summary: string;
  }) => Promise<void>;
  onSignResolution: (resolution: PartnerResolution) => Promise<void>;
  onUpdateAllowedEmails: (emails: string[]) => Promise<void>;
}

export function CapitalPartnersModule({
  entities,
  resolutions,
  activePartner,
  allowedEmails,
  ownerEmail,
  onUpdateBudget,
  onProposeResolution,
  onSignResolution,
  onUpdateAllowedEmails,
}: CapitalPartnersModuleProps) {
  const [showNewRes, setShowNewRes] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resSection, setResSection] = useState('Section 2.1');
  const [resImpact, setResImpact] = useState('0');
  const [resSummary, setResSummary] = useState('');
  const [newPartnerEmail, setNewPartnerEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const totalBudget = entities.reduce((sum, e) => sum + e.monthlyBudgetUsd, 0);

  async function handleCreateResolution(e: FormEvent) {
    e.preventDefault();
    if (!resTitle.trim() || !resSummary.trim()) return;
    setBusyId('new-res');
    try {
      await onProposeResolution({
        title: resTitle.trim(),
        sectionRef: resSection.trim() || 'Section 2.1',
        capitalImpactUsd: Number(resImpact) || 0,
        summary: resSummary.trim(),
      });
      setResTitle('');
      setResSummary('');
      setResImpact('0');
      setShowNewRes(false);
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddEmail(e: FormEvent) {
    e.preventDefault();
    const trimmed = newPartnerEmail.trim().toLowerCase();
    if (!trimmed) return;
    if (!trimmed.endsWith(`@${CORPORATE_DOMAIN}`)) {
      setEmailError(`Only @${CORPORATE_DOMAIN} corporate accounts can be granted workspace access.`);
      return;
    }
    setEmailError(null);
    setBusyId('emails');
    try {
      await onUpdateAllowedEmails([...allowedEmails, trimmed]);
      setNewPartnerEmail('');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Stage Capital Concentration */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Section 1.1 & Section 2.1 · Capital & Equity Governance
            </div>
            <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
              Monthly Capital Allocation by Lifecycle Stage
            </h2>
          </div>
          <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            ${totalBudget.toLocaleString()} / mo
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LIFECYCLE_STAGES.map((stage) => {
            const stageEntities = entities.filter((e) => e.stage === stage);
            const stageTotal = stageEntities.reduce((sum, e) => sum + e.monthlyBudgetUsd, 0);
            const sharePct = totalBudget > 0 ? Math.round((stageTotal / totalBudget) * 100) : 0;

            return (
              <div key={stage} className="p-3.5 border border-slate-200 rounded-md">
                <div className="text-xs font-medium text-slate-600">{stage}</div>
                <div className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-1">
                  ${stageTotal.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                  {sharePct}% · {stageEntities.length} entities
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Managing Partner Resolutions + Authorized Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Managing Partner Resolutions (Section 2.1)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Dual-partner co-signature required from Pedro Guerrero-Davidson and Belinda Nanez
                to ratify.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewRes((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Propose Resolution</span>
            </button>
          </div>

          {showNewRes && (
            <form
              onSubmit={handleCreateResolution}
              className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="res-title"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Resolution Title
                  </label>
                  <input
                    id="res-title"
                    type="text"
                    required
                    maxLength={200}
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Authorize Q1 capital allocation for ENT-004..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label
                    htmlFor="res-impact"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Capital Impact (USD)
                  </label>
                  <input
                    id="res-impact"
                    type="number"
                    min={0}
                    max={100000000}
                    value={resImpact}
                    onChange={(e) => setResImpact(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="res-sec"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Charter Reference
                  </label>
                  <input
                    id="res-sec"
                    type="text"
                    maxLength={80}
                    value={resSection}
                    onChange={(e) => setResSection(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="res-summary"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Summary
                  </label>
                  <input
                    id="res-summary"
                    type="text"
                    required
                    maxLength={600}
                    value={resSummary}
                    onChange={(e) => setResSummary(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewRes(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === 'new-res'}
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md"
                >
                  Submit as {activePartner}
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 divide-y divide-slate-200">
            {resolutions.map((res) => {
              const actingAlreadySigned =
                (activePartner === 'Pedro Guerrero-Davidson' && res.pedroApproved) ||
                (activePartner === 'Belinda Nanez' && res.belindaApproved);

              return (
                <div key={res.id} className="py-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-700">{res.id}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500">{res.sectionRef}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-slate-700 tabular-nums">
                        ${res.capitalImpactUsd.toLocaleString()}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        res.status === 'Ratified' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>

                  <div className="text-sm font-medium text-slate-900">{res.title}</div>
                  <p className="text-xs text-slate-600">{res.summary}</p>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-4 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Check
                          className={`w-3.5 h-3.5 ${
                            res.pedroApproved ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Pedro Guerrero-Davidson</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Check
                          className={`w-3.5 h-3.5 ${
                            res.belindaApproved ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                        <span>Belinda Nanez</span>
                      </span>
                    </div>

                    {res.status !== 'Ratified' && !actingAlreadySigned && (
                      <button
                        type="button"
                        disabled={busyId === res.id}
                        onClick={async () => {
                          setBusyId(res.id);
                          try {
                            await onSignResolution(res);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
                      >
                        Co-Sign as {activePartner}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workspace Authorized Partner Emails */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-6 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Authorized Corporate Access
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Verified @{CORPORATE_DOMAIN} accounts permitted by Firestore rules to view and govern
            this portfolio (max 10).
          </p>

          <form onSubmit={handleAddEmail} className="mt-4 flex gap-2">
            <input
              type="email"
              required
              value={newPartnerEmail}
              onChange={(e) => {
                setNewPartnerEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              placeholder={`partner@${CORPORATE_DOMAIN}`}
              aria-label="Corporate partner email address"
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
            />
            <button
              type="submit"
              disabled={busyId === 'emails' || allowedEmails.length >= 10}
              className="px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md whitespace-nowrap"
            >
              Add
            </button>
          </form>
          {emailError && <p className="text-xs text-red-700 mt-2">{emailError}</p>}

          <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
            {allowedEmails.map((email) => (
              <div key={email} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-slate-700 truncate">{email}</span>
                {email === ownerEmail ? (
                  <span className="text-slate-500 whitespace-nowrap">Owner</span>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === 'emails'}
                    onClick={async () => {
                      setBusyId('emails');
                      try {
                        await onUpdateAllowedEmails(allowedEmails.filter((e) => e !== email));
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    className="text-red-700 hover:text-red-800 font-medium whitespace-nowrap"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Entity Allocation Schedule */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Project Capital Schedule (ENT-001 to ENT-004)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 pr-4">Entity</th>
                <th className="py-2.5 px-4">Stage</th>
                <th className="py-2.5 px-4">Lead Partner</th>
                <th className="py-2.5 pl-4 text-right">Monthly Allocation (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {entities.map((ent) => (
                <tr key={ent.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-4">
                    <span className="font-mono font-semibold text-slate-500 mr-2">{ent.id}</span>
                    <span className="font-medium text-slate-900">{ent.name}</span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{ent.stage}</td>
                  <td className="py-2.5 px-4 text-slate-600">{ent.leadPartner}</td>
                  <td className="py-2.5 pl-4 text-right">
                    <input
                      type="number"
                      min={0}
                      max={10000000}
                      step={500}
                      aria-label={`Monthly allocation for ${ent.name}`}
                      defaultValue={ent.monthlyBudgetUsd}
                      onBlur={async (e) => {
                        const nextVal = Number(e.target.value);
                        if (Number.isFinite(nextVal) && nextVal !== ent.monthlyBudgetUsd) {
                          await onUpdateBudget(ent, nextVal);
                        }
                      }}
                      className="w-28 px-2 py-1 text-right font-mono tabular-nums bg-white border border-slate-300 rounded"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
