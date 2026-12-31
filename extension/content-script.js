(() => {
  'use strict';
  if (location.protocol !== 'https:') return;
  if (globalThis.__R_GUARD_CONTENT_SCRIPT_ACTIVE__) return;
  globalThis.__R_GUARD_CONTENT_SCRIPT_ACTIVE__ = true;

  const api = globalThis.browser || globalThis.chrome;
  let focusedField = null;
  let floatingHost = null;
  let shadow = null;
  let hideTimer = null;

  function isPasswordField(node) {
    return location.protocol === 'https:' &&
      node instanceof HTMLInputElement &&
      node.type === 'password' &&
      !node.disabled && !node.readOnly &&
      node.getClientRects().length > 0;
  }

  function ensureWidget() {
    if (floatingHost) return;
    floatingHost = document.createElement('div');
    floatingHost.id = 'r-guard-password-helper-host';
    floatingHost.style.cssText = 'all:initial;position:fixed;z-index:2147483647;display:none;';
    shadow = floatingHost.attachShadow({ mode: 'closed' });

    const style = document.createElement('style');
    style.textContent = `
      .card{font:12px/1.4 system-ui,sans-serif;background:#101114;color:#f5f7fb;border:1px solid #444750;border-radius:13px;padding:8px;box-shadow:0 8px 26px #0009;min-width:218px;max-width:250px}
      .brand{display:flex;align-items:center;gap:8px;font-weight:750;font-size:11px;color:#eafaff;padding:2px 3px 8px}
      .brand-mark{width:22px;height:22px;display:grid;place-items:center;background:#092d3b;border:1px solid #25d9f2;border-radius:7px;color:#25d9f2;font-weight:900}
      button{width:100%;display:flex;align-items:center;gap:8px;border:1px solid #28566a;border-radius:9px;padding:10px;background:#102b39;color:#eafaff;text-align:left;font:700 12px system-ui,sans-serif;cursor:pointer}
      button:hover,button:focus-visible{background:#164153;border-color:#25d9f2;outline:none}
      .spark{color:#25d9f2;font-size:15px}
      .hint{display:block;color:#a8b7c5;font-size:10px;margin:7px 3px 1px}
      .status{color:#8cf2ff;font-size:10px;margin:6px 3px 1px;min-height:0}
    `;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = '<div class="brand"><span class="brand-mark">R</span><span>R-GUARD</span></div><button type="button"><span class="spark">✦</span><span>Générer un mot de passe</span></button><span class="hint">Proposition locale · Cliquez pour insérer</span><div class="status" aria-live="polite"></div>';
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
    const width = 238;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.left));
    const measuredHeight = shadow.querySelector('.card').getBoundingClientRect().height || 92;
    const below = rect.bottom + 6;
    const top = below + measuredHeight <= window.innerHeight - 8
      ? below
      : Math.max(8, rect.top - measuredHeight - 6);
    floatingHost.style.left = `${left}px`;
    floatingHost.style.top = `${top}px`;
    floatingHost.style.display = 'block';
  }

  function showWidget(field) {
    if (!isPasswordField(field)) return;
    const autocomplete = (field.autocomplete || '').toLowerCase();
    if (autocomplete === 'current-password') return;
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
      const targets = candidates.filter((field) =>
        isPasswordField(field) && (field.autocomplete || '').toLowerCase() !== 'current-password'
      );
      if (!targets.includes(focusedField)) targets.push(focusedField);
      targets.forEach((field) => setNativeValue(field, password));
      shadow.querySelector('.status').textContent = 'Mot de passe inséré. Vérifiez le formulaire avant de le valider.';
      positionWidget();
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hideWidget, 3000);
    } catch (error) {
      shadow.querySelector('.status').textContent = error.message || 'Génération impossible.';
      positionWidget();
    }
  }

  document.addEventListener('focusin', (event) => {
    if (isPasswordField(event.target)) showWidget(event.target);
    else if (!floatingHost?.contains(event.target)) hideWidget();
  }, true);

  document.addEventListener('focusout', (event) => {
    if (event.target === focusedField) {
      setTimeout(() => {
        if (shadow?.activeElement || floatingHost?.matches(':hover')) return;
        hideWidget();
      }, 180);
    }
  }, true);

  window.addEventListener('scroll', positionWidget, true);
  window.addEventListener('resize', positionWidget);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideWidget();
  }, true);
})();
