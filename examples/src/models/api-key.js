// DM-api-key read path. Implements REQ-a1b2-01, REQ-a1b2-02.
import { createHash } from 'node:crypto';

export const hashKey = (raw) => createHash('sha256').update(raw).digest('hex');

// Returns the matching key only if it exists and is not revoked, else null.
export function findActiveByHash(store, hash) {
  const key = store.apiKeys.find((k) => k.hash === hash);
  if (!key || key.revoked_at) return null; // REQ-a1b2-02: revoked keys never authenticate
  return key;
}
