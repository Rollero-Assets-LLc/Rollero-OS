import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  ExternalLink,
  Radio,
  Scale,
  ShieldAlert,
  Sliders,
  Zap,
} from 'lucide-react';
import { OMNIFLOW_APP_URL, OMNIFLOW_REPO_URL } from '../../data/rolleroPortfolio';
import {
  DispatchEscalationRecord,
  DispatchTraceEvent,
  DispatchVehicleRecord,
  evaluateDeterministicGuardrails,
  INITIAL_OMNIFLOW_ESCALATIONS,
  INITIAL_OMNIFLOW_FLEET,
  INITIAL_OMNIFLOW_TRACE,
  OMNIFLOW_REMEDIATIONS,
  OMNIFLOW_SCENARIO_PRESETS,
  ResolutionActionType,
  SimulationScenario,
} from '../../utils/omniFlowGuardrails';

interface OmniFlowDispatchWorkspaceProps {
  accessLevel: 'level-1-staff' | 'level-2-client';
  userEmail: string;
  roleLabel: string;
  organizationName?: string;
  connectionStatus?: string;
  canResolveEscalations?: boolean;
  onOpenOnboarding?: () => void;
}

const GUARDRAIL_SPEC_LIST = [
  {
    barrier: 'Safety Barrier',
    rule: 'CRITICAL_SOS',
    invariant: 'Driver SOS beacon immediately sets state to FROZEN_ESCALATED',
  },
  {
    barrier: 'DOT Barrier',
    rule: 'HOS_BREACH_IMMINENT',
    invariant: 'Hours of Service < 45m halts autonomous route extension',
  },
  {
    barrier: 'Gross Weight Gate',
    rule: 'AXLE_OVERWEIGHT',
    invariant: 'Vehicle gross weight > 80,000 lbs blocks dispatch until remediated',
  },
  {
    barrier: 'Confidence Threshold',
    rule: 'LOW_CONFIDENCE_GATE',
    invariant: 'Model confidence < 85% freezes mutations for Supervisor sign-off',
  },
  {
    barrier: 'VIP Account SLA',
    rule: 'VIP_SLA_BREACH',
    invariant: 'VIP transit delay > 30m (15m standard) triggers escalation lock',
  },
];

export function OmniFlowDispatchWorkspace({
  accessLevel,
  userEmail,
  roleLabel,
  organizationName,
  connectionStatus = 'Connected',
  canResolveEscalations = true,
  onOpenOnboarding,
}: OmniFlowDispatchWorkspaceProps) {
  const [fleet, setFleet] = useState<DispatchVehicleRecord[]>(INITIAL_OMNIFLOW_FLEET);
  const [escalations, setEscalations] = useState<DispatchEscalationRecord[]>(
    INITIAL_OMNIFLOW_ESCALATIONS
  );
  const [traceLog, setTraceLog] = useState<DispatchTraceEvent[]>(INITIAL_OMNIFLOW_TRACE);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    INITIAL_OMNIFLOW_FLEET[0].vehicleId
  );
  const [scenario, setScenario] = useState<SimulationScenario>('LOW_CONFIDENCE');
  const [selectedEscalationId, setSelectedEscalationId] = useState<string | null>(
    INITIAL_OMNIFLOW_ESCALATIONS[0].id
  );
  const [resolutionAction, setResolutionAction] =
    useState<ResolutionActionType>('DYNAMIC_WEATHER_BYPASS');
  const [resolutionNotes, setResolutionNotes] = useState(
    'Verified dispatch corridor safety and cleared supervised route execution.'
  );

  const openEscalations = escalations.filter((e) => e.status === 'OPEN');
  const frozenCount = fleet.filter((v) => v.dispatchStatus === 'FROZEN_ESCALATED').length;
  const autonomousCount = fleet.length - frozenCount;
  const activeEscalation =
    escalations.find((e) => e.id === selectedEscalationId) ?? openEscalations[0] ?? null;

  function runScenarioPipeline(nextScenario: SimulationScenario) {
    setScenario(nextScenario);
    const preset = OMNIFLOW_SCENARIO_PRESETS[nextScenario];
    const target = fleet.find((v) => v.vehicleId === selectedVehicleId) ?? fleet[0];
    const nextTelemetry = { ...target.lastTelemetry, ...preset.patch };
    const result = evaluateDeterministicGuardrails(nextTelemetry);

    const nowTime = new Date().toISOString().slice(11, 16) + ' UTC';
    let createdEscId: string | null = null;

    if (result.hasViolations) {
      createdEscId = `ESC-${Math.floor(100 + Math.random() * 899)}`;
      const newEsc: DispatchEscalationRecord = {
        id: createdEscId,
        vehicleId: target.vehicleId,
        driverName: target.driverName,
        status: 'OPEN',
        priority: nextTelemetry.sosTriggered ? 'CRITICAL' : 'HIGH',
        rootCauses: result.violations,
        createdAt: `2026-12-18 ${nowTime}`,
      };
      setEscalations((prev) => [newEsc, ...prev]);
      setSelectedEscalationId(createdEscId);
    }

    setFleet((prev) =>
      prev.map((unit) =>
        unit.vehicleId === target.vehicleId
          ? {
              ...unit,
              dispatchStatus: result.hasViolations ? 'FROZEN_ESCALATED' : 'AUTONOMOUS_OPTIMIZED',
              activeEscalationId: createdEscId ?? unit.activeEscalationId,
              lastAction: result.autonomousAction,
              lastTelemetry: nextTelemetry,
            }
          : unit
      )
    );

    setTraceLog((prev) => [
      {
        id: `TRC-${Date.now().toString(36).toUpperCase()}`,
        timestamp: nowTime,
        vehicleId: target.vehicleId,
        type: result.hasViolations ? 'AUTONOMOUS_FREEZE' : 'AUTONOMOUS_OPTIMIZATION',
        action: result.autonomousAction,
        detail: result.hasViolations
          ? `${preset.summary} Escalation ${createdEscId} opened.`
          : preset.summary,
      },
      ...prev,
    ]);
  }

  function handleResolveEscalation(esc: DispatchEscalationRecord) {
    if (!canResolveEscalations) return;
    const nowTime = new Date().toISOString().slice(11, 16) + ' UTC';
    setEscalations((prev) =>
      prev.map((item) =>
        item.id === esc.id
          ? {
              ...item,
              status: 'RESOLVED',
              resolvedBy: userEmail,
              resolutionAction,
              resolutionNotes,
            }
          : item
      )
    );
    setFleet((prev) =>
      prev.map((unit) =>
        unit.vehicleId === esc.vehicleId
          ? {
              ...unit,
              dispatchStatus: 'AUTONOMOUS_OPTIMIZED',
              activeEscalationId: null,
              lastAction: resolutionAction,
              lastTelemetry: {
                ...unit.lastTelemetry,
                sosTriggered: false,
                routeConfidence: 0.94,
                hosRemainingMinutes: Math.max(unit.lastTelemetry.hosRemainingMinutes, 180),
                axleWeightLbs: Math.min(unit.lastTelemetry.axleWeightLbs, 76000),
                predictedDelayMinutes: 6,
              },
            }
          : unit
      )
    );
    setTraceLog((prev) => [
      {
        id: `TRC-${Date.now().toString(36).toUpperCase()}`,
        timestamp: nowTime,
        vehicleId: esc.vehicleId,
        type: 'SUPERVISOR_RESOLUTION',
        action: resolutionAction,
        detail: `Resolved ${esc.id} by ${userEmail}: ${resolutionNotes}`,
      },
      ...prev,
    ]);
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-700">
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ENT-004 · OmniFlow Dispatch Control</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-600">{roleLabel}</span>
            {organizationName && (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-slate-600">{organizationName}</span>
              </>
            )}
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900 mt-1">
            Multi-Agent Telemetry Pipeline &amp; Deterministic Safety Barriers
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Governed under Rollero OS · Asset Status:{' '}
            <span className="font-mono font-semibold text-slate-800">{connectionStatus}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {accessLevel === 'level-1-staff' && onOpenOnboarding && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
            >
              Manage OmniFlow Clients
            </button>
          )}
          <a
            href={OMNIFLOW_APP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap"
          >
            <span>Open Dedicated Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Autonomous Optimized</div>
          <div className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-1">
            {autonomousCount}/{fleet.length}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">Corridors passing all 5 guardrails</div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Frozen / Escalated Units</div>
          <div className="font-mono text-2xl font-semibold text-amber-700 tabular-nums mt-1">
            {frozenCount}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">
            {openEscalations.length} awaiting supervisor sign-off
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Active Guardrail Gates</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
            {GUARDRAIL_SPEC_LIST.length}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">SOS, DOT HOS, Axle, Confidence, VIP SLA</div>
        </div>
      </section>

      {/* Telemetry Simulator & Active Fleet Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Simulator Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Agent Pipeline Telemetry Test</span>
              </div>
              <h3 className="font-display text-sm font-semibold text-slate-900 mt-0.5">
                Run Deterministic Barrier Scenario
              </h3>
            </div>
          </div>

          <div>
            <label
              htmlFor="omniflow-unit-select"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Target Fleet Unit
            </label>
            <select
              id="omniflow-unit-select"
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
            >
              {fleet.map((unit) => (
                <option key={unit.vehicleId} value={unit.vehicleId}>
                  {unit.vehicleId} · {unit.driverName} ({unit.origin} → {unit.destination})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(OMNIFLOW_SCENARIO_PRESETS) as SimulationScenario[]).map((key) => {
              const preset = OMNIFLOW_SCENARIO_PRESETS[key];
              const isSelected = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => runScenarioPipeline(key)}
                  className={`px-3 py-2 text-left text-xs rounded-md border transition-colors ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold">{preset.label}</div>
                </button>
              );
            })}
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-900">Active Scenario: </span>
            {OMNIFLOW_SCENARIO_PRESETS[scenario].summary}
          </div>
        </div>

        {/* Live Fleet Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Active Dispatch Corridors &amp; Guardrail Status
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time dispatch posture evaluated on every telemetry update
              </p>
            </div>
            <Activity className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-4 whitespace-nowrap">Unit</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Corridor</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Confidence / HOS</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Dispatch State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {fleet.map((unit) => {
                  const isFrozen = unit.dispatchStatus === 'FROZEN_ESCALATED';
                  return (
                    <tr key={unit.vehicleId} className="hover:bg-slate-50">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-semibold text-slate-900">
                          {unit.vehicleId}
                        </div>
                        <div className="text-[11px] text-slate-500">{unit.driverName}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        <div>
                          {unit.origin} → {unit.destination}
                        </div>
                        <div className="text-[11px] text-slate-500">{unit.lastTelemetry.city}</div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {(unit.lastTelemetry.routeConfidence * 100).toFixed(0)}% ·{' '}
                        {unit.lastTelemetry.hosRemainingMinutes}m HOS
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium ${
                            isFrozen
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {isFrozen ? (
                            <AlertOctagon className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{unit.dispatchStatus}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Supervisor Escalation Resolution + Guardrail Reference */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <div className="text-xs font-medium text-amber-700 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Human-in-the-Loop Escalation Queue</span>
              </div>
              <h3 className="font-display text-sm font-semibold text-slate-900 mt-0.5">
                {activeEscalation && activeEscalation.status === 'OPEN'
                  ? `Active Escalation · ${activeEscalation.id} (${activeEscalation.vehicleId})`
                  : 'All Escalations Cleared'}
              </h3>
            </div>
            <Scale className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>

          {activeEscalation && activeEscalation.status === 'OPEN' ? (
            <div className="space-y-3">
              <div className="space-y-2">
                {activeEscalation.rootCauses.map((v) => (
                  <div
                    key={v.code}
                    className="p-3 bg-amber-50 border border-amber-200 rounded text-xs"
                  >
                    <div className="font-mono font-semibold text-amber-900">
                      {v.code} · {v.barrier}
                    </div>
                    <div className="text-amber-800 mt-0.5">{v.description}</div>
                  </div>
                ))}
              </div>

              {canResolveEscalations ? (
                <div className="space-y-3 pt-2">
                  <div>
                    <label
                      htmlFor="omniflow-remediation-select"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Remediation Protocol
                    </label>
                    <select
                      id="omniflow-remediation-select"
                      value={resolutionAction}
                      onChange={(e) =>
                        setResolutionAction(e.target.value as ResolutionActionType)
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      {OMNIFLOW_REMEDIATIONS.map((rem) => (
                        <option key={rem.id} value={rem.actionCode}>
                          {rem.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="omniflow-resolution-notes"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Supervisor Audit Note
                    </label>
                    <input
                      id="omniflow-resolution-notes"
                      type="text"
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleResolveEscalation(activeEscalation)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Authorize Remediation &amp; Resume Dispatch</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Read-only operator access: Dispatch Supervisor seat required to clear freezes.
                </p>
              )}
            </div>
          ) : (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800">
              Zero open guardrail escalations. Trigger a barrier scenario in the simulator above to
              test freeze-and-resolve governance.
            </div>
          )}
        </div>

        {/* Trace & Source Info */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Dispatch Execution Trace
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Repository: <span className="font-mono">{OMNIFLOW_REPO_URL}</span>
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 max-h-72 overflow-y-auto">
            {traceLog.map((ev) => (
              <div key={ev.id} className="py-2.5 text-xs space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-slate-900">
                    {ev.vehicleId} · {ev.action}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{ev.timestamp}</span>
                </div>
                <p className="text-slate-600">{ev.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
