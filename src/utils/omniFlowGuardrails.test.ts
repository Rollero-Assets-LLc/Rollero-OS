import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDeterministicGuardrails } from './omniFlowGuardrails';

test('evaluateDeterministicGuardrails passes normal telemetry and resequences moderate delays', () => {
  const clean = evaluateDeterministicGuardrails({
    speed: 62,
    hosRemainingMinutes: 300,
    axleWeightLbs: 36000,
    hazmat: false,
    routeConfidence: 0.94,
    predictedDelayMinutes: 8,
    sosTriggered: false,
    vipAccount: false,
    city: 'Denver, CO',
  });
  assert.equal(clean.hasViolations, false);
  assert.equal(clean.violations.length, 0);
  assert.equal(clean.autonomousAction, 'AUTONOMOUS_CORRIDOR_RESEQUENCED');
});

test('evaluateDeterministicGuardrails trips SOS, DOT HOS, overweight, confidence, and VIP SLA barriers', () => {
  const risky = evaluateDeterministicGuardrails({
    speed: 0,
    hosRemainingMinutes: 30,
    axleWeightLbs: 84000,
    hazmat: false,
    routeConfidence: 0.72,
    predictedDelayMinutes: 38,
    sosTriggered: true,
    vipAccount: true,
    city: 'Pueblo, CO',
  });
  assert.equal(risky.hasViolations, true);
  assert.equal(risky.autonomousAction, 'FROZEN_AWAITING_SUPERVISOR');
  assert.deepEqual(
    risky.violations.map((v) => v.code),
    [
      'CRITICAL_SOS',
      'HOS_BREACH_IMMINENT',
      'AXLE_OVERWEIGHT',
      'LOW_CONFIDENCE_GATE',
      'VIP_SLA_BREACH',
    ]
  );
});
