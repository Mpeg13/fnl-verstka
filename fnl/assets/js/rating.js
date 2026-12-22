/* ==========================================================================
   ФНЛ Fantasy · новая вёрстка (fnl.pro)
   rating.js — контроллер таблицы рейтинга для rating.html и league.html:
   поиск по команде, сортировка по «Итого» и турам, переключение лиги
   «Общая / Тест» (на rating.html), пейджер-демо, подсказка о горизонтальном
   скролле. Данные лежат в <script type="application/json" id="rtData">.
   ========================================================================== */
(function () {
  'use strict';

  var dataEl = document.getElementById('rtData');
  var table = document.getElementById('rtTable');
  var tbody = document.getElementById('rtBody');
  if (!dataEl || !table || !tbody) return;

  var DATA;
  try { DATA = JSON.parse(dataEl.textContent || dataEl.innerText || '{}'); }
  catch (err) { return; }

  var TOURS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21];
  var isLeague = document.body.getAttribute('data-page') === 'league';
  var DEFAULT_SORT = { key: 'total', dir: 'desc' };

  var el = {
    scroll: document.getElementById('rtScroll'),
    search: document.getElementById('rtSearch'),
    clear: document.getElementById('rtClear'),
    summary: document.getElementById('rtSummary'),
    resetSort: document.getElementById('rtResetSort'),
    hint: document.getElementById('rtHint'),
    pager: document.getElementById('rtPager'),
    pagerNote: document.getElementById('rtPagerNote'),
    under: document.getElementById('rtUnder'),
    empty: document.getElementById('rtEmpty'),
    emptyQ: document.getElementById('rtEmptyQ'),
    emptyReset: document.getElementById('rtEmptyReset'),
    title: document.getElementById('rtTitle'),
    eyebrow: document.getElementById('rtEyebrow'),
    heroLead: document.getElementById('rtHeroLead'),
    testLink: document.getElementById('rtTestLink'),
    stat3K: document.getElementById('rtStat3K'),
    stat3V: document.getElementById('rtStat3V'),
    seg: document.getElementById('rtLeagueSeg')
  };

  var state = {
    dataset: 'general', // general | test (только для rating.html)
    q: '',
    sortKey: DEFAULT_SORT.key,
    sortDir: DEFAULT_SORT.dir
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(v) {
    return String(v || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }
  function plural(n, one, few, many) {
    n = Math.abs(n) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }
  function source() {
    if (isLeague) return DATA.league || [];
    return state.dataset === 'test' ? (DATA.league || []) : (DATA.rating || []);
  }
  function valueOf(r, key) {
    if (key === 'total') return Number(r.total) || 0;
    return Number(r.scores && r.scores[Number(key.slice(1))]) || 0;
  }
  function sortLabel(key, dir) {
    var name = key === 'total' ? 'Итого' : (TOURS[Number(key.slice(1))] + ' тур');
    return name + (dir === 'asc' ? ' ↑' : ' ↓');
  }
  function medalOf(r) {
    var cls = ' ' + (r.cls || '') + ' ';
    if (cls.indexOf(' gold ') !== -1) return 'gold';
    if (cls.indexOf(' silver ') !== -1) return 'silver';
    if (cls.indexOf(' copper ') !== -1) return 'copper';
    return '';
  }
  function isSelf(r) {
    return (' ' + (r.cls || '') + ' ').indexOf(' active ') !== -1;
  }

  /* ---------- разметка строки ---------- */
  function rowHTML(r) {
    var medal = medalOf(r);
    var self = isSelf(r);
    var cls = ['rt-row'];
    if (medal) cls.push('rt-row--' + medal);
    if (self) cls.push('is-self');

    var rank = medal
      ? '<span class="rt-rank rt-rank--' + medal + '">' + esc(r.rank) + '</span>'
      : '<span class="rt-rank">' + esc(r.rank) + '</span>';

    var cells = '';
    for (var i = 0; i < TOURS.length; i++) {
      cells += '<td class="rt-td rt-td--tour">' + esc(r.scores[i]) + '</td>';
    }

    return '<tr class="' + cls.join(' ') + '">' +
      '<td class="rt-td rt-td--rank">' + rank + '</td>' +
      '<td class="rt-td rt-td--team"><span class="rt-teamwrap">' +
        '<span class="rt-team" title="' + esc(r.name) + '">' + esc(r.name) + '</span>' +
        (self ? '<span class="rt-team__me" title="Моя команда">моя</span>' : '') +
      '</span></td>' +
      cells +
      '<td class="rt-td rt-td--total">' + esc(r.total) + '</td>' +
      '</tr>';
  }

  /* ---------- фильтр + сортировка ---------- */
  function filteredSorted() {
    var src = source().slice();
    var q = norm(state.q);
    if (q) {
      src = src.filter(function (r) { return norm(r.name).indexOf(q) !== -1; });
    }
    var key = state.sortKey;
    var dir = state.sortDir === 'asc' ? 1 : -1;
    src.sort(function (a, b) {
      var d = (valueOf(a, key) - valueOf(b, key)) * dir;
      if (d !== 0) return d;
      // при равенстве — по месту в зачёте, затем по названию
      var ra = parseInt(a.rank, 10) || 99999;
      var rb = parseInt(b.rank, 10) || 99999;
      if (ra !== rb) return ra - rb;
      return String(a.name).localeCompare(String(b.name), 'ru');
    });
    return src;
  }

  /* ---------- шапка, статус, подсказки ---------- */
  function updateSortHeaders() {
    var ths = table.querySelectorAll('thead th');
    for (var i = 0; i < ths.length; i++) {
      var th = ths[i];
      var btn = th.querySelector('.rt-sort');
      if (!btn) continue;
      var key = btn.getAttribute('data-sort');
      var active = key === state.sortKey;
      th.setAttribute('aria-sort', active ? (state.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
      th.classList.toggle('is-sorted', active);
      var what = key === 'total' ? 'итоговым очкам' : (TOURS[Number(key.slice(1))] + ' туру');
      btn.setAttribute('aria-label', 'Сортировать по ' + what + (active ? (state.sortDir === 'asc' ? '. Сейчас по возрастанию' : '. Сейчас по убыванию') : ''));
    }
  }

  function updateSummary(shown, total) {
    if (!el.summary) return;
    var q = state.q.trim();
    var parts = [];
    if (isLeague || state.dataset === 'test') parts.push('Лига «Тест»');
    if (q) parts.push('Найдено ' + shown + ' из ' + total + ' ' + plural(total, 'команды', 'команд', 'команд'));
    else parts.push(shown + ' ' + plural(shown, 'команда', 'команды', 'команд'));
    parts.push('сортировка: <b>' + sortLabel(state.sortKey, state.sortDir) + '</b>');
    if (state.sortKey !== 'total') {
      parts.push(isLeague || state.dataset === 'test' ? '№ — место в лиге' : '№ — место в общем зачёте');
    }
    el.summary.innerHTML = parts.join(' · ');
  }

  function updateHint() {
    if (!el.hint || !el.scroll) return;
    var max = el.scroll.scrollWidth - el.scroll.clientWidth;
    var text;
    if (max <= 2) text = 'Все 19 туров на экране';
    else if (el.scroll.scrollLeft <= 2) text = 'Показаны первые туры — прокрутите вправо к 21 туру';
    else if (el.scroll.scrollLeft >= max - 2) text = 'Показаны последние туры — прокрутите влево к началу сезона';
    else text = 'Прокрутите таблицу влево или вправо, чтобы увидеть остальные туры';
    el.hint.textContent = text;
  }

  function updatePager(shown) {
    var q = state.q.trim();
    var testMode = isLeague || state.dataset === 'test';
    if (el.under) el.under.hidden = shown === 0;
    if (el.pager) el.pager.hidden = q !== '' || testMode;
    if (el.pagerNote) {
      if (q !== '') {
        el.pagerNote.hidden = false;
        el.pagerNote.innerHTML = isLeague ? 'Результаты поиска по участникам лиги.' : 'Результаты поиска — по первой странице рейтинга.';
      } else if (testMode) {
        el.pagerNote.hidden = false;
        el.pagerNote.innerHTML = '<b>Лига «Тест»:</b> 2 команды — весь рейтинг на одной странице.';
      } else {
        el.pagerNote.hidden = true;
        el.pagerNote.textContent = '';
      }
    }
  }

  /* ---------- отрисовка ---------- */
  function render() {
    var rows = filteredSorted();
    var total = source().length;
    tbody.innerHTML = rows.map(rowHTML).join('');
    var empty = rows.length === 0;
    if (el.scroll) el.scroll.hidden = empty;
    if (el.empty) el.empty.hidden = !empty;
    if (el.emptyQ) el.emptyQ.textContent = '«' + state.q.trim() + '»';
    if (el.hint && el.hint.parentNode) el.hint.parentNode.hidden = empty;
    if (el.resetSort) el.resetSort.hidden = (state.sortKey === DEFAULT_SORT.key && state.sortDir === DEFAULT_SORT.dir);
    updateSortHeaders();
    updateSummary(rows.length, total);
    updatePager(rows.length);
    if (!empty) requestAnimationFrame(updateHint);
  }

  function scrollToEnd() {
    if (!el.scroll || el.scroll.hidden) return;
    // по умолчанию показываем конец сезона: последние туры и «Итого»
    el.scroll.scrollLeft = el.scroll.scrollWidth;
    requestAnimationFrame(updateHint);
  }

  /* ---------- поиск ---------- */
  function clearSearch() {
    if (!el.search) return;
    el.search.value = '';
    state.q = '';
    if (el.clear) el.clear.hidden = true;
    render();
    try { el.search.focus({ preventScroll: true }); } catch (err) { el.search.focus(); }
  }
  if (el.search) {
    el.search.addEventListener('input', function () {
      state.q = el.search.value || '';
      if (el.clear) el.clear.hidden = state.q.length === 0;
      render();
    });
    el.search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el.search.value) {
        e.preventDefault();
        clearSearch();
      }
    });
  }
  if (el.clear) el.clear.addEventListener('click', clearSearch);
  if (el.emptyReset) el.emptyReset.addEventListener('click', clearSearch);

  /* ---------- сортировка ---------- */
  table.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.rt-sort') : null;
    if (!btn || !table.contains(btn)) return;
    var key = btn.getAttribute('data-sort');
    if (!key) return;
    if (state.sortKey === key) {
      state.sortDir = state.sortDir === 'desc' ? 'asc' : 'desc';
    } else {
      state.sortKey = key;
      state.sortDir = 'desc';
    }
    render();
  });
  if (el.resetSort) {
    el.resetSort.addEventListener('click', function () {
      state.sortKey = DEFAULT_SORT.key;
      state.sortDir = DEFAULT_SORT.dir;
      render();
    });
  }

  /* ---------- пейджер (демо: данные только первой страницы) ---------- */
  if (el.pager) {
    el.pager.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.rt-pager__btn') : null;
      if (!btn || btn.disabled) return;
      var p = btn.getAttribute('data-page');
      if (p === '1') return; // уже первая страница
      if (window.FNL && FNL.toast) FNL.toast('Демо: показана первая страница рейтинга');
    });
  }

  /* ---------- переключение лиги на rating.html ---------- */
  function readUrl() {
    if (isLeague) return 'general';
    try {
      return new URLSearchParams(location.search).get('league') === 'test' ? 'test' : 'general';
    } catch (err) {
      return /[?&]league=test(?:&|$)/.test(location.search) ? 'test' : 'general';
    }
  }

  function updateContext() {
    if (isLeague) return;
    var test = state.dataset === 'test';
    if (el.title) el.title.textContent = test ? 'Лига «Тест»' : 'Общий зачёт';
    if (el.eyebrow) el.eyebrow.textContent = test ? 'Лига «Тест» · сезон 2026/27 · 21 тур' : 'Сезон 2026/27 · 21 тур';
    if (el.testLink) el.testLink.hidden = !test;
    if (el.stat3K) el.stat3K.textContent = test ? 'Участников' : 'Страниц в зачёте';
    if (el.stat3V) el.stat3V.textContent = test ? '2' : '122';
    if (el.heroLead) {
      el.heroLead.innerHTML = test
        ? 'Рейтинг частной лиги «Тест»: <b>2 участника</b> после 21 тура. <b>Локо</b> лидирует с 601 очком, <b>Liver</b> отстаёт на 47. Лучший состав 21 тура — «Локо»: 48 очков и сумма 90.5.'
        : 'Общий зачёт фэнтези-лиги ФНЛ: очки команд за каждый тур. На первой странице — <b>топ-15 и «Локо»</b>, всего в зачёте — 122 страницы.';
    }
    document.title = test ? 'Рейтинг лиги «Тест» — ФНЛ Fantasy' : 'Рейтинг — ФНЛ Fantasy';
  }

  function syncLeagueButtons() {
    if (!el.seg) return;
    var btns = el.seg.querySelectorAll('[data-league]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-league') === state.dataset;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function applyDataset(name, push) {
    state.dataset = name === 'test' ? 'test' : 'general';
    state.sortKey = DEFAULT_SORT.key;
    state.sortDir = DEFAULT_SORT.dir;
    syncLeagueButtons();
    updateContext();
    if (push) {
      try {
        var u = location.pathname + (state.dataset === 'test' ? '?league=test' : '') + location.hash;
        history.pushState({ league: state.dataset }, '', u);
      } catch (err) { /* file:// — просто без URL */ }
    }
    render();
    scrollToEnd();
  }

  /* ---------- инициализация ---------- */
  if (!isLeague) {
    state.dataset = readUrl();
    syncLeagueButtons();
    if (el.seg) {
      el.seg.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-league]') : null;
        if (!btn) return;
        var name = btn.getAttribute('data-league');
        if (name === state.dataset) return;
        applyDataset(name, true);
      });
    }
    window.addEventListener('popstate', function () { applyDataset(readUrl(), false); });
    updateContext();
  }

  render();
  scrollToEnd();
  requestAnimationFrame(scrollToEnd);
  window.addEventListener('load', function () { scrollToEnd(); });
  if (el.scroll) el.scroll.addEventListener('scroll', updateHint, { passive: true });
  window.addEventListener('resize', updateHint);
})();
