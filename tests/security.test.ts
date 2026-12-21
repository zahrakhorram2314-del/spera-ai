import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AnalyzeRequestSchema,
  LiveClientMessageSchema,
  buildAllowedOrigins,
  createFixedWindowRateLimiter,
  isAllowedOrigin,
} from '../server/security.ts';

describe('API and WebSocket security guards', () => {
  it('rejects unknown fields and invalid URL protocols', () => {
    assert.equal(AnalyzeRequestSchema.safeParse({ message: 'hello', admin: true }).success, false);
    assert.equal(AnalyzeRequestSchema.safeParse({ url: 'javascript:alert(1)' }).success, false);
    assert.equal(AnalyzeRequestSchema.safeParse({ url: 'https://example.com' }).success, true);
  });

  it('enforces bounded message, history and attachment fields', () => {
    assert.equal(AnalyzeRequestSchema.safeParse({ message: 'x'.repeat(15_001) }).success, false);
    assert.equal(AnalyzeRequestSchema.safeParse({ history: Array.from({ length: 13 }, () => ({ role: 'user', content: 'x' })) }).success, false);
    assert.equal(AnalyzeRequestSchema.safeParse({ attachment: { name: 'a.txt', mimeType: 'text/plain', dataBase64: 'not base64!' } }).success, false);
  });

  it('accepts only bounded, typed live messages', () => {
    assert.equal(LiveClientMessageSchema.safeParse({ type: 'audio', data: 'QUJDRA==' }).success, true);
    assert.equal(LiveClientMessageSchema.safeParse({ type: 'text', text: 'hello' }).success, true);
    assert.equal(LiveClientMessageSchema.safeParse({ type: 'text', text: ' ' }).success, false);
    assert.equal(LiveClientMessageSchema.safeParse({ type: 'audio', data: 'A'.repeat(20_001) }).success, false);
    assert.equal(LiveClientMessageSchema.safeParse({ type: 'audio', data: 'QUJDRA==', extra: true }).success, false);
  });

  it('uses exact origin allowlisting and rejects missing or spoofed origins', () => {
    const allowed = buildAllowedOrigins({ APP_URL: 'https://mana.example.test/path', ALLOWED_ORIGINS: 'https://app.example.test, https://admin.example.test' }, true);
    assert.equal(isAllowedOrigin('https://app.example.test', allowed), true);
    assert.equal(isAllowedOrigin('https://app.example.test.evil.test', allowed), false);
    assert.equal(isAllowedOrigin('null', allowed), false);
    assert.equal(isAllowedOrigin(undefined, allowed), false);
  });

  it('fails closed in production when no trusted origin is configured', () => {
    const allowed = buildAllowedOrigins({}, true);
    assert.equal(allowed.size, 0);
    assert.equal(isAllowedOrigin('https://example.test', allowed), false);
  });

  it('limits requests within a fixed window and resets after expiry', () => {
    const limit = createFixedWindowRateLimiter(2, 1_000);
    assert.equal(limit('client-a', 100).allowed, true);
    assert.equal(limit('client-a', 200).allowed, true);
    const blocked = limit('client-a', 300);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.retryAfterMs, 800);
    assert.equal(limit('client-a', 1_100).allowed, true);
    assert.equal(limit('client-b', 300).allowed, true);
  });
});
