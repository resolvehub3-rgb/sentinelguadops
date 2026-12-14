import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_TTL_MS,
  createSignedSessionToken,
  pruneExpiredSessions,
  pruneRevokedSessionIds,
  verifySignedSessionToken,
} from './session';

test('signed session tokens verify when valid and reject tampering, wrong secret, or expiry', () => {
  const secret = 'test-signing-secret-32-bytes-minimum';
  const now = new Date('2026-12-14T12:00:00.000Z').getTime();

  const token = createSignedSessionToken(
    {
      sid: 'sid-abc-123',
      userId: 'usr-admin-1',
      role: 'admin',
      iat: now,
      exp: now + SESSION_TTL_MS,
    },
    secret,
  );

  const verified = verifySignedSessionToken(token, secret, now + 10_000);
  assert.ok(verified);
  assert.equal(verified.sid, 'sid-abc-123');
  assert.equal(verified.userId, 'usr-admin-1');
  assert.equal(verified.role, 'admin');

  // Wrong secret rejects
  assert.equal(verifySignedSessionToken(token, 'other-secret', now + 10_000), null);

  // Expired token rejects
  assert.equal(verifySignedSessionToken(token, secret, now + SESSION_TTL_MS + 1), null);

  // Tampered payload rejects
  const [payload, sig] = token.split('.');
  const tamperedPayload = Buffer.from(
    JSON.stringify({
      sid: 'sid-abc-123',
      userId: 'usr-admin-2',
      role: 'admin',
      iat: now,
      exp: now + SESSION_TTL_MS,
    }),
  )
    .toString('base64url');
  assert.equal(verifySignedSessionToken(`${tamperedPayload}.${sig}`, secret, now + 1000), null);
  assert.notEqual(payload, tamperedPayload);
});

test('pruneExpiredSessions and pruneRevokedSessionIds remove expired entries only', () => {
  const now = 1_700_000_000_000;
  const cleanedSessions = pruneExpiredSessions(
    {
      active: {
        sid: 'active',
        userId: 'u1',
        role: 'admin',
        createdAt: now - 1000,
        expiresAt: now + 60_000,
      },
      stale: {
        sid: 'stale',
        userId: 'u2',
        role: 'company',
        createdAt: now - 10_000,
        expiresAt: now - 1,
      },
    },
    now,
  );
  assert.deepEqual(Object.keys(cleanedSessions), ['active']);

  const cleanedRevoked = pruneRevokedSessionIds(
    {
      sidKeep: now + 50_000,
      sidDrop: now - 10,
    },
    now,
  );
  assert.deepEqual(Object.keys(cleanedRevoked), ['sidKeep']);
});
