/* ==========================================================================
   VFSB admin mockup behaviour. FOR DESIGN REVIEW ONLY, not production code.
   Demonstrates: nav drawer (<1280 px), popovers, dialogs and drawers,
   review-notes switch, toasts with «Скасувати», bulk selection, lane-draw
   swaps (drag or select-then-select), opening the correction dialog from a
   results cell. No dependencies, no network.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var NOTES_KEY = 'vfsb-admin-notes';

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* Review notes: apply before paint where possible */
  try { if (localStorage.getItem(NOTES_KEY) === 'off') root.classList.add('a-notes-off'); } catch (e) {}

  /* ---- Toasts ---------------------------------------------------------- */
  var region;
  function toast(title, text, opts) {
    opts = opts || {};
    if (!region) {
      region = doc.createElement('div');
      region.className = 'v-toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      doc.body.appendChild(region);
    }
    var t = doc.createElement('div');
    t.className = 'v-toast v-toast--' + (opts.kind || 'success');
    t.innerHTML = '<span class="v-icon v-icon--' + (opts.icon || 'check-circle') + '" aria-hidden="true"></span>' +
      '<p class="v-toast__text"><strong></strong><span></span></p>';
    t.querySelector('strong').textContent = title;
    t.querySelector('span:last-child').textContent = text || '';
    if (opts.undo) {
      var b = doc.createElement('button');
      b.type = 'button'; b.className = 'v-toast__action'; b.textContent = 'Скасувати';
      b.addEventListener('click', function () { opts.undo(); t.remove(); });
      t.appendChild(b);
    }
    region.appendChild(t);
    var timer, left = 8000;
    function arm() { timer = setTimeout(function () { t.remove(); }, left); }
    t.addEventListener('mouseenter', function () { clearTimeout(timer); });
    t.addEventListener('mouseleave', arm);
    arm();
  }
  window.vfsbToast = toast;

  /* ---- Navigation drawer (below 1280 px) ------------------------------ */
  function setNav(open) {
    root.classList.toggle('a-nav-open', open);
    $$('[data-a-nav-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', String(open)); });
    if (open) { var f = $('.a-sidebar a, .a-sidebar button'); if (f) f.focus(); }
  }

  /* ---- Popovers -------------------------------------------------------- */
  function closePopovers(except) {
    $$('[data-a-popover]').forEach(function (btn) {
      var p = doc.getElementById(btn.getAttribute('data-a-popover'));
      if (p && p !== except) { p.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---- Dialogs: <dialog>. A dialog inside .a-specimen is shown inline
     (non-modal) for review; triggers reopen it as a real modal. -------- */
  function openDialog(id, fill) {
    var d = doc.getElementById(id);
    if (!d) return;
    if (fill) fill(d);
    if (d.tagName === 'DIALOG') {
      if (d.open) d.close();
      d.showModal();
      var first = d.querySelector('[autofocus], textarea, input:not([type=hidden]):not([readonly]), select, button');
      if (first) first.focus();
    } else {
      openDrawer(id);
    }
  }
  $$('dialog').forEach(function (d) {
    d.addEventListener('close', function () {
      if (d.closest('.a-specimen')) d.show();
    });
    d.addEventListener('click', function (e) { if (e.target === d && d.matches(':modal')) d.close(); });
  });

  /* ---- Drawers --------------------------------------------------------- */
  function openDrawer(id) {
    var d = doc.getElementById(id); if (!d) return;
    d.hidden = false;
    var s = doc.querySelector('[data-a-scrim-for="' + id + '"]'); if (s) s.hidden = false;
    var h = d.querySelector('h2, [tabindex="-1"]'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  }
  function closeDrawer(d) {
    d.hidden = true;
    var s = doc.querySelector('[data-a-scrim-for="' + d.id + '"]'); if (s) s.hidden = true;
  }

  /* ---- Click delegation ---------------------------------------------- */
  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (!t) return;

    var nav = t.closest('[data-a-nav-toggle]');
    if (nav) { setNav(!root.classList.contains('a-nav-open')); return; }
    if (t.closest('.a-scrim--nav')) { setNav(false); return; }

    var pop = t.closest('[data-a-popover]');
    if (pop) {
      var p = doc.getElementById(pop.getAttribute('data-a-popover'));
      var willOpen = p.hidden;
      closePopovers(p);
      p.hidden = !willOpen;
      pop.setAttribute('aria-expanded', String(willOpen));
      return;
    }
    if (!t.closest('.a-popover')) closePopovers();

    var opener = t.closest('[data-a-open]');
    if (opener) { e.preventDefault(); openDialog(opener.getAttribute('data-a-open')); return; }

    var closer = t.closest('[data-a-close]');
    if (closer) {
      var dlg = closer.closest('dialog');
      if (dlg) { dlg.close(); return; }
      var drw = closer.closest('.a-drawer');
      if (drw) { closeDrawer(drw); return; }
    }
    var scrim = t.closest('[data-a-scrim-for]');
    if (scrim) { closeDrawer(doc.getElementById(scrim.getAttribute('data-a-scrim-for'))); return; }

    var missing = t.closest('[data-a-missing]');
    if (missing) {
      e.preventDefault();
      toast('Цей розділ не входить у макет', 'Сторінку «' + missing.textContent.trim() + '» намалюємо окремо.', { kind: 'pending', icon: 'info' });
      return;
    }

    var toastBtn = t.closest('[data-a-toast]');
    if (toastBtn) {
      var parts = toastBtn.getAttribute('data-a-toast').split('|');
      toast(parts[0], parts[1] || '', { undo: function () { toast('Дію скасовано', '', { kind: 'pending', icon: 'undo' }); } });
      return;
    }

    var chip = t.closest('.v-chip[aria-pressed]');
    if (chip && chip.closest('[data-a-single]')) {
      $$('.v-chip[aria-pressed]', chip.closest('[data-a-single]')).forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      return;
    } else if (chip) {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
      return;
    }

    var thumb = t.closest('.a-thumb');
    if (thumb) {
      $$('.a-thumb', thumb.parentElement).forEach(function (x) { x.setAttribute('aria-pressed', String(x === thumb)); });
      var cov = $('.a-cover img');
      var img = thumb.querySelector('img');
      if (cov && img) { cov.src = img.src; cov.style.setProperty('--a-pos', img.style.getPropertyValue('--a-pos')); }
      return;
    }

    var score = t.closest('.a-score[data-g]');
    if (score && !score.classList.contains('is-missing') && !score.classList.contains('is-playing')) {
      var row = score.closest('tr');
      var conflict = score.classList.contains('is-conflict');
      openDialog(conflict ? 'dlg-conflict' : 'dlg-correct', function (d) {
        var n = row.querySelector('.v-athlete__name, .a-person__name');
        var who = d.querySelector('[data-fill="who"]');
        if (who && n) who.textContent = n.textContent + ' · Гра ' + score.getAttribute('data-g');
        var old = d.querySelector('[data-fill="old"]');
        if (old) old.value = score.getAttribute('data-v') || '';
        var nv = d.querySelector('[data-fill="new"]'); if (nv) nv.value = '';
        var why = d.querySelector('[data-fill="why"]'); if (why) why.value = '';
        var imp = d.querySelector('[data-fill="impact"]');
        if (imp) imp.textContent = 'Сума, середній і місце перерахуються одразу після збереження. На сайті біля значення зʼявиться «випр.».';
      });
      return;
    }

    var slot = t.closest('.a-slot:not(.is-empty):not(.is-withdrawn)');
    if (slot) { lanePick(slot); return; }
    if (t.closest('[data-a-swap-cancel]')) { laneClear(); return; }
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (root.classList.contains('a-nav-open')) setNav(false);
    closePopovers();
    laneClear();
    $$('.a-drawer:not([hidden])').forEach(closeDrawer);
  });

  /* ---- Bulk selection on tables -------------------------------------- */
  function syncBulk(table) {
    var boxes = $$('tbody .a-col-check input', table);
    var n = boxes.filter(function (b) { return b.checked; }).length;
    boxes.forEach(function (b) { b.closest('tr').classList.toggle('is-selected', b.checked); });
    var all = $('thead .a-col-check input', table);
    if (all) { all.checked = n === boxes.length; all.indeterminate = n > 0 && n < boxes.length; }
    var bar = doc.getElementById(table.getAttribute('data-a-bulk'));
    if (bar) {
      bar.hidden = n === 0;
      var c = bar.querySelector('[data-a-count]'); if (c) c.textContent = n;
    }
  }
  $$('table[data-a-bulk]').forEach(function (table) {
    table.addEventListener('change', function (e) {
      if (e.target.closest('thead .a-col-check')) {
        $$('tbody .a-col-check input', table).forEach(function (b) { b.checked = e.target.checked; });
      }
      syncBulk(table);
    });
    syncBulk(table);
  });
  $$('[data-a-clear-selection]').forEach(function (b) {
    b.addEventListener('click', function () {
      var table = doc.querySelector('table[data-a-bulk="' + b.closest('.a-bulkbar').id + '"]');
      $$('.a-col-check input', table).forEach(function (x) { x.checked = false; });
      syncBulk(table);
    });
  });

  /* ---- Lane draw: select-then-select swap and drag & drop ------------ */
  var picked = null;
  var swapbar = $('#swapbar');
  function slotLabel(s) {
    return s.querySelector('.a-slot__name').textContent + ' (доріжка ' + s.getAttribute('data-lane') + ', ' + s.getAttribute('data-pos') + ')';
  }
  function laneClear() {
    if (!picked) return;
    picked.classList.remove('is-selected');
    picked.setAttribute('aria-pressed', 'false');
    $$('.a-slot.is-target').forEach(function (s) { s.classList.remove('is-target'); });
    picked = null;
    if (swapbar) swapbar.hidden = true;
  }
  function swap(a, b) {
    var keep = ['data-lane', 'data-pos', 'data-shift'];
    var pa = a.parentNode, pb = b.parentNode, na = a.nextSibling, nb = b.nextSibling;
    keep.forEach(function (k) { var x = a.getAttribute(k); a.setAttribute(k, b.getAttribute(k)); b.setAttribute(k, x); });
    var posA = a.querySelector('.a-slot__pos'), posB = b.querySelector('.a-slot__pos');
    if (posA && posB) { var tx = posA.textContent; posA.textContent = posB.textContent; posB.textContent = tx; }
    if (na === b) { pa.insertBefore(b, a); }
    else if (nb === a) { pb.insertBefore(a, b); }
    else { pa.insertBefore(b, na); pb.insertBefore(a, nb); }
    [a, b].forEach(function (s) {
      s.classList.add('is-moved');
      if (!s.querySelector('.a-slot__flag')) {
        var f = doc.createElement('span'); f.className = 'a-slot__flag';
        f.innerHTML = '<span class="v-icon a-icon--swap" aria-hidden="true"></span>Вручну';
        s.appendChild(f);
      }
    });
  }
  function doSwap(a, b) {
    var la = slotLabel(a), lb = slotLabel(b);
    swap(a, b);
    toast('Поміняно місцями', la.split(' (')[0] + ' ↔ ' + lb.split(' (')[0] + '. Записано в історію.', {
      icon: 'check-circle',
      undo: function () { swap(a, b); }
    });
  }
  function lanePick(slot) {
    if (!picked) {
      picked = slot;
      slot.classList.add('is-selected');
      slot.setAttribute('aria-pressed', 'true');
      $$('.a-slot:not(.is-empty):not(.is-withdrawn)').forEach(function (s) { if (s !== slot) s.classList.add('is-target'); });
      if (swapbar) {
        swapbar.hidden = false;
        var l = swapbar.querySelector('[data-a-picked]'); if (l) l.textContent = slotLabel(slot);
      }
      return;
    }
    if (picked === slot) { laneClear(); return; }
    var a = picked; laneClear(); doSwap(a, slot);
  }
  var dragged = null;
  $$('.a-slot[draggable="true"]').forEach(function (s) {
    s.addEventListener('dragstart', function (e) { dragged = s; s.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (x) {} });
    s.addEventListener('dragend', function () { s.classList.remove('is-dragging'); $$('.is-dragover').forEach(function (x) { x.classList.remove('is-dragover'); }); });
    s.addEventListener('dragover', function (e) { if (dragged && dragged !== s) { e.preventDefault(); s.classList.add('is-dragover'); } });
    s.addEventListener('dragleave', function () { s.classList.remove('is-dragover'); });
    s.addEventListener('drop', function (e) { e.preventDefault(); s.classList.remove('is-dragover'); if (dragged && dragged !== s) doSwap(dragged, s); dragged = null; });
  });

  /* ---- Notes switch + init ------------------------------------------- */
  function buildNotesToggle() {
    if (!$('.a-note')) return;
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'a-notes-toggle';
    function sync() {
      var on = !root.classList.contains('a-notes-off');
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'Нотатки макета: показано' : 'Нотатки макета: сховано';
    }
    b.addEventListener('click', function () {
      root.classList.toggle('a-notes-off');
      try { localStorage.setItem(NOTES_KEY, root.classList.contains('a-notes-off') ? 'off' : 'on'); } catch (e) {}
      sync();
    });
    sync();
    doc.body.appendChild(b);
  }

  function init() {
    buildNotesToggle();
    // Show specimen dialogs inline for review
    $$('.a-specimen > dialog').forEach(function (d) { if (!d.open) d.show(); });
    // ?clean hides the review layer and drawers (for screenshots of the bare UI)
    if (/[?&]clean\b/.test(location.search)) {
      root.classList.add('a-notes-off');
      $$('.a-drawer').forEach(closeDrawer);
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
