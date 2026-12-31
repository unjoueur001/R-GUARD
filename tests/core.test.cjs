const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
globalThis.crypto = webcrypto;
require('../app/shared-core.js');
const core = globalThis.RGuardCore;

test('password generator respects requested length and character classes', () => {
  const value = core.generatePassword({ length: 32, lowercase: true, uppercase: true, digits: true, symbols: true });
  assert.equal(value.length, 32);
  assert.match(value, /[a-z]/);
  assert.match(value, /[A-Z]/);
  assert.match(value, /[0-9]/);
  assert.match(value, /[!@#$%&*+\-_=.?]/);
});

test('password generator supports the new 512-character maximum', () => {
  const value = core.generatePassword({ length: 512 });
  assert.equal(value.length, 512);
});

test('password generator rejects lengths outside 8 to 512', () => {
  assert.throws(() => core.generatePassword({ length: 7 }), /8 et 512/);
  assert.throws(() => core.generatePassword({ length: 513 }), /8 et 512/);
});

test('password generator rejects empty character selection', () => {
  assert.throws(() => core.generatePassword({ lowercase: false, uppercase: false, digits: false, symbols: false }), /Activez/);
});
