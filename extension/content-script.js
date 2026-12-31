(() => {
  'use strict';
  if (location.protocol !== 'https:') return;
  if (globalThis.__R_GUARD_CONTENT_SCRIPT_ACTIVE__) return;
  globalThis.__R_GUARD_CONTENT_SCRIPT_ACTIVE__ = true;

  const api = globalThis.browser || globalThis.chrome;
  let focusedField = null;
  let floatingHost = null;
  let shadow = null;

  function isPasswordField(node) {
    return location.protocol === 'https:' && node instanceof HTMLInputElement && node.type === 'password' && !node.disabled && !node.readOnly && node.getClientRects().length > 0;
  }

  function ensureWidget() {
    if (floatingHost) return;
    floatingHost = document.createElement('div');
    floatingHost.id = 'r-guard-password-helper-host';
    floatingHost.style.cssText = 'all:initial;position:fixed;z-index:2147483647;display:none;';
    shadow = floatingHost.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      .card{font:12px/1.4 system-ui,sans-serif;background:#071827;color:#eafaff;border:1px solid #21cce5;border-radius:12px;padding:10px;box-shadow:0 7px 25px #0009;min-width:210px;max-width:250px;}
      .brand{display:flex;align-items:center;gap:7px;font-weight:800;letter-spacing:1px;font-size:10px;color:#8cf2ff;margin-bottom:8px;}
      .brand-mark{width:21px;height:21px;display:grid;place-items:center;border:1px solid #25d9f2;border-radius:6px;font-size:12px;}
      button{width:100%;border:0;border-radius:8px;padding:10px 11px;background:linear-gradient(100deg,#13bcd8,#4de5ed);color:#041421;font:800 12px system-ui,sans-serif;cursor:pointer;}
      .hint{display:block;color:#a8c4d6;font-size:10px;margin-top:7px;}
      .status{color:#8cf2ff;font-size:10px;margin-top:6px;min-height:12px;}
    `;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div class="brand"><span class="brand-mark">R</span> R-GUARD</div><button type="button">✦ Générer et remplir</button><span class="hint">Création locale. Votre navigateur peut proposer de l’enregistrer.</span><div class="status" aria-live="polite"></div>';
    shadow.append(style, card);
    const button = shadow.querySelector('button');
    button.addEventListener('pointerdown', (event) => event.preventDefault());
    button.addEventListener('click', fillPassword);
    document.documentElement.append(floatingHost);
  }

  function positionWidget() {
    if (!focusedField || !floatingHost) return;
    const rect = focusedField.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) { hideWidget(); return; }
    const width = 206;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.right - width));
    const top = rect.bottom + 7 + 84 < window.innerHeight ? rect.bottom + 7 : Math.max(8, rect.top - 84);
    floatingHost.style.left = `${left}px`;
    floatingHost.style.top = `${top}px`;
    floatingHost.style.display = 'block';
  }

  function showWidget(field) {
    if (!isPasswordField(field)) return;
    if ((field.autocomplete || '').toLowerCase() === 'current-password') return;
    focusedField = field;
    ensureWidget();
    shadow.querySelector('.status').textContent = '';
    positionWidget();
  }

  function hideWidget() {
    if (floatingHost) floatingHost.style.display = 'none';
    focusedField = null;
  }

  function setNativeValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    if (setter) setter.call(input, value);
    else input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  async function fillPassword() {
    if (location.protocol !== 'https:' || !focusedField || !globalThis.RGuardCore) return;
    try {
      const stored = await api.storage.local.get('rguardSettings');
      const settings = globalThis.RGuardCore.normalizeSettings(stored.rguardSettings || {});
      const password = globalThis.RGuardCore.generatePassword({ ...settings, length: settings.defaultLength });
      const form = focusedField.form;
      const candidates = form ? [...form.querySelectorAll('input[type="password"]')] : [focusedField];
      const targets = candidates.filter((field) => isPasswordField(field) && (field.autocomplete || '').toLowerCase() !== 'current-password');
      if (!targets.includes(focusedField)) targets.push(focusedField);
      targets.forEach((field) => setNativeValue(field, password));
      shadow.querySelector('.status').textContent = 'Rempli. Le navigateur peut proposer de l’enregistrer après validation.';
      floatingHost.style.display = 'block';
      setTimeout(hideWidget, 2800);
    } catch (error) {
      shadow.querySelector('.status').textContent = error.message || 'Génération impossible.';
    }
  }

  document.addEventListener('focusin', (event) => {
    if (isPasswordField(event.target)) showWidget(event.target);
    else if (!floatingHost?.contains(event.target)) hideWidget();
  }, true);

  document.addEventListener('focusout', (event) => {
    if (event.target === focusedField) {
      setTimeout(() => {
        if (shadow && shadow.activeElement) return;
        if (!floatingHost?.matches(':hover')) hideWidget();
      }, 180);
    }
  }, true);

  window.addEventListener('scroll', positionWidget, true);
  window.addEventListener('resize', positionWidget);
})();
