// API key auth middleware. Implements REQ-a1b2-01, REQ-a1b2-03.
import { timingSafeEqual } from 'node:crypto';
import { hashKey, findActiveByHash } from '../models/api-key.js';

const constantTimeEqual = (a, b) => {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb); // REQ-a1b2-03: no timing leak
};

export function apiKeyAuth(store) {
  return (req, res, next) => {
    const presented = req.headers['x-api-key'];
    if (!presented) return res.status(401).json({ error: 'missing api key' }); // REQ-a1b2-01
    const hash = hashKey(presented);
    const key = findActiveByHash(store, hash);
    // never log the raw key (REQ-a1b2-03)
    if (!key || !constantTimeEqual(key.hash, hash)) {
      return res.status(401).json({ error: 'invalid api key' });
    }
    req.apiKey = { id: key.id, label: key.label };
    return next();
  };
}
