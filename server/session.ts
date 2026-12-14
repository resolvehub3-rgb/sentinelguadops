import crypto from 'node:crypto';
import type { UserRole } from '../src/types/guardops';

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface PersistedSessionRecord {
  sid: string;
  userId: string;
  role: UserRole;
  createdAt: number;
  expiresAt: number;
}

export interface SignedSessionPayload {
  sid: string;
  userId: string;
  role: UserRole;
  iat: number;
  exp: number;
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromBase64Url(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

function computeHmacSignature(encodedPayload: string, secret: string): string {
  return toBase64Url(
    crypto.createHmac('sha256', secret).update(encodedPayload).digest(),
  );
}

export function createSignedSessionToken(
  payload: SignedSessionPayload,
  secret: string,
): string {
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signature = computeHmacSignature(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export function verifySignedSessionToken(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
): SignedSessionPayload | null {
  if (!token || !secret) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig || providedSig.includes('.')) return null;

  const expectedSig = computeHmacSignature(encodedPayload, secret);
  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(fromBase64Url(encodedPayload).toString('utf8')) as Partial<SignedSessionPayload>;
    if (
      typeof parsed.sid !== 'string' ||
      !parsed.sid ||
      typeof parsed.userId !== 'string' ||
      !parsed.userId ||
      typeof parsed.role !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp <= nowMs) return null;
    return parsed as SignedSessionPayload;
  } catch {
    return null;
  }
}

export function pruneExpiredSessions(
  sessionsRecord: Record<string, PersistedSessionRecord> | undefined,
  nowMs: number = Date.now(),
): Record<string, PersistedSessionRecord> {
  const cleaned: Record<string, PersistedSessionRecord> = {};
  if (!sessionsRecord) return cleaned;
  for (const [key, sess] of Object.entries(sessionsRecord)) {
    if (sess && typeof sess.expiresAt === 'number' && sess.expiresAt > nowMs) {
      cleaned[key] = sess;
    }
  }
  return cleaned;
}

export function pruneRevokedSessionIds(
  revoked: Record<string, number> | undefined,
  nowMs: number = Date.now(),
): Record<string, number> {
  const cleaned: Record<string, number> = {};
  if (!revoked) return cleaned;
  for (const [sid, expiresAt] of Object.entries(revoked)) {
    if (typeof expiresAt === 'number' && expiresAt > nowMs) {
      cleaned[sid] = expiresAt;
    }
  }
  return cleaned;
}
