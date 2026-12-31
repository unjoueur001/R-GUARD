'use strict';
const $ = (id) => document.getElementById(id);
const api = globalThis.browser || globalThis.chrome;
const HELPER_ID = 'rguard-password-helper';
const MIN_LENGTH = 8;
const MAX_LENGTH = 512;
let activeTab = null;
let activeOriginPattern = null;

function setLength(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return;
  const normalized = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(parsed)));
  $('length').value = String(normalized);
  $('length-number').value = String(normalized);
}
$('length').addEventListener('input', () => setLength($('length').value));
$('length-number').addEventListener('change', () => setLength($('length-number').value));
$('length-number').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') { event.preventDefault(); setLength($('length-number').value); }
});

$('generate-password').addEventListener('click', () => {
  try {
    const core = globalThis.RGuardCore;
    if (!core) throw new Error('Moteur R-GUARD introuvable. Rechargez l’extension.');
    const password = core.generatePassword({
      length: Number($('length-number').value),
      lowercase: $('lowercase').checked,
      uppercase: $('uppercase').checked,
      digits: $('digits').checked,
      symbols: $('symbols').checked
    });
    $('password-output').value = password;
    $('result-state').textContent = `${password.length} caractères`;
    $('password-message').textContent = 'Créé localement. R-GUARD ne le conserve pas.';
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
    $('password-message').textContent = 'Copie impossible ici. Sélectionnez le résultat manuellement.';
  }
});

async function getRegistered() {
  try { return await api.scripting.getRegisteredContentScripts({ ids: [HELPER_ID] }); }
  catch { return []; }
}

async function loadActiveTab() {
  try {
    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    activeTab = tabs && tabs[0] ? tabs[0] : null;
    if (!activeTab?.url) throw new Error('Onglet inaccessible');
    const url = new URL(activeTab.url);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Ouvrez un site web en HTTP ou HTTPS.');
    activeOriginPattern = `${url.origin}/*`;
    $('site-name').textContent = `Site actuel : ${url.hostname}`;
    const granted = await api.permissions.contains({ origins: [activeOriginPattern] });
    $('assistant-message').textContent = granted ? 'Assistant autorisé sur ce site.' : 'Autorisation demandée uniquement pour ce site.';
    $('enable-assistant').disabled = granted;
    $('disable-assistant').disabled = !granted;
  } catch (error) {
    activeTab = null;
    activeOriginPattern = null;
    $('site-name').textContent = error.message || 'Impossible de reconnaître ce site.';
    $('enable-assistant').disabled = true;
    $('disable-assistant').disabled = true;
  }
}

$('enable-assistant').addEventListener('click', async () => {
  if (!activeTab?.id || !activeOriginPattern) return;
  try {
    const granted = await api.permissions.request({ origins: [activeOriginPattern] });
    if (!granted) {
      $('assistant-message').textContent = 'Autorisation refusée. Aucun accès au site ajouté.';
      return;
    }
    const existing = await getRegistered();
    const matches = [...new Set([...(existing[0]?.matches || []), activeOriginPattern])];
    if (existing.length) {
      await api.scripting.updateContentScripts([{ id: HELPER_ID, matches, js: ['shared-core.js', 'content-script.js'], runAt: 'document_idle', persistAcrossSessions: true }]);
    } else {
      await api.scripting.registerContentScripts([{ id: HELPER_ID, matches, js: ['shared-core.js', 'content-script.js'], runAt: 'document_idle', persistAcrossSessions: true }]);
    }
    await api.scripting.executeScript({ target: { tabId: activeTab.id }, files: ['shared-core.js', 'content-script.js'] });
    $('assistant-message').textContent = 'Activé. Le bouton R-GUARD apparaîtra dans les champs de nouveau mot de passe.';
    $('enable-assistant').disabled = true;
    $('disable-assistant').disabled = false;
  } catch (error) {
    $('assistant-message').textContent = `Activation impossible : ${error.message || 'erreur du navigateur'}`;
  }
});

$('disable-assistant').addEventListener('click', async () => {
  if (!activeOriginPattern) return;
  try {
    const existing = await getRegistered();
    if (existing.length) {
      const matches = existing[0].matches.filter((match) => match !== activeOriginPattern);
      if (matches.length) await api.scripting.updateContentScripts([{ id: HELPER_ID, matches }]);
      else await api.scripting.unregisterContentScripts({ ids: [HELPER_ID] });
    }
    await api.permissions.remove({ origins: [activeOriginPattern] });
    $('assistant-message').textContent = 'Désactivé pour ce site. Rechargez l’onglet pour retirer le bouton déjà affiché.';
    $('enable-assistant').disabled = false;
    $('disable-assistant').disabled = true;
  } catch (error) {
    $('assistant-message').textContent = `Désactivation impossible : ${error.message || 'erreur du navigateur'}`;
  }
});

loadActiveTab();
