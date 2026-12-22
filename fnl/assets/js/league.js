/* ==========================================================================
   ФНЛ Fantasy · новая вёрстка (fnl.pro)
   league.js — страница «Рейтинг лиги» (league.html): модалка «Пригласить»
   со ссылкой на лигу и копированием в один клик. Таблицу, поиск и сортировку
   обслуживает rating.js.
   ========================================================================== */
(function () {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function inviteLink() {
    try { return location.href.split('#')[0]; } catch (err) { return ''; }
  }

  function openInvite() {
    if (!window.FNL || !FNL.modal) return;
    var link = inviteLink();
    FNL.modal.open(
      '<div class="modal__kicker">Лига «Тест» · сезон 2026/27</div>' +
      '<h2 class="modal__title">Пригласить в лигу</h2>' +
      '<p class="modal__text">Отправьте другу ссылку на страницу лиги — она откроет рейтинг «Теста» с таблицей, очками по турам и лучшим составом 21 тура. В демо-вёрстке ссылка ведёт на эту же страницу.</p>' +
      '<div class="field rt-invite-field"><label class="field__label" for="lgInviteLink">Ссылка на лигу</label>' +
      '<input class="input" id="lgInviteLink" type="text" readonly value="' + esc(link) + '"></div>' +
      '<p class="rt-invite-hint">Скопируйте ссылку и отправьте её в чат команды или друзьям.</p>' +
      '<div class="modal__foot"><button type="button" class="btn" data-invite-copy><span>Скопировать ссылку</span></button>' +
      '<button type="button" class="btn btn--ghost" data-modal-close><span>Закрыть</span></button></div>',
      { label: 'Пригласить в лигу «Тест»', size: 'modal__panel--narrow' }
    );

    var copyBtn = document.querySelector('#fnlModal [data-invite-copy]');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (FNL.copy) FNL.copy(link, 'Ссылка на лигу скопирована');
        else if (FNL.toast) FNL.toast('Ссылка: ' + link);
      });
    }
    var input = document.getElementById('lgInviteLink');
    if (input) {
      input.addEventListener('focus', function () { try { input.select(); } catch (err) {} });
    }
  }

  ['leagueInvite', 'leagueInvite2'].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', openInvite);
  });
})();
