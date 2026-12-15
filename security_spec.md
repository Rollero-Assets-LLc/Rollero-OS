# Security Specification — ROLLERO Governance Suite

## Data Invariants
1. **Two User Levels**:
   - **Level 1 (Rollero OS Governing Staff)**: Verified `@rolleroassets.com` accounts (including beta account `belinda@rolleroassets.com`) and bootstrapped admins have scoped access to `/workspaces/{workspaceId}` and its subcollections (`entities`, `daviModules`, `stageGateRequests`, `partnerResolutions`, `financialEntries`, `staffAccounts`, `overseenAssets`, `auditEvents`) plus client provisioning on `/clientAccounts/{clientId}`.
   - **Level 2 (Client Users)**: Verified non-`@rolleroassets.com` client emails onboarded by Level 1 staff may ONLY `get`/`list` their own matching records in `/clientAccounts/{clientId}` (`resource.data.clientEmail == request.auth.token.email.lower()`). They have zero read or write access to `/workspaces/**`, `/users/**`, or any other client's record.
2. `ownerUid`, `id`, and `createdAt` are immutable after document creation.
3. All `createdAt` and `updatedAt` fields must equal `request.time` (server timestamp).
4. Audit events (`auditEvents`) are strictly append-only (`allow update, delete: if false`).
5. Terminal state locking: `stageGateRequests` with `status == 'Approved'` and `partnerResolutions` with `status == 'Ratified'` cannot be modified by non-admin clients.
6. User profiles (`/users/{userId}`) contain email PII and are strictly restricted to the owning Level 1 UID or bootstrapped admin.
7. Every `allow list` rule evaluates `resource.data` directly without `get()` or `exists()`.

## Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `get(/workspaces/ws1/entities/ENT-001)` or `get(/clientAccounts/CLI-1)` with `auth = null`.
2. **Unverified Email Write**: `create(/workspaces/ws1)` with `auth.token.email_verified = false`.
3. **Identity Spoofing on Workspace Create**: `create(/workspaces/ws1)` where `ownerUid != request.auth.uid`.
4. **Shadow Ghost Field Injection**: `create(/workspaces/ws1/entities/ENT-001)` or `create(/clientAccounts/CLI-1)` containing an extra undeclared field.
5. **Path ID Poisoning**: `get(/workspaces/ws1/entities/bad..id$1500chars)` violating `^[a-zA-Z0-9_\-]+$` and length <= 128.
6. **Client Timestamp Forgery**: `update(/workspaces/ws1/entities/ENT-001)` setting `updatedAt` to a client clock timestamp instead of `request.time`.
7. **Immutable Owner Tampering**: `update(/clientAccounts/CLI-1)` modifying `ownerUid`, `workspaceId`, or `createdAt`.
8. **Unbounded Array Exhaustion**: `update(/workspaces/ws1)` setting `allowedEmails` or `enabledModules` with > 10 entries.
9. **Value Type Poisoning**: `update(/workspaces/ws1/entities/ENT-001)` setting `monthlyBudgetUsd` to `"unlimited"`.
10. **Terminal State Bypass**: `update(/workspaces/ws1/stageGateRequests/SGR-104)` after `status == 'Approved'` by non-admin partner.
11. **Level 2 Privilege Escalation**: Level 2 client attempting `get(/workspaces/ws1/entities/ENT-001)` or `create(/clientAccounts/CLI-2)`.
12. **Cross-Tenant Client & Profile Read**: Client A attempting `list(/clientAccounts)` with `clientEmail == clientB` or `get(/users/otherUid)`.

