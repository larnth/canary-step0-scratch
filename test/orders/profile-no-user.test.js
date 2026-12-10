import test from 'node:test';
import assert from 'node:assert/strict';
import { profileResponse } from '../../src/orders/profile.js';

test('answers 401 when there is no signed-in user', () => {
  let res;
  try { res = profileResponse({ user: undefined }); } catch (e) { assert.fail(`threw ${e.message}`); }
  assert.equal(res.status, 401);
});
