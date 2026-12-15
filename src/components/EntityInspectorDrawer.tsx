import { useEffect, useState } from 'react';
import { Check, RotateCcw, X, XCircle } from 'lucide-react';
import {
  EXTERNAL_PLATFORM_OPTIONS,
  LIFECYCLE_STAGES,
  STAGING_ENVIRONMENTS,
  TARGET_PLATFORMS,
} from '../data/rolleroPortfolio';
import {
  DaviSubmodule,
  GovernanceStanding,
  LifecycleStage,
  PartnerName,
  PlatformTarget,
  PortfolioEntity,
  StagingEnvironment,
} from '../types/governance';
import {
  buildCancelProjectPatch,
  buildRestoreProjectPatch,
  isProjectCancelled,
} from '../utils/projectLifecycle';
import { StageLabel, StandingIndicator } from './StatusText';

interface EntityInspectorDrawerProps {
  entity: PortfolioEntity | null;
  daviModules: DaviSubmodule[];
  onClose: () => void;
  onSaveEntity: (
    entityId: string,
    patch: Partial<PortfolioEntity>,
    action: string,
    detail: string
  ) => Promise<void>;
}

const GATE_LABELS: { key: keyof PortfolioEntity['gateCriteria']; label: string }[] = [
  { key: 'ipAssignmentSigned', label: 'Section 3.1 IP Assignment Signed' },
  { key: 'zephyrSecurityAudit', label: 'ZephyrShield (ENT-020) Perimeter Audit' },
  { key: 'omniFlowAligned', label: 'OmniFlow AI Engine (ENT-013) Alignment' },
  { key: 'releaseBuildVerified', label: 'Web / Mobile / Cloud Build Pipeline Verified' },
  { key: 'partnerSignOff', label: 'Managing Partner Gate Sign-Off' },
];

export function EntityInspectorDrawer({
  entity,
  daviModules,
  onClose,
  onSaveEntity,
}: EntityInspectorDrawerProps) {
  const [stage, setStage] = useState<LifecycleStage>('Alpha / Build');
  const [standing, setStanding] = useState<GovernanceStanding>('Nominal');
  const [platform, setPlatform] = useState<PlatformTarget>('Web');
  const [stagingEnvironment, setStagingEnvironment] =
    useState<StagingEnvironment>('Preview / Staging');
  const [externalPlatforms, setExternalPlatforms] = useState<string[]>([]);
  const [leadPartner, setLeadPartner] = useState<PartnerName>('Pedro Guerrero-Davidson');
  const [budget, setBudget] = useState<string>('0');
  const [milestone, setMilestone] = useState<string>('');
  const [blocker, setBlocker] = useState<string>('');
  const [gateCriteria, setGateCriteria] = useState<PortfolioEntity['gateCriteria']>({
    ipAssignmentSigned: false,
    zephyrSecurityAudit: false,
    omniFlowAligned: false,
    releaseBuildVerified: false,
    partnerSignOff: false,
  });
  const [saving, setSaving] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (entity) {
      setStage(entity.stage);
      setStanding(entity.standing);
      setPlatform(entity.platform);
      setStagingEnvironment(entity.stagingEnvironment);
      setExternalPlatforms(entity.externalPlatforms);
      setLeadPartner(entity.leadPartner);
      setBudget(String(entity.monthlyBudgetUsd));
      setMilestone(entity.targetMilestone);
      setBlocker(entity.blockerSummary ?? '');
      setGateCriteria(entity.gateCriteria);
      setConfirmCancel(false);
      setCancelReason('');
    }
  }, [entity]);

  if (!entity) return null;

  const cancelledProject = isProjectCancelled(entity);
  const passedCount = Object.values(gateCriteria).filter(Boolean).length;

  function toggleExternalPlatform(name: string) {
    setExternalPlatforms((prev) => {
      if (prev.includes(name)) {
        return prev.filter((item) => item !== name);
      }
      if (prev.length >= 10) return prev;
      return [...prev, name];
    });
  }

  async function handleSave() {
    if (!entity) return;
    setSaving(true);
    try {
      const parsedBudget = Number(budget);
      await onSaveEntity(
        entity.id,
        {
          platform,
          stagingEnvironment,
          externalPlatforms,
          stage,
          standing,
          leadPartner,
          monthlyBudgetUsd: Number.isFinite(parsedBudget) ? parsedBudget : entity.monthlyBudgetUsd,
          targetMilestone: milestone,
          blockerSummary: blocker.trim() ? blocker.trim() : null,
          gateCriteria,
          ipAssigned: gateCriteria.ipAssignmentSigned,
        },
        'Entity Governance Updated',
        `Updated ${entity.name} (${entity.id}): ${stage} · ${platform} · ${stagingEnvironment}.`
      );
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmCancelProject() {
    if (!entity) return;
    setSaving(true);
    try {
      const patch = buildCancelProjectPatch(entity, cancelReason);
      await onSaveEntity(
        entity.id,
        patch,
        'Project Cancelled',
        `Cancelled and archived ${entity.name} (${entity.id}).${
          cancelReason.trim() ? ` Reason: ${cancelReason.trim()}` : ''
        }`
      );
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleRestoreProject() {
    if (!entity) return;
    setSaving(true);
    try {
      const patch = buildRestoreProjectPatch('Seed / Charter');
      await onSaveEntity(
        entity.id,
        patch,
        'Project Restored',
        `Restored ${entity.name} (${entity.id}) from Cancelled / Archived to Seed / Charter.`
      );
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entity-drawer-title"
    >
      <div className="w-full max-w-2xl bg-white h-full border-l border-slate-200 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-700">{entity.id}</span>
              <span aria-hidden="true">·</span>
              <span>{entity.platform}</span>
              <span aria-hidden="true">·</span>
              <StageLabel stage={entity.stage} />
            </div>
            <h2
              id="entity-drawer-title"
              className="font-display text-lg font-semibold text-slate-900 mt-1 truncate"
            >
              {entity.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
            aria-label="Close entity inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <div className="text-xs font-medium text-slate-500">Mandate & Product Scope</div>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              {entity.productDescription}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>OmniFlow Role: {entity.omniFlowRole}</span>
              <span aria-hidden="true">·</span>
              <span>
                Dependencies:{' '}
                <span className="font-mono text-slate-700">
                  {entity.sharedDependencies.join(', ') || 'None'}
                </span>
              </span>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="entity-stage-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Development Lifecycle Stage
              </label>
              <select
                id="entity-stage-select"
                value={stage}
                onChange={(e) => setStage(e.target.value as LifecycleStage)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              >
                {LIFECYCLE_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="entity-standing-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Governance Standing
              </label>
              <select
                id="entity-standing-select"
                value={standing}
                onChange={(e) => setStanding(e.target.value as GovernanceStanding)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              >
                <option value="Nominal">Nominal</option>
                <option value="Review Due">Review Due</option>
                <option value="Gate Blocked">Gate Blocked</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="entity-platform-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Target Delivery Platform
              </label>
              <select
                id="entity-platform-select"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as PlatformTarget)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              >
                {TARGET_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="entity-env-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Active Staging / Release Environment
              </label>
              <select
                id="entity-env-select"
                value={stagingEnvironment}
                onChange={(e) => setStagingEnvironment(e.target.value as StagingEnvironment)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              >
                {STAGING_ENVIRONMENTS.map((env) => (
                  <option key={env} value={env}>
                    {env}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="entity-partner-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lead Managing Partner
              </label>
              <select
                id="entity-partner-select"
                value={leadPartner}
                onChange={(e) => setLeadPartner(e.target.value as PartnerName)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              >
                <option value="Pedro Guerrero-Davidson">Pedro Guerrero-Davidson</option>
                <option value="Belinda Nanez">Belinda Nanez</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="entity-budget-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Monthly Capital Allocation (USD)
              </label>
              <input
                id="entity-budget-input"
                type="number"
                min={0}
                max={10000000}
                step={100}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus:outline-blue-700"
              />
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-900">
                External Engineering, Cloud & Pre-Release Platforms
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {externalPlatforms.length}/10 active
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Select external hosting, CI/CD, and beta distribution platforms used while this
              software is in development.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EXTERNAL_PLATFORM_OPTIONS.map((opt) => {
                const active = externalPlatforms.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleExternalPlatform(opt)}
                    className={`px-3 py-2 text-xs text-left rounded-md border flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-slate-900 border-slate-900 text-white font-medium'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-5 border-t border-slate-200">
            <div>
              <label
                htmlFor="entity-milestone-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Current Target Milestone
              </label>
              <input
                id="entity-milestone-input"
                type="text"
                maxLength={240}
                value={milestone}
                onChange={(e) => setMilestone(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus-visible:outline-blue-700"
              />
            </div>

            <div>
              <label
                htmlFor="entity-blocker-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Active Blocker / Remediation Note (optional)
              </label>
              <textarea
                id="entity-blocker-input"
                rows={2}
                maxLength={320}
                value={blocker}
                onChange={(e) => setBlocker(e.target.value)}
                placeholder="Leave empty if entity is nominal."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-2 focus-visible:outline-blue-700"
              />
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">
                Stage-Gate Readiness Checklist
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {passedCount}/5 verified
              </span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
              {GATE_LABELS.map((item) => {
                const checked = gateCriteria[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setGateCriteria((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-xs text-slate-700">{item.label}</span>
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                        checked
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {entity.id === 'ENT-001' && (
            <div className="pt-5 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-900 mb-2">
                Section 1.5 — The Davi Ecosystem (6 Core Modules)
              </div>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                {daviModules.map((mod) => (
                  <div key={mod.id} className="p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900">{mod.name}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{mod.scope}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StageLabel stage={mod.stage} />
                      <StandingIndicator standing={mod.standing} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {cancelledProject && (
            <div className="p-4 bg-red-50/60 border border-red-200 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-red-800">Project Cancelled / Archived</div>
                <p className="text-xs text-red-700 mt-0.5">
                  This product is archived with a $0 monthly budget cap and excluded from active
                  alerts.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleRestoreProject}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore Project</span>
              </button>
            </div>
          )}

          {!cancelledProject && (
            <div className="pt-5 border-t border-slate-200">
              {confirmCancel ? (
                <div className="p-4 bg-red-50/60 border border-red-200 rounded-md space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-red-800">
                      Cancel &amp; Archive {entity.name}?
                    </div>
                    <p className="text-xs text-red-700 mt-0.5">
                      Moves this product to Cancelled / Archived, sets its monthly budget to $0,
                      and clears active governance alerts. You can restore it anytime.
                    </p>
                  </div>
                  <div>
                    <label
                      htmlFor="cancel-project-reason"
                      className="block text-xs font-medium text-red-800 mb-1"
                    >
                      Cancellation Reason (optional)
                    </label>
                    <input
                      id="cancel-project-reason"
                      type="text"
                      maxLength={240}
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Deprioritized, merged into another suite, or on hold..."
                      className="w-full px-3 py-1.5 text-xs bg-white border border-red-200 rounded-md text-slate-900"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setConfirmCancel(false)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                    >
                      Keep Active
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleConfirmCancelProject}
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 rounded-md"
                    >
                      {saving ? 'Cancelling...' : 'Confirm Cancel Project'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-700">Project Cancellation</div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Archive a halted project while keeping its financial and audit history.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-md whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Cancel Project</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Last reviewed <span className="font-mono">{entity.lastReviewed}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md"
            >
              {saving ? 'Saving...' : 'Save Governance Record'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
