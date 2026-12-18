export type DispatchStatus = 'AUTONOMOUS_OPTIMIZED' | 'FROZEN_ESCALATED';
export type EscalationStatus = 'OPEN' | 'RESOLVED';
export type EscalationPriority = 'HIGH' | 'CRITICAL';
export type ResolutionActionType =
  | 'DYNAMIC_WEATHER_BYPASS'
  | 'AUTHORIZE_3PL_SWAP'
  | 'EMERGENCY_DISPATCH';

export type SimulationScenario =
  | 'NORMAL_REROUTE'
  | 'LOW_CONFIDENCE'
  | 'VIP_DELAY'
  | 'SOS'
  | 'HOS_BREACH'
  | 'AXLE_OVERWEIGHT';

export interface TelemetryPayload {
  speed: number;
  hosRemainingMinutes: number;
  axleWeightLbs: number;
  hazmat: boolean;
  routeConfidence: number;
  predictedDelayMinutes: number;
  sosTriggered: boolean;
  vipAccount: boolean;
  city: string;
}

export interface GuardrailViolation {
  code:
    | 'CRITICAL_SOS'
    | 'HOS_BREACH_IMMINENT'
    | 'AXLE_OVERWEIGHT'
    | 'LOW_CONFIDENCE_GATE'
    | 'VIP_SLA_BREACH'
    | 'UNABSORBABLE_DELAY';
  description: string;
  barrier: string;
}

export interface DispatchVehicleRecord {
  vehicleId: string;
  driverName: string;
  origin: string;
  destination: string;
  dispatchStatus: DispatchStatus;
  activeEscalationId: string | null;
  lastTelemetry: TelemetryPayload;
  lastAction: string;
}

export interface DispatchEscalationRecord {
  id: string;
  vehicleId: string;
  driverName: string;
  status: EscalationStatus;
  priority: EscalationPriority;
  rootCauses: GuardrailViolation[];
  createdAt: string;
  resolvedBy?: string;
  resolutionAction?: ResolutionActionType;
  resolutionNotes?: string;
}

export interface DispatchTraceEvent {
  id: string;
  timestamp: string;
  vehicleId: string;
  type: 'AUTONOMOUS_OPTIMIZATION' | 'AUTONOMOUS_FREEZE' | 'SUPERVISOR_RESOLUTION';
  action: string;
  detail: string;
}

export const OMNIFLOW_REMEDIATIONS: {
  id: string;
  actionCode: ResolutionActionType;
  title: string;
}[] = [
  {
    id: 'REM-01',
    actionCode: 'DYNAMIC_WEATHER_BYPASS',
    title: 'Apply Dynamic Weather Bypass (+18mi)',
  },
  {
    id: 'REM-02',
    actionCode: 'AUTHORIZE_3PL_SWAP',
    title: 'Delegate Consignment to Regional 3PL Broker',
  },
  {
    id: 'REM-03',
    actionCode: 'EMERGENCY_DISPATCH',
    title: 'Initiate Emergency Rest & Fleet Support',
  },
];

export const OMNIFLOW_SCENARIO_PRESETS: Record<
  SimulationScenario,
  { label: string; summary: string; patch: Partial<TelemetryPayload> }
> = {
  NORMAL_REROUTE: {
    label: 'Normal Reroute',
    summary: 'Minor 9m delay with high route confidence (94%) — resolved autonomously.',
    patch: {
      speed: 62,
      hosRemainingMinutes: 340,
      axleWeightLbs: 34500,
      routeConfidence: 0.94,
      predictedDelayMinutes: 9,
      sosTriggered: false,
      vipAccount: false,
    },
  },
  LOW_CONFIDENCE: {
    label: 'Low Confidence (<85%)',
    summary: 'Model confidence drops to 74% — frozen for human supervisor review.',
    patch: {
      speed: 55,
      hosRemainingMinutes: 260,
      axleWeightLbs: 36000,
      routeConfidence: 0.74,
      predictedDelayMinutes: 12,
      sosTriggered: false,
      vipAccount: false,
    },
  },
  VIP_DELAY: {
    label: 'VIP SLA Breach',
    summary: 'Priority account predicted +36m late — exceeds 30m VIP ceiling.',
    patch: {
      speed: 48,
      hosRemainingMinutes: 210,
      axleWeightLbs: 41000,
      routeConfidence: 0.91,
      predictedDelayMinutes: 36,
      sosTriggered: false,
      vipAccount: true,
    },
  },
  SOS: {
    label: 'Critical SOS Beacon',
    summary: 'Driver in-cab emergency beacon active — immediate freeze lock.',
    patch: {
      speed: 0,
      hosRemainingMinutes: 180,
      axleWeightLbs: 38000,
      routeConfidence: 0.92,
      predictedDelayMinutes: 20,
      sosTriggered: true,
      vipAccount: false,
    },
  },
  HOS_BREACH: {
    label: 'DOT HOS Breach (<45m)',
    summary: 'Hours of Service down to 28m — DOT barrier blocks route extension.',
    patch: {
      speed: 58,
      hosRemainingMinutes: 28,
      axleWeightLbs: 35000,
      routeConfidence: 0.96,
      predictedDelayMinutes: 8,
      sosTriggered: false,
      vipAccount: false,
    },
  },
  AXLE_OVERWEIGHT: {
    label: 'Axle Overweight (>80k)',
    summary: 'Gross vehicle weight 84,200 lbs — halted at weigh compliance gate.',
    patch: {
      speed: 54,
      hosRemainingMinutes: 310,
      axleWeightLbs: 84200,
      routeConfidence: 0.95,
      predictedDelayMinutes: 5,
      sosTriggered: false,
      vipAccount: false,
    },
  },
};

export function evaluateDeterministicGuardrails(telemetry: TelemetryPayload): {
  violations: GuardrailViolation[];
  hasViolations: boolean;
  autonomousAction: string;
} {
  const {
    hosRemainingMinutes = 600,
    axleWeightLbs = 34000,
    routeConfidence = 0.95,
    predictedDelayMinutes = 0,
    sosTriggered = false,
    vipAccount = false,
  } = telemetry;

  const violations: GuardrailViolation[] = [];

  if (sosTriggered) {
    violations.push({
      code: 'CRITICAL_SOS',
      barrier: 'Safety Barrier',
      description: 'Driver activated in-cab emergency beacon.',
    });
  }

  if (hosRemainingMinutes < 45) {
    violations.push({
      code: 'HOS_BREACH_IMMINENT',
      barrier: 'DOT Barrier',
      description: `HOS remaining is ${hosRemainingMinutes}m (Threshold: <45m).`,
    });
  }

  if (axleWeightLbs > 80000) {
    violations.push({
      code: 'AXLE_OVERWEIGHT',
      barrier: 'Gross Weight Gate',
      description: `Vehicle gross weight is ${axleWeightLbs.toLocaleString()} lbs (Max legal: 80,000 lbs).`,
    });
  }

  if (routeConfidence < 0.85) {
    violations.push({
      code: 'LOW_CONFIDENCE_GATE',
      barrier: 'Confidence Threshold',
      description: `Optimization model confidence fell to ${(routeConfidence * 100).toFixed(1)}% (Threshold: 85%).`,
    });
  }

  if (vipAccount && predictedDelayMinutes > 30) {
    violations.push({
      code: 'VIP_SLA_BREACH',
      barrier: 'VIP Account SLA',
      description: `VIP account transit delay exceeded critical SLA tolerance (+${predictedDelayMinutes}m).`,
    });
  } else if (!vipAccount && predictedDelayMinutes >= 15) {
    violations.push({
      code: 'UNABSORBABLE_DELAY',
      barrier: 'Standard SLA Margin',
      description: `Calculated delay (+${predictedDelayMinutes}m) exceeds autonomous margin (15m).`,
    });
  }

  let autonomousAction = 'CORRIDOR_MAINTAINED';
  if (violations.length === 0 && predictedDelayMinutes > 5 && predictedDelayMinutes < 15) {
    autonomousAction = 'AUTONOMOUS_CORRIDOR_RESEQUENCED';
  } else if (violations.length > 0) {
    autonomousAction = 'FROZEN_AWAITING_SUPERVISOR';
  }

  return {
    violations,
    hasViolations: violations.length > 0,
    autonomousAction,
  };
}

export const INITIAL_OMNIFLOW_FLEET: DispatchVehicleRecord[] = [
  {
    vehicleId: 'UNIT-401',
    driverName: 'Marcus Vance',
    origin: 'Denver, CO',
    destination: 'Salt Lake City, UT',
    dispatchStatus: 'AUTONOMOUS_OPTIMIZED',
    activeEscalationId: null,
    lastAction: 'AUTONOMOUS_CORRIDOR_RESEQUENCED',
    lastTelemetry: {
      speed: 62,
      hosRemainingMinutes: 380,
      axleWeightLbs: 34000,
      hazmat: false,
      routeConfidence: 0.94,
      predictedDelayMinutes: 7,
      sosTriggered: false,
      vipAccount: false,
      city: 'Cheyenne, WY',
    },
  },
  {
    vehicleId: 'UNIT-408',
    driverName: 'Elena Rostova',
    origin: 'Denver, CO',
    destination: 'Albuquerque, NM',
    dispatchStatus: 'FROZEN_ESCALATED',
    activeEscalationId: 'ESC-901',
    lastAction: 'FROZEN_AWAITING_SUPERVISOR',
    lastTelemetry: {
      speed: 54,
      hosRemainingMinutes: 215,
      axleWeightLbs: 39200,
      hazmat: false,
      routeConfidence: 0.76,
      predictedDelayMinutes: 19,
      sosTriggered: false,
      vipAccount: false,
      city: 'Trinidad, CO',
    },
  },
  {
    vehicleId: 'UNIT-415',
    driverName: 'Devon Brooks',
    origin: 'Phoenix, AZ',
    destination: 'Denver, CO',
    dispatchStatus: 'AUTONOMOUS_OPTIMIZED',
    activeEscalationId: null,
    lastAction: 'CORRIDOR_MAINTAINED',
    lastTelemetry: {
      speed: 65,
      hosRemainingMinutes: 460,
      axleWeightLbs: 32800,
      hazmat: false,
      routeConfidence: 0.97,
      predictedDelayMinutes: 2,
      sosTriggered: false,
      vipAccount: true,
      city: 'Flagstaff, AZ',
    },
  },
];

export const INITIAL_OMNIFLOW_ESCALATIONS: DispatchEscalationRecord[] = [
  {
    id: 'ESC-901',
    vehicleId: 'UNIT-408',
    driverName: 'Elena Rostova',
    status: 'OPEN',
    priority: 'HIGH',
    createdAt: '2026-12-18 03:42 UTC',
    rootCauses: [
      {
        code: 'LOW_CONFIDENCE_GATE',
        barrier: 'Confidence Threshold',
        description: 'Optimization model confidence fell to 76.0% (Threshold: 85%).',
      },
      {
        code: 'UNABSORBABLE_DELAY',
        barrier: 'Standard SLA Margin',
        description: 'Calculated delay (+19m) exceeds autonomous margin (15m).',
      },
    ],
  },
];

export const INITIAL_OMNIFLOW_TRACE: DispatchTraceEvent[] = [
  {
    id: 'TRC-102',
    timestamp: '03:42 UTC',
    vehicleId: 'UNIT-408',
    type: 'AUTONOMOUS_FREEZE',
    action: 'FROZEN_ESCALATED',
    detail: 'Confidence dropped to 76.0% near Raton Pass; queued Escalation ESC-901.',
  },
  {
    id: 'TRC-101',
    timestamp: '03:30 UTC',
    vehicleId: 'UNIT-401',
    type: 'AUTONOMOUS_OPTIMIZATION',
    action: 'AUTONOMOUS_CORRIDOR_RESEQUENCED',
    detail: 'Absorbed +7m weather headwind on I-80 without violating DOT HOS gate.',
  },
];
