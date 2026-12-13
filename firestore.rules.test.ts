/**
 * Verification suite for SPERA Firestore Security Rules (Dirty Dozen Adversarial Payloads)
 * Run against Firebase Emulator Suite when testing locally.
 */
export interface DirtyPayloadSpec {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update';
  expectedOutcome: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_SPECS: DirtyPayloadSpec[] = [
  {
    id: 1,
    name: 'Unauthenticated read on user profile',
    collectionPath: '/users/userA',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user PII read on another user profile',
    collectionPath: '/users/userB',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified email write blocked',
    collectionPath: '/conversations/conv1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on user profile',
    collectionPath: '/users/userA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { uid: 'userA', isAdmin: true },
  },
  {
    id: 5,
    name: 'Identity spoofing on conversation create',
    collectionPath: '/conversations/conv2',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { ownerId: 'userB', title: 'Spoofed' },
  },
  {
    id: 6,
    name: 'ID poisoning with invalid characters',
    collectionPath: '/conversations/bad$id',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphan message write without parent conversation',
    collectionPath: '/conversations/nonexistent/messages/msg1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-tenant message injection',
    collectionPath: '/conversations/userBConv/messages/msg2',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client-forged timestamp',
    collectionPath: '/conversations/conv3',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 10,
    name: 'Owner mutation on conversation update',
    collectionPath: '/conversations/conv1',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { ownerId: 'userB' },
  },
  {
    id: 11,
    name: 'Oversized evidencePoints list (> 12)',
    collectionPath: '/reports/rep1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unscoped list query on reports without owner filter',
    collectionPath: '/reports',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
