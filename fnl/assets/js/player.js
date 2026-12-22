/* ==========================================================================
   ФНЛ Fantasy · карточка игрока (player.html)
   Столбчатый SVG-график по 5 турам с переключателем метрик + аккордеон
   начислений в таблице матчей. Зависимость: window.FNL из shell.js.
   ========================================================================== */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------- словари и данные графика ---------- */
  var TOURS = ['16 тур', '17 тур', '18 тур', '20 тур', '21 тур'];
  var TOUR_LABELS = ['16-й', '17-й', '18-й', '20-й', '21-й'];

  var CHARTS = {
    points: {
      title: 'Очки по турам',
      values: [2, 10, 6, 1, 10],
      ticks: [0, 4, 8, 12],
      max: 12
    },
    pop: {
      title: 'Популярность по турам, %',
      values: [32.4, 35.8, 37.2, 39.1, 40.45],
      ticks: [0, 15, 30, 45],
      max: 45
    },
    goals: {
      title: 'Голы по турам',
      values: [0, 2, 1, 0, 2],
      ticks: [0, 1, 2, 3],
      max: 3
    },
    assists: {
      title: 'Передачи по турам',
      values: [0, 0, 0, 0, 0],
      ticks: [0, 1],
      max: 1,
      empty: 'За 16–21 туры передач не было'
    },
    form: {
      title: 'Текущая форма по турам',
      values: [4.5, 8.6, 6.2, 3.8, 9.4],
      ticks: [0, 2.5, 5, 7.5, 10],
      max: 10
    }
  };

  function fmtNum(n) { return String(Math.round(Number(n) * 100) / 100); }
  function ochkiWord(n) {
    n = Math.abs(Math.round(Number(n) || 0));
    if (n % 100 >= 11 && n % 100 <= 14) return 'очков';
    var d = n % 10;
    if (d === 1) return 'очко';
    if (d === 2 || d === 3 || d === 4) return 'очка';
    return 'очков';
  }
  function golWord(n) {
    n = Math.abs(Math.round(Number(n) || 0));
    if (n % 100 >= 11 && n % 100 <= 14) return 'голов';
    var d = n % 10;
    if (d === 1) return 'гол';
    if (d === 2 || d === 3 || d === 4) return 'гола';
    return 'голов';
  }
  function bestTours(vals) {
    var mx = Math.max.apply(null, vals);
    var idx = [];
    vals.forEach(function (v, i) { if (v === mx) idx.push(i); });
    return idx.map(function (i) { return TOUR_LABELS[i]; }).join(' и ');
  }
  function sum(vals) { return vals.reduce(function (a, b) { return a + b; }, 0); }

  function summaryFor(key) {
    var c = CHARTS[key];
    var v = c.values;
    var total = sum(v);
    var mx = Math.max.apply(null, v);
    var best = bestTours(v);
    if (key === 'points') {
      return [
        ['Сумма за 5 матчей', total + ' ' + ochkiWord(total)],
        ['Среднее за тур', (total / v.length).toFixed(1)],
        ['Лучший тур', best + ' — ' + mx + ' ' + ochkiWord(mx)]
      ];
    }
    if (key === 'pop') {
      var delta = v[v.length - 1] - v[0];
      return [
        ['Сейчас', fmtNum(v[v.length - 1]) + '%'],
        ['За период', (delta >= 0 ? '+' : '') + delta.toFixed(2) + ' п.п.'],
        ['Максимум', fmtNum(mx) + '%']
      ];
    }
    if (key === 'goals') {
      return [
        ['Сумма за 5 матчей', total + ' ' + golWord(total)],
        ['Среднее за тур', (total / v.length).toFixed(1)],
        ['Лучший тур', best + ' — ' + mx + ' ' + golWord(mx)]
      ];
    }
    if (key === 'assists') {
      return [
        ['Сумма за 5 матчей', total + ' передач'],
        ['Среднее за тур', (total / v.length).toFixed(1)],
        ['Лучший тур', '—']
      ];
    }
    return [
      ['Средняя форма', (total / v.length).toFixed(1)],
      ['Максимум', fmtNum(mx)],
      ['Лучший тур', best + ' — ' + fmtNum(mx)]
    ];
  }

  function ariaText(cfg) {
    return cfg.title + ': ' + TOURS.map(function (t, i) {
      return t + ' — ' + fmtNum(cfg.values[i]);
    }).join(', ') + '.';
  }

  function init() {
    /* ================= ГРАФИК ================= */
    var chartWrap = $('#plChart');
    var chartSvg = $('#plChartSvg');
    var chartTitle = $('#plChartTitle');
    var chartSummary = $('#plChartSummary');
    var chartSr = $('#plChartSr');
    var metricBtns = $$('.seg__btn[data-metric]');
    var currentKey = 'points';
    var chartRaf = null;

    function drawChart(cfg, progress) {
      if (!chartSvg || !chartWrap) return;
      var t = progress == null ? 1 : Math.max(0, Math.min(1, progress));
      var w = Math.max(260, Math.round(chartWrap.clientWidth || 600));
      var narrow = w < 560;
      var h = narrow ? 246 : 320;
      var padL = narrow ? 36 : 46;
      var padR = narrow ? 6 : 16;
      var padT = 28;
      var padB = narrow ? 38 : 46;
      var pw = w - padL - padR;
      var ph = h - padT - padB;
      var baseY = padT + ph;
      var max = cfg.max;
      var yOf = function (v) { return padT + ph * (1 - v / max); };

      var parts = [];
      parts.push('<defs>' +
        '<linearGradient id="plBarGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#00E58A"/><stop offset="1" stop-color="#05CE7C"/>' +
        '</linearGradient>' +
        '<linearGradient id="plBarDim" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#12845c"/><stop offset="1" stop-color="#0a4a35"/>' +
        '</linearGradient>' +
      '</defs>');

      // горизонтальная сетка + подписи оси Y
      cfg.ticks.forEach(function (tv) {
        var y = yOf(tv);
        parts.push('<line class="pl-svg-grid" x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + y.toFixed(1) + '"/>');
        parts.push('<text class="pl-svg-tick" x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + fmtNum(tv) + '</text>');
      });
      // оси
      parts.push('<line class="pl-svg-axis" x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + baseY + '"/>');
      parts.push('<line class="pl-svg-axis" x1="' + padL + '" y1="' + baseY + '" x2="' + (w - padR) + '" y2="' + baseY + '"/>');

      var slot = pw / cfg.values.length;
      var bw = Math.min(narrow ? 34 : 60, slot * 0.48);
      var skew = Math.min(7, bw * 0.16);

      cfg.values.forEach(function (v, i) {
        var cx = padL + slot * (i + 0.5);
        var topFinal = yOf(v);
        var hh = (baseY - topFinal) * t;
        var top = baseY - hh;
        var isLast = i === cfg.values.length - 1;
        if (hh > 0.6) {
          var d = 'M' + (cx - bw / 2 + skew).toFixed(1) + ' ' + top.toFixed(1) +
            ' L' + (cx + bw / 2 + skew).toFixed(1) + ' ' + top.toFixed(1) +
            ' L' + (cx + bw / 2).toFixed(1) + ' ' + baseY.toFixed(1) +
            ' L' + (cx - bw / 2).toFixed(1) + ' ' + baseY.toFixed(1) + ' Z';
          parts.push('<path class="pl-svg-bar' + (isLast ? ' is-last' : '') + '" d="' + d + '"/>');
        }
        // значение над столбцом — на финальной высоте, чтобы не «прыгало»
        parts.push('<text class="pl-svg-val' + (isLast ? ' is-last' : '') + '" x="' + (cx + skew * 0.5).toFixed(1) + '" y="' + (topFinal - 9).toFixed(1) + '" text-anchor="middle">' + fmtNum(v) + '</text>');
        parts.push('<text class="pl-svg-x' + (isLast ? ' is-last' : '') + '" x="' + cx.toFixed(1) + '" y="' + (baseY + (narrow ? 21 : 25)) + '" text-anchor="middle">' + TOURS[i] + '</text>');
      });

      if (cfg.empty) {
        parts.push('<text class="pl-svg-empty" x="' + (padL + pw / 2).toFixed(1) + '" y="' + (padT + ph / 2 + 4).toFixed(1) + '" text-anchor="middle">' + esc(cfg.empty) + '</text>');
      }

      var aria = ariaText(cfg);
      chartSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      chartSvg.setAttribute('width', w);
      chartSvg.setAttribute('height', h);
      chartSvg.setAttribute('aria-label', aria);
      chartSvg.innerHTML = '<title>' + esc(cfg.title) + '</title><desc>' + esc(aria) + '</desc>' + parts.join('');
    }

    function renderChart(animate) {
      var cfg = CHARTS[currentKey];
      if (!cfg) return;
      if (chartRaf) { cancelAnimationFrame(chartRaf); chartRaf = null; }
      if (!animate || reduceMotion()) { drawChart(cfg, 1); return; }
      var start = null;
      var dur = 320;
      function step(now) {
        if (start === null) start = now;
        var p = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        drawChart(cfg, e);
        if (p < 1) chartRaf = requestAnimationFrame(step);
        else chartRaf = null;
      }
      chartRaf = requestAnimationFrame(step);
    }

    function applyMetric(key, animate) {
      if (!CHARTS[key]) key = 'points';
      currentKey = key;
      var cfg = CHARTS[key];
      metricBtns.forEach(function (b) {
        var on = b.getAttribute('data-metric') === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (chartTitle) chartTitle.textContent = cfg.title;
      if (chartSummary) {
        chartSummary.innerHTML = summaryFor(key).map(function (c) {
          return '<div class="pl-sum"><span class="pl-sum__k">' + esc(c[0]) + '</span><b class="pl-sum__v">' + esc(c[1]) + '</b></div>';
        }).join('');
      }
      if (chartSr) chartSr.textContent = ariaText(cfg);
      renderChart(!!animate);
    }

    metricBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-metric');
        if (key && key !== currentKey) applyMetric(key, true);
      });
    });

    // перерисовка под ширину контейнера (адаптив / поворот экрана)
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { renderChart(false); }, 120);
    });

    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { renderChart(false); }).catch(function () {});
    }
    window.addEventListener('load', function () { renderChart(false); });

    applyMetric('points', false);

    /* ================= АККОРДЕОН МАТЧЕЙ ================= */
    var toggles = $$('.pl-match__toggle');

    function closeMatch(btn) {
      var item = btn.closest('.pl-match');
      var detail = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', 'false');
      if (item) item.classList.remove('is-open');
      if (detail) detail.hidden = true;
    }

    function openMatch(btn) {
      var item = btn.closest('.pl-match');
      var detail = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', 'true');
      if (item) item.classList.add('is-open');
      if (detail) detail.hidden = false;
      // если раскрытый блок ушёл за пределы экрана — аккуратно подскроллим
      requestAnimationFrame(function () {
        if (!item) return;
        var r = item.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 8 || r.top < 0) {
          try {
            item.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'nearest' });
          } catch (e) { item.scrollIntoView(); }
        }
      });
    }

    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
          closeMatch(btn);
        } else {
          // аккордеон: открыт только один матч
          toggles.forEach(function (b) { if (b !== btn) closeMatch(b); });
          openMatch(btn);
        }
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
