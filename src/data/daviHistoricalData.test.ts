import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DAVI_ANNUAL_HISTORY,
  DAVI_COMPLIANCE_HISTORY,
  DAVI_DEMO_HISTORY_EMAIL,
  DAVI_LEASING_AGENT_EMAIL,
  DAVI_LEASE_HISTORY,
  DAVI_MAINTENANCE_HISTORY,
  DAVI_MAINTENANCE_SUPERVISOR_EMAIL,
  DAVI_PROPERTIES,
  DAVI_PROPERTY_MANAGER_EMAIL,
  DAVI_TENANT_DEMO_EMAIL,
  DAVI_TENANT_DEMO_LEASE_ID,
  isDaviDemoHistoryEmail,
  isDaviLeasingAgentEmail,
  isDaviMaintenanceSupervisorEmail,
  isDaviPropertyManagerEmail,
  isDaviTenantDemoEmail,
  PEDRO_GUERRERO_HISTORICAL_PAYMENTS,
  rowsToCsv,
} from './daviHistoricalData';

test('Harborview Davi role email helpers match exact configured addresses', () => {
  assert.equal(DAVI_DEMO_HISTORY_EMAIL, 'bmn2179@gmail.com');
  assert.equal(isDaviDemoHistoryEmail('  BMN2179@GMAIL.COM '), true);
  assert.equal(isDaviDemoHistoryEmail('other@example.com'), false);

  assert.equal(DAVI_TENANT_DEMO_EMAIL, 'cristian80621@outlook.com');
  assert.equal(isDaviTenantDemoEmail('CRISTIAN80621@OUTLOOK.COM'), true);

  assert.equal(DAVI_MAINTENANCE_SUPERVISOR_EMAIL, 'crisis80215@gmail.com');
  assert.equal(isDaviMaintenanceSupervisorEmail('CRISIS80215@GMAIL.COM'), true);

  assert.equal(DAVI_LEASING_AGENT_EMAIL, 'cristiandavidson76@gmail.com');
  assert.equal(isDaviLeasingAgentEmail('CristianDavidson76@gmail.com'), true);

  assert.equal(DAVI_PROPERTY_MANAGER_EMAIL, 'bmn1190dl@gmail.com');
  assert.equal(isDaviPropertyManagerEmail('BMN1190DL@GMAIL.COM'), true);
});

test('DAVI_ANNUAL_HISTORY covers 2006 through 2026 with exact NOI reconciliation', () => {
  assert.equal(DAVI_ANNUAL_HISTORY.length, 21);
  assert.equal(DAVI_ANNUAL_HISTORY[0].year, 2006);
  assert.equal(DAVI_ANNUAL_HISTORY[DAVI_ANNUAL_HISTORY.length - 1].year, 2026);
  for (const row of DAVI_ANNUAL_HISTORY) {
    assert.equal(
      row.noiUsd,
      row.grossRentUsd + row.otherIncomeUsd - row.operatingExpensesUsd,
      `NOI mismatch in ${row.year}`
    );
    assert.ok(row.occupancyPct >= 85 && row.occupancyPct <= 100);
    assert.ok(row.activeUnits > 0);
  }
  assert.equal(DAVI_ANNUAL_HISTORY[DAVI_ANNUAL_HISTORY.length - 1].activeUnits, 240);
});

test('DAVI properties, leases (including Mr. Pedro Guerrero), maintenance, and compliance are populated', () => {
  assert.equal(DAVI_PROPERTIES.length, 4);
  assert.equal(
    DAVI_PROPERTIES.reduce((sum, p) => sum + p.units, 0),
    240
  );
  assert.equal(DAVI_LEASE_HISTORY.length, 48);
  assert.equal(DAVI_LEASE_HISTORY[0].id, DAVI_TENANT_DEMO_LEASE_ID);
  assert.equal(DAVI_LEASE_HISTORY[0].tenantName, 'Mr. Pedro Guerrero');
  assert.equal(PEDRO_GUERRERO_HISTORICAL_PAYMENTS.length, 12);
  assert.equal(DAVI_MAINTENANCE_HISTORY.length, 40);
  assert.equal(DAVI_COMPLIANCE_HISTORY.length, 32);
});

test('rowsToCsv escapes commas and quotes properly', () => {
  const csv = rowsToCsv(
    [{ id: '1', note: 'Hello, "world"' }],
    [
      { key: 'id', label: 'ID' },
      { key: 'note', label: 'Note' },
    ]
  );
  assert.equal(csv, 'ID,Note\n1,"Hello, ""world"""');
});
