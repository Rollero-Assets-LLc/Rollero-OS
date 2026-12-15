/**
 * Firestore Security Rules Verification Specification
 * Covers the Dirty Dozen adversarial payloads from security_spec.md.
 * Run against Firebase Local Emulator Suite when @firebase/rules-unit-testing is installed.
 */

export interface SecurityTestScenario {
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_SCENARIOS: SecurityTestScenario[] = [
  {
    name: '1. Unauthenticated Read',
    collectionPath: '/workspaces/ws1/entities/ENT-001',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Requests with auth == null are denied by default-deny and isVerifiedEmail().',
  },
  {
    name: '2. Unverified Email Write',
    collectionPath: '/workspaces/ws1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Users with email_verified == false are rejected on all reads and writes.',
  },
  {
    name: '3. Identity Spoofing on Workspace Create',
    collectionPath: '/workspaces/ws1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Setting ownerUid != request.auth.uid is blocked.',
  },
  {
    name: '4. Shadow Ghost Field Injection',
    collectionPath: '/workspaces/ws1/entities/ENT-001',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Any extra key outside keys().hasOnly(...) is rejected.',
  },
  {
    name: '5. Path ID Poisoning',
    collectionPath: '/workspaces/ws1/entities/bad..id$poison',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Entity IDs failing ^ENT-[0-9]{3}$ are rejected.',
  },
  {
    name: '6. Client Timestamp Forgery',
    collectionPath: '/workspaces/ws1/entities/ENT-001',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'updatedAt must strictly equal request.time.',
  },
  {
    name: '7. Immutable Owner Tampering',
    collectionPath: '/workspaces/ws1/entities/ENT-001',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'ownerUid, id, index, and createdAt cannot be mutated after creation.',
  },
  {
    name: '8. Unbounded Array Exhaustion',
    collectionPath: '/workspaces/ws1',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'allowedEmails > 10 entries is blocked by isValidAllowedEmails().',
  },
  {
    name: '9. Value Type Poisoning',
    collectionPath: '/workspaces/ws1/entities/ENT-001',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Non-numeric monthlyBudgetUsd is blocked by isValidPortfolioEntity().',
  },
  {
    name: '10. Terminal State Bypass',
    collectionPath: '/workspaces/ws1/stageGateRequests/SGR-104',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Non-admin updates to Approved stageGateRequests are blocked.',
  },
  {
    name: '11. Level 2 Privilege Escalation',
    collectionPath: '/workspaces/ws1/entities/ENT-001',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'External client emails without @rolleroassets.com are denied workspace governance access and cannot create/update clientAccounts.',
  },
  {
    name: '12. Cross-Tenant Client & Profile Read',
    collectionPath: '/clientAccounts/CLI-OTHER',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Client accounts and user profiles are strictly isolated to the matching verified client email or governing Level 1 staff.',
  },
];
