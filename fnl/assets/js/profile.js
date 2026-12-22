/* ==========================================================================
   ФНЛ Fantasy · «Профиль» (profile.html)
   Название команды «Локо», согласия (правила акции + обработка ПДн),
   модалки правил/согласия/выхода. Состояние — localStorage (fnl2.profile.v1).
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'fnl2.profile.v1';
  var DEFAULT = { name: 'Локо', rules: true, consent: true };
  var state = null;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) { return window.FNL && FNL.esc ? FNL.esc(v) : String(v == null ? '' : v); }

  function load() {
    var out = { name: DEFAULT.name, rules: true, consent: true };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return out;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return out;
      if (typeof s.name === 'string' && s.name.trim()) out.name = s.name.trim().slice(0, 24);
      out.rules = s.rules !== false;
      out.consent = s.consent !== false;
    } catch (e) {}
    return out;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- название команды ---------- */
  function applyName(name) {
    /* Шапку не трогаем: её вставляет shell (аватар и подпись «Локо» — как в брифе).
       Название команды показываем в карточке «Моя команда» и форме профиля. */
    var an = $('#accountName');
    if (an) {
      an.textContent = name;
      an.classList.toggle('is-long', name.length > 10 && name.length <= 17);
      an.classList.toggle('is-xlong', name.length > 17);
    }
  }

  function showTeamError(msg) {
    var err = $('#teamNameError'), input = $('#teamName');
    if (err) { err.textContent = msg; err.hidden = false; }
    if (input) { input.classList.add('is-invalid'); input.setAttribute('aria-invalid', 'true'); }
  }
  function clearTeamError() {
    var err = $('#teamNameError'), input = $('#teamName');
    if (err) { err.textContent = ''; err.hidden = true; }
    if (input) { input.classList.remove('is-invalid'); input.removeAttribute('aria-invalid'); }
  }

  function onSaveTeam(e) {
    e.preventDefault();
    var input = $('#teamName');
    if (!input) return;
    var name = String(input.value || '').replace(/\s+/g, ' ').trim();
    var err = '';
    if (!name) err = 'Введите название команды';
    else if (name.length < 2) err = 'Слишком короткое название — минимум 2 символа';
    else if (name.length > 24) err = 'Название — не более 24 символов';
    if (err) {
      showTeamError(err);
      FNL.toast(err);
      try { input.focus(); } catch (e2) {}
      return;
    }
    clearTeamError();
    input.value = name;
    state.name = name;
    save();
    applyName(name);
    FNL.toast('Название команды сохранено');
    var btn = $('#teamSave');
    if (btn) {
      btn.classList.add('is-ok');
      setTimeout(function () { btn.classList.remove('is-ok'); }, 1200);
    }
  }

  /* ---------- согласия ---------- */
  function updateConsentUI() {
    var warn = $('#consentsWarn');
    if (warn) warn.hidden = !!(state.rules && state.consent);
    var box = $('#consents');
    if (box) box.classList.toggle('has-warn', !(state.rules && state.consent));
  }
  function onConsentChange() {
    var r = $('#consentRules'), c = $('#consentData');
    state.rules = !!(r && r.checked);
    state.consent = !!(c && c.checked);
    save();
    updateConsentUI();
  }

  /* ---------- модалка: правила акции ---------- */
  function openRules() {
    var html =
      '<div class="modal__kicker">Документы акции</div>' +
      '<h2 class="modal__title">Правила акции</h2>' +
      '<p class="modal__text">Акция «Фрибеты от титульного спонсора лиги PARI» проводится среди участников ФНЛ Fantasy League. Организатор — Ассоциация профессиональных футбольных клубов «Футбольная национальная лига».</p>' +
      '<p class="modal__text">Участие в игре бесплатное. Полные условия акции, сроки её проведения и порядок определения победителей опубликованы в официальных документах:</p>' +
      '<div class="doc-links">' +
        '<a class="doc-link" href="rules.html">' +
          '<span class="doc-link__ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6V3Z"/><path d="M15 3v4h4M9 11h7M9 15h7M9 19h4"/></svg></span>' +
          '<span class="doc-link__body"><b>Правила ФНЛ Fantasy</b><small>Раздел «Правила» на сайте</small></span>' +
          '<span class="doc-link__arr" aria-hidden="true">→</span>' +
        '</a>' +
        '<a class="doc-link" href="https://fantasy.fnl.pro/filestorage/fantasy/fantasy_rules_s2.pdf" target="_blank" rel="noopener">' +
          '<span class="doc-link__ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6V3Z"/><path d="M15 3v4h4M9 12h6M9 16h6"/></svg></span>' +
          '<span class="doc-link__body"><b>Правила проведения и условия участия</b><small>PDF · fantasy.fnl.pro ↗</small></span>' +
          '<span class="doc-link__arr" aria-hidden="true">↗</span>' +
        '</a>' +
      '</div>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn" data-modal-close><span>Закрыть</span></button>' +
      '</div>';
    FNL.modal.open(html, { size: 'modal__panel--wide', label: 'Правила акции' });
  }

  /* ---------- модалка: согласие на обработку ПДн ---------- */
  function openConsent() {
    var html =
      '<div class="modal__kicker">Персональные данные</div>' +
      '<h2 class="modal__title">Согласие на обработку персональных данных</h2>' +
      '<div class="consent-scroll" tabindex="0" role="region" aria-label="Текст согласия на обработку персональных данных">' +
        '<div class="consent-doc">' +
          '<p>Я, настоящим свободно, своей волей и в своём интересе даю согласие Ассоциации профессиональных футбольных клубов «Футбольная Национальная Лига» (ИНН 7705124551, ОГРН 1117799000021, место нахождения: 123100, город Москва, Краснопресненская наб, д. 8, офис 1216) (далее — ФНЛ) на обработку моих персональных данных, указанных в заявке и/или переданных мною в процессе взаимодействия с ФНЛ, а именно:</p>' +
          '<ul class="consent-list">' +
            '<li>фамилия, имя, отчество (при наличии);</li>' +
            '<li>адрес электронной почты;</li>' +
            '<li>номер телефона;</li>' +
            '<li>логин;</li>' +
            '<li>иные персональные данные: пароль (в зашифрованном виде), сведения об игровой активности и статистике, IP-адрес, сведения об используемом устройстве, файлы cookie;</li>' +
            '<li>иные сведения, которые я добровольно предоставляю через формы обратной связи на официальном сайте ФНЛ, в переписке или при устном/телефонном обращении, в объёме, необходимом для достижения целей обработки, указанных ниже.</li>' +
          '</ul>' +
          '<h3>Цели обработки персональных данных:</h3>' +
          '<ul class="consent-list">' +
            '<li>Организация и обеспечение работы онлайн-сервиса «ФНЛ Fantasy League»;</li>' +
            '<li>Регистрация / авторизация участников в ФНЛ Fantasy League;</li>' +
            '<li>Направление подарков победителям акций;</li>' +
            '<li>Публикация списков победителей акции;</li>' +
            '<li>Информирование участников о акциях и иных мероприятиях, выигрышах через различные средства связи;</li>' +
            '<li>Привлечение участников к участию в маркетинговых исследованиях.</li>' +
          '</ul>' +
          '<p>Согласие предоставляется на осуществление следующих действий с моими персональными данными: сбор, запись, систематизация, накопление, хранение, уточнение (обновление, изменение), извлечение, использование, передача (в том числе поручение обработки третьим лицам), распространение, обезличивание, блокирование, удаление, уничтожение — как с использованием средств автоматизации, так и без их использования, в соответствии с требованиями законодательства Российской Федерации.</p>' +
          '<p>Я даю согласие ФНЛ на передачу моих персональных данных третьим лицам, а именно:</p>' +
          '<p>Обществу с ограниченной ответственностью «БУКМЕКЕРСКАЯ КОНТОРА «ПАРИ», адрес: 142214, Московская область, город Серпухов, ул. Ворошилова, д. 147, строение 1, этаж 2, помещение 1, ОГРН: 1027703029188, ИНН 7703365167, КПП 504301001. Официальный интернет сайт — <a href="https://www.pari.ru/" target="_blank" rel="noopener">https://www.pari.ru/</a></p>' +
          '<p>а также иным лицам, привлекаемым ФНЛ для достижения целей обработки персональных данных, указанных в настоящем согласии, при условии соблюдения ими требований законодательства Российской Федерации о персональных данных.</p>' +
          '<p>Настоящее согласие действует до достижения целей обработки моих персональных данных или до момента его отзыва. Я имею право отозвать согласие в любой момент путём направления письменного уведомления на почтовый адрес: 123100, город Москва, Краснопресненская наб., д. 8, офис 1216, либо в электронном виде на электронный адрес: <a href="mailto:info@fnl.pro">info@fnl.pro</a>/<a href="mailto:support@fnl.pro">support@fnl.pro</a>, при условии подписания отзыва квалифицированной электронной подписью в порядке, установленном Федеральным законом от 06.04.2011г. № 63-ФЗ «Об электронной подписи».</p>' +
          '<p>В случае отзыва согласия обработка моих персональных данных подлежит прекращению, а данные — уничтожению, за исключением случаев, когда их дальнейшее хранение требуется в соответствии с законодательством Российской Федерации (в том числе для целей бухгалтерского, налогового или архивного учёта) либо для исполнения обязательств по ранее заключённому договору.</p>' +
          '<p class="consent-doc__more"><a href="https://fantasy.fnl.pro/filestorage/fantasy/fantasy_rules_s2.pdf" target="_blank" rel="noopener">Правила проведения и условия участия ФНЛ Fantasy ↗</a></p>' +
        '</div>' +
      '</div>' +
      '<div class="modal__foot">' +
        '<a class="btn btn--ghost" href="rules.html"><span>Открыть правила</span></a>' +
        '<button type="button" class="btn" data-modal-close><span>Закрыть</span></button>' +
      '</div>';
    FNL.modal.open(html, { size: 'modal__panel--wide', label: 'Согласие на обработку персональных данных' });
  }

  /* ---------- модалка: выход ---------- */
  function openLogout() {
    var html =
      '<div class="modal__kicker">Аккаунт</div>' +
      '<h2 class="modal__title">Выйти из аккаунта?</h2>' +
      '<p class="modal__text">Вы уверены, что хотите выйти из аккаунта? Название команды и согласия сохранятся на этом устройстве.</p>' +
      '<div class="modal__foot">' +
        '<button type="button" class="btn btn--ghost" data-modal-close><span>Отмена</span></button>' +
        '<button type="button" class="btn btn--red" data-act="logout-confirm"><span>Выйти</span></button>' +
      '</div>';
    FNL.modal.open(html, { label: 'Выйти из аккаунта?' });
  }

  function confirmLogout() {
    FNL.modal.close();
    FNL.toast('Вы вышли из аккаунта');
    setTimeout(function () { location.href = 'login.html'; }, 700);
  }

  /* ---------- делегированные клики ---------- */
  function onDocClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'open-rules') { e.preventDefault(); openRules(); }
    else if (act === 'open-consent') { e.preventDefault(); openConsent(); }
    else if (act === 'logout') { e.preventDefault(); openLogout(); }
    else if (act === 'logout-confirm') { e.preventDefault(); confirmLogout(); }
  }

  /* ---------- старт ---------- */
  function init() {
    state = load();

    var input = $('#teamName'), r = $('#consentRules'), c = $('#consentData');
    if (input) input.value = state.name;
    if (r) r.checked = state.rules;
    if (c) c.checked = state.consent;

    applyName(state.name);
    updateConsentUI();

    var form = $('#teamForm');
    if (form) form.addEventListener('submit', onSaveTeam);
    if (input) {
      input.addEventListener('input', function () {
        if (input.classList.contains('is-invalid')) clearTeamError();
      });
    }
    if (r) r.addEventListener('change', onConsentChange);
    if (c) c.addEventListener('change', onConsentChange);

    document.addEventListener('click', onDocClick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
