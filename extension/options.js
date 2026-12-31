'use strict';
const $ = (id) => document.getElementById(id);
const api = globalThis.browser || globalThis.chrome;
const core = globalThis.RGuardCore;

function readForm() {
  return {
    minLength: Number($('min-length').value),
    maxLength: Number($('max-length').value),
    defaultLength: Number($('default-length').value),
    lowercase: $('lowercase').checked,
    uppercase: $('uppercase').checked,
    digits: $('digits').checked,
    symbols: $('symbols').checked,
    allowRepeats: $('allow-repeats').checked,
    maxRepeats: Number($('max-repeats').value),
    excludedChars: $('excluded-chars').value
  };
}

function updateRepeatControls() {
  const enabled = $('allow-repeats').checked;
  $('max-repeats').disabled = !enabled;
  $('max-repeats-wrap').style.opacity = enabled ? '1' : '.55';
  if (!enabled) $('max-repeats').value = '1';
}

function updateAlphabetInfo() {
  const size = core.getAlphabetSize({
    lowercase: $('lowercase').checked,
    uppercase: $('uppercase').checked,
    digits: $('digits').checked,
    symbols: $('symbols').checked,
    excludedChars: $('excluded-chars').value
  });
  $('alphabet-info').textContent = `${size} caractères différents disponibles avec cette sélection.`;
}

function populate(settings) {
  for (const key of ['lowercase', 'uppercase', 'digits', 'symbols', 'allowRepeats']) {
    $(key === 'allowRepeats' ? 'allow-repeats' : key).checked = settings[key];
  }
  $('min-length').value = String(settings.minLength);
  $('max-length').value = String(settings.maxLength);
  $('default-length').value = String(settings.defaultLength);
  $('max-repeats').value = String(settings.maxRepeats);
  $('excluded-chars').value = settings.excludedChars;
  $('min-length').max = String(core.MAX_LENGTH);
  $('max-length').min = String(settings.minLength);
  $('default-length').min = String(settings.minLength);
  $('default-length').max = String(settings.maxLength);
  $('max-repeats').max = String(settings.maxLength);
  updateRepeatControls();
  updateAlphabetInfo();
}

async function loadSettings() {
  try {
    const stored = await api.storage.local.get('rguardSettings');
    populate(core.normalizeSettings(stored.rguardSettings || {}));
  } catch (error) {
    populate(core.normalizeSettings({}));
    $('save-status').textContent = `Impossible de lire les paramètres : ${error.message || 'erreur du navigateur'}`;
  }
}

$('allow-repeats').addEventListener('change', updateRepeatControls);
for (const id of ['lowercase', 'uppercase', 'digits', 'symbols']) {
  $(id).addEventListener('change', updateAlphabetInfo);
}
$('excluded-chars').addEventListener('input', updateAlphabetInfo);
$('min-length').addEventListener('change', () => {
  const minimum = Number($('min-length').value);
  $('max-length').min = String(minimum);
  $('default-length').min = String(minimum);
  if (Number($('max-length').value) < minimum) $('max-length').value = String(minimum);
  if (Number($('default-length').value) < minimum) $('default-length').value = String(minimum);
});
$('max-length').addEventListener('change', () => {
  const maximum = Number($('max-length').value);
  $('default-length').max = String(maximum);
  $('max-repeats').max = String(maximum);
  if (Number($('default-length').value) > maximum) $('default-length').value = String(maximum);
  if (Number($('max-repeats').value) > maximum) $('max-repeats').value = String(maximum);
});

$('settings-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const raw = readForm();
  if (![raw.minLength, raw.maxLength, raw.defaultLength].every(Number.isInteger) ||
      raw.minLength < core.MIN_LENGTH || raw.maxLength > core.MAX_LENGTH ||
      raw.minLength > raw.maxLength || raw.defaultLength < raw.minLength || raw.defaultLength > raw.maxLength) {
    $('save-status').textContent = `Vérifie les longueurs : minimum ${core.MIN_LENGTH}, maximum ${core.MAX_LENGTH}, et valeur par défaut comprise entre les deux.`;
    return;
  }
  if (![raw.lowercase, raw.uppercase, raw.digits, raw.symbols].some(Boolean)) {
    $('save-status').textContent = 'Active au moins une catégorie de caractères.';
    return;
  }
  if (raw.allowRepeats && (!Number.isInteger(raw.maxRepeats) || raw.maxRepeats < 1 || raw.maxRepeats > raw.maxLength)) {
    $('save-status').textContent = 'La limite de répétition doit être comprise entre 1 et la longueur maximale.';
    return;
  }

  const settings = core.normalizeSettings(raw);
  const alphabetSize = core.getAlphabetSize(settings);
  const repeatLimit = settings.allowRepeats ? settings.maxRepeats : 1;
  if (!alphabetSize) {
    $('save-status').textContent = 'Les exclusions ont supprimé tous les caractères disponibles.';
    return;
  }
  if (settings.defaultLength > alphabetSize * repeatLimit) {
    $('save-status').textContent = `La longueur par défaut est impossible : capacité actuelle ${alphabetSize * repeatLimit} caractères. Augmente la répétition ou ajoute des caractères.`;
    return;
  }

  try {
    await api.storage.local.set({ rguardSettings: settings });
    $('save-status').textContent = 'Paramètres enregistrés localement. Ils seront appliqués aux prochaines générations.';
  } catch (error) {
    $('save-status').textContent = `Enregistrement impossible : ${error.message || 'erreur du navigateur'}`;
  }
});

$('reset-settings').addEventListener('click', async () => {
  const defaults = core.normalizeSettings({});
  populate(defaults);
  try {
    await api.storage.local.set({ rguardSettings: defaults });
    $('save-status').textContent = 'Réglages par défaut restaurés.';
  } catch (error) {
    $('save-status').textContent = `Réinitialisation impossible : ${error.message || 'erreur du navigateur'}`;
  }
});

loadSettings();
