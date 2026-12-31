/* R-GUARD core: Web Crypto only. No Math.random(), networking or persistence. */
(() => {
  'use strict';
  const GROUPS = Object.freeze({
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%&*+-_=.?'
  });
  const MIN_LENGTH = 8;
  const MAX_LENGTH = 512;

  function secureIndex(max) {
    const space = 0x100000000;
    if (!Number.isSafeInteger(max) || max < 1 || max > space) {
      throw new RangeError('Taille de jeu de caractères invalide.');
    }
    if (!globalThis.crypto?.getRandomValues) throw new Error('Web Crypto API indisponible.');
    const limit = Math.floor(space / max) * max;
    const word = new Uint32Array(1);
    let sample;
    do {
      globalThis.crypto.getRandomValues(word);
      sample = word[0];
    } while (sample >= limit);
    return sample % max;
  }

  function generatePassword({ length = 24, lowercase = true, uppercase = true, digits = true, symbols = true } = {}) {
    const options = { lowercase, uppercase, digits, symbols };
    const selected = Object.keys(GROUPS).filter((key) => Boolean(options[key]));
    if (!selected.length) throw new Error('Activez au moins une catégorie de caractères.');
    const size = Number(length);
    if (!Number.isInteger(size) || size < MIN_LENGTH || size > MAX_LENGTH) {
      throw new RangeError(`La longueur doit être comprise entre ${MIN_LENGTH} et ${MAX_LENGTH} caractères.`);
    }
    if (size < selected.length) throw new RangeError('La longueur est trop courte pour les catégories choisies.');

    const alphabet = [...new Set(selected.map((key) => GROUPS[key]).join(''))].join('');
    const output = selected.map((key) => GROUPS[key][secureIndex(GROUPS[key].length)]);
    while (output.length < size) output.push(alphabet[secureIndex(alphabet.length)]);
    for (let i = output.length - 1; i > 0; i--) {
      const j = secureIndex(i + 1);
      [output[i], output[j]] = [output[j], output[i]];
    }
    return output.join('');
  }

  globalThis.RGuardCore = Object.freeze({ generatePassword, MIN_LENGTH, MAX_LENGTH });
})();
