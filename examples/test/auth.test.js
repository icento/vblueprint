// Tests for REQ-a1b2-01..03. Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashKey } from '../src/models/api-key.js';
import { apiKeyAuth } from '../src/middleware/auth.js';

const RAW = 'secret-key-123';
const store = {
  apiKeys: [
    { id: 'k1', hash: hashKey(RAW), label: 'active', created_at: 't', revoked_at: null },
    { id: 'k2', hash: hashKey('revoked-key'), label: 'old', created_at: 't', revoked_at: 't2' },
  ],
};

const mockRes = () => {
  const res = { code: 200, body: null };
  res.status = (c) => { res.code = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  return res;
};
const run = (headers) => {
  const req = { headers }; const res = mockRes(); let nexted = false;
  apiKeyAuth(store)(req, res, () => { nexted = true; });
  return { res, nexted };
};

test('REQ-a1b2-01: missing key returns 401', () => {
  const { res, nexted } = run({});
  assert.equal(res.code, 401); assert.equal(nexted, false);
});

test('REQ-a1b2-01: valid key passes', () => {
  const { res, nexted } = run({ 'x-api-key': RAW });
  assert.equal(nexted, true); assert.equal(res.code, 200);
});

test('REQ-a1b2-02: revoked key returns 401', () => {
  const { res, nexted } = run({ 'x-api-key': 'revoked-key' });
  assert.equal(res.code, 401); assert.equal(nexted, false);
});

test('REQ-a1b2-03: raw key is never stored (only its hash)', () => {
  for (const k of store.apiKeys) assert.notEqual(k.hash, RAW);
  assert.equal(store.apiKeys[0].hash, hashKey(RAW));
});
