export type DaviPropertyId = 'PROP-01' | 'PROP-02' | 'PROP-03' | 'PROP-04';

export interface DaviPropertyProfile {
  id: DaviPropertyId;
  name: string;
  address: string;
  cityState: string;
  assetType: 'Multifamily Mid-Rise' | 'Garden Apartments' | 'Mixed-Use Residential' | 'Townhome Community';
  units: number;
  yearBuilt: number;
  yearOnboarded: number;
  squareFeet: number;
  currentOccupancyPct: number;
  currentAvgRentUsd: number;
  managerNote: string;
}

export interface DaviAnnualRecord {
  year: number;
  activeUnits: number;
  activeProperties: number;
  occupancyPct: number;
  grossRentUsd: number;
  otherIncomeUsd: number;
  operatingExpensesUsd: number;
  capexUsd: number;
  noiUsd: number;
  avgMonthlyRentUsd: number;
  collectionRatePct: number;
  delinquencyPct: number;
  turnoverPct: number;
  workOrdersCompleted: number;
  compliancePassRatePct: number;
  majorEvent: string;
}

export interface DaviPropertyAnnualMetric {
  year: number;
  propertyId: DaviPropertyId;
  units: number;
  occupancyPct: number;
  grossRentUsd: number;
  operatingExpensesUsd: number;
  capexUsd: number;
  noiUsd: number;
  avgMonthlyRentUsd: number;
}

export interface DaviLeaseRecord {
  id: string;
  propertyId: DaviPropertyId;
  propertyName: string;
  unit: string;
  tenantName: string;
  leaseType: 'Residential' | 'Commercial Ground-Floor';
  moveInDate: string;
  leaseStart: string;
  leaseEnd: string;
  year: number;
  monthlyRentUsd: number;
  securityDepositUsd: number;
  renewals: number;
  status: 'Active' | 'Renewed' | 'Moved Out';
  paymentStanding: 'Current' | 'Late History' | 'Settled';
  note: string;
}

export interface DaviMaintenanceRecord {
  id: string;
  propertyId: DaviPropertyId;
  propertyName: string;
  unitOrArea: string;
  year: number;
  completedDate: string;
  title: string;
  category:
    | 'Capital Project'
    | 'HVAC / Mechanical'
    | 'Plumbing'
    | 'Roof / Exterior'
    | 'Unit Turn'
    | 'Safety / Electrical';
  priority: 'Low' | 'Standard' | 'High' | 'Emergency';
  vendor: string;
  costUsd: number;
  resolutionDays: number;
  status: 'Completed' | 'In Progress' | 'Scheduled';
}

export interface DaviComplianceRecord {
  id: string;
  propertyId: DaviPropertyId;
  propertyName: string;
  year: number;
  inspectionDate: string;
  auditType: string;
  agencyOrAuditor: string;
  outcome: 'Passed' | 'Passed w/ Notes' | 'Action Required' | 'Scheduled';
  findingsCount: number;
  resolvedDate: string | null;
  note: string;
}

export const DAVI_DEMO_CLIENT_ID = 'CLI-DAVI-DEMO-20Y';
export const DAVI_DEMO_ORG_NAME = 'Harborview Residential Group';
export const DAVI_DEMO_HISTORY_EMAIL = 'bmn2179@gmail.com';
export const DAVI_TENANT_DEMO_CLIENT_ID = 'CLI-DAVI-TENANT-PG';
export const DAVI_TENANT_DEMO_EMAIL = 'cristian80621@outlook.com';
export const DAVI_TENANT_DEMO_NAME = 'Mr. Pedro Guerrero';
export const DAVI_TENANT_DEMO_UNIT = '304';
export const DAVI_TENANT_DEMO_PROPERTY_ID: DaviPropertyId = 'PROP-01';
export const DAVI_TENANT_DEMO_PROPERTY_NAME = 'Harborview Commons';
export const DAVI_TENANT_DEMO_LEASE_ID = 'LSE-19-304';
export const DAVI_MAINTENANCE_SUPERVISOR_EMAIL = 'crisis80215@gmail.com';
export const DAVI_MAINTENANCE_SUPERVISOR_NAME = 'Frank Romero';
export const DAVI_LEASING_AGENT_CLIENT_ID = 'CLI-DAVI-LEASING-TD';
export const DAVI_LEASING_AGENT_EMAIL = 'cristiandavidson76@gmail.com';
export const DAVI_LEASING_AGENT_NAME = 'Trevor Davidson';
export const DAVI_PROPERTY_MANAGER_CLIENT_ID = 'CLI-DAVI-PM-BN';
export const DAVI_PROPERTY_MANAGER_EMAIL = 'bmn1190dl@gmail.com';
export const DAVI_PROPERTY_MANAGER_NAME = 'Belinda Nanez';

export function isDaviDemoHistoryEmail(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === DAVI_DEMO_HISTORY_EMAIL;
}

export function isDaviTenantDemoEmail(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === DAVI_TENANT_DEMO_EMAIL;
}

export function isDaviMaintenanceSupervisorEmail(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === DAVI_MAINTENANCE_SUPERVISOR_EMAIL;
}

export function isDaviLeasingAgentEmail(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === DAVI_LEASING_AGENT_EMAIL;
}

export function isDaviPropertyManagerEmail(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === DAVI_PROPERTY_MANAGER_EMAIL;
}

export function isDaviDemoOrgClient(email?: string | null): boolean {
  return (
    isDaviDemoHistoryEmail(email) ||
    isDaviTenantDemoEmail(email) ||
    isDaviLeasingAgentEmail(email) ||
    isDaviPropertyManagerEmail(email)
  );
}

export const DAVI_PROPERTIES: DaviPropertyProfile[] = [
  {
    id: 'PROP-01',
    name: 'Harborview Commons',
    address: '412 NW Flanders St',
    cityState: 'Portland, OR',
    assetType: 'Multifamily Mid-Rise',
    units: 84,
    yearBuilt: 2004,
    yearOnboarded: 2006,
    squareFeet: 76400,
    currentOccupancyPct: 96.4,
    currentAvgRentUsd: 1965,
    managerNote: 'Flagship founding building; completed roof membrane, elevator modernization, and EV charging rollout.',
  },
  {
    id: 'PROP-02',
    name: 'Alder Creek Terraces',
    address: '1180 NE Mill Plain Blvd',
    cityState: 'Vancouver, WA',
    assetType: 'Garden Apartments',
    units: 62,
    yearBuilt: 2008,
    yearOnboarded: 2009,
    squareFeet: 58900,
    currentOccupancyPct: 95.2,
    currentAvgRentUsd: 1740,
    managerNote: 'Acquired during 2009 market reset; boiler conversion and exterior siding retrofit completed 2018–2021.',
  },
  {
    id: 'PROP-03',
    name: 'Cedar Ridge Flats',
    address: '8920 SW Cedar Hills Blvd',
    cityState: 'Beaverton, OR',
    assetType: 'Mixed-Use Residential',
    units: 54,
    yearBuilt: 2011,
    yearOnboarded: 2012,
    squareFeet: 52100,
    currentOccupancyPct: 94.4,
    currentAvgRentUsd: 1855,
    managerNote: '50 residential flats plus 4 ground-floor retail suites with long-term NNN leases.',
  },
  {
    id: 'PROP-04',
    name: 'Willamette Crossing',
    address: '305 B Ave',
    cityState: 'Lake Oswego, OR',
    assetType: 'Townhome Community',
    units: 40,
    yearBuilt: 2015,
    yearOnboarded: 2016,
    squareFeet: 49200,
    currentOccupancyPct: 97.5,
    currentAvgRentUsd: 2480,
    managerNote: 'Low-turnover townhome asset with highest average tenure (3.8 yrs) and strongest renewal retention.',
  },
];

// Deterministic year-by-year market profile (2006–2026, 21 fiscal years)
const ANNUAL_MARKET_DRIVERS: Array<{
  year: number;
  baseRentIndex: number; // multiplier vs 2006 rent baseline
  occupancyAdjPct: number;
  expenseRatio: number; // operating expense / total revenue
  collectionRatePct: number;
  delinquencyPct: number;
  turnoverPct: number;
  capexPerUnitUsd: number;
  compliancePassRatePct: number;
  majorEvent: string;
}> = [
  {
    year: 2006,
    baseRentIndex: 1.0,
    occupancyAdjPct: 0,
    expenseRatio: 0.39,
    collectionRatePct: 98.4,
    delinquencyPct: 1.6,
    turnoverPct: 38.0,
    capexPerUnitUsd: 420,
    compliancePassRatePct: 94.0,
    majorEvent: 'Harborview Commons (84 units) onboarded as founding portfolio asset.',
  },
  {
    year: 2007,
    baseRentIndex: 1.04,
    occupancyAdjPct: 0.5,
    expenseRatio: 0.395,
    collectionRatePct: 98.1,
    delinquencyPct: 1.9,
    turnoverPct: 36.5,
    capexPerUnitUsd: 460,
    compliancePassRatePct: 95.5,
    majorEvent: 'Completed exterior sealcoat and lobby lighting upgrade at Harborview Commons.',
  },
  {
    year: 2008,
    baseRentIndex: 1.02,
    occupancyAdjPct: -3.8,
    expenseRatio: 0.425,
    collectionRatePct: 96.2,
    delinquencyPct: 3.4,
    turnoverPct: 44.2,
    capexPerUnitUsd: 380,
    compliancePassRatePct: 95.0,
    majorEvent: 'Credit market downturn; introduced flexible renewal incentives to retain tenants.',
  },
  {
    year: 2009,
    baseRentIndex: 0.99,
    occupancyAdjPct: -5.4,
    expenseRatio: 0.44,
    collectionRatePct: 95.6,
    delinquencyPct: 3.9,
    turnoverPct: 46.8,
    capexPerUnitUsd: 690,
    compliancePassRatePct: 94.5,
    majorEvent: 'Acquired Alder Creek Terraces (62 units); portfolio grew to 146 units.',
  },
  {
    year: 2010,
    baseRentIndex: 1.01,
    occupancyAdjPct: -2.9,
    expenseRatio: 0.42,
    collectionRatePct: 96.5,
    delinquencyPct: 3.1,
    turnoverPct: 42.1,
    capexPerUnitUsd: 540,
    compliancePassRatePct: 96.0,
    majorEvent: 'Stabilized Alder Creek occupancy above 92% and consolidated vendor contracts.',
  },
  {
    year: 2011,
    baseRentIndex: 1.05,
    occupancyAdjPct: -0.6,
    expenseRatio: 0.41,
    collectionRatePct: 97.4,
    delinquencyPct: 2.3,
    turnoverPct: 37.9,
    capexPerUnitUsd: 610,
    compliancePassRatePct: 96.5,
    majorEvent: 'Low-flow plumbing retrofit lowered annual water utility spend by 11%.',
  },
  {
    year: 2012,
    baseRentIndex: 1.1,
    occupancyAdjPct: 0.4,
    expenseRatio: 0.405,
    collectionRatePct: 97.9,
    delinquencyPct: 1.8,
    turnoverPct: 35.4,
    capexPerUnitUsd: 780,
    compliancePassRatePct: 97.0,
    majorEvent: 'Onboarded Cedar Ridge Flats (54 units, 4 retail suites); 200 units active.',
  },
  {
    year: 2013,
    baseRentIndex: 1.16,
    occupancyAdjPct: 1.1,
    expenseRatio: 0.4,
    collectionRatePct: 98.2,
    delinquencyPct: 1.5,
    turnoverPct: 34.0,
    capexPerUnitUsd: 650,
    compliancePassRatePct: 97.2,
    majorEvent: 'Online tenant rent portal launched across all three properties.',
  },
  {
    year: 2014,
    baseRentIndex: 1.23,
    occupancyAdjPct: 1.5,
    expenseRatio: 0.398,
    collectionRatePct: 98.5,
    delinquencyPct: 1.3,
    turnoverPct: 32.5,
    capexPerUnitUsd: 720,
    compliancePassRatePct: 97.5,
    majorEvent: 'Major parking structure drainage & LED exterior safety upgrade.',
  },
  {
    year: 2015,
    baseRentIndex: 1.31,
    occupancyAdjPct: 1.8,
    expenseRatio: 0.395,
    collectionRatePct: 98.7,
    delinquencyPct: 1.2,
    turnoverPct: 31.2,
    capexPerUnitUsd: 910,
    compliancePassRatePct: 97.8,
    majorEvent: 'Harborview Commons roof membrane replacement completed on budget.',
  },
  {
    year: 2016,
    baseRentIndex: 1.38,
    occupancyAdjPct: 1.2,
    expenseRatio: 0.392,
    collectionRatePct: 98.8,
    delinquencyPct: 1.1,
    turnoverPct: 30.8,
    capexPerUnitUsd: 860,
    compliancePassRatePct: 98.0,
    majorEvent: 'Added Willamette Crossing (40 townhomes); reached full 240-unit portfolio.',
  },
  {
    year: 2017,
    baseRentIndex: 1.44,
    occupancyAdjPct: 1.0,
    expenseRatio: 0.398,
    collectionRatePct: 98.6,
    delinquencyPct: 1.2,
    turnoverPct: 31.5,
    capexPerUnitUsd: 790,
    compliancePassRatePct: 98.2,
    majorEvent: 'Launched preventive HVAC maintenance cycle; reduced emergency calls 24%.',
  },
  {
    year: 2018,
    baseRentIndex: 1.49,
    occupancyAdjPct: 0.8,
    expenseRatio: 0.402,
    collectionRatePct: 98.5,
    delinquencyPct: 1.4,
    turnoverPct: 30.9,
    capexPerUnitUsd: 1120,
    compliancePassRatePct: 98.4,
    majorEvent: 'Alder Creek Terraces boiler & hot-water loop modernization completed.',
  },
  {
    year: 2019,
    baseRentIndex: 1.54,
    occupancyAdjPct: 0.9,
    expenseRatio: 0.406,
    collectionRatePct: 98.6,
    delinquencyPct: 1.3,
    turnoverPct: 29.8,
    capexPerUnitUsd: 840,
    compliancePassRatePct: 98.6,
    majorEvent: 'First full-portfolio zero-deficiency fire marshal & elevator audit year.',
  },
  {
    year: 2020,
    baseRentIndex: 1.52,
    occupancyAdjPct: -2.4,
    expenseRatio: 0.435,
    collectionRatePct: 94.8,
    delinquencyPct: 4.1,
    turnoverPct: 33.4,
    capexPerUnitUsd: 520,
    compliancePassRatePct: 96.8,
    majorEvent: 'Pandemic relief payment plans enacted for 29 households; non-essential CapEx paused.',
  },
  {
    year: 2021,
    baseRentIndex: 1.62,
    occupancyAdjPct: 1.9,
    expenseRatio: 0.412,
    collectionRatePct: 97.6,
    delinquencyPct: 2.0,
    turnoverPct: 27.6,
    capexPerUnitUsd: 1280,
    compliancePassRatePct: 97.9,
    majorEvent: 'Exterior siding retrofit at Alder Creek; strong rebound in lease renewals.',
  },
  {
    year: 2022,
    baseRentIndex: 1.74,
    occupancyAdjPct: 2.4,
    expenseRatio: 0.418,
    collectionRatePct: 98.3,
    delinquencyPct: 1.5,
    turnoverPct: 26.2,
    capexPerUnitUsd: 1090,
    compliancePassRatePct: 98.5,
    majorEvent: 'Peak occupancy (97.1%) and smart access control deployed at Cedar Ridge Flats.',
  },
  {
    year: 2023,
    baseRentIndex: 1.81,
    occupancyAdjPct: 1.1,
    expenseRatio: 0.432,
    collectionRatePct: 98.1,
    delinquencyPct: 1.7,
    turnoverPct: 28.4,
    capexPerUnitUsd: 1180,
    compliancePassRatePct: 98.8,
    majorEvent: 'Property insurance renewal rose 18%; elevator cabs modernized at Harborview.',
  },
  {
    year: 2024,
    baseRentIndex: 1.86,
    occupancyAdjPct: 0.8,
    expenseRatio: 0.438,
    collectionRatePct: 98.3,
    delinquencyPct: 1.5,
    turnoverPct: 27.9,
    capexPerUnitUsd: 1240,
    compliancePassRatePct: 99.0,
    majorEvent: 'Installed 18 Level-2 EV chargers across Harborview & Willamette garages.',
  },
  {
    year: 2025,
    baseRentIndex: 1.91,
    occupancyAdjPct: 1.0,
    expenseRatio: 0.434,
    collectionRatePct: 98.5,
    delinquencyPct: 1.4,
    turnoverPct: 26.8,
    capexPerUnitUsd: 980,
    compliancePassRatePct: 99.2,
    majorEvent: 'Seismic bracing certification finalized and heat-pump pilot completed in 12 units.',
  },
  {
    year: 2026,
    baseRentIndex: 1.96,
    occupancyAdjPct: 1.3,
    expenseRatio: 0.428,
    collectionRatePct: 98.7,
    delinquencyPct: 1.2,
    turnoverPct: 25.9,
    capexPerUnitUsd: 920,
    compliancePassRatePct: 99.4,
    majorEvent: 'Full 20-year ledger migrated into Davi AI Portfolio Ecosystem sandbox (YTD annualized).',
  },
];

const PROPERTY_2006_BASE_RENT: Record<DaviPropertyId, number> = {
  'PROP-01': 1005,
  'PROP-02': 890,
  'PROP-03': 945,
  'PROP-04': 1265,
};

const PROPERTY_OCCUPANCY_OFFSET: Record<DaviPropertyId, number> = {
  'PROP-01': 0.8,
  'PROP-02': -0.5,
  'PROP-03': -0.9,
  'PROP-04': 1.4,
};

export const DAVI_PROPERTY_ANNUAL_METRICS: DaviPropertyAnnualMetric[] =
  ANNUAL_MARKET_DRIVERS.flatMap((driver) => {
    return DAVI_PROPERTIES.filter((p) => driver.year >= p.yearOnboarded).map((prop, idx) => {
      const occupancyPct = Math.min(
        99.1,
        Math.max(85.2, Number((94.3 + driver.occupancyAdjPct + PROPERTY_OCCUPANCY_OFFSET[prop.id]).toFixed(1)))
      );
      const avgMonthlyRentUsd = Math.round(PROPERTY_2006_BASE_RENT[prop.id] * driver.baseRentIndex);
      const grossRentUsd = Math.round(prop.units * avgMonthlyRentUsd * 12 * (occupancyPct / 100));
      const propExpenseRatio = Math.min(
        0.48,
        Math.max(0.35, driver.expenseRatio + (idx === 1 ? 0.012 : idx === 3 ? -0.022 : 0))
      );
      const operatingExpensesUsd = Math.round(grossRentUsd * propExpenseRatio);
      const capexUsd = Math.round(prop.units * driver.capexPerUnitUsd * (idx === 0 ? 1.1 : idx === 3 ? 0.78 : 1.0));
      const noiUsd = grossRentUsd - operatingExpensesUsd;

      return {
        year: driver.year,
        propertyId: prop.id,
        units: prop.units,
        occupancyPct,
        grossRentUsd,
        operatingExpensesUsd,
        capexUsd,
        noiUsd,
        avgMonthlyRentUsd,
      };
    });
  });

export const DAVI_ANNUAL_HISTORY: DaviAnnualRecord[] = ANNUAL_MARKET_DRIVERS.map((driver) => {
  const rows = DAVI_PROPERTY_ANNUAL_METRICS.filter((r) => r.year === driver.year);
  const activeUnits = rows.reduce((sum, r) => sum + r.units, 0);
  const grossRentUsd = rows.reduce((sum, r) => sum + r.grossRentUsd, 0);
  const otherIncomeUsd = Math.round(grossRentUsd * 0.042);
  const operatingExpensesUsd = rows.reduce((sum, r) => sum + r.operatingExpensesUsd, 0);
  const capexUsd = rows.reduce((sum, r) => sum + r.capexUsd, 0);
  const noiUsd = grossRentUsd + otherIncomeUsd - operatingExpensesUsd;
  const weightedOcc =
    rows.reduce((sum, r) => sum + r.occupancyPct * r.units, 0) / Math.max(activeUnits, 1);
  const weightedRent =
    rows.reduce((sum, r) => sum + r.avgMonthlyRentUsd * r.units, 0) / Math.max(activeUnits, 1);
  const workOrdersCompleted = Math.round(activeUnits * (1.8 + (driver.turnoverPct - 25) * 0.04));

  return {
    year: driver.year,
    activeUnits,
    activeProperties: rows.length,
    occupancyPct: Number(weightedOcc.toFixed(1)),
    grossRentUsd,
    otherIncomeUsd,
    operatingExpensesUsd,
    capexUsd,
    noiUsd,
    avgMonthlyRentUsd: Math.round(weightedRent),
    collectionRatePct: driver.collectionRatePct,
    delinquencyPct: driver.delinquencyPct,
    turnoverPct: driver.turnoverPct,
    workOrdersCompleted,
    compliancePassRatePct: driver.compliancePassRatePct,
    majorEvent: driver.majorEvent,
  };
});

const TENANT_FIRST_NAMES = [
  'Elena', 'Marcus', 'Priya', 'Daniel', 'Hannah', 'Tomas', 'Rachel', 'Keiko',
  'David', 'Sofia', 'Nathan', 'Amara', 'Claire', 'Owen', 'Mei', 'Lucas',
  'Nadia', 'Benjamin', 'Tessa', 'Victor', 'Grace', 'Samuel', 'Linnea', 'Carlos',
];
const TENANT_LAST_NAMES = [
  'Morales', 'Bennett', 'Patel', 'Kowalski', 'Nguyen', 'Okafor', 'Lindqvist', 'Sato',
  'Alvarez', 'Hargrove', 'Kim', 'Gallagher', 'Brooks', 'Rivera', 'Chen', 'Whitaker',
  'Delgado', 'Park', 'Fletcher', 'Novak', 'Diaz', 'Caldwell', 'Solis', 'Hayes',
];
const COMMERCIAL_TENANTS = [
  'Flanders Roasters LLC',
  'Cedar Optical Studio',
  'Willamette Physical Therapy',
  'Alder Corner Bakery',
];

export const PEDRO_GUERRERO_LEASE: DaviLeaseRecord = {
  id: DAVI_TENANT_DEMO_LEASE_ID,
  propertyId: DAVI_TENANT_DEMO_PROPERTY_ID,
  propertyName: DAVI_TENANT_DEMO_PROPERTY_NAME,
  unit: DAVI_TENANT_DEMO_UNIT,
  tenantName: DAVI_TENANT_DEMO_NAME,
  leaseType: 'Residential',
  moveInDate: '2019-06-01',
  leaseStart: '2026-06-01',
  leaseEnd: '2027-05-31',
  year: 2019,
  monthlyRentUsd: 1945,
  securityDepositUsd: 1945,
  renewals: 6,
  status: 'Renewed',
  paymentStanding: 'Current',
  note: `Active Tenant Portal seat (${DAVI_TENANT_DEMO_EMAIL}). 7+ year resident in good standing; 1-bed corner unit with garage bay #18.`,
};

export interface DaviHistoricalTenantPayment {
  id: string;
  leaseId: string;
  period: string;
  paidDate: string;
  amountUsd: number;
  method: string;
  status: 'Paid' | 'Verified';
  confirmation: string;
}

// Pre-populated 12-month historical payment baseline for Mr. Pedro Guerrero (2025-12 through 2026-11)
export const PEDRO_GUERRERO_HISTORICAL_PAYMENTS: DaviHistoricalTenantPayment[] = [
  { id: 'PAY-H-2611', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-11', paidDate: '2026-11-01', amountUsd: 1945, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-261101-304' },
  { id: 'PAY-H-2610', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-10', paidDate: '2026-10-01', amountUsd: 1945, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-261001-304' },
  { id: 'PAY-H-2609', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-09', paidDate: '2026-09-01', amountUsd: 1945, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260901-304' },
  { id: 'PAY-H-2608', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-08', paidDate: '2026-08-01', amountUsd: 1945, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260801-304' },
  { id: 'PAY-H-2607', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-07', paidDate: '2026-07-01', amountUsd: 1945, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260701-304' },
  { id: 'PAY-H-2606', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-06', paidDate: '2026-06-01', amountUsd: 1945, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260601-304' },
  { id: 'PAY-H-2605', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-05', paidDate: '2026-05-01', amountUsd: 1890, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260501-304' },
  { id: 'PAY-H-2604', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-04', paidDate: '2026-04-01', amountUsd: 1890, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260401-304' },
  { id: 'PAY-H-2603', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-03', paidDate: '2026-03-01', amountUsd: 1890, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260301-304' },
  { id: 'PAY-H-2602', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-02', paidDate: '2026-02-01', amountUsd: 1890, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260201-304' },
  { id: 'PAY-H-2601', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2026-01', paidDate: '2026-01-01', amountUsd: 1890, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-260101-304' },
  { id: 'PAY-H-2512', leaseId: DAVI_TENANT_DEMO_LEASE_ID, period: '2025-12', paidDate: '2025-12-01', amountUsd: 1890, method: 'ACH Bank Transfer', status: 'Verified', confirmation: 'HVC-251201-304' },
];

export const PEDRO_GUERRERO_HISTORICAL_WORK_ORDERS: DaviMaintenanceRecord[] = [
  {
    id: 'WO-25-304A',
    propertyId: DAVI_TENANT_DEMO_PROPERTY_ID,
    propertyName: DAVI_TENANT_DEMO_PROPERTY_NAME,
    unitOrArea: `Unit ${DAVI_TENANT_DEMO_UNIT}`,
    year: 2025,
    completedDate: '2025-10-14',
    title: 'Heat-pump filter & thermostat calibration',
    category: 'HVAC / Mechanical',
    priority: 'Standard',
    vendor: 'EcoAir Pacific',
    costUsd: 240,
    resolutionDays: 2,
    status: 'Completed',
  },
  {
    id: 'WO-24-304B',
    propertyId: DAVI_TENANT_DEMO_PROPERTY_ID,
    propertyName: DAVI_TENANT_DEMO_PROPERTY_NAME,
    unitOrArea: `Unit ${DAVI_TENANT_DEMO_UNIT}`,
    year: 2024,
    completedDate: '2024-03-09',
    title: 'Kitchen faucet cartridge replacement',
    category: 'Plumbing',
    priority: 'Standard',
    vendor: 'Rose City Mechanical',
    costUsd: 185,
    resolutionDays: 1,
    status: 'Completed',
  },
];

export const DAVI_LEASE_HISTORY: DaviLeaseRecord[] = [
  PEDRO_GUERRERO_LEASE,
  ...Array.from({ length: 47 }, (_, i): DaviLeaseRecord => {
  const year = 2006 + Math.floor((i * 21) / 48);
  const eligibleProps = DAVI_PROPERTIES.filter((p) => year >= p.yearOnboarded);
  const prop = eligibleProps[i % eligibleProps.length];
  const isCommercial = prop.id === 'PROP-03' && i % 11 === 0;
  const driver = ANNUAL_MARKET_DRIVERS.find((d) => d.year === year) ?? ANNUAL_MARKET_DRIVERS[0];
  const floor = 1 + (i % 4);
  const unitNum = isCommercial ? `R-0${(i % 4) + 1}` : `${floor}${String((i * 3) % 18 + 1).padStart(2, '0')}`;
  const tenantName = isCommercial
    ? COMMERCIAL_TENANTS[i % COMMERCIAL_TENANTS.length]
    : `${TENANT_FIRST_NAMES[i % TENANT_FIRST_NAMES.length]} ${TENANT_LAST_NAMES[(i * 7 + 3) % TENANT_LAST_NAMES.length]}`;

  const monthlyRentUsd = Math.round(
    PROPERTY_2006_BASE_RENT[prop.id] * driver.baseRentIndex * (isCommercial ? 2.15 : 0.92 + (i % 5) * 0.05)
  );
  const startMonth = String((i % 12) + 1).padStart(2, '0');
  const tenureYears = isCommercial ? 5 : year >= 2023 ? 2 : 1 + (i % 5);
  const endYear = Math.min(2028, year + tenureYears);
  const status: DaviLeaseRecord['status'] =
    endYear >= 2026 ? (year <= 2022 ? 'Renewed' : 'Active') : 'Moved Out';
  const paymentStanding: DaviLeaseRecord['paymentStanding'] =
    year === 2009 || year === 2020
      ? i % 3 === 0
        ? 'Late History'
        : 'Settled'
      : status === 'Moved Out'
        ? 'Settled'
        : 'Current';

  return {
    id: `LSE-${String(year).slice(2)}-${String(i + 1).padStart(3, '0')}`,
    propertyId: prop.id,
    propertyName: prop.name,
    unit: unitNum,
    tenantName,
    leaseType: isCommercial ? 'Commercial Ground-Floor' : 'Residential',
    moveInDate: `${year}-${startMonth}-01`,
    leaseStart: `${Math.max(year, endYear - (isCommercial ? 3 : 1))}-${startMonth}-01`,
    leaseEnd: `${endYear}-${startMonth}-01`,
    year,
    monthlyRentUsd,
    securityDepositUsd: monthlyRentUsd,
    renewals: Math.max(0, tenureYears - 1),
    status,
    paymentStanding,
    note: isCommercial
      ? 'Triple-net (NNN) ground-floor retail lease with 3% annual escalation.'
      : year === 2020
        ? 'Structured 60-day payment flexibility plan completed in full.'
        : status === 'Renewed'
          ? 'Long-term resident renewed under automated renewal notice workflow.'
          : status === 'Active'
            ? 'Active digital lease verified with renter insurance on file.'
            : 'Move-out walkthrough completed; deposit reconciled within 14 days.',
  };
  }),
];

const MAINTENANCE_TEMPLATES: Array<{
  title: string;
  category: DaviMaintenanceRecord['category'];
  priority: DaviMaintenanceRecord['priority'];
  vendor: string;
  baseCost: number;
  resolutionDays: number;
}> = [
  {
    title: 'Full roof membrane replacement',
    category: 'Roof / Exterior',
    priority: 'High',
    vendor: 'Cascade Roofing & Sheet Metal',
    baseCost: 84000,
    resolutionDays: 19,
  },
  {
    title: 'Central boiler loop modernization',
    category: 'HVAC / Mechanical',
    priority: 'High',
    vendor: 'Pacific Hydronics Corp.',
    baseCost: 62500,
    resolutionDays: 14,
  },
  {
    title: 'Elevator cab & controller retrofit',
    category: 'Capital Project',
    priority: 'Standard',
    vendor: 'Otis Northwest Service',
    baseCost: 98000,
    resolutionDays: 28,
  },
  {
    title: 'Level-2 EV charger installation (bank)',
    category: 'Capital Project',
    priority: 'Standard',
    vendor: 'Columbia Grid Electric',
    baseCost: 41200,
    resolutionDays: 11,
  },
  {
    title: 'Main domestic riser valve replacement',
    category: 'Plumbing',
    priority: 'Emergency',
    vendor: 'Rose City Mechanical',
    baseCost: 6800,
    resolutionDays: 1,
  },
  {
    title: 'Exterior fiber-cement siding repaint',
    category: 'Roof / Exterior',
    priority: 'Standard',
    vendor: 'Willamette Coatings LLC',
    baseCost: 34500,
    resolutionDays: 16,
  },
  {
    title: 'Turnkey unit remodel (flooring + paint)',
    category: 'Unit Turn',
    priority: 'Standard',
    vendor: 'Harborview In-House Crew',
    baseCost: 4900,
    resolutionDays: 6,
  },
  {
    title: 'Garage LED fixture & motion sensor retrofit',
    category: 'Safety / Electrical',
    priority: 'Low',
    vendor: 'Northbank Electrical',
    baseCost: 11800,
    resolutionDays: 4,
  },
  {
    title: 'Low-flow fixture & PRV calibration sweep',
    category: 'Plumbing',
    priority: 'Standard',
    vendor: 'Rose City Mechanical',
    baseCost: 14200,
    resolutionDays: 7,
  },
  {
    title: 'Seismic shear-wall anchoring phase',
    category: 'Capital Project',
    priority: 'High',
    vendor: 'Summit Structural Builders',
    baseCost: 76000,
    resolutionDays: 22,
  },
  {
    title: 'Heat-pump unit pilot installation',
    category: 'HVAC / Mechanical',
    priority: 'Standard',
    vendor: 'EcoAir Pacific',
    baseCost: 29400,
    resolutionDays: 9,
  },
  {
    title: 'Emergency panel breaker replacement',
    category: 'Safety / Electrical',
    priority: 'Emergency',
    vendor: 'Columbia Grid Electric',
    baseCost: 3150,
    resolutionDays: 1,
  },
];

export const DAVI_MAINTENANCE_HISTORY: DaviMaintenanceRecord[] = Array.from({ length: 40 }, (_, i) => {
  const year = 2006 + Math.floor((i * 21) / 40);
  const eligibleProps = DAVI_PROPERTIES.filter((p) => year >= p.yearOnboarded);
  const prop = eligibleProps[(i * 3) % eligibleProps.length];
  const tpl = MAINTENANCE_TEMPLATES[i % MAINTENANCE_TEMPLATES.length];
  const month = String(((i * 5) % 12) + 1).padStart(2, '0');
  const day = String(((i * 7) % 24) + 3).padStart(2, '0');
  const costInflation = 0.72 + (year - 2006) * 0.028;
  const status: DaviMaintenanceRecord['status'] =
    year === 2026 && i >= 38 ? 'Scheduled' : year === 2026 && i === 37 ? 'In Progress' : 'Completed';

  return {
    id: `WO-${String(year).slice(2)}-${String(i + 1).padStart(3, '0')}`,
    propertyId: prop.id,
    propertyName: prop.name,
    unitOrArea:
      tpl.category === 'Unit Turn'
        ? `Unit ${(i % 4) + 1}0${(i % 8) + 1}`
        : tpl.category === 'Roof / Exterior'
          ? 'Building Envelope'
          : tpl.category === 'Capital Project'
            ? 'Common Systems'
            : 'Mechanical Room',
    year,
    completedDate: `${year}-${month}-${day}`,
    title: tpl.title,
    category: tpl.category,
    priority: tpl.priority,
    vendor: tpl.vendor,
    costUsd: Math.round((tpl.baseCost * costInflation) / 50) * 50,
    resolutionDays: tpl.resolutionDays,
    status,
  };
});

const AUDIT_TYPES = [
  { type: 'Annual Fire Marshal Life-Safety Inspection', agency: 'City Fire Prevention Bureau' },
  { type: 'Fair Housing & Lease File Compliance Audit', agency: 'Oregon/WA Housing Compliance Counsel' },
  { type: 'Elevator & Conveyance Safety Certification', agency: 'State Building Codes Division' },
  { type: 'Backflow & Cross-Connection Certification', agency: 'Municipal Water Bureau' },
  { type: 'Lender Annual Financial & Reserve Audit', agency: 'Pacific Crest Real Estate Bank' },
  { type: 'Insurance Loss-Control Walkthrough', agency: 'Sentinel Commercial Underwriters' },
  { type: 'ADA Accessibility & Common Area Review', agency: 'Northwest Access Group' },
  { type: 'Energy Benchmarking & Emissions Disclosure', agency: 'Regional Sustainability Office' },
];

export const DAVI_COMPLIANCE_HISTORY: DaviComplianceRecord[] = Array.from({ length: 32 }, (_, i) => {
  const year = 2006 + Math.floor((i * 21) / 32);
  const eligibleProps = DAVI_PROPERTIES.filter((p) => year >= p.yearOnboarded);
  const prop = eligibleProps[(i + 1) % eligibleProps.length];
  const audit = AUDIT_TYPES[i % AUDIT_TYPES.length];
  const month = String(((i * 3) % 12) + 1).padStart(2, '0');
  const day = String(((i * 4) % 20) + 6).padStart(2, '0');
  const outcome: DaviComplianceRecord['outcome'] =
    year === 2026 && i === 31
      ? 'Scheduled'
      : i % 13 === 4
        ? 'Action Required'
        : i % 5 === 1
          ? 'Passed w/ Notes'
          : 'Passed';

  return {
    id: `AUD-${String(year).slice(2)}-${String(i + 1).padStart(3, '0')}`,
    propertyId: prop.id,
    propertyName: prop.name,
    year,
    inspectionDate: `${year}-${month}-${day}`,
    auditType: audit.type,
    agencyOrAuditor: audit.agency,
    outcome,
    findingsCount: outcome === 'Passed' || outcome === 'Scheduled' ? 0 : outcome === 'Action Required' ? 2 : 1,
    resolvedDate:
      outcome === 'Action Required' || outcome === 'Passed w/ Notes'
        ? `${year}-${String(Math.min(12, Number(month) + 1)).padStart(2, '0')}-${day}`
        : null,
    note:
      outcome === 'Scheduled'
        ? 'Upcoming annual verification slot reserved with inspector.'
        : outcome === 'Action Required'
          ? 'Minor signage & extinguisher tag update corrected within 30 days and re-certified.'
          : outcome === 'Passed w/ Notes'
            ? 'Passed primary standard; documented routine maintenance recommendation for next cycle.'
            : 'Zero deficiencies reported; certificate archived in permanent portfolio vault.',
  };
});

export function rowsToCsv<T extends object>(
  rows: T[],
  columns: Array<{ key: keyof T; label: string }>
): string {
  const escape = (val: unknown): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = columns.map((c) => escape(c.label)).join(',');
  const body = rows.map((row) => columns.map((c) => escape(row[c.key])).join(',')).join('\n');
  return `${header}\n${body}`;
}
