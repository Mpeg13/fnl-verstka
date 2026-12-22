/* Переключатель версий для СТАРЫХ страниц «ФНЛ верстки».
   Вставляет верхнюю полосу «Текущая вёрстка / ФНЛ» над старой шапкой.
   Подключается одной строкой перед </body>: <script src="fnl-switch.js" defer></script>
   (для pages/mobile/* — <script src="../fnl-switch.js" defer></script>).
   Новые страницы (pages/fnl/*) получают такую же полосу из shell.js. */
(function () {
  'use strict';
  if (window.__fnlSwitchLoaded) return;
  window.__fnlSwitchLoaded = true;

  var path = location.pathname;
  var isMobile = /\/mobile\//.test(path);
  var file = (path.split('/').pop() || 'index.html').replace(/\.html?$/i, '') || 'index';
  var MAP = {
    index: 'home', team: 'team', player: 'player', arena: 'arena', tournaments: 'tournaments',
    rating: 'rating', leagues: 'leagues', league: 'league', rules: 'rules', profile: 'profile',
    login: 'login', transfers: 'team', design: 'home'
  };
  var target = MAP[file] || 'index';
  var href = (isMobile ? '../fnl/' : 'fnl/') + target + '.html';
  if (file === 'arena' && location.search) href += location.search;
  if (file === 'transfers') href += '?tab=transfers';
  if (file === 'design') href = (isMobile ? '../fnl/' : 'fnl/') + 'home.html#design';
  if (location.hash) href += location.hash;

  var css = [
    '.fnlsw{position:sticky;top:0;z-index:2147483000;background:#000!important;border-bottom:1px solid #18222D;font-family:"TT Runs","Arial Narrow",Arial,sans-serif;font-size:16px;line-height:1.2;text-align:left;letter-spacing:0;text-transform:none;color:#F6F6F6;box-sizing:border-box;width:100%;margin:0;padding:0}',
    '.fnlsw *{box-sizing:border-box}',
    '.fnlsw__in{max-width:1280px;margin:0 auto;min-height:44px;padding:7px 32px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
    '.fnlsw__label{display:inline-flex;align-items:center;gap:8px;font:700 10px/1 "TT Runs","Arial Narrow",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#65707D;white-space:nowrap;margin:0}',
    '.fnlsw__label::before{content:"";width:7px;height:7px;background:#05CE7C;display:inline-block;flex:none}',
    '.fnlsw__seg{display:inline-flex;align-items:stretch;gap:3px;background:#0b1218;border:1px solid rgba(52,62,75,.7);padding:3px}',
    '.fnlsw__opt{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 15px;font:700 11px/1 "TT Runs","Arial Narrow",Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#9EA8B4;white-space:nowrap;text-decoration:none;transition:background .15s,color .15s;margin:0;border:0;background:transparent}',
    '.fnlsw a.fnlsw__opt:hover{color:#fff;background:#111a23;text-decoration:none}',
    '.fnlsw .fnlsw__opt.is-active,.fnlsw span.fnlsw__opt.is-active{background:#05CE7C;color:#09111A}',
    '.fnlsw__note{margin-left:auto;font:400 11px/1.3 "TT Norms",Arial,sans-serif;color:#65707D;white-space:nowrap;letter-spacing:0;text-transform:none;text-decoration:none}',
    '.fnlsw__note b{color:#9EA8B4;font-weight:700}',
    '@media(max-width:760px){.fnlsw__in{gap:8px;padding:6px 14px;min-height:38px}.fnlsw__label{font-size:9px;letter-spacing:.1em}.fnlsw__opt{height:26px;padding:0 11px;font-size:10px}.fnlsw__note{display:none}}'
  ].join('\n');

  function inject() {
    if (document.getElementById('fnlSwitch')) return;
    var st = document.createElement('style');
    st.id = 'fnlSwitchCss';
    st.textContent = css;
    document.head.appendChild(st);

    var bar = document.createElement('div');
    bar.className = 'fnlsw';
    bar.id = 'fnlSwitch';
    bar.innerHTML =
      '<div class="fnlsw__in">' +
        '<span class="fnlsw__label">Версия</span>' +
        '<div class="fnlsw__seg" role="group" aria-label="Переключатель версий вёрстки">' +
          '<span class="fnlsw__opt is-active" aria-current="page">Текущая вёрстка</span>' +
          '<a class="fnlsw__opt" href="' + href + '" data-ver="fnl">ФНЛ</a>' +
        '</div>' +
        '<span class="fnlsw__note">Новая вёрстка · дизайн-система <b>fnl.pro</b></span>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
