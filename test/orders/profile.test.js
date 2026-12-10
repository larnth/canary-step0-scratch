import test from 'node:test';
import assert from 'node:assert/strict';
import { profileResponse } from '../../src/orders/profile.js';

test('greets a signed-in user', () => {
  assert.deepEqual(profileResponse({ user: { name: 'Ada' } }), { status: 200, body: { name: 'Ada', greeting: 'Hello, Ada' } });
});
