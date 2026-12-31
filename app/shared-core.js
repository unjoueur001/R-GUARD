/* R-GUARD core: Web Crypto only. No Math.random(), networking or password persistence. */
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
  const DEFAULT_SETTINGS = Object.freeze({
    minLength: MIN_LENGTH,
    maxLength: MAX_LENGTH,
    defaultLength: 24,
    lowercase: true,
    uppercase: true,
    digits: true,
    symbols: true,
    allowRepeats: true,
    maxRepeats: MAX_LENGTH,
    excludedChars: ''
  });

  function clampInteger(value, fallback, min, max) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, Math.round(parsed)));
  }

  function normalizeSettings(raw = {}) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const minLength = clampInteger(source.minLength, DEFAULT_SETTINGS.minLength, MIN_LENGTH, MAX_LENGTH);
    const maxLength = clampInteger(source.maxLength, DEFAULT_SETTINGS.maxLength, minLength, MAX_LENGTH);
    const defaultLength = clampInteger(source.defaultLength, DEFAULT_SETTINGS.defaultLength, minLength, maxLength);
    const allowRepeats = source.allowRepeats !== false;
    const maxRepeats = allowRepeats
      ? clampInteger(source.maxRepeats, maxLength, 1, maxLength)
      : 1;
    return Object.freeze({
      minLength,
      maxLength,
      defaultLength,
      lowercase: source.lowercase !== false,
      uppercase: source.uppercase !== false,
      digits: source.digits !== false,
      symbols: source.symbols !== false,
      allowRepeats,
      maxRepeats,
      excludedChars: String(source.excludedChars || '').slice(0, 64)
    });
  }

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

  function selectedGroups(options) {
    const excluded = new Set(Array.from(String(options.excludedChars || '')));
    return Object.keys(GROUPS)
      .filter((key) => Boolean(options[key]))
      .map((key) => ({ key, chars: Array.from(GROUPS[key]).filter((char) => !excluded.has(char)) }));
  }

  function getAlphabetSize(options = {}) {
    const normalized = { ...DEFAULT_SETTINGS, ...options };
    return new Set(selectedGroups(normalized).flatMap((group) => group.chars)).size;
  }

  function generatePassword(options = {}) {
    const config = { ...DEFAULT_SETTINGS, ...options };
    const selected = selectedGroups(config);
    if (!selected.length) throw new Error('Activez au moins une catégorie de caractères.');
    const emptyGroup = selected.find((group) => group.chars.length === 0);
    if (emptyGroup) throw new Error('Les caractères exclus ont supprimé toute la catégorie sélectionnée.');

    const size = Number(config.length ?? config.defaultLength);
    const minLength = clampInteger(config.minLength, MIN_LENGTH, MIN_LENGTH, MAX_LENGTH);
    const maxLength = clampInteger(config.maxLength, MAX_LENGTH, minLength, MAX_LENGTH);
    if (!Number.isInteger(size) || size < minLength || size > maxLength) {
      throw new RangeError(`La longueur doit être comprise entre ${minLength} et ${maxLength} caractères.`);
    }

    const alphabet = [...new Set(selected.flatMap((group) => group.chars))];
    const allowRepeats = config.allowRepeats !== false;
    const maxRepeats = allowRepeats
      ? clampInteger(config.maxRepeats, maxLength, 1, maxLength)
      : 1;
    if (alphabet.length * maxRepeats < size) {
      throw new RangeError(`Impossible avec ces réglages : ${size} caractères demandés, mais seulement ${alphabet.length * maxRepeats} positions possibles. Autorisez davantage de répétitions ou ajoutez des caractères.`);
    }
    if (size < selected.length) {
      throw new RangeError('La longueur est trop courte pour inclure chaque catégorie sélectionnée.');
    }

    const output = [];
    const counts = new Map();
    for (const group of selected) {
      const char = group.chars[secureIndex(group.chars.length)];
      output.push(char);
      counts.set(char, (counts.get(char) || 0) + 1);
    }

    while (output.length < size) {
      const available = alphabet.filter((char) => (counts.get(char) || 0) < maxRepeats);
      if (!available.length) throw new Error('Limite de répétition atteinte. Modifiez les réglages.');
      const char = available[secureIndex(available.length)];
      output.push(char);
      counts.set(char, (counts.get(char) || 0) + 1);
    }

    for (let i = output.length - 1; i > 0; i--) {
      const j = secureIndex(i + 1);
      [output[i], output[j]] = [output[j], output[i]];
    }
    return output.join('');
  }

  globalThis.RGuardCore = Object.freeze({
    generatePassword,
    normalizeSettings,
    getAlphabetSize,
    DEFAULT_SETTINGS,
    MIN_LENGTH,
    MAX_LENGTH
  });
})();
