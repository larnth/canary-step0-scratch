import test from 'node:test';
import assert from 'node:assert/strict';
import { profileResponse } from '../../src/orders/profile.js';

test('answers 401 when no user is signed in', () => {
  let res;
  assert.doesNotThrow(() => { res = profileResponse({}); });
  assert.equal(res.status, 401);
});
