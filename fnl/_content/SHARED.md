# Новая вёрстка ФНЛ Fantasy на дизайн-системе fnl.pro — общий бриф

Дата: 20.12.2026. Проект: `fnl-fantasy/pages/fnl/` (внутри существующего локального сайта).
Цель: повторить все страницы старой «ФНЛ верстки» (`../*.html`), но в новой дизайн-системе
**fnl.pro** (та, что снята в `fnl-pro/design-system.html`), и добавить сверху переключатель
**«Текущая вёрстка / ФНЛ»**. Старая вёрстка остаётся нетронутой (в неё уже вшит переключатель).

## Что уже готово (НЕ редактировать!)

- `assets/css/base.css` — токены, оболочка, кнопки, поля, таблицы, бейджи, модалки, футер.
- `assets/js/shell.js` — сам вставляет шапку, переключатель версий, мобильное меню,
  нижнюю мобильную навигацию, футер, контейнер модалок. **Руками шапку/футер не верстать.**
- `assets/fonts/` — TT Runs (400/700/900), TT Norms (400/700).
- `assets/logos/` — `fnl.svg`, `pari.svg`, `pari-shield.svg`, `fnl-tv.svg`.
- `assets/clubs/<slug>.webp` — 18 логотипов клубов.
- `assets/shirts/<slug>.(webp|png)` — 15 футболок игроков.
- `assets/players/grulev.webp` — фото Грулева; `assets/players/user-avatar.webp` — аватар.
- `_content/*.txt` — выжимки текста старых страниц; `_content/rating-data.json`,
  `_content/clubs.json`, `_content/shirts.json`; `_content/arena-old.js` — старый скрипт Арены
  (данные турниров, тексты, логика — можно брать данные и формулы).
- `../index.html`, `../team.html`, … — старые страницы (источник контента; файлы большие,
  читать через python/regex, не через `read` целиком).
- `pages/fnl-switch.js` — переключатель для старых страниц (уже подключён).

**Свои файлы:** только свои `*.html`, `assets/css/<page>.css`, `assets/js/<page>.js`.
Не трогай чужие страницы, `base.css`, `shell.js`, старые `pages/*.html`, README, меню, AGENTS.
Не создавай новых общих хелперов в `assets/js` — всё локальное держи в своём JS.

## Каркас новой страницы

```html
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Моя команда — ФНЛ Fantasy</title>
<meta name="description" content="…">
<link rel="icon" type="image/svg+xml" href="assets/logos/fnl.svg">
<link rel="stylesheet" href="assets/css/base.css">
<link rel="stylesheet" href="assets/css/team.css">
</head>
<body data-page="team">
<div id="fnlTop"></div>
<main class="page">
  <div class="wrap">…</div>
</main>
<div id="fnlFoot"></div>
<div id="fnlMobNav"></div>
<script src="assets/js/shell.js"></script>
<script src="assets/js/team.js"></script>
</body>
</html>
```

`data-page` = имя файла без `.html` (`team`, `player`, `arena`, `tournaments`, `rating`,
`leagues`, `league`, `rules`, `profile`, `login`, `index`). Оболочка сама подсветит пункт меню.
Новые страницы всегда лежат в `pages/fnl/`, ссылки друг на друга — относительные (`team.html`).
`<div id="fnlTop">` можно не писать — shell вставит шапку в начало body, но лучше писать явно.

## Как выглядит новая дизайн-система

Смотри `fnl-pro/design-system.html` и `fnl-pro/tools/design.css` (особенно секцию «05. Компоненты»)
и скриншоты `fnl-pro/shots/*.png`. Главное:

- фон `#09111A`, панели `#101820` и `#1D2631`, линии `#343E4B`, текст `#F6F6F6`, вторичный `#9EA8B4`;
- акцент `#05CE7C`; золото `#FFBC00`, красный `#D62628`, бирюза `#3CC2B1`;
- **TT Runs** — заголовки (900, UPPERCASE), кнопки, меню, бейджи, цифры; **TT Norms** — длинные
  тексты, табличные числа. Никаких системных шрифтов и внешних CDN;
- шапка чёрная (её даёт shell), острые углы, скошенные кнопки (`skewX(-16deg)`), скосы −20°,
  скобка-маркер у заголовков (`.h-sec`), полоса-акцент слева (`.h-side`);
- никаких больших радиусов и «стеклянных» карточек; плотные тёмные панели, тонкие рамки,
  крупные заголовки, воздух между секциями; лёгкое зелёное свечение в hero допустимо;
- сетка: контейнер `.wrap` (1280 + 32px); на мобильных 16–20px.

## Базовые классы (см. `base.css`)

- Сетка: `.wrap`, `.page`, `.section` (56px сверху), `.section--tight`, `.stack`, `.row`,
  `.spread`, `.grow`, `.page-head`, `.page-head__in`, `.page-head__main`, `.page-head__side`,
  `.crumbs` (`<a>…</a><i></i><b>Текущая</b>`), `.eyebrow`, `h1`/`.h1`, `.page-head__lead`, `.page-head__meta`.
- Заголовки: `.h-sec` (h2 с зелёной скобкой), `.h-sec--sm`, `.h-side` (с зелёной полосой слева),
  `.sec-head`, `.sec-note`, `.sec-link`.
- Кнопки: `<a class="btn"><span>Текст</span></a>` (важно: текст в `<span>` — кнопка скошена),
  `.btn--ghost`, `.btn--white`, `.btn--gold`, `.btn--red`, `.btn--sm`, `.btn--xs`, `.btn--lg`,
  `.btn--block`, `.btn--plain`. Для `<button>` тоже оборачивай текст в `<span>`.
- Бейджи: `.badge` (+ `.badge--solid|--gold|--red|--gray|--blue|--teal`, внутри можно `<i></i>`),
  `.chip`, `.dot`, `.tag`.
- Панели: `.panel` (+ `--2`, `--pad`, `--glow`, `--line`), `.cut`, `.divider`, `.hr-soft`, `.note`,
  `.kv` (`.kv__k`, `.kv__v`, `.kv__v small`).
- Формы: `.field`, `.field__label`, `.input` (+ `--sm`), `.sel` (+ `--sm`), `.check`
  (`<label class="check"><input type="checkbox"><span class="check__box"></span><span>…</span></label>`),
  `.form-grid`, `.form-actions`.
- Вкладки: `.tabs` > `.tab` (+ `.is-active`, `.tab__count`); сегменты `.seg` > `.seg__btn` (+ `.is-active`);
  `.filter-bar`, `.search` (обёртка с иконкой) > `.input`.
- Таблицы: `.table-scroll` (горизонтальный скролл) > `.tbl` (`<th>`; `.cell-num`, `.num`,
  `.t-team` (лого + название), строки `tr.is-self`, `tr.is-out`), `.bar` > `<i>`.
- Модалки: **через JS** `FNL.modal.open(html, {size:'modal__panel--wide', label:'…'})`, закрытие
  `FNL.modal.close()`; внутри html — `.modal__kicker`, `.modal__title`, `.modal__text`,
  `.modal__foot`; любой элемент с `data-modal-close` закрывает. X и клик по фону уже работают.
  Свою разметку `.modal`/скрим не делать.
- `FNL.toast('Текст')`, `FNL.copy('текст', 'Скопировано')`, `FNL.esc(str)`.
- Утилиты: `.muted`, `.dim`, `.green`, `.gold`, `.red`, `.norms`, `.num`, `.mt-8…48`, `.mb-8…32`,
  `.hide-mob`, `.only-mob`.

## Ассеты

Клубы (slug → название): `arsenal` Арсенал · `veles` Велес · `volga` Волга · `enisey` Енисей ·
`kamaz` КАМАЗ · `leningradets` Ленинградец · `neftekhimik` Нефтехимик · `nn` Пари Нижний Новгород ·
`rotor` Ротор · `ska` СКА-Хабаровск · `sochi` Сочи · `spartak` Спартак Кострома ·
`tekstilshchik` Текстильщик · `torpedo` Торпедо Москва · `ural` Урал · `ufa` Уфа ·
`chelyabinsk` Челябинск · `shinnik` Шинник. Пути: `assets/clubs/<slug>.webp`.

Игроки (slug → имя, файл в `_content/shirts.json`): poyarkov Поярков Н., lomaev Ломаев И.,
bachinskiy Бачинский М., sheydaev Шейдаев Р., bammatgereev Бамматгереев М., berkovskiy Берковский И.,
kulishev Кулишев А., gorbunov Горбунов И., kalinin Калинин И., kotin Котин Н., korotkov Коротков А.,
lyasov Лясов А., gyurdzhan Гюрджан А., shubin Шубин А., kamenshchikov Каменщиков Д.
Иконки — инлайн-SVG (стиль stroke 1.7–2, `currentColor`), не эмодзи.

## Тексты и данные

- Общий язык: русский, как в старой вёрстке. Не выдумывать другие цифры/даты/названия — брать из
  старых страниц (20.12.2026). Можно сокращать длинные абзацы только если место дублируется.
- Данные зафиксированы на 20.12.2026 (21-й тур). Статус «демо-вёрстка» можно упомянуть в футере
  (уже есть) — страницы должны выглядеть как настоящий продукт.
- Не копировать старые CSS-классы и старую зелёно-градиентную эстетику. Новая система — угловатая,
  чёрно-графитовая, TT Runs, зелёный акцент.

## Проверка (обязательно)

Из `fnl-fantasy/`:

```sh
./tools/sync-fnl.sh                 # синхронизирует pages/ в локальный сервер (8910)
node tools/shot-fnl.js 'http://127.0.0.1:8910/pages/fnl/team.html' /tmp/team.png 1440 900 0 1200
node tools/shot-fnl.js 'http://127.0.0.1:8910/pages/fnl/team.html' /tmp/team-m.png 390 844 1 1200
```

`shot-fnl.js` печатает JSON: `sw` (scrollWidth) должен быть равен `cw` (clientWidth),
`errors: []`. Проверь 320, 360, 390, 768, 1024, 1440 (главное — на 1440 и 390 нет переполнения,
ничего не обрезано, нет ошибок). `full=1` — полный скриншот. Интерактив проверяй в headless
(можно писать свой маленький CDP-скрипт по образцу `tools/shot-fnl.js` / `tools/cdp.js`).
Смотри скриншоты глазами (`read_image`) и доводи вёрстку до аккуратного вида.

## Отчёт в конце

Напиши: какие файлы сделаны, какие состояния/интерактив работают, что проверено (ширины, клики,
консоль), какие есть ограничения. Если что-то не успел — честно перечисли. Не заканчивай, пока
страница не выглядит цельно и не проверена на 1440 и 390.
