# Security Specification — ROLLERO Governance Suite

## Data Invariants
1. Every governance sub-record (`entities`, `daviModules`, `stageGateRequests`, `partnerResolutions`, `auditEvents`) belongs to a parent `/workspaces/{workspaceId}` document whose `ownerUid` and `allowedEmails` control access.
2. `ownerUid`, `id`, and `createdAt` are immutable after document creation.
3. All `createdAt` and `updatedAt` fields must equal `request.time` (server timestamp).
4. Audit events (`auditEvents`) are strictly append-only (`allow update, delete: if false`).
5. Terminal state locking: `stageGateRequests` with `status == 'Approved'` and `partnerResolutions` with `status == 'Ratified'` cannot be modified by non-admin clients.
6. User profiles (`/users/{userId}`) contain email PII and are strictly restricted to the owning UID or bootstrapped admin (`crisis80215@gmail.com` with verified email).
7. Every `allow list` rule evaluates `resource.data` directly without `get()` or `exists()`.

## Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `get(/workspaces/ws1/entities/ENT-001)` with `auth = null`.
2. **Unverified Email Write**: `create(/workspaces/ws1)` with `auth.token.email_verified = false`.
3. **Identity Spoofing on Workspace Create**: `create(/workspaces/ws1)` where `ownerUid != request.auth.uid`.
4. **Shadow Ghost Field Injection**: `create(/workspaces/ws1/entities/ENT-001)` containing extra field `isAdminApproved: true`.
5. **Path ID Poisoning**: `get(/workspaces/ws1/entities/bad..id$1500chars)` violating `^[a-zA-Z0-9_\-]+$` and length <= 128.
6. **Client Timestamp Forgery**: `update(/workspaces/ws1/entities/ENT-001)` setting `updatedAt` to a client clock timestamp instead of `request.time`.
7. **Immutable Owner Tampering**: `update(/workspaces/ws1/entities/ENT-001)` modifying `ownerUid` or `createdAt`.
8. **Unbounded Array Exhaustion**: `update(/workspaces/ws1)` setting `allowedEmails` with > 10 entries.
9. **Value Type Poisoning**: `update(/workspaces/ws1/entities/ENT-001)` setting `monthlyBudgetUsd` to `"unlimited"`.
10. **Terminal State Bypass**: `update(/workspaces/ws1/stageGateRequests/SGR-104)` after `status == 'Approved'` by non-admin partner.
11. **Audit Log Tampering**: `update` or `delete` on `/workspaces/ws1/auditEvents/AUD-901`.
12. **Cross-Tenant PII Read**: `get(/users/otherUid)` or `list(/workspaces/ws1/entities)` where requester is neither `ownerUid` nor in `allowedEmails`.
