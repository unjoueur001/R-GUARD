const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
globalThis.crypto = webcrypto;
require('../extension/shared-core.js');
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


test('settings normalize length range and repetition defaults', () => {
  const settings = core.normalizeSettings({ minLength: 12, maxLength: 80, defaultLength: 32, maxRepeats: 4 });
  assert.equal(settings.minLength, 12);
  assert.equal(settings.maxLength, 80);
  assert.equal(settings.defaultLength, 32);
  assert.equal(settings.maxRepeats, 4);
});

test('excluded characters never appear in the generated password', () => {
  const value = core.generatePassword({ length: 40, excludedChars: 'aA0!' });
  assert.doesNotMatch(value, /[aA0!]/);
});

test('per-character repetition limit is respected', () => {
  const value = core.generatePassword({ length: 50, lowercase: true, uppercase: false, digits: false, symbols: false, maxRepeats: 3 });
  for (const char of new Set(value)) {
    assert.ok([...value].filter((item) => item === char).length <= 3);
  }
});

test('no-repeat mode generates unique characters', () => {
  const value = core.generatePassword({ length: 20, lowercase: true, uppercase: false, digits: false, symbols: false, allowRepeats: false });
  assert.equal(new Set(value).size, value.length);
});

test('generator rejects impossible repetition and alphabet constraints', () => {
  assert.throws(() => core.generatePassword({ length: 30, lowercase: true, uppercase: false, digits: false, symbols: false, allowRepeats: false }), /Impossible/);
});
