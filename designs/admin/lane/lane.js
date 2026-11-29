/* ==========================================================================
   VFSB admin · lane-side result entry. MOCKUP SCRIPT, not production code.

   1. Review helpers: hides the mockup theme switch inside index.html frames
      (or with ?bare) and shows the screen state named in ?state=…
      (elements with data-when="default code …").
   2. Score entry demo (entry.html, entry-offline.html): custom keypad,
      validation 0–300, auto-advance after 3 digits, unusual-value warning,
      per-row status, «Зберегти все» with a 5 s undo window, undo of the last
      edit. Hardware keyboard works too (digits, Backspace, Enter).
   Business rules (deviation threshold, undo window) are illustrative and
   belong to the backend/config in production.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed || params.has('bare')) root.classList.add('al-framed');
  root.setAttribute('data-state', state);

  /* ---- 1. Screen state switch ------------------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('[data-when]'), function (el) {
    var list = ' ' + el.getAttribute('data-when') + ' ';
    el.hidden = list.indexOf(' ' + state + ' ') < 0;
  });

  /* ?scroll=<id>: open a long screen scrolled to a section (flow page) */
  var target = params.get('scroll') && document.getElementById(params.get('scroll'));
  var scroller = target && target.closest('.al-main');
  if (scroller) {
    scroller.scrollTop = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
  }

  /* ---- 2. Score entry --------------------------------------------------- */
  var app = document.querySelector('[data-entry]');
  if (!app) return;

  var OFFLINE = app.hasAttribute('data-offline');
  var FROZEN = state !== 'default';          // presets are static pictures
  var THRESHOLD = 60;                        // pins from the athlete's average
  var UNDO_MS = 5000;

  var list = app.querySelector('.al-entry');
  var dock = app.querySelector('.al-dock');
  var saveBtn = app.querySelector('[data-action="save"]');
  var saveLabel = saveBtn.querySelector('.al-save__label');
  var saveCount = saveBtn.querySelector('.al-save__count');
  var toastSlot = app.querySelector('.al-toastslot');
  var live = document.getElementById('al-live');
  var pill = document.querySelector('[data-pill]');
  var queueOut = document.querySelector('[data-queue]');
  var baseQueue = parseInt(app.getAttribute('data-queue-base') || '0', 10);
  var sheet = app.querySelector('[data-sheet="check"]');
  var scrim = app.querySelector('[data-scrim]');

  var ICON = {
    empty: 'al-icon--empty', draft: 'v-icon--pencil', warn: 'v-icon--alert-triangle',
    error: 'v-icon--alert-circle', device: 'v-icon--clock', synced: 'v-icon--check-circle'
  };
  var WORD = {
    empty: 'Не введено', draft: 'Введено', warn: 'Перевірте', error: 'Помилка',
    device: 'На пристрої', synced: 'Синхронізовано'
  };

  var rows = Array.prototype.map.call(list.querySelectorAll('.al-row'), function (el, i) {
    return {
      i: i,
      el: el,
      input: el.querySelector('.al-score'),
      status: el.querySelector('.al-row__status'),
      note: el.querySelector('.al-row__note'),
      name: el.getAttribute('data-name'),
      lane: el.getAttribute('data-lane'),
      avg: parseFloat(el.getAttribute('data-avg')),
      value: el.getAttribute('data-value') || '',
      state: el.getAttribute('data-state') || 'empty',
      ok: false   // unusual value confirmed by the user
    };
  });
  var active = -1;
  rows.forEach(function (r) { if (r.el.classList.contains('is-active')) active = r.i; });
  var history = [];
  var timers = [];

  function fmt(n) { return n.toFixed(2).replace('.', ','); }
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }
  function say(text) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = text; }, 30); } }
  function editable(r) { return r.state === 'empty' || r.state === 'draft' || r.state === 'warn' || r.state === 'error'; }
  function filled(r) { return (r.state === 'draft' || r.state === 'warn') && r.value !== ''; }

  function deviation(r) {
    var n = parseInt(r.value, 10);
    if (isNaN(n) || isNaN(r.avg)) return 0;
    return n - r.avg;
  }

  /* -- rendering ---------------------------------------------------------- */
  function renderRow(r) {
    var el = r.el;
    ['empty', 'draft', 'warn', 'error', 'device', 'synced'].forEach(function (s) {
      el.classList.toggle('is-' + s, r.state === s);
    });
    el.classList.toggle('is-active', r.i === active);
    r.input.value = r.value;
    r.input.readOnly = !editable(r);
    r.input.setAttribute('aria-invalid', r.state === 'error' ? 'true' : 'false');
    r.status.innerHTML = '<span class="al-st al-st--' + r.state + '"><span class="v-icon ' + ICON[r.state] +
      '" aria-hidden="true"></span>' + WORD[r.state] + '</span>';

    var note = '';
    if (r.state === 'error') {
      note = '<span class="v-icon v-icon--alert-circle" aria-hidden="true"></span><span><strong>' + r.value +
        ' — більше за 300.</strong> Звірте з табло</span>';
      r.note.className = 'al-row__note al-row__note--error';
    } else if (r.state === 'warn' && !r.ok) {
      var d = deviation(r);
      note = '<span class="v-icon v-icon--alert-triangle" aria-hidden="true"></span><span><strong>На ' +
        Math.round(Math.abs(d)) + (d < 0 ? ' нижче' : ' вище') + '</strong> за середній (' + fmt(r.avg) + ')</span>';
      r.note.className = 'al-row__note';
    }
    r.note.innerHTML = note;
    r.note.hidden = note === '';
  }

  function queueSize() {
    return baseQueue + rows.filter(function (r) { return r.state === 'device'; }).length;
  }

  function renderPill() {
    if (!pill) return;
    var q = queueSize();
    var cls, icon, word;
    if (OFFLINE) { cls = 'offline'; icon = '<span class="v-icon v-icon--cloud-off" aria-hidden="true"></span>'; word = 'Офлайн'; }
    else if (q > 0) { cls = 'syncing'; icon = '<span class="v-spinner" aria-hidden="true"></span>'; word = 'Надсилаємо'; }
    else { cls = 'saved'; icon = '<span class="v-icon v-icon--check" aria-hidden="true"></span>'; word = 'Збережено'; }
    pill.className = 'v-sync v-sync--' + cls;
    pill.innerHTML = icon + word + (q > 0 ? ' <span class="v-sync__count">' + q + '</span>' : '');
    if (queueOut) queueOut.textContent = q;
  }

  function renderDock() {
    var hasError = rows.some(function (r) { return r.state === 'error'; });
    var toSave = rows.filter(filled).length;
    var allDone = rows.every(function (r) { return r.state === 'device' || r.state === 'synced'; });
    dock.setAttribute('data-mode', allDone ? 'done' : 'entry');
    if (hasError) {
      saveBtn.setAttribute('aria-disabled', 'true');
      saveBtn.className = 'v-btn v-btn--block';
      saveLabel.textContent = 'Спершу виправте помилку';
      saveCount.hidden = true;
    } else {
      saveBtn.setAttribute('aria-disabled', toSave ? 'false' : 'true');
      saveBtn.className = 'v-btn v-btn--block ' + (toSave ? 'v-btn--accent' : '');
      saveLabel.textContent = 'Зберегти все';
      saveCount.hidden = false;
      saveCount.textContent = toSave + ' з ' + rows.length;
    }
  }

  function render() { rows.forEach(renderRow); renderPill(); renderDock(); }

  /* -- editing ------------------------------------------------------------ */
  function remember(r) { history.push({ i: r.i, value: r.value, state: r.state, ok: r.ok, active: active }); }

  function setActive(i) {
    active = i;
    rows.forEach(renderRow);
    var r = rows[i];
    if (r && r.el.scrollIntoView) r.el.scrollIntoView({ block: 'nearest' });
  }

  function shake(r) {
    r.el.classList.remove('is-shake');
    void r.el.offsetWidth;
    r.el.classList.add('is-shake');
  }

  function validate(r) {
    if (r.value === '') { r.state = 'empty'; return; }
    var n = parseInt(r.value, 10);
    r.state = n > 300 ? 'error' : 'draft';
    r.ok = false;
  }

  function commit(r) {
    validate(r);
    if (r.state === 'draft' && Math.abs(deviation(r)) >= THRESHOLD) {
      r.state = 'warn';
      say(r.name + ': ' + r.value + '. Значно відрізняється від середнього ' + fmt(r.avg) + '. Звірте з табло.');
    }
  }

  function advance() {
    for (var k = 1; k <= rows.length; k++) {
      var j = active + k;
      if (j >= rows.length) break;
      if (rows[j].state === 'empty') { setActive(j); return; }
    }
    for (var m = active + 1; m < rows.length; m++) {
      if (editable(rows[m])) { setActive(m); return; }
    }
    setActive(-1);
    say('Усі результати введено. Перевірте й натисніть «Зберегти все».');
  }

  function press(key) {
    var r = rows[active];
    if (key === 'undo') return undo();
    if (!r) { return; }
    if (!editable(r)) { toast('info', 'Цей результат уже збережено', 'Змінити його можна через «Виправити».'); return; }

    if (/^\d$/.test(key)) {
      if (r.value.length >= 3) { shake(r); return; }
      remember(r);
      r.value = (r.value === '0' ? '' : r.value) + key;
      validate(r);
      if (r.value.length === 3 && r.state !== 'error') { commit(r); render(); advance(); return; }
      if (r.state === 'error') say(r.value + ' — більше за 300.');
    } else if (key === 'back') {
      if (r.value === '') return;
      remember(r);
      r.value = r.value.slice(0, -1);
      validate(r);
    } else if (key === 'next') {
      if (r.state === 'error') { shake(r); say('Результат більше за 300. Виправте, щоб перейти далі.'); return; }
      if (r.value !== '') { remember(r); commit(r); }
      render();
      advance();
      return;
    }
    render();
  }

  function undo() {
    var h = history.pop();
    if (!h) { say('Немає що відміняти'); return; }
    var r = rows[h.i];
    r.value = h.value; r.state = h.state; r.ok = h.ok;
    active = h.i;
    render();
    say('Відмінено. ' + r.name + ': ' + (r.value || 'порожньо'));
  }

  /* -- saving ------------------------------------------------------------- */
  function openSheet(open) {
    if (!sheet) return;
    sheet.hidden = !open;
    scrim.hidden = !open;
    if (open) {
      var warn = rows.filter(function (r) { return r.state === 'warn' && !r.ok; });
      var box = sheet.querySelector('[data-checks]');
      box.innerHTML = warn.map(function (r) {
        var d = deviation(r);
        return '<div class="al-check"><span class="al-check__who">' + r.name + '</span>' +
          '<span class="al-check__meta">Доріжка ' + r.lane + ' · сер. ' + fmt(r.avg) + ' · ' +
          (d < 0 ? '−' : '+') + Math.round(Math.abs(d)) + '</span>' +
          '<span class="al-check__val">' + r.value + '</span></div>';
      }).join('');
      var first = sheet.querySelector('[data-confirm]');
      if (!FROZEN && first) first.focus({ preventScroll: true });
    }
  }

  function save(force) {
    // Every value goes through the same checks as «Далі», including the one
    // still being typed, so nothing unusual is saved unseen.
    rows.forEach(function (r) { if (r.state === 'draft') commit(r); });
    render();
    if (saveBtn.getAttribute('aria-disabled') === 'true') {
      var bad = rows.filter(function (r) { return r.state === 'error'; })[0];
      if (bad) { setActive(bad.i); shake(bad); say('Спершу виправте ' + bad.value + ' — більше за 300.'); }
      return;
    }
    var pending = rows.filter(function (r) { return r.state === 'warn' && !r.ok; });
    if (pending.length && !force) { openSheet(true); return; }
    var saved = rows.filter(filled);
    saved.forEach(function (r) { r.state = 'device'; r.ok = true; });
    history = [];
    active = -1;
    render();
    var n = saved.length;
    var word = n + ' ' + plural(n, 'результат', 'результати', 'результатів');
    if (OFFLINE) {
      toast('pending', 'Збережено на телефоні', word + ' · надішлемо, щойно буде звʼязок', saved);
    } else {
      toast('success', 'Збережено ' + n + ' з ' + rows.length, 'Надсилаємо через 5 с', saved, true);
      if (!FROZEN) timers.push(setTimeout(function () { sync(saved); }, UNDO_MS));
    }
    say('Збережено ' + word + '.');
  }

  function sync(list) {
    list.forEach(function (r) { if (r.state === 'device') r.state = 'synced'; });
    render();
  }

  function undoSave(list) {
    timers.forEach(clearTimeout); timers = [];
    list.forEach(function (r) { if (r.state === 'device') { r.state = 'draft'; r.ok = false; commit(r); } });
    clearToasts();
    render();
    say('Збереження скасовано. Значення залишилися в полях.');
  }

  function clearToasts() { if (toastSlot) toastSlot.innerHTML = ''; }

  function toast(kind, title, text, list, timer) {
    if (!toastSlot) return;
    clearToasts();
    var icon = { success: 'v-icon--check-circle', pending: 'v-icon--clock', info: 'v-icon--info' }[kind];
    var t = document.createElement('div');
    t.className = 'v-toast v-toast--' + (kind === 'info' ? 'static' : kind) + (FROZEN ? ' v-toast--static' : '');
    t.setAttribute('role', 'status');
    t.innerHTML = '<span class="v-icon ' + icon + '" aria-hidden="true"></span>' +
      '<p class="v-toast__text"><strong>' + title + '</strong>' + text +
      (timer ? '<span class="al-toast__timer" style="--p: 64%"></span>' : '') + '</p>' +
      (list ? '<button class="v-toast__action" type="button">Скасувати</button>' : '');
    if (list) t.querySelector('button').addEventListener('click', function () { undoSave(list); });
    toastSlot.appendChild(t);
    if (!FROZEN) setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, list ? 8000 : 4000);
  }

  /* -- events ------------------------------------------------------------- */
  app.addEventListener('click', function (e) {
    var key = e.target.closest('[data-key]');
    if (key) { press(key.getAttribute('data-key')); return; }
    var act = e.target.closest('[data-action]');
    if (act) {
      var a = act.getAttribute('data-action');
      if (a === 'save') save(false);
      if (a === 'confirm') { rows.forEach(function (r) { if (r.state === 'warn') r.ok = true; }); openSheet(false); save(true); }
      if (a === 'fix') {
        openSheet(false);
        var w = rows.filter(function (r) { return r.state === 'warn' && !r.ok; })[0];
        if (w) { remember(w); w.value = ''; w.state = 'empty'; setActive(w.i); render(); }
      }
      return;
    }
    var row = e.target.closest('.al-row');
    if (row) {
      var r = rows[Array.prototype.indexOf.call(list.children, row)];
      if (!r) return;
      if (!editable(r)) { toast('info', 'Цей результат уже збережено', 'Змінити його можна через «Виправити».'); return; }
      setActive(r.i);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('textarea, input:not(.al-score)')) return;
    if (/^\d$/.test(e.key)) { press(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { press('back'); e.preventDefault(); }
    else if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('al-score')) { press('next'); e.preventDefault(); }
  });

  /* -- presets (?state=…) for the flow page ------------------------------ */
  function set(i, value, st) { rows[i].value = value; rows[i].state = st; }
  if (state === 'error') {
    set(2, '310', 'error');
    active = 2;
  } else if (state === 'confirm') {
    set(2, '196', 'draft'); set(3, '233', 'draft');
    active = -1;
  } else if (state === 'saved') {
    set(0, '227', 'synced'); set(1, '182', 'synced'); set(2, '196', 'device'); set(3, '233', 'device');
    active = -1;
  }
  render();
  if (state === 'confirm') save(false);
  if (state === 'saved') toast('success', 'Збережено 4 з 4', 'Надсилаємо…', rows.slice(2));
})();
