/* ==========================================================================
   ФНЛ Fantasy · «Мои лиги» (leagues.html)
   Создание лиги (одна на игрока), приглашения, выход/удаление, участники,
   официальные лиги 18 клубов. Состояние — localStorage (fnl2.leagues.v1).
   Оболочка (FNL.modal / FNL.toast / FNL.copy / FNL.esc) — из shell.js.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'fnl2.leagues.v1';
  var PROFILE_KEY = 'fnl2.profile.v1';

  var CLUBS = [
    ['arsenal', 'Арсенал', 41],
    ['veles', 'Велес', 31],
    ['volga', 'Волга', 31],
    ['enisey', 'Енисей', 62],
    ['kamaz', 'КАМАЗ', 28],
    ['leningradets', 'Ленинградец', 36],
    ['neftekhimik', 'Нефтехимик', 27],
    ['nn', 'Пари Нижний Новгород', 92],
    ['rotor', 'Ротор', 134],
    ['ska', 'СКА-Хабаровск', 36],
    ['sochi', 'Сочи', 43],
    ['spartak', 'Спартак', 30],
    ['tekstilshchik', 'Текстильщик', 42],
    ['torpedo', 'Торпедо Москва', 52],
    ['ural', 'Урал', 86],
    ['ufa', 'Уфа', 32],
    ['chelyabinsk', 'Челябинск', 60],
    ['shinnik', 'Шинник', 36]
  ];

  /* ---------- иконки ---------- */
  var IC = {
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.7a3.2 3.2 0 0 1 0 6.5M18.5 20a6 6 0 0 0-3.5-5.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="1"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7M12 14.6v2.4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
  };

  var DEFAULT = { v: 1, testRemoved: false, created: null, joined: [], invite: 'pending', club: null };
  var state = null;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) { return window.FNL && FNL.esc ? FNL.esc(v) : String(v == null ? '' : v); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function plural(n, one, few, many) {
    n = Math.abs(Number(n)) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }
  function participantsWord(n) { return plural(n, 'участник', 'участника', 'участников'); }
  function clubsWord(n) { return plural(n, 'клуб', 'клуба', 'клубов'); }
  function leaguesWord(n) { return plural(n, 'лига', 'лиги', 'лиг'); }

  /* ---------- состояние ---------- */
  function load() {
    var base = clone(DEFAULT);
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return base;
      base.testRemoved = !!s.testRemoved;
      base.created = (s.created && typeof s.created.name === 'string' && s.created.name.trim()) ? {
        id: 'created',
        name: String(s.created.name).slice(0, 30),
        code: String(s.created.code || makeCode()),
        place: 1,
        total: 1
      } : null;
      base.joined = Array.isArray(s.joined) ? s.joined.filter(function (l) {
        return l && typeof l.id === 'string' && typeof l.name === 'string';
      }).map(function (l) {
        return {
          id: l.id, name: String(l.name).slice(0, 40), code: String(l.code || l.id),
          place: Number(l.place) || 4, total: Number(l.total) || 5,
          from: l.from || 'Капитан лиги', custom: !!l.custom
        };
      }) : [];
      base.invite = (s.invite === 'declined' || s.invite === 'accepted') ? s.invite : 'pending';
      base.club = typeof s.club === 'string' && CLUBS.some(function (c) { return c[0] === s.club; }) ? s.club : null;
    } catch (e) { return base; }
    return base;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function makeCode() {
    var a = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
    for (var i = 0; i < 6; i++) s += a.charAt(Math.floor(Math.random() * a.length));
    return 'lg-' + s;
  }
  function selfName() {
    try {
      var p = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
      if (p && typeof p.name === 'string' && p.name.trim()) return p.name.trim();
    } catch (e) {}
    return 'Локо';
  }

  /* ---------- клубные лиги ---------- */
  function clubName(slug) {
    for (var i = 0; i < CLUBS.length; i++) if (CLUBS[i][0] === slug) return CLUBS[i][1];
    return slug;
  }

  /* ---------- лиги пользователя ---------- */
  function myLeagues() {
    var list = [];
    list.push({ id: 'general', kind: 'system', name: 'Общая', code: null, place: 993, total: 993, href: 'rating.html' });
    if (state.created) {
      list.push({ id: 'created', kind: 'owner', name: state.created.name, code: state.created.code, place: 1, total: 1, href: 'league.html' });
    }
    if (!state.testRemoved) {
      list.push({ id: 'test', kind: 'member', name: 'Тест', code: 'test', place: 1, total: 2, href: 'league.html', from: 'Fc Enisey' });
    }
    state.joined.forEach(function (l) {
      list.push({
        id: l.id, kind: 'member', name: l.name, code: l.code,
        place: l.place, total: l.total, href: 'league.html',
        from: l.from || 'Капитан лиги', custom: !!l.custom
      });
    });
    return list;
  }
  function findLeague(id) {
    var all = myLeagues();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* ---------- участники ---------- */
  function member(p, name, pts, self) { return { p: p, name: name, pts: pts, self: !!self }; }

  function membersFor(l) {
    var me = selfName();
    if (l.id === 'general') {
      return {
        total: 993,
        gapAfter: 3,
        gapCount: 989,
        rows: [
          member(1, 'Fc Enisey', 1087),
          member(2, 'yonger', 1082),
          member(3, 'SpacePotatoe', 1074),
          member(993, me, 601, true)
        ]
      };
    }
    if (l.id === 'test') {
      /* данные совпадают с league.html: Локо 601, Liver 554 */
      return { total: 2, rows: [member(1, me, 601, true), member(2, 'Liver', 554)] };
    }
    if (l.id === 'friends') {
      return {
        total: 6,
        rows: [
          member(1, 'Кубанский десант', 648),
          member(2, 'Северный ветер', 622),
          member(3, 'Дядя Вова', 612),
          member(4, me, 601, true),
          member(5, 'Тихий омут', 566),
          member(6, 'Пивзавод', 540)
        ]
      };
    }
    if (l.kind === 'owner') {
      return { total: 1, rows: [member(1, me, 601, true)] };
    }
    /* приглашение по произвольному коду из URL: демо-лига на 5 участников, вы — 3-й */
    return {
      total: 5,
      rows: [
        member(1, 'Кубанский десант', 630),
        member(2, 'Северный ветер', 615),
        member(3, me, 601, true),
        member(4, 'Тихий омут', 566),
        member(5, 'Пивзавод', 540)
      ]
    };
  }

  function initials(name) {
    var parts = String(name).trim().split(/\s+/).filter(Boolean);
    var s = '';
    for (var i = 0; i < parts.length && s.length < 2; i++) s += parts[i].charAt(0).toUpperCase();
    return s || '?';
  }

  /* ---------- приглашения ---------- */
  function resolveInvite(code) {
    code = String(code == null ? '' : code).trim();
    if (!code) return null;
    if (code === 'friends') return { id: 'friends', code: 'friends', name: 'Друзья', from: 'Fc Enisey', total: 6, known: true };
    if (code === 'test') return { id: 'test', code: 'test', name: 'Тест', from: 'Fc Enisey', total: 2, known: true };
    if (state.created && code === state.created.code) {
      return { id: 'created', code: state.created.code, name: state.created.name, from: 'Капитан лиги', total: 1, known: true };
    }
    for (var i = 0; i < state.joined.length; i++) {
      var j = state.joined[i];
      if (j.code === code || j.id === code) {
        return { id: j.id, code: j.code, name: j.name, from: j.from || 'Капитан лиги', total: j.total, known: true };
      }
    }
    var nm = code;
    try { nm = decodeURIComponent(code); } catch (e) {}
    return { id: 'inv-' + Math.random().toString(36).slice(2, 8), code: code, name: String(nm).slice(0, 30) || 'Новая лига', from: 'Капитан лиги', total: 5, custom: true };
  }
  function alreadyInInvite(inv) {
    if (!inv) return false;
    if (inv.id === 'created') return !!state.created;
    if (inv.id === 'test') return !state.testRemoved;
    for (var i = 0; i < state.joined.length; i++) {
      if (state.joined[i].id === inv.id || (inv.code && state.joined[i].code === inv.code)) return true;
    }
    return false;
  }
  function inviteLink(code) {
    return location.origin + location.pathname + '?invite=' + encodeURIComponent(code);
  }

  /* ---------- разметка: мои лиги ---------- */
  function badgeFor(kind) {
    if (kind === 'system') return '<span class="badge badge--gray"><i></i>Системная</span>';
    if (kind === 'owner') return '<span class="badge badge--solid"><i></i>Ваша лига</span>';
    return '<span class="badge badge--blue"><i></i>Вы участник</span>';
  }

  function rowHTML(l) {
    var mono = (String(l.name).trim().charAt(0) || 'Л').toUpperCase();
    var actions = '';
    var main = '<a class="btn btn--sm" href="' + l.href + '"><span>Подробнее</span></a>';
    if (l.kind === 'system') {
      actions = main;
    } else if (l.kind === 'owner') {
      actions = main +
        '<button type="button" class="btn btn--sm btn--ghost" data-act="invite" data-id="' + esc(l.id) + '"><span>Пригласить</span></button>' +
        '<button type="button" class="btn btn--sm btn--ghost my-league__danger" data-act="delete" data-id="' + esc(l.id) + '"><span>Удалить</span></button>';
    } else {
      actions = main +
        '<button type="button" class="btn btn--sm btn--ghost" data-act="invite" data-id="' + esc(l.id) + '"><span>Пригласить</span></button>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-act="leave" data-id="' + esc(l.id) + '"><span>Выйти</span></button>';
    }
    return '<tr class="my-league-row my-league-row--' + l.kind + '" data-id="' + esc(l.id) + '">' +
      '<td class="my-league__name">' +
        '<div class="my-league__id">' +
          '<span class="my-league__mono" aria-hidden="true">' + esc(mono) + '</span>' +
          '<div class="my-league__text">' +
            '<div class="my-league__title"><b>' + esc(l.name) + '</b>' + badgeFor(l.kind) + '</div>' +
            '<button type="button" class="linklike my-league__members" data-act="members" data-id="' + esc(l.id) + '" title="Показать участников">' +
              IC.users + '<span>' + l.total + ' ' + participantsWord(l.total) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</td>' +
      '<td class="my-league__place" data-label="Место"><span class="place-num">' + l.place + '</span><span class="place-sub">из ' + l.total + '</span></td>' +
      '<td class="my-league__actions"><div class="my-league__acts">' + actions + '</div></td>' +
    '</tr>';
  }

  function rowById(id) {
    var rows = $$('#myLeaguesBody .my-league-row');
    for (var i = 0; i < rows.length; i++) if (rows[i].getAttribute('data-id') === id) return rows[i];
    return null;
  }
  function flashRow(id, cls) {
    var row = rowById(id);
    if (!row) return;
    row.classList.remove(cls || 'is-new');
    void row.offsetWidth;
    row.classList.add(cls || 'is-new');
    try { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }

  function syncCreateState() {
    var has = !!state.created;
    var form = $('#leagueForm'), locked = $('#leagueLocked'), wrap = $('#leagueCreate');
    if (!form || !locked) return;
    form.hidden = has;
    locked.hidden = !has;
    if (wrap) wrap.classList.toggle('is-locked', has);
    if (has && $('#lockedLeagueName')) $('#lockedLeagueName').textContent = '«' + state.created.name + '»';
  }

  function renderInviteStrip() {
    var strip = $('#inviteStrip');
    if (!strip) return;
    var hasFriends = state.joined.some(function (l) { return l.id === 'friends'; });
    strip.hidden = !(state.invite === 'pending' && !hasFriends);
  }

  function renderLeagues() {
    var list = myLeagues();
    var body = $('#myLeaguesBody');
    if (body) body.innerHTML = list.map(rowHTML).join('');
    var n = list.length;
    var num = $('#myCountNum'), word = $('#myCountWord');
    if (num) num.textContent = n;
    if (word) word.textContent = leaguesWord(n);
    syncCreateState();
    renderInviteStrip();
  }

  /* ---------- разметка: клубные лиги ---------- */
  function clubRowHTML(c) {
    var slug = c[0], name = c[1], base = c[2];
    var joined = state.club === slug;
    var count = base + (joined ? 1 : 0);
    var action = joined
      ? '<span class="badge badge--solid club-joined" title="Вы в этой клубной лиге">' + IC.check + 'Вы в лиге</span>'
      : '<button type="button" class="btn btn--sm btn--ghost btn--join" data-act="club-join" data-club="' + slug + '"><span>Вступить</span></button>';
    return '<tr class="club-row' + (joined ? ' is-joined' : '') + '" data-club="' + slug + '">' +
      '<td class="club-cell"><div class="t-team club-team"><img src="assets/clubs/' + slug + '.webp" alt="" width="32" height="32"><span>' + esc(name) + '</span></div></td>' +
      '<td class="club-members cell-num"><span class="club-count">' + count + '</span><span class="club-members__label">участн.</span></td>' +
      '<td class="club-action">' + action + '</td>' +
    '</tr>';
  }

  function renderClubCurrent() {
    var el = $('#clubCurrent');
    if (!el) return;
    if (!state.club) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = '<span class="club-current__ic" aria-hidden="true">' + IC.check + '</span>' +
      '<div class="club-current__body"><b>Ваша клубная лига — «' + esc(clubName(state.club)) + '»</b>' +
      '<span>Вы вступили в этом сезоне — сменить клубную лигу уже нельзя.</span></div>';
  }

  function renderClubs() {
    var body = $('#clubsBody');
    if (!body) return;
    var input = $('#clubSearch');
    var q = input ? String(input.value || '').trim().toLowerCase() : '';
    var list = CLUBS.filter(function (c) {
      if (!q) return true;
      return c[1].toLowerCase().indexOf(q) !== -1 || c[0].indexOf(q) !== -1;
    });
    if (!list.length) {
      body.innerHTML = '<tr class="clubs-empty"><td colspan="3"><div class="empty"><b>Клуб не найден</b>' +
        'По запросу «' + esc(q) + '» никого нет. Попробуйте изменить название или <button type="button" class="linklike" data-act="club-search-reset">сбросить поиск</button>.</div></td></tr>';
    } else {
      body.innerHTML = list.map(clubRowHTML).join('');
    }
    var found = $('#clubsFound');
    if (found) found.textContent = q ? ('Найдено ' + list.length + ' из ' + CLUBS.length) : (CLUBS.length + ' ' + clubsWord(CLUBS.length));
    renderClubCurrent();
  }

  /* ---------- модалки: участники ---------- */
  function openMembers(id) {
    var l = findLeague(id);
    if (!l) return;
    var data = membersFor(l);
    var rows = '';
    data.rows.forEach(function (r, i) {
      if (data.gapAfter === i) {
        var gc = data.total - data.rows.length;
        rows += '<tr class="members-gap"><td colspan="3"><span>… ещё ' + gc + ' ' + participantsWord(gc) + '</span></td></tr>';
      }
      rows += '<tr' + (r.self ? ' class="is-self"' : '') + '>' +
        '<td class="members-place"><span>' + r.p + '</span></td>' +
        '<td class="members-name"><div class="member">' +
          '<span class="member__ava" aria-hidden="true">' + esc(initials(r.name)) + '</span>' +
          '<span class="member__name">' + esc(r.name) + '</span>' +
          (r.self ? '<span class="badge badge--solid member__you">вы</span>' : '') +
        '</div></td>' +
        '<td class="cell-num members-pts">' + r.pts + '</td>' +
      '</tr>';
    });
    var html =
      '<div class="modal__kicker">Лига «' + esc(l.name) + '»</div>' +
      '<h2 class="modal__title">Участники</h2>' +
      '<div class="members-self">' +
        '<span class="members-self__ic" aria-hidden="true">' + IC.users + '</span>' +
        '<span class="members-self__txt">Вы · ваше место <b>' + l.place + '</b> из ' + data.total + '</span>' +
        '<span class="members-self__total">' + data.total + ' ' + participantsWord(data.total) + '</span>' +
      '</div>' +
      '<div class="table-scroll members-scroll">' +
        '<table class="tbl members-tbl" aria-label="Участники лиги «' + esc(l.name) + '»">' +
          '<thead><tr><th scope="col" class="members-place">Место</th><th scope="col">Участник</th><th scope="col" class="cell-num">Очки</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="modal__foot">' +
        (l.kind !== 'system' ? '<button type="button" class="btn btn--ghost" data-act="invite" data-id="' + esc(l.id) + '"><span>Пригласить</span></button>' : '') +
        '<button type="button" class="btn" data-modal-close><span>Закрыть</span></button>' +
      '</div>';
    FNL.modal.open(html, { size: 'modal__panel--wide', label: 'Участники лиги «' + l.name + '»' });
  }

  /* ---------- модалки: пригласить ---------- */
  function openInviteCreate(id) {
    var l = findLeague(id);
    if (!l || !l.code) return;
    var link = inviteLink(l.code);
    var html =
      '<div class="modal__kicker">Приглашение в лигу</div>' +
      '<h2 class="modal__title">Пригласить в лигу «' + esc(l.name) + '»</h2>' +
      '<p class="modal__text">Отправьте другу ссылку-приглашение — по ней он сможет вступить в лигу «' + esc(l.name) + '» и присоединиться к таблице.</p>' +
      '<div class="invite-link">' +
        '<label class="sr-only" for="inviteLinkInput">Ссылка-приглашение</label>' +
        '<input class="input" id="inviteLinkInput" type="text" readonly value="' + esc(link) + '">' +
        '<button type="button" class="btn" id="inviteCopyBtn"><span>Скопировать</span></button>' +
      '</div>' +
      '<div class="invite-code"><span>Код приглашения</span><b>' + esc(l.code) + '</b></div>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn" data-modal-close><span>Готово</span></button>' +
      '</div>';
    FNL.modal.open(html, { size: 'modal__panel--wide', label: 'Пригласить в лигу «' + l.name + '»' });
  }

  /* ---------- модалки: «Вас пригласили в лигу» ---------- */
  function openInviteModal(code) {
    var inv = resolveInvite(code);
    if (!inv) return;
    var already = alreadyInInvite(inv);
    var html;
    if (already) {
      html =
        '<div class="modal__kicker">Приглашение в лигу</div>' +
        '<h2 class="modal__title">Вы уже в лиге «' + esc(inv.name) + '»</h2>' +
        '<p class="modal__text">Вы уже состоите в лиге «' + esc(inv.name) + '» — она есть в вашем списке. Приглашение не требуется.</p>' +
        '<div class="modal__foot">' +
          '<button type="button" class="btn" data-modal-close><span>Понятно</span></button>' +
        '</div>';
    } else {
      html =
        '<div class="modal__kicker">Приглашение в лигу</div>' +
        '<h2 class="modal__title">Вас пригласили в лигу «' + esc(inv.name) + '»</h2>' +
        '<p class="modal__text">Команда <b>' + esc(inv.from) + '</b> приглашает вас присоединиться. В лиге ' + inv.total + ' ' + participantsWord(inv.total) + ' — после вступления вы увидите таблицу и сможете следить за своим местом.</p>' +
        '<div class="invite-facts">' +
          '<div><span>Лига</span><b>«' + esc(inv.name) + '»</b></div>' +
          '<div><span>Участников</span><b>' + inv.total + '</b></div>' +
          '<div><span>Приглашает</span><b>' + esc(inv.from) + '</b></div>' +
        '</div>' +
        '<div class="modal__foot">' +
          '<button type="button" class="btn btn--ghost" data-act="invite-decline" data-code="' + esc(inv.code) + '"><span>Отклонить</span></button>' +
          '<button type="button" class="btn" data-act="invite-accept" data-code="' + esc(inv.code) + '"><span>Принять</span></button>' +
        '</div>';
    }
    FNL.modal.open(html, { label: 'Приглашение в лигу «' + inv.name + '»' });
  }

  function acceptInvite(code) {
    var inv = resolveInvite(code);
    if (!inv) return;
    if (alreadyInInvite(inv)) {
      FNL.modal.close();
      FNL.toast('Вы уже состоите в лиге «' + inv.name + '»');
      return;
    }
    if (inv.id === 'test') {
      state.testRemoved = false;
    } else if (inv.id === 'friends') {
      state.joined.push({ id: 'friends', name: 'Друзья', code: 'friends', place: 4, total: 6, from: 'Fc Enisey' });
      if (state.invite === 'pending') state.invite = 'accepted';
    } else {
      state.joined.push({
        id: inv.id, name: inv.name, code: inv.code,
        place: 3, total: 5, from: 'Капитан лиги', custom: true
      });
    }
    save();
    renderLeagues();
    FNL.modal.close();
    FNL.toast('Вы вступили в лигу «' + inv.name + '»');
    flashRow(inv.id, 'is-new');
  }

  function declineInvite(code) {
    var inv = resolveInvite(code);
    if (inv && inv.id === 'friends' && state.invite === 'pending') {
      state.invite = 'declined';
      save();
      renderInviteStrip();
    }
    FNL.modal.close();
    FNL.toast('Приглашение отклонено');
  }

  /* ---------- модалки: выход / удаление ---------- */
  function openLeave(id) {
    var l = findLeague(id);
    if (!l || l.kind === 'system') return;
    var html =
      '<div class="modal__kicker">Выход из лиги</div>' +
      '<h2 class="modal__title">Покинуть лигу «' + esc(l.name) + '»?</h2>' +
      '<p class="modal__text">Вы уверены, что хотите покинуть лигу «' + esc(l.name) + '»? После выхода лига исчезнет из вашего списка, а её таблица станет недоступна.</p>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn btn--ghost" data-modal-close><span>Отклонить</span></button>' +
        '<button type="button" class="btn" data-act="leave-confirm" data-id="' + esc(l.id) + '"><span>Подтвердить</span></button>' +
      '</div>';
    FNL.modal.open(html, { label: 'Покинуть лигу «' + l.name + '»' });
  }

  function confirmLeave(id) {
    var l = findLeague(id);
    if (!l || l.kind === 'system') return;
    var name = l.name;
    if (id === 'test') state.testRemoved = true;
    else state.joined = state.joined.filter(function (x) { return x.id !== id; });
    save();
    FNL.modal.close();
    renderLeagues();
    FNL.toast('Вы вышли из лиги «' + name + '»');
  }

  function openDelete(id) {
    var l = findLeague(id);
    if (!l || l.kind !== 'owner') return;
    var html =
      '<div class="modal__kicker">Удаление лиги</div>' +
      '<h2 class="modal__title">Удалить лигу «' + esc(l.name) + '»?</h2>' +
      '<p class="modal__text">Вы уверены, что хотите удалить лигу «' + esc(l.name) + '»? Лига исчезнет для всех участников, а ссылка-приглашение перестанет работать. Это действие нельзя отменить.</p>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn btn--ghost" data-modal-close><span>Отклонить</span></button>' +
        '<button type="button" class="btn btn--red" data-act="delete-confirm" data-id="' + esc(l.id) + '"><span>Подтвердить</span></button>' +
      '</div>';
    FNL.modal.open(html, { label: 'Удалить лигу «' + l.name + '»' });
  }

  function confirmDelete(id) {
    var l = findLeague(id);
    if (!l || l.kind !== 'owner') return;
    var name = l.name;
    state.created = null;
    save();
    FNL.modal.close();
    renderLeagues();
    var input = $('#leagueName');
    if (input) { input.value = ''; clearNameError(); }
    FNL.toast('Лига «' + name + '» удалена');
    setTimeout(function () {
      var form = $('#leagueForm'), inp = $('#leagueName');
      if (form && !form.hidden && inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
    }, 260);
  }

  /* ---------- модалки: вступление в клубную лигу ---------- */
  function openJoin(slug) {
    var name = clubName(slug);
    if (!name) return;
    var html =
      '<div class="modal__kicker">Клубная лига · ' + esc(name) + '</div>' +
      '<h2 class="modal__title">Вступить в лигу «' + esc(name) + '»?</h2>' +
      '<p class="modal__text">Вы уверены, что хотите вступить в лигу «' + esc(name) + '»?</p>' +
      '<div class="modal__warn">' + IC.lock + '<span>После вступления в клубную лигу в этом сезоне вы уже не сможете её покинуть.</span></div>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn btn--ghost" data-modal-close><span>Отклонить</span></button>' +
        '<button type="button" class="btn" data-act="club-join-confirm" data-club="' + slug + '"><span>Подтвердить</span></button>' +
      '</div>';
    FNL.modal.open(html, { label: 'Вступить в клубную лигу «' + name + '»' });
  }

  function requestJoin(slug) {
    if (!clubName(slug) || state.club === slug) return;
    if (state.club) {
      var joinedRow = $('.club-row[data-club="' + state.club + '"]');
      if (joinedRow) {
        joinedRow.classList.remove('is-flash');
        void joinedRow.offsetWidth;
        joinedRow.classList.add('is-flash');
        try { joinedRow.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      }
      FNL.toast('В этом сезоне вы уже в клубной лиге «' + clubName(state.club) + '». Сменить клубную лигу можно только один раз за сезон.');
      return;
    }
    openJoin(slug);
  }

  function confirmJoin(slug) {
    var name = clubName(slug);
    if (!name) return;
    if (state.club === slug) { FNL.modal.close(); return; }
    if (state.club) {
      FNL.modal.close();
      FNL.toast('В этом сезоне вы уже в клубной лиге «' + clubName(state.club) + '». Сменить клубную лигу можно только один раз за сезон.');
      return;
    }
    state.club = slug;
    save();
    FNL.modal.close();
    renderClubs();
    FNL.toast('Вы вступили в клубную лигу «' + name + '»');
    var row = $('.club-row[data-club="' + slug + '"]');
    if (row) {
      row.classList.add('is-new');
      try { row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    }
  }

  /* ---------- форма создания лиги ---------- */
  function showNameError(msg) {
    var err = $('#leagueNameError'), input = $('#leagueName');
    if (err) { err.textContent = msg; err.hidden = false; }
    if (input) { input.classList.add('is-invalid'); input.setAttribute('aria-invalid', 'true'); }
  }
  function clearNameError() {
    var err = $('#leagueNameError'), input = $('#leagueName');
    if (err) { err.textContent = ''; err.hidden = true; }
    if (input) { input.classList.remove('is-invalid'); input.removeAttribute('aria-invalid'); }
  }

  function handleCreate(e) {
    e.preventDefault();
    var input = $('#leagueName');
    if (!input || state.created) return;
    var name = String(input.value || '').replace(/\s+/g, ' ').trim();
    var err = '';
    if (!name) err = 'Введите название лиги';
    else if (name.length < 3) err = 'Слишком короткое название — минимум 3 символа';
    else if (name.length > 30) err = 'Название — не более 30 символов';
    else if (myLeagues().some(function (l) { return l.name.toLowerCase() === name.toLowerCase(); })) {
      err = 'Лига с названием «' + name + '» уже есть в вашем списке';
    }
    if (err) {
      showNameError(err);
      FNL.toast(err);
      try { input.focus(); } catch (e2) {}
      return;
    }
    clearNameError();
    state.created = { id: 'created', name: name, code: makeCode(), place: 1, total: 1 };
    save();
    input.value = '';
    renderLeagues();
    FNL.toast('Лига «' + name + '» создана');
    flashRow('created', 'is-new');
  }

  /* ---------- сброс демо ---------- */
  function resetDemo() {
    state = clone(DEFAULT);
    try { localStorage.removeItem(KEY); } catch (e) {}
    var inp = $('#leagueName');
    if (inp) inp.value = '';
    var search = $('#clubSearch');
    if (search) search.value = '';
    clearNameError();
    renderLeagues();
    renderClubs();
    FNL.toast('Демо-данные сброшены');
  }

  /* ---------- делегированные клики ---------- */
  function onDocClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;

    /* копирование ссылки-приглашения (кнопка внутри модалки) */
    var copyBtn = t.closest('#inviteCopyBtn');
    if (copyBtn) {
      e.preventDefault();
      var linkInput = $('#inviteLinkInput');
      if (linkInput) {
        try { linkInput.select(); } catch (e2) {}
        FNL.copy(linkInput.value, 'Ссылка-приглашение скопирована');
      }
      return;
    }

    var el = t.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var code = el.getAttribute('data-code');
    if (act === 'members') { e.preventDefault(); openMembers(id); }
    else if (act === 'invite') { e.preventDefault(); openInviteCreate(id); }
    else if (act === 'leave') { e.preventDefault(); openLeave(id); }
    else if (act === 'leave-confirm') { e.preventDefault(); confirmLeave(id); }
    else if (act === 'delete') { e.preventDefault(); openDelete(id); }
    else if (act === 'delete-confirm') { e.preventDefault(); confirmDelete(id); }
    else if (act === 'invite-open') { e.preventDefault(); openInviteModal(code || 'friends'); }
    else if (act === 'invite-accept') { e.preventDefault(); acceptInvite(code); }
    else if (act === 'invite-decline') { e.preventDefault(); declineInvite(code); }
    else if (act === 'club-join') { e.preventDefault(); requestJoin(el.getAttribute('data-club')); }
    else if (act === 'club-join-confirm') { e.preventDefault(); confirmJoin(el.getAttribute('data-club')); }
    else if (act === 'club-search-reset') {
      e.preventDefault();
      var s = $('#clubSearch');
      if (s) { s.value = ''; renderClubs(); try { s.focus(); } catch (e2) {} }
    }
  }

  /* ---------- старт ---------- */
  function init() {
    state = load();
    renderLeagues();
    renderClubs();

    var form = $('#leagueForm');
    if (form) form.addEventListener('submit', handleCreate);
    var nameInput = $('#leagueName');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        if (nameInput.classList.contains('is-invalid')) clearNameError();
      });
    }
    var search = $('#clubSearch');
    if (search) search.addEventListener('input', renderClubs);
    var reset = $('#resetLeagues');
    if (reset) reset.addEventListener('click', resetDemo);

    document.addEventListener('click', onDocClick);

    /* ?invite=... — открыть приглашение по ссылке */
    var code = null;
    try { code = new URLSearchParams(location.search).get('invite'); } catch (e) {}
    if (code) setTimeout(function () { openInviteModal(code); }, 120);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
