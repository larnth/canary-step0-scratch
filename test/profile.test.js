'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { profileResponse } = require('../src/profile');

test('greets a signed-in user', () => {
  assert.deepEqual(profileResponse({ user: { name: 'Ada' } }), { status: 200, body: { name: 'Ada', greeting: 'Hello, Ada' } });
});
