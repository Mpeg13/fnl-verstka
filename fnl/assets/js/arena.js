/* ==========================================================================
   ФНЛ Fantasy · Арена турниров — интерактив новой вёрстки (дизайн-система fnl.pro)
   20.12.2026. Состояние — localStorage с префиксом fnl2.arena.*.
   Оболочка, модалки (FNL.modal), тосты (FNL.toast), копирование (FNL.copy) — shell.js.
   ========================================================================== */
(function () {
  'use strict';

  var FNL = window.FNL || {};
  var esc = FNL.esc || function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- localStorage ---------- */
  var LS = {
    user: 'fnl2.arena.user.v1',
    members: 'fnl2.arena.memberships.v1',
    leagues: 'fnl2.arena.leagues.v1',
    sort: 'fnl2.arena.sort.v1'
  };
  var storage = {
    get: function (key, def) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : def;
      } catch (e) { return def; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    },
    del: function (key) {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
  };

  /* ---------- утилиты ---------- */
  function hashString(text) {
    var hash = 2166136261;
    var s = String(text);
    for (var i = 0; i < s.length; i += 1) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
  function mulberry32(seed) {
    return function () {
      var t = (seed += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i -= 1) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function pad(n) { return String(n).padStart(2, '0'); }
  function formatDate(d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function formatTime(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function formatDateTime(d) { return formatDate(d) + ' ' + formatTime(d); }
  function formatDateRange(a, b) {
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() !== b.getDate()) {
      return a.getDate() + '–' + b.getDate() + ' ' + MONTHS[a.getMonth()] + ' ' + a.getFullYear();
    }
    return formatDate(a) + ' — ' + formatDate(b);
  }
  function plural(n, forms) {
    var abs = Math.abs(n) % 100;
    var last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last === 1) return forms[0];
    if (last >= 2 && last <= 4) return forms[1];
    return forms[2];
  }
  function participantsWord(n) { return plural(n, ['участник', 'участника', 'участников']); }
  function tournamentsWord(n) { return plural(n, ['турнир', 'турнира', 'турниров']); }
  function leagueWord(n) { return plural(n, ['лига', 'лиги', 'лиг']); }
  function roundsWord(n) { return plural(n, ['тур', 'тура', 'туров']); }
  function formatPoints(n) {
    var v = Number(n);
    if (!isFinite(v)) return '0';
    var r = Math.round(v * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  }
  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  function toneOf(name) { return 1 + (hashString('tone:' + name) % 5); }
  function userId(name) { return 'u:' + name.trim().toLowerCase(); }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  /* ---------- иконки ---------- */
  var ICON_PATHS = {
    grid: '<rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/>',
    duel: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.2 3-5.2 6-5.2s6 2 6 5.2M10 20c0-3.2 3-5.2 6-5.2s6 2 6 5.2"/>',
    crown: '<path d="M3 17h18l1.2-10-5.2 3.6L12 4 7 10.6 1.8 7 3 17Z"/><path d="M5 20h14"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3.5-6 7-6s7 2 7 6"/><path d="M16 4a3.5 3.5 0 0 1 0 7M18 14c2 1 4 3 4 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    minus: '<path d="M5 12h14"/>',
    equals: '<path d="M5 9h14M5 15h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M9 10v10"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronUp: '<path d="m6 15 6-6 6 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    copy: '<rect x="9" y="9" width="11" height="11"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'
  };
  function icon(name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }
  function avatarHTML(name, size, extra) {
    return '<span class="ava ava--' + (size || 'sm') + ' ava--t' + toneOf(name) + (extra ? ' ' + extra : '') + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }

  /* ---------- данные ФНЛ (из старой Арены) ---------- */
  var NAME_POOL = [
    'Fc Enisey', 'yonger', 'SpacePotatoe', 'Компрессор голов', 'Карим Mirakzz', 'за спартака гогниева',
    'Легенды ЛЛМ', 'ФНЛовские Мирама', 'Урожай', 'Ну попробую затащ', 'Fira', 'Зависимость',
    'Simply The Best', 'Вне игры', 'Baitlec', 'Торпедо Москва', 'СКА-Хабаровск', 'Арсенал', 'Уфа',
    'Спартак Кострома', 'Челябинск', 'КАМАЗ', 'Нефтехимик', 'Ротор', 'Шинник', 'Енисей', 'Балтика',
    'Черноморец', 'Алания', 'Родина'
  ];
  var EXTRA_NAMES = ['Алексей', 'Дмитрий', 'Мария', 'Иван', 'Сергей', 'Анна', 'Павел', 'Ольга', 'Кирилл', 'Наталья', 'Артём', 'Юлия', 'Роман', 'Екатерина', 'Никита', 'Татьяна', 'Максим', 'Софья', 'Андрей', 'Елена'];
  function nameAt(i) {
    if (i < NAME_POOL.length) return NAME_POOL[i];
    var j = i - NAME_POOL.length;
    return EXTRA_NAMES[j % EXTRA_NAMES.length] + ' ' + (Math.floor(j / EXTRA_NAMES.length) + 1);
  }
  function makeNamePool() {
    var out = [];
    for (var i = 0; i < 220; i += 1) out.push(nameAt(i));
    return out;
  }

  var PLAYER_POOL = [
    { name: 'Селихов А.', pos: 'GK' }, { name: 'Митров Т.', pos: 'GK' },
    { name: 'Гудков Я.', pos: 'DEF' }, { name: 'Магаль Р.', pos: 'DEF' }, { name: 'Коротков А.', pos: 'DEF' },
    { name: 'Бамматгереев', pos: 'DEF' }, { name: 'Котляров', pos: 'DEF' },
    { name: 'Гаджимурадов Р.', pos: 'MID' }, { name: 'Пополитов Г.', pos: 'MID' }, { name: 'Соколов А.', pos: 'MID' },
    { name: 'Калинский Н.', pos: 'MID' }, { name: 'Ишков И.', pos: 'MID' },
    { name: 'Грулев В.', pos: 'FWD' }, { name: 'Калмыков А.', pos: 'FWD' }, { name: 'Эльдарушев А.', pos: 'FWD' }
  ];
  var POS_LABEL = { GK: 'ВР', DEF: 'ЗАЩ', MID: 'ПЗ', FWD: 'НАП' };

  var TOURNAMENTS = [
    {
      id: 'pari-h2h', name: 'PARI H2H League', kind: 'series', badge: 'H2H', formatLabel: 'H2H', tone: 'green',
      subtitle: 'Титульный партнёр Лиги PARI', status: 'open', base: 12, total: 16, rounds: 3, roundStepDays: 1,
      seed: 20261218, cardLabel: 'Спонсорский турнир', logo: 'assets/logos/pari.svg', logoAlt: 'PARI',
      dateOpen: new Date(2026, 11, 11, 10, 0), dateClose: new Date(2026, 11, 17, 18, 0),
      dateStart: new Date(2026, 11, 18, 20, 0), dateEnd: new Date(2026, 11, 20, 23, 59)
    },
    {
      id: 'fnl-h2h', name: 'ФНЛ H2H League', kind: 'series', badge: 'H2H', formatLabel: 'H2H', tone: 'green',
      subtitle: 'Официальный H2H-турнир ФНЛ Fantasy', status: 'open', base: 9, total: 16, rounds: 3, roundStepDays: 1,
      seed: 20261225, cardLabel: 'Турнир лиги', logo: 'assets/logos/fnl.svg', logoAlt: 'ФНЛ',
      dateOpen: new Date(2026, 11, 15, 10, 0), dateClose: new Date(2026, 11, 24, 18, 0),
      dateStart: new Date(2026, 11, 25, 20, 0), dateEnd: new Date(2026, 11, 27, 23, 59)
    },
    {
      id: 'king-of-the-hill', name: 'Царь горы', kind: 'koth', badge: 'Царь горы', formatLabel: 'Царь горы', tone: 'gold',
      subtitle: '4 тура · очки не суммируются', status: 'open', base: 148, total: null, unlimited: true, rounds: 4,
      roundStepDays: 7, cuts: [50, 25, 10, 1], seed: 20261218, cardLabel: 'Формат Арены', logo: 'assets/logos/fnl.svg', logoAlt: 'ФНЛ',
      dateOpen: new Date(2026, 11, 11, 10, 0), dateClose: new Date(2026, 11, 17, 18, 0),
      dateStart: new Date(2026, 11, 18, 20, 0), dateEnd: new Date(2027, 0, 8, 23, 59)
    }
  ];

  var HERO = {
    all: {
      title: 'Арена <em>турниров</em>',
      text: 'Это Арена фэнтези-турниров ФНЛ Fantasy. Здесь H2H-дуэли, «Царь горы» и приватные лиги. Выбирай формат, собирай состав, участвуй и выигрывай.'
    },
    h2h: {
      title: '<em>H2H</em>-турниры',
      text: 'Head-to-head — это дуэли один на один. В каждом туре участники разбиваются на пары, победа приносит 3 очка, а победителя определяют сумма очков и фэнтези-результат.'
    },
    koth: {
      title: 'Царь <em>горы</em>',
      text: 'Формат на вылет: 4 тура, очки каждого тура считаются отдельно и не суммируются. После каждого тура часть участников выбывает, в четвёртом определяется победитель.'
    },
    leagues: {
      title: 'Лиги',
      text: 'Приватные турниры для друзей и команды: создайте лигу, пригласите участников по ссылке и соревнуйтесь по сумме очков в общем зачёте.'
    }
  };

  var KOTH_STAGE_NAMES = ['Все участники', 'ТОП 50', 'ТОП 25', 'ТОП 10', 'Финал'];

  /* ---------- пользователь, участие, лиги ---------- */
  function currentUser() {
    var u = storage.get(LS.user, null);
    if (u && typeof u === 'object' && typeof u.name === 'string' && u.name.trim() && typeof u.id === 'string') return u;
    return null;
  }
  function setUser(user) {
    if (user) storage.set(LS.user, user);
    else storage.del(LS.user);
  }
  function readMemberships() {
    var m = storage.get(LS.members, {});
    if (!m || typeof m !== 'object' || Array.isArray(m)) m = {};
    return m;
  }
  function joinedIds() {
    var user = currentUser();
    if (!user) return [];
    var list = readMemberships()[user.id];
    return Array.isArray(list) ? list : [];
  }
  function isJoined(t) { return joinedIds().indexOf(t.id) !== -1; }
  function setJoined(t, join) {
    var user = currentUser();
    if (!user) return;
    var all = readMemberships();
    var set = {};
    (all[user.id] || []).forEach(function (id) { set[id] = true; });
    if (join) set[t.id] = true; else delete set[t.id];
    all[user.id] = Object.keys(set);
    storage.set(LS.members, all);
  }

  function readLeagues() {
    var s = storage.get(LS.leagues, { leagues: [] });
    if (!s || typeof s !== 'object') s = { leagues: [] };
    if (!Array.isArray(s.leagues)) s.leagues = [];
    s.leagues = s.leagues.filter(function (l) { return l && typeof l === 'object' && l.id && l.name; });
    return s;
  }
  function writeLeagues(s) { storage.set(LS.leagues, s); }
  function findLeague(id) {
    var list = readLeagues().leagues;
    for (var i = 0; i < list.length; i += 1) if (list[i].id === id) return list[i];
    return null;
  }
  function myLeagues(user) {
    return readLeagues().leagues.filter(function (l) {
      return (l.members || []).some(function (m) { return m.id === user.id; });
    });
  }
  function myOwnedLeague(user) {
    return readLeagues().leagues.filter(function (l) { return l.ownerId === user.id; })[0] || null;
  }
  function sortedLeagueMembers(league) {
    return (league.members || []).map(function (m) {
      var x = {};
      for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) x[k] = m[k];
      x._p = 100 + (hashString('league:' + league.id + ':' + m.id) % 900);
      return x;
    }).sort(function (a, b) { return b._p - a._p; });
  }
  function leagueInviteUrl(league) {
    var url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('league', league.inviteHash);
    url.hash = '';
    return url.href;
  }
  var LEAGUE_TONES = ['green', 'gold', 'red', 'teal', 'white'];
  function leagueTone(league) { return LEAGUE_TONES[hashString(String(league.id)) % LEAGUE_TONES.length]; }

  /* ---------- генерация участников и турниров (формулы старой Арены) ---------- */
  function membersFor(t, user) {
    var rng = mulberry32(hashString(t.id + ':' + t.seed + ':members'));
    var real = shuffle(NAME_POOL.slice(), rng);
    var rest = shuffle(makeNamePool().slice(NAME_POOL.length), rng);
    var names = real.concat(rest).slice(0, t.base);
    var members = names.map(function (name, i) { return { id: 'm' + i, name: name }; });
    if (user && isJoined(t)) {
      var clean = members.filter(function (m) { return m.name.toLowerCase() !== user.name.toLowerCase(); });
      clean.push({ id: 'me', name: user.name, isMe: true });
      return clean;
    }
    return members;
  }
  function tourDate(t, round) {
    var d = new Date(t.dateStart.getTime());
    d.setDate(d.getDate() + (round - 1) * (t.roundStepDays || 1));
    return d;
  }
  function playerPoints(rng, pos) {
    var max = { GK: 10, DEF: 12, MID: 15, FWD: 20 }[pos] || 10;
    return Math.round(rng() * max * 2) / 2;
  }
  function makeLineup(rng) {
    function pick(pos, count) {
      return shuffle(PLAYER_POOL.filter(function (p) { return p.pos === pos; }), rng).slice(0, count);
    }
    var gk = pick('GK', 2); var def = pick('DEF', 5); var mid = pick('MID', 5); var fwd = pick('FWD', 3);
    var starters = [{ name: gk[0].name, pos: 'GK', points: playerPoints(rng, 'GK'), played: rng() > 0.08 }]
      .concat(def.slice(0, 4).map(function (p) { return { name: p.name, pos: 'DEF', points: playerPoints(rng, 'DEF'), played: rng() > 0.08 }; }))
      .concat(mid.slice(0, 4).map(function (p) { return { name: p.name, pos: 'MID', points: playerPoints(rng, 'MID'), played: rng() > 0.08 }; }))
      .concat(fwd.slice(0, 2).map(function (p) { return { name: p.name, pos: 'FWD', points: playerPoints(rng, 'FWD'), played: rng() > 0.08 }; }));
    var bench = [
      { name: gk[1].name, pos: 'GK', points: playerPoints(rng, 'GK'), used: false },
      { name: def[4].name, pos: 'DEF', points: playerPoints(rng, 'DEF'), used: false },
      { name: mid[4].name, pos: 'MID', points: playerPoints(rng, 'MID'), used: false },
      { name: fwd[2].name, pos: 'FWD', points: playerPoints(rng, 'FWD'), used: false }
    ];
    var total = 0;
    starters.forEach(function (s) {
      if (s.played) { s.counted = true; total += s.points; }
      else {
        s.counted = false;
        var sub = bench.filter(function (b) { return b.pos === s.pos && !b.used; })[0];
        if (sub) { sub.used = true; total += sub.points; }
      }
    });
    return { starters: starters, bench: bench, total: total };
  }
  function buildDemoMatch(t, members) {
    if (members.length < 2) return null;
    var rng = mulberry32(hashString(t.id + ':demo-match'));
    var l1 = makeLineup(rng); var l2 = makeLineup(rng);
    return {
      id: 'demo:' + t.id, isDemo: true, team1: members[0], team2: members[1],
      score1: l1.total, score2: l2.total, lineup1: l1, lineup2: l2, status: 'finished'
    };
  }
  function h2hData(t, user) {
    var members = membersFor(t, user);
    var joined = Boolean(user && isJoined(t));
    var demo = buildDemoMatch(t, members);
    var rng = mulberry32(hashString(t.id + ':' + t.seed + ':schedule'));
    var roundsData = [];
    for (var round = 1; round <= (t.rounds || 1); round += 1) {
      var shuffled = shuffle(members, rng);
      if (shuffled.length % 2 === 1 && shuffled.length > 1) {
        var meIndex = -1;
        for (var k = 0; k < shuffled.length; k += 1) if (shuffled[k].isMe) meIndex = k;
        if (meIndex === shuffled.length - 1) {
          shuffled = [shuffled[meIndex]].concat(shuffled.slice(0, meIndex));
        }
      }
      var matches = [];
      for (var i = 0; i < shuffled.length; i += 2) {
        var a = shuffled[i]; var b = shuffled[i + 1] || null;
        matches.push({
          id: t.id + '-r' + round + '-m' + (i / 2), tour: round, stageName: 'Тур ' + round,
          team1: a, team2: b, score1: null, score2: null, status: b ? 'upcoming' : 'bye'
        });
      }
      roundsData.push({ name: 'Тур ' + round, round: round, matches: matches });
    }
    var standings = members.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
    standings.forEach(function (m, i) {
      m.place = i + 1;
      m.stats = m.stats || { games: 0, wins: 0, draws: 0, loses: 0, points: 0, total: 0 };
    });
    return { members: members, joined: joined, demo: demo, roundsData: roundsData, standings: standings };
  }
  function kothData(t, user) {
    var members = membersFor(t, user);
    var rounds = t.rounds || 4;
    var cuts = t.cuts || [50, 25, 10, 1];
    var ms = members.map(function (m) {
      var rng = mulberry32(hashString(t.id + ':' + t.seed + ':koth:' + m.id));
      var pts = [];
      for (var i = 0; i < rounds; i += 1) pts.push(Math.round((60 + rng() * 100) * 100) / 100);
      var copy = {};
      for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) copy[k] = m[k];
      copy.roundPoints = pts;
      return copy;
    });
    var userEntry = null;
    for (var a = 0; a < ms.length; a += 1) if (ms[a].isMe) userEntry = ms[a];
    function sortRound(pool, round) {
      return pool.slice().sort(function (x, y) {
        return ((y.roundPoints[round - 1] || 0) - (x.roundPoints[round - 1] || 0)) || x.name.localeCompare(y.name, 'ru');
      });
    }
    function setTarget(target, pool, round, rank) {
      var others = pool.filter(function (m) { return m !== target; }).map(function (m) { return m.roundPoints[round - 1]; }).sort(function (x, y) { return y - x; });
      if (!others.length) return;
      var value;
      if (rank <= 1) value = others[0] + 1;
      else if (rank >= pool.length) value = others[others.length - 1] - 1;
      else value = (others[rank - 2] + others[rank - 1]) / 2;
      target.roundPoints[round - 1] = Number(value.toFixed(4));
    }
    var allParticipants = ms.slice().sort(function (x, y) { return x.name.localeCompare(y.name, 'ru'); });
    if (userEntry) setTarget(userEntry, ms, 1, 37);
    var after1 = sortRound(ms, 1); var stage1 = after1.slice(0, cuts[0]);
    if (userEntry && stage1.indexOf(userEntry) !== -1) setTarget(userEntry, stage1, 2, 29);
    var after2 = sortRound(stage1, 2); var stage2 = after2.slice(0, cuts[1]);
    var after3 = sortRound(stage2, 3); var stage3 = after3.slice(0, cuts[2]);
    var after4 = sortRound(stage3, 4); var stage4 = after4.slice(0, cuts[3]);
    var stages = [
      { key: 'all', label: 'Все участники', round: 0, participants: allParticipants, pool: allParticipants, pointsRound: 0 },
      { key: 'top50', label: 'ТОП ' + cuts[0], round: 1, participants: stage1, pool: after1, pointsRound: 1 },
      { key: 'top25', label: 'ТОП ' + cuts[1], round: 2, participants: stage2, pool: after2, pointsRound: 2 },
      { key: 'top10', label: 'ТОП ' + cuts[2], round: 3, participants: stage3, pool: after3, pointsRound: 3 },
      { key: 'winner', label: 'ТОП ' + cuts[3], round: 4, participants: stage4, pool: after4, pointsRound: 4 }
    ];
    var userPath = null;
    if (userEntry) {
      var inStages = [true, stage1.indexOf(userEntry) !== -1, stage2.indexOf(userEntry) !== -1, stage3.indexOf(userEntry) !== -1, stage4.indexOf(userEntry) !== -1];
      var stageRanks = [null, after1.indexOf(userEntry) + 1,
        stage1.indexOf(userEntry) !== -1 ? after2.indexOf(userEntry) + 1 : null,
        stage2.indexOf(userEntry) !== -1 ? after3.indexOf(userEntry) + 1 : null,
        stage3.indexOf(userEntry) !== -1 ? after4.indexOf(userEntry) + 1 : null];
      var eliminatedAt = null;
      if (!inStages[1]) eliminatedAt = 1;
      else if (!inStages[2]) eliminatedAt = 2;
      else if (!inStages[3]) eliminatedAt = 3;
      else if (!inStages[4]) eliminatedAt = 4;
      userPath = { user: userEntry, inStages: inStages, stageRanks: stageRanks, eliminatedAt: eliminatedAt, eliminationRank: eliminatedAt ? stageRanks[eliminatedAt] : null };
    }
    return { members: ms, stages: stages, userPath: userPath, joined: Boolean(userEntry) };
  }

  /* ---------- состояние и URL ---------- */
  var state = {
    format: 'all', sort: 'date', tournamentId: null, round: 0, kothStage: 0,
    leagueModal: null, inviteHash: null, modalKind: null, inviteUnknown: false
  };
  var matchIndex = new Map();
  var pendingAction = null;
  var lastInviteLink = '';
  var toastTimer = null;

  function findT(id) {
    for (var i = 0; i < TOURNAMENTS.length; i += 1) if (TOURNAMENTS[i].id === id) return TOURNAMENTS[i];
    return null;
  }
  function toast(text) { if (FNL.toast) FNL.toast(text); }

  function buildUrl() {
    var url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    if (state.format && state.format !== 'all') url.searchParams.set('format', state.format);
    if (state.tournamentId) {
      url.searchParams.set('tournament', state.tournamentId);
      var t = findT(state.tournamentId);
      if (t && t.kind === 'koth' && state.kothStage) url.searchParams.set('stage', String(state.kothStage));
      if (t && t.kind !== 'koth' && state.round) url.searchParams.set('round', String(state.round));
    }
    if (state.leagueModal) url.searchParams.set('league', state.leagueModal);
    else if (state.inviteHash) url.searchParams.set('league', state.inviteHash);
    return url;
  }
  function pushUrl() { try { history.pushState({ arena: true }, '', buildUrl().href); } catch (e) { /* ignore */ } }
  function replaceUrl() { try { history.replaceState({ arena: true }, '', buildUrl().href); } catch (e) { /* ignore */ } }

  function parseLocation() {
    var params = new URLSearchParams(window.location.search);
    var fmt = params.get('format');
    state.format = ['all', 'h2h', 'koth', 'leagues'].indexOf(fmt) !== -1 ? fmt : 'all';
    var t = findT(params.get('tournament') || '');
    state.tournamentId = null; state.round = 0; state.kothStage = 0;
    if (t && state.format !== 'leagues') {
      state.tournamentId = t.id;
      if (t.kind === 'koth') {
        var n = parseInt(params.get('stage') || '0', 10);
        state.kothStage = isFinite(n) ? clamp(n, 0, 4) : 0;
      } else {
        var r = parseInt(params.get('round') || '0', 10);
        state.round = isFinite(r) ? clamp(r, 0, (t.rounds || 1) - 1) : 0;
      }
    }
    var lp = params.get('league');
    state.leagueModal = null; state.inviteHash = null; state.inviteUnknown = false;
    if (lp) {
      var store = readLeagues();
      var inv = store.leagues.filter(function (l) { return l.inviteHash === lp; })[0];
      var byId = store.leagues.filter(function (l) { return l.id === lp; })[0];
      if (inv) state.inviteHash = lp;
      else if (byId) state.leagueModal = lp;
      else state.inviteUnknown = true;
    }
    state.modalKind = state.leagueModal ? 'league' : (state.inviteHash ? 'invite' : null);
  }

  /* ==========================================================================
     HERO-АРТ (инлайн-SVG в стиле fnl.pro)
     ========================================================================== */
  function artDefs() {
    return '<defs>' +
      '<linearGradient id="haGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE28F"/><stop offset=".45" stop-color="#FFBC00"/><stop offset="1" stop-color="#B87800"/></linearGradient>' +
      '<linearGradient id="haGold2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD766"/><stop offset="1" stop-color="#FFBC00"/></linearGradient>' +
      '<radialGradient id="haGlowG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#05CE7C" stop-opacity=".5"/><stop offset="1" stop-color="#05CE7C" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="haGlowY" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFBC00" stop-opacity=".42"/><stop offset="1" stop-color="#FFBC00" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }
  function artFloor(gold) {
    return '<ellipse cx="330" cy="336" rx="204" ry="30" fill="url(#' + (gold ? 'haGlowY' : 'haGlowG') + ')" opacity=".6"/>' +
      '<ellipse cx="330" cy="332" rx="196" ry="27" fill="none" stroke="' + (gold ? '#FFBC00' : '#05CE7C') + '" stroke-opacity=".32" stroke-width="1.4"/>' +
      '<ellipse cx="330" cy="332" rx="144" ry="17" fill="none" stroke="' + (gold ? '#FFBC00' : '#05CE7C') + '" stroke-opacity=".2" stroke-width="1" stroke-dasharray="3 7"/>';
  }
  function artParticles() {
    return '<g>' +
      '<rect x="-3" y="-3" width="6" height="6" transform="translate(222 68) rotate(45)" fill="#05CE7C" opacity=".6"/>' +
      '<rect x="-2.5" y="-2.5" width="5" height="5" transform="translate(438 58) rotate(45)" fill="#FFBC00" opacity=".65"/>' +
      '<rect x="-2" y="-2" width="4" height="4" transform="translate(478 236) rotate(45)" fill="#05CE7C" opacity=".45"/>' +
      '<rect x="-2.5" y="-2.5" width="5" height="5" transform="translate(188 316) rotate(45)" fill="#FFBC00" opacity=".5"/>' +
      '<rect x="-2" y="-2" width="4" height="4" transform="translate(86 58) rotate(45)" fill="#05CE7C" opacity=".45"/>' +
      '<rect x="-2" y="-2" width="4" height="4" transform="translate(468 328) rotate(45)" fill="#fff" opacity=".28"/>' +
      '<circle cx="252" cy="106" r="2" fill="#05CE7C" opacity=".4"/>' +
      '<circle cx="430" cy="104" r="2" fill="#FFBC00" opacity=".45"/>' +
      '<circle cx="398" cy="42" r="1.6" fill="#fff" opacity=".35"/>' +
      '</g>';
  }
  function artBrackets() {
    return '<g fill="none" stroke="#05CE7C" stroke-width="1.5" opacity=".5" stroke-linejoin="round">' +
      '<path d="M36 92h34l22 22h30"/><path d="M36 136h34l22-22"/>' +
      '<path d="M36 236h34l22 22h30"/><path d="M36 280h34l22-22"/>' +
      '<path d="M122 114h18v66h-18"/>' +
      '</g>' +
      '<g fill="#05CE7C">' +
      '<circle cx="36" cy="92" r="4"/><circle cx="36" cy="136" r="4"/><circle cx="36" cy="236" r="4"/><circle cx="36" cy="280" r="4"/>' +
      '<rect x="-4" y="-4" width="8" height="8" transform="translate(122 114) rotate(45)"/>' +
      '<rect x="-4" y="-4" width="8" height="8" transform="translate(122 180) rotate(45)"/>' +
      '<rect x="-4" y="-4" width="8" height="8" transform="translate(122 246) rotate(45)"/>' +
      '</g>';
  }
  function artTrophy() {
    return '<g>' +
      '<g stroke="#FFBC00" stroke-opacity=".26" stroke-width="1.4"><path d="M330 128V58"/><path d="M264 146 218 100"/><path d="M396 146 442 100"/><path d="M246 190 188 178"/><path d="M414 190 472 178"/></g>' +
      '<circle cx="330" cy="210" r="138" fill="none" stroke="#FFBC00" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="2 8"/>' +
      '<path d="M286 160c-30-4-43 15-38 35 5 18 23 29 43 31" fill="none" stroke="url(#haGold)" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M374 160c30-4 43 15 38 35-5 18-23 29-43 31" fill="none" stroke="url(#haGold)" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M280 142h100v30c0 36-23 62-50 68-27-6-50-32-50-68v-30Z" fill="url(#haGold)"/>' +
      '<rect x="272" y="134" width="116" height="14" fill="#FFD766"/>' +
      '<rect x="272" y="134" width="116" height="4" fill="#fff" opacity=".4"/>' +
      '<path d="M321 236h18v28h-18z" fill="#B87800"/>' +
      '<path d="M304 264h52l13 15h-78z" fill="url(#haGold)"/>' +
      '<rect x="290" y="279" width="80" height="12" fill="#FFD766"/>' +
      '<rect x="278" y="291" width="104" height="18" fill="#0b1218" stroke="#FFBC00" stroke-width="1.3"/>' +
      '<text x="330" y="304" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="700" font-size="10" letter-spacing="3.5" fill="#FFBC00">2026</text>' +
      '<path d="M330 162l7.6 15.8 17.4 2.4-12.7 12.2 3.1 17.3-15.4-8.3-15.4 8.3 3.1-17.3-12.7-12.2 17.4-2.4z" fill="#FFF8E0"/>' +
      '<path d="M296 154c2 22 13 42 29 56" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".26" fill="none"/>' +
      '</g>';
  }
  function artDuel() {
    return '<g>' +
      '<g stroke="#05CE7C" stroke-opacity=".24" stroke-width="1.3"><path d="M330 130V50"/><path d="M258 140 210 88"/><path d="M402 140 450 88"/></g>' +
      '<g fill="none" stroke="#05CE7C" stroke-width="1.5" opacity=".5"><path d="M38 96h28l16 16h24"/><path d="M38 134h28l16-16"/><path d="M38 246h28l16 16h24"/><path d="M38 284h28l16-16"/></g>' +
      '<g fill="#05CE7C"><circle cx="38" cy="96" r="4"/><circle cx="38" cy="134" r="4"/><circle cx="38" cy="246" r="4"/><circle cx="38" cy="284" r="4"/></g>' +
      '<g transform="translate(166 136) skewX(-7)">' +
      '<rect width="116" height="126" fill="#0e1a20" stroke="#05CE7C" stroke-width="1.6"/>' +
      '<rect width="116" height="5" fill="#05CE7C"/>' +
      '<circle cx="58" cy="52" r="28" fill="#05CE7C" fill-opacity=".14" stroke="#05CE7C" stroke-width="1.4"/>' +
      '<text x="58" y="62" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="900" font-size="28" fill="#05CE7C">А</text>' +
      '<text x="58" y="104" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="700" font-size="8.5" letter-spacing="2.2" fill="#9EA8B4">УЧАСТНИК</text>' +
      '</g>' +
      '<g transform="translate(378 136) skewX(7)">' +
      '<rect width="116" height="126" fill="#0e1a20" stroke="#FFBC00" stroke-width="1.6"/>' +
      '<rect width="116" height="5" fill="#FFBC00"/>' +
      '<circle cx="58" cy="52" r="28" fill="#FFBC00" fill-opacity=".13" stroke="#FFBC00" stroke-width="1.4"/>' +
      '<text x="58" y="62" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="900" font-size="28" fill="#FFBC00">Д</text>' +
      '<text x="58" y="104" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="700" font-size="8.5" letter-spacing="2.2" fill="#9EA8B4">СОПЕРНИК</text>' +
      '</g>' +
      '<g transform="translate(330 202)"><rect x="-37" y="-27" width="74" height="54" fill="#05CE7C" transform="skewX(-16)"/>' +
      '<text x="0" y="11" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="900" font-size="30" fill="#09111A" transform="skewX(16)">VS</text></g>' +
      '</g>';
  }
  function artCrown() {
    return '<g>' +
      '<g stroke="#FFBC00" stroke-opacity=".28" stroke-width="1.4"><path d="M330 100V34"/><path d="M248 120 198 70"/><path d="M412 120 462 70"/><path d="M232 172 170 156"/><path d="M428 172 490 156"/></g>' +
      '<circle cx="330" cy="190" r="132" fill="none" stroke="#FFBC00" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="2 8"/>' +
      '<g transform="translate(330 186)">' +
      '<path d="M-82 26-94-44l42 36L0-64l52 20 42-36 8 70Z" fill="url(#haGold)" stroke="#FFD766" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="-88" y="28" width="176" height="22" fill="url(#haGold)"/>' +
      '<rect x="-88" y="28" width="176" height="4" fill="#fff" opacity=".4"/>' +
      '<circle cx="-94" cy="-48" r="8" fill="#FFD766"/><circle cx="0" cy="-68" r="9" fill="#FFD766"/><circle cx="94" cy="-48" r="8" fill="#FFD766"/>' +
      '<circle cx="-52" cy="-8" r="6" fill="#FFF3C2"/><circle cx="52" cy="-8" r="6" fill="#FFF3C2"/>' +
      '<circle cx="-60" cy="39" r="5" fill="#0b1218" opacity=".55"/><circle cx="0" cy="39" r="6" fill="#0b1218" opacity=".55"/><circle cx="60" cy="39" r="5" fill="#0b1218" opacity=".55"/>' +
      '<circle cx="0" cy="-20" r="10" fill="#0b1218" opacity=".45"/>' +
      '</g>' +
      '<g>' +
      '<rect x="224" y="270" width="212" height="11" fill="#0b1218" stroke="#FFBC00" stroke-opacity=".45"/>' +
      '<rect x="252" y="286" width="156" height="11" fill="#0b1218" stroke="#FFBC00" stroke-opacity=".32"/>' +
      '<rect x="282" y="302" width="96" height="11" fill="#0b1218" stroke="#FFBC00" stroke-opacity=".22"/>' +
      '</g>' +
      '<text x="330" y="336" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="700" font-size="10.5" letter-spacing="3" fill="#FFBC00" opacity=".9">50 → 25 → 10 → 1</text>' +
      '</g>';
  }
  function artLeague() {
    var node = function (x, y, letter, color) {
      return '<g><circle cx="' + x + '" cy="' + y + '" r="27" fill="#0e1a20" stroke="' + color + '" stroke-width="1.6"/>' +
        '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="900" font-size="17" fill="' + color + '">' + letter + '</text></g>';
    };
    return '<g>' +
      '<g stroke="#05CE7C" stroke-opacity=".32" stroke-width="1.3"><path d="M252 150 203 118"/><path d="M410 160 436 148"/><path d="M270 272 235 288"/><path d="M392 276 430 280"/></g>' +
      '<path d="M330 92 416 121v76c0 56-34 90-86 112-52-22-86-56-86-112v-76Z" fill="#0e1a20" stroke="#05CE7C" stroke-width="2"/>' +
      '<path d="M330 110 400 134v62c0 46-28 74-70 92-42-18-70-46-70-92v-62Z" fill="none" stroke="#05CE7C" stroke-opacity=".34" stroke-width="1.2"/>' +
      '<path d="M330 160l7.6 19.5 21.5 1.2-16.4 14 5 20.6-17.7-10.9-17.7 10.9 5-20.6-16.4-14 21.5-1.2Z" fill="url(#haGold2)"/>' +
      node(176, 110, 'А', '#05CE7C') + node(464, 146, 'Д', '#FFBC00') + node(206, 294, 'М', '#E04B4D') + node(458, 282, 'С', '#00C7B1') +
      '<circle cx="468" cy="338" r="16" fill="#0b1218" stroke="#05CE7C" stroke-opacity=".6" stroke-dasharray="3 4"/><text x="468" y="344" text-anchor="middle" font-family="TT Runs, sans-serif" font-weight="700" font-size="18" fill="#05CE7C">+</text>' +
      '</g>';
  }
  function heroArt(kind) {
    var gold = kind === 'koth';
    var body;
    if (kind === 'h2h') body = artDuel();
    else if (kind === 'koth') body = artCrown();
    else if (kind === 'leagues') body = artLeague();
    else body = artBrackets() + artTrophy();
    var label = kind === 'h2h' ? 'Дуэль H2H' : kind === 'koth' ? 'Корона Царя горы' : kind === 'leagues' ? 'Щит лиги с участниками' : 'Кубок и турнирная сетка';
    return '<svg viewBox="0 0 520 380" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '">' +
      artDefs() + artFloor(gold) + artParticles() + body + '</svg>';
  }

  /* ==========================================================================
     ОБЩИЕ ФРАГМЕНТЫ
     ========================================================================== */
  function userChipHTML() {
    var user = currentUser();
    if (user) {
      return '<div class="auser"><span class="auser__who">' + avatarHTML(user.name, 'xs') +
        '<b title="Демо-профиль Арены">' + esc(user.name) + '</b></span>' +
        '<button class="auser__btn" type="button" data-logout title="Выйти из демо-профиля Арены">Выйти</button></div>';
    }
    return '<div class="auser"><span class="auser__who"><span class="ava ava--xs ava--guest">?</span><span>Гость</span></span>' +
      '<button class="auser__btn" type="button" data-auth="login">Войти</button></div>';
  }

  function heroMetrics() {
    var user = currentUser();
    var counts = TOURNAMENTS.map(function (t) { return membersFor(t, user).length; });
    var total = counts[0] + counts[1] + counts[2];
    var leagues = user ? myLeagues(user) : [];
    var leagueMembers = 0;
    leagues.forEach(function (l) { leagueMembers += (l.members || []).length; });
    if (state.format === 'h2h') {
      return [
        { v: '2', l: 'H2H-турнира' },
        { v: String(counts[0] + counts[1]), l: participantsWord(counts[0] + counts[1]) },
        { v: '3', l: 'тура в каждом' },
        { v: '32', l: 'слота в сетках' }
      ];
    }
    if (state.format === 'koth') {
      return [
        { v: String(counts[2]), l: participantsWord(counts[2]) },
        { v: '4', l: 'тура на вылет' },
        { v: '50 → 25 → 10 → 1', l: 'отсечения', long: true, gold: true },
        { v: '08.01.2027', l: 'финал' }
      ];
    }
    if (state.format === 'leagues') {
      return [
        { v: String(leagues.length), l: 'моих лиг' },
        { v: String(leagueMembers), l: participantsWord(leagueMembers) + ' в них' },
        { v: '3–25', l: 'символов в названии' },
        { v: '∞', l: 'участников в лиге' }
      ];
    }
    return [
      { v: '3', l: 'турнира' },
      { v: String(total), l: participantsWord(total) },
      { v: '2', l: 'H2H-лиги' },
      { v: '1', l: 'Царь горы' }
    ];
  }

  function heroHTML() {
    var copy = HERO[state.format] || HERO.all;
    var gold = state.format === 'koth';
    var metrics = heroMetrics().map(function (m) {
      return '<div class="ametric' + (m.long ? ' ametric--long' : '') + (m.gold || gold ? ' ametric--gold' : '') + '">' +
        '<span class="ametric__v">' + m.v + '</span><span class="ametric__l">' + m.l + '</span></div>';
    }).join('');
    return '<section class="ahero' + (gold ? ' ahero--gold' : '') + '">' +
      '<div class="ahero__panel">' +
        '<div class="ahero__top"><span class="eyebrow ahero__kicker">ФНЛ FANTASY · АРЕНА</span>' + userChipHTML() + '</div>' +
        '<div class="ahero__copy">' +
          '<h1 class="ahero__title">' + copy.title + '</h1>' +
          '<p class="ahero__lead">' + copy.text + '</p>' +
        '</div>' +
        '<div class="ahero__art" aria-hidden="true">' + heroArt(state.format) + '</div>' +
      '</div>' +
      '<div class="ametrics">' + metrics + '</div>' +
      '<div class="ahero__demo">' + icon('info') + 'Демо-режим: профиль, участие и лиги сохраняются в localStorage этого браузера.</div>' +
      '</section>';
  }

  function tabsHTML() {
    var user = currentUser();
    var my = user ? myLeagues(user).length : 0;
    var tabs = [
      ['all', 'Все', 'grid', 3],
      ['h2h', 'H2H', 'duel', 2],
      ['koth', 'Царь горы', 'crown', 1],
      ['leagues', 'Лиги', 'users', my]
    ];
    return '<div class="atabs" role="tablist" aria-label="Форматы турниров">' + tabs.map(function (x) {
      var active = state.format === x[0];
      return '<a class="atab' + (active ? ' is-active' : '') + '" role="tab" aria-selected="' + active + '" href="?format=' + x[0] + '" data-format="' + x[0] + '">' +
        icon(x[2]) + '<span>' + x[1] + '</span><span class="atab__n" title="Количество">' + x[3] + '</span></a>';
    }).join('') + '</div>';
  }

  function detailHref(t) {
    var p = new URLSearchParams();
    if (state.format !== 'all') p.set('format', state.format);
    p.set('tournament', t.id);
    return '?' + p.toString();
  }
  function h2hRoundHref(t, i) {
    var p = new URLSearchParams();
    if (state.format !== 'all') p.set('format', state.format);
    p.set('tournament', t.id);
    if (i) p.set('round', String(i));
    return '?' + p.toString();
  }
  function kothStageHref(n) {
    var p = new URLSearchParams();
    if (state.format !== 'all') p.set('format', state.format);
    p.set('tournament', 'king-of-the-hill');
    if (n) p.set('stage', String(n));
    return '?' + p.toString();
  }
  function backHref() { return state.format === 'all' ? '?format=all' : '?format=' + state.format; }

  function actionButtonHTML(t, joined) {
    if (joined) {
      return '<button class="btn btn--ghost" type="button" data-leave="' + t.id + '"><span>' + icon('logout') + 'Покинуть</span></button>';
    }
    return '<button class="btn' + (t.kind === 'koth' ? ' btn--gold' : '') + '" type="button" data-join="' + t.id + '"><span>' + icon('plus') + 'Зарегистрироваться</span></button>';
  }

  function emptyHTML(iconName, title, text, actions) {
    return '<div class="aempty"><span class="aempty__ic">' + icon(iconName) + '</span><b>' + title + '</b><p>' + text + '</p>' +
      (actions ? '<div class="aempty__act">' + actions + '</div>' : '') + '</div>';
  }

  /* ---------- список турниров ---------- */
  function sortedEvents(user) {
    var events = TOURNAMENTS.filter(function (t) {
      if (state.format === 'koth') return t.kind === 'koth';
      if (state.format === 'h2h') return t.kind !== 'koth';
      return true;
    });
    if (state.sort === 'participants') {
      events = events.slice().sort(function (a, b) { return membersFor(b, user).length - membersFor(a, user).length; });
    } else if (state.sort === 'name') {
      events = events.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); });
    } else {
      events = events.slice().sort(function (a, b) { return a.dateStart - b.dateStart; });
    }
    return events;
  }

  function cardHTML(t, user, idx) {
    var joined = Boolean(user && isJoined(t));
    var count = membersFor(t, user).length;
    var gold = t.kind === 'koth';
    var percent = t.total ? Math.min(100, Math.round((count / t.total) * 100)) : 0;
    var left = t.total ? Math.max(0, t.total - count) : 0;
    var status = joined
      ? '<span class="badge badge--solid">' + icon('check') + 'Вы в турнире</span>'
      : '<span class="badge">Набор открыт</span>';
    var kind = gold ? 'Царь горы' : 'H2H';
    var ord = (idx + 1 < 10 ? '0' : '') + (idx + 1);
    var sideInfo;
    if (gold) {
      sideInfo = '<div class="trn__cuts"><span class="trn__cuts-k">' + icon('crown') + '4 тура на вылет</span>' +
        '<div class="trn__cuts-v">' + t.cuts.map(function (c) { return '<b>' + c + '</b>'; }).join('<i>→</i>') + '</div>' +
        '<span class="trn__cuts-note">очки туров не суммируются</span></div>';
    } else {
      sideInfo = '<div class="trn__prog"><div class="bar"><i style="width:' + percent + '%"></i></div>' +
        '<div class="trn__prog-meta"><span>Заполнено ' + percent + '%</span><span>' + (left ? 'осталось ' + left + ' ' + participantsWord(left) : 'мест нет') + '</span></div></div>';
    }
    var meta4 = gold
      ? '<div class="tmeta tmeta--gold"><span>Отсечения по турам</span><b>' + t.cuts.join(' → ') + '</b></div>'
      : '<div class="tmeta"><span>Сетка турнира</span><b>' + t.rounds + ' ' + roundsWord(t.rounds) + ' · ' + t.total + ' участников</b></div>';
    return '<article class="trn' + (gold ? ' trn--gold' : '') + (joined ? ' is-joined' : '') + '" data-tournament="' + t.id + '">' +
      '<div class="trn__brand">' +
        '<span class="trn__label">' + esc(t.cardLabel) + '</span>' +
        '<span class="trn__logo"><img src="' + t.logo + '" alt="' + esc(t.logoAlt) + '"></span>' +
        '<span class="trn__ord">' + ord + '<i>/ 03</i></span>' +
      '</div>' +
      '<div class="trn__main">' +
        '<div class="trn__top"><span class="fmtmark' + (gold ? ' fmtmark--gold' : '') + '">' + icon(gold ? 'crown' : 'duel') + kind + '</span>' + status + '</div>' +
        '<h3 class="trn__title">' + esc(t.name) + '</h3>' +
        '<p class="trn__sub">' + esc(t.subtitle) + '</p>' +
        '<div class="trn__meta">' +
          '<div class="tmeta"><span>Даты проведения</span><b>' + formatDateRange(t.dateStart, t.dateEnd) + '</b></div>' +
          '<div class="tmeta"><span>Регистрация до</span><b>' + formatDateTime(t.dateClose) + '</b></div>' +
          '<div class="tmeta"><span>Старт</span><b>' + formatDateTime(t.dateStart) + '</b></div>' +
          meta4 +
        '</div>' +
      '</div>' +
      '<div class="trn__side">' +
        '<div class="trn__count"><div class="trn__num"><b>' + count + '</b>' + (t.total ? '<span>/ ' + t.total + '</span>' : '') + '</div>' +
        '<div class="trn__numlabel">' + participantsWord(count) + (t.total && !gold ? ' · свободно ' + left : '') + '</div></div>' +
        sideInfo +
        '<div class="trn__actions">' +
          '<a class="btn btn--ghost" href="' + detailHref(t) + '" data-detail="' + t.id + '"><span>' + icon('info') + 'Подробнее</span></a>' +
          (joined
            ? '<button class="btn btn--ghost" type="button" data-leave="' + t.id + '"><span>' + icon('logout') + 'Покинуть</span></button>'
            : '<button class="btn' + (gold ? ' btn--gold' : '') + '" type="button" data-join="' + t.id + '"><span>' + icon('plus') + 'Зарегистрироваться</span></button>') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function listHTML() {
    var user = currentUser();
    var events = sortedEvents(user);
    var label = state.format === 'h2h' ? 'H2H' : state.format === 'koth' ? 'Царь горы' : 'все форматы';
    var cards = events.map(function (t, i) { return cardHTML(t, user, i); }).join('');
    var empty = events.length ? '' : emptyHTML('duel', 'Турниров нет', 'В этом формате пока нет турниров.', '');
    return heroHTML() + tabsHTML() +
      '<div class="atoolbar">' +
        '<div class="acount"><b>' + events.length + ' ' + tournamentsWord(events.length) + '</b><span> · ' + label + '</span></div>' +
        '<label class="asort"><span class="asort__label">Сортировка</span><span class="select-wrap">' +
          '<select class="sel sel--sm" id="sortSelect" aria-label="Сортировка турниров">' +
            '<option value="date"' + (state.sort === 'date' ? ' selected' : '') + '>по дате старта</option>' +
            '<option value="participants"' + (state.sort === 'participants' ? ' selected' : '') + '>по числу участников</option>' +
            '<option value="name"' + (state.sort === 'name' ? ' selected' : '') + '>по названию</option>' +
          '</select></span></label>' +
      '</div>' +
      '<div class="trn-list">' + cards + '</div>' + empty;
  }

  /* ==========================================================================
     H2H-ДЕТАЛЬНАЯ
     ========================================================================== */
  function formFor(name, seed) {
    var rng = mulberry32(hashString('form:' + seed + ':' + name));
    return Array.from({ length: 5 }, function () {
      var r = rng();
      var kind = r > 0.62 ? 'win' : r > 0.4 ? 'draw' : 'loss';
      return { kind: kind, points: Math.round((60 + rng() * 80) * 10) / 10 };
    });
  }
  var FORM_LABEL = { win: 'Победа', draw: 'Ничья', loss: 'Поражение' };
  function formPills(name, seed, small) {
    var pills = formFor(name, seed).map(function (f) {
      return '<span class="fpill fpill--' + f.kind + '" title="' + FORM_LABEL[f.kind] + ' · ' + formatPoints(f.points) + ' очков">' + formatPoints(f.points) + '</span>';
    }).join('');
    return '<div class="form-pills' + (small ? ' form-pills--sm' : '') + '" aria-label="Последние 5 матчей">' + pills + '</div>';
  }
  var FORM_LETTER = { win: 'В', draw: 'Н', loss: 'П' };
  function formDots(name, seed) {
    var dots = formFor(name, seed).map(function (f) {
      return '<span class="fmdot fmdot--' + f.kind + '" title="' + FORM_LABEL[f.kind] + '">' + FORM_LETTER[f.kind] + '</span>';
    }).join('');
    return '<span class="fmdots" aria-label="Последние 5 матчей">' + dots + '</span>';
  }

  function comparePoints(own, opponent) {
    if (own == null && opponent == null) return 'equal';
    if (own == null) return 'lower';
    if (opponent == null) return 'higher';
    if (own > opponent) return 'higher';
    if (own < opponent) return 'lower';
    return 'equal';
  }
  function lineupBaseTotal(lineup) {
    return (lineup.starters || []).filter(function (p) { return p.played; }).reduce(function (s, p) { return s + p.points; }, 0);
  }
  function lineupSubsTotal(lineup) {
    return (lineup.bench || []).filter(function (p) { return p.used; }).reduce(function (s, p) { return s + p.points; }, 0);
  }

  function standingsRowHTML(m, i) {
    var place = i + 1;
    var st = m.stats || { games: 0, wins: 0, draws: 0, loses: 0, points: 0, total: 0 };
    return '<tr class="' + (m.isMe ? 'is-self' : '') + '">' +
      '<td class="c-place"><span class="place' + (place <= 3 ? ' place--' + place : '') + '">' + place + '</span></td>' +
      '<td class="c-team"><span class="person">' + avatarHTML(m.name, 'sm') +
        '<span class="person__name"><span class="person__txt">' + esc(m.name) + '</span>' + (m.isMe ? '<em class="metag">вы</em>' : '') + '</span></span></td>' +
      '<td class="c-num">' + st.games + '</td><td class="c-num">' + st.wins + '</td><td class="c-num">' + st.draws + '</td><td class="c-num">' + st.loses + '</td>' +
      '<td class="c-num">' + st.points + '</td><td class="c-num c-total">' + formatPoints(st.total) + '</td></tr>';
  }

  function opponentHTML(t, user, data, stage, roundIdx) {
    var head = '<div class="ph"><h2 class="h-sec h-sec--sm">Следующий соперник</h2><span class="ph__sub">' +
      (stage ? esc(stage.name) + ' · ' + formatDate(tourDate(t, roundIdx + 1)) : '—') + '</span></div>';
    if (!user || !data.joined) {
      return '<section class="apanel opp">' + head +
        '<div class="opp__empty"><span class="opp__empty-ic">' + icon('users') + '</span>' +
        '<b>Соперник пока не известен</b>' +
        '<p>Зарегистрируйтесь в турнире, чтобы увидеть, с кем вы сыграете в первом туре, и его статистику.</p>' +
        '<button class="btn" type="button" data-join="' + t.id + '"><span>' + icon('plus') + 'Зарегистрироваться</span></button>' +
        '</div></section>';
    }
    if (!stage) {
      return '<section class="apanel opp">' + head + '<div class="opp__empty"><span class="opp__empty-ic">' + icon('clock') + '</span><b>Расписание ещё не готово</b><p>Соперник появится после формирования расписания.</p></div></section>';
    }
    var match = null;
    for (var i = 0; i < stage.matches.length; i += 1) {
      var m = stage.matches[i];
      if ((m.team1 && m.team1.isMe) || (m.team2 && m.team2.isMe)) { match = m; break; }
    }
    if (!match) {
      return '<section class="apanel opp">' + head + '<div class="opp__empty"><span class="opp__empty-ic">' + icon('users') + '</span><b>Соперник ещё не определён</b><p>Пары формируются перед туром — загляните чуть позже.</p></div></section>';
    }
    if (match.status === 'bye' || !match.team2) {
      return '<section class="apanel opp">' + head + '<div class="opp__empty"><span class="opp__empty-ic">' + icon('clock') + '</span><b>В этом туре вы пропускаете</b><p>Соперника нет — очки за тур не начисляются. Следующий матч ждёт в другом туре.</p></div></section>';
    }
    var opponent = match.team1 && match.team1.isMe ? match.team2 : match.team1;
    var rank = 1 + (hashString('global-rank:' + t.id + ':' + opponent.name) % 30);
    var rating = Math.max(419, 615 - (rank - 1) * 6 - (hashString('rating:' + t.id + ':' + opponent.name) % 10));
    var place = opponent.place || (data.standings.findIndex(function (x) { return x.name === opponent.name; }) + 1) || '—';
    var total = data.members.length;
    var form = formFor(opponent.name, t.id);
    var wins = form.filter(function (f) { return f.kind === 'win'; }).length;
    var draws = form.filter(function (f) { return f.kind === 'draw'; }).length;
    var losses = form.filter(function (f) { return f.kind === 'loss'; }).length;
    var average = form.reduce(function (s, f) { return s + f.points; }, 0) / form.length;
    var pills = form.map(function (f) {
      return '<span class="fpill fpill--' + f.kind + '" title="' + FORM_LABEL[f.kind] + ' · ' + formatPoints(f.points) + ' очков">' + formatPoints(f.points) + '</span>';
    }).join('');
    return '<section class="apanel opp">' + head +
      '<div class="opp__main">' + avatarHTML(opponent.name, 'lg') +
        '<div class="opp__who"><span class="opp__tag">Ваш соперник · Тур ' + (roundIdx + 1) + '</span>' +
        '<b class="opp__name">' + esc(opponent.name) + '</b>' +
        '<span class="opp__rating">' + rating + ' очков в общем рейтинге</span></div>' +
        '<span class="opp__vs">VS</span></div>' +
      '<div class="opp__form"><div class="opp__form-head"><span>Последние 5 матчей</span><i>очки</i></div>' +
        '<div class="form-pills">' + pills + '</div>' +
        '<div class="opp__form-note">' + icon('clock') + 'Матч ещё не сыгран — результаты появятся после тура</div></div>' +
      '<div class="opp__stats">' +
        '<div class="ostat"><span>Общий рейтинг</span><span class="ostat__v"><b>#' + rank + '</b><small>из 30</small></span></div>' +
        '<div class="ostat"><span>В турнире</span><span class="ostat__v"><b>#' + place + '</b><small>из ' + total + '</small></span></div>' +
        '<div class="ostat"><span>Средние очки</span><span class="ostat__v"><b>' + average.toFixed(1) + '</b><small>за 5 матчей</small></span></div>' +
        '<div class="ostat"><span>Форма</span><span class="ostat__v"><b>' + wins + '–' + draws + '–' + losses + '</b><small>В–Н–П</small></span></div>' +
      '</div>' +
    '</section>';
  }

  function sponsorHTML(t) {
    var isPari = t.id === 'pari-h2h';
    return '<section class="apanel sponsor">' +
      '<span class="sponsor__label">' + (isPari ? 'Спонсор турнира' : 'Организатор турнира') + '</span>' +
      '<div class="sponsor__row"><span class="sponsor__logo"><img src="' + t.logo + '" alt="' + esc(t.logoAlt) + '"></span>' +
      '<span class="sponsor__who"><b class="sponsor__name">' + (isPari ? 'Лига PARI' : 'ФНЛ Fantasy League') + '</b>' +
      '<span class="sponsor__text">' + (isPari ? 'Титульный партнёр Лиги PARI' : 'Официальный H2H-турнир ФНЛ Fantasy') + '</span></span></div>' +
    '</section>';
  }

  function matchHTML(t, m) {
    if (m.status === 'bye' || !m.team2) {
      return '<div class="match match--bye" data-match="' + esc(m.id) + '"><div class="match__row">' +
        '<div class="match__side match__side--l">' + avatarHTML(m.team1.name, 'sm') + '<span class="match__who"><b>' + esc(m.team1.name) + '</b></span></div>' +
        '<div class="match__mid"><span class="match__bye">' + icon('clock') + 'Пропуск тура</span></div>' +
        '<div class="match__side match__side--r"></div><div class="match__act"></div>' +
      '</div></div>';
    }
    var upcoming = m.status === 'upcoming';
    var demo = Boolean(m.isDemo);
    var s1 = upcoming ? '—' : formatPoints(m.score1);
    var s2 = upcoming ? '—' : formatPoints(m.score2);
    var stateLabel = upcoming ? 'Не сыгран' : (demo ? 'Пример · завершён' : 'Сыгран');
    var formL = upcoming ? '' : formDots(m.team1.name, t.id);
    var formR = upcoming ? '' : formDots(m.team2.name, t.id);
    var canOpen = !upcoming && m.lineup1 && m.lineup2;
    var act = canOpen
      ? '<button class="more-btn" type="button" data-match-more="' + esc(m.id) + '" aria-expanded="false">' + icon('info') + '<span>Подробнее</span></button>'
      : (upcoming ? '<span class="match__wait">' + icon('clock') + 'Ожидается</span>' : '');
    return '<div class="match' + (upcoming ? ' is-upcoming' : '') + (demo ? ' is-demo' : '') + '" data-match="' + esc(m.id) + '"><div class="match__row">' +
      '<div class="match__side match__side--l">' + avatarHTML(m.team1.name, 'sm') + '<span class="match__who"><b title="' + esc(m.team1.name) + '">' + esc(m.team1.name) + '</b>' + formL + '</span></div>' +
      '<div class="match__mid"><div class="match__score' + (upcoming ? ' match__score--none' : '') + '"><b>' + s1 + '</b><i>:</i><b>' + s2 + '</b></div>' +
        '<span class="match__state">' + stateLabel + '</span></div>' +
      '<div class="match__side match__side--r"><span class="match__who"><b title="' + esc(m.team2.name) + '">' + esc(m.team2.name) + '</b>' + formR + '</span>' + avatarHTML(m.team2.name, 'sm') + '</div>' +
      '<div class="match__act">' + act + '</div>' +
    '</div></div>';
  }

  function lineupColumnHTML(team, lineup, oppLineup, bench) {
    var players = bench ? lineup.bench : lineup.starters;
    var opps = bench ? oppLineup.bench : oppLineup.starters;
    var total = bench ? lineupSubsTotal(lineup) : lineupBaseTotal(lineup);
    var rows = players.map(function (p, i) {
      var out = !bench && p.played === false;
      var used = bench && p.used;
      var own = bench ? p.points : (p.played === false ? null : p.points);
      var op = opps[i] ? (bench ? opps[i].points : (opps[i].played === false ? null : opps[i].points)) : null;
      var cmp = comparePoints(own, op);
      var title = out ? ' title="Не вышел на поле"' : (used ? ' title="Вышел на замену"' : '');
      return '<div class="lu__row' + (out ? ' is-out' : '') + (used ? ' is-used' : '') + '"' + title + '>' +
        '<span class="lu__pos">' + (POS_LABEL[p.pos] || p.pos) + '</span>' +
        '<span class="lu__nm">' + esc(p.name) + '</span>' +
        '<span class="lu__pts is-' + cmp + '">' + (out ? '—' : formatPoints(p.points)) + '</span></div>';
    }).join('');
    return '<div class="lu"><div class="lu__head">' + avatarHTML(team.name, 'xs') + '<b>' + esc(team.name) + '</b>' +
      '<span class="lu__sum"' + (bench ? ' title="Замены учтено"' : ' title="Основа"') + '>' + (bench ? '+' : '') + formatPoints(total) + '</span></div>' + rows + '</div>';
  }

  function matchDetailHTML(m, t) {
    function teamBlock(team, score, other, lineup, side) {
      var cmp = comparePoints(score, other);
      return '<div class="mdet__team mdet__team--' + side + '">' +
        '<div class="mdet__who">' + avatarHTML(team.name, 'sm') + '<b>' + esc(team.name) + '</b></div>' +
        formPills(team.name, t.id, true) +
        '<div class="mdet__score' + (cmp === 'higher' ? ' is-higher' : '') + '"><b>' + formatPoints(score) + '</b><span>очков</span></div>' +
        '<div class="mdet__break"><span>Основа <b>' + formatPoints(lineupBaseTotal(lineup)) + '</b></span><span>Замены учтено <b>' + formatPoints(lineupSubsTotal(lineup)) + '</b></span></div>' +
      '</div>';
    }
    return '<div class="mdet">' +
      '<div class="mdet__head">' + teamBlock(m.team1, m.score1, m.score2, m.lineup1, 'l') + '<div class="mdet__vs">VS</div>' + teamBlock(m.team2, m.score2, m.score1, m.lineup2, 'r') + '</div>' +
      '<div class="mdet__sec"><h4>Основа</h4><span>стартовый состав · 11 игроков</span></div>' +
      '<div class="lineups">' + lineupColumnHTML(m.team1, m.lineup1, m.lineup2, false) + lineupColumnHTML(m.team2, m.lineup2, m.lineup1, false) + '</div>' +
      '<div class="mdet__sec"><h4>Замена</h4><span>запас · 4 игрока</span></div>' +
      '<div class="lineups">' + lineupColumnHTML(m.team1, m.lineup1, m.lineup2, true) + lineupColumnHTML(m.team2, m.lineup2, m.lineup1, true) + '</div>' +
      '<p class="mdet__note">' + icon('info') + 'Запасной учитывается, если основной игрок не вышел на поле.</p>' +
    '</div>';
  }

  function h2hDetailHTML(t) {
    var user = currentUser();
    var data = h2hData(t, user);
    var members = data.members; var standings = data.standings; var roundsData = data.roundsData; var demo = data.demo; var joined = data.joined;
    var count = members.length;
    var rIdx = clamp(state.round || 0, 0, Math.max(0, roundsData.length - 1));
    state.round = rIdx;
    var stage = roundsData[rIdx] || null;
    matchIndex = new Map();
    var matches = [];
    if (demo) { matchIndex.set(demo.id, demo); matches.push(demo); }
    if (stage) stage.matches.forEach(function (m) { matchIndex.set(m.id, m); matches.push(m); });
    var free = t.total ? Math.max(0, t.total - count) : 0;
    var myStatus = joined ? 'Вы участвуете' : 'Можно вступить';
    var myStatusNote = joined ? 'место в сетке закреплено' : 'набор до ' + formatDateTime(t.dateClose);
    var kicker = t.id === 'pari-h2h' ? 'Спонсорский турнир' : 'Турнир лиги';
    var rows = standings.map(standingsRowHTML).join('');
    var roundTabs = roundsData.map(function (s, i) {
      return '<a class="round' + (i === rIdx ? ' is-active' : '') + '" href="' + h2hRoundHref(t, i) + '" data-round="' + i + '" role="tab" aria-selected="' + (i === rIdx) + '">' +
        '<b>Тур ' + (i + 1) + '</b><span>' + formatDate(tourDate(t, i + 1)) + '</span></a>';
    }).join('');
    var notice = '<div class="anotice">' + icon('clock') + '<span><b>Турнир стартует ' + formatDateTime(t.dateStart) + '.</b> Таблица и результаты матчей появятся после первого тура.</span></div>';
    return '<div class="detail-top"><a class="backlink" href="' + backHref() + '" data-back>' + icon('arrowLeft') + 'К турнирам</a>' + userChipHTML() + '</div>' +
      '<header class="dhead">' +
        '<div class="dhead__logo"><img src="' + t.logo + '" alt="' + esc(t.logoAlt) + '"></div>' +
        '<div class="dhead__main">' +
          '<div class="dhead__kicker">' + kicker + '</div>' +
          '<h1 class="dhead__title">' + esc(t.name) + '</h1>' +
          '<p class="dhead__sub">' + esc(t.subtitle) + ' · ' + count + ' ' + participantsWord(count) + (t.total ? ' из ' + t.total : '') + '</p>' +
        '</div>' +
        '<div class="dhead__side">' +
          '<div class="dhead__status"><span class="fmtmark">' + icon('duel') + 'H2H</span>' +
            (joined ? '<span class="badge badge--solid">' + icon('check') + 'Вы в турнире</span>' : '<span class="badge">Набор открыт</span>') + '</div>' +
          '<div class="dhead__actions">' + actionButtonHTML(t, joined) + '</div>' +
        '</div>' +
      '</header>' +
      '<div class="atiles">' +
        '<div class="atile"><span class="atile__k">' + icon('users') + 'Участники</span><b class="atile__v">' + count + (t.total ? ' <small>/ ' + t.total + '</small>' : '') + '</b><span class="atile__s">' + (free ? 'свободно ' + free + ' ' + participantsWord(free) : 'все места заняты') + '</span></div>' +
        '<div class="atile"><span class="atile__k">' + icon('calendar') + 'Даты</span><b class="atile__v">' + formatDateRange(t.dateStart, t.dateEnd) + '</b><span class="atile__s">старт ' + formatDateTime(t.dateStart) + '</span></div>' +
        '<div class="atile"><span class="atile__k">' + icon('duel') + 'Формат</span><b class="atile__v">H2H</b><span class="atile__s">дуэли 1 на 1 · ' + t.rounds + ' ' + roundsWord(t.rounds) + '</span></div>' +
        '<div class="atile"><span class="atile__k">' + icon(joined ? 'check' : 'info') + 'Мой статус</span><b class="atile__v">' + myStatus + '</b><span class="atile__s">' + myStatusNote + '</span></div>' +
      '</div>' +
      notice +
      '<div class="adgrid">' +
        '<section class="apanel">' +
          '<div class="ph"><h2 class="h-sec h-sec--sm">Турнирная таблица</h2><span class="ph__sub">' + count + ' ' + participantsWord(count) + ' · ' + t.rounds + ' ' + roundsWord(t.rounds) + '</span></div>' +
          '<div class="table-scroll atbl-wrap"><table class="tbl atbl atbl--h2h" aria-label="Турнирная таблица «' + esc(t.name) + '»">' +
            '<thead><tr><th class="c-place">№</th><th class="c-team">Участник</th><th class="c-num">И</th><th class="c-num">В</th><th class="c-num">Н</th><th class="c-num">П</th><th class="c-num">О</th><th class="c-num c-total">ВСЕГО</th></tr></thead>' +
            '<tbody>' + rows + '</tbody></table></div>' +
          '<div class="apanel__foot"><span>До старта у всех участников 0 очков — таблица обновится после первого тура.</span></div>' +
        '</section>' +
        '<aside class="adgrid__side">' + opponentHTML(t, user, data, stage, rIdx) + sponsorHTML(t) + '</aside>' +
      '</div>' +
      '<section class="apanel amatches" id="matches">' +
        '<div class="amatches__head"><div class="ph"><h2 class="h-sec h-sec--sm">Матчи</h2><span class="ph__sub">' + (stage ? esc(stage.name) + ' · ' + formatDate(tourDate(t, rIdx + 1)) : '—') + '</span></div>' +
          '<div class="rounds" role="tablist" aria-label="Тур">' + roundTabs + '</div></div>' +
        '<p class="amatches__note">' + icon('info') + 'Турнир стартует ' + formatDateTime(t.dateStart) + ' — матчи туров ещё не сыграны. Составы можно посмотреть на примере демо-матча.</p>' +
        '<div class="match-list">' + matches.map(function (m) { return matchHTML(t, m); }).join('') + '</div>' +
        '<div class="amatches__foot"><a class="uplink" href="#top">' + icon('arrowUp') + 'Наверх</a></div>' +
      '</section>';
  }

  /* ==========================================================================
     ЦАРЬ ГОРЫ
     ========================================================================== */
  function kothLadderHTML(t, data, stageIndex) {
    var steps = data.stages.map(function (s, i) {
      var last = i === data.stages.length - 1;
      var tag = i === 0 ? 'Старт' : last ? 'Финал' : 'Тур ' + i;
      var title = i === 0 ? 'Все участники' : last ? 'Победитель' : s.label;
      var meta = i === 0 ? formatDateTime(t.dateStart) : last ? formatDate(tourDate(t, s.round)) + ' · финал' : formatDate(tourDate(t, s.round)) + ' · итоги тура';
      var active = i === stageIndex;
      return '<a class="lstep' + (active ? ' is-active' : '') + (last ? ' lstep--final' : '') + '" href="' + kothStageHref(i) + '" data-koth-stage="' + i + '" role="tab" aria-selected="' + active + '">' +
        '<span class="lstep__tag">' + (last ? icon('crown') : '') + tag + '</span>' +
        '<span class="lstep__cut">' + s.participants.length + '</span>' +
        '<span class="lstep__title">' + title + '</span>' +
        '<span class="lstep__meta">' + meta + '</span></a>';
    });
    var inner = '';
    steps.forEach(function (html, i) {
      if (i) inner += '<span class="ladder__arr" aria-hidden="true">' + icon('chevronRight') + '</span>';
      inner += html;
    });
    return '<div class="ladder-wrap">' +
      '<div class="ladder__cap"><span class="ladder__cap-t">' + icon('crown') + 'Лестница отсечений</span>' +
        '<span class="ladder__cap-n">' + data.members.length + ' → ' + t.cuts.join(' → ') + ' · ' + t.rounds + ' ' + roundsWord(t.rounds) + '</span></div>' +
      '<div class="ladder" role="tablist" aria-label="Этапы Царя горы">' + inner + '</div>' +
    '</div>';
  }

  function kothTableHTML(t, stage) {
    var cut = stage.round ? stage.participants.length : null;
    var rows = '';
    stage.pool.forEach(function (m, index) {
      var place = index + 1;
      var points = stage.pointsRound ? m.roundPoints[stage.pointsRound - 1] : null;
      var statusHTML = '<span class="kstatus kstatus--neutral">—</span>';
      if (stage.round) {
        if (index < cut) statusHTML = stage.round === 4 ? '<span class="kstatus kstatus--winner">' + icon('crown') + 'Победитель</span>' : '<span class="kstatus kstatus--through">Прошёл</span>';
        else statusHTML = '<span class="kstatus kstatus--out">Вылетел</span>';
      }
      rows += '<tr class="' + (m.isMe ? 'is-self' : '') + '">' +
        '<td class="c-place"><span class="place' + (place <= 3 ? ' place--' + place : '') + '">' + place + '</span></td>' +
        '<td><span class="person">' + avatarHTML(m.name, 'sm') + '<span class="person__name"><span class="person__txt">' + esc(m.name) + '</span>' + (m.isMe ? '<em class="metag">вы</em>' : '') + '</span></span></td>' +
        '<td class="c-points">' + (points == null ? '<span class="dim">—</span>' : formatPoints(points)) + '</td>' +
        '<td class="c-status">' + statusHTML + '</td></tr>';
      if (stage.round && index + 1 === cut && index + 1 < stage.pool.length) {
        var label = stage.round === 4 ? 'Линия отсечения · победитель' : 'Линия отсечения · остаются ' + cut + ' ' + participantsWord(cut);
        rows += '<tr class="cutrow"><td colspan="4"><span>' + icon('users') + label + '</span></td></tr>';
      }
    });
    return '<div class="table-scroll ktbl-wrap"><table class="tbl atbl atbl--koth ktbl" aria-label="Таблица этапа «' + esc(stage.label) + '»">' +
      '<thead><tr><th class="c-place">№</th><th>Участник</th><th class="c-points">' + (stage.pointsRound ? 'Очки тура' : 'Очки') + '</th><th class="c-status">Статус</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }

  function winnerHTML(t, stage) {
    var winner = stage.participants[0];
    if (!winner) return '<div class="aempty"><b>Победитель пока не определён</b><p>Финальный тур ещё не сыгран.</p></div>';
    var points = winner.roundPoints[stage.pointsRound - 1];
    return '<div class="winner">' +
      '<span class="winner__crown">' + icon('crown') + '</span>' +
      '<span class="winner__kicker">Победитель Царя горы · сезон 2026/27</span>' +
      '<div class="winner__person">' + avatarHTML(winner.name, 'xl', 'ava--gold') +
        '<div class="winner__who"><b class="winner__name">' + esc(winner.name) + '</b>' +
        '<span class="winner__pts">' + formatPoints(points) + ' очков в финальном туре</span></div></div>' +
      '<div class="winner__meta"><span>Тур ' + stage.round + '</span><i></i><span>' + formatDate(tourDate(t, stage.round)) + '</span><i></i><span>ТОП 1 из ' + t.base + '</span></div>' +
    '</div>';
  }

  function kothProfileHTML(t, data, stageIndex, user) {
    var path = data.userPath;
    var stage = data.stages[stageIndex];
    var stageLabel = stageIndex === 0 ? 'Старт' : stage.label;
    var head = '<div class="ph"><h2 class="h-sec h-sec--sm">Мой профиль</h2><span class="ph__sub">' + stageLabel + '</span></div>';
    var body;
    if (!user || !path) {
      body = '<div class="prof prof--empty">' +
        '<span class="prof__icon">' + icon(user ? 'crown' : 'user') + '</span>' +
        '<b>' + (user ? 'Вы пока не в турнире' : 'Вы не авторизованы') + '</b>' +
        '<p>' + (user ? 'Вступите в «Царя горы», чтобы увидеть свой путь и место на каждом этапе.' : 'Войдите и зарегистрируйтесь, чтобы увидеть свой профиль и путь по этапам.') + '</p>' +
        '<div class="prof__cta">' + (user
          ? '<button class="btn btn--gold" type="button" data-join="' + t.id + '"><span>' + icon('plus') + 'Зарегистрироваться</span></button>'
          : '<button class="btn" type="button" data-auth="login"><span>' + icon('user') + 'Войти</span></button><button class="btn btn--ghost" type="button" data-join="' + t.id + '"><span>Участвовать</span></button>') +
        '</div></div>';
    } else {
      var inStage = path.inStages[stageIndex];
      var isWinner = inStage && stageIndex === data.stages.length - 1;
      var rank = null; var tone = 'neutral'; var ic = 'info'; var title = ''; var text = '';
      if (stageIndex === 0) {
        title = 'Вы зарегистрировались'; text = 'По итогам следующего тура вам надо попасть в ТОП ' + t.cuts[0] + '.'; tone = 'ok'; ic = 'check';
      } else if (isWinner) {
        title = 'Поздравляем!'; text = 'Вы победили в «Царе горы» и заняли первое место.'; tone = 'win'; ic = 'crown'; rank = 1;
      } else if (inStage) {
        title = 'Поздравляем!'; text = 'Вы попали в ' + stage.label + ', заняв ' + path.stageRanks[stageIndex] + '-е место.'; tone = 'ok'; ic = 'check'; rank = path.stageRanks[stageIndex];
      } else {
        var round = path.eliminatedAt || stage.round;
        rank = path.eliminationRank || path.stageRanks[round];
        title = 'К сожалению'; text = 'По итогам ' + round + '-го тура вы заняли ' + rank + '-е место и не прошли далее.'; tone = 'bad'; ic = 'info';
      }
      var stat = '';
      if (stageIndex > 0) {
        stat = '<div class="prof__stat"><span>Очки за тур ' + stage.round + '</span><b>' + formatPoints(path.user.roundPoints[stage.round - 1]) + '</b></div>';
      }
      body = '<div class="prof">' +
        '<div class="prof__person">' + avatarHTML(path.user.name, 'lg') +
          '<div class="prof__who"><b>' + esc(path.user.name) + '</b><span>Ваш профиль · ' + esc(t.name) + '</span></div>' +
          (rank ? '<span class="prof__rank"><span>#' + rank + '</span></span>' : '') + '</div>' +
        '<div class="prof__msg prof__msg--' + tone + '"><span class="prof__ic">' + icon(ic) + '</span><div><b>' + title + '</b><p>' + text + '</p></div></div>' +
        stat +
        '<span class="prof__hint">' + (stageIndex === 0 ? 'Очки каждого тура считаются отдельно и не суммируются.' : (inStage ? 'Ваш путь продолжается — следующий этап впереди.' : 'Турнир для вас завершён. Спасибо за игру!')) + '</span>' +
      '</div>';
    }
    return '<section class="apanel koth-prof">' + head + body + '</section>';
  }

  function kothDetailHTML(t) {
    var user = currentUser();
    var data = kothData(t, user);
    var stages = data.stages;
    var stageIndex = clamp(state.kothStage || 0, 0, stages.length - 1);
    state.kothStage = stageIndex;
    var stage = stages[stageIndex];
    var count = data.members.length;
    var joined = data.joined;
    var isFinal = stageIndex === stages.length - 1;
    var myStatus = joined ? 'Вы участвуете' : 'Можно вступить';
    var panelTitle = stageIndex === 0 ? 'Общая таблица' : (isFinal ? 'Победитель' : stage.label);
    var panelSub = stageIndex === 0
      ? count + ' ' + participantsWord(count) + ' · очки не суммированы'
      : (isFinal ? 'Финал · ' + formatDate(tourDate(t, stage.round)) : 'Тур ' + stage.round + ' · ' + formatDate(tourDate(t, stage.round)));
    if (stageIndex < stages.length - 1 && stage.pool.length > 12) panelSub += ' · прокрутка';
    return '<div class="detail-top"><a class="backlink" href="' + backHref() + '" data-back>' + icon('arrowLeft') + 'К турнирам</a>' + userChipHTML() + '</div>' +
      '<div class="detail detail--gold">' +
      '<header class="dhead dhead--gold">' +
        '<div class="dhead__logo"><img src="' + t.logo + '" alt="' + esc(t.logoAlt) + '"></div>' +
        '<div class="dhead__main">' +
          '<div class="dhead__kicker">Формат на вылет</div>' +
          '<h1 class="dhead__title">' + esc(t.name) + '</h1>' +
          '<p class="dhead__sub">' + esc(t.subtitle) + ' · ' + count + ' ' + participantsWord(count) + '</p>' +
        '</div>' +
        '<div class="dhead__side">' +
          '<div class="dhead__status"><span class="fmtmark fmtmark--gold">' + icon('crown') + 'Царь горы</span>' +
            (joined ? '<span class="badge badge--solid">' + icon('check') + 'Вы в турнире</span>' : '<span class="badge">Набор открыт</span>') + '</div>' +
          '<div class="dhead__actions">' + actionButtonHTML(t, joined) + '</div>' +
        '</div>' +
      '</header>' +
      '<div class="atiles">' +
        '<div class="atile"><span class="atile__k">' + icon('users') + 'Участники</span><b class="atile__v">' + count + '</b><span class="atile__s">без лимита · набор открыт</span></div>' +
        '<div class="atile"><span class="atile__k">' + icon('calendar') + 'Даты</span><b class="atile__v">' + formatDateRange(t.dateStart, t.dateEnd) + '</b><span class="atile__s">старт ' + formatDateTime(t.dateStart) + '</span></div>' +
        '<div class="atile"><span class="atile__k">' + icon('crown') + 'Формат</span><b class="atile__v">Царь горы</b><span class="atile__s">' + t.rounds + ' ' + roundsWord(t.rounds) + ' · очки не суммируются</span></div>' +
        '<div class="atile"><span class="atile__k">' + icon(joined ? 'check' : 'info') + 'Мой статус</span><b class="atile__v">' + myStatus + '</b><span class="atile__s">' + (joined ? 'место в турнире закреплено' : 'набор до ' + formatDateTime(t.dateClose)) + '</span></div>' +
      '</div>' +
      '<div class="anotice anotice--gold">' + icon('crown') + '<span><b>4 тура, очки не суммируются.</b> После тура на вылет остаются ' + t.cuts.slice(0, 3).join(' → ') + ' участников, в четвёртом туре определяется победитель. Каждый тур начинается с нуля очков.</span></div>' +
      kothLadderHTML(t, data, stageIndex) +
      '<div class="koth-grid">' +
        '<section class="apanel koth-main' + (isFinal ? ' is-final' : '') + '">' +
          '<div class="ph"><h2 class="h-sec h-sec--sm">' + panelTitle + '</h2><span class="ph__sub">' + panelSub + '</span></div>' +
          (isFinal ? winnerHTML(t, stage) : '') +
          kothTableHTML(t, stage) +
        '</section>' +
        '<aside class="koth-side">' + kothProfileHTML(t, data, stageIndex, user) + '</aside>' +
      '</div>' +
      '</div>';
  }

  /* ==========================================================================
     ЛИГИ
     ========================================================================== */
  function leagueModalHref(league) {
    return '?format=leagues&league=' + encodeURIComponent(league.id);
  }

  function leagueCardHTML(l, user) {
    var sorted = sortedLeagueMembers(l);
    var idx = sorted.findIndex(function (m) { return m.id === user.id; });
    var place = idx >= 0 ? idx + 1 : '—';
    var owner = l.ownerId === user.id;
    var mono = l.name.trim().slice(0, 2).toUpperCase();
    var avas = sorted.slice(0, 6).map(function (m) {
      return '<span class="ava ava--t' + toneOf(m.name) + '" title="' + esc(m.name) + '">' + esc(initials(m.name)) + '</span>';
    }).join('');
    var created = l.createdAt ? formatDate(new Date(l.createdAt)) : '';
    return '<article class="lgcard lgcard--' + leagueTone(l) + '">' +
      '<div class="lgcard__mono" aria-hidden="true">' + esc(mono) + '</div>' +
      '<div class="lgcard__main">' +
        '<div class="lgcard__top"><a class="lgcard__name" href="' + leagueModalHref(l) + '" data-league-open="' + esc(l.id) + '">' + esc(l.name) + '</a>' +
          (owner ? '<span class="badge badge--solid">Владелец</span>' : '<span class="badge badge--gray">Участник</span>') + '</div>' +
        '<div class="lgcard__meta"><span>' + sorted.length + ' ' + participantsWord(sorted.length) + '</span><i></i><span>' + (owner ? 'вы владелец' : 'вы участник') + '</span>' + (created ? '<i></i><span>создана ' + created + '</span>' : '') + '</div>' +
        '<div class="lgcard__members">' + avas + (sorted.length > 6 ? '<span class="lgcard__more">+' + (sorted.length - 6) + '</span>' : '') + '</div>' +
      '</div>' +
      '<div class="lgcard__place"><span class="lgcard__place-k">Ваше место</span><span class="lgcard__place-v"><b>' + place + '</b><span>из ' + sorted.length + '</span></span></div>' +
      '<div class="lgcard__actions">' +
        '<a class="btn btn--ghost btn--sm" href="' + leagueModalHref(l) + '" data-league-open="' + esc(l.id) + '"><span>' + icon('users') + 'Участники</span></a>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-league-invite="' + esc(l.id) + '"><span>' + icon('link') + 'Пригласить</span></button>' +
        (owner
          ? '<button class="btn btn--red btn--sm" type="button" data-league-delete="' + esc(l.id) + '"><span>' + icon('trash') + 'Удалить</span></button>'
          : '<button class="btn btn--ghost btn--sm" type="button" data-league-leave="' + esc(l.id) + '"><span>' + icon('logout') + 'Выйти</span></button>') +
      '</div>' +
    '</article>';
  }

  function leaguesHTML() {
    var user = currentUser();
    var owned = user ? myOwnedLeague(user) : null;
    var leagues = user ? myLeagues(user) : [];
    var hint;
    var hintClass = '';
    if (!user) hint = 'Войдите, чтобы создавать лиги и участвовать в них.';
    else if (owned) { hint = 'Вы уже создали лигу «' + esc(owned.name) + '». Можно создать только одну.'; hintClass = ' is-warn'; }
    else hint = 'Название — от 3 до 25 символов.';
    var listHtml;
    if (!user) {
      listHtml = emptyHTML('users', 'Нет лиг, в которых вы принимаете участие',
        'Войдите в профиль, чтобы создавать приватные лиги и приглашать друзей.',
        '<button class="btn" type="button" data-auth="login"><span>' + icon('user') + 'Войти</span></button>' +
        '<button class="btn btn--ghost" type="button" data-auth="register"><span>Зарегистрироваться</span></button>');
    } else if (!leagues.length) {
      listHtml = emptyHTML('users', 'Нет лиг, в которых вы принимаете участие',
        'Создайте свою лигу выше или примите приглашение по ссылке от друга.',
        '<button class="btn" type="button" data-focus-league><span>' + icon('plus') + 'Создать лигу</span></button>');
    } else {
      listHtml = '<div class="lg-list">' + leagues.map(function (l) { return leagueCardHTML(l, user); }).join('') + '</div>';
    }
    return heroHTML() + tabsHTML() +
      '<section class="lg-intro">' +
        '<span class="lg-intro__kicker">' + icon('users') + 'Приватные лиги</span>' +
        '<h2 class="lg-intro__title">Играйте с друзьями</h2>' +
        '<p class="lg-intro__text">Участники объединяются в собственные турниры: создайте лигу, пригласите друзей и соревнуйтесь по сумме очков.</p>' +
        '<form class="lgform" id="leagueForm" novalidate>' +
          '<label class="lgform__field"><span class="sr-only">Название лиги</span>' +
            '<input class="input" id="leagueName" type="text" minlength="3" maxlength="25" placeholder="Введите название лиги" autocomplete="off"' + (owned ? ' disabled' : '') + '></label>' +
          '<button class="btn" type="submit" id="leagueSubmit"' + (owned ? ' disabled' : '') + '><span>' + icon('plus') + 'Создать лигу</span></button>' +
        '</form>' +
        '<p class="lgform__hint' + hintClass + '" id="leagueHint">' + hint + '</p>' +
      '</section>' +
      '<section class="lg-mine" id="myLeagues">' +
        '<div class="lg-mine__head"><h2 class="h-sec">Мои лиги</h2><span class="lg-mine__count">' + (leagues.length ? leagues.length + ' ' + leagueWord(leagues.length) : 'пока пусто') + '</span></div>' +
        listHtml +
      '</section>';
  }

  /* ==========================================================================
     МОДАЛЬНЫЕ ОКНА
     ========================================================================== */
  function openAuthModal() {
    FNL.modal.open(
      '<p class="modal__kicker">Доступ к турнирам</p>' +
      '<h2 class="modal__title">Нужна авторизация</h2>' +
      '<p class="modal__text">Чтобы зарегистрироваться в турнире, войдите в профиль или создайте аккаунт. Это демо-версия Арены: имя и участие сохраняются только в этом браузере.</p>' +
      '<div class="mauth">' +
        '<button class="btn" type="button" data-auth="login"><span>' + icon('user') + 'Войти</span></button>' +
        '<button class="btn btn--ghost" type="button" data-auth="register"><span>' + icon('plus') + 'Зарегистрироваться</span></button>' +
      '</div>' +
      '<p class="mhint">Или откройте <a href="login.html">страницу входа ФНЛ Fantasy ↗</a> — там же регистрация.</p>' +
      '<div class="modal__foot"><button class="btn btn--ghost" type="button" data-modal-close><span>Отмена</span></button></div>',
      { label: 'Нужна авторизация' }
    );
  }

  function openLoginForm(mode) {
    var current = currentUser();
    var reg = mode === 'register';
    FNL.modal.open(
      '<form id="loginForm" novalidate>' +
        '<p class="modal__kicker">' + (reg ? 'Регистрация' : 'Демо-вход') + '</p>' +
        '<h2 class="modal__title">' + (reg ? 'Регистрация в Арене' : 'Вход в Арену') + '</h2>' +
        '<p class="modal__text">' + (reg ? 'Придумайте имя для турниров — оно появится в таблицах и составах.' : 'Введите имя, под которым вы участвуете в турнирах.') +
          ' <b>Демо-режим:</b> аккаунт сохранится только в этом браузере (localStorage), без сервера.</p>' +
        '<label class="field" for="loginName"><span class="field__label">Имя в турнирах</span>' +
          '<input class="input" id="loginName" type="text" maxlength="24" placeholder="Например, Артём" value="' + esc(current ? current.name : 'Артём') + '" autocomplete="off"></label>' +
        '<p class="mhint">Уже есть аккаунт на сайте? <a href="login.html">Войти через страницу входа ↗</a></p>' +
        '<div class="modal__foot">' +
          '<button class="btn btn--ghost" type="button" data-modal-close><span>Отмена</span></button>' +
          '<button class="btn" type="submit"><span>' + (reg ? 'Создать аккаунт' : 'Войти') + '</span></button>' +
        '</div>' +
      '</form>',
      { label: reg ? 'Регистрация в Арене' : 'Вход в Арену' }
    );
  }

  function openConfirm(t, type) {
    var user = currentUser();
    if (!user) {
      pendingAction = function () { openConfirm(t, type); };
      openAuthModal();
      return;
    }
    var join = type === 'join';
    var count = membersFor(t, user).length;
    var gold = t.kind === 'koth';
    FNL.modal.open(
      '<p class="modal__kicker">' + (join ? 'Заявка в турнир' : 'Выход из турнира') + '</p>' +
      '<h2 class="modal__title">' + (join ? 'Вступить в турнир?' : 'Покинуть турнир?') + '</h2>' +
      '<div class="mconfirm' + (gold ? ' mconfirm--gold' : '') + '">' +
        '<span class="mconfirm__logo"><img src="' + t.logo + '" alt="' + esc(t.logoAlt) + '"></span>' +
        '<span class="mconfirm__main"><b>' + esc(t.name) + '</b><span>' + formatDateRange(t.dateStart, t.dateEnd) + ' · ' + count + ' ' + participantsWord(count) + (t.total ? ' из ' + t.total : '') + '</span></span>' +
        '<span class="mconfirm__fmt">' + (gold ? 'Царь горы' : 'H2H') + '</span>' +
      '</div>' +
      '<p class="modal__text">' + (join
        ? 'Ваша команда появится в списке участников «' + esc(t.name) + '». ' + (gold
          ? 'После старта останутся ' + t.cuts.slice(0, 3).join(' → ') + ' участников — и только один победитель.'
          : 'После старта турнира регистрация закроется.')
        : 'Вы выйдете из «' + esc(t.name) + '». Вернуться можно будет, пока открыт набор.') + '</p>' +
      '<div class="modal__foot">' +
        '<button class="btn btn--ghost" type="button" data-modal-close><span>Отмена</span></button>' +
        '<button class="btn' + (join ? (gold ? ' btn--gold' : '') : ' btn--red') + '" type="button" data-confirm="' + (join ? 'join' : 'leave') + '" data-id="' + t.id + '"><span>' + icon(join ? 'plus' : 'logout') + (join ? 'Зарегистрироваться' : 'Покинуть') + '</span></button>' +
      '</div>',
      { label: join ? 'Вступить в турнир' : 'Покинуть турнир' }
    );
  }

  function showMembersModal(league) {
    var user = currentUser();
    var sorted = sortedLeagueMembers(league);
    var myIndex = user ? sorted.findIndex(function (m) { return m.id === user.id; }) : -1;
    var myPlace = myIndex >= 0 ? myIndex + 1 : null;
    var owner = Boolean(user && league.ownerId === user.id);
    var rows = sorted.map(function (m, i) {
      var isMe = Boolean(user && m.id === user.id);
      return '<tr class="' + (isMe ? 'is-self' : '') + '">' +
        '<td class="c-place"><span class="place' + (i < 3 ? ' place--' + (i + 1) : '') + '">' + (i + 1) + '</span></td>' +
        '<td><span class="person">' + avatarHTML(m.name, 'sm') + '<span class="person__name"><span class="person__txt">' + esc(m.name) + '</span>' + (isMe ? '<em class="metag">вы</em>' : '') + '</span></span></td>' +
        '<td class="num">' + m._p + '</td></tr>';
    }).join('');
    FNL.modal.open(
      '<p class="modal__kicker">Лига · участники</p>' +
      '<h2 class="modal__title">«' + esc(league.name) + '»</h2>' +
      '<p class="modal__text">' + sorted.length + ' ' + participantsWord(sorted.length) + (myPlace ? '. Ваше место: ' + myPlace + ' из ' + sorted.length + '.' : '') + ' Очки — сумма за турниры сезона.</p>' +
      '<div class="table-scroll"><table class="tbl ltable" aria-label="Участники лиги «' + esc(league.name) + '»">' +
        '<thead><tr><th class="num">№</th><th>Участник</th><th class="num">Очки</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' +
      '<div class="modal__foot">' +
        (owner ? '<button class="btn btn--ghost" type="button" data-league-invite="' + esc(league.id) + '"><span>' + icon('link') + 'Пригласить</span></button>' : '') +
        '<button class="btn btn--ghost" type="button" data-modal-close><span>Закрыть</span></button>' +
      '</div>',
      { size: 'modal__panel--wide', label: 'Лига · участники' }
    );
  }

  function openLeagueMembers(id, fromHistory) {
    var league = findLeague(id);
    if (!league) return;
    state.modalKind = 'league'; state.leagueModal = id; state.inviteHash = null;
    if (!fromHistory) pushUrl();
    showMembersModal(league);
  }

  function openLeagueInvite(id) {
    var league = findLeague(id);
    if (!league) return;
    lastInviteLink = leagueInviteUrl(league);
    FNL.modal.open(
      '<p class="modal__kicker">Приглашение в лигу</p>' +
      '<h2 class="modal__title">Пригласить в лигу</h2>' +
      '<p class="modal__text">Отправьте ссылку друзьям. После открытия им предложат вступить в лигу «' + esc(league.name) + '».</p>' +
      '<div class="invite">' +
        '<div class="invite__row">' +
          '<input class="input invite__input" id="inviteLink" type="text" readonly value="' + esc(lastInviteLink) + '" aria-label="Ссылка-приглашение">' +
          '<button class="btn btn--sm" type="button" data-league-copy><span>' + icon('copy') + 'Копировать</span></button>' +
        '</div>' +
        '<p class="invite__hint">' + icon('info') + '<span>Ссылка ведёт на Арену: друг войдёт под своим именем и увидит приглашение в лигу. В демо-режиме лига хранится в localStorage этого браузера — откройте ссылку в нём же.</span></p>' +
      '</div>' +
      '<div class="modal__foot"><button class="btn btn--ghost" type="button" data-modal-close><span>Готово</span></button></div>',
      { size: 'modal__panel--wide', label: 'Пригласить в лигу' }
    );
  }

  function openLeagueConfirm(id, action) {
    var league = findLeague(id);
    if (!league) return;
    var remove = action === 'delete';
    var count = (league.members || []).length;
    var mono = league.name.trim().slice(0, 2).toUpperCase();
    FNL.modal.open(
      '<p class="modal__kicker">' + (remove ? 'Удаление лиги' : 'Выход из лиги') + '</p>' +
      '<h2 class="modal__title">' + (remove ? 'Удалить лигу?' : 'Покинуть лигу?') + '</h2>' +
      '<div class="mconfirm mconfirm--danger"><span class="mconfirm__mono">' + esc(mono) + '</span>' +
        '<span class="mconfirm__main"><b>' + esc(league.name) + '</b><span>' + count + ' ' + participantsWord(count) + ' · ' + (remove ? 'вы владелец' : 'вы участник') + '</span></span></div>' +
      '<p class="modal__text">' + (remove
        ? 'Лига «' + esc(league.name) + '» и её таблица будут удалены без возможности восстановления.'
        : 'Вы выйдете из лиги «' + esc(league.name) + '». Вернуться можно по приглашению.') + '</p>' +
      '<div class="modal__foot">' +
        '<button class="btn btn--ghost" type="button" data-modal-close><span>Отмена</span></button>' +
        '<button class="btn btn--red" type="button" data-confirm-league="' + (remove ? 'delete' : 'leave') + '" data-id="' + esc(league.id) + '"><span>' + icon('trash') + (remove ? 'Удалить лигу' : 'Выйти из лиги') + '</span></button>' +
      '</div>',
      { size: 'modal__panel--narrow', label: remove ? 'Удалить лигу' : 'Покинуть лигу' }
    );
  }

  function handleInviteByHash(hash) {
    var league = readLeagues().leagues.filter(function (l) { return l.inviteHash === hash; })[0];
    if (!league) {
      state.inviteHash = null; state.modalKind = null; replaceUrl();
      toast('Приглашение не найдено — возможно, лига удалена');
      return;
    }
    var user = currentUser();
    if (!user) {
      state.inviteHash = hash; state.modalKind = 'invite';
      pendingAction = function () { handleInviteByHash(hash); };
      FNL.modal.open(
        '<p class="modal__kicker">Приглашение в лигу</p>' +
        '<h2 class="modal__title">Вас пригласили в лигу «' + esc(league.name) + '»</h2>' +
        '<p class="modal__text">Войдите или зарегистрируйтесь, чтобы принять приглашение и увидеть таблицу лиги.</p>' +
        '<div class="mauth">' +
          '<button class="btn" type="button" data-auth="login"><span>' + icon('user') + 'Войти</span></button>' +
          '<button class="btn btn--ghost" type="button" data-auth="register"><span>' + icon('plus') + 'Зарегистрироваться</span></button>' +
        '</div>' +
        '<div class="modal__foot"><button class="btn btn--ghost" type="button" data-modal-close><span>Отмена</span></button></div>',
        { label: 'Приглашение в лигу' }
      );
      return;
    }
    if ((league.members || []).some(function (m) { return m.id === user.id; })) {
      state.inviteHash = null; state.leagueModal = null; state.modalKind = 'invite';
      state.format = 'leagues'; state.tournamentId = null;
      replaceUrl();
      FNL.modal.open(
        '<p class="modal__kicker">Приглашение в лигу</p>' +
        '<h2 class="modal__title">Вы уже в лиге «' + esc(league.name) + '»</h2>' +
        '<p class="modal__text">Лига уже есть в разделе «Мои лиги». Таблицу участников можно открыть в любой момент.</p>' +
        '<div class="modal__foot">' +
          '<button class="btn btn--ghost" type="button" data-modal-close><span>Понятно</span></button>' +
          '<button class="btn" type="button" data-league-open="' + esc(league.id) + '"><span>' + icon('users') + 'Участники</span></button>' +
        '</div>',
        { label: 'Приглашение в лигу' }
      );
      renderAll({ scrollTop: false });
      return;
    }
    state.inviteHash = hash; state.modalKind = 'invite';
    replaceUrl();
    var cnt = (league.members || []).length;
    FNL.modal.open(
      '<p class="modal__kicker">Приглашение в лигу</p>' +
      '<h2 class="modal__title">Приглашение в лигу «' + esc(league.name) + '»</h2>' +
      '<p class="modal__text">В лиге уже ' + cnt + ' ' + participantsWord(cnt) + '. Принять приглашение и присоединиться к таблице?</p>' +
      '<div class="modal__foot">' +
        '<button class="btn btn--ghost" type="button" data-invite-decline><span>Отклонить</span></button>' +
        '<button class="btn" type="button" data-invite-accept="' + esc(hash) + '"><span>' + icon('check') + 'Принять</span></button>' +
      '</div>',
      { label: 'Приглашение в лигу' }
    );
  }

  /* ---------- закрытие модалок и синхронизация URL ---------- */
  function isModalOpen() {
    var root = document.getElementById('fnlModal');
    return Boolean(root && !root.hidden);
  }
  function closeModalNow() {
    if (FNL.modal) FNL.modal.close();
    state.modalKind = null;
  }
  // Закрытие крестиком / фоном / Esc / кнопкой data-modal-close делает shell.js.
  // Здесь — только уборка URL-параметра league после закрытия.
  function scheduleModalCleanup() {
    setTimeout(function () {
      var root = document.getElementById('fnlModal');
      if (root && root.hidden && state.modalKind) {
        var kind = state.modalKind;
        state.modalKind = null;
        state.leagueModal = null; state.inviteHash = null;
        if (kind === 'league' || kind === 'invite') replaceUrl();
      }
    }, 0);
  }

  /* ==========================================================================
     ДЕЙСТВИЯ
     ========================================================================== */
  function setFormat(format) {
    if (['all', 'h2h', 'koth', 'leagues'].indexOf(format) === -1) return;
    if (state.format === format && !state.tournamentId) return;
    state.format = format; state.tournamentId = null; state.round = 0; state.kothStage = 0;
    state.leagueModal = null; state.inviteHash = null; state.modalKind = null;
    pushUrl(); renderAll({ scrollTop: true });
  }
  function openDetail(id) {
    var t = findT(id);
    if (!t) return;
    state.tournamentId = id; state.round = 0; state.kothStage = 0;
    state.leagueModal = null; state.inviteHash = null; state.modalKind = null;
    pushUrl(); renderAll({ scrollTop: true });
  }
  function backToList() {
    state.tournamentId = null; state.round = 0; state.kothStage = 0;
    pushUrl(); renderAll({ scrollTop: true });
  }
  function setRound(n) {
    var t = state.tournamentId ? findT(state.tournamentId) : null;
    if (!t || t.kind === 'koth') return;
    state.round = clamp(n, 0, (t.rounds || 1) - 1);
    pushUrl(); renderAll();
  }
  function setKothStage(n) {
    var t = state.tournamentId ? findT(state.tournamentId) : null;
    if (!t || t.kind !== 'koth') return;
    state.kothStage = clamp(n, 0, 4);
    pushUrl(); renderAll();
    centerLadder();
  }
  function centerLadder() {
    var ladder = document.querySelector('.ladder');
    var active = ladder ? ladder.querySelector('.lstep.is-active') : null;
    if (!ladder || !active) return;
    if (ladder.scrollWidth > ladder.clientWidth + 4) {
      ladder.scrollLeft = Math.max(0, active.offsetLeft - ladder.clientWidth / 2 + active.offsetWidth / 2);
    }
  }

  function confirmJoinLeave(t, join) {
    setJoined(t, join);
    var wasDetail = Boolean(state.tournamentId);
    closeModalNow();
    if (join && !wasDetail) {
      state.tournamentId = t.id; state.round = 0; state.kothStage = 0;
      state.leagueModal = null; state.inviteHash = null;
      pushUrl(); renderAll({ scrollTop: true });
    } else {
      renderAll();
    }
    toast(join ? 'Вы зарегистрированы в «' + t.name + '»' : 'Вы покинули «' + t.name + '»');
  }

  function submitLogin() {
    var input = document.getElementById('loginName');
    var name = (input ? input.value : '').trim().replace(/\s+/g, ' ');
    if (name.length < 2) { toast('Введите имя (минимум 2 символа)'); if (input) input.focus(); return; }
    if (name.length > 24) { toast('Имя — не длиннее 24 символов'); if (input) input.focus(); return; }
    setUser({ id: userId(name), name: name });
    var fn = pendingAction; pendingAction = null;
    closeModalNow();
    renderAll();
    toast('Вы вошли как ' + name);
    if (fn) fn();
  }

  function logout() {
    setUser(null);
    pendingAction = null;
    renderAll();
    toast('Вы вышли из профиля');
  }

  function createLeague() {
    var user = currentUser();
    if (!user) {
      pendingAction = function () {
        var inp = document.getElementById('leagueName');
        if (inp) { inp.scrollIntoView({ block: 'center' }); inp.focus(); }
      };
      openAuthModal();
      return;
    }
    var input = document.getElementById('leagueName');
    if (!input) return;
    var name = input.value.trim().replace(/\s+/g, ' ');
    function setHint(text, warn) {
      var h = document.getElementById('leagueHint');
      if (h) { h.textContent = text; h.classList.toggle('is-warn', Boolean(warn)); }
    }
    if (name.length < 3 || name.length > 25) { setHint('Название должно быть от 3 до 25 символов.', true); input.focus(); return; }
    var store = readLeagues();
    if (store.leagues.some(function (l) { return l.name.trim().toLowerCase() === name.toLowerCase(); })) {
      setHint('Лига с таким названием уже существует.', true); input.focus(); return;
    }
    var owned = myOwnedLeague(user);
    if (owned) { setHint('Вы уже создали лигу «' + owned.name + '». Можно создать только одну.', true); return; }
    var league = {
      id: 'lg-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      name: name, ownerId: user.id, inviteHash: Math.random().toString(36).slice(2, 10),
      members: [{ id: user.id, name: user.name }], createdAt: Date.now()
    };
    store.leagues.push(league);
    writeLeagues(store);
    renderAll();
    toast('Лига «' + name + '» создана');
    setTimeout(function () {
      var el = document.getElementById('myLeagues');
      if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 60);
  }

  function confirmLeagueAction(id, action) {
    var user = currentUser();
    if (!user) return;
    var store = readLeagues();
    var league = store.leagues.filter(function (l) { return l.id === id; })[0];
    if (!league) return;
    if (action === 'delete') {
      if (league.ownerId !== user.id) return;
      store.leagues = store.leagues.filter(function (l) { return l.id !== id; });
      writeLeagues(store);
      closeModalNow();
      state.leagueModal = null; state.inviteHash = null;
      pushUrl(); renderAll();
      toast('Лига удалена');
      return;
    }
    league.members = (league.members || []).filter(function (m) { return m.id !== user.id; });
    writeLeagues(store);
    closeModalNow();
    state.leagueModal = null; state.inviteHash = null;
    pushUrl(); renderAll();
    toast('Вы вышли из лиги');
  }

  function acceptInvite(hash) {
    var user = currentUser();
    if (!user) return;
    var store = readLeagues();
    var league = store.leagues.filter(function (l) { return l.inviteHash === hash; })[0];
    if (!league) { closeModalNow(); toast('Приглашение не найдено'); return; }
    if (!(league.members || []).some(function (m) { return m.id === user.id; })) {
      league.members = league.members || [];
      league.members.push({ id: user.id, name: user.name });
      writeLeagues(store);
    }
    FNL.modal.close();
    state.modalKind = null; state.inviteHash = null; state.leagueModal = null;
    state.tournamentId = null; state.format = 'leagues';
    pushUrl(); renderAll({ scrollTop: true });
    toast('Вы присоединились к лиге «' + league.name + '»');
  }

  function declineInvite() {
    FNL.modal.close();
    state.modalKind = null; state.inviteHash = null; state.leagueModal = null;
    pushUrl(); renderAll();
    toast('Приглашение отклонено');
  }

  function toggleMatch(btn) {
    var id = btn.getAttribute('data-match-more');
    var m = matchIndex.get(id);
    var t = state.tournamentId ? findT(state.tournamentId) : null;
    if (!m || !t || !m.lineup1) return;
    var item = btn.closest('.match');
    if (!item) return;
    if (item.classList.contains('is-open')) {
      var d = item.querySelector('.mdet');
      if (d) d.remove();
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = icon('info') + '<span>Подробнее</span>';
      return;
    }
    $$('.match.is-open').forEach(function (other) {
      var od = other.querySelector('.mdet');
      if (od) od.remove();
      other.classList.remove('is-open');
      var ob = other.querySelector('[data-match-more]');
      if (ob) { ob.setAttribute('aria-expanded', 'false'); ob.innerHTML = icon('info') + '<span>Подробнее</span>'; }
    });
    var wrap = document.createElement('div');
    wrap.innerHTML = matchDetailHTML(m, t);
    if (!wrap.firstElementChild) return;
    item.appendChild(wrap.firstElementChild);
    item.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    btn.innerHTML = icon('chevronUp') + '<span>Скрыть состав</span>';
  }

  /* ==========================================================================
     СОБЫТИЯ
     ========================================================================== */
  function onClick(e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var hit = function (sel) { return target.closest(sel); };
    var el;

    if ((el = hit('[data-modal-close]'))) { scheduleModalCleanup(); return; }

    if ((el = hit('[data-format]'))) { e.preventDefault(); setFormat(el.getAttribute('data-format')); return; }
    if ((el = hit('[data-detail]'))) { e.preventDefault(); openDetail(el.getAttribute('data-detail')); return; }
    if ((el = hit('[data-back]'))) { e.preventDefault(); backToList(); return; }
    if ((el = hit('[data-koth-stage]'))) { e.preventDefault(); setKothStage(Number(el.getAttribute('data-koth-stage')) || 0); return; }
    if ((el = hit('[data-round]'))) { e.preventDefault(); setRound(Number(el.getAttribute('data-round')) || 0); return; }

    if ((el = hit('[data-join]'))) {
      var tj = findT(el.getAttribute('data-join'));
      if (tj) openConfirm(tj, 'join');
      return;
    }
    if ((el = hit('[data-leave]'))) {
      var tl = findT(el.getAttribute('data-leave'));
      if (tl) openConfirm(tl, 'leave');
      return;
    }
    if ((el = hit('[data-confirm]'))) {
      e.preventDefault();
      var tc = findT(el.getAttribute('data-id'));
      if (tc) confirmJoinLeave(tc, el.getAttribute('data-confirm') === 'join');
      return;
    }
    if ((el = hit('[data-auth]'))) { e.preventDefault(); openLoginForm(el.getAttribute('data-auth')); return; }
    if ((el = hit('[data-logout]'))) { e.preventDefault(); logout(); return; }

    if ((el = hit('[data-match-more]'))) { e.preventDefault(); toggleMatch(el); return; }

    if ((el = hit('[data-league-open]'))) {
      e.preventDefault();
      openLeagueMembers(el.getAttribute('data-league-open'));
      return;
    }
    if ((el = hit('[data-league-invite]'))) { e.preventDefault(); openLeagueInvite(el.getAttribute('data-league-invite')); return; }
    if ((el = hit('[data-league-copy]'))) {
      e.preventDefault();
      var inp = document.getElementById('inviteLink');
      var link = inp ? inp.value : lastInviteLink;
      if (link && FNL.copy) FNL.copy(link, 'Ссылка скопирована');
      return;
    }
    if ((el = hit('[data-league-delete]'))) { e.preventDefault(); openLeagueConfirm(el.getAttribute('data-league-delete'), 'delete'); return; }
    if ((el = hit('[data-league-leave]'))) { e.preventDefault(); openLeagueConfirm(el.getAttribute('data-league-leave'), 'leave'); return; }
    if ((el = hit('[data-confirm-league]'))) {
      e.preventDefault();
      confirmLeagueAction(el.getAttribute('data-id'), el.getAttribute('data-confirm-league'));
      return;
    }
    if ((el = hit('[data-invite-accept]'))) { e.preventDefault(); acceptInvite(el.getAttribute('data-invite-accept')); return; }
    if ((el = hit('[data-invite-decline]'))) { e.preventDefault(); declineInvite(); return; }
    if ((el = hit('[data-focus-league]'))) {
      e.preventDefault();
      var lname = document.getElementById('leagueName');
      if (lname) { lname.scrollIntoView({ block: 'center', behavior: 'smooth' }); lname.focus({ preventScroll: true }); }
      return;
    }
  }

  function onChange(e) {
    if (e.target && e.target.id === 'sortSelect') {
      var v = e.target.value;
      if (['date', 'participants', 'name'].indexOf(v) !== -1) {
        state.sort = v; storage.set(LS.sort, v); renderAll();
      }
    }
  }

  function onSubmit(e) {
    if (e.target && e.target.id === 'loginForm') { e.preventDefault(); submitLogin(); return; }
    if (e.target && e.target.id === 'leagueForm') { e.preventDefault(); createLeague(); return; }
  }

  function onKeydown(e) {
    if (e.key === 'Escape' || e.key === 'Esc') scheduleModalCleanup();
  }

  function onPopstate() {
    var modalOpen = isModalOpen();
    parseLocation();
    if (state.leagueModal) {
      renderAll();
      var l = findLeague(state.leagueModal);
      if (l) { state.modalKind = 'league'; showMembersModal(l); }
      else { state.leagueModal = null; state.modalKind = null; }
      return;
    }
    if (state.inviteHash) {
      renderAll();
      handleInviteByHash(state.inviteHash);
      return;
    }
    if (modalOpen) FNL.modal.close();
    state.modalKind = null;
    renderAll();
  }

  /* ==========================================================================
     РЕНДЕР
     ========================================================================== */
  function viewHTML() {
    var t = state.tournamentId ? findT(state.tournamentId) : null;
    var inner;
    if (t) inner = t.kind === 'koth' ? kothDetailHTML(t) : h2hDetailHTML(t);
    else if (state.format === 'leagues') inner = leaguesHTML();
    else inner = listHTML();
    return '<div class="anchor" id="top"></div><div class="aview">' + inner + '</div>';
  }

  function updateTitle() {
    var t = state.tournamentId ? findT(state.tournamentId) : null;
    var title;
    if (t) {
      if (t.kind === 'koth') title = t.name + ' · ' + KOTH_STAGE_NAMES[state.kothStage] + ' — Арена — ФНЛ Fantasy';
      else title = t.name + ' — Арена — ФНЛ Fantasy';
    } else if (state.format === 'leagues') title = 'Лиги — Арена — ФНЛ Fantasy';
    else if (state.format === 'h2h') title = 'H2H-турниры — Арена — ФНЛ Fantasy';
    else if (state.format === 'koth') title = 'Царь горы — Арена — ФНЛ Fantasy';
    else title = 'Арена турниров — ФНЛ Fantasy';
    document.title = title;
  }

  function renderAll(opts) {
    opts = opts || {};
    var app = document.getElementById('arenaApp');
    if (!app) return;
    app.innerHTML = viewHTML();
    if (opts.scrollTop) window.scrollTo(0, 0);
    updateTitle();
    if (state.tournamentId === 'king-of-the-hill' && state.kothStage > 0) centerLadder();
    if (opts.matches) {
      setTimeout(function () {
        var el = document.getElementById('matches');
        if (el) el.scrollIntoView({ block: 'start' });
      }, 60);
    }
  }

  /* ==========================================================================
     СТАРТ
     ========================================================================== */
  function init() {
    if (!window.FNL || !window.FNL.modal) { /* оболочка не загрузилась — не падаем */ }
    parseLocation();
    var savedSort = storage.get(LS.sort, 'date');
    state.sort = ['date', 'participants', 'name'].indexOf(savedSort) !== -1 ? savedSort : 'date';

    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('popstate', onPopstate);
    window.addEventListener('resize', function () {
      if (state.tournamentId === 'king-of-the-hill') centerLadder();
    });

    renderAll();
    if (state.inviteUnknown) {
      state.inviteUnknown = false;
      replaceUrl();
      toast('Приглашение не найдено — возможно, лига удалена');
    }
    if (state.leagueModal) {
      var l = findLeague(state.leagueModal);
      if (l) { state.modalKind = 'league'; showMembersModal(l); }
      else { state.leagueModal = null; state.modalKind = null; replaceUrl(); }
    } else if (state.inviteHash) {
      handleInviteByHash(state.inviteHash);
    }

    if (state.tournamentId && window.location.hash === '#matches') {
      setTimeout(function () {
        var el = document.getElementById('matches');
        if (el) el.scrollIntoView({ block: 'start' });
      }, 80);
    }
    if (state.tournamentId && state.format === 'koth') centerLadder();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
