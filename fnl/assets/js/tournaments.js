/* ==========================================================================
   ФНЛ Fantasy · Календарь турниров (data-page="tournaments")
   - активная вкладка якорной навигации при скролле;
   - плавный переход по якорям с учётом залипающей навигации;
   - фильтр турниров по формату (таблица + карточки, синхронно);
   - счётчик «Показано N из 9»;
   - корректное состояние при прямом заходе по хэшу.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var nav = doc.getElementById('tnNav');
  var linksWrap = doc.getElementById('pnavLinks');
  if (!nav || !linksWrap) return;

  var links = Array.prototype.slice.call(linksWrap.querySelectorAll('.pnav__a'));
  var sections = links.map(function (a) {
    var id = (a.getAttribute('href') || '').replace(/^#/, '');
    return id ? doc.getElementById(id) : null;
  });
  var valid = sections.every(Boolean);
  var current = -1;
  var clickLockUntil = 0;
  var LOCK_MS = 1600;

  // Реальная высота верхней полосы версий чуть больше --verbar-h (зависит от шрифта),
  // поэтому ставим залипающей навигации фактический top — иначе она прячется под полосу.
  function syncVerbar() {
    var vb = doc.querySelector('.verbar');
    if (!vb) return;
    var h = Math.round(vb.getBoundingClientRect().height);
    if (h > 0) nav.style.top = h + 'px';
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', syncVerbar);
  else syncVerbar();

  function offsetTop() {
    var verbar = doc.querySelector('.verbar');
    var vh = verbar ? verbar.getBoundingClientRect().height : 44;
    return vh + nav.getBoundingClientRect().height + 36;
  }

  function setActive(index, fromClick) {
    if (index < 0 || index >= links.length) return;
    if (index === current) return;
    current = index;
    links.forEach(function (a, i) {
      var on = i === index;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    // На узком экране подтягиваем активную вкладку в видимую часть полосы.
    var active = links[index];
    if (linksWrap.scrollWidth > linksWrap.clientWidth + 2 && active) {
      var left = active.offsetLeft - linksWrap.offsetLeft - 12;
      try { linksWrap.scrollTo({ left: Math.max(0, left), behavior: fromClick ? 'smooth' : 'auto' }); } catch (e) { linksWrap.scrollLeft = Math.max(0, left); }
    }
  }

  function computeActive() {
    if (!valid) return;
    var line = offsetTop();
    var idx = 0;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= line) idx = i;
    }
    // У самого низа страницы — последняя секция, даже если её верх не дошёл до линии.
    var atBottom = window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4;
    if (atBottom) idx = sections.length - 1;
    setActive(idx, false);
  }

  var ticking = false;
  function onScroll() {
    if (Date.now() < clickLockUntil) return;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      computeActive();
    });
  }
  function releaseLock() { clickLockUntil = 0; }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('wheel', releaseLock, { passive: true });
  window.addEventListener('touchstart', releaseLock, { passive: true });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'PageDown' || e.key === 'PageUp' || e.key === 'Home' || e.key === 'End' || e.key === ' ') releaseLock();
  });
  // Плавный скролл закончился — снимаем блокировку и фиксируем активную секцию.
  window.addEventListener('scrollend', function () {
    clickLockUntil = 0;
    computeActive();
  });
  window.addEventListener('resize', function () {
    syncVerbar();
    if (Date.now() >= clickLockUntil) computeActive();
  });

  links.forEach(function (a, i) {
    a.addEventListener('click', function () {
      clickLockUntil = Date.now() + LOCK_MS;
      setActive(i, true);
    });
  });

  function hashIndex() {
    var hash = (location.hash || '').replace(/^#/, '');
    if (!hash) return -1;
    var idx = -1;
    links.forEach(function (a, i) { if ((a.getAttribute('href') || '') === '#' + hash) idx = i; });
    return idx;
  }

  function jumpTo(target) {
    // html{scroll-behavior:smooth} из base.css делает и первоначальный прыжок по хэшу
    // долгим; для прямого захода ставим мгновенный скролл с учётом scroll-margin.
    var html = doc.documentElement;
    var prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    try { target.scrollIntoView({ block: 'start' }); } catch (e) { target.scrollIntoView(); }
    html.style.scrollBehavior = prev;
  }

  function jumpToHash() {
    var idx = hashIndex();
    if (idx >= 0) setActive(idx, true);
    var hash = (location.hash || '').replace(/^#/, '');
    var target = hash ? doc.getElementById(hash) : null;
    if (target) jumpTo(target);
    computeActive();
    // Если раскладка/шрифты догрузились после load — доводим позицию.
    requestAnimationFrame(function () {
      if (target) jumpTo(target);
      computeActive();
    });
  }

  function initFromLocation() {
    if (location.hash) jumpToHash(); else computeActive();
  }

  window.addEventListener('hashchange', function () {
    // Нативный плавный скролл к якорю; подсветку ставим сразу, финализируем по scrollend.
    clickLockUntil = Date.now() + LOCK_MS;
    var idx = hashIndex();
    if (idx >= 0) setActive(idx, true);
    else computeActive();
  });
  window.addEventListener('load', function () { syncVerbar(); requestAnimationFrame(initFromLocation); });
  if (doc.readyState === 'complete') { syncVerbar(); requestAnimationFrame(initFromLocation); }

  /* ---------- фильтр турниров по формату ---------- */
  var filterBtns = Array.prototype.slice.call(doc.querySelectorAll('.cal-filter [data-filter]'));
  var table = doc.getElementById('calTable');
  var cards = doc.getElementById('calCards');
  var countEl = doc.getElementById('calCount');
  if (filterBtns.length && table) {
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr[data-format]'));
    var cardEls = cards ? Array.prototype.slice.call(cards.querySelectorAll('[data-format]')) : [];
    var total = rows.length;

    function applyFilter(value) {
      var shown = 0;
      rows.forEach(function (row) {
        var on = value === 'all' || row.getAttribute('data-format') === value;
        row.hidden = !on;
        if (on) shown++;
      });
      cardEls.forEach(function (el) {
        el.hidden = !(value === 'all' || el.getAttribute('data-format') === value);
      });
      filterBtns.forEach(function (b) {
        var on = b.getAttribute('data-filter') === value;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (countEl) countEl.textContent = 'Показано ' + shown + ' из ' + total;
      // Если фильтр сузил выдачу — пересчитать активную вкладку не нужно,
      // но при возврате к «Все» высота страницы меняется.
      if (Date.now() >= clickLockUntil) requestAnimationFrame(computeActive);
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { applyFilter(btn.getAttribute('data-filter') || 'all'); });
    });
    applyFilter('all');
  }
})();
