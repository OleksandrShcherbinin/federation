/* ==========================================================================
   VFSB mockup helper. FOR DESIGN REVIEW ONLY, not for production.

   Load in <head> without defer, so the saved theme applies before paint:
     <script src="../assets/mockup.js"></script>

   1. Theme switch (bottom-right): Авто / Світла / Темна.
      Sets data-theme="light|dark" on <html>, or removes it for "Авто"
      (then tokens.css follows prefers-color-scheme). Remembered in
      localStorage under "vfsb-theme".
   2. Closes the no-JS burger menu (<details class="v-menu">) after a link
      inside it is tapped, so in-page anchors work on phones.
   3. Contrast self-check: every element with data-fg, data-bg and
      data-ratio is recomputed with the WCAG 2.x formula. A mismatch over
      0.03 is outlined in red and logged to the console.
   No dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'vfsb-theme';
  var root = document.documentElement;

  function readTheme() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function saveTheme(mode) {
    try {
      if (mode) localStorage.setItem(KEY, mode);
      else localStorage.removeItem(KEY);
    } catch (e) { /* storage blocked: still works for this page view */ }
  }
  function applyTheme(mode) {
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode);
    else root.removeAttribute('data-theme');
  }

  // Apply immediately (script runs in <head>). A ?theme=light|dark URL
  // parameter wins over the saved choice, for screenshots and review links.
  var urlTheme = (location.search.match(/[?&]theme=(light|dark)\b/) || [])[1];
  applyTheme(urlTheme || readTheme());

  var CSS = [
    '.vfsb-theme{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));',
    'z-index:2147483000;display:flex;gap:2px;padding:3px;border-radius:999px;',
    'background:var(--v-color-surface-raised,#fff);color:var(--v-color-text,#151D2B);',
    'border:1px solid var(--v-color-border-strong,#7D8AA0);box-shadow:var(--v-shadow-3,0 8px 24px rgba(0,0,0,.2));',
    'font:700 13px/1 var(--v-font-sans,system-ui,sans-serif)}',
    '.vfsb-theme button{min-width:44px;min-height:44px;padding:0 12px;border:0;border-radius:999px;',
    'background:transparent;color:inherit;font:inherit;cursor:pointer}',
    '.vfsb-theme button:hover{background:var(--v-color-surface-hover,#EDF2FB)}',
    '.vfsb-theme button[aria-pressed="true"]{background:var(--v-color-primary,#0B3D91);color:var(--v-color-on-primary,#fff)}',
    '.vfsb-theme button:focus-visible{outline:3px solid var(--v-color-focus,#1F4EA6);outline-offset:2px}',
    '[data-contrast-mismatch]{outline:3px solid #D4241C!important;outline-offset:2px}',
    '@media print{.vfsb-theme{display:none}}'
  ].join('');

  function buildToggle() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var group = document.createElement('div');
    group.className = 'vfsb-theme';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Тема оформлення (лише для перегляду макета)');

    var options = [['auto', 'Авто'], ['light', 'Світла'], ['dark', 'Темна']];
    options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = opt[1];
      btn.setAttribute('data-mode', opt[0]);
      btn.addEventListener('click', function () {
        var mode = opt[0] === 'auto' ? null : opt[0];
        saveTheme(mode);
        applyTheme(mode);
        sync();
      });
      group.appendChild(btn);
    });

    function sync() {
      var current = readTheme() || 'auto';
      Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === current));
      });
    }

    document.body.appendChild(group);
    sync();
  }

  function wireMenus() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('.v-menu__panel a');
      if (!link) return;
      var menu = link.closest('details');
      if (menu) menu.removeAttribute('open');
    });
  }

  // WCAG 2.x relative luminance and contrast ratio
  function channel(v) {
    v = v / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function luminance(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
    var r = parseInt(h.slice(0, 2), 16);
    var g = parseInt(h.slice(2, 4), 16);
    var b = parseInt(h.slice(4, 6), 16);
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  }
  function contrast(a, b) {
    var la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function checkContrast() {
    var items = document.querySelectorAll('[data-fg][data-bg][data-ratio]');
    var bad = 0;
    Array.prototype.forEach.call(items, function (el) {
      var actual = contrast(el.getAttribute('data-fg'), el.getAttribute('data-bg'));
      var stated = parseFloat(el.getAttribute('data-ratio'));
      if (Math.abs(actual - stated) > 0.03) {
        bad++;
        el.setAttribute('data-contrast-mismatch', actual.toFixed(2));
        console.warn('[VFSB] contrast mismatch', el.getAttribute('data-fg'), 'on',
          el.getAttribute('data-bg'), 'stated', stated, 'actual', actual.toFixed(3));
      }
    });
    if (items.length) {
      console.info('[VFSB] contrast check: ' + items.length + ' values, ' + bad + ' mismatches');
    }
  }

  function init() {
    buildToggle();
    wireMenus();
    checkContrast();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
