/* ==========================================================================
   ФНЛ Fantasy · «Авторизация» (login.html)
   Валидация телефона/e-mail и пароля, показ пароля, «Забыли пароль?»,
   успешный вход в демо-режиме → тост и переход на team.html.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  var form = $('#loginForm');
  if (!form) return;

  var idInput = $('#loginId');
  var pwInput = $('#loginPass');
  var idErr = $('#loginIdError');
  var pwErr = $('#loginPassError');
  var pwToggle = $('#pwToggle');
  var forgotLink = $('#forgotLink');
  var submitBtn = $('#loginSubmit');
  var submitting = false;

  function setError(input, errEl, msg) {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
  }
  function clearError(input, errEl) {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    if (errEl) { errEl.textContent = ''; errEl.hidden = true; }
  }

  function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }
  function isPhone(v) {
    if (/[^\d\s()+\-]/.test(v)) return false;
    var d = v.replace(/\D/g, '');
    if (d.length === 10) return true;
    return d.length === 11 && /^[78]/.test(d);
  }
  function validLogin(v) {
    return isEmail(v) || isPhone(v);
  }

  function validateId(showRequired) {
    var v = idInput.value.trim();
    if (!v) {
      if (showRequired) { setError(idInput, idErr, 'Введите номер телефона или e-mail'); return false; }
      clearError(idInput, idErr);
      return true;
    }
    if (!validLogin(v)) {
      setError(idInput, idErr, 'Проверьте формат: e-mail должен содержать @, телефон — 10–11 цифр');
      return false;
    }
    clearError(idInput, idErr);
    return true;
  }

  function validatePw(showRequired) {
    var v = pwInput.value;
    if (!v) {
      if (showRequired) { setError(pwInput, pwErr, 'Введите пароль'); return false; }
      clearError(pwInput, pwErr);
      return true;
    }
    if (v.length < 4) {
      setError(pwInput, pwErr, 'Пароль должен содержать минимум 4 символа');
      return false;
    }
    clearError(pwInput, pwErr);
    return true;
  }

  /* ---------- показ пароля ---------- */
  if (pwToggle) {
    pwToggle.addEventListener('click', function () {
      var show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      pwToggle.classList.toggle('is-on', show);
      pwToggle.setAttribute('aria-pressed', show ? 'true' : 'false');
      pwToggle.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
      pwToggle.setAttribute('title', show ? 'Скрыть пароль' : 'Показать пароль');
    });
  }

  /* ---------- «Забыли пароль?» ---------- */
  if (forgotLink) {
    forgotLink.addEventListener('click', function () {
      FNL.toast('Обратитесь в поддержку в Telegram — @fnl_fantasy');
    });
  }

  /* ---------- очистка ошибок при вводе ---------- */
  idInput.addEventListener('input', function () {
    if (idInput.classList.contains('is-invalid')) clearError(idInput, idErr);
  });
  pwInput.addEventListener('input', function () {
    if (pwInput.classList.contains('is-invalid')) clearError(pwInput, pwErr);
  });

  /* ---------- проверка формата при уходе с поля ---------- */
  idInput.addEventListener('blur', function () { validateId(false); });
  pwInput.addEventListener('blur', function () { validatePw(false); });

  /* ---------- отправка (клик и Enter) ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;

    var okId = validateId(true);
    var okPw = validatePw(true);

    if (!okId || !okPw) {
      submitBtn.classList.remove('is-shake');
      void submitBtn.offsetWidth;
      submitBtn.classList.add('is-shake');
      (okId ? pwInput : idInput).focus();
      return;
    }

    submitting = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    var span = submitBtn.querySelector('span');
    if (span) span.textContent = 'Входим…';

    try {
      localStorage.setItem('fnl2.login.v1', JSON.stringify({ last: idInput.value.trim(), at: Date.now() }));
    } catch (err) {}

    FNL.toast('Вы вошли в демо-режиме');

    setTimeout(function () {
      location.href = 'team.html';
    }, 650);
  });
})();
