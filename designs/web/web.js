/* ==========================================================================
   VFSB public website: mockup interactions (web.js). No dependencies.
   Everything here degrades: without JS all tab panels and both groups show,
   the burger menu still works (<details>), tables are complete.

   1. Tabs        [data-tabs] > [role=tab][aria-controls]; arrow keys; #hash
   2. Switches    radio groups with data-switch="name"; panels with
                  data-switch-panel="name:value" (men/women, season)
   3. Slider      [data-slider] with [data-slide] children (home hero)
   4. Search      input[data-filter="#tbodyId"] filters rows by data-search
   5. Review URL params (screenshots only): ?tab=final ?group=women
      ?season=2025-26 ?menu=open ?y=4000 (scroll offset)
   ========================================================================== */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);

  /* 1. Tabs ---------------------------------------------------------------- */
  function initTabs(list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        select(t, false);
        history.replaceState(null, '', '#' + t.getAttribute('aria-controls'));
      });
      t.addEventListener('keydown', function (e) {
        var k = e.key, j = null;
        if (k === 'ArrowRight') j = (i + 1) % tabs.length;
        if (k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') j = 0;
        if (k === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    var wanted = params.get('tab') || location.hash.replace('#', '');
    var start = tabs.filter(function (t) { return t.getAttribute('aria-controls') === wanted; })[0] ||
      tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    select(start, false);
  }
  document.querySelectorAll('[data-tabs]').forEach(initTabs);

  /* 2. Switches ------------------------------------------------------------ */
  function applySwitch(name) {
    var checked = document.querySelector('input[data-switch="' + name + '"]:checked');
    if (!checked) {
      var sel = document.querySelector('select[data-switch="' + name + '"]');
      if (!sel) return;
      checked = sel;
    }
    var value = checked.value;
    document.querySelectorAll('[data-switch-panel^="' + name + ':"]').forEach(function (p) {
      var on = p.getAttribute('data-switch-panel') === name + ':' + value;
      if (p.hasAttribute('data-switch-sm')) p.classList.toggle('is-off', !on);
      else p.hidden = !on;
    });
  }
  var names = {};
  document.querySelectorAll('[data-switch]').forEach(function (el) {
    var name = el.getAttribute('data-switch');
    names[name] = true;
    el.addEventListener('change', function () { applySwitch(name); });
  });
  if (params.get('group')) {
    var g = document.querySelector('input[data-switch="group"][value="' + params.get('group') + '"]');
    if (g) g.checked = true;
  }
  if (params.get('season')) {
    var s = document.querySelector('select[data-switch="season"]');
    if (s) s.value = params.get('season');
  }
  Object.keys(names).forEach(applySwitch);

  /* 3. Slider -------------------------------------------------------------- */
  document.querySelectorAll('[data-slider]').forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-slide]'));
    var media = Array.prototype.slice.call(root.querySelectorAll('[data-slide-media]'));
    var bars = Array.prototype.slice.call(root.querySelectorAll('.w-slider__bar'));
    var count = root.querySelector('.w-slider__count b');
    var i = 0;
    function show(k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.hidden = j !== i; });
      media.forEach(function (m, j) { m.hidden = j !== i; });
      bars.forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); });
      if (count) count.textContent = '0' + (i + 1);
    }
    root.querySelectorAll('[data-slide-prev]').forEach(function (b) { b.addEventListener('click', function () { show(i - 1); }); });
    root.querySelectorAll('[data-slide-next]').forEach(function (b) { b.addEventListener('click', function () { show(i + 1); }); });
    bars.forEach(function (b, j) { b.addEventListener('click', function () { show(j); }); });
    show(parseInt(params.get('slide') || '1', 10) - 1);
  });

  /* 4. Search filter -------------------------------------------------------- */
  document.querySelectorAll('input[data-filter]').forEach(function (input) {
    var targets = input.getAttribute('data-filter').split(',');
    var empty = document.querySelector(input.getAttribute('data-empty') || '#none');
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase().replace(/['’`]/g, 'ʼ');
      var shown = 0;
      targets.forEach(function (sel) {
        var body = document.querySelector(sel);
        if (!body) return;
        body.querySelectorAll('tr[data-search]').forEach(function (tr) {
          var hit = !q || tr.getAttribute('data-search').indexOf(q) !== -1;
          tr.hidden = !hit;
          tr.classList.toggle('is-highlight', !!q && hit);
          if (hit && !body.closest('[hidden]')) shown++;
        });
      });
      if (empty) {
        empty.hidden = shown !== 0;
        var qEl = empty.querySelector('[data-query]');
        if (qEl) qEl.textContent = input.value.trim();
      }
    });
    if (params.get('q')) { input.value = params.get('q'); input.dispatchEvent(new Event('input')); }
  });

  /* 5. Calendar chips: one choice per group (type, status) -------------------- */
  var cal = { type: 'all', status: 'all' };
  var calItems = document.querySelectorAll('.w-agenda > li[data-type]');
  function applyCal() {
    var shown = 0;
    calItems.forEach(function (li) {
      var okT = cal.type === 'all' || li.getAttribute('data-type') === cal.type;
      var okS = cal.status === 'all' || (' ' + li.getAttribute('data-status') + ' ').indexOf(' ' + cal.status + ' ') !== -1;
      li.hidden = !(okT && okS);
      if (!li.hidden) shown++;
    });
    document.querySelectorAll('.w-month').forEach(function (m) {
      m.hidden = !m.querySelector('.w-agenda > li[data-type]:not([hidden])');
    });
    var c = document.querySelector('[data-cal-count]');
    if (c) c.textContent = shown;
    var e = document.getElementById('cal-empty');
    if (e) e.hidden = shown !== 0;
  }
  document.querySelectorAll('[data-cal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var kv = btn.getAttribute('data-cal').split(':');
      cal[kv[0]] = kv[1];
      if (btn.closest('.v-empty')) { cal.type = 'all'; cal.status = 'all'; }
      document.querySelectorAll('.w-chips [data-cal]').forEach(function (b) {
        var bk = b.getAttribute('data-cal').split(':');
        var on = cal[bk[0]] === bk[1];
        b.setAttribute('aria-pressed', String(on));
        var ic = b.querySelector('.v-icon--check');
        if (on && !ic) b.insertAdjacentHTML('afterbegin', '<span class="v-icon v-icon--check" aria-hidden="true"></span>');
        if (!on && ic) ic.remove();
      });
      applyCal();
    });
  });

  /* Extra filters are open on wide screens, collapsed on phones */
  if (window.matchMedia('(max-width: 767.98px)').matches) {
    document.querySelectorAll('.w-filters__more[open]').forEach(function (d) { d.removeAttribute('open'); });
  }

  /* 6. Chart tooltip: hover and keyboard focus show the same readout ---------- */
  document.querySelectorAll('[data-chart]').forEach(function (box) {
    var tip = box.querySelector('.w-chart__tip');
    if (!tip) return;
    function show(c) {
      var parts = c.getAttribute('data-tip').split('|');
      tip.querySelector('strong').textContent = parts[0];
      tip.querySelector('span').textContent = parts[1] + ' · ' + parts[2];
      var r = c.getBoundingClientRect(), b = box.getBoundingClientRect();
      var x = r.left + r.width / 2 - b.left;
      tip.style.left = Math.min(Math.max(x, 80), b.width - 80) + 'px';
      tip.style.top = (r.top + r.height / 2 - b.top) + 'px';
      tip.hidden = false;
    }
    function hide() { tip.hidden = true; }
    box.querySelectorAll('.hit').forEach(function (c) {
      c.addEventListener('mouseenter', function () { show(c); });
      c.addEventListener('focus', function () { show(c); });
      c.addEventListener('mouseleave', hide);
      c.addEventListener('blur', hide);
    });
  });

  /* 7. Review helpers ------------------------------------------------------- */
  if (params.get('y')) {
    /* screenshot segments: shift the page up instead of scrolling */
    document.body.style.marginTop = (-parseInt(params.get('y'), 10)) + 'px';
  }
  if (params.get('menu') === 'open') {
    var menu = document.querySelector('.v-menu');
    if (menu) menu.setAttribute('open', '');
  }
})();
