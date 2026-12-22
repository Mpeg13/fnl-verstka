/* ==========================================================================
   ФНЛ Fantasy · Правила (data-page="rules")
   - активная вкладка якорной навигации при скролле;
   - плавный переход по якорям с учётом залипающей навигации;
   - полоса прогресса чтения;
   - корректное состояние при прямом заходе по хэшу.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var nav = doc.getElementById('rNav');
  var linksWrap = doc.getElementById('rnavLinks');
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
    var active = links[index];
    if (linksWrap.scrollWidth > linksWrap.clientWidth + 2 && active) {
      var left = active.offsetLeft - linksWrap.offsetLeft - 12;
      try { linksWrap.scrollTo({ left: Math.max(0, left), behavior: fromClick ? 'smooth' : 'auto' }); } catch (e) { linksWrap.scrollLeft = Math.max(0, left); }
    }
  }

  function updateProgress() {
    if (!readBar) return;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || window.pageYOffset || 0;
    var pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
    readBar.style.width = pct.toFixed(1) + '%';
  }

  function computeActive() {
    if (!valid) return;
    var line = offsetTop();
    var idx = 0;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= line) idx = i;
    }
    var atBottom = window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4;
    if (atBottom) idx = sections.length - 1;
    setActive(idx, false);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      updateProgress();
      if (Date.now() >= clickLockUntil) computeActive();
    });
  }
  function releaseLock() { clickLockUntil = 0; }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('wheel', releaseLock, { passive: true });
  window.addEventListener('touchstart', releaseLock, { passive: true });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'PageDown' || e.key === 'PageUp' || e.key === 'Home' || e.key === 'End' || e.key === ' ') releaseLock();
  });
  window.addEventListener('scrollend', function () {
    clickLockUntil = 0;
    updateProgress();
    computeActive();
  });
  window.addEventListener('resize', function () {
    syncVerbar();
    updateProgress();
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
    updateProgress();
    computeActive();
    requestAnimationFrame(function () {
      if (target) jumpTo(target);
      updateProgress();
      computeActive();
    });
  }

  function initFromLocation() {
    if (location.hash) jumpToHash(); else { updateProgress(); computeActive(); }
  }

  window.addEventListener('hashchange', function () {
    clickLockUntil = Date.now() + LOCK_MS;
    var idx = hashIndex();
    if (idx >= 0) setActive(idx, true);
    else computeActive();
  });
  window.addEventListener('load', function () { syncVerbar(); requestAnimationFrame(initFromLocation); });
  if (doc.readyState === 'complete') { syncVerbar(); requestAnimationFrame(initFromLocation); }
  updateProgress();
  computeActive();
})();
