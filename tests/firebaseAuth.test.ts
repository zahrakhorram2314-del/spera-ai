import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { createLiveTicketStore, verifyFirebaseIdToken } from '../server/firebaseAuth.ts';

const projectId = 'mana-guard-test';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const certificate = publicKey.export({ type: 'spki', format: 'pem' }).toString();
const certificates = { 'test-key': certificate };
const now = 1_800_000_000;

function makeToken(overrides: Record<string, unknown> = {}) {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'test-key' })).toString('base64url');
  const claims = Buffer.from(JSON.stringify({
    aud: projectId,
    iss: `https://securetoken.google.com/${projectId}`,
    sub: 'user-123',
    user_id: 'user-123',
    iat: now - 60,
    auth_time: now - 120,
    exp: now + 3600,
    ...overrides,
  })).toString('base64url');
  const content = `${header}.${claims}`;
  return `${content}.${sign('RSA-SHA256', Buffer.from(content), privateKey).toString('base64url')}`;
}

describe('Firebase ID token verification', () => {
  it('accepts a correctly signed token for the configured Firebase project', () => {
    assert.deepEqual(verifyFirebaseIdToken(makeToken(), projectId, certificates, now), { uid: 'user-123' });
  });

  it('rejects a token signed with an unknown key id', () => {
    const token = makeToken();
    const [header, claims, signature] = token.split('.');
    const changedHeader = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'unknown' })).toString('base64url');
    assert.throws(() => verifyFirebaseIdToken(`${changedHeader}.${claims}.${signature}`, projectId, certificates, now));
  });

  it('rejects invalid signatures', () => {
    const token = makeToken();
    const parts = token.split('.');
    parts[2] = Buffer.from('not-a-signature').toString('base64url');
    assert.throws(() => verifyFirebaseIdToken(parts.join('.'), projectId, certificates, now));
  });

  it('rejects a token issued for another Firebase project', () => {
    assert.throws(() => verifyFirebaseIdToken(makeToken({ aud: 'other-project' }), projectId, certificates, now));
  });

  it('rejects expired tokens and future-issued tokens', () => {
    assert.throws(() => verifyFirebaseIdToken(makeToken({ exp: now - 1 }), projectId, certificates, now));
    assert.throws(() => verifyFirebaseIdToken(makeToken({ iat: now + 301 }), projectId, certificates, now));
  });
});

describe('single-use WebSocket tickets', () => {
  it('binds a ticket to its Firebase UID and consumes it once', () => {
    const store = createLiveTicketStore(30_000);
    const ticket = store.issue('user-123', 1000);
    assert.equal(store.consume(ticket, 1001), 'user-123');
    assert.equal(store.consume(ticket, 1002), null);
  });

  it('rejects expired tickets', () => {
    const store = createLiveTicketStore(100);
    const ticket = store.issue('user-123', 1000);
    assert.equal(store.consume(ticket, 1100), null);
    assert.equal(store.consume(ticket, 1101), null);
  });

  it('rejects malformed tickets', () => {
    const store = createLiveTicketStore();
    assert.equal(store.consume('not-a-ticket'), null);
  });
});
