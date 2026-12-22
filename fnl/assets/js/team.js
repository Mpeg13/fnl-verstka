/* ==========================================================================
   ФНЛ Fantasy · «Моя команда» (team.html)
   Вкладки «Поле / Трансферы», полоса туров, фильтры и сортировка трансферов,
   модалки состава и игрока, пейджер-демо, синхронизация вкладки с URL.
   Зависимость: window.FNL из shell.js (загружается раньше).
   ========================================================================== */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    if (window.FNL && window.FNL.esc) return window.FNL.esc(v);
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(text) { if (window.FNL && window.FNL.toast) window.FNL.toast(text); }
  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function posClass(pos) {
    return pos === 'ВР' ? 'gk' : pos === 'ЗЩ' ? 'def' : pos === 'ПЗ' ? 'mid' : 'fwd';
  }
  function pluralOchki(n) {
    n = Math.abs(Math.round(Number(n) || 0));
    if (n % 100 >= 11 && n % 100 <= 14) return 'очков';
    var d = n % 10;
    if (d === 1) return 'очко';
    if (d === 2 || d === 3 || d === 4) return 'очка';
    return 'очков';
  }

  var SORT_LABEL = {
    points: 'по очкам',
    pop: 'по популярности',
    goals: 'по голам',
    assists: 'по передачам',
    form: 'по форме'
  };

  function init() {
    /* ================= ВКЛАДКИ ================= */
    var tabs = $$('.tm-tab');
    var panels = { pitch: $('#panel-pitch'), transfers: $('#panel-transfers') };
    var board = $('#teamBoard');
    var currentTab = 'pitch';

    function scrollToBoard(smooth) {
      if (!board) return;
      try {
        board.scrollIntoView({ behavior: smooth && !reduceMotion() ? 'smooth' : 'auto', block: 'start' });
      } catch (e) { board.scrollIntoView(); }
    }

    function syncUrl(tab) {
      try {
        var u = new URL(location.href);
        if (tab === 'transfers') {
          u.searchParams.set('tab', 'transfers');
          if (u.hash === '#transfers') u.hash = '';
        } else {
          u.searchParams.delete('tab');
          u.searchParams.delete('club');
          if (u.hash === '#transfers') u.hash = '';
        }
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* file:// или старый браузер — просто не синхронизируем URL */ }
    }

    function activateTab(name, opts) {
      opts = opts || {};
      if (name !== 'pitch' && name !== 'transfers') name = 'pitch';
      currentTab = name;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === name;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      Object.keys(panels).forEach(function (k) {
        if (panels[k]) panels[k].hidden = (k !== name);
      });
      if (opts.url) syncUrl(name);
      if (opts.focus) {
        var active = tabs.filter(function (t) { return t.getAttribute('data-tab') === name; })[0];
        if (active) active.focus();
      }
      if (name === 'transfers') setTimeout(updateScrollHint, 40);
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        activateTab(t.getAttribute('data-tab'), { url: true });
      });
    });

    var tabsWrap = $('.tm-tabs');
    if (tabsWrap) {
      tabsWrap.addEventListener('keydown', function (e) {
        var keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
        if (keys.indexOf(e.key) === -1) return;
        e.preventDefault();
        var order = tabs.map(function (t) { return t.getAttribute('data-tab'); });
        var idx = order.indexOf(currentTab);
        if (e.key === 'ArrowRight') idx = (idx + 1) % order.length;
        else if (e.key === 'ArrowLeft') idx = (idx - 1 + order.length) % order.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = order.length - 1;
        activateTab(order[idx], { url: true, focus: true });
      });
    }

    var qs = {};
    try { qs = new URLSearchParams(location.search); } catch (e) {}
    var initial = (qs.get('tab') === 'transfers' || qs.get('club') || location.hash === '#transfers') ? 'transfers' : 'pitch';
    activateTab(initial, { url: false });
    if (initial === 'transfers') {
      requestAnimationFrame(function () {
        setTimeout(function () { scrollToBoard(false); }, 20);
      });
    }

    window.addEventListener('hashchange', function () {
      if (location.hash === '#transfers') {
        activateTab('transfers', { url: false });
        scrollToBoard(false);
      }
    });
    window.addEventListener('popstate', function () {
      var p = {};
      try { p = new URLSearchParams(location.search); } catch (e) {}
      var t = (p.get('tab') === 'transfers' || location.hash === '#transfers') ? 'transfers' : 'pitch';
      if (t !== currentTab) activateTab(t, { url: false });
    });

    /* ================= ПОЛОСА ТУРОВ ================= */
    var tours = $$('.tour');
    var strip = $('#tourStrip');
    var tourPrev = $('#tourPrev');
    var tourNext = $('#tourNext');
    var tourSummary = $('#tourSummary');
    var tourTouched = false;

    function setActiveTour(btn, opts) {
      opts = opts || {};
      if (!btn) return;
      tours.forEach(function (t) {
        var on = t === btn;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (tourSummary) {
        var n = btn.getAttribute('data-tour');
        var p = Number(btn.getAttribute('data-points'));
        tourSummary.textContent = n + ' тур · ' + p + ' ' + pluralOchki(p);
      }
      if (opts.smoothScroll && strip) {
        try {
          btn.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
        } catch (e) { /* noop */ }
      }
    }

    function updateTourArrows() {
      if (!strip || !tourPrev || !tourNext) return;
      var max = strip.scrollWidth - strip.clientWidth;
      tourPrev.disabled = strip.scrollLeft <= 2;
      tourNext.disabled = strip.scrollLeft >= max - 2;
    }

    tours.forEach(function (t) {
      t.addEventListener('click', function () {
        tourTouched = true;
        setActiveTour(t);
        updateTourArrows();
      });
    });

    if (strip) {
      strip.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) === -1) return;
        e.preventDefault();
        var idx = tours.indexOf(document.activeElement);
        if (idx < 0) idx = tours.indexOf($('.tour.is-active'));
        if (idx < 0) idx = 0;
        if (e.key === 'ArrowRight') idx = Math.min(tours.length - 1, idx + 1);
        else if (e.key === 'ArrowLeft') idx = Math.max(0, idx - 1);
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tours.length - 1;
        tourTouched = true;
        setActiveTour(tours[idx], { smoothScroll: true });
        tours[idx].focus();
        updateTourArrows();
      });
      strip.addEventListener('scroll', updateTourArrows, { passive: true });
      strip.addEventListener('pointerdown', function () { tourTouched = true; });
    }

    if (tourPrev && strip) {
      tourPrev.addEventListener('click', function () {
        tourTouched = true;
        strip.scrollBy({ left: -Math.max(240, Math.round(strip.clientWidth * 0.5)), behavior: reduceMotion() ? 'auto' : 'smooth' });
      });
    }
    if (tourNext && strip) {
      tourNext.addEventListener('click', function () {
        tourTouched = true;
        strip.scrollBy({ left: Math.max(240, Math.round(strip.clientWidth * 0.5)), behavior: reduceMotion() ? 'auto' : 'smooth' });
      });
    }
    window.addEventListener('resize', function () { updateTourArrows(); updateScrollHint(); });

    if (strip) {
      // стартовое состояние: активен 21-й тур, полоса прокручена к нему
      requestAnimationFrame(function () {
        if (!tourTouched) strip.scrollLeft = strip.scrollWidth;
        updateTourArrows();
      });
      setTimeout(function () {
        if (!tourTouched) { strip.scrollLeft = strip.scrollWidth; updateTourArrows(); }
      }, 120);
    }

    /* ================= ТРАНСФЕРЫ: ФИЛЬТРЫ И СОРТИРОВКА ================= */
    var form = $('#trFilters');
    var searchEl = $('#trSearch');
    var posEl = $('#trPos');
    var clubEl = $('#trClub');
    var priceFromEl = $('#trPriceFrom');
    var priceToEl = $('#trPriceTo');
    var sortEl = $('#trSort');
    var tbody = $('#transferBody');
    var tableWrap = $('#trTableWrap');
    var emptyEl = $('#trEmpty');
    var countEl = $('#trCount');
    var showingEl = $('#trShowing');
    var resetEl = $('#trReset');
    var emptyResetEl = $('#trEmptyReset');
    var sortTh = $('.tr-th-sort');
    var scrollWrap = $('.tr-table-wrap .table-scroll');
    var scrollHint = $('#trScrollHint');
    var rows = tbody ? $$('tr[data-name]', tbody) : [];
    var data = rows.map(function (tr) {
      var d = tr.dataset;
      return {
        el: tr,
        idx: Number(d.idx || 0),
        name: d.name || '',
        nameNorm: (d.name || '').toLowerCase().replace(/ё/g, 'е'),
        pos: d.pos || '',
        club: d.club || '',
        points: Number(d.points || 0),
        price: Number(d.price || 0),
        pop: Number(d.pop || 0),
        goals: Number(d.goals || 0),
        assists: Number(d.assists || 0),
        form: Number(d.form || 0)
      };
    });
    var total = data.length;

    // глубокие ссылки: ?tab=transfers&club=nn — сразу открываем трансферы с фильтром по клубу
    var qsClub = qs.get ? qs.get('club') : null;
    if (qsClub && clubEl) {
      var hasClubOpt = Array.prototype.some.call(clubEl.options, function (o) { return o.value === qsClub; });
      if (hasClubOpt) clubEl.value = qsClub;
    }

    function updateScrollHint() {
      if (!scrollHint || !scrollWrap) return;
      var over = scrollWrap.scrollWidth > scrollWrap.clientWidth + 1;
      scrollHint.hidden = !over;
    }

    function normQuery(v) { return String(v || '').toLowerCase().replace(/ё/g, 'е').trim(); }
    function numOrNull(v) {
      if (v === '' || v == null) return null;
      var n = Number(String(v).replace(',', '.'));
      return isFinite(n) ? n : null;
    }

    function applyFilters() {
      if (!tbody) return;
      var q = normQuery(searchEl ? searchEl.value : '');
      var pos = posEl ? posEl.value : '';
      var club = clubEl ? clubEl.value : '';
      var from = numOrNull(priceFromEl ? priceFromEl.value : '');
      var to = numOrNull(priceToEl ? priceToEl.value : '');
      var sortKey = sortEl ? sortEl.value : 'points';

      var filtered = data.filter(function (d) {
        if (q && d.nameNorm.indexOf(q) === -1) return false;
        if (pos && d.pos !== pos) return false;
        if (club && d.club !== club) return false;
        if (from !== null && d.price < from) return false;
        if (to !== null && d.price > to) return false;
        return true;
      });

      filtered.sort(function (a, b) {
        var diff = (b[sortKey] || 0) - (a[sortKey] || 0);
        if (diff !== 0) return diff;
        if (sortKey !== 'points') {
          var p = b.points - a.points;
          if (p !== 0) return p;
        }
        return a.idx - b.idx;
      });

      // прячем всё, затем возвращаем отфильтрованные в нужном порядке
      data.forEach(function (d) { d.el.hidden = true; });
      var frag = document.createDocumentFragment();
      filtered.forEach(function (d) { d.el.hidden = false; frag.appendChild(d.el); });
      tbody.appendChild(frag);

      if (countEl) countEl.textContent = 'Найдено: ' + filtered.length;
      if (showingEl) {
        showingEl.textContent = 'Показано ' + filtered.length + ' из ' + total + ' игроков · ' + (SORT_LABEL[sortKey] || SORT_LABEL.points);
      }

      var hasRows = filtered.length > 0;
      if (tableWrap) tableWrap.hidden = !hasRows;
      if (emptyEl) emptyEl.hidden = hasRows;

      if (sortTh) {
        var on = sortKey === 'points';
        sortTh.classList.toggle('is-sorted', on);
        if (on) sortTh.setAttribute('aria-sort', 'descending');
        else sortTh.removeAttribute('aria-sort');
      }
      updateScrollHint();
      return filtered.length;
    }

    function resetFilters(silent) {
      if (searchEl) searchEl.value = '';
      if (posEl) posEl.value = '';
      if (clubEl) clubEl.value = '';
      if (priceFromEl) priceFromEl.value = '';
      if (priceToEl) priceToEl.value = '';
      if (sortEl) sortEl.value = 'points';
      applyFilters();
      if (!silent) toast('Фильтры сброшены');
    }

    if (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); applyFilters(); });
      form.addEventListener('input', function (e) {
        if (e.target === searchEl || e.target === priceFromEl || e.target === priceToEl) applyFilters();
      });
      form.addEventListener('change', function (e) {
        if (e.target === posEl || e.target === clubEl || e.target === sortEl) applyFilters();
      });
    }
    if (resetEl) resetEl.addEventListener('click', function () { resetFilters(false); });
    if (emptyResetEl) emptyResetEl.addEventListener('click', function () { resetFilters(false); });

    applyFilters();

    // пейджер-демо: активна только первая страница, остальные — с тостом
    $$('.tr-pg').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled || btn.classList.contains('is-active')) return;
        toast('Демо: доступна первая страница');
      });
    });

    // строка Грулева ведёт на player.html (клик по всей строке)
    if (tbody) {
      tbody.addEventListener('click', function (e) {
        if (e.target.closest('a, button')) return;
        var tr = e.target.closest('tr.tr-row--link');
        if (tr && tr.getAttribute('data-href')) {
          location.href = tr.getAttribute('data-href');
        }
      });
    }

    /* ================= МОДАЛКИ ================= */
    function capBadge(d) {
      if (!d.cap) return '';
      var gold = (d.cap === 'К' || d.cap === 'Капитан');
      return '<span class="badge ' + (gold ? 'badge--gold' : 'badge--teal') + '">' + esc(d.cap) + '</span>';
    }

    function openSquadModal() {
      if (!window.FNL || !window.FNL.modal) return;
      var groups = [
        ['fwd', 'Атака'],
        ['mid', 'Полузащита'],
        ['def', 'Защита'],
        ['gk', 'Вратарь']
      ];
      var html = '<div class="modal__kicker">Состав · 21 тур</div>' +
        '<h2 class="modal__title">Мой состав</h2>' +
        '<p class="modal__text">«Локо» заявил 15 игроков по схеме 4-4-2. Капитан — Поярков Н. (12 очков), вице-капитан — Ломаев И. (2 очка). Стоимость состава — 90.5, замены — 0 из 3.</p>' +
        '<div class="sqm">';
      groups.forEach(function (g) {
        var cards = $$('.pitch__row--' + g[0] + ' [data-player-card]');
        if (!cards.length) return;
        html += '<div class="sqm__group"><h4>' + g[1] + ' · ' + cards.length + '</h4><ul class="sqm__list">';
        cards.forEach(function (c) {
          var d = c.dataset;
          html += '<li class="sqm__item"><span class="pos pos--' + posClass(d.pos) + '">' + esc(d.pos) + '</span>' +
            '<span class="sqm__name">' + esc(d.name) + '</span>' +
            '<span class="sqm__pts' + (d.points === '–' ? ' is-empty' : '') + '">' + esc(d.points) + '</span></li>';
        });
        html += '</ul></div>';
      });
      var bench = $$('.bench__item');
      if (bench.length) {
        html += '<div class="sqm__group"><h4>Скамейка · ' + bench.length + '</h4><ul class="sqm__list">';
        bench.forEach(function (c) {
          var d = c.dataset;
          html += '<li class="sqm__item"><span class="pos pos--' + posClass(d.pos) + '">' + esc(d.pos) + '</span>' +
            '<span class="sqm__name">' + esc(d.name) + '</span>' +
            '<span class="sqm__pts' + (d.points === '–' ? ' is-empty' : '') + '">' + esc(d.points) + '</span></li>';
        });
        html += '</ul></div>';
      }
      html += '</div>' +
        '<div class="sqm__sum"><span>Сумма состава · 15 игроков</span><b>90.5</b></div>' +
        '<div class="modal__foot"><button class="btn" type="button" data-goto-transfers><span>К трансферам</span></button>' +
        '<button class="btn btn--ghost" type="button" data-modal-close><span>Закрыть</span></button></div>';
      window.FNL.modal.open(html, { size: 'modal__panel--wide', label: 'Мой состав' });
    }

    function openPlayerModal(card) {
      if (!window.FNL || !window.FNL.modal) return;
      var d = card.dataset;
      var pts = d.points === '–' ? '–' : d.points;
      var kind = d.kind === 'bench' ? 'Скамейка' : 'Стартовый состав';
      var html = '<div class="modal__kicker">' + kind + ' · 21 тур</div>' +
        '<h2 class="modal__title">' + esc(d.name) + '</h2>' +
        '<div class="pm-tags">' +
          '<span class="pos pos--' + posClass(d.pos) + '">' + esc(d.pos) + '</span>' +
          '<span class="chip">Цена <b>' + esc(d.price) + '</b></span>' +
          '<span class="chip">Очки <b>' + esc(pts) + '</b></span>' +
          capBadge(d) +
        '</div>' +
        '<div class="pm-grid">' +
          '<div class="pm-cell"><span>Позиция</span><b>' + esc(d.pos) + '</b></div>' +
          '<div class="pm-cell"><span>Цена</span><b>' + esc(d.price) + '</b></div>' +
          '<div class="pm-cell"><span>Очки</span><b>' + esc(pts) + '</b></div>' +
        '</div>' +
        '<p class="pm-note">Игрок в заявке «Локо» на 21-й тур. Заменить его можно во вкладке «Трансферы»: фильтры по позиции, клубу и цене помогут подобрать замену.</p>' +
        '<div class="modal__foot"><button class="btn" type="button" data-goto-transfers><span>К трансферам</span></button>' +
        '<button class="btn btn--ghost" type="button" data-modal-close><span>Закрыть</span></button></div>';
      window.FNL.modal.open(html, { size: '', label: d.name });
    }

    /* ================= ОБЩАЯ ДЕЛЕГАЦИЯ КЛИКОВ ================= */
    document.addEventListener('click', function (e) {
      var squadBtn = e.target.closest('[data-action="squad"]');
      if (squadBtn) {
        e.preventDefault();
        openSquadModal();
        return;
      }
      var jump = e.target.closest('[data-tab-jump]');
      if (jump) {
        e.preventDefault();
        activateTab(jump.getAttribute('data-tab-jump'), { url: true });
        scrollToBoard(true);
        return;
      }
      var go = e.target.closest('[data-goto-transfers]');
      if (go) {
        e.preventDefault();
        if (window.FNL && window.FNL.modal) window.FNL.modal.close();
        activateTab('transfers', { url: true });
        setTimeout(function () { scrollToBoard(true); }, 30);
        return;
      }
      var card = e.target.closest('[data-player-card]');
      if (card) {
        e.preventDefault();
        openPlayerModal(card);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
