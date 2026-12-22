/* ==========================================================================
   ФНЛ Fantasy · новая вёрстка на дизайн-системе fnl.pro
   shell.js — общая оболочка: переключатель «Текущая вёрстка / ФНЛ», шапка,
   мобильное меню, нижняя навигация, футер, модалки, тосты, копирование.
   Страница задаёт <body data-page="team"> — оболочка сама отметит активный пункт.
   Подключать в конце body ПЕРЕД скриптом страницы:
       <script src="assets/js/shell.js"></script>
   ========================================================================== */
(function () {
  'use strict';

  var path = location.pathname;
  var base = path.split('/').pop() || 'index.html';
  var page = base.replace(/\.html?$/i, '') || 'index';
  // новая стартовая лежит в home.html (index.html теперь ведёт на текущую вёрстку)
  if (page === 'home') page = 'index';
  var selfHref = page === 'index' ? 'home.html' : page + '.html';

  var NAV = [
    ['team', 'Моя команда', 'team.html'],
    ['arena', 'Арена', 'arena.html'],
    ['tournaments', 'Календарь', 'tournaments.html'],
    ['rating', 'Рейтинг', 'rating.html'],
    ['leagues', 'Лиги', 'leagues.html'],
    ['rules', 'Правила', 'rules.html']
  ];

  // активный раздел для пунктов меню
  var ACTIVE = {
    team: 'team', player: 'team', transfers: 'team',
    arena: 'arena', tournaments: 'tournaments',
    rating: 'rating', league: 'rating',
    leagues: 'leagues', rules: 'rules'
  };
  var activeNav = ACTIVE[page] || '';

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var ICONS = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.3 9.3 0 0 1-3.5-.7L3 21l1.9-4.7A8.2 8.2 0 0 1 3.9 11.5 8.4 8.4 0 0 1 12.3 3a8.4 8.4 0 0 1 8.7 8.5Z"/></svg>',
    burger: '<svg class="burger__menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="burger__x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    team: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.6 3.2 7.7 8 9 4.8-1.3 8-4.4 8-9V6l-8-3Z"/><path d="M9 12.5 11 15l4.5-5"/></svg>',
    arena: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/></svg>',
    rating: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    leagues: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.7a3.2 3.2 0 0 1 0 6.5M18.5 20a6 6 0 0 0-3.5-5.4"/></svg>',
    rules: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6V3Z"/><path d="M15 3v4h4M9 11h7M9 15h7M9 19h4"/></svg>'
  };

  function headerHTML() {
    var oldHref = '../' + page + '.html' + (page === 'arena' ? location.search : '') + location.hash;
    var nav = NAV.map(function (n) {
      return '<a href="' + n[2] + '"' + (n[0] === activeNav ? ' class="is-active" aria-current="page"' : '') + '>' + n[1] + '</a>';
    }).join('');
    var mobile = NAV.map(function (n) {
      return '<a href="' + n[2] + '">' + n[1] + '</a>';
    }).join('') +
      '<a href="player.html">Карточка игрока</a><a href="profile.html">Профиль</a><a href="login.html">Вход и регистрация</a>' +
      '<div class="mobile-menu__extra"><a href="home.html">Все экраны</a><a href="../index.html">Текущая вёрстка</a></div>';
    var user = page === 'login'
      ? '<a class="userchip userchip--guest" href="login.html">Войти</a>'
      : '<a class="userchip" href="profile.html" title="Профиль · Локо"><img src="assets/players/user-avatar.webp" alt="" width="30" height="30"><span>Локо</span></a>';
    return '' +
      '<div class="verbar" id="verbar">' +
        '<div class="verbar__in">' +
          '<span class="verbar__label">Версия</span>' +
          '<div class="verbar__seg" role="group" aria-label="Переключатель версий вёрстки">' +
            '<a class="verbar__opt" href="' + oldHref + '" data-ver="current">Текущая вёрстка</a>' +
            '<a class="verbar__opt is-active" href="' + selfHref + '" aria-current="page" data-ver="fnl">ФНЛ</a>' +
          '</div>' +
          '<span class="verbar__note">Новая вёрстка · дизайн-система <b>fnl.pro</b></span>' +
        '</div>' +
      '</div>' +
      '<header class="site-head">' +
        '<div class="site-head__in">' +
          '<a class="brand" href="home.html" aria-label="ФНЛ Fantasy — все экраны">' +
            '<img class="brand__logo" src="assets/logos/fnl.svg" alt="ФНЛ" width="116" height="30">' +
            '<span class="brand__tag"><span>Fantasy</span></span>' +
          '</a>' +
          '<nav class="main-nav" aria-label="Основная навигация">' + nav + '</nav>' +
          '<div class="head-actions">' +
            '<a class="head-ic" href="https://t.me/fnl_fantasy" target="_blank" rel="noopener" title="Fantasy чат в Telegram" aria-label="Fantasy чат в Telegram">' + ICONS.chat + '</a>' +
            user +
            '<button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="mobileMenu">' + ICONS.burger + '</button>' +
          '</div>' +
        '</div>' +
        '<nav class="mobile-menu" id="mobileMenu" aria-label="Мобильное меню">' + mobile + '</nav>' +
      '</header>';
  }

  function mobNavHTML() {
    var items = [
      ['team', 'Команда', 'team.html', ICONS.team],
      ['arena', 'Арена', 'arena.html', ICONS.arena],
      ['rating', 'Рейтинг', 'rating.html', ICONS.rating],
      ['leagues', 'Лиги', 'leagues.html', ICONS.leagues],
      ['rules', 'Правила', 'rules.html', ICONS.rules]
    ];
    return '<nav class="mob-nav" aria-label="Мобильная навигация"><div class="mob-nav__in">' +
      items.map(function (it) {
        return '<a href="' + it[2] + '"' + (it[0] === activeNav ? ' class="is-active"' : '') + '>' + it[3] + '<span>' + it[1] + '</span></a>';
      }).join('') + '</div></nav>';
  }

  function footerHTML() {
    return '' +
      '<footer class="site-foot">' +
        '<div class="site-foot__in">' +
          '<div class="site-foot__top">' +
            '<div class="site-foot__brand">' +
              '<img src="assets/logos/fnl.svg" alt="ФНЛ">' +
              '<p>ФНЛ Fantasy League — бесплатная фэнтези-игра по футболу Футбольной национальной лиги. Собирай состав из игроков Лиги PARI, набирай очки и соревнуйся в турнирах.</p>' +
              '<div class="site-foot__soc"><a href="https://t.me/fnl_fantasy" target="_blank" rel="noopener" aria-label="Fantasy чат в Telegram" title="Fantasy чат в Telegram">' + ICONS.chat + '</a></div>' +
            '</div>' +
            '<div class="site-foot__cols">' +
              '<div class="site-foot__col"><b>Разделы</b><a href="team.html">Моя команда</a><a href="arena.html">Арена турниров</a><a href="tournaments.html">Календарь турниров</a><a href="rating.html">Рейтинг</a><a href="leagues.html">Лиги</a><a href="rules.html">Правила</a></div>' +
              '<div class="site-foot__col"><b>Игроку</b><a href="player.html">Карточка игрока</a><a href="profile.html">Профиль</a><a href="login.html">Вход и регистрация</a><a href="home.html">Все экраны</a><a href="home.html#design">Дизайн-система</a></div>' +
              '<div class="site-foot__col"><b>ФНЛ</b><a href="https://fnl.pro/" target="_blank" rel="noopener">fnl.pro ↗</a><a href="https://fantasy.fnl.pro/" target="_blank" rel="noopener">fantasy.fnl.pro ↗</a><a href="https://t.me/fnl_fantasy" target="_blank" rel="noopener">Fantasy чат ↗</a><a href="../index.html">Текущая вёрстка</a></div>' +
            '</div>' +
          '</div>' +
          '<div class="site-foot__bottom">' +
            '<span>© 2026 ФНЛ Fantasy League · дизайн-система fnl.pro · демо-вёрстка, данные зафиксированы на 20.12.2026</span>' +
            '<span><a href="../index.html">Текущая вёрстка</a><span class="sep">·</span><a href="home.html">Все экраны</a><span class="sep">·</span><a href="https://fantasy.fnl.pro/" target="_blank" rel="noopener">Живой сайт ↗</a></span>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  function injectChrome() {
    var top = document.getElementById('fnlTop');
    if (top) top.outerHTML = headerHTML();
    else document.body.insertAdjacentHTML('afterbegin', headerHTML());
    var foot = document.getElementById('fnlFoot');
    if (foot) foot.outerHTML = footerHTML();
    else document.body.insertAdjacentHTML('beforeend', footerHTML());
    var mob = document.getElementById('fnlMobNav');
    if (mob) mob.outerHTML = mobNavHTML();
    else document.body.insertAdjacentHTML('beforeend', mobNavHTML());
    if (!document.getElementById('fnlModal')) {
      var m = document.createElement('div');
      m.id = 'fnlModal'; m.className = 'modal'; m.hidden = true;
      document.body.appendChild(m);
    }
    initBurger();
  }

  function initBurger() {
    var btn = document.querySelector('.burger');
    var menu = document.getElementById('mobileMenu');
    if (!btn || !menu) return;
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menu.classList.remove('is-open');
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- модалки ---------- */
  var lastFocus = null;
  function modalRoot() { return document.getElementById('fnlModal'); }
  function onModalKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeModal(); } }
  function openModal(html, opts) {
    opts = opts || {};
    var root = modalRoot();
    if (!root) return;
    lastFocus = document.activeElement;
    root.innerHTML = '<div class="modal__scrim" data-modal-close></div>' +
      '<div class="modal__panel ' + (opts.size || '') + '" role="dialog" aria-modal="true"' + (opts.label ? ' aria-label="' + esc(opts.label) + '"' : '') + '>' +
      '<button type="button" class="modal__x" data-modal-close aria-label="Закрыть">✕</button>' + html + '</div>';
    root.hidden = false;
    document.documentElement.classList.add('modal-open');
    document.removeEventListener('keydown', onModalKey);
    document.addEventListener('keydown', onModalKey);
    root.onclick = function (e) { if (e.target.closest('[data-modal-close]')) closeModal(); };
    requestAnimationFrame(function () {
      var el = root.querySelector('input:not([type=hidden]),textarea,select,.modal__panel button:not(.modal__x),.modal__panel a[href]');
      if (el) { try { el.focus({ preventScroll: true }); } catch (err) {} }
    });
  }
  function closeModal() {
    var root = modalRoot();
    if (!root || root.hidden) return;
    root.hidden = true;
    root.innerHTML = '';
    document.documentElement.classList.remove('modal-open');
    document.removeEventListener('keydown', onModalKey);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (err) {} }
    lastFocus = null;
  }

  /* ---------- тост ---------- */
  var toastTimer = null;
  function toast(text) {
    var el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = text;
    el.classList.add('is-on');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  /* ---------- копирование ---------- */
  function copy(text, okText) {
    var done = function () { toast(okText || 'Скопировано'); };
    var fail = function () { toast('Не удалось скопировать'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text) ? done() : fail(); });
    } else {
      legacyCopy(text) ? done() : fail();
    }
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  window.FNL = window.FNL || {};
  window.FNL.page = page;
  window.FNL.nav = activeNav;
  window.FNL.esc = esc;
  window.FNL.modal = { open: openModal, close: closeModal };
  window.FNL.toast = toast;
  window.FNL.copy = copy;
  window.FNL.icons = ICONS;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectChrome);
  else injectChrome();
})();
