const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
globalThis.crypto = webcrypto;
const core = require('../rguard-core/rguard-core.js');

test('R-GUARD Core creates a password of the requested length', () => {
  const value = core.generatePassword({ length: 32 });
  assert.equal(value.length, 32);
});

test('R-GUARD Core includes every enabled character group', () => {
  const value = core.generatePassword({ length: 32, lowercase: true, uppercase: true, numbers: true, symbols: true });
  assert.match(value, /[a-z]/);
  assert.match(value, /[A-Z]/);
  assert.match(value, /[0-9]/);
  assert.match(value, /[!@#$%&*+\-_=.?]/);
});

test('R-GUARD Core can disable character groups', () => {
  const value = core.generatePassword({ length: 20, lowercase: true, uppercase: false, numbers: false, symbols: false });
  assert.match(value, /^[a-z]+$/);
});

test('R-GUARD Core rejects invalid lengths and empty alphabets', () => {
  assert.throws(() => core.generatePassword({ length: 7 }), /8 and 512/);
  assert.throws(() => core.generatePassword({ lowercase: false, uppercase: false, numbers: false, symbols: false }), /at least one/);
});

test('R-GUARD Core does not silently fall back when Web Crypto is unavailable', () => {
  assert.throws(() => core.generatePassword({ length: 12, crypto: null }), /Web Crypto is required/);
});
