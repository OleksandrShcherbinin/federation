/* ==========================================================================
   VFSB mobile app mockups: review helper. NOT production code.
   Load in <head> without defer, after ../../assets/mockup.js.

   Before paint
     - .m-embedded on <html> when the screen runs inside an <iframe>
       (index.html), which hides the desk and the review theme switch.
     - ?state=refreshing|offline|picker  -> <html data-state="…">
     - ?step=2 / ?tab=settings           -> <html data-step / data-tab>
     - ?scroll=600                       -> content scrolled by 600 px
   After load
     - [data-toggle] buttons flip aria-pressed (follow, reminders).
     - Segmented controls with [data-panels] show the matching panel.
     - [data-theme-choice] radios switch the theme (profile screen).
   ========================================================================== */
(function () {
  'use strict';
  var root = document.documentElement;
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  if (embedded) root.classList.add('m-embedded');

  var params = new URLSearchParams(location.search);
  ['state', 'step', 'tab', 'group'].forEach(function (key) {
    var v = params.get(key);
    if (v && /^[a-z0-9-]+$/.test(v)) root.setAttribute('data-' + key, v);
  });

  function ready() {
    // ?scroll=600 scrolls the screen's content (review of long screens)
    var y = parseInt(params.get('scroll'), 10);
    if (y > 0) {
      var sc = document.querySelector('.m-scroll');
      if (sc) sc.scrollTop = y;
    }

    // Pressed toggles
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-toggle]');
      if (!btn) return;
      e.preventDefault();
      var on = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!on));
    });

    // Segmented controls that switch panels: data-panels="name"
    Array.prototype.forEach.call(document.querySelectorAll('[data-panels]'), function (group) {
      var name = group.getAttribute('data-panels');
      function sync() {
        var checked = group.querySelector('input:checked');
        if (!checked) return;
        Array.prototype.forEach.call(document.querySelectorAll('[data-panel-of="' + name + '"]'), function (p) {
          p.hidden = p.getAttribute('data-panel') !== checked.value;
        });
      }
      // Initial value from the URL (?tab=… or ?group=…)
      var wanted = root.getAttribute('data-' + name);
      if (wanted) {
        var input = group.querySelector('input[value="' + wanted + '"]');
        if (input) input.checked = true;
      }
      group.addEventListener('change', sync);
      sync();
    });

    // Theme choice on the profile screen
    // Reflects the saved preference (mockup.js key), not a ?theme= review link
    var saved = null;
    try { saved = localStorage.getItem('vfsb-theme'); } catch (e) { saved = null; }
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-choice]'), function (input) {
      var current = saved || 'auto';
      if (input.value === current) input.checked = true;
      input.addEventListener('change', function () {
        if (input.value === 'auto') root.removeAttribute('data-theme');
        else root.setAttribute('data-theme', input.value);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
