import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Plus, RotateCcw, Trash2, XCircle } from 'lucide-react';
import { ACTIVE_LIFECYCLE_STAGES } from '../data/rolleroPortfolio';
import { LifecycleStage, PortfolioEntity, StageGateRequest } from '../types/governance';
import {
  canCancelStageGateRequest,
  canDeleteStageGateRequest,
  filterActiveProjects,
  isProjectCancelled,
} from '../utils/projectLifecycle';
import { StandingIndicator } from './StatusText';

interface StageGateModuleProps {
  entities: PortfolioEntity[];
  requests: StageGateRequest[];
  onInspectEntity: (entityId: string) => void;
  onDecideRequest: (
    request: StageGateRequest,
    entity: PortfolioEntity,
    decision: 'Approved' | 'Remediation Required'
  ) => Promise<void>;
  onSubmitRequest: (params: {
    entityId: string;
    fromStage: LifecycleStage;
    toStage: LifecycleStage;
    rationale: string;
  }) => Promise<void>;
  onCancelRequest: (request: StageGateRequest) => Promise<void>;
  onDeleteRequest: (request: StageGateRequest) => Promise<void>;
}

export function StageGateModule({
  entities,
  requests,
  onInspectEntity,
  onDecideRequest,
  onSubmitRequest,
  onCancelRequest,
  onDeleteRequest,
}: StageGateModuleProps) {
  const activeEntities = filterActiveProjects(entities);
  const cancelledEntities = entities.filter((e) => isProjectCancelled(e));

  const [showNewForm, setShowNewForm] = useState(false);
  const [selectedEntityId, setSelectedEntityId] = useState(
    activeEntities[0]?.id ?? entities[0]?.id ?? 'ENT-001'
  );
  const [targetStage, setTargetStage] = useState<LifecycleStage>('Production');
  const [rationale, setRationale] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const selectedEntity = entities.find((e) => e.id === selectedEntityId) ?? entities[0];

  async function handleSubmitNew(e: FormEvent) {
    e.preventDefault();
    if (!selectedEntity || !rationale.trim()) return;
    setBusyId('new');
    try {
      await onSubmitRequest({
        entityId: selectedEntity.id,
        fromStage: selectedEntity.stage,
        toStage: targetStage,
        rationale: rationale.trim(),
      });
      setRationale('');
      setShowNewForm(false);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* 5-Stage Lifecycle Pipeline */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Development Stage Pipeline
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Live placement of active software products ({activeEntities.length}) across ROLLERO
              lifecycle gates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Submit Stage-Gate Review</span>
          </button>
        </div>

        {showNewForm && selectedEntity && (
          <form
            onSubmit={handleSubmitNew}
            className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-md space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="sgr-entity"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Operating Entity
                </label>
                <select
                  id="sgr-entity"
                  value={selectedEntityId}
                  onChange={(e) => setSelectedEntityId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  {activeEntities.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.id} — {ent.name} ({ent.stage})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sgr-target"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Target Lifecycle Stage
                </label>
                <select
                  id="sgr-target"
                  value={targetStage}
                  onChange={(e) => setTargetStage(e.target.value as LifecycleStage)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                >
                  {ACTIVE_LIFECYCLE_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sgr-rationale"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Gate Evidence & Rationale
                </label>
                <input
                  id="sgr-rationale"
                  type="text"
                  required
                  maxLength={500}
                  value={rationale}
                  onChange={(e) => setRationale(e.target.value)}
                  placeholder="Pilot metrics verified, security checks complete..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'new'}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-md"
              >
                {busyId === 'new' ? 'Submitting...' : 'Create Gate Request'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 grid grid-cols-1 md:grid-cols-5 gap-4">
          {ACTIVE_LIFECYCLE_STAGES.map((stage) => {
            const stageEntities = entities.filter((e) => e.stage === stage);
            return (
              <div key={stage} className="border border-slate-200 rounded-md bg-slate-50/50 p-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-xs font-semibold text-slate-900">{stage}</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {stageEntities.length}
                  </span>
                </div>
                <div className="mt-2.5 space-y-2">
                  {stageEntities.length === 0 ? (
                    <div className="text-xs text-slate-400 py-2">No active entities</div>
                  ) : (
                    stageEntities.map((ent) => (
                      <button
                        key={ent.id}
                        type="button"
                        onClick={() => onInspectEntity(ent.id)}
                        className="w-full text-left p-2.5 bg-white border border-slate-200 hover:border-slate-400 rounded transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-slate-500">
                            {ent.id}
                          </span>
                          <span className="text-[11px] text-slate-500">{ent.platform}</span>
                        </div>
                        <div className="text-xs font-medium text-slate-900 mt-1 truncate">
                          {ent.name}
                        </div>
                        <div className="mt-1.5">
                          <StandingIndicator standing={ent.standing} />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {cancelledEntities.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold text-red-700">
                Cancelled / Archived Projects ({cancelledEntities.length})
              </span>
              <span className="text-[11px] text-slate-500">
                Click any archived project to view details or restore it
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {cancelledEntities.map((ent) => (
                <button
                  key={ent.id}
                  type="button"
                  onClick={() => onInspectEntity(ent.id)}
                  className="text-left p-2.5 bg-slate-50 border border-slate-200 hover:border-slate-400 rounded transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {ent.id}
                    </span>
                    <span className="text-[11px] text-red-700 font-medium">Cancelled</span>
                  </div>
                  <div className="text-xs font-medium text-slate-700 mt-0.5 truncate">
                    {ent.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Stage-Gate Approval Queue */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Stage-Gate Promotion Queue
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Approving a request automatically promotes the subsidiary in Firestore and logs a signed
          audit event.
        </p>

        <div className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
          {requests.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No stage-gate requests logged yet.
            </div>
          ) : (
            requests.map((req) => {
              const entity = entities.find((e) => e.id === req.entityId);
              const passedChecks = entity
                ? Object.values(entity.gateCriteria).filter(Boolean).length
                : 0;

              return (
                <div
                  key={req.id}
                  className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-700">{req.id}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-semibold text-slate-900">
                        {entity ? `${entity.name} (${entity.id})` : req.entityId}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                        <span>{req.fromStage}</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        <span>{req.toStage}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-1.5">{req.rationale}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span>Requested by {req.requestedBy}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{req.requestedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">Gate Checks: {passedChecks}/5</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-medium ${
                          req.status === 'Approved'
                            ? 'text-emerald-700'
                            : req.status === 'Remediation Required'
                              ? 'text-amber-700'
                              : req.status === 'Cancelled'
                                ? 'text-red-700'
                                : 'text-slate-900'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {entity && canCancelStageGateRequest(req) && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={async () => {
                            setBusyId(req.id);
                            try {
                              await onDecideRequest(req, entity, 'Remediation Required');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Request Remediation</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={async () => {
                            setBusyId(req.id);
                            try {
                              await onCancelRequest(req);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-60 whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cancel Request</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={async () => {
                            setBusyId(req.id);
                            try {
                              await onDecideRequest(req, entity, 'Approved');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Approve &amp; Promote</span>
                        </button>
                      </>
                    )}

                    {canDeleteStageGateRequest(req) && (
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={async () => {
                          setBusyId(req.id);
                          try {
                            await onDeleteRequest(req);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        aria-label={`Remove request ${req.id}`}
                        title="Delete request"
                        className="p-1.5 text-slate-400 hover:text-red-700 rounded disabled:opacity-60"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
