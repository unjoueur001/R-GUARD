/* R-GUARD Core
 * Small, reusable password generator for browser-based JavaScript projects.
 * Requires Web Crypto. No network access, storage, UI, or browser-extension APIs.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RGuardCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const GROUPS = Object.freeze({
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%&*+-_=.?'
  });

  function randomIndex(max, cryptoProvider) {
    if (!Number.isSafeInteger(max) || max < 1 || max > 0x100000000) {
      throw new RangeError('Invalid character-set size.');
    }
    const cryptoApi = cryptoProvider || globalThis.crypto;
    if (!cryptoApi || typeof cryptoApi.getRandomValues !== 'function') {
      throw new Error('Web Crypto is required. No insecure random fallback is provided.');
    }
    const range = 0x100000000;
    const limit = Math.floor(range / max) * max;
    const word = new Uint32Array(1);
    let sample;
    do {
      cryptoApi.getRandomValues(word);
      sample = word[0];
    } while (sample >= limit);
    return sample % max;
  }

  function generatePassword(options) {
    const config = options || {};
    const length = config.length === undefined ? 20 : Number(config.length);
    if (!Number.isInteger(length) || length < 8 || length > 512) {
      throw new RangeError('Password length must be between 8 and 512 characters.');
    }

    const enabled = Object.keys(GROUPS).filter((name) => config[name] !== false);
    if (enabled.length === 0) throw new Error('Enable at least one character group.');
    if (length < enabled.length) throw new RangeError('Length is too short to include every selected group.');

    const alphabet = [...new Set(enabled.flatMap((name) => [...GROUPS[name]]))];
    const output = enabled.map((name) => {
      const chars = [...GROUPS[name]];
      return chars[randomIndex(chars.length, config.crypto)];
    });

    while (output.length < length) output.push(alphabet[randomIndex(alphabet.length, config.crypto)]);

    for (let i = output.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1, config.crypto);
      [output[i], output[j]] = [output[j], output[i]];
    }
    return output.join('');
  }

  return Object.freeze({ generatePassword, GROUPS, MIN_LENGTH: 8, MAX_LENGTH: 512 });
});
