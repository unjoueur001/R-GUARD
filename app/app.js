'use strict';
const $ = (id) => document.getElementById(id);
const MIN_LENGTH = 8;
const MAX_LENGTH = 512;
const core = globalThis.RGuardCore;

function setLength(value, source) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return;
  const normalized = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(parsed)));
  $('length').value = String(normalized);
  $('length-number').value = String(normalized);
  if (source === 'number') $('length-number').setCustomValidity('');
}
$('length').addEventListener('input', () => setLength($('length').value, 'range'));
$('length-number').addEventListener('change', () => setLength($('length-number').value, 'number'));
$('length-number').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') { event.preventDefault(); setLength($('length-number').value, 'number'); }
});

$('generate-password').addEventListener('click', () => {
  try {
    if (!core) throw new Error('Moteur R-GUARD introuvable. Vérifiez que shared-core.js est présent.');
    const password = core.generatePassword({
      length: Number($('length-number').value),
      lowercase: $('lowercase').checked,
      uppercase: $('uppercase').checked,
      digits: $('digits').checked,
      symbols: $('symbols').checked
    });
    $('password-output').value = password;
    $('result-state').textContent = `${password.length} caractères générés`;
    $('password-message').textContent = 'Créé localement. R-GUARD ne conserve pas ce mot de passe.';
    $('copy-password').disabled = false;
  } catch (error) {
    $('password-message').textContent = error.message || 'Génération impossible.';
  }
});

$('copy-password').addEventListener('click', async () => {
  const value = $('password-output').value;
  if (!value) return;
  try {
    await navigator.clipboard.writeText(value);
    $('password-message').textContent = 'Mot de passe copié dans le presse-papiers.';
  } catch {
    $('password-message').textContent = 'Copie impossible ici. Sélectionnez le résultat pour le copier manuellement.';
  }
});
