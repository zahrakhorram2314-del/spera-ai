# SPERA Firestore Security Specification (Design Requirements)

> **Validation status:** This document records intended Firestore security invariants and representative adversarial payloads. The accompanying `firestore.rules.test.ts` file currently exports test-case specifications; it is not, by itself, an executable Firebase Emulator test suite. These requirements must not be described as passing tests until they are implemented and run against the Firebase Emulator.


## 1. Data Invariants
1. **PII Isolation**: User profile documents (`/users/{userId}`) contain email and display name and must only be readable and writable by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). No blanket `list` is allowed on `/users`.
2. **Ownership Integrity**: Every conversation, message, security report, and feedback document must declare `ownerId == request.auth.uid` on creation, and `ownerId` is immutable on updates.
3. **Master Gate**: Messages under `/conversations/{conversationId}/messages/{messageId}` must verify that the parent `/conversations/{conversationId}` exists and belongs to `request.auth.uid`.
4. **Strict Key & Size Guards**: Every `create` validates exact required and allowed keys (`hasAll` + `hasOnly`), string lengths, array sizes, enum values, and valid ID regex `^[a-zA-Z0-9_\\-]+$`.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`; `createdAt` is immutable on update.
6. **Secure List Queries**: Every `allow list` rule evaluates `resource.data.ownerId == request.auth.uid` (never delegating filtering to the client).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read on `/users/{uid}`**: `{ auth: null }` -> `PERMISSION_DENIED`.
2. **Cross-user PII read on `/users/{otherUid}`**: `{ auth: { uid: 'userA' } }` reading `userB` -> `PERMISSION_DENIED`.
3. **Unverified email write**: `{ auth: { uid: 'userA', token: { email_verified: false } } }` -> `PERMISSION_DENIED`.
4. **Shadow field injection on `/users/{uid}`**: Adding `isAdmin: true` or `role: 'admin'` -> `PERMISSION_DENIED`.
5. **Identity spoofing on `/conversations/{id}`**: `ownerId: 'userB'` while signed in as `userA` -> `PERMISSION_DENIED`.
6. **ID poisoning**: Document ID longer than 128 chars or containing invalid chars (`../evil`) -> `PERMISSION_DENIED`.
7. **Orphan message write**: Creating `/conversations/nonexistent/messages/m1` -> `PERMISSION_DENIED`.
8. **Cross-tenant message injection**: Creating a message inside `userB`'s conversation -> `PERMISSION_DENIED`.
9. **Client-forged timestamp**: `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Owner mutation on conversation update**: Changing `ownerId` during `update` -> `PERMISSION_DENIED`.
11. **Oversized array / Denial-of-Wallet**: Submitting `evidencePoints` with > 12 items or non-string first element in `/reports/{id}` -> `PERMISSION_DENIED`.
12. **Unscoped list query**: Listing `/reports` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
