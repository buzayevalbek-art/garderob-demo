{
'use strict';
/* ===== Утилиты ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('ru-RU');
const num = n => (n < 0 ? '−' : '') + nf.format(Math.abs(Math.round(n)));
const tg = n => num(n) + '\u00a0₸';
const mln = n => (n < 0 ? '−' : '') + (Math.abs(n) / 1e6).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '\u00a0млн\u00a0₸';
const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + nf.format(Math.abs(Math.round(n))) + '%';
const FMT = { num, tg, mln, pct: sgn, p: n => Math.round(n) + '%', sht: n => num(n) + ' шт' };
const plw = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; };
const GM = 0.54;          // валовая маржа: себестоимость ≈ 46% цены
const TAX = 0.03, COM = 0.017; // упрощёнка и комиссии Kaspi/эквайринг
const PLAN = 36e6;        // план выручки на декабрь
const NOW = new Date(), DEC = NOW.getFullYear() === 2026 && NOW.getMonth() === 11 && NOW.getDate() >= 3;
const TODAY = DEC ? NOW.getDate() : 17, DAYS = 31; // на показе в декабре 2026 — сегодняшнее число
const pad = n => String(n).padStart(2, '0');
const nowHM = () => { const d = new Date(); return DEC ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '15:40'; };
const HOUR = DEC ? (NOW.getHours() < 10 ? '10:00' : NOW.getHours() >= 21 ? '21:00' : nowHM()) : '15:40';
const PART = DEC ? Math.min(1, Math.max(0.12, (NOW.getHours() + NOW.getMinutes() / 60 - 10) / 11)) : 0.62; // магазины 10:00–21:00
const WDF = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const WDA = ['прошлому вс', 'прошлому пн', 'прошлому вт', 'прошлой ср', 'прошлому чт', 'прошлой пт', 'прошлой сб'];
const dowT = new Date(2026, 11, TODAY).getDay(), DAYNAME = WDF[dowT], DTXT = `${TODAY} декабря`, DSH = `${TODAY} дек`, RNG = `1–${TODAY}`;
const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const wd = d => WD[d % 7]; // 1 декабря 2026 — вторник

const I = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  hanger: '<path d="M12 7a2 2 0 1 1 2-2c0 1-2 1.5-2 3v1"/><path d="m12 9-9 7.5A1 1 0 0 0 3.6 18h16.8a1 1 0 0 0 .6-1.5Z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4M12 17h.01"/>',
  swap: '<path d="M16 3h5v5M21 3l-7 7M8 21H3v-5M3 21l7-7"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20v3a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0Z"/>',
  dress: '<path d="M9 2h6l-1 5 5 14H5l5-14-1-5Z"/><path d="M10 7h4"/>',
  coat: '<path d="M8 3 4 6v15h5V11M16 3l4 3v15h-5V11"/><path d="m8 3 4 5 4-5M12 8v13"/>',
  pants: '<path d="M6 2h12l1 20h-5l-2-12-2 12H5Z"/><path d="M6 6h12"/>',
  knit: '<path d="M9 3h6l5 3 2 7-3 1-1-3v10H6V11l-1 3-3-1 2-7Z"/><path d="M9 3a3 3 0 0 0 6 0M6 18h12"/>',
  shirt: '<path d="M8 2 3 5l2 5 2-1v13h10V9l2 1 2-5-5-3"/><path d="m8 2 4 5 4-5M12 7v15"/>',
  tee: '<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
  suit: '<path d="M7 3h10l2 4v14H5V7Z"/><path d="m9 3 3 6 3-6M12 9v12M14.5 14h.01M14.5 17h.01"/>',
  acc: '<path d="M6 8h12l1 13H5Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  shoe: '<path d="M2 17h20v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z"/><path d="M2 17V7h5l2 4 6 2c4 1 7 2 7 4"/><path d="m9 11-1 2M12 12l-1 2"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13.5 8v8M17 8v8"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
  minus: '<path d="M5 12h14"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3.5"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z"/><circle cx="7" cy="7" r="1.5"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  play: '<path d="M7 4.5v15l12.5-7.5Z"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  down: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};
const ic = (n, s = 18) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ===== Демо-данные ===== */
let sd = 20261217;
const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

const LOC = [
  { id: 'p1', n: 'Точка 1', a: 'ул. Абая, 52' },
  { id: 'p2', n: 'Точка 2', a: 'ТРЦ «Арена», 2 этаж' },
  { id: 'p3', n: 'Точка 3', a: 'пр. Сейфуллина, 410' },
  { id: 'wh', n: 'Склад', a: 'Запас и онлайн-заказы' }
];
const PTS = LOC.slice(0, 3);
const locN = id => (LOC.find(l => l.id === id) || { n: 'Онлайн' }).n;
const CH = [{ id: 'p1', n: 'Точка 1', c: 'var(--c1)' }, { id: 'p2', n: 'Точка 2', c: 'var(--c2)' }, { id: 'p3', n: 'Точка 3', c: 'var(--c3)' }, { id: 'on', n: 'Онлайн', c: 'var(--c4)' }];
const AVG = { p1: 14800, p2: 18900, p3: 11600, on: 21500 }; // средний чек

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const CATS = ['Верхняя одежда', 'Костюмы и пиджаки', 'Рубашки', 'Брюки и джинсы', 'Трикотаж', 'Футболки и поло', 'Обувь', 'Аксессуары'];
const CI = { 'Верхняя одежда': 'coat', 'Костюмы и пиджаки': 'suit', 'Рубашки': 'shirt', 'Брюки и джинсы': 'pants', 'Трикотаж': 'knit', 'Футболки и поло': 'tee', 'Обувь': 'shoe', 'Аксессуары': 'acc' };
const SZ = { 'Костюмы и пиджаки': ['46', '48', '50', '52', '54', '56'], 'Брюки и джинсы': ['30', '31', '32', '33', '34', '36'], 'Обувь': ['40', '41', '42', '43', '44', '45'], 'Аксессуары': ['ONE'] };
/* Продавцы: на точке общий компьютер, продавец выбирает себя в каждом чеке, заявке и расходе */
const STAFF = { p1: [['Арман', .55], ['Тимур', .45]], p2: [['Ерлан', .45], ['Нурлан', .35], ['Алия', .2]], p3: [['Данияр', .6], ['Санжар', .4]], on: [['Алия', .5], ['Ерлан', .3], ['Нурлан', .2]] };
const LP = 'p2'; // заявки WhatsApp и Instagram ведёт Точка 2
const SELS = ['p1', 'p2', 'p3'].flatMap(pt => STAFF[pt].map(([n]) => ({ n, pt })));
const staffN = pt => STAFF[pt].map(x => x[0]);
const wOf = (c, n) => (STAFF[c].find(x => x[0] === n) || [0, 0])[1];
const pickSel = (c, x) => { let a = 0; for (const [n, w] of STAFF[c]) { a += w; if (x < a) return n; } return STAFF[c][0][0]; };
const ean = (i, k) => { const b = '4870' + String(1001 + i) + String(k).padStart(2, '0') + '01'; let s = 0; for (let j = 0; j < 12; j++) s += +b[j] * (j % 2 ? 3 : 1); return b + (10 - s % 10) % 10; };
const PR = [
  ['Пальто шерстяное', 'Верхняя одежда', 'Кэмел', '#B98A5A', 38000, 89900],
  ['Пуховик удлинённый', 'Верхняя одежда', 'Чёрный', '#232326', 32000, 74900],
  ['Куртка-бомбер', 'Верхняя одежда', 'Хаки', '#6F6E4C', 16500, 39900],
  ['Парка с капюшоном', 'Верхняя одежда', 'Олива', '#5F6647', 27000, 62900],
  ['Куртка кожаная', 'Верхняя одежда', 'Коричневый', '#5A3B2B', 29500, 69900],
  ['Костюм классический', 'Костюмы и пиджаки', 'Тёмно-синий', '#24304D', 42000, 99900],
  ['Костюм-тройка', 'Костюмы и пиджаки', 'Графит', '#45464B', 51000, 119900],
  ['Пиджак casual', 'Костюмы и пиджаки', 'Бежевый', '#C8B08C', 21000, 49900],
  ['Пиджак твидовый', 'Костюмы и пиджаки', 'Серая ёлочка', '#8A877F', 23500, 54900],
  ['Рубашка оксфорд', 'Рубашки', 'Голубой', '#A9C1DE', 6200, 15900],
  ['Рубашка приталенная', 'Рубашки', 'Белый', '#F7F6F2', 5900, 14900],
  ['Рубашка фланелевая', 'Рубашки', 'Красная клетка', '#9C3B36', 6800, 16900],
  ['Рубашка льняная', 'Рубашки', 'Песочный', '#D9C7A5', 7400, 17900],
  ['Рубашка джинсовая', 'Рубашки', 'Индиго', '#3B4F78', 6900, 16900],
  ['Джинсы slim', 'Брюки и джинсы', 'Тёмно-синий', '#283A5E', 9200, 22900],
  ['Джинсы прямые', 'Брюки и джинсы', 'Голубой', '#8FAED6', 8800, 21900],
  ['Брюки чинос', 'Брюки и джинсы', 'Бежевый', '#CDB592', 7600, 18900],
  ['Брюки классические', 'Брюки и джинсы', 'Чёрный', '#26262A', 8400, 19900],
  ['Брюки карго', 'Брюки и джинсы', 'Хаки', '#7C7A55', 7900, 18900],
  ['Свитер с горлом', 'Трикотаж', 'Молочный', '#EFE7D8', 9800, 23900],
  ['Джемпер мериносовый', 'Трикотаж', 'Тёмно-синий', '#2B3550', 8600, 20900],
  ['Кардиган на пуговицах', 'Трикотаж', 'Серый меланж', '#9E9EA2', 9900, 24900],
  ['Худи оверсайз', 'Трикотаж', 'Чёрный', '#222225', 7200, 17900],
  ['Футболка базовая', 'Футболки и поло', 'Белый', '#FAFAF7', 2400, 6900],
  ['Футболка базовая', 'Футболки и поло', 'Чёрный', '#1F1F22', 2400, 6900],
  ['Поло пике', 'Футболки и поло', 'Тёмно-синий', '#2A3858', 4600, 12900],
  ['Лонгслив', 'Футболки и поло', 'Серый', '#8E8E93', 3100, 8900],
  ['Кроссовки кожаные', 'Обувь', 'Белый', '#F2F1EC', 17500, 42900],
  ['Челси замшевые', 'Обувь', 'Коричневый', '#6B4A33', 21000, 49900],
  ['Дерби классические', 'Обувь', 'Чёрный', '#1E1E20', 19500, 46900],
  ['Лоферы', 'Обувь', 'Тёмно-коричневый', '#4A2F22', 18000, 44900],
  ['Ремень кожаный', 'Аксессуары', 'Чёрный', '#1F1F22', 3200, 8900],
  ['Шарф шерстяной', 'Аксессуары', 'Серый', '#8C8C90', 3600, 9900],
  ['Галстук шёлковый', 'Аксессуары', 'Бордо', '#6E2230', 2800, 7900],
  ['Шапка бини', 'Аксессуары', 'Графит', '#4A4A50', 1900, 5400],
  ['Портмоне кожаное', 'Аксессуары', 'Коньяк', '#9A5B32', 4200, 11900]
].map(([n, cat, col, hex, b, p], i) => {
  const sizes = SZ[cat] || SIZES, one = sizes.length === 1, st = {}, m = p > 40000 ? 0.7 : 1;
  LOC.forEach(l => { st[l.id] = sizes.map((s, k) => Math.round(rnd() * (l.id === 'wh' ? 15 : 6.2) * m * (one ? 2.4 : 0.5 + 0.9 * Math.sin(Math.PI * (k + 0.5) / sizes.length)))); });
  return { i, art: 'MN-' + (1001 + i), n, cat, col, hex, b, p, sizes, st, bc: sizes.map((s, k) => ean(i, k)), sold: Math.max(3, ri(one ? 10 : 6, one ? 44 : 34) - (p > 40000 ? 8 : 0)), nw: i % 7 === 0 };
});
// хиты декабря распродаются быстрее остальных — их пора дозаказывать
[[0, .3], [1, .55], [5, .25], [11, .15], [14, .35], [18, .3], [23, .12], [27, .1], [34, .4]].forEach(([i, f]) => LOC.forEach(l => { PR[i].st[l.id] = PR[i].st[l.id].map(q => Math.round(q * f)); }));
PR[0].st.p2 = [0, 1, 0, 0, 0]; PR[5].st.p1 = [0, 0, 1, 0, 0, 0]; PR[9].st.p3 = [0, 0, 0, 1, 0]; PR[14].st.p2 = [1, 0, 0, 0, 0, 0];
PR[1].sold = 29; PR[14].sold = 44; PR[23].sold = 66; PR[9].sold = 39; PR[27].sold = 26;
const BC = {}; PR.forEach(p => p.bc.forEach((c, k) => { BC[c] = [p.i, p.sizes[k]]; }));

const dark = hex => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 < 140; };
const sum = a => a.reduce((x, y) => x + y, 0);
const qty = (p, l) => sum(p.st[l]);
const qtyAll = p => LOC.reduce((a, l) => a + qty(p, l.id), 0);
const qtyPts = p => PTS.reduce((a, l) => a + qty(p, l.id), 0);
const locQ = l => sum(PR.map(p => qty(p, l)));
const locC = l => sum(PR.map(p => qty(p, l) * p.b));
const locR = l => sum(PR.map(p => qty(p, l) * p.p));
const models = l => PR.filter(p => qty(p, l) > 0).length;
const lowPts = p => PTS.filter(l => qty(p, l.id) <= 1);
const lowList = () => PR.filter(p => lowPts(p).length);
const lowIn = l => l === 'wh' ? PR.filter(p => qty(p, 'wh') === 0).length : PR.filter(p => qty(p, l) <= 1).length;
const cover = p => Math.round(qtyAll(p) / Math.max(p.sold / 30, 0.1));

/* Продажи по дням декабря: точки + онлайн */
const DS = Array.from({ length: TODAY }, (_, k) => {
  const d = k + 1, w = d % 7, f = (w === 5 || w === 6 ? 1.38 : w === 4 ? 1.12 : 1) * (d === 16 ? 1.25 : 1) * (1 + d * 0.012) * (d === TODAY ? PART : 1);
  const o = { d };
  [['p1', 300e3], ['p2', 430e3], ['p3', 210e3], ['on', 175e3]].forEach(([c, b]) => { o[c] = Math.round(b * f * (0.82 + rnd() * 0.36) / 100) * 100; });
  return o;
});
const dayTot = d => CH.reduce((a, c) => a + DS[d - 1][c.id], 0);
const chk = (c, v) => Math.max(0, Math.round(v / AVG[c]));
const dayChk = d => CH.reduce((a, c) => a + chk(c.id, DS[d - 1][c.id]), 0);
const chRev = c => sum(DS.map(x => x[c]));
const decRev = () => CH.reduce((a, c) => a + chRev(c.id), 0);
const decChk = () => sum(DS.map((x, k) => dayChk(k + 1)));
const fcRev = () => decRev() / (TODAY - 1 + PART) * DAYS;

/* История по дням: октябрь, ноябрь и декабрь — для фильтра по датам */
const MNG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MNS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const HIST = (() => {
  let z = 1217; const r = () => { z = z * 16807 % 2147483647; return z / 2147483647; };
  const out = [];
  [[9, 31, 28.9e6], [10, 30, 30.2e6]].forEach(([m, n, tot]) => {
    const a = [];
    for (let d = 1; d <= n; d++) {
      const w = new Date(2026, m, d).getDay(), f = (w === 6 || w === 0 ? 1.38 : w === 5 ? 1.12 : 1) * (1 + d * 0.01);
      const o = { m, d };
      [['p1', 300e3], ['p2', 430e3], ['p3', 210e3], ['on', 175e3]].forEach(([c, b]) => { o[c] = b * f * (0.82 + r() * 0.36); });
      a.push(o);
    }
    const k = tot / sum(a.map(o => o.p1 + o.p2 + o.p3 + o.on));
    a.forEach(o => ['p1', 'p2', 'p3', 'on'].forEach(c => { o[c] = Math.round(o[c] * k / 100) * 100; }));
    out.push(...a);
  });
  return out;
})();
const H0 = HIST.length;                       // индекс 1 декабря
const TI = () => H0 + TODAY - 1;              // индекс сегодняшнего дня
const hd = i => i < H0 ? HIST[i] : DS[i - H0];
const hDate = i => i < H0 ? new Date(2026, HIST[i].m, HIST[i].d) : new Date(2026, 11, i - H0 + 1);
const hTot = i => CH.reduce((a, c) => a + hd(i)[c.id], 0);
const hChk = i => CH.reduce((a, c) => a + chk(c.id, hd(i)[c.id]), 0);
const hWd = i => WD[(hDate(i).getDay() + 6) % 7];
const iso = i => { const t = hDate(i); return `2026-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
const isoI = s => { const [, m, d] = String(s).split('-').map(Number); return m === 12 ? H0 + d - 1 : m === 11 ? 31 + d - 1 : m === 10 ? d - 1 : NaN; };
const dTxt = i => { const t = hDate(i); return `${t.getDate()} ${MNG[t.getMonth()]}`; };
const rngTxt = (a, b) => { if (a === b) return dTxt(a); const x = hDate(a), y = hDate(b); return x.getMonth() === y.getMonth() ? `${x.getDate()}–${y.getDate()} ${MNG[y.getMonth()]}` : `${dTxt(a)} – ${dTxt(b)}`; };
const mStart = i => i >= H0 ? H0 : i >= 31 ? 31 : 0;
const mEnd = i => i >= H0 ? TI() : i >= 31 ? 60 : 30;

/* Периоды: у обзора и у продаж свой выбор */
const PERS = [['today', 'Сегодня'], ['yday', 'Вчера'], ['w7', '7 дней'], ['d30', '30 дней'], ['mon', 'Декабрь'], ['pmon', 'Ноябрь']];
function per(sc) {
  const o = S.pr[sc], k = o.k, t = TI();
  let a = H0, b = t, tt = 'за декабрь';
  if (k === 'today') { a = b = t; tt = 'сегодня'; }
  else if (k === 'yday') { a = b = t - 1; tt = 'вчера'; }
  else if (k === 'w7') { a = t - 6; tt = 'за 7 дней'; }
  else if (k === 'd30') { a = t - 29; tt = 'за 30 дней'; }
  else if (k === 'pmon') { a = 31; b = 60; tt = 'за ноябрь'; }
  else if (k === 'cust') { a = Math.max(0, Math.min(t, o.a)); b = Math.max(a, Math.min(t, o.b)); tt = a === b ? (a === t ? 'сегодня' : `за ${dTxt(a)}`) : 'за период'; }
  const n = b - a + 1, P = { k, a, b, n, t: tt, r: rngTxt(a, b), now: b === t };
  // с чем сравниваем
  if (n === 1) { P.pa = P.pb = a - 7; P.cl = `к ${WDA[hDate(a).getDay()]}`; P.cp = `Прошлый ${hWd(a).toLowerCase()}`; }
  else if (k === 'mon') { P.pa = 31; P.pb = 31 + n - 1; P.cl = 'к ноябрю'; P.cp = `Ноябрь, 1–${n} число`; }
  else if (k === 'pmon') { P.pa = 0; P.pb = 29; P.cl = 'к октябрю'; P.cp = 'Октябрь'; }
  else { P.pa = a - n; P.pb = a - 1; P.cl = `к прошлым ${n} дн`; P.cp = `Прошлые ${n} ${plw(n, 'день', 'дня', 'дней')}`; }
  if (P.pa < 0) P.pa = null;
  P.days = n - (P.now ? 1 - PART : 0);       // сегодняшний день ещё идёт
  return P;
}
function agg(a, b) {
  const o = { rev: 0, ck: 0, n: b - a + 1, by: {} };
  CH.forEach(c => { o.by[c.id] = { v: 0, k: 0 }; });
  for (let i = a; i <= b; i++) CH.forEach(c => { const v = hd(i)[c.id]; o.by[c.id].v += v; o.by[c.id].k += chk(c.id, v); });
  CH.forEach(c => { o.rev += o.by[c.id].v; o.ck += o.by[c.id].k; });
  return o;
}
function prevRev(P) {
  if (P.pa === null) return 0;
  let s = 0; for (let i = P.pa; i <= P.pb; i++) s += hTot(i) * (P.now && i === P.pb ? PART : 1);
  return s;
}
const mOf = i => hDate(i).getMonth();
const dayAd = i => { const m = mOf(i); return m === 11 ? adTot(CR).sp / TODAY : m === 10 ? NOV.ad / 30 : MON[9].ad / 31; };
const dayOx = i => { const m = mOf(i); return m === 11 ? sum(EXP.map(e => e.v)) / TODAY : m === 10 ? sum(NOV.ex) / 30 : MON[9].ox / 31; };
function perMoney(P, rev) {
  let ad = 0, ox = 0;
  for (let i = P.a; i <= P.b; i++) { const f = i === TI() ? PART : 1; ad += dayAd(i) * f; ox += dayOx(i) * f; }
  const share = adTot(paid(CR)).rv / Math.max(1, decRev()), arv = rev * share;
  return { ad, ox, net: rev * (GM - TAX - COM) - ad - ox, arv, romi: ad ? (arv * GM - ad) / ad * 100 : 0 };
}
const money = v => Math.abs(v) >= 1e6 ? mln(v) : tg(v);
const mF = v => Math.abs(v) >= 1e6 ? 'mln' : 'tg';
function base30() { let s = 0; for (let i = TI() - 30; i < TI(); i++) s += hTot(i); return s || 1; }
function pUnits(p, a, b, B) { let s = 0; for (let i = a; i <= b; i++) s += hTot(i); return Math.round(p.sold * s / (B || base30())); }
function perBar(sc) {
  const P = per(sc), k = S.pr[sc].k;
  return `<div class="perb"><span class="plb">${ic('cal', 16)}Период</span><div class="chips">${PERS.map(([id, t]) => chip(k === id, 'per', sc + ':' + id, t)).join('')}${chip(k === 'cust', 'perc', sc, k === 'cust' ? P.r : 'Свой период')}</div><span class="sub">${P.r}${P.n > 1 ? ` · ${P.n} ${plw(P.n, 'день', 'дня', 'дней')}` : `, ${hWd(P.a).toLowerCase()}`}</span></div>`;
}
function perForm(sc) {
  const P = per(sc);
  form('Свой период', 'Выберите даты: можно смотреть с 1 октября по сегодня.', [{ k: 'a', l: 'С какого дня', t: 'date', v: iso(P.a) }, { k: 'b', l: 'По какой день', t: 'date', v: iso(P.b) }], d => {
    let a = isoI(d.a), b = isoI(d.b);
    if (isNaN(a) || isNaN(b)) { toast(`${ic('alert', 16)}Данные есть с 1 октября по сегодня`); return; }
    if (a > b) [a, b] = [b, a];
    S.pr[sc] = { k: 'cust', a: Math.max(0, a), b: Math.min(TI(), b) }; render();
  }, frm => {
    $$('input[type=date]', frm).forEach(x => { x.min = iso(0); x.max = iso(TI()); });
    const sb = $('button[type=submit]', frm); if (sb) sb.innerHTML = `${ic('check', 16)}Показать`;
  });
}
/* Чеки прошлых дней — копии из кассы */
const RCX = {};
function rcDay(i) {
  if (RCX[i]) return RCX[i];
  let z = 7919 + i * 131; const r = () => { z = z * 16807 % 2147483647; return z / 2147483647; };
  let last = NO0 - hChk(TI()); for (let j = i + 1; j < TI(); j++) last -= hChk(j);
  const dt = hDate(i), a = []; let m = 20 * 60 + 55;
  for (let k = 0; k < 8; k++) {
    m -= 6 + Math.floor(r() * 26);
    const c = CH[Math.floor(r() * 4)].id, n = r() < 0.35 ? 2 : 1, items = [];
    for (let q = 0; q < n; q++) { const p = PR[Math.floor(r() * PR.length)]; items.push({ i: p.i, sz: p.sizes[Math.floor(r() * p.sizes.length)], q: 1, pr: p.p }); }
    const rc = { no: last - k, t: `${pad(Math.floor(m / 60))}:${pad(m % 60)}`, c, sel: pickSel(c, r()), items, disc: 0, pay: PAY[Math.floor(r() * (c === 'on' ? 3 : 5))], ph: '', src: '', dt: `${pad(dt.getDate())}.${pad(dt.getMonth() + 1)}.2026` };
    rc.s = rcSum(rc); a.push(rc);
  }
  return (RCX[i] = a);
}
const findRc = no => RC.find(x => x.no === no) || Object.values(RCX).flat().find(x => x.no === no);

/* Чеки сегодня */
const PAY = ['Kaspi QR', 'Kaspi Red', 'Halyk QR', 'Карта', 'Наличные'];
const PACC = { 'Kaspi QR': 'kaspi', 'Kaspi Red': 'kaspi', 'Halyk QR': 'halyk', 'Карта': 'halyk', 'Наличные': 'box' }; // карта — терминал Halyk
const PSH = { shop: { 'Kaspi QR': .5, 'Kaspi Red': .1, 'Halyk QR': .1, 'Карта': .08, 'Наличные': .22 }, on: { 'Kaspi QR': .7, 'Kaspi Red': .15, 'Halyk QR': .15, 'Карта': 0, 'Наличные': 0 } };
const rcSum = r => sum(r.items.map(x => x.q * x.pr)) - (r.disc || 0);
const NO0 = 7052;
const RC = [
  ['15:36', 'p2', [[0, 'L']], 'Kaspi QR'], ['15:21', 'p1', [[19, 'M'], [23, 'L']], 'Kaspi QR'], ['15:12', 'on', [[5, '50']], 'Kaspi QR'], ['14:58', 'p3', [[22, 'XL'], [24, 'L']], 'Наличные'],
  ['14:40', 'p2', [[27, '43'], [31, 'ONE']], 'Карта'], ['14:27', 'p1', [[14, '32']], 'Kaspi Red'], ['14:05', 'p3', [[23, 'M']], 'Kaspi QR'], ['13:48', 'on', [[1, 'XL']], 'Kaspi QR'], ['13:30', 'p2', [[9, 'L'], [16, '33']], 'Kaspi QR']
].map(([t0, c, it, pay], k) => { const m = Math.max(600, +HOUR.slice(0, 2) * 60 + +HOUR.slice(3) - [4, 19, 28, 42, 60, 73, 95, 112, 130][k]), t = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; const r = { no: NO0 - k, t, c, sel: pickSel(c, (k * 37 + 11) % 100 / 100), items: it.map(([i, sz]) => ({ i, sz, q: 1, pr: PR[i].p })), disc: 0, pay, ph: '', src: '' }; r.s = rcSum(r); return r; });
const DB = { no: NO0 };

/* Реклама и сквозная аналитика, декабрь 1–17 */
const CR = [
  { id: 'c1', ch: 'Instagram', f: 'Reels', n: '«Пальто, в котором тепло до −20»', sp: 420000, imp: 612000, clk: 9800, ld: 164, sl: 41, rv: 2870000, on: 1 },
  { id: 'c2', ch: 'Instagram', f: 'Stories', n: '«−20% на весь трикотаж»', sp: 260000, imp: 398000, clk: 6100, ld: 118, sl: 37, rv: 1060000, on: 1 },
  { id: 'c3', ch: 'Instagram', f: 'Карусель', n: '«Образ на корпоратив: костюм + рубашка»', sp: 310000, imp: 455000, clk: 7400, ld: 96, sl: 22, rv: 1240000, on: 1 },
  { id: 'c4', ch: 'TikTok', f: 'Видео', n: '«Примерка костюма в Точке 2»', sp: 280000, imp: 980000, clk: 11200, ld: 142, sl: 24, rv: 720000, on: 1 },
  { id: 'c5', ch: 'TikTok', f: 'Видео', n: '«Образ дня»', sp: 190000, imp: 720000, clk: 5600, ld: 61, sl: 6, rv: 150000, on: 1 },
  { id: 'c6', ch: 'Facebook', f: 'Ретаргет', n: '«Вы смотрели — вернитесь»', sp: 120000, imp: 210000, clk: 2900, ld: 38, sl: 14, rv: 540000, on: 1 },
  { id: 'c7', ch: '2ГИС', f: 'Карточки', n: '«Три магазина на карте»', sp: 90000, imp: 64000, clk: 3100, ld: 74, sl: 19, rv: 610000, on: 1 },
  { id: 'c8', ch: 'Блогеры', f: 'Stories', n: '«Обзор у городского блогера»', sp: 350000, imp: 260000, clk: 4300, ld: 88, sl: 13, rv: 470000, on: 1 },
  { id: 'c9', ch: 'Сарафан', f: '', n: 'Постоянные и по рекомендации', sp: 0, imp: 0, clk: 0, ld: 57, sl: 31, rv: 1150000, on: 1 }
];
const CHS = ['Instagram', 'TikTok', 'Facebook', '2ГИС', 'Блогеры', 'Сарафан'];
const CHC = { Instagram: 'var(--c1)', TikTok: 'var(--c2)', Facebook: 'var(--c3)', '2ГИС': 'var(--c4)', 'Блогеры': 'var(--mute)', 'Сарафан': 'var(--card2)' };
const crBy = id => CR.find(c => c.id === id);
const paid = l => l.filter(c => c.sp > 0);
const adTot = l => l.reduce((a, c) => { a.sp += c.sp; a.ld += c.ld; a.sl += c.sl; a.rv += c.rv; a.clk += c.clk; a.imp += c.imp; return a; }, { sp: 0, ld: 0, sl: 0, rv: 0, clk: 0, imp: 0 });
const romi = c => c.sp ? (c.rv * GM - c.sp) / c.sp * 100 : null;
const status = r => r === null ? ['Бесплатно', 'info'] : r >= 100 ? ['Окупается', 'good'] : r >= 0 ? ['На грани', 'warn'] : ['Не окупается', 'bad'];
const srcName = id => { const c = crBy(id); return c ? (c.f ? `${c.ch} · ${c.f}` : c.ch) : 'Пришёл сам'; };

/* Заявки (CRM) */
const STAGES = ['Новая', 'В работе', 'Ждём оплату', 'Доставка', 'Выполнена', 'Отказ'];
const NEXT = ['Взять в работу', 'Выставить счёт', 'Оплачено', 'Доставлено'];
const STC = ['info', 'warn', 'warn', 'info', 'good', 'bad'];
const LD = [
  ['Арман С.', '+7 701 482 19 07', 'c1', 0, 'L', 0, '3 мин', 'WhatsApp', 'Доставка'],
  ['Данияр К.', '+7 747 210 55 31', 'c4', 5, '50', 0, '9 мин', 'Direct', 'Точка 2'],
  ['Ерлан М.', '+7 705 913 08 44', 'c2', 19, 'M', 0, '18 мин', 'Direct', 'Доставка'],
  ['Айгерим Т.', '+7 778 330 61 12', 'c7', 31, 'ONE', 0, '26 мин', 'Звонок', 'Точка 1'],
  ['Тимур А.', '+7 700 145 72 90', 'c3', 6, '52', 1, '40 мин', 'WhatsApp', 'Доставка'],
  ['Нурлан Ж.', '+7 702 664 13 27', 'c1', 1, 'XL', 1, '1 ч', 'Direct', 'Точка 2'],
  ['Бауыржан О.', '+7 776 508 90 03', 'c6', 28, '43', 1, '2 ч', 'WhatsApp', 'Доставка'],
  ['Мадина М.', '+7 707 281 46 65', 'c8', 33, 'ONE', 1, '3 ч', 'Direct', 'Доставка'],
  ['Руслан Б.', '+7 701 902 37 18', 'c1', 0, 'M', 2, '4 ч', 'WhatsApp', 'Доставка'],
  ['Алихан Е.', '+7 747 655 20 49', 'c3', 7, '50', 2, '5 ч', 'Direct', 'Точка 1'],
  ['Санжар Н.', '+7 705 371 84 26', 'c2', 20, 'L', 2, 'вчера', 'WhatsApp', 'Доставка'],
  ['Серик С.', '+7 700 812 63 50', 'c9', 5, '52', 3, 'вчера', 'Звонок', 'Доставка'],
  ['Аскар А.', '+7 778 249 17 81', 'c1', 4, 'L', 3, 'вчера', 'Direct', 'Доставка'],
  ['Дамир И.', '+7 702 590 33 64', 'c4', 14, '32', 3, '15 дек', 'WhatsApp', 'Доставка'],
  ['Ержан К.', '+7 701 336 70 95', 'c2', 21, 'XL', 4, '15 дек', 'Direct', 'Доставка'],
  ['Кайрат Т.', '+7 747 118 92 40', 'c7', 29, '42', 4, '14 дек', 'Звонок', 'Точка 3'],
  ['Максат Ш.', '+7 705 470 28 13', 'c5', 24, 'S', 5, '14 дек', 'Direct', 'Доставка', 'Нет его размера'],
  ['Олжас Б.', '+7 776 904 55 72', 'c8', 3, 'L', 5, '13 дек', 'WhatsApp', 'Доставка', 'Дорого']
].map(([n, ph, src, it, sz, st, t, via, to, why], k) => ({ id: k + 1, n, ph, src, it, sz, st, t, via, to, why, mgr: st === 0 ? '' : ['Алия', 'Ерлан', 'Нурлан', 'Алия'][k % 4] }));
const ldSum = l => PR[l.it].p;

/* Движение товара и закуп */
const MV = [
  { d: DSH, fr: 'wh', to: 'p2', it: 0, sz: 'M', q: 3 },
  { d: DSH, fr: 'p3', to: 'p1', it: 5, sz: '50', q: 1 },
  { d: '16 дек', fr: 'wh', to: 'p1', it: 19, sz: 'L', q: 4 },
  { d: '16 дек', fr: 'wh', to: 'p3', it: 23, sz: 'M', q: 6 },
  { d: '15 дек', fr: 'p2', to: 'wh', it: 4, sz: 'XXL', q: 2 }
];
const PU = [
  { d: '14 дек', s: 'Фабрика, Гуанчжоу', n: 'Зима: пальто, пуховики, парки', q: 180, sm: 4850000, pd: 4850000, st: 'Принят на склад' },
  { d: '12 дек', s: 'Поставщик, Стамбул', n: 'Трикотаж и рубашки', q: 240, sm: 2960000, pd: 1500000, st: 'В пути' },
  { d: '9 дек', s: 'Цех, Бишкек', n: 'Джинсы, чинос, карго', q: 310, sm: 2140000, pd: 2140000, st: 'Принят на склад' },
  { d: '5 дек', s: 'Поставщик, Стамбул', n: 'Обувь: челси, дерби, лоферы', q: 90, sm: 1690000, pd: 1390000, st: 'Принят, долг' },
  { d: '2 дек', s: 'Местный цех', n: 'Ремни, галстуки, шапки, шарфы', q: 220, sm: 690000, pd: 690000, st: 'Принят на склад' }
];

/* Управленческий учёт: расходы декабря (начислено за 1–17) и ноябрь */
const EXP = [
  { k: 'Аренда · Точка 1', g: 'Аренда', v: 600000, l: 'p1' }, { k: 'Аренда · Точка 2', g: 'Аренда', v: 1260000, l: 'p2' }, { k: 'Аренда · Точка 3', g: 'Аренда', v: 330000, l: 'p3' },
  { k: 'Зарплаты продавцов', g: 'Зарплаты', v: 1450000 }, { k: 'Зарплаты офиса и онлайна', g: 'Зарплаты', v: 660000 },
  { k: 'Коммунальные и интернет', g: 'Прочие', v: 170000 }, { k: 'Доставка и такси', g: 'Прочие', v: 260000 }, { k: 'Упаковка и пакеты', g: 'Прочие', v: 95000 }, { k: 'Прочее', g: 'Прочие', v: 120000 }
];
const NOV = { rev: 30200000, ad: 1940000, ex: [1100000, 2300000, 600000, 2650000, 1200000, 300000, 410000, 150000, 220000] };
const MON = [['Янв', 21.4, 1.3, 7.9], ['Фев', 19.6, 1.2, 7.8], ['Мар', 24.8, 1.6, 8.1], ['Апр', 24.1, 1.7, 8.2], ['Май', 22.6, 1.6, 8.2], ['Июн', 20.4, 1.4, 8.0], ['Июл', 19.9, 1.3, 7.9], ['Авг', 23.8, 1.6, 8.2], ['Сен', 26.4, 1.8, 8.4], ['Окт', 28.9, 1.9, 8.6], ['Ноя', 30.2, 1.94, 8.63]]
  .map(([m, r, a, o]) => ({ m, rev: r * 1e6, ad: a * 1e6, ox: o * 1e6 }));
const monProfit = m => m.rev * (GM - TAX - COM) - m.ad - m.ox;
const decMon = () => ({ m: 'Дек', rev: decRev(), ad: adTot(CR).sp, ox: sum(EXP.map(e => e.v)) });
const months = () => [...MON, decMon()];
function pnl(rev, ad, ex) {
  const cogs = rev * (1 - GM), gross = rev - cogs, tax = rev * TAX, com = rev * COM;
  const rent = ex.slice(0, 3), sal = ex.slice(3, 5), oth = ex.slice(5);
  const net = gross - sum(ex) - ad - tax - com;
  return { rev, cogs, gross, rent, sal, oth, ad, tax, com, net, opex: sum(ex) + ad + tax + com };
}
const plDec = () => pnl(decRev(), adTot(CR).sp, EXP.map(e => e.v));
const plNov = () => pnl(NOV.rev, NOV.ad, NOV.ex);
/* База клиентов: скидка по уровню и бонусы с покупок */
const LVL = [{ n: 'Новый', d: 0, from: 0 }, { n: 'Серебро', d: 5, from: 150000 }, { n: 'Золото', d: 10, from: 400000 }];
const BON = 0.02, BMAX = 0.3; // 2% бонусами с каждой покупки, списать можно до 30% чека
const dg = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 11 && d[0] === '8' ? '7' + d.slice(1) : d.length === 10 ? '7' + d : d; };
const fmtPh = d => `+7 ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9, 11)}`;
const lvlOf = c => [...LVL].reverse().find(l => c.sp >= l.from);
const CL = [
  ['Айдар Нурланов', '+7 701 220 45 18', 684000, 14, '14 дек', 'c1'], ['Тимур Ахметов', '+7 700 145 72 90', 412500, 9, '16 дек', 'c3'], ['Руслан Беков', '+7 701 902 37 18', 356800, 8, '10 дек', 'c1'],
  ['Бауыржан Оспанов', '+7 776 508 90 03', 298400, 7, '15 дек', 'c6'], ['Ерлан Мусин', '+7 705 913 08 44', 241900, 6, '2 дек', 'c2'], ['Аскар Алиев', '+7 778 249 17 81', 187300, 5, '16 дек', 'c1'],
  ['Дамир Исаев', '+7 702 590 33 64', 164000, 4, '15 дек', 'c4'], ['Серик Сапаров', '+7 700 812 63 50', 129700, 3, '28 ноя', ''], ['Нурлан Жумабаев', '+7 702 664 13 27', 98600, 3, '11 дек', 'c1'],
  ['Алихан Ермеков', '+7 747 655 20 49', 74900, 2, '9 дек', 'c3'], ['Кайрат Токаев', '+7 747 118 92 40', 58400, 2, '14 дек', 'c7'], ['Мадина Мухтарова', '+7 707 281 46 65', 42900, 1, '12 дек', 'c8'],
  ['Арман Сейтов', '+7 701 482 19 07', 34900, 1, '30 ноя', 'c1'], ['Санжар Нуров', '+7 705 371 84 26', 22900, 1, '16 дек', 'c2'], ['Жандос Кемелов', '+7 777 430 11 92', 0, 0, '—', 'c5']
].map(([n, ph, sp, vs, last, src], k) => ({ id: k + 1, n, ph, sp, vs, last, src, bn: Math.round(sp * BON * (0.35 + (k % 4) * 0.12) / 10) * 10 }));
const ACC0 = { kaspi: 3410000, halyk: 5280000 };  // на расчётных счетах утром
const BOX0 = { p1: 30000, p2: 40000, p3: 25000 };   // размен в кассе утром, остальное забрали вчера вечером
/* Сегодняшние новые чеки и возвраты поверх исходных данных дня */
function live() {
  const ch = {}, sel = {}, pay = {};
  CH.forEach(c => { ch[c.id] = 0; pay[c.id] = {}; PAY.forEach(p => { pay[c.id][p] = 0; }); });
  RC.forEach(r => {
    const f = r.nw && !r.ret ? 1 : !r.nw && r.ret ? -1 : 0; if (!f) return;
    ch[r.c] += f * r.s; pay[r.c][r.pay] = (pay[r.c][r.pay] || 0) + f * r.s;
    const o = sel[r.sel] || (sel[r.sel] = { shop: 0, on: 0, k: 0, ko: 0 }), on = r.c === 'on';
    o[on ? 'on' : 'shop'] += f * r.s; o[on ? 'ko' : 'k'] += f;
  });
  return { ch, sel, pay };
}
/* Продажи каждого продавца за период */
function selStats(a, b) {
  const A = agg(a, b), L = a <= TI() && b >= TI() ? live() : { ch: {}, sel: {} };
  const base = c => A.by[c].v - (L.ch[c] || 0);
  return SELS.map(({ n, pt }) => {
    const ls = L.sel[n] || { shop: 0, on: 0, k: 0, ko: 0 };
    const r1 = v => Math.round(v / 100) * 100, shop = Math.max(0, r1(base(pt) * wOf(pt, n)) + ls.shop), on = Math.max(0, r1(base('on') * wOf('on', n)) + ls.on);
    return { n, pt, shop, on, v: shop + on, k: Math.max(0, Math.round((A.by[pt].k - chk(pt, L.ch[pt] || 0)) * wOf(pt, n)) + ls.k), ko: Math.max(0, Math.round(chk('on', base('on')) * wOf('on', n)) + ls.ko) };
  }).sort((x, y) => y.v - x.v);
}
function payToday() {
  const t = TI(), L = live(), o = {};
  CH.forEach(c => { const b = hd(t)[c.id] - L.ch[c.id], sh = PSH[c.id === 'on' ? 'on' : 'shop']; o[c.id] = {}; PAY.forEach(p => { o[c.id][p] = Math.max(0, Math.round(b * sh[p] / 100) * 100 + (L.pay[c.id][p] || 0)); }); });
  return o;
}
function cashNow() {
  const P = payToday(), xp = xpDay(TI()), box = {};
  PTS.forEach(l => { const cs = P[l.id]['Наличные'], ex = sum(xp.filter(x => x.pt === l.id).map(x => x.s)), ic2 = INC.filter(x => x.pt === l.id), inc = sum(ic2.map(x => x.s)), df = sum(ic2.map(x => x.diff)); box[l.id] = { st: BOX0[l.id], in: cs, ex, inc, df, now: BOX0[l.id] + cs - ex + df - inc }; });
  const acc = a => sum(CH.map(c => sum(PAY.filter(p => PACC[p] === a).map(p => P[c.id][p]))));
  const dep = sum(INC.filter(x => x.to === 'bank').map(x => x.s)), kin = acc('kaspi'), hin = acc('halyk') + dep, bx = sum(PTS.map(l => box[l.id].now));
  return { P, box, kin, hin, dep, bx, kaspi: ACC0.kaspi + kin, halyk: ACC0.halyk + hin, all: ACC0.kaspi + kin + ACC0.halyk + hin + bx };
}
/* Расходы продавцов из кассы: вода, еда, такси */
/* Инкассация: сдача наличных из кассы точки */
const INCTO = { bank: 'Инкассатор Halyk → на счёт', own: 'Забрал владелец', safe: 'В сейф на складе' };
const INC = []; // сегодня
const INCX = {};
function incDay(i) {
  if (i === TI()) return INC;
  if (INCX[i]) return INCX[i];
  let z = 7177 + i * 61; const r = () => { z = z * 16807 % 2147483647; return z / 2147483647; }; r(); r(); r();
  return (INCX[i] = PTS.map(l => {
    const cs = Math.round(hd(i)[l.id] * PSH.shop['Наличные'] / 100) * 100, ex = sum(xpDay(i).filter(x => x.pt === l.id).map(x => x.s)), sys = BOX0[l.id] + cs - ex;
    const q = r(), diff = q < .12 ? -Math.round((300 + r() * 1700) / 100) * 100 : q < .16 ? 500 : 0, fact = sys + diff;
    return { pt: l.id, t: hm(1255 + Math.floor(r() * 25)), who: pickSel(l.id, r()), to: r() < .75 ? 'bank' : 'own', sys, fact, diff, s: fact - BOX0[l.id] };
  }));
}
const incRange = (a, b) => { const o = []; for (let i = b; i >= a; i--) incDay(i).forEach(x => o.push({ ...x, d: i })); return o; };
const incLi = x => `<div class="li"><span class="ico ${x.diff < 0 ? 'bad' : 'good'}">${ic('coins', 18)}</span><div class="tx"><b>${locN(x.pt)} · сдал ${esc(x.who)} · ${esc(INCTO[x.to])}</b><span>${x.d == null || x.d === TI() ? 'сегодня' : dTxt(x.d)}, ${x.t} · по системе ${tg(x.sys)}, пересчитали ${tg(x.fact)}${x.diff ? ` · <b class="${x.diff < 0 ? 'bad-t' : 'good-t'}">${x.diff < 0 ? 'недостача' : 'излишек'} ${tg(Math.abs(x.diff))}</b>` : ' · сошлось'}</span></div><div class="am">${tg(x.s)}</div></div>`;
function collectForm() {
  const b = cashNow().box[S.pt], ns = staffN(S.pt);
  form('Инкассация', `Касса «${locN(S.pt)}». По системе сейчас в кассе <b>${tg(b.now)}</b>. Пересчитайте наличные, оставьте размен — остальное сдаётся. Владелец увидит сумму и расхождение.`, [
    { k: 'who', l: 'Кто сдаёт', t: 'select', o: ns, v: S.sid || ns[0] },
    { k: 'to', l: 'Кому сдали', t: 'select', o: Object.entries(INCTO) },
    { k: 'fact', l: 'Пересчитали в кассе, ₸', t: 'number', req: 1, v: b.now },
    { k: 'keep', l: 'Оставили на размен, ₸', t: 'number', req: 1, v: BOX0[S.pt] }
  ], d => {
    const fact = Math.max(0, Math.round(+d.fact || 0)), keep = Math.min(fact, Math.max(0, Math.round(+d.keep || 0))), s = fact - keep, diff = fact - b.now;
    if (!s) { toast(`${ic('alert', 16)}Сдавать нечего — в кассе только размен`); return; }
    INC.unshift({ pt: S.pt, t: nowHM(), who: d.who, to: d.to, sys: b.now, fact, diff, s });
    ev('sel', d.who, `сдал инкассацию ${tg(s)} · ${INCTO[d.to]}`); render();
    toast(diff ? `${ic('alert', 16)}Сдано ${tg(s)}. ${diff < 0 ? 'Недостача' : 'Излишек'} ${tg(Math.abs(diff))} — владелец увидит` : `${ic('check', 16)}Сдано ${tg(s)}, всё сошлось. В кассе размен ${tg(keep)}`);
  });
}
/* ===== Инвентаризация: слепой пересчёт товара ===== */
function invRec(loc, who, d, t, cat, sh, ex, fact) {
  const q = a => sum(a.map(x => x[2])), m = (a, f) => sum(a.map(x => x[2] * f(PR[x[0]])));
  const shQ = q(sh), exQ = q(ex);
  return { loc, who, d, t, cat, sh, ex, fact, sys: fact + shQ - exQ, shQ, exQ, shS: m(sh, p => p.p), shB: m(sh, p => p.b), exS: m(ex, p => p.p) };
}
const invCatQty = (loc, cat) => sum(PR.filter(p => cat === 'Все' || p.cat === cat).map(p => qty(p, loc)));
const pk = (i, k) => { const p = PR[i % PR.length]; return [p.i, k % p.sizes.length]; };
const INVH = [
  invRec('p1', 'Арман', TI() - 3, '21:35', 'Все', [[...pk(5, 1), 1], [...pk(17, 2), 1]], [], invCatQty('p1', 'Все')),
  invRec('wh', 'Бекзат', TI() - 6, '18:10', 'Все', [], [], invCatQty('wh', 'Все')),
  invRec('p3', 'Данияр', TI() - 9, '09:20', PR[11 % PR.length].cat, [[...pk(11, 1), 1]], [[...pk(11, 0), 1]], invCatQty('p3', PR[11 % PR.length].cat)),
  invRec('p2', 'Алия', TI() - 12, '21:50', 'Все', [[...pk(9, 0), 1]], [], invCatQty('p2', 'Все'))
];
const invLoc = () => S.role === 'wh' ? 'wh' : S.pt;
const invScope = iv => PR.filter(p => (iv.cat === 'Все' || p.cat === iv.cat) && (qty(p, iv.loc) > 0 || p.sizes.some((_, k) => iv.cnt[p.i + '|' + k])));
const invSzTxt = a => a.map(x => `${esc(PR[x[0]].n)} ${PR[x[0]].sizes[x[1]]}${x[2] > 1 ? ' × ' + x[2] : ''}`).join(', ');
const invLi = h => `<div class="li"><span class="ico ${h.shQ ? 'bad' : 'good'}">${ic('clip', 18)}</span><div class="tx"><b>${locN(h.loc)} · ${h.cat === 'Все' ? (h.loc === 'wh' ? 'весь склад' : 'вся точка') : esc(h.cat)} · считал ${esc(h.who)}</b><span>${h.d === TI() ? 'сегодня' : dTxt(h.d)}, ${h.t} · по системе ${h.sys} шт, посчитали ${h.fact} шт${h.shQ ? ` · <b class="bad-t">недостача: ${invSzTxt(h.sh)}</b>` : ''}${h.exQ ? ` · <span class="good-t">излишек: ${invSzTxt(h.ex)}</span>` : ''}${!h.shQ && !h.exQ ? ' · всё сошлось' : ''}</span></div><div class="am${h.shQ ? ' bad-t' : ''}">${h.shQ ? '−' + tg(h.shS) : 'сошлось'}</div></div>`;
function invRows(iv) {
  const f = invScope(iv).filter(p => hit(p, S.ivq || ''));
  return f.map(p => { const t = sum(p.sizes.map((_, k) => iv.cnt[p.i + '|' + k] || 0)); return `<tr class="${S.ivf === p.i ? 'flash' : ''}"><td>${prd(p)}</td><td><div class="szr">${p.sizes.map((z, k) => { const c = iv.cnt[p.i + '|' + k] || 0; return `<button class="sz${c ? ' on' : ''}" data-act="ivp" data-arg="${p.i}|${k}" aria-label="${esc(p.n)}, размер ${z}: посчитано ${c}. Добавить 1">${z} <b>${c}</b></button>`; }).join('')}</div></td><td class="r"><b>${t}</b> шт</td><td class="r">${t ? `<button class="mini" data-act="ivz" data-arg="${p.i}">Обнулить</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="4" class="sub">Ничего не нашли</td></tr>';
}
function invActive(iv) {
  const ps = invScope(iv), cn = sum(Object.values(iv.cnt)), done = ps.filter(p => p.sizes.some((_, k) => iv.cnt[p.i + '|' + k])).length;
  return `<div class="ph"><div><h1>Пересчёт · ${locN(iv.loc)}</h1><p>Считает ${esc(iv.who)} · ${iv.cat === 'Все' ? 'весь товар' : esc(iv.cat)}. Пересчёт слепой: сколько вещей должно быть, система покажет только в конце — так честнее.</p></div>
    <div class="pa"><button class="btn ghost" data-act="ivx">Отменить</button><button class="btn" data-act="ivf">${ic('check', 16)}Завершить пересчёт</button></div></div>
    <div class="card ivp"><div class="ivn"><b>${cn}</b><span>${plw(cn, 'вещь посчитана', 'вещи посчитано', 'вещей посчитано')}</span></div><div class="ivn"><b>${done} из ${ps.length}</b><span>моделей отмечено</span></div>
      <label class="inp ivs">${ic('scan', 16)}<input id="iq" placeholder="Сканируйте бирку или введите название" value="${esc(S.ivq || '')}" autocomplete="off" aria-label="Скан бирки или поиск модели"></label></div>
    <div class="card"><div class="scroll"><table class="tbl ivt"><thead><tr><th>Модель</th><th>Посчитано по размерам — нажмите размер, чтобы добавить 1</th><th class="r">Всего</th><th></th></tr></thead><tbody id="ivb">${invRows(iv)}</tbody></table></div></div>`;
}
function ivStart() {
  const L = invLoc(), ns = S.role === 'wh' ? [WHN] : staffN(L);
  form('Начать пересчёт', `${locN(L)}. Выберите, кто считает и что: весь товар или одну категорию. Пока идёт пересчёт, лучше не продавать вещи из этой категории.`, [
    { k: 'who', l: 'Кто считает', t: 'select', o: ns, v: S.sid || ns[0] },
    { k: 'cat', l: 'Что считаем', t: 'select', o: [['Все', L === 'wh' ? 'Весь склад' : 'Всю точку'], ...CATS.filter(c => PR.some(p => p.cat === c && qty(p, L) > 0))] }
  ], d => { S.iv = { loc: L, who: d.who, cat: d.cat, cnt: {}, t: nowHM() }; S.ivq = ''; S.ivf = null; render(); toast(`${ic('clip', 16)}Пересчёт начат: сканируйте бирки или нажимайте размеры`); });
}
function ivAdd(i, k) {
  const iv = S.iv; if (!iv) return; const p = PR[i];
  if (iv.cat !== 'Все' && p.cat !== iv.cat) { toast(`${ic('alert', 16)}${esc(p.n)} — не из категории «${esc(iv.cat)}». Отложите и посчитайте отдельно`); return; }
  iv.cnt[i + '|' + k] = (iv.cnt[i + '|' + k] || 0) + 1; S.ivf = i; render();
}
function invRes(iv) {
  const ps = invScope(iv), sh = [], ex = []; let sys = 0, fact = 0;
  ps.forEach(p => p.sizes.forEach((z, k) => { const a = p.st[iv.loc][k], c = iv.cnt[p.i + '|' + k] || 0; sys += a; fact += c; if (c < a) sh.push([p.i, k, a - c]); if (c > a) ex.push([p.i, k, c - a]); }));
  return { ps, sys, fact, sh, ex, un: ps.filter(p => !p.sizes.some((_, k) => iv.cnt[p.i + '|' + k])) };
}
function ivFinish() {
  const iv = S.iv; if (!iv) return; const r = invRes(iv), h = invRec(iv.loc, iv.who, TI(), nowHM(), iv.cat, r.sh, r.ex, r.fact);
  const ln = (a, cls, sg) => a.map(x => { const p = PR[x[0]]; return `<div class="li">${sw(p)}<div class="tx"><b>${esc(p.n)} · ${p.sizes[x[1]]}</b><span>${p.art} · по системе ${p.st[iv.loc][x[1]]}, посчитали ${iv.cnt[p.i + '|' + x[1]] || 0}</span></div><div class="am ${cls}">${sg}${x[2]} шт · ${tg(x[2] * p.p)}</div></div>`; }).join('');
  sheet('Итог пересчёта', `${locN(iv.loc)} · ${iv.cat === 'Все' ? 'весь товар' : esc(iv.cat)} · считал ${esc(iv.who)}`, `
    <div class="ivsum"><div><small>По системе</small><b>${h.sys} шт</b></div><div><small>Посчитали</small><b>${h.fact} шт</b></div><div class="${h.shQ ? 'bad' : ''}"><small>Недостача</small><b>${h.shQ} шт</b><span>${tg(h.shS)} · закуп ${tg(h.shB)}</span></div><div class="${h.exQ ? 'good' : ''}"><small>Излишек</small><b>${h.exQ} шт</b><span>${tg(h.exS)}</span></div></div>
    ${r.un.length ? `<div class="card how warnc"><span class="ico warn">${ic('alert', 18)}</span><div class="tx"><b>Не отмечено ${r.un.length} ${plw(r.un.length, 'модель', 'модели', 'моделей')}</b><span>Они считаются как 0 штук. Если вы их не нашли — проведите, если забыли посчитать — вернитесь к пересчёту.</span></div></div>` : ''}
    <div class="ivl">${h.shQ ? `<h4>Недостача — проверьте примерочные, склад и отложенные вещи</h4>${ln(r.sh, 'bad-t', '−')}` : ''}${h.exQ ? `<h4>Излишек — вещь есть, а в системе её нет</h4>${ln(r.ex, 'good-t', '+')}` : ''}${!h.shQ && !h.exQ ? '<div class="li"><span class="ico good">' + ic('check', 18) + '</span><div class="tx"><b>Всё сошлось</b><span>Остатки в системе совпадают с полкой</span></div></div>' : ''}</div>
    <div class="fa"><button class="btn ghost" data-act="close">Вернуться к пересчёту</button><button class="btn" data-act="iva">${ic('check', 16)}Провести и исправить остатки</button></div>`);
}
function ivApply() {
  const iv = S.iv; if (!iv) return; const r = invRes(iv), h = invRec(iv.loc, iv.who, TI(), nowHM(), iv.cat, r.sh, r.ex, r.fact);
  r.ps.forEach(p => p.sizes.forEach((z, k) => { p.st[iv.loc][k] = iv.cnt[p.i + '|' + k] || 0; }));
  INVH.unshift(h); ev(S.role === 'wh' ? 'wh' : 'sel', iv.who, `провёл инвентаризацию: ${h.shQ ? 'недостача ' + h.shQ + ' шт на ' + tg(h.shS) : 'всё сошлось'}`);
  S.iv = null; S.ivq = ''; closeM(); render();
  toast(h.shQ || h.exQ ? `${ic('alert', 16)}Остатки исправлены. Недостача ${h.shQ} шт на ${tg(h.shS)} — владелец увидит` : `${ic('check', 16)}Всё сошлось, остатки подтверждены`);
}

/* ===== Анализ товара: хиты, ходовые, медленные, неликвид ===== */
const AGE = p => 14 + (p.i * 37 + 11) % 150;   // дней с прихода партии (демо)
const ABG = [['Хит', 'good'], ['Ходовой', 'info'], ['Медленный', 'warn'], ['Неликвид', 'bad']];
function abcAll() {
  const rs = PR.map(p => { const tot = qtyAll(p), pace = p.sold / 30; return { p, rv: p.sold * p.p, pr: p.sold * (p.p - p.b), tot, pace, days: pace ? Math.round(tot / pace) : 999, mk: Math.round((p.p - p.b) / p.b * 100), age: AGE(p), fr: tot * p.b }; }).sort((a, b) => b.rv - a.rv);
  const all = sum(rs.map(r => r.rv)); let c = 0;
  rs.forEach(r => { const st = c / all; c += r.rv; r.g = r.days > 150 && r.age > 75 ? 3 : st < .5 ? 0 : st < .85 ? 1 : 2; });
  return rs;
}
function abcDo(r) {
  if (r.g === 3) return r.p.mkd ? '<span class="sub">Уценено −20% · перепечатать ценники</span>' : `<button class="mini acc" data-act="mkd" data-arg="${r.p.i}">Уценить на 20%</button>`;
  const q = reo(r.p).q;
  if (r.g === 2) return '<span class="sub">Не дозаказывать · выставить на видное место</span>';
  return q ? `<button class="mini${r.g === 0 ? ' acc' : ''}" data-act="go" data-arg="reorder">Дозаказать ${q} шт</button>` : '<span class="sub">Держать в наличии</span>';
}
const hbars = (a, v, f) => { const m = Math.max(...a.map(v), 1); return `<div class="hb">${a.map((r, i) => `<div class="hr"><span class="n" title="${esc(r.p.n)}">${esc(r.p.n)}</span><div class="trk"><i style="width:${Math.max(3, v(r) / m * 100)}%;--d:${i}"></i></div><span class="va">${f(v(r))}</span></div>`).join('')}</div>`; };

const XPN = { 'Вода и еда': ['Обед', 'Вода и чай', 'Кофе и перекус'], 'Такси': ['Такси до склада', 'Такси — отвезти заказ', 'Такси домой после закрытия'], 'Хозтовары': ['Средство для стёкол', 'Мусорные пакеты'], 'Пакеты и упаковка': ['Пакеты', 'Скотч и бирки'], 'Другое': ['Мелочи'] };
const XPX = {};
function xpDay(i) {
  if (i === TI()) return XP;
  if (XPX[i]) return XPX[i];
  let z = 3571 + i * 97; const r = () => { z = z * 16807 % 2147483647; return z / 2147483647; };
  const a = [];
  PTS.forEach(l => {
    const n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const q = r(), cat = q < .55 ? 'Вода и еда' : q < .85 ? 'Такси' : q < .95 ? 'Хозтовары' : 'Пакеты и упаковка';
      const s = Math.round((cat === 'Вода и еда' ? 1500 + r() * 3500 : cat === 'Такси' ? 1200 + r() * 2800 : 2500 + r() * 6000) / 100) * 100;
      a.push({ pt: l.id, who: pickSel(l.id, r()), cat, s, x: XPN[cat][Math.floor(r() * XPN[cat].length)], t: hm(600 + Math.floor(r() * 600)) });
    }
  });
  return (XPX[i] = a.sort((x, y) => y.t.localeCompare(x.t)));
}
const xpRange = (a, b) => { const o = []; for (let i = b; i >= a; i--) xpDay(i).forEach(x => o.push({ ...x, d: i })); return o; };
const xpLi = x => { const tx = x.cat === 'Такси', fd = x.cat === 'Вода и еда'; return `<div class="li"><span class="ico ${tx ? 'info' : fd ? 'good' : 'warn'}">${ic(tx ? 'truck' : fd ? 'bag' : 'box', 18)}</span><div class="tx"><b>${esc(x.x || x.cat)}</b><span>${x.x ? esc(x.cat) + ' · ' : ''}${esc(x.who)} · ${locN(x.pt)} · ${x.d == null || x.d === TI() ? 'сегодня' : dTxt(x.d)}, ${x.t}</span></div><div class="am">−${tg(x.s)}</div></div>`; };

/* ===== Состояние ===== */
const S = { v: 4, s: 'dash', role: null, cid: null, cf: 'all', fn: 'del', rv: null, wpt: 'p2', pt: 'p2', cart: [], disc: 0, pay: 'Kaspi QR', ph: '', src: '', cash: '', pq: '', pcat: 'Все', loc: 'all', cat: 'Все', sq: '', q: '', ch: 'Все', sel: 'c1', mode: 'days', lch: 'Все', pr: { dash: { k: 'today' }, sales: { k: 'mon' }, cash: { k: 'w7' } }, sid: null, cl: null, bu: false, clq: '', rcv: 30 };
const LAST = {};
let NAV = []; // меню задаёт кабинет: ROLES[...].nav

/* ===== Мелкие компоненты ===== */
const kpi = (l, v, f, s, cls = '', extra = '') =>
  `<div class="card kpi ${cls}"><div class="l"><span>${l}</span>${extra}</div><div class="v" data-n="${v}" data-f="${f}" data-k="${S.s}${l}">${FMT[f](v)}</div><div class="s">${s}</div></div>`;
const badge = (t, c = '', dot = true) => `<span class="badge ${c}${dot ? ' dot' : ''}">${t}</span>`;
const chip = (on, act, arg, t) => `<button class="chip${on ? ' on' : ''}" data-act="${act}" data-arg="${esc(arg)}">${t}</button>`;
const sw = (p, s = 18) => `<span class="sw ${dark(p.hex) ? 'dark-sw' : 'light-sw'}" style="background:${p.hex}">${ic(CI[p.cat], s)}</span>`;
const prd = p => `<div class="prd">${sw(p)}<div class="nm"><b>${esc(p.n)}</b><span>${p.art} · ${esc(p.col)}</span></div></div>`;
const szPills = (p, arr) => `<div class="szs">${p.sizes.map((s, k) => `<span class="sz${arr[k] === 0 ? ' z' : arr[k] === 1 ? ' lo' : ''}">${s} <b>${arr[k]}</b></span>`).join('')}</div>`;
const allSz = p => p.sizes.map((s, k) => LOC.reduce((a, l) => a + p.st[l.id][k], 0));
const ptsSz = p => p.sizes.map((s, k) => PTS.reduce((a, l) => a + p.st[l.id][k], 0));
const pb = p => `<div class="pb"><i style="width:${Math.min(100, Math.max(2, p))}%"></i></div>`;
const funnel = steps => {
  const mx = steps[0].v || 1;
  return `<div class="fn">${steps.map((s, i) => `<div class="fr"><div class="t"><span>${s.l}</span><b>${num(s.v)}</b></div><div class="trk"><i style="width:${Math.max(2, s.v / mx * 100)}%;--d:${i};opacity:${1 - i * 0.14}"></i></div>${i && s.cv !== false ? `<div class="cv">${steps[i - 1].v ? (s.v / steps[i - 1].v * 100).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) : 0}% от предыдущего шага</div>` : ''}</div>`).join('')}</div>`;
};
const donut = (parts, cap) => {
  const r = 54, C = 2 * Math.PI * r, t = parts.reduce((a, p) => a + p.v, 0) || 1;
  let off = 0;
  const segs = parts.map(p => {
    const len = p.v / t * C;
    const s = `<circle r="${r}" cx="70" cy="70" fill="none" stroke="${p.c}" stroke-width="18" stroke-dasharray="${Math.max(len - 2, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;
    off += len; return s;
  }).join('');
  return `<div class="dn"><svg class="donut" viewBox="0 0 140 140" role="img" aria-label="${cap}">${segs}<text x="70" y="72" text-anchor="middle" class="dv">${num(t)}</text><text x="70" y="90" text-anchor="middle" class="dl">${cap}</text></svg>
  <ul>${parts.map(p => `<li><i style="background:${p.c}"></i>${esc(p.l)}<b>${num(p.v)}</b></li>`).join('')}</ul></div>`;
};
const ring = (p, sz = 46) => {
  const r = 18, C = 2 * Math.PI * r;
  return `<svg class="ring" width="${sz}" height="${sz}" viewBox="0 0 46 46" aria-hidden="true"><circle class="bg" cx="23" cy="23" r="${r}" fill="none" stroke-width="5"/><circle class="fg" cx="23" cy="23" r="${r}" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C * Math.min(p, 100) / 100} ${C}" transform="rotate(-90 23 23)"/><text x="23" y="27" text-anchor="middle">${Math.round(p)}%</text></svg>`;
};
const chLegend = () => `<div class="lg">${CH.map(c => `<span><i style="background:${c.c}"></i>${c.n}</span>`).join('')}</div>`;
const monLegend = () => `<div class="lg"><span><i style="background:var(--c-rev)"></i>Выручка</span><span><i style="background:var(--c-prof)"></i>Чистая прибыль</span><span><i style="border:1px dashed var(--mute)"></i>Прогноз декабря</span></div>`;
const locCard = (l, on) => {
  const lo = lowIn(l.id);
  return `<button class="card loc${on ? ' on' : ''}" data-act="loc" data-arg="${l.id}" aria-pressed="${on}"><span class="lh"><span><b>${l.n}</b><span>${esc(l.a)}</span></span>${lo ? badge(l.id === 'wh' ? `нет: ${lo}` : `мало: ${lo}`, 'warn', false) : badge('всё есть', 'good', false)}</span>
  <span class="big">${num(locQ(l.id))}<small>шт</small></span>
  <span class="dl"><i>По закупу</i><b>${tg(locC(l.id))}</b><i>В рознице</i><b>${tg(locR(l.id))}</b><i>Моделей в наличии</i><b>${models(l.id)} из ${PR.length}</b></span></button>`;
};
const stB = l => badge(stN(l), STC[l.st]);

/* ===== Разделы ===== */
const VIEWS = {
  dash() {
    const P = per('dash'), A = agg(P.a, P.b), t = TI(), B = base30();
    const tt = dayTot(TODAY), ck = dayChk(TODAY), pv = prevRev(P), dd = pv ? (A.rev / pv - 1) * 100 : null;
    const m = decRev(), fc = fcRev(), M = perMoney(P, A.rev);
    const units = sum(LOC.map(l => locQ(l.id))), cost = sum(LOC.map(l => locC(l.id))), ret = sum(LOC.map(l => locR(l.id)));
    const nl = LD.filter(l => l.st === 0).length, lw = lowList(), mx = Math.max(1, ...CH.map(c => A.by[c.id].v));
    const top = PR.map(p => ({ p, u: pUnits(p, P.a, P.b, B) })).sort((x, y) => y.u * y.p.p - x.u * x.p.p).slice(0, 5);
    const all = adTot(CR), f = A.rev / Math.max(1, m), RO = reoAll(), ru = RO.filter(r => r.urg === 2).length;
    const att = [
      ...lw.slice(0, 2).map(p => ({ i: 'alert', c: 'bad', b: `${p.n} заканчивается`, s: lowPts(p).map(l => `${l.n}: ${qty(p, l.id)} шт`).join(' · ') + ` · на складе ${qty(p, 'wh')}`, a: 'prod', g: p.i })),
      ...(RO.length ? [{ i: 'truck', c: ru ? 'bad' : 'warn', b: `${RO.length} ${plw(RO.length, 'модель пора', 'модели пора', 'моделей пора')} дозаказать`, s: `${ru ? `${ru} закончатся раньше, чем придёт партия · ` : ''}${num(sum(RO.map(r => r.q)))} вещей на ${money(sum(RO.map(r => r.sum)))} по закупу`, a: 'go', g: 'reorder' }] : []),
      { i: 'inbox', c: 'info', b: `${nl} ${plw(nl, 'заявка ждёт', 'заявки ждут', 'заявок ждут')} ответа`, s: 'Самая старая — 26 минут. Норма — до 10 минут', a: 'go', g: 'leads' },
      { i: 'target', c: 'warn', b: 'TikTok «Образ дня» не окупается', s: `Вложили ${tg(190000)}, вернули ${tg(150000)} выручки · ROMI ${sgn(romi(CR[4]))}`, a: 'pick', g: 'c5' }
    ];
    const cA = P.n === 1 ? mStart(P.a) : P.a, cB = P.n === 1 ? mEnd(P.a) : P.b;
    const T1 = P.t[0].toUpperCase() + P.t.slice(1);
    return `<div class="ph"><div><h1>${+HOUR.slice(0, 2) < 12 ? 'Доброе утро' : +HOUR.slice(0, 2) < 18 ? 'Добрый день' : 'Добрый вечер'}</h1><p>${DAYNAME[0].toUpperCase() + DAYNAME.slice(1)}, ${DTXT}. К ${HOUR} — ${ck} ${plw(ck, 'чек', 'чека', 'чеков')} на ${tg(tt)}, ${nl} ${plw(nl, 'новая заявка', 'новые заявки', 'новых заявок')} с рекламы, ${lw.length} ${plw(lw.length, 'модель заканчивается', 'модели заканчиваются', 'моделей заканчиваются')} в точках.</p></div>
      <div class="pa"><span class="badge">${ic('eye', 14)}Кабинет владельца · только просмотр</span></div></div>
    ${perBar('dash')}
    <div class="grid k5">
      ${kpi(`Выручка ${P.t}`, A.rev, mF(A.rev), `${num(A.ck)} ${plw(A.ck, 'чек', 'чека', 'чеков')} · средний ${tg(A.rev / Math.max(1, A.ck))}`, 'hero', dd === null ? '' : badge(`${sgn(dd)} ${P.cl}`, '', false))}
      ${kpi('План декабря', m, 'mln', `Прогноз ${mln(fc)} из ${mln(PLAN)}${pb(m / PLAN * 100)}`, '', badge(Math.round(m / PLAN * 100) + '% плана', 'info', false))}
      ${kpi(`Чистая прибыль ${P.t}`, M.net, mF(M.net), `Маржа ${Math.round(M.net / Math.max(1, A.rev) * 100)}% · после закупа, аренды, зарплат, рекламы и налогов`)}
      ${kpi('Товар во всех точках', units, 'sht', `Сейчас · ${mln(cost)} по закупу, ${mln(ret)} в рознице`)}
      ${kpi('Окупаемость рекламы', M.romi, 'pct', `${T1}: вложили ${money(M.ad)} → ${money(M.arv)} выручки`, '', badge('ROMI', 'good', false))}
    </div>
    <div class="grid g21">
      <div class="card"><div class="ch"><div><h3>Выручка по дням</h3><div class="sub">${P.n === 1 ? (P.now ? rngTxt(cA, cB) : `${rngTxt(cA, cB)}, выделен ${dTxt(P.a)}`) : `${P.r}, все точки и онлайн`}${cB === t ? '. Пунктир — сколько ещё ждём сегодня' : ''}</div></div>${chLegend()}</div>
        <div class="cw"><svg class="chart" data-chart="days" data-a="${cA}" data-b="${cB}"${P.n === 1 && !P.now ? ` data-hl="${P.a}"` : ''} style="height:290px" role="img" aria-label="Выручка по дням"></svg></div></div>
      <div class="card"><div class="ch"><div><h3>Точки ${P.t}</h3><div class="sub">${P.n === 1 && P.now ? `Обновлено в ${HOUR}` : P.r}</div></div><a class="lnk" href="#v${S.v}-sales">Продажи ${ic('arrow', 14)}</a></div>
        ${CH.map(c => { const v = A.by[c.id].v, k = A.by[c.id].k; return `<div class="li"><span class="cd" style="background:${c.c}"></span><div class="tx"><b>${c.n}</b><span>${c.id === 'on' ? 'Instagram, WhatsApp, сайт' : esc(LOC.find(l => l.id === c.id).a)}</span><div class="stk" style="margin-top:7px;max-width:180px"><i style="width:${v / mx * 100}%;background:${c.c}"></i></div></div><div class="am">${money(v)}<small>${num(k)} ${plw(k, 'чек', 'чека', 'чеков')}</small></div></div>`; }).join('')}
      </div>
    </div>
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>Продавцы ${P.t}</h3><div class="sub">Продавец выбирает себя в каждом чеке — продажа записывается на него</div></div><a class="lnk" href="#v${S.v}-team">Команда ${ic('arrow', 14)}</a></div>
        ${(() => { const ss = selStats(P.a, P.b), mx = Math.max(1, ...ss.map(q => q.v)); return ss.map(q => `<div class="li"><span class="ava sm">${av(q.n)}</span><div class="tx"><b>${esc(q.n)} · ${locN(q.pt)}</b><div class="stk" style="margin-top:7px;max-width:200px"><i style="width:${q.v / mx * 100}%;background:var(--c2)"></i></div></div><div class="am">${money(q.v)}<small>${q.on ? `онлайн ${money(q.on)}` : `${num(q.k)} ${plw(q.k, 'чек', 'чека', 'чеков')}`}</small></div></div>`).join(''); })()}
        <div class="li cl" data-act="go" data-arg="leads"><span class="ico info">${ic('msg', 18)}</span><div class="tx"><b>Заявки WhatsApp · ведёт ${locN(LP)}</b><span>${nl} ${plw(nl, 'клиент ждёт', 'клиента ждут', 'клиентов ждут')} ответа · в работе ${LD.filter(l => l.st > 0 && l.st < 4).length}</span></div></div>
        <div class="li cl" data-act="go" data-arg="team"><span class="ava sm">${av(WHN)}</span><div class="tx"><b>${WHN} · склад</b><span>${PU.some(p => p.st === 'В пути') ? 'Ждёт партию из Стамбула: 240 вещей' : 'Все поставки приняты'}</span></div></div></div>
      <div class="card"><div class="ch"><h3>Требует внимания</h3><span class="sub">${att.length}</span></div>
        ${att.map(a => `<div class="li cl" data-act="${a.a}" data-arg="${a.g}"><span class="ico ${a.c}">${ic(a.i, 18)}</span><div class="tx"><b>${esc(a.b)}</b><span>${esc(a.s)}</span></div></div>`).join('')}</div>
    </div>
    <div class="ch" style="margin:22px 2px 12px"><div><h3 style="font-size:18px">Сколько товара в каждой точке</h3><div class="sub">Сейчас. Нажмите на точку — откроются остатки по моделям и размерам</div></div><a class="lnk" href="#v${S.v}-stock">Все остатки ${ic('arrow', 14)}</a></div>
    <div class="grid k4">${LOC.map(l => locCard(l, false)).join('')}</div>
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>Путь клиента с рекламы</h3><div class="sub">${T1}, все каналы</div></div><a class="lnk" href="#v${S.v}-ads">Аналитика ${ic('arrow', 14)}</a></div>
        ${funnel([{ l: 'Переходы с рекламы', v: Math.round(all.clk * f) }, { l: 'Заявки в CRM', v: Math.round(all.ld * f) }, { l: 'Покупки', v: Math.round(all.sl * f) }])}
        <div class="sub" style="margin-top:14px">Выручка с этих покупок — <b style="color:var(--ink)">${money(all.rv * f)}</b></div></div>
      <div class="card"><div class="ch"><div><h3>Хиты ${P.t}</h3><div class="sub">Сколько продано и на сколько дней хватит остатка</div></div><a class="lnk" href="#v${S.v}-reorder">Дозаказ ${ic('arrow', 14)}</a></div>
        ${top.map(({ p, u }) => `<div class="li cl" data-act="prod" data-arg="${p.i}">${sw(p)}<div class="tx"><b>${esc(p.n)}</b><span>${u} шт · ${money(u * p.p)}</span></div><div class="am">${qtyAll(p)} шт<small class="${cover(p) < 21 ? 'bad-t' : ''}">на ${cover(p)} дн</small></div></div>`).join('')}</div>
    </div>`;
  },

  pos() {
    const L = LOC.find(l => l.id === S.pt), kio = document.documentElement.classList.contains('kiosk');
    return `<div class="ph pos-h"><div><h1>Касса · ${L.n}</h1><p>${esc(L.a)}. Сканируйте штрихкод или ищите по артикулу и названию — размер нажимается прямо в строке.</p></div>
      <div class="pa"><span class="hk"><kbd>F2</kbd>поиск <kbd>F4</kbd>клиент <kbd>F9</kbd>оплата</span><button class="btn ghost" data-act="dsale">${ic('play', 16)}Показать продажу</button><button class="btn ghost" data-act="xp">${ic('cash', 16)}Расход</button><button class="btn ghost" data-act="cinc">${ic('coins', 16)}Инкассация</button><button class="btn ghost" data-act="kiosk">${ic('full', 16)}${kio ? 'Выйти из режима кассы' : 'Режим кассы'}</button></div></div>
    <div class="pos">
      <div class="card pl">
        <div class="tools"><label class="inp s scan">${ic('scan', 18)}<input id="pq" placeholder="Штрихкод, артикул или название" value="${esc(S.pq)}" autocomplete="off" aria-label="Штрихкод, артикул или название"></label></div>
        <div class="tools"><div class="chips sm">${['Все', ...CATS].map(c => chip(S.pcat === c, 'pcat', c, c)).join('')}</div></div>
        <div class="prl" id="pg">${posTiles()}</div></div>
      <div class="card cart" id="cart">${cartHTML()}</div>
    </div><button class="cbar${S.cart.length ? ' on' : ''}" id="cbar" data-act="tocart">${cbarHTML()}</button>`;
  },

  sales() {
    const P = per('sales'), A = agg(P.a, P.b), t = TI(), B = base30(), m = A.rev, ck = Math.max(1, A.ck);
    const u = Math.round(ck * 1.55), ret = Math.round(ck * 0.018) + (P.now ? (DB.ret || 0) : 0), pv = prevRev(P);
    const best = [...CH].sort((x, y) => A.by[y.id].v / Math.max(1, A.by[y.id].k) - A.by[x.id].v / Math.max(1, A.by[x.id].k))[0];
    const cA = P.n === 1 ? mStart(P.a) : P.a, cB = P.n === 1 ? mEnd(P.a) : P.b;
    const rcs = P.now ? RC.slice(0, 8) : rcDay(P.b), rcT = P.now ? 'Чеки сегодня' : `Чеки за ${dTxt(P.b)}`;
    const top = PR.map(p => ({ p, u: pUnits(p, P.a, P.b, B) })).sort((x, y) => y.u * y.p.p - x.u * x.p.p).slice(0, 8);
    return `<div class="ph"><div><h1>Продажи</h1><p>Выручка всех трёх точек и онлайна. Каждая продажа на кассе сразу списывает вещь с остатков нужной точки.</p></div>
      <div class="pa"><span class="badge">${ic('eye', 14)}Продавец выбирает себя в каждом чеке</span></div></div>
    ${perBar('sales')}
    <div class="grid k5">
      ${kpi(`Выручка ${P.t}`, m, mF(m), pv ? `${P.cp} — ${money(pv)}` : P.r, 'hero', pv ? badge(sgn((m / pv - 1) * 100), '', false) : '')}
      ${kpi('Чеков', A.ck, 'num', P.n > 1 ? `В среднем ${Math.round(A.ck / P.days)} в день` : P.r)}
      ${kpi('Средний чек', m / ck, 'tg', `Выше всего — ${best.id === 'on' ? 'онлайн' : best.n}`)}
      ${kpi('Продано вещей', u, 'sht', `${(u / ck).toLocaleString('ru-RU', { maximumFractionDigits: 2 })} вещи в чеке`)}
      ${kpi('Возвраты', ret, 'num', `${(ret / ck * 100).toLocaleString('ru-RU', { maximumFractionDigits: 1 })}% чеков · ${tg(ret * 17400)}`)}
    </div>
    <div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>${S.mode === 'days' ? 'Выручка по дням' : 'Выручка и прибыль по месяцам, 2026'}</h3><div class="sub">${S.mode === 'days' ? `${P.n === 1 ? (P.now ? rngTxt(cA, cB) : `${rngTxt(cA, cB)}, выделен ${dTxt(P.a)}`) : P.r}. Наведите на столбец — разбивка по точкам` : `Декабрь — по ${TODAY} число, пунктир — прогноз на весь месяц`}</div></div>
      <div class="pa">${S.mode === 'days' ? chLegend() : monLegend()}<div class="chips">${chip(S.mode === 'days', 'mode', 'days', 'По дням')}${chip(S.mode === 'months', 'mode', 'months', 'По месяцам')}</div></div></div>
      <div class="cw"><svg class="chart" data-chart="${S.mode}" data-a="${cA}" data-b="${cB}"${P.n === 1 && !P.now ? ` data-hl="${P.a}"` : ''} style="height:300px" role="img" aria-label="График выручки"></svg></div></div>
    <div class="grid g21">
      <div class="card"><div class="ch"><div><h3>По точкам</h3><div class="sub">${P.r}</div></div></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>Где продали</th><th class="r">Выручка</th><th class="r">Чеков</th><th class="r">Средний чек</th><th class="r">В день</th><th>Доля</th></tr></thead><tbody>
        ${CH.map(c => { const v = A.by[c.id].v, k = A.by[c.id].k; return `<tr><td><div class="prd"><span class="cd" style="background:${c.c}"></span><div class="nm"><b>${c.n}</b><span>${c.id === 'on' ? 'Доставка со склада' : esc(LOC.find(l => l.id === c.id).a)}</span></div></div></td><td class="r"><b>${tg(v)}</b></td><td class="r">${num(k)}</td><td class="r">${tg(k ? v / k : 0)}</td><td class="r">${tg(v / P.days)}</td><td style="min-width:120px"><div class="stk"><i style="width:${v / Math.max(1, m) * 100}%;background:${c.c}"></i></div><span class="sub">${Math.round(v / Math.max(1, m) * 100)}%</span></td></tr>`; }).join('')}
        <tr class="tot"><td>Всего</td><td class="r">${tg(m)}</td><td class="r">${num(A.ck)}</td><td class="r">${tg(m / ck)}</td><td class="r">${tg(m / P.days)}</td><td></td></tr>
        </tbody></table></div></div>
      <div class="card"><div class="ch"><div><h3>${rcT}</h3><div class="sub">${P.now ? 'Нажмите на чек — откроется копия' : 'Последние чеки дня · нажмите — откроется копия'}</div></div></div>
        ${rcs.map(rcLi).join('')}</div>
    </div>
    <div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>По продавцам</h3><div class="sub">${P.r}. Продавец выбирает себя в каждом чеке, онлайн — заявки WhatsApp, которые он довёл до оплаты</div></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Продавец</th><th class="r">В магазине</th><th class="r">Чеков</th><th class="r">Онлайн</th><th class="r">Всего</th><th class="r">Средний чек</th><th class="r">Процент, 1%</th></tr></thead><tbody>
      ${selStats(P.a, P.b).map(q => `<tr><td><div class="prd"><span class="ava sm">${av(q.n)}</span><div class="nm"><b>${esc(q.n)}</b><span>${locN(q.pt)}</span></div></div></td><td class="r">${tg(q.shop)}</td><td class="r">${num(q.k)}</td><td class="r">${q.on ? tg(q.on) : '—'}</td><td class="r"><b>${tg(q.v)}</b></td><td class="r">${tg(q.k + q.ko ? q.v / (q.k + q.ko) : 0)}</td><td class="r">${tg(q.v * 0.01)}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="card"><div class="ch"><div><h3>Что продаётся</h3><div class="sub">${P.r}. «Хватит на» — сколько дней продержится остаток при нынешнем темпе</div></div><a class="lnk" href="#v${S.v}-reorder">Дозаказ ${ic('arrow', 14)}</a></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Модель</th><th>Категория</th><th class="r">Продано</th><th class="r">Выручка</th><th class="r">Прибыль с продаж</th><th class="r">Остаток</th><th class="r">Хватит на</th></tr></thead><tbody>
      ${top.map(({ p, u }) => `<tr class="cl" data-act="prod" data-arg="${p.i}" tabindex="0"><td>${prd(p)}</td><td class="sub">${esc(p.cat)}</td><td class="r">${u} шт</td><td class="r"><b>${tg(u * p.p)}</b></td><td class="r">${tg(u * (p.p - p.b))}</td><td class="r">${qtyAll(p)} шт</td><td class="r ${cover(p) < 21 ? 'bad-t' : ''}">${cover(p)} дн</td></tr>`).join('')}
      </tbody></table></div></div>`;
  },

  stock() {
    const sel = S.loc;
    return `<div class="ph"><div><h1>Остатки</h1><p>Сколько вещей лежит в каждой точке и на складе — в штуках и в деньгах, по каждому размеру. Продажи, закуп и перемещения меняют остатки сразу.</p></div>
      ${S.role === 'wh' ? `<div class="pa"><button class="btn ghost" data-act="move">${ic('swap', 16)}Перемещение</button><button class="btn" data-act="go" data-arg="recv">${ic('plus', 16)}Приёмка</button></div>` : ''}</div>
    <div class="grid k4">${LOC.map(l => locCard(l, sel === l.id)).join('')}</div>
    <div class="card" style="margin-bottom:14px">
      <div class="tools"><div class="chips">${chip(sel === 'all', 'loc', 'all', 'Все точки')}${LOC.map(l => chip(sel === l.id, 'loc', l.id, l.n)).join('')}</div><span class="sp"></span>
        <label class="inp s">${ic('search', 16)}<input id="sq" placeholder="Модель или артикул" value="${esc(S.sq)}" autocomplete="off" aria-label="Поиск по остаткам"></label></div>
      <div class="tools"><div class="chips">${['Все', ...CATS].map(c => chip(S.cat === c, 'cat', c, c)).join('')}</div></div>
      <div class="scroll"><table class="tbl"><thead id="sth">${stockHead()}</thead><tbody id="stb">${stockRows()}</tbody></table></div></div>
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>Перемещения между точками</h3><div class="sub">Последние</div></div>${S.role === 'wh' ? `<button class="mini" data-act="move">${ic('swap', 14)}Переместить</button>` : ''}</div>
        ${MV.slice(0, 6).map(m => `<div class="li cl" data-act="prod" data-arg="${m.it}">${sw(PR[m.it])}<div class="tx"><b>${esc(PR[m.it].n)} · ${m.sz}</b><span>${m.d} · ${locN(m.fr)} → ${locN(m.to)}</span></div><div class="am">${m.q} шт</div></div>`).join('')}</div>
      <div class="card"><div class="ch"><div><h3>Заканчивается в точках</h3><div class="sub">1 вещь или меньше. Можно довезти со склада</div></div></div>
        ${lowList().map(p => `<div class="li">${sw(p)}<div class="tx"><b>${esc(p.n)}</b><span>${lowPts(p).map(l => `${l.n}: ${qty(p, l.id)}`).join(' · ')} · склад: ${qty(p, 'wh')}</span></div>${S.role === 'wh' ? `<button class="mini acc" data-act="mvp" data-arg="${p.i}">Довезти</button>` : ''}</div>`).join('') || '<p class="sub">Всё в наличии</p>'}</div>
    </div>`;
  },

  cat() {
    return `<div class="ph"><div><h1>Ассортимент</h1><p>${PR.length} моделей, ${num(sum(PR.map(qtyAll)))} вещей во всех точках. Нажмите на модель — увидите остатки по точкам и размерам, закуп и наценку.</p></div>
      ${S.role === 'wh' ? `<div class="pa"><button class="btn ghost" data-act="move">${ic('swap', 16)}Перемещение</button><button class="btn" data-act="go" data-arg="recv">${ic('plus', 16)}Приёмка</button></div>` : ''}</div>
    <div class="tools"><label class="inp s">${ic('search', 16)}<input id="cq" placeholder="Модель, цвет или артикул" value="${esc(S.q)}" autocomplete="off" aria-label="Поиск по ассортименту"></label>
      <div class="chips">${['Все', ...CATS].map(c => chip(S.cat === c, 'cat', c, c)).join('')}</div></div>
    <div class="cat" id="ctg">${catTiles()}</div>`;
  },

  leads() {
    LD.forEach(ensure);
    const m = isLd(), f = S.fn, fl = LD.filter(l => fnOf(l) === f && (S.lch === 'Все' || (crBy(l.src) || {}).ch === S.lch));
    const open = LD.filter(l => l.st < 4), t = adTot(CR), nw = LD.filter(l => l.st === 0), rts = LD.filter(l => l.rt).map(l => l.rt);
    const old = nw.length ? Math.max(...nw.map(l => HM - clk(l).m)) : 0;
    return `<div class="ph"><div><h1>${m ? 'Воронка' : 'Заявки'}</h1><p>${m ? 'Все заявки по этапам двух воронок. Переводите клиента дальше кнопкой на карточке или откройте чат и ответьте ему.' : 'Все обращения из WhatsApp, Instagram и звонков. Менеджеры ведут их по воронкам — нажмите на карточку, чтобы прочитать переписку с клиентом.'}</p></div>
      <div class="pa">${m ? `<button class="btn" data-act="lead">${ic('plus', 16)}Заявка со звонка</button>` : `<span class="badge">${ic('eye', 14)}Только просмотр</span>`}</div></div>
    <div class="grid k5">
      ${kpi('Новые, ждут ответа', nw.length, 'num', nw.length ? `Самая старая — ${Math.max(1, old)} мин` : 'Все клиенты получили ответ', 'hero')}
      ${kpi('В работе', LD.filter(l => l.st > 0 && l.st < 4).length, 'num', 'Переписка, счёт, отложка, доставка')}
      ${kpi('Сумма в работе', sum(open.map(ldSum)), 'tg', 'Если все открытые заявки купят')}
      ${kpi('Заявка → покупка', t.sl / t.ld * 100, 'p', `${t.sl} покупок из ${t.ld} заявок за декабрь`)}
      ${kpi('Первый ответ в среднем', rts.length ? sum(rts) / rts.length : 0, 'num', 'минут · цель — до 10')}
    </div>
    <div class="tools"><div class="chips">${chip(f === 'del', 'lfn', 'del', 'Воронка «Доставка»')}${chip(f === 'shop', 'lfn', 'shop', 'Воронка «Примерка в магазине»')}</div><span class="sp"></span><div class="chips sm">${['Все', ...CHS].map(c => chip(S.lch === c, 'lch', c, c)).join('')}</div></div>
    <div class="kb">${STG[f].map((st, k) => { const ls = fl.filter(l => l.st === k); return `<div class="col${k === 5 ? ' rej' : ''}"><h4>${badge(st, STC[k])}<small>${ls.length} · ${tg(sum(ls.map(ldSum)))}</small></h4>${ls.map(leadCard).join('') || '<p class="sub" style="margin:6px">Пусто</p>'}</div>`; }).join('')}</div>`;
  },

  ads() {
    const list = CR.filter(c => S.ch === 'Все' || c.ch === S.ch), pd = paid(list), t = adTot(pd), r = t.sp ? (t.rv * GM - t.sp) / t.sp * 100 : 0;
    const sel = crBy(S.sel) || CR[0], sr = romi(sel), [stt, stc] = status(sr);
    const rows = list.map(c => { const rr = romi(c), [s, cl] = status(rr); return `<tr class="cl${c.id === sel.id ? ' sel' : ''}${c.on ? '' : ' off'}" data-act="sel" data-arg="${c.id}" tabindex="0"><td class="nm" style="min-width:220px"><b>${esc(c.n)}</b><span>${c.f ? `${c.ch} · ${c.f}` : c.ch}${c.on ? '' : ' · остановлена'}</span></td><td class="r">${c.sp ? tg(c.sp) : '—'}</td><td class="r">${c.ld}</td><td class="r">${c.sp ? tg(c.sp / c.ld) : '—'}</td><td class="r">${c.sl}</td><td class="r">${c.sp ? tg(c.sp / Math.max(1, c.sl)) : '—'}</td><td class="r"><b>${tg(c.rv)}</b></td><td class="r ${cl}-t"><b>${rr === null ? '—' : sgn(rr)}</b></td><td>${badge(s, cl)}</td></tr>`; }).join('');
    const bars = pd.map(c => ({ c, r: romi(c) })).sort((a, b) => b.r - a.r), bm = Math.max(...bars.map(x => Math.abs(x.r)), 1);
    return `<div class="ph"><div><h1>Сквозная аналитика</h1><p>Путь каждого тенге: реклама → заявка в CRM → покупка в точке или онлайн → деньги. Видно, какая реклама окупается, а какая съедает бюджет.</p></div>
      <div class="pa"><span class="badge info">Декабрь, ${RNG}</span></div></div>
    <div class="tools"><div class="chips">${['Все', ...CHS].map(c => chip(S.ch === c, 'ch', c, c)).join('')}</div></div>
    <div class="grid k5">
      ${kpi('Окупаемость (ROMI)', r, 'pct', `Каждый 1 ₸ рекламы вернул ${(t.sp ? t.rv * GM / t.sp : 0).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ₸ маржи`, 'hero')}
      ${kpi('Расход на рекламу', t.sp, 'tg', `${pd.length} ${plw(pd.length, 'кампания', 'кампании', 'кампаний')}`)}
      ${kpi('Заявки', t.ld, 'num', `Цена заявки ${tg(t.ld ? t.sp / t.ld : 0)}`)}
      ${kpi('Покупки', t.sl, 'num', `Цена покупателя ${tg(t.sl ? t.sp / t.sl : 0)}`)}
      ${kpi('Выручка с рекламы', t.rv, 'mln', `Средний чек ${tg(t.sl ? t.rv / t.sl : 0)}`)}
    </div>
    <div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Кампании и креативы</h3><div class="sub">Нажмите на строку — ниже путь её клиентов</div></div><div class="lg"><span>${badge('Окупается', 'good')}</span><span>${badge('На грани', 'warn')}</span><span>${badge('Не окупается', 'bad')}</span></div></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>Кампания</th><th class="r">Расход</th><th class="r">Заявки</th><th class="r">Цена заявки</th><th class="r">Покупки</th><th class="r">Цена покупки</th><th class="r">Выручка</th><th class="r">ROMI</th><th>Статус</th></tr></thead><tbody>${rows}</tbody></table></div></div>
    <div class="grid g3">
      <div class="card"><div class="ch"><div><div class="sub">Путь клиентов</div><h3>${esc(sel.n)}</h3><div class="sub">${esc(srcName(sel.id))}</div></div>${badge(stt, stc)}</div>
        ${funnel(sel.sp ? [{ l: 'Переходы', v: sel.clk }, { l: 'Заявки в CRM', v: sel.ld }, { l: 'Покупки', v: sel.sl }] : [{ l: 'Заявки в CRM', v: sel.ld }, { l: 'Покупки', v: sel.sl }])}
        <div class="facts" style="margin-top:16px;grid-template-columns:repeat(2,minmax(0,1fr))"><div>Вложили<b>${tg(sel.sp)}</b></div><div>Выручка<b>${tg(sel.rv)}</b></div><div>Маржа с выручки<b>${tg(sel.rv * GM)}</b></div><div>ROMI<b class="${stc}-t">${sr === null ? '—' : sgn(sr)}</b></div></div>
        ${sel.sp ? `<div class="fa" style="justify-content:flex-start"><button class="btn ghost" data-act="off" data-arg="${sel.id}">${ic(sel.on ? 'pause' : 'check', 16)}${sel.on ? 'Пометить к остановке' : 'Вернуть в работу'}</button></div>` : ''}</div>
      <div class="card"><div class="ch"><div><h3>ROMI по кампаниям</h3><div class="sub">Больше 100% — реклама приносит прибыль сверх вложений</div></div></div>
        <div class="hb">${bars.map((x, i) => { const [, cl] = status(x.r); return `<div class="hr cl" data-act="sel" data-arg="${x.c.id}"><span class="n" title="${esc(x.c.n)}">${esc(x.c.n)}</span><div class="trk"><i style="width:${Math.max(3, Math.abs(x.r) / bm * 100)}%;--d:${i};background:var(--${cl})"></i></div><span class="val ${cl}-t">${sgn(x.r)}</span></div>`; }).join('')}</div></div>
      <div class="card"><div class="ch"><div><h3>Откуда заявки</h3><div class="sub">Декабрь, по каналам</div></div></div>
        ${donut(CHS.map(ch => ({ l: ch, v: sum(CR.filter(c => c.ch === ch).map(c => c.ld)), c: CHC[ch] })), 'заявок')}
        <p class="sub" style="margin:16px 0 0">Как считается: продажа привязывается к рекламе по номеру телефона из заявки или по промокоду, который продавец вводит на кассе.</p></div>
    </div>`;
  },

  money() {
    const d = plDec(), n = plNov(), C = cashNow(), cash = C.all, debt = sum(PU.map(p => p.sm - p.pd));
    const line = (l, a, b, cls = '') => `<tr class="${cls}"><td>${l}</td><td class="r">${tg(a)}</td><td class="r">${tg(b)}</td></tr>`;
    const exps = [...d.rent.map((v, k) => ({ k: EXP[k].k, v })), ...d.sal.map((v, k) => ({ k: EXP[3 + k].k, v })), { k: 'Реклама', v: d.ad }, { k: 'Налоги, 3%', v: d.tax }, { k: 'Комиссии Kaspi и эквайринг', v: d.com }, ...d.oth.map((v, k) => ({ k: EXP[5 + k].k, v }))].sort((a, b) => b.v - a.v);
    const em = exps[0].v;
    const ptP = [...PTS.map((l, k) => { const rv = chRev(l.id), sal = d.sal[0] * [.32, .42, .26][k]; return { n: l.n, rv, cg: rv * (1 - GM), rent: d.rent[k], sal, ad: d.ad * rv / d.rev, ot: (d.tax + d.com) * rv / d.rev + sum(d.oth.slice(0, 1)) / 3 }; }),
      (() => { const rv = chRev('on'); return { n: 'Онлайн', rv, cg: rv * (1 - GM), rent: 0, sal: d.sal[1], ad: d.ad * rv / d.rev, ot: (d.tax + d.com) * rv / d.rev + sum(d.oth.slice(1)) }; })()];
    return `<div class="ph"><div><h1>Финансы</h1><p>Управленческий учёт: сколько заработали, сколько ушло на закуп, аренду, зарплаты и рекламу, и сколько осталось чистыми — по магазину целиком и по каждой точке.</p></div>
      <div class="pa"><button class="btn ghost" data-act="csv">${ic('copy', 16)}Скопировать отчёт</button></div></div>
    <div class="grid k5">
      ${kpi('Чистая прибыль', d.net, 'mln', `${Math.round(d.net / d.rev * 100)}% от выручки · декабрь, ${RNG}`, 'hero')}
      ${kpi('Выручка', d.rev, 'mln', `Ноябрь целиком — ${mln(n.rev)}`)}
      ${kpi('Валовая прибыль', d.gross, 'mln', `Наценка покрывает ${Math.round(GM * 100)}% цены`)}
      ${kpi('Все расходы', d.opex, 'mln', 'Аренда, зарплаты, реклама, налоги и прочее')}
      ${kpi('Деньги сейчас', cash, 'mln', `Kaspi ${mln(C.kaspi)} · Halyk ${mln(C.halyk)} · кассы ${mln(C.bx)}`)}
    </div>
    <div class="grid g21">
      <div class="card"><div class="ch"><div><h3>Отчёт о прибылях и убытках</h3><div class="sub">Расходы начислены пропорционально дням месяца</div></div></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>Статья</th><th class="r">Декабрь, ${RNG}</th><th class="r">Ноябрь</th></tr></thead><tbody>
        ${line('<b>Выручка</b>', d.rev, n.rev)}
        ${line('Себестоимость проданного (закуп)', -d.cogs, -n.cogs, 'ind')}
        ${line('<b>Валовая прибыль</b>', d.gross, n.gross, 'grp')}
        ${d.rent.map((v, k) => line(EXP[k].k, -v, -n.rent[k], 'ind')).join('')}
        ${d.sal.map((v, k) => line(EXP[3 + k].k, -v, -n.sal[k], 'ind')).join('')}
        ${line('Реклама', -d.ad, -n.ad, 'ind')}
        ${line('Налоги, 3%', -d.tax, -n.tax, 'ind')}
        ${line('Комиссии Kaspi и эквайринг', -d.com, -n.com, 'ind')}
        ${line('Коммунальные, доставка, упаковка, прочее', -sum(d.oth), -sum(n.oth), 'ind')}
        ${line('Чистая прибыль', d.net, n.net, 'tot')}
        </tbody></table></div></div>
      <div class="card"><div class="ch"><div><h3>Куда уходят деньги</h3><div class="sub">Расходы декабря без закупа</div></div></div>
        <div class="hb">${exps.map((e, i) => `<div class="hr"><span class="n" title="${esc(e.k)}">${esc(e.k)}</span><div class="trk"><i style="width:${Math.max(3, e.v / em * 100)}%;--d:${i}"></i></div><span class="val">${mln(e.v).replace(' ₸', '')}</span></div>`).join('')}</div></div>
    </div>
    <div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Прибыль по точкам</h3><div class="sub">Декабрь, ${RNG}. Реклама и налоги разнесены пропорционально выручке</div></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Точка</th><th class="r">Выручка</th><th class="r">Закуп проданного</th><th class="r">Аренда</th><th class="r">Зарплаты</th><th class="r">Реклама</th><th class="r">Налоги и прочее</th><th class="r">Прибыль</th><th class="r">Маржа</th></tr></thead><tbody>
      ${ptP.map(p => { const pr = p.rv - p.cg - p.rent - p.sal - p.ad - p.ot; return `<tr><td><b>${p.n}</b></td><td class="r">${tg(p.rv)}</td><td class="r">${tg(p.cg)}</td><td class="r">${tg(p.rent)}</td><td class="r">${tg(p.sal)}</td><td class="r">${tg(p.ad)}</td><td class="r">${tg(p.ot)}</td><td class="r ${pr < 0 ? 'bad-t' : 'good-t'}"><b>${tg(pr)}</b></td><td class="r">${Math.round(pr / p.rv * 100)}%</td></tr>`; }).join('')}
      </tbody></table></div></div>
    <div class="grid">
      <div class="card"><div class="ch"><div><h3>Закуп у поставщиков</h3><div class="sub">Долг поставщикам — ${tg(debt)}</div></div></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>Партия</th><th class="r">Вещей</th><th class="r">Сумма</th><th class="r">Оплачено</th><th>Статус</th></tr></thead><tbody>
        ${PU.map(p => `<tr><td class="nm"><b>${esc(p.n)}</b><span>${p.d} · ${esc(p.s)}</span></td><td class="r">${p.q}</td><td class="r">${tg(p.sm)}</td><td class="r ${p.pd < p.sm ? 'warn-t' : ''}">${tg(p.pd)}</td><td>${badge(p.st, p.st === 'В пути' ? 'info' : p.pd < p.sm ? 'warn' : 'good')}</td></tr>`).join('')}
        </tbody></table></div></div>
      <div class="card"><div class="ch"><div><h3>Выручка и прибыль по месяцам</h3><div class="sub">2026 год</div></div>${monLegend()}</div>
        <div class="cw"><svg class="chart" data-chart="months" style="height:280px" role="img" aria-label="Выручка и прибыль по месяцам"></svg></div></div>
    </div>`;
  }
};

function stockHead() {
  return S.loc === 'all'
    ? `<tr><th>Модель</th><th>Размеры, все точки</th>${LOC.map(l => `<th class="r">${l.n}</th>`).join('')}<th class="r">Всего</th><th class="r">По закупу</th><th class="r">В рознице</th><th>Статус</th></tr>`
    : `<tr><th>Модель</th><th>Категория</th><th>Размеры · ${locN(S.loc)}</th><th class="r">Штук</th><th class="r">По закупу</th><th class="r">В рознице</th><th class="r">Продано за 30 дн</th><th>Статус</th></tr>`;
}
function stFilter() {
  const q = S.sq.trim().toLowerCase();
  return PR.filter(p => (S.cat === 'Все' || p.cat === S.cat) && (!q || (p.n + p.art + p.col).toLowerCase().includes(q)));
}
function stState(p) {
  const all = qtyAll(p), lo = lowPts(p);
  if (!all) return badge('Нет в наличии', 'bad');
  if (S.loc !== 'all') { const q = qty(p, S.loc); return q === 0 ? badge('Нет здесь', 'bad') : q <= 1 && S.loc !== 'wh' ? badge('Мало', 'warn') : badge('Есть', 'good'); }
  return lo.length ? badge('Мало: ' + lo.map(l => l.n.replace('Точка ', 'Т')).join(', '), 'warn') : badge('Есть везде', 'good');
}
function stockRows() {
  const fl = stFilter();
  if (!fl.length) return '<tr><td colspan="9" class="sub" style="text-align:center;padding:32px">Ничего не нашли</td></tr>';
  const L = S.loc;
  const rows = fl.map(p => {
    if (L === 'all') { const t = qtyAll(p); return `<tr class="cl" data-act="prod" data-arg="${p.i}" tabindex="0"><td style="min-width:220px">${prd(p)}</td><td>${szPills(p, allSz(p))}</td>${LOC.map(l => { const q = qty(p, l.id); return `<td class="r ${q <= 1 && l.id !== 'wh' ? 'bad-t' : ''}">${q}</td>`; }).join('')}<td class="r"><b>${t}</b></td><td class="r">${tg(t * p.b)}</td><td class="r">${tg(t * p.p)}</td><td>${stState(p)}</td></tr>`; }
    const q = qty(p, L);
    return `<tr class="cl" data-act="prod" data-arg="${p.i}" tabindex="0"><td style="min-width:220px">${prd(p)}</td><td class="sub">${esc(p.cat)}</td><td>${szPills(p, p.st[L])}</td><td class="r"><b>${q}</b></td><td class="r">${tg(q * p.b)}</td><td class="r">${tg(q * p.p)}</td><td class="r">${L === 'wh' ? '—' : Math.round(p.sold * [.32, .44, .24][PTS.findIndex(l => l.id === L)]) + ' шт'}</td><td>${stState(p)}</td></tr>`;
  }).join('');
  const T = fl.reduce((a, p) => { const q = L === 'all' ? qtyAll(p) : qty(p, L); a.q += q; a.c += q * p.b; a.r += q * p.p; return a; }, { q: 0, c: 0, r: 0 });
  const tot = L === 'all'
    ? `<tr class="tot"><td>Итого, ${fl.length} ${plw(fl.length, 'модель', 'модели', 'моделей')}</td><td></td>${LOC.map(l => `<td class="r">${num(sum(fl.map(p => qty(p, l.id))))}</td>`).join('')}<td class="r">${num(T.q)}</td><td class="r">${tg(T.c)}</td><td class="r">${tg(T.r)}</td><td></td></tr>`
    : `<tr class="tot"><td>Итого, ${fl.length} ${plw(fl.length, 'модель', 'модели', 'моделей')}</td><td></td><td></td><td class="r">${num(T.q)}</td><td class="r">${tg(T.c)}</td><td class="r">${tg(T.r)}</td><td></td><td></td></tr>`;
  return rows + tot;
}
function catTiles() {
  const q = S.q.trim().toLowerCase();
  const fl = PR.filter(p => (S.cat === 'Все' || p.cat === S.cat) && (!q || (p.n + p.art + p.col + p.cat).toLowerCase().includes(q)));
  return fl.map((p, k) => `<button class="card pt" data-act="prod" data-arg="${p.i}" style="--i:${k}"><span class="ph2 ${dark(p.hex) ? 'dark-sw' : 'light-sw'}" style="background:${p.hex}">${p.nw ? '<span class="badge">Новинка</span>' : lowPts(p).length ? '<span class="badge">Мало в точках</span>' : ''}${ic(CI[p.cat], 64)}<span class="art">${p.art}</span></span>
    <span class="pn"><b>${esc(p.n)}</b><span class="row"><span>${esc(p.col)}</span><span class="pr">${tg(p.p)}</span></span><span class="row"><span>Во всех точках</span><span>${qtyAll(p)} шт</span></span></span>${szPills(p, allSz(p))}</button>`).join('')
    || '<p class="sub">Ничего не нашли</p>';
}
function leadCard(l) {
  const p = PR[l.it], c = crBy(l.src), m = isLd();
  return `<div class="lc cl" data-act="${m ? 'cid' : 'ltr'}" data-arg="${l.id}" tabindex="0" title="${m ? 'Открыть чат' : 'Прочитать переписку'}"><div class="lt"><b>${esc(l.n)}</b><span class="sum">${tg(ldSum(l))}</span></div>
  <div class="it">${sw(p, 16)}<div class="nm"><b>${esc(p.n)}</b><span>Размер ${l.sz} · ${esc(l.to)}</span></div></div>
  <div class="meta"><span class="badge">${esc(c ? c.ch : 'Сам')}</span><span>${esc(viaN(l))}</span><span>· ${l.mgr ? esc(l.mgr) : 'никто не взял'}</span><span>· ${esc(l.t)}</span>${l.un ? `<span class="badge info">${l.un} ${plw(l.un, 'новое', 'новых', 'новых')}</span>` : ''}</div>
  ${l.st === 5 ? `<div class="meta">Причина: ${esc(l.why || 'не указана')}</div>` : ''}${ffBadge(l)}
  ${m && l.st < 4 ? `<div class="la"><span class="sp"></span><button class="mini" data-act="rej" data-arg="${l.id}" aria-label="Отказ">${ic('x', 14)}</button><button class="mini acc" data-act="mv" data-arg="${l.id}">${nxtOf(l)}</button></div>`
    : `<div class="meta lk">${ic(m ? 'msg' : 'eye', 14)}${m ? 'Открыть чат' : 'Переписка'}${l.rt ? ` · первый ответ за ${l.rt} мин` : ''}</div>`}</div>`;
}

/* ===== Графики ===== */
const tip = $('#tip');
const yl = v => v ? (v / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' млн' : '0';
function grid(s, W, P, y, max, k = 4) {
  for (let i = 0; i <= k; i++) { const v = max * i / k, yy = y(v); s.push(`<line class="gl" x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}"/><text class="ax" x="${P.l - 8}" y="${yy + 4}" text-anchor="end">${yl(v)}</text>`); }
}
function drawDays(svg) {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W || !H) return;
  const t = TI(), a = svg.dataset.a ? +svg.dataset.a : H0, b = svg.dataset.b ? +svg.dataset.b : t, hl = svg.dataset.hl ? +svg.dataset.hl : -1, n = b - a + 1;
  const P = { l: 56, r: 8, t: 18, b: 34 }, cw = (W - P.l - P.r) / n;
  const ids = Array.from({ length: n }, (_, k) => a + k), tot = ids.map(hTot), fc = b === t ? tot[n - 1] / PART : 0, dp = PLAN / DAYS;
  const max = Math.ceil(Math.max(...tot, fc, dp) / 5e5) * 5e5;
  const y = v => P.t + (H - P.t - P.b) * (1 - v / max), s = [];
  grid(s, W, P, y, max);
  const yp = y(dp);
  s.push(`<line class="plan" x1="${P.l}" x2="${W - P.r}" y1="${yp}" y2="${yp}"/><text class="pl" x="${P.l + 6}" y="${yp - 6}">План дня ${yl(dp)}</text>`);
  const bw = Math.max(Math.min(6, cw - 1.5), Math.min(cw * 0.62, 30)), step = Math.max(1, Math.ceil(26 / cw));
  ids.forEach((i, k) => {
    const x = hd(i), dt = hDate(i), cx = P.l + cw * k + cw / 2, bx = cx - bw / 2, mark = i === hl || (hl < 0 && i === t); let acc = 0, g = '';
    if (i === t && b === t) g += `<rect class="ghost" x="${bx}" y="${y(fc)}" width="${bw}" height="${y(tot[k]) - y(fc)}" rx="${Math.min(6, bw / 3)}"/>`;
    CH.forEach((c, j) => {
      const v = x[c.id], top = y(acc + v), h = y(acc) - top;
      g += `<rect class="bar" style="--i:${Math.min(k, 40)};fill:${c.c}" x="${bx}" y="${top + (j ? 1 : 0)}" width="${bw}" height="${Math.max(0, h - (j ? 1 : 0))}" rx="${j === CH.length - 1 ? Math.min(6, bw / 3) : 1.5}"/>`;
      acc += v;
    });
    if ((n - 1 - k) % step === 0 || mark) g += `<text class="ax" x="${cx}" y="${H - 18}" text-anchor="middle"${mark ? ' style="fill:var(--ink);font-weight:600"' : ''}>${dt.getDate()}</text><text class="ax" x="${cx}" y="${H - 4}" text-anchor="middle">${dt.getDate() === 1 || k === 0 ? MNS[dt.getMonth()] : hWd(i)}</text>`;
    g += `<rect class="hit" data-i="${i}" x="${P.l + cw * k}" y="${P.t}" width="${cw}" height="${H - P.t - P.b}"/>`;
    s.push(`<g class="col${hl >= 0 && i !== hl ? ' dim' : ''}" data-i="${i}">${g}</g>`);
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s.join('');
}
function drawMonths(svg) {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W || !H) return;
  const MS = months(), lol = S.v === 2 || S.v === 4, P = { l: 56, r: 8, t: 16, b: 26 }, fc = fcRev();
  const max = Math.ceil(Math.max(fc, ...MS.map(m => m.rev)) / 1e7) * 1e7;
  const n = MS.length, cw = (W - P.l - P.r) / n;
  const y = v => P.t + (H - P.t - P.b) * (1 - Math.max(0, v) / max), y0 = y(0), s = [];
  grid(s, W, P, y, max);
  MS.forEach((m, i) => {
    const cx = P.l + cw * i + cw / 2, pr = monProfit(m), cur = i === n - 1;
    let g = '';
    if (lol) {
      const a = cx - 4, b = cx + 4;
      if (cur) g += `<line class="ghost" x1="${a}" x2="${a}" y1="${y0}" y2="${y(fc)}"/><circle class="ghost" cx="${a}" cy="${y(fc)}" r="4.5"/>`;
      g += `<line class="rev bar" style="--i:${i}" x1="${a}" x2="${a}" y1="${y0}" y2="${y(m.rev)}"/><circle class="rev dp" style="--i:${i}" cx="${a}" cy="${y(m.rev)}" r="5"/>`;
      g += `<line class="prof bar" style="--i:${i}" x1="${b}" x2="${b}" y1="${y0}" y2="${y(pr)}"/><circle class="prof dp" style="--i:${i}" cx="${b}" cy="${y(pr)}" r="3.5"/>`;
    } else {
      const bw = Math.max(8, Math.min(cw * 0.58, 34)), x = cx - bw / 2, rx = Math.min(10, bw / 2);
      if (cur) g += `<rect class="ghost" x="${x}" y="${y(fc)}" width="${bw}" height="${y0 - y(fc)}" rx="${rx}"/>`;
      g += `<rect class="rev bar" style="--i:${i}" x="${x}" y="${y(m.rev)}" width="${bw}" height="${y0 - y(m.rev)}" rx="${rx}"/>`;
      g += `<rect class="prof bar" style="--i:${i}" x="${x}" y="${y(pr)}" width="${bw}" height="${y0 - y(pr)}" rx="${rx}"/>`;
    }
    g += `<text class="ax" x="${cx}" y="${H - 6}" text-anchor="middle">${m.m}</text><rect class="hit" data-i="${i}" x="${P.l + cw * i}" y="${P.t}" width="${cw}" height="${H - P.t - P.b}"/>`;
    s.push(`<g class="col" data-i="${i}">${g}</g>`);
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s.join('');
}
const TIPS = {
  days: i => { const x = hd(i), t = TI(); return `<b>${dTxt(i)}, ${hWd(i).toLowerCase()}${i === t ? ', до ' + HOUR : ''}</b>${CH.map(c => `<div><span><i class="cd" style="background:${c.c}"></i>${c.n}</span><span>${tg(x[c.id])}</span></div>`).join('')}<div><span>Итого</span><b style="margin:0">${tg(hTot(i))}</b></div><div><span>Чеков</span><span>${hChk(i)}</span></div>${i === t ? `<div><span>Прогноз дня</span><span>${tg(hTot(i) / PART)}</span></div>` : ''}`; },
  months: i => { const m = months()[i], cur = i === 11; return `<b>${m.m} 2026${cur ? ', ' + RNG : ''}</b><div><span>Выручка</span><span>${tg(m.rev)}</span></div><div><span>Закуп проданного</span><span>${tg(m.rev * (1 - GM))}</span></div><div><span>Реклама</span><span>${tg(m.ad)}</span></div><div><span>Аренда, зарплаты, прочее</span><span>${tg(m.ox + m.rev * (TAX + COM))}</span></div><div><span>Чистая прибыль</span><b style="margin:0">${tg(monProfit(m))}</b></div>${cur ? `<div><span>Прогноз месяца</span><span>${tg(fcRev())}</span></div>` : ''}`; }
};
const DRAW = { days: drawDays, months: drawMonths };
function chartHover(svg) {
  svg.onmousemove = e => {
    const h = e.target.closest('.hit');
    if (!h) return hideTip(svg);
    const i = +h.dataset.i;
    svg.classList.add('hov');
    $$('g.col', svg).forEach(g => g.classList.toggle('h', +g.dataset.i === i));
    tip.innerHTML = TIPS[svg.dataset.chart](i);
    const r = tip.getBoundingClientRect();
    let x = e.clientX + 16, yy = e.clientY - r.height / 2;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 16;
    tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, yy)) + 'px';
    tip.classList.add('on');
  };
  svg.onmouseleave = () => hideTip(svg);
}
function hideTip(svg) { tip.classList.remove('on'); svg.classList.remove('hov'); $$('g.col', svg).forEach(g => g.classList.remove('h')); }
const chartRO = new ResizeObserver(es => es.forEach(e => DRAW[e.target.dataset.chart]?.(e.target)));

/* ===== Числа с прокруткой ===== */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(root) {
  $$('[data-n]', root).forEach(el => {
    const to = +el.dataset.n, f = FMT[el.dataset.f], k = el.dataset.k, from = LAST[k] ?? 0;
    LAST[k] = to;
    if (reduce || from === to) { el.textContent = f(to); return; }
    const t0 = performance.now(), D = 800;
    const step = t => { const p = Math.min(1, (t - t0) / D), e = 1 - (1 - p) ** 3; el.textContent = f(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ===== Каркас ===== */
const navA = (n, cls) => `<a class="${cls}${S.s === n.id ? ' on' : ''}" href="#v${S.v}-${n.id}" data-id="${n.id}">${ic(n.i, 17)}<span class="t">${n.t}</span>${n.b ? `<span class="cnt">${n.b()}</span>` : ''}</a>`;
function shell() {
  const v = S.v, R = role(), groups = [...new Set(NAV.map(n => n.g))], nm = R.who();
  const brand = `<a class="brand" href="#v${v}-${R.home}"><span class="logo">${ic('hanger', 19)}</span><span>Гардероб<small>Мужская одежда · 3 магазина</small></span></a>`;
  $('#side').innerHTML = `${brand}${R.btn ? R.btn() : ''}
     ${groups.map(g => `<div class="grp">${g}</div>${NAV.filter(n => n.g === g).map(n => navA(n, 'it')).join('')}`).join('')}
     <div class="goal" id="goal"></div>
     <div class="me"><span class="av">${av(nm)}</span><div><b>${esc(nm)}</b><span>${S.role === 'own' ? 'Все точки · просмотр' : (S.role === 'sel' ? R.t + (S.pt === LP ? ' · и заявки' : '') : R.t)}</span></div><button class="ib sm" data-act="who" title="Сменить кабинет" aria-label="Сменить кабинет">${ic('swap', 16)}</button></div>
     <button class="rst" data-act="rst">${ic('reset', 14)}Сбросить демо-данные</button>`;
  $('#top').innerHTML = `${brand}<nav class="nav" aria-label="Разделы">${NAV.map(n => navA(n, '')).join('')}</nav><div class="sp"></div>
    <label class="search">${ic('search', 16)}<input id="q" placeholder="Модель, артикул, цвет" autocomplete="off" aria-label="Поиск по ассортименту"><kbd>⌘K</kbd></label>
    <span class="live">${DTXT}, ${DAYNAME}</span>
    ${R.bell ? `<a class="ib" href="#v${v}-${R.bell}" title="Новые заявки" aria-label="Новые заявки">${ic('bell', 18)}<span class="dot"></span></a>` : ''}
    <button class="av" data-act="who" title="${esc(nm)} · ${R.t}. Сменить кабинет" aria-label="Сменить кабинет: сейчас ${esc(nm)}, ${R.t}">${av(nm)}</button>`;
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { S.q = e.target.value; S.cat = 'Все'; e.target.value = ''; go('cat'); } });
}
function refreshNav() {
  $$('[data-id]').forEach(a => {
    a.classList.toggle('on', a.dataset.id === S.s);
    const n = NAV.find(x => x.id === a.dataset.id), c = $('.cnt', a);
    if (n && n.b && c) c.textContent = n.b();
  });
  $$('#vs a').forEach(a => { a.classList.toggle('on', +a.dataset.v === S.v); a.href = `#v${a.dataset.v}-${S.s}`; });
  const g = $('#goal');
  if (g) g.innerHTML = goalHTML();
}

/* ===== Рендер ===== */
const view = $('#view');
function render(still = true) {
  view.classList.toggle('still', still);
  view.innerHTML = VIEWS[S.s]();
  $$('svg[data-chart]', view).forEach(svg => {
    if (!still) { svg.classList.add('anim'); setTimeout(() => svg.classList.remove('anim'), 1600); }
    DRAW[svg.dataset.chart](svg); chartHover(svg); chartRO.observe(svg);
  });
  countUp(view);
  refreshNav();
  bindView();
  save();
}
function bindView() {
  const sq = $('#sq', view);
  if (sq) sq.addEventListener('input', e => { S.sq = e.target.value; $('#stb').innerHTML = stockRows(); });
  const cq = $('#cq', view);
  if (cq) cq.addEventListener('input', e => { S.q = e.target.value; $('#ctg').innerHTML = catTiles(); });
  const clq = $('#clq', view);
  if (clq) clq.addEventListener('input', e => { S.clq = e.target.value; $('#clt').innerHTML = clRows(); });
  const pq = $('#pq', view);
  if (pq) {
    pq.addEventListener('input', e => { S.pq = e.target.value; $('#pg').innerHTML = posTiles(); });
    pq.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const v = e.target.value.trim(), b = BC[v];
      if (b) { addCart(b[0], PR[b[0]].sizes.indexOf(b[1])); S.pq = ''; e.target.value = ''; $('#pg').innerHTML = posTiles(); return; }
      const f = PR.filter(p => (S.pcat === 'Все' || p.cat === S.pcat) && hit(p, v));
      if (f.length === 1) { const p = f[0], av1 = p.sizes.map((z, j) => j).filter(j => p.st[posLoc()][j] > 0); if (av1.length === 1) { addCart(p.i, av1[0]); S.pq = ''; e.target.value = ''; $('#pg').innerHTML = posTiles(); } else toast(`${ic('scan', 16)}${esc(p.n)} — нажмите размер в строке`); }
      else if (!f.length) toast(`${ic('alert', 16)}Такого штрихкода или артикула нет в базе`);
    });
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => pq.focus({ preventScroll: true }), 60);
  }
  const iq = $('#iq', view);
  if (iq) {
    iq.addEventListener('input', e => { S.ivq = e.target.value; $('#ivb').innerHTML = invRows(S.iv); });
    iq.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return; e.preventDefault();
      const v = e.target.value.trim(), b = BC[v];
      if (b) { S.ivq = ''; ivAdd(b[0], PR[b[0]].sizes.indexOf(b[1])); return; }
      if (v) toast(`${ic('scan', 16)}Нажмите размер в строке модели`);
    });
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => iq.focus({ preventScroll: true }), 60);
  }
  if ($('#cart', view)) bindCart();
  bindRoles();
}
let swapT;
function show(s, anim) {
  if (!anim) { S.s = s; render(false); return; }
  clearTimeout(swapT);
  view.classList.remove('in'); view.classList.add('out');
  swapT = setTimeout(() => {
    S.s = s; render(false);
    view.classList.remove('out'); void view.offsetWidth; view.classList.add('in');
    scrollTo({ top: 0 });
  }, reduce ? 0 : 180);
}
function route() {
  if (!S.role) { document.documentElement.dataset.v = 4; whoShow(); return; }
  const m = /^#v([1-5])-([a-z]+)$/.exec(location.hash);
  const v = 4; let s = m && VIEWS[m[2]] ? m[2] : role().home;
  if (!NAV.some(n => n.id === s)) s = role().home;
  const vChanged = v !== S.v || !S.ready;
  S.v = v; document.documentElement.dataset.v = v;
  if (vChanged) { S.ready = true; S.s = s; shell(); show(s, false); view.classList.remove('in'); void view.offsetWidth; view.classList.add('in'); }
  else if (s !== S.s) show(s, true);
  tip.classList.remove('on');
}
const go = s => { if (S.s === s) render(); else location.hash = `#v${S.v}-${s}`; };

/* ===== Формы ===== */
const modal = $('#modal');
const opts = (o, v) => o.map(x => { const [ov, ol] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(ov)}"${String(ov) === String(v) ? ' selected' : ''}>${esc(ol)}</option>`; }).join('');
const field = f => {
  const id = 'f-' + f.k, v = f.v ?? '';
  const a = `id="${id}" name="${f.k}"${f.req ? ' required' : ''}`;
  const c = f.t === 'select'
    ? `<select ${a}>${opts(f.o, v)}</select>`
    : `<input ${a} type="${f.t || 'text'}" value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${f.t === 'number' ? ' min="0" step="1" inputmode="numeric"' : ''}>`;
  return `<label class="fl${f.w ? ' full' : ''}" for="${id}">${f.l}${c}</label>`;
};
let lastFocus;
function form(title, sub, fields, save, after) {
  lastFocus = document.activeElement;
  modal.innerHTML = `<form class="dlg" id="frm" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="ch" style="margin:0"><h3>${esc(title)}</h3><button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div><p class="sub">${sub}</p>
  <div class="fg">${fields.map(field).join('')}</div><div class="fa"><button type="button" class="btn ghost" data-act="close">Отмена</button><button class="btn" type="submit">${ic('check', 16)}Сохранить</button></div></form>`;
  modal.hidden = false;
  const frm = $('#frm');
  frm.addEventListener('submit', e => { e.preventDefault(); save(Object.fromEntries(new FormData(frm))); closeM(); });
  if (after) after(frm);
  setTimeout(() => { const f = $('input,select', frm); if (f) f.focus(); }, 50);
}
function sheet(title, sub, html) {
  lastFocus = document.activeElement;
  modal.innerHTML = `<div class="dlg wide" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="ch" style="margin:0"><div><h3>${esc(title)}</h3><p class="sub" style="margin:4px 0 0">${sub}</p></div><button type="button" class="ib" data-act="close" aria-label="Закрыть">${ic('x', 18)}</button></div>${html}</div>`;
  modal.hidden = false;
  setTimeout(() => { const b = $('.dlg .ib', modal); if (b) b.focus(); }, 50);
}
function closeM() { modal.hidden = true; modal.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
const prOpts = () => PR.map(p => [p.i, `${p.n} · ${p.col} · ${p.art}`]);
const locOpts = () => LOC.map(l => [l.id, `${l.n} — ${l.a}`]);
const srcOpts = () => [['', 'Пришёл сам / постоянный'], ...CR.filter(c => c.sp).map(c => [c.id, `${c.ch}${c.f ? ' · ' + c.f : ''} — ${c.n}`])];
function sizeSync(frm, priceKey) {
  const ps = $('[name="it"]', frm), ss = $('[name="sz"]', frm), pr = priceKey && $(`[name="${priceKey}"]`, frm);
  const pre = ss.querySelector('option[selected]')?.value;
  const upd = first => { const p = PR[+ps.value], cur = first ? pre : ss.value; ss.innerHTML = opts(p.sizes, p.sizes.includes(cur) ? cur : p.sizes[Math.min(2, p.sizes.length - 1)]); if (pr && !first) pr.value = priceKey === 'cost' ? p.b : p.p; };
  upd(true); ps.addEventListener('change', () => upd(false));
}
function saleForm(l, pi) {
  const it = l ? l.it : pi ?? 4, p = PR[it];
  form(l ? `Оплата: ${l.n}` : 'Новая продажа', 'Вещь сразу спишется с остатков точки, а выручка попадёт в отчёты и в окупаемость рекламы, с которой пришёл покупатель.', [
    { k: 'ch', l: 'Где продали', t: 'select', o: [...PTS.map(x => [x.id, `${x.n} — ${x.a}`]), ['on', 'Онлайн — со склада']], v: l ? (fnOf(l) === 'del' ? 'on' : (PTS.find(x => x.n === l.to) || { id: LP }).id) : 'p2' },
    { k: 'who', l: 'Кто продал', t: 'select', o: SELS.map(q => [q.n, `${q.n} · ${locN(q.pt)}`]), v: l?.mgr },
    { k: 'pay', l: 'Оплата', t: 'select', o: PAY },
    { k: 'it', l: 'Модель', t: 'select', o: prOpts(), v: it, w: 1 },
    { k: 'sz', l: 'Размер', t: 'select', o: p.sizes, v: l?.sz },
    { k: 'q', l: 'Количество', t: 'number', req: 1, v: 1 },
    { k: 'price', l: 'Цена за штуку, ₸', t: 'number', req: 1, v: p.p },
    { k: 'src', l: 'Откуда покупатель', t: 'select', o: srcOpts(), v: l?.src }
  ], d => {
    const pr = PR[+d.it], k = pr.sizes.indexOf(d.sz), q = Math.max(1, Math.round(+d.q || 1)), s = q * Math.max(0, +d.price || 0);
    const loc = d.ch === 'on' ? 'wh' : d.ch, had = pr.st[loc][k];
    pr.st[loc][k] = Math.max(0, had - q); pr.sold += q;
    DS[TODAY - 1][d.ch] += s;
    RC.unshift({ no: ++DB.no, t: nowHM(), c: d.ch, sel: d.who, items: [{ i: pr.i, sz: d.sz, k, q, pr: s / q, was: had }], disc: 0, pay: d.pay, ph: l ? l.ph : '', src: d.src, cash: 0, s, nw: 1 });
    const c = crBy(d.src); if (c) { c.sl++; c.rv += s; }
    if (l) { l.st = fnOf(l) === 'del' ? 3 : 4; if (l.st === 3) l.ff = 0; l.mgr = l.mgr || d.who; ensure(l).m.push({ k: 'sys', x: `Оплата получена · ${d.pay} · чек №${DB.no} · продал ${d.who}`, t: nowHM() }); ev('sel', d.who, `получила оплату от ${l.n}: ${tg(s)} · онлайн-заказ №${DB.no}`); }
    render();
    toast(had < q ? `${ic('alert', 16)}Продажа записана, но в «${locN(loc)}» не было ${pr.sizes[k]} — проверьте остаток` : `${ic('check', 16)}Продажа на ${tg(s)} записана, остаток «${locN(loc)}» уменьшен`);
  }, frm => sizeSync(frm, 'price'));
}
function leadForm() {
  form('Новая заявка', 'Обычно заявка приходит сама из Instagram, WhatsApp и TikTok. Вручную — если клиент позвонил или написал в личку.', [
    { k: 'n', l: 'Имя', req: 1 }, { k: 'ph', l: 'Телефон', t: 'tel', req: 1, ph: '+7 700 000 00 00' },
    { k: 'it', l: 'Что хочет', t: 'select', o: prOpts(), v: 4, w: 1 }, { k: 'sz', l: 'Размер', t: 'select', o: SIZES },
    { k: 'via', l: 'Как написал', t: 'select', o: ['WhatsApp', 'Direct', 'Звонок', 'TikTok'] }, { k: 'who', l: 'Кто принял заявку', t: 'select', o: staffN(LP) },
    { k: 'src', l: 'С какой рекламы', t: 'select', o: srcOpts(), v: 'c1', w: 1 }
  ], d => {
    LD.unshift({ id: Date.now(), n: d.n, ph: d.ph, src: d.src || 'c9', it: +d.it, sz: d.sz, st: 0, t: 'только что', at: nowM(), via: d.via, to: 'Доставка', mgr: d.who });
    const c = crBy(d.src); if (c) c.ld++;
    ev('sel', d.who, `добавил заявку: ${d.n}, ${PR[+d.it].n} ${d.sz}`);
    S.cid = LD[0].id; if (S.s === 'chat') render(); else go('chat');
    toast(`${ic('check', 16)}Заявка от ${esc(d.n)} добавлена`);
  }, frm => sizeSync(frm));
}
function expForm() {
  form('Новый расход', 'Расход сразу уменьшит прибыль месяца в управленческом отчёте.', [
    { k: 'k', l: 'Статья', t: 'select', o: EXP.map(e => e.k), w: 1 },
    { k: 'v', l: 'Сумма, ₸', t: 'number', req: 1 }, { k: 'c', l: 'Комментарий', ph: 'Например: ремонт примерочной' }
  ], d => { const e = EXP.find(x => x.k === d.k); e.v += Math.max(0, +d.v || 0); if (S.s === 'money') render(); else go('money'); toast(`${ic('check', 16)}Расход ${tg(+d.v || 0)} добавлен`); });
}
function incForm(pi) {
  form('Закуп / приход товара', 'Партия от поставщика пополнит остаток выбранной точки или склада.', [
    { k: 'sup', l: 'Поставщик', req: 1, ph: 'Например: Стамбул, Лалели' },
    { k: 'to', l: 'Куда приходуем', t: 'select', o: locOpts(), v: 'wh' },
    { k: 'it', l: 'Модель', t: 'select', o: prOpts(), v: pi ?? 4, w: 1 },
    { k: 'sz', l: 'Размер', t: 'select', o: SIZES }, { k: 'q', l: 'Количество', t: 'number', req: 1, v: 10 },
    { k: 'cost', l: 'Закупочная цена за шт, ₸', t: 'number', req: 1, v: PR[pi ?? 4].b },
    { k: 'pd', l: 'Оплата поставщику', t: 'select', o: ['Оплачено полностью', 'В долг'] }
  ], d => {
    const p = PR[+d.it], k = p.sizes.indexOf(d.sz), q = Math.max(1, Math.round(+d.q || 1)), sm = q * Math.max(0, +d.cost || 0);
    p.st[d.to][k] += q;
    PU.unshift({ d: DSH, s: d.sup, n: `${p.n} · ${d.sz}`, q, sm, pd: d.pd === 'В долг' ? 0 : sm, st: d.pd === 'В долг' ? 'Принят, долг' : 'Принят на склад' });
    if (S.s === 'stock' || S.s === 'money' || S.s === 'cat') render(); else go('stock');
    toast(`${ic('check', 16)}Принято: ${q} × ${esc(p.n)} (${d.sz}) в «${locN(d.to)}»`);
  }, frm => sizeSync(frm, 'cost'));
}
function moveForm(pi) {
  const p0 = PR[pi ?? 4], lo = lowPts(p0)[0];
  form('Перемещение товара', 'Например, со склада в точку, где закончился размер. Остатки обеих точек изменятся сразу.', [
    { k: 'fr', l: 'Откуда', t: 'select', o: locOpts(), v: 'wh' }, { k: 'to', l: 'Куда', t: 'select', o: locOpts(), v: lo ? lo.id : 'p2' },
    { k: 'it', l: 'Модель', t: 'select', o: prOpts(), v: p0.i, w: 1 },
    { k: 'sz', l: 'Размер', t: 'select', o: p0.sizes }, { k: 'q', l: 'Количество', t: 'number', req: 1, v: 2 }
  ], d => {
    if (d.fr === d.to) { toast(`${ic('alert', 16)}Откуда и куда — одна и та же точка`); return; }
    const p = PR[+d.it], k = p.sizes.indexOf(d.sz), q = Math.min(Math.max(1, Math.round(+d.q || 1)), p.st[d.fr][k]);
    if (!q) { toast(`${ic('alert', 16)}В «${locN(d.fr)}» нет размера ${d.sz}`); return; }
    p.st[d.fr][k] -= q; p.st[d.to][k] += q;
    MV.unshift({ d: DSH, fr: d.fr, to: d.to, it: p.i, sz: d.sz, q });
    ev(S.role === 'wh' ? 'wh' : 'sel', S.role === 'wh' ? WHN : (S.sid || locN(S.pt)), `переместил ${p.n} ${d.sz} × ${q}: ${locN(d.fr)} → ${locN(d.to)}`);
    if (S.s === 'stock' || S.s === 'cat' || S.s === 'dash') render(); else go('stock');
    toast(`${ic('check', 16)}${q} × ${esc(p.n)} (${d.sz}): ${locN(d.fr)} → ${locN(d.to)}`);
  }, frm => sizeSync(frm));
}
function prodModal(i) {
  const p = PR[i], t = qtyAll(p);
  const rows = LOC.map(l => `<tr><td><b>${l.n}</b><div class="sub">${esc(l.a)}</div></td>${p.st[l.id].map(q => `<td class="${q === 0 ? 'z' : q === 1 && l.id !== 'wh' ? 'bad-t' : ''}">${q}</td>`).join('')}<td><b>${qty(p, l.id)}</b></td><td class="r">${tg(qty(p, l.id) * p.p)}</td></tr>`).join('');
  sheet(p.n, `${p.art} · ${esc(p.cat)} · ${esc(p.col)}`, `<div class="pm"><div class="ph2 ${dark(p.hex) ? 'dark-sw' : 'light-sw'}" style="background:${p.hex}">${ic(CI[p.cat], 80)}</div>
    <div class="facts"><div>Цена<b>${tg(p.p)}</b></div>${S.role === 'own' || S.role === 'wh' ? `<div>Закуп<b>${tg(p.b)}</b></div><div>Наценка<b>${Math.round((p.p / p.b - 1) * 100)}%</b></div>` : ''}<div>Продано за 30 дней<b>${p.sold} шт</b></div><div>Остаток везде<b>${t} шт</b></div><div>Хватит на<b class="${cover(p) < 14 ? 'bad-t' : ''}">${cover(p)} дней</b></div></div></div>
    <div class="scroll" style="margin-top:18px"><table class="tbl mx"><thead><tr><th>Где лежит</th>${p.sizes.map(s => `<th>${s}</th>`).join('')}<th>Всего</th><th class="r">В рознице</th></tr></thead><tbody>${rows}
    <tr class="tot"><td>Итого</td>${allSz(p).map(q => `<td>${q}</td>`).join('')}<td>${t}</td><td class="r">${tg(t * p.p)}</td></tr></tbody></table></div>
    ${S.role === 'wh' ? `<div class="fa"><button class="btn ghost" data-act="mvp" data-arg="${i}">${ic('swap', 16)}Переместить</button><button class="btn" data-act="go" data-arg="recv">${ic('box', 16)}Приёмка</button></div>` : S.role === 'sel' ? `<div class="fa"><button class="btn" data-act="salep" data-arg="${i}">${ic('plus', 16)}Продать</button></div>` : ''}`);
}


/* ===== Касса ===== */
const PTN = [...PTS.map(l => [l.id, l.n]), ['on', 'Онлайн']];
const posLoc = () => S.pt === 'on' ? 'wh' : S.pt;
const cartSub = () => sum(S.cart.map(c => c.q * PR[c.i].p));
const cartDisc = () => Math.round(cartSub() * S.disc / 100 / 100) * 100;
const cartTot = () => cartSub() - cartDisc();
const hit = (p, q) => { q = q.trim().toLowerCase(); return !q || (p.n + ' ' + p.col + ' ' + p.art + ' ' + p.cat).toLowerCase().includes(q) || p.bc.some(c => c.includes(q)); };
function posTiles() {
  const L = posLoc(), q = S.pq.trim(), top = !q && S.pcat === 'Все';
  let fl = PR.filter(p => (S.pcat === 'Все' || p.cat === S.pcat) && hit(p, q));
  if (top) fl = [...fl].sort((a, b) => b.sold - a.sold);
  if (!fl.length) return `<p class="sub" style="padding:24px;text-align:center">Ничего не нашли по «${esc(q)}». Проверьте артикул, название или штрихкод.</p>`;
  return (top ? '<div class="pgh">Чаще всего покупают</div>' : '') + fl.map((p, k) => { const n = qty(p, L); return `<div class="prw${n ? '' : ' none'}" style="--i:${Math.min(k, 12)}">${sw(p, 18)}<div class="pn"><b>${esc(p.n)}</b><span>${esc(p.col)} · <span class="art">${p.art}</span></span></div><span class="pr">${tg(p.p)}</span>
    <div class="szr">${p.sizes.map((z, j) => { const c = p.st[L][j]; return `<button class="sz${c ? '' : ' z'}" data-act="${c ? 'qadd' : 'pz'}" data-arg="${c ? p.i + '|' + j : p.i}" title="${c ? `${z}: в точке ${c} шт` : `${z}: нет в этой точке — посмотреть в других`}"><b>${z}</b><small>${c || '—'}</small></button>`; }).join('')}</div></div>`; }).join('');
}
const curCl = () => CL.find(c => c.id === S.cl);
const maxBonus = () => Math.floor(cartTot() * BMAX / 100) * 100;
const bonusUse = () => { const c = curCl(); return S.bu && c ? Math.min(c.bn, maxBonus()) : 0; };
const payTot = () => cartTot() - bonusUse();
function clientBox() {
  const c = curCl();
  if (c) {
    return `<div class="clb"><span class="ava sm">${av(c.n)}</span><div class="tx"><b>${esc(c.n)}</b><span>${esc(c.ph)} · ${c.vs} ${plw(c.vs, 'покупка', 'покупки', 'покупок')} на ${money(c.sp)}</span></div><button class="ib sm" data-act="clx" aria-label="Убрать клиента из чека">${ic('x', 14)}</button></div>
    ${c.bn ? `<label class="bnu"><input type="checkbox" id="cbu"${S.bu ? ' checked' : ''}><span>Списать бонусы</span><b>${tg(S.cart.length ? Math.min(c.bn, maxBonus()) : c.bn)}</b><span class="sub">из ${tg(c.bn)}</span></label>` : '<span class="sub hint">Бонусов пока нет — начислим 2% с этой покупки</span>'}`; }
  return `<label class="inp s">${ic('phone', 16)}<input id="cph" type="tel" inputmode="tel" placeholder="Телефон клиента — бонусы 2%" value="${esc(S.ph)}" autocomplete="off" aria-label="Телефон клиента"></label>`;
}
const clAdd = () => `<div class="cln"><span class="sub">Нет в базе — добавьте за пару секунд:</span><div class="row2"><input id="cln" placeholder="Имя клиента" autocomplete="off" aria-label="Имя клиента"><select id="csrc" aria-label="Откуда узнал о магазине">${opts(srcOpts(), S.src)}</select><button class="mini acc" data-act="cladd">${ic('plus', 14)}В базу</button></div></div>`;
function clSug(d) {
  if (d.length < 3) return '';
  const f = CL.filter(c => dg(c.ph).includes(d)).slice(0, 3);
  return (f.length ? `<div class="chips sm">${f.map(c => `<button class="chip" data-act="clp" data-arg="${c.id}">${esc(c.n)} · …${c.ph.slice(-5)}</button>`).join('')}</div>` : '') + (d.length >= 11 && !f.length ? clAdd() : '');
}
function pickCl(id) {
  const c = CL.find(x => x.id === +id); if (!c) return;
  Object.assign(S, { cl: c.id, ph: c.ph, src: c.src || '', bu: false }); upCart();
  toast(`${ic('star', 16)}${esc(c.n)} · ${c.bn ? `бонусов на счету ${tg(c.bn)}` : 'бонусов пока нет'} · начислим 2%`);
}
function cartHTML() {
  const L = posLoc(), sub = cartSub(), dc = cartDisc(), bu = bonusUse(), tot = sub - dc - bu, n = sum(S.cart.map(c => c.q)), cash = +S.cash || 0, c = curCl();
  const items = S.cart.length ? S.cart.map((it, x) => { const p = PR[it.i], max = p.st[L][it.k]; return `<div class="ci">${sw(p, 16)}<div class="tx"><b>${esc(p.n)}</b><span>Размер <b>${p.sizes[it.k]}</b> · ${esc(p.col)}</span></div>
      <div class="qs"><button data-act="cq" data-arg="${x}|-1" aria-label="Меньше">${ic('minus', 14)}</button><b>${it.q}</b><button data-act="cq" data-arg="${x}|1" aria-label="Больше"${it.q >= max ? ' disabled' : ''}>${ic('plus', 14)}</button></div>
      <div class="am">${tg(it.q * p.p)}</div><button class="ib sm" data-act="cdel" data-arg="${x}" aria-label="Убрать из чека">${ic('x', 14)}</button></div>`; }).join('')
    : `<div class="empty">${ic('scan', 30)}<b>Чек пустой</b><span>Отсканируйте вещь или нажмите размер в списке</span></div>`;
  const add = c && tot > 0 ? Math.round(tot * BON / 10) * 10 : 0;
  return `<div class="ch"><div><h3>Чек №${DB.no + 1}</h3><div class="sub">${locN(S.pt)} · ${S.sid ? 'продавец ' + esc(S.sid) : 'продавец не выбран'}</div></div>${S.cart.length || c || S.sid ? '<button class="mini" data-act="cclr">Новый чек</button>' : ''}</div>
  <div class="sid${S.sid ? '' : ' need'}"><span>${S.sid ? 'Продаёт' : 'Кто продаёт? Выберите себя'}</span><div class="chips sm">${staffN(S.pt).map(q => chip(S.sid === q, 'sid', q, q)).join('')}</div></div>
  <div class="clw">${clientBox()}<div class="csug" id="csug">${c ? '' : clSug(dg(S.ph))}</div></div>
  <div class="cis">${items}</div>
  <div class="cf">
    <div class="rw"><span>Скидка</span><div class="chips sm">${[0, 5, 10, 15].map(d => chip(S.disc === d, 'disc', d, d ? d + '%' : 'Нет')).join('')}</div></div>
    <div class="pays">${PAY.map(p => `<button class="payb${S.pay === p ? ' on' : ''}" data-act="payw" data-arg="${p}">${p}</button>`).join('')}</div>
    ${S.pay === 'Наличные' ? `<div class="rw"><label class="inp s cash">${ic('wallet', 16)}<input id="ccash" type="number" inputmode="numeric" min="0" step="100" placeholder="Получено наличными" value="${esc(S.cash)}" aria-label="Получено наличными"></label><span id="chg" class="sub">${cash >= tot && tot ? 'Сдача <b>' + tg(cash - tot) + '</b>' : cash ? '<span class="bad-t">Не хватает ' + tg(tot - cash) + '</span>' : ''}</span></div>` : ''}
    <div class="tt"><div><span>${n} ${plw(n, 'вещь', 'вещи', 'вещей')}</span><span>${tg(sub)}</span></div>${dc ? `<div><span>Скидка ${S.disc}%</span><span>−${tg(dc)}</span></div>` : ''}${bu ? `<div><span>Бонусами</span><span>−${tg(bu)}</span></div>` : ''}<div class="big"><span>К оплате</span><span>${tg(tot)}</span></div>${add ? `<div class="bn"><span>Клиенту начислим</span><span>+${tg(add)} бонусов</span></div>` : ''}</div>
    <button class="btn pay" data-act="ckout"${S.cart.length && S.sid ? '' : ' disabled'}>${ic('check', 18)}${!S.cart.length ? 'Пробить чек' : !S.sid ? 'Сначала выберите продавца' : `Оплатить · ${tg(tot)}`}<kbd>F9</kbd></button>
  </div>`;
}
function bindCart() {
  const ph = $('#cph'), cash = $('#ccash'), bu = $('#cbu');
  if (ph) ph.addEventListener('input', e => {
    S.ph = e.target.value; const d = dg(S.ph), ex = d.length >= 11 && CL.find(c => dg(c.ph) === d);
    if (ex) return pickCl(ex.id);
    $('#csug').innerHTML = clSug(d);
  });
  if (ph) ph.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('#csug [data-act="clp"]'); if (b) pickCl(b.dataset.arg); else if ($('#cln')) $('#cln').focus(); } });
  if (bu) bu.addEventListener('change', e => { S.bu = e.target.checked; upCart(); });
  if (cash) cash.addEventListener('input', e => { S.cash = e.target.value; const t = payTot(), v = +S.cash || 0; $('#chg').innerHTML = v >= t && t ? 'Сдача <b>' + tg(v - t) + '</b>' : v ? '<span class="bad-t">Не хватает ' + tg(t - v) + '</span>' : ''; });
}
function clAddNow() {
  const d = dg(S.ph), n = ($('#cln')?.value || '').trim();
  if (d.length < 11) { toast(`${ic('alert', 16)}Введите номер полностью`); return; }
  if (!n) { toast(`${ic('alert', 16)}Впишите имя клиента`); $('#cln')?.focus(); return; }
  const id = Date.now(); CL.unshift({ id, n, ph: fmtPh(d), sp: 0, vs: 0, last: '—', src: $('#csrc')?.value || '', bn: 0, nw: 1, by: S.sid || locN(S.pt) });
  S.src = CL[0].src; pickCl(id); toast(`${ic('check', 16)}${esc(n)} добавлен в базу клиентов`);
}
const focusScan = () => { const q = $('#pq'); if (q && matchMedia('(pointer:fine)').matches) q.focus({ preventScroll: true }); };
const cbarHTML = () => { const n = sum(S.cart.map(c => c.q)); return n ? `<span>${ic('scan', 16)}В чеке ${n} ${plw(n, 'вещь', 'вещи', 'вещей')}</span><b>${tg(payTot())} →</b>` : ''; };
const upCart = () => { const c = $('#cart'), f = document.activeElement?.id; if (c) { c.innerHTML = cartHTML(); bindCart(); if (f && f !== 'pq' && $('#' + f)) { const e = $('#' + f); e.focus({ preventScroll: true }); if (e.setSelectionRange && e.type !== 'number') e.setSelectionRange(e.value.length, e.value.length); } } const b = $('#cbar'); if (b) { b.innerHTML = cbarHTML(); b.classList.toggle('on', S.cart.length > 0); } };
function addCart(i, k) {
  const p = PR[i], max = p.st[posLoc()][k], ex = S.cart.find(c => c.i === i && c.k === k);
  if ((ex ? ex.q : 0) >= max) { toast(`${ic('alert', 16)}В «${locN(posLoc())}» больше нет ${p.n} ${p.sizes[k]}`); return; }
  if (ex) ex.q++; else S.cart.push({ i, k, q: 1 });
  upCart(); toast(`${ic('check', 16)}В чек: ${esc(p.n)}, ${p.sizes[k]}`);
}
function sizePick(i) {
  const p = PR[i], L = posLoc(), here = qty(p, L);
  const others = k => LOC.filter(l => l.id !== L && p.st[l.id][k] > 0);
  sheet(p.n, `${esc(p.col)} · ${p.art} · ${tg(p.p)} · в «${locN(L)}» ${here} шт`, `<p class="sub" style="margin:14px 0 10px">Выберите размер покупателя</p><div class="szg">${p.sizes.map((s, k) => {
    const q = p.st[L][k];
    if (q) return `<button class="szb" data-act="psz" data-arg="${i}|${k}"><b>${s}</b><span>${q} шт здесь</span></button>`;
    const o = others(k);
    return `<div class="szb z"><b>${s}</b><span>${o.length ? 'нет здесь, привезти из:' : 'нигде нет'}</span>${o.slice(0, 2).map(l => `<button class="mini" data-act="pmv" data-arg="${i}|${k}|${l.id}" title="Перевезти 1 шт и сразу добавить в чек">${l.n} · ${p.st[l.id][k]} шт</button>`).join('')}</div>`;
  }).join('')}</div>
  <p class="sub" style="margin-top:14px">Штрихкод размера ${p.sizes[0]}: <span class="mono">${p.bc[0]}</span> — сканер на кассе сразу добавит нужный размер в чек.</p>`);
}
/* Терминал: касса сама отправляет сумму на Kaspi / Halyk и ждёт ответ (в демо — имитация) */
const TERM = { kaspi: { n: 'Kaspi', m: 'Kaspi Smart POS' }, halyk: { n: 'Halyk', m: 'Halyk POS' } };
let TP = 0;
function termModal(tot) {
  const b = PACC[S.pay], T = TERM[b], qr = /QR/.test(S.pay), tok = ++TP, op = String(Date.now()).slice(-7);
  const how = qr ? 'Клиент сканирует QR в приложении' : S.pay === 'Kaspi Red' ? 'Клиент подтверждает Kaspi Red в приложении' : 'Клиент прикладывает карту';
  const st = ['Сумма отправлена на терминал', how, 'Терминал подтвердил оплату'];
  sheet(`Оплата через терминал ${T.n}`, `${locN(S.pt)} · ${esc(S.pay)} · касса сама передала сумму — вручную вводить не нужно`, `<div class="tw">
    <div class="term ${b}"><div class="tsc"><div class="tb">${T.m}</div><div class="ta">${tg(tot)}</div><div class="tq" id="tq">${qr ? `<svg viewBox="0 0 21 21" aria-hidden="true">${Array.from({ length: 441 }, (_, i) => { const x = i % 21, y = i / 21 | 0, f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13), r = f ? ((x % 14 === 0 || x % 14 === 6 || y % 14 === 0 || y % 14 === 6) || (x % 14 > 1 && x % 14 < 5 && y % 14 > 1 && y % 14 < 5)) : ((x * 7 + y * 13 + x * y + tot) % 5 < 2); return r ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : ''; }).join('')}</svg>` : ic('card', 54)}</div><div class="tm" id="tm">Связь с кассой…</div></div><div class="tk"><i></i><i></i><i></i></div></div>
    <div class="tst"><ol class="stp" id="tst">${st.map((x, i) => `<li class="${i ? '' : 'cur'}">${x}</li>`).join('')}</ol>
      <p class="sub" style="margin:14px 0 0">В рабочей версии касса и терминал в одной сети: сумма уходит на терминал сама, а ответ «оплачено» закрывает чек и сразу попадает в отчёт по счёту ${T.n}.</p>
      <div class="ta2"><button class="btn ghost" data-act="tcan">Отменить оплату</button></div></div></div>`);
  const live = () => TP === tok && !modal.hidden && $('#tst');
  const set = (k, m) => { if (!live()) return 0; $$('#tst li').forEach((li, i) => li.className = i < k ? 'dn' : i === k ? 'cur' : ''); $('#tm').textContent = m; return 1; };
  setTimeout(() => set(1, qr ? 'Отсканируйте QR' : S.pay === 'Kaspi Red' ? 'Подтвердите в Kaspi.kz' : 'Приложите карту'), 900);
  setTimeout(() => { if (set(3, 'Оплачено ✓')) { $('.term').classList.add('paid'); setTimeout(() => { if (live()) { TP++; closeM(); checkout(op); } }, 900); } }, 3400);
}
function checkout(op) {
  if (!S.cart.length) return;
  if (!S.sid) return needSel('Выберите, кто продаёт — чек запишется на этого продавца');
  const L = posLoc(), cl = curCl(), bu = bonusUse(), tot = cartTot() - bu;
  if (S.pay === 'Наличные' && S.cash && +S.cash < tot) { toast(`${ic('alert', 16)}Наличных не хватает: нужно ещё ${tg(tot - S.cash)}`); return; }
  if (S.pay !== 'Наличные' && typeof op !== 'string') { if (!modal.hidden && $('.tw')) return; return termModal(tot); }
  const items = S.cart.map(c => { const p = PR[c.i], was = p.st[L][c.k]; p.st[L][c.k] = Math.max(0, was - c.q); p.sold += c.q; return { i: c.i, sz: p.sizes[c.k], k: c.k, q: c.q, pr: p.p, was }; });
  DS[TODAY - 1][S.pt] += tot;
  const r = { no: ++DB.no, t: nowHM(), c: S.pt, sel: S.sid, items, disc: cartDisc(), dp: S.disc, bu, cl: cl ? cl.n : '', bn: cl ? Math.round(tot * BON / 10) * 10 : 0, pay: S.pay, ph: cl ? cl.ph : '', src: cl ? cl.src || '' : S.src, cash: S.pay === 'Наличные' ? +S.cash || 0 : 0, s: tot, nw: 1, op: typeof op === 'string' ? op : '' };
  RC.unshift(r);
  if (cl) { cl.bn = cl.bn - bu + r.bn; cl.sp += tot; cl.vs++; cl.last = 'сегодня'; }
  ev('sel', r.sel, `пробил чек №${r.no} на ${tg(tot)} · ${locN(S.pt)}`);
  const c = crBy(S.src); if (c) { c.sl++; c.rv += tot; }
  Object.assign(S, { cart: [], disc: 0, ph: '', src: '', cash: '', pay: 'Kaspi QR', sid: null, cl: null, bu: false });
  render(); rcModal(r.no, true);
}
function rcModal(no, fresh) {
  const r = findRc(no); if (!r) return;
  const L = r.c === 'on' ? 'wh' : r.c, loc = LOC.find(l => l.id === r.c), sub = sum(r.items.map(x => x.q * x.pr));
  const paper = `<div class="rcp${r.ret ? ' ret' : ''}"><div class="rh"><b>ГАРДЕРОБ</b><span>мужская одежда</span><span>${loc ? esc(loc.a) : 'Интернет-магазин, доставка по городу'}</span></div>
    <div class="rm"><span>Чек №${r.no}</span><span>${r.dt || TODAY + '.12.2026'} ${r.t}</span></div><div class="rm"><span>Продавец</span><span>${esc(r.sel)}</span></div><hr>
    ${r.items.map(x => { const p = PR[x.i]; return `<div class="rl"><span>${esc(p.n)}, ${esc(p.col.toLowerCase())}<small>${p.art} · размер ${x.sz}${x.q > 1 ? ` · ${x.q} × ${tg(x.pr)}` : ''}</small></span><b>${tg(x.q * x.pr)}</b></div>`; }).join('')}<hr>
    ${r.disc || r.bu ? `<div class="rm"><span>Сумма</span><span>${tg(sub)}</span></div>` : ''}${r.disc ? `<div class="rm"><span>Скидка ${r.dp || ''}%</span><span>−${tg(r.disc)}</span></div>` : ''}${r.bu ? `<div class="rm"><span>Оплачено бонусами</span><span>−${tg(r.bu)}</span></div>` : ''}
    <div class="rt"><span>ИТОГО</span><span>${tg(r.s)}</span></div><div class="rm"><span>${esc(r.pay)}</span><span>${tg(r.cash || r.s)}</span></div>${r.op ? `<div class="rm"><span>Терминал ${TERM[PACC[r.pay]].n}</span><span>оп. ${r.op}</span></div>` : ''}
    ${r.cash > r.s ? `<div class="rm"><span>Сдача</span><span>${tg(r.cash - r.s)}</span></div>` : ''}
    ${r.cl ? `<hr><div class="rm"><span>Клиент</span><span>${esc(r.cl)}</span></div>${r.bn ? `<div class="rm"><span>Начислено бонусов</span><span>+${tg(r.bn)}</span></div>` : ''}` : ''}${r.ret ? `<div class="rv">ВОЗВРАТ · ${r.ret}</div>` : ''}<p class="rf">Обмен и возврат — 14 дней с чеком и бирками.<br>Спасибо за покупку!</p></div>`;
  const side = fresh ? `<div class="rs"><div class="ok">${ic('check', 22)}</div><h3>Оплачено ${tg(r.s)}</h3><p class="sub">Чек записан. Вот что изменилось в системе:</p>
      ${r.op ? `<div class="li"><span class="ico good">${ic('card', 18)}</span><div class="tx"><b>Терминал ${TERM[PACC[r.pay]].n} подтвердил оплату</b><span>${esc(r.pay)} · операция ${r.op} · ${tg(r.s)} — уже в «Касса и счета» на счёте ${TERM[PACC[r.pay]].n}</span></div></div>` : ''}
      <div class="li"><span class="ico good">${ic('box', 18)}</span><div class="tx"><b>Остатки «${locN(L)}»</b><span>${r.items.map(x => `${esc(PR[x.i].n)} ${x.sz}: ${x.was} → ${PR[x.i].st[L][x.k]}`).join('<br>')}</span></div></div>
      <div class="li"><span class="ico info">${ic('bag', 18)}</span><div class="tx"><b>Выручка сегодня</b><span>${tg(dayTot(TODAY))} — уже на обзоре и в отчётах</span></div></div>
      ${crBy(r.src) ? `<div class="li"><span class="ico warn">${ic('target', 18)}</span><div class="tx"><b>Окупаемость рекламы</b><span>Продажа засчитана кампании «${esc(srcName(r.src))}»</span></div></div>` : ''}
      ${r.cl ? (() => { const c = CL.find(x => x.n === r.cl && x.ph === r.ph); return `<div class="li"><span class="ico good">${ic('star', 18)}</span><div class="tx"><b>Клиент ${esc(r.cl)}</b><span>${r.bu ? `Списано ${tg(r.bu)} бонусов · ` : ''}начислено +${tg(r.bn)} · на счету ${tg(c ? c.bn : r.bn)}</span></div></div>`; })() : ''}</div>` : '';
  sheet(fresh ? 'Продажа прошла' : `Чек №${r.no}`, `${locN(r.c)} · ${r.t} · ${esc(r.sel)}`, `<div class="rcw${fresh ? '' : ' one'}">${paper}${side}</div>
    <div class="fa">${!fresh && !r.ret && S.role === 'sel' ? `<button class="btn ghost" data-act="rret" data-arg="${r.no}">${ic('undo', 16)}Оформить возврат</button>` : ''}
    <button class="btn ghost" data-act="rprn">${ic('printer', 16)}Печать</button>${r.ph && S.role !== 'own' ? `<button class="btn ghost" data-act="rwa" data-arg="${r.no}">${ic('msg', 16)}Чек в WhatsApp</button>` : ''}
    <button class="btn" data-act="${fresh ? 'nextc' : 'close'}">${fresh ? ic('plus', 16) + 'Следующий покупатель <kbd>Enter</kbd>' : 'Закрыть'}</button></div>`);
}
function refund(no) {
  const r = RC.find(x => x.no === no); if (!r || r.ret) return;
  const L = r.c === 'on' ? 'wh' : r.c;
  r.items.forEach(x => { PR[x.i].st[L][x.k] += x.q; PR[x.i].sold = Math.max(0, PR[x.i].sold - x.q); });
  DS[TODAY - 1][r.c] = Math.max(0, DS[TODAY - 1][r.c] - r.s);
  const c = crBy(r.src); if (c) { c.sl = Math.max(0, c.sl - 1); c.rv = Math.max(0, c.rv - r.s); }
  r.ret = nowHM(); DB.ret = (DB.ret || 0) + 1;
  ev('sel', r.sel, `оформил возврат по чеку №${r.no} на ${tg(r.s)}`);
  render(); rcModal(no, false);
  toast(`${ic('undo', 16)}Возврат ${tg(r.s)}: вещи вернулись в остаток «${locN(L)}»`);
}

/* ===== Сохранение демо ===== */
const KEY = 'garderob-demo-men-v6';
function snap() {
  return { day: TODAY, st: PR.map(p => p.st), sold: PR.map(p => p.sold), ds: DS, rc: RC, db: DB, ld: LD, cr: CR.map(c => [c.sl, c.rv, c.ld, c.on]), ex: EXP.map(e => e.v), mv: MV, pu: PU, ev: EV, ord: ORD, xp: XP, cl: CL, inc: INC, inv: INVH, pp: PR.map(p => [p.p, p.mkd || 0]) };
}
function save() { if (S.wiped) return; try { localStorage.setItem(KEY, JSON.stringify(snap())); } catch (e) { /* в песочнице хранилище может быть закрыто */ } }
function wipe() { S.wiped = 1; try { localStorage.removeItem(KEY); localStorage.removeItem(RKEY); } catch (e) { /* нет доступа к хранилищу */ } }
function load() {
  let d; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return; }
  if (!d || d.day !== TODAY || d.st.length !== PR.length) return;
  PR.forEach((p, k) => { p.st = d.st[k]; p.sold = d.sold[k]; });
  DS.splice(0, DS.length, ...d.ds); RC.splice(0, RC.length, ...d.rc); Object.assign(DB, d.db);
  LD.splice(0, LD.length, ...d.ld); CR.forEach((c, k) => { [c.sl, c.rv, c.ld, c.on] = d.cr[k]; });
  EXP.forEach((e, k) => { e.v = d.ex[k]; }); MV.splice(0, MV.length, ...d.mv); PU.splice(0, PU.length, ...d.pu);
  if (d.ev) EV.splice(0, EV.length, ...d.ev);
  if (d.ord) ORD.splice(0, ORD.length, ...d.ord);
  if (d.xp) XP.splice(0, XP.length, ...d.xp);
  if (d.cl) CL.splice(0, CL.length, ...d.cl);
  if (d.inc) INC.splice(0, INC.length, ...d.inc);
  if (d.inv) INVH.splice(0, INVH.length, ...d.inv);
  if (d.pp) d.pp.forEach((x, i) => { if (PR[i]) { PR[i].p = x[0]; PR[i].mkd = x[1]; } });
  LD.forEach(l => { l.typing = 0; });
}

/* ===== Кабинеты и права ===== */
const RKEY = 'garderob-role-v1';
const WHN = 'Бекзат', MGRN = 'Алия';
const av = n => String(n).replace(/[^A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]/g, '').slice(0, 2).toUpperCase();
const HM = +HOUR.slice(0, 2) * 60 + +HOUR.slice(3);
const hm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(Math.round(m) % 60)}`;
const XP = [ // расходы из кассы сегодня
  [HM - 25, 'p2', 'Нурлан', 'Вода и еда', 2800, 'Обед'], [HM - 70, 'p1', 'Тимур', 'Такси', 2200, 'Такси до склада за размером'],
  [HM - 140, 'p3', 'Санжар', 'Вода и еда', 1600, 'Вода и чай'], [HM - 190, 'p2', 'Алия', 'Такси', 3400, 'Такси — отвезти заказ клиенту'], [HM - 260, 'p2', 'Ерлан', 'Хозтовары', 2900, 'Средство для стёкол']
].filter(x => x[0] >= 600).map(([m, pt, who, cat, s, x]) => ({ pt, who, cat, s, x, t: hm(m) }));
const nowM = () => { if (!DEC) return HM; const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const dayPlan = pt => { const a = DS.slice(Math.max(0, TODAY - 8), TODAY - 1).map(x => x[pt]); return Math.round(sum(a) / Math.max(1, a.length) * 1.08 / 10000) * 10000; };
const unread = () => sum(LD.map(l => ensure(l).un || 0));
const ROLES = {
  own: {
    t: 'Владелец', who: () => 'Азамат', ic: 'eye', home: 'dash', bell: 'leads',
    d: 'Видит всё: выручку, остатки, заявки, рекламу, прибыль и работу каждого сотрудника. Ничего не вводит — только контролирует.',
    can: ['Выручка и прибыль в реальном времени', 'Деньги в кассах и на счетах Kaspi и Halyk', 'Продажи и расходы каждого продавца'],
    nav: [
      { id: 'dash', t: 'Обзор', i: 'grid', g: 'Бизнес' }, { id: 'sales', t: 'Продажи', i: 'bag', g: 'Бизнес' },
      { id: 'leads', t: 'Заявки', i: 'inbox', g: 'Бизнес', b: () => LD.filter(l => l.st === 0).length }, { id: 'team', t: 'Команда', i: 'users', g: 'Бизнес' }, { id: 'clients', t: 'Клиенты', i: 'star', g: 'Бизнес' },
      { id: 'stock', t: 'Остатки', i: 'box', g: 'Товар', b: () => lowList().length }, { id: 'cat', t: 'Ассортимент', i: 'hanger', g: 'Товар' }, { id: 'reorder', t: 'Дозаказ', i: 'truck', g: 'Товар', b: () => reoAll().filter(r => r.urg === 2).length },
      { id: 'cash', t: 'Касса и счета', i: 'cash', g: 'Деньги' }, { id: 'ads', t: 'Реклама', i: 'target', g: 'Деньги' }, { id: 'money', t: 'Финансы', i: 'wallet', g: 'Деньги' }]
  },
  sel: {
    t: 'Касса точки', who: () => locN(S.pt), ic: 'scan', home: 'pos', get bell() { return S.pt === LP ? 'chat' : ''; },
    d: 'Общий компьютер в магазине с принтером чеков. Один вход на точку: продавец выбирает себя в каждом чеке, заявке и расходе.',
    can: ['Касса: скан, артикул, клиент и оплата за минуту', 'Продажа записывается на выбранного продавца', 'Расходы из кассы: вода, еда, такси', 'Точка 2 ведёт заявки WhatsApp и Instagram'],
    btn: () => `<button class="btn new" data-act="xp">${ic('cash', 16)}Расход из кассы</button>`,
    nav: [{ id: 'pos', t: 'Касса', i: 'scan', g: 'Работа' }, { id: 'my', t: 'Продажи точки', i: 'bag', g: 'Работа' }, { id: 'clients', t: 'Клиенты', i: 'star', g: 'Работа' }, { id: 'stock', t: 'Наличие', i: 'box', g: 'Товар' }, { id: 'cat', t: 'Ассортимент', i: 'hanger', g: 'Товар' }]
  },
  wh: {
    t: 'Склад', who: () => WHN, ic: 'box', home: 'recv',
    d: 'Принимает товар от поставщиков по накладной или фото, перемещает вещи между складом и точками.',
    can: ['Приёмка по электронной накладной', 'Распознавание фото накладной', 'Заявка поставщику в PDF по продажам'],
    btn: () => `<button class="btn new" data-act="go" data-arg="recv">${ic('plus', 16)}Новая приёмка</button>`,
    nav: [{ id: 'recv', t: 'Приёмка', i: 'truck', g: 'Склад', b: () => PU.filter(p => p.st === 'В пути').length }, { id: 'stock', t: 'Остатки', i: 'box', g: 'Склад' }, { id: 'reorder', t: 'Дозаказ', i: 'doc', g: 'Склад', b: () => reoAll().filter(r => r.urg === 2).length }, { id: 'cat', t: 'Ассортимент', i: 'hanger', g: 'Склад' }]
  }
};
const role = () => ROLES[S.role] || ROLES.own;
(() => {
  const A = { id: 'abc', t: 'Анализ товара', i: 'chart', g: 'Товар' }, H = { id: 'help', t: 'Инструкция', i: 'book', g: 'Помощь' };
  const o = ROLES.own.nav; o.splice(o.findIndex(n => n.id === 'cat') + 1, 0, A); o.splice(o.findIndex(n => n.id === 'reorder') + 1, 0, { id: 'inv', t: 'Инвентаризация', i: 'clip', g: 'Товар' }); o.push(H);
  ROLES.sel.nav.push({ id: 'inv', t: 'Инвентаризация', i: 'clip', g: 'Товар' }, H);
  const w = ROLES.wh.nav; w.push({ ...A, g: 'Склад' }, { id: 'inv', t: 'Инвентаризация', i: 'clip', g: 'Склад' }, H);
})();
const isLd = () => S.role === 'sel' && S.pt === LP;
const navOf = r => r === 'sel' && S.pt === LP ? [...ROLES.sel.nav.slice(0, 3), { id: 'chat', t: 'Чаты', i: 'msg', g: 'Заявки', b: unread }, { id: 'leads', t: 'Воронка', i: 'inbox', g: 'Заявки' }, ...ROLES.sel.nav.slice(3)] : ROLES[r].nav;
function needSel(t) {
  toast(`${ic('alert', 16)}${t || 'Сначала выберите, кто из продавцов ведёт заявку'}`);
  $$('.sid.need,.who-l.need').forEach(w => { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); });
}
function setRole(r, pt) {
  S.role = r;
  if (r === 'sel' && pt) S.pt = pt;
  if (S.pt === 'on') S.pt = 'p2';
  NAV = navOf(r); S.sid = null; S.cart = []; S.disc = 0; S.cid = null; S.rv = null; S.ready = false;
  try { localStorage.setItem(RKEY, JSON.stringify({ r, pt: S.pt })); } catch (e) { /* хранилище закрыто */ }
  const w = $('#who'); if (w) w.hidden = true;
  document.documentElement.classList.remove('locked');
  const h = `#v4-${ROLES[r].home}`;
  if (location.hash === h) route(); else location.hash = h;
}
function whoShow() {
  let w = $('#who');
  if (!w) { document.body.insertAdjacentHTML('beforeend', '<div class="who" id="who" role="dialog" aria-modal="true" aria-label="Вход в систему"></div>'); w = $('#who'); }
  const cards = Object.entries(ROLES).map(([id, r], k) => `<div class="wc" data-act="role" data-arg="${id}" tabindex="0" role="button" style="animation-delay:${k * 60}ms">
    <span class="wi">${ic(r.ic, 22)}</span><h3>${r.t}</h3><b class="wn">${id === 'sel' ? 'Один вход на точку' : esc(r.who())}</b><p>${r.d}</p>
    <ul>${r.can.map(x => `<li>${ic('check', 14)}<span>${x}</span></li>`).join('')}</ul>
    ${id === 'sel' ? `<div class="chips sm">${PTS.map(l => chip(S.wpt === l.id, 'wsel', l.id, l.n + (l.id === LP ? ' · заявки' : ''))).join('')}</div>` : ''}
    <span class="go">Войти ${ic('arrow', 15)}</span></div>`).join('');
  w.innerHTML = `<div class="wb"><div class="brand"><span class="logo">${ic('hanger', 19)}</span><span>Гардероб<small>Мужская одежда · 3 магазина</small></span></div>
    <h1>Кто входит в систему?</h1><p>На каждой точке общий компьютер с кассой: продавец выбирает себя в чеке, заявке и расходе. Заявки WhatsApp ведёт Точка 2, приход товара вносит склад. Владелец ничего не вводит — он видит всё и контролирует.</p>
    <div class="wg">${cards}</div>
    <p class="sub">Демо: переключайтесь между кабинетами — действие сотрудника сразу видно владельцу на «Обзоре» и в «Команде».${S.role ? ' <button class="lnk" data-act="whox">Вернуться в кабинет</button>' : ''}</p></div>`;
  w.hidden = false;
  document.documentElement.classList.add('locked');
}

/* Журнал действий: кто что сделал */
const EV = [];
const RI = { sel: 'scan', mgr: 'msg', wh: 'box', own: 'eye' }, RC2 = { sel: 'good', mgr: 'info', wh: 'warn', own: '' };
function ev(r, who, x) { EV.unshift({ t: nowHM(), r, who, x }); EV.splice(40); }
const evLi = e => `<div class="li"><span class="ico ${RC2[e.r]}">${ic(RI[e.r], 17)}</span><div class="tx"><b>${esc(e.who)} <span class="rl">${ROLES[e.r].t.toLowerCase()}</span></b><span>${esc(e.x)}</span></div><span class="tm r">${e.t}</span></div>`;

/* Чаты: переписка по каждой заявке */
const STG = { del: ['Новая', 'В работе', 'Ждём оплату', 'Доставка', 'Выполнена', 'Отказ'], shop: ['Новая', 'В работе', 'Вещь отложена', 'Ждём в точке', 'Купил', 'Отказ'] };
const NXT = { del: ['Взять в работу', 'Выставить счёт', 'Оплачено', 'Доставлено'], shop: ['Взять в работу', 'Отложить вещь', 'Клиент придёт', 'Купил в точке'] };
const fnOf = l => l.to === 'Доставка' ? 'del' : 'shop';
const stN = l => STG[fnOf(l)][l.st];
const FF = ['Собрать заказ', 'Упаковать', 'Передать курьеру'], FFD = ['Заказ собран на складе', 'Заказ упакован', 'Передан курьеру'];
const ffOf = l => l.ff == null ? (l.ff = l.st === 3 ? l.id % 4 : l.st > 3 ? 3 : 0) : l.ff;
const nxtOf = l => fnOf(l) === 'del' && l.st === 3 && ffOf(l) < 3 ? FF[ffOf(l)] : NXT[fnOf(l)][l.st];
const ffBadge = l => fnOf(l) === 'del' && l.st === 3 ? `<div class="meta">${badge(ffOf(l) ? FFD[ffOf(l) - 1] : 'Ждёт сборки', ffOf(l) === 3 ? 'info' : 'warn')}</div>` : '';
const chv = l => l.via === 'WhatsApp' ? 'wa' : l.via === 'Direct' ? 'ig' : 'ph';
const viaN = l => l.via === 'Direct' ? 'Instagram Direct' : l.via;
function clk(l) {
  const t = l.t, mm = /(\d+) мин/.exec(t), hh = /(\d+) ч/.exec(t);
  if (t === 'только что') return { m: l.at || HM, d: '' };
  if (mm) return { m: Math.max(600, HM - +mm[1]), d: '' };
  if (hh) return { m: Math.max(600, HM - +hh[1] * 60), d: '' };
  return { m: 660 + (l.id * 37) % 420, d: t === 'вчера' ? 'Вчера' : t };
}
function ensure(l) {
  if (!l.m) { l.m = genMsgs(l); l.un = l.st === 0 ? 1 + l.id % 2 : 0; }
  return l;
}
function genMsgs(l) {
  const p = PR[l.it], nm = l.n.split(' ')[0], c = crBy(l.src), b = clk(l), T = d => hm(b.m + d), del = l.to === 'Доставка';
  const rt = l.rt = l.st ? 2 + (l.id * 7) % 10 : 0, M = [];
  const pt = LOC.find(x => x.n === l.to);
  if (b.d) M.push({ k: 'day', x: b.d });
  if (l.via === 'Звонок') M.push({ k: 'sys', x: `Входящий звонок · ${l.ph} · 2 мин`, t: T(0) }, { me: 1, note: 1, x: `Заметка: спрашивал(а) ${p.n.toLowerCase()}, ${p.col.toLowerCase()}${l.sz !== 'ONE' ? `, размер ${l.sz}` : ''}. Продолжаем в WhatsApp`, t: T(1) });
  else M.push({ x: `Здравствуйте! ${p.n} ${p.col.toLowerCase()}${l.sz !== 'ONE' ? ` в размере ${l.sz}` : ''} есть в наличии? Увидел вашу рекламу в ${c && c.sp ? c.ch : 'Instagram'}`, t: T(0) });
  if (l.st >= 1) {
    M.push({ me: 1, x: `Здравствуйте, ${nm}! Да, есть. ${p.n} — ${tg(p.p)}. ${del ? 'Можем привезти сегодня, доставка по городу бесплатная.' : `Можем отложить в «${l.to}» до вечера.`}`, t: T(rt) });
    if (l.st === 5) {
      M.push({ x: l.why === 'Дорого' ? 'Дороговато для меня, подумаю' : `Жаль, мне нужен ${l.sz}, а его уже нет. Напишите, если появится`, t: T(rt + 6) },
        { me: 1, x: 'Поняла, обязательно напишу, когда придёт поставка', t: T(rt + 8) }, { k: 'sys', x: `Заявка закрыта: ${l.why || 'отказ'}` });
      return M;
    }
    M.push({ x: del ? 'Давайте с доставкой' : 'Отложите, пожалуйста, вечером заеду', t: T(rt + 4) });
  }
  if (l.st >= 2) M.push(del ? { me: 1, k: 'bill', x: tg(p.p), t: T(rt + 6) } : { me: 1, x: `Отложили на ваше имя. Ждём до 21:00${pt ? `: ${pt.a}` : ''}`, t: T(rt + 6) });
  if (l.st >= 3) M.push(del ? { k: 'sys', x: `Оплата Kaspi получена · ${tg(p.p)}`, t: T(rt + 15) } : { x: 'Буду около семи', t: T(rt + 9) });
  if (l.st >= 4) M.push(del ? { x: 'Получил, всё подошло. Спасибо!', t: T(rt + 160) } : { k: 'sys', x: `Купил в «${l.to}» · чек пробил продавец`, t: T(rt + 200) });
  return M;
}
function msgHTML(m, l) {
  if (m.k === 'day') return `<div class="day">${esc(m.x)}</div>`;
  if (m.k === 'sys') return `<div class="sys">${esc(m.x)}${m.t ? ` · ${m.t}` : ''}</div>`;
  const p = PR[l.it];
  const body = m.k === 'bill' ? `<div class="bill"><span>${ic('wallet', 15)}Счёт на оплату · Kaspi</span><b>${esc(m.x)}</b><small>${esc(p.n)}${l.sz !== 'ONE' ? `, размер ${l.sz}` : ''}</small></div>`
    : m.k === 'prod' ? `<div class="pcard">${sw(p, 24)}<div><b>${esc(p.n)}</b><small>${esc(p.col)} · ${tg(p.p)}</small><small>В наличии: ${p.sizes.filter((s, k) => LOC.some(x => p.st[x.id][k] > 0)).join(', ') || 'нет'}</small></div></div>`
    : `<p>${esc(m.x)}</p>`;
  return `<div class="msg${m.me ? ' me' : ''}${m.note ? ' note' : ''}">${body}<time>${m.t || ''}${m.me && !m.note ? ' ✓✓' : ''}</time></div>`;
}
const thrInner = l => l.m.map(m => msgHTML(m, l)).join('') + (l.typing ? '<div class="msg typing"><p><i></i><i></i><i></i></p></div>' : '');
function thread(l, ro) {
  const c = crBy(l.src);
  if (ro) return `<div class="thr" id="thr">${thrInner(l)}</div><div class="ro">${ic('eye', 16)}Владелец видит переписку, но не пишет клиентам${l.rt ? ` · первый ответ за ${l.rt} мин` : ''}</div>`;
  return `<div class="thh"><button class="ib sm bk" data-act="cback" aria-label="Назад к чатам">${ic('back', 18)}</button><span class="ava ${chv(l)}">${av(l.n)}</span><div class="tx"><b>${esc(l.n)}</b><span>${esc(l.ph)} · ${esc(viaN(l))}${c && c.sp ? ' · ' + esc(srcName(c.id)) : ''}</span></div><button class="mini ci-btn" data-act="cinf" data-arg="${l.id}">Карточка</button></div>
  <div class="thr" id="thr">${thrInner(l)}</div>
  <div class="who-l${l.mgr ? '' : ' need'}"><span>${l.mgr ? 'Ведёт заявку' : 'Кто отвечает? Выберите себя'}</span><div class="chips sm">${staffN(LP).map(n => chip(l.mgr === n, 'lsid', l.id + '|' + n, n)).join('')}</div></div>
  <div class="qr">${[['size', 'Есть размер'], ['photo', 'Фото товара'], ['bill', 'Счёт Kaspi'], ['addr', 'Отложить в точке']].map(([id, n]) => `<button class="chip" data-act="cqr" data-arg="${id}">${n}</button>`).join('')}</div>
  <form class="cmp" id="cmp"><input id="cin" placeholder="Сообщение в ${l.via === 'Direct' ? 'Instagram' : 'WhatsApp'}" autocomplete="off" aria-label="Сообщение клиенту"><button class="btn" type="submit" aria-label="Отправить">${ic('send', 18)}</button></form>`;
}
function cinfo(l) {
  const p = PR[l.it], k = p.sizes.indexOf(l.sz), f = fnOf(l);
  return `<div class="cih"><span class="ava lg ${chv(l)}">${av(l.n)}</span><b>${esc(l.n)}</b><span class="sub">${esc(l.ph)} · ${esc(viaN(l))}</span></div>
  <div class="cis2"><span class="sub">Откуда клиент</span><b>${esc(srcName(l.src))}</b></div>
  <div class="cis2"><span class="sub">Воронка «${f === 'del' ? 'Доставка' : 'Примерка в магазине'}»</span>
    <ol class="stp">${STG[f].slice(0, 5).map((s, i) => `<li class="${l.st === 5 ? '' : i < l.st ? 'dn' : i === l.st ? 'cur' : ''}">${s}</li>`).join('')}</ol>
    ${l.st === 5 ? badge('Отказ: ' + esc(l.why || 'без причины'), 'bad') : ''}
    ${l.st < 4 && isLd() ? `<div class="la"><button class="mini" data-act="rej" data-arg="${l.id}">${ic('x', 14)}Отказ</button><button class="mini acc" data-act="mv" data-arg="${l.id}">${nxtOf(l)}</button></div>` : ''}
    ${f === 'del' && l.st >= 3 && l.st < 5 ? `<ol class="stp ff">${FF.map((x, i) => `<li class="${i < ffOf(l) ? 'dn' : i === ffOf(l) && l.st === 3 ? 'cur' : ''}">${i < ffOf(l) ? FFD[i] : x}</li>`).join('')}<li class="${l.st === 4 ? 'dn' : ''}">Клиент получил</li></ol>` : ''}</div>
  <div class="cis2"><span class="sub">Хочет купить</span><div class="prd">${sw(p, 16)}<div class="nm"><b>${esc(p.n)}</b><span>${esc(p.col)}${l.sz !== 'ONE' ? ` · размер ${l.sz}` : ''} · ${tg(p.p)}</span></div></div>
    <span class="sub">Где есть этот размер</span><div class="avl">${LOC.map(x => { const q = k >= 0 ? p.st[x.id][k] : 0; return `<span class="${q ? '' : 'z'}">${x.n}<b>${q}</b></span>`; }).join('')}</div></div>
  <div class="cis2"><span class="sub">Ведёт заявку</span><b>${l.mgr ? esc(l.mgr) + ' · ' + locN(LP) : '<span class="warn-t">Никто не взял</span>'}</b></div>`;
}
const chatList = () => LD.filter(l => S.cf === 'all' || (S.cf === 'new' ? l.st === 0 : fnOf(l) === S.cf));
function chatItems() {
  return chatList().map(l => {
    ensure(l);
    const last = l.m[l.m.length - 1], tx = last.k === 'bill' ? 'Счёт на оплату' : last.k === 'prod' ? 'Карточка товара' : last.x;
    return `<button class="cv${l.id === S.cid ? ' on' : ''}" data-act="cid" data-arg="${l.id}"><span class="ava ${chv(l)}">${av(l.n)}</span><span class="cvt">
      <span class="r1"><b>${esc(l.n)}</b><time>${last.t || esc(l.t)}</time></span>
      <span class="r2"><span>${last.me && !last.k ? 'Вы: ' : ''}${esc(tx)}</span>${l.un ? `<i>${l.un}</i>` : ''}</span>
      <span class="r3">${badge(stN(l), STC[l.st], false)}<span>${esc(viaN(l))}</span></span></span></button>`;
  }).join('') || '<p class="sub" style="padding:12px">Здесь пусто</p>';
}
const curL = () => LD.find(l => l.id === S.cid);
function upChat(l) {
  if (S.s === 'chat' && S.cid === l.id) {
    const t = $('#thr'); if (t) { t.innerHTML = thrInner(l); t.scrollTop = t.scrollHeight; }
    const n = $('#cinfo'); if (n) n.innerHTML = cinfo(l);
  }
  const c = $('#cl'); if (c) c.innerHTML = chatItems();
  refreshNav(); save();
}
function csend(l, m, kind) {
  if (!l.mgr) return needSel();
  l.m.push({ me: 1, t: nowHM(), ...m });
  if (l.st === 0) {
    l.st = 1; l.rt = Math.max(1, nowM() - clk(l).m);
    ev('sel', l.mgr, `ответила клиенту ${l.n} за ${l.rt} мин — заявка в работе`);
    toast(`${ic('check', 16)}${esc(l.n)}: заявка перешла в «В работе»`);
  }
  l.un = 0; upChat(l);
  setTimeout(() => { l.typing = 1; upChat(l); }, 800);
  setTimeout(() => {
    l.typing = 0;
    const del = fnOf(l) === 'del';
    l.m.push({ x: kind === 'bill' ? 'Оплачу сейчас через Kaspi' : kind === 'addr' ? 'Отлично, заеду вечером' : kind === 'photo' ? 'То, что нужно. Беру' : kind === 'size' ? (del ? 'Отлично! А сегодня привезти успеете?' : 'Хорошо, отложите, пожалуйста') : (del ? (l.st >= 2 ? 'Хорошо, спасибо!' : 'Отлично! Как можно оплатить?') : 'Хорошо, отложите, пожалуйста'), t: nowHM() });
    if (!(S.s === 'chat' && S.cid === l.id)) l.un = (l.un || 0) + 1;
    upChat(l);
  }, 2700);
}
function quick(kind) {
  const l = curL(); if (!l) return;
  if (!l.mgr) return needSel();
  const p = PR[l.it], k = p.sizes.indexOf(l.sz), nm = l.n.split(' ')[0], f = fnOf(l);
  const here = LOC.filter(x => k >= 0 && p.st[x.id][k] > 0);
  if (kind === 'size') return csend(l, { x: here.length ? `${nm}, ${p.n.toLowerCase()}${l.sz !== 'ONE' ? ` ${l.sz}` : ''} есть: ${here.map(x => x.id === 'wh' ? 'на складе' : `в «${x.n}»`).join(', ')}. Цена ${tg(p.p)}.` : `${nm}, к сожалению, ${l.sz} сейчас нет. Могу предложить соседний размер или записать вас на поставку.` }, 'size');
  if (kind === 'photo') return csend(l, { k: 'prod', x: '' }, 'photo');
  if (kind === 'bill') {
    if (f === 'del' && l.st < 2) { l.st = 2; ev('sel', l.mgr, `выставила счёт Kaspi клиенту ${l.n} на ${tg(p.p)}`); }
    return csend(l, { k: 'bill', x: tg(p.p) }, 'bill');
  }
  const pt = LOC.find(x => x.n === l.to) || PTS.find(x => k >= 0 && p.st[x.id][k] > 0) || PTS[1];
  if (f === 'shop' && l.st < 2) { l.st = 2; ev('sel', l.mgr, `отложила ${p.n} ${l.sz} для ${l.n} в «${pt.n}»`); }
  return csend(l, { x: `Отложили ${p.n.toLowerCase()}${l.sz !== 'ONE' ? ` ${l.sz}` : ''} на ваше имя в «${pt.n}», ${pt.a}. Ждём до 21:00.` }, 'addr');
}

/* Приёмка товара по накладной */
const RVS = [19, 20, 21, 9, 10, 12], RVB = [14, 15, 16, 23, 24];
function rvLines(ids, pat) {
  return ids.map(i => { const p = PR[i], n = p.sizes.length; return { i, c: p.b, q: p.sizes.map((s, k) => n === 1 ? pat * 2 : Math.max(1, Math.round(pat * (0.55 + 0.9 * Math.sin(Math.PI * (k + 0.5) / n))))) }; });
}
function rvStart(src, name, img, pu) {
  S.rv = { src, name: name || '', img: img || '', busy: src === 'file' || src === 'photo' ? 1 : 0, sup: '', no: '', to: 'wh', pay: 'В долг', lines: [], pu: null };
  if (src === 'hand') { Object.assign(S.rv, { pay: 'Оплачено', lines: [{ i: 0, c: PR[0].b, q: PR[0].sizes.map(() => 0) }] }); }
  if (src === 'order') {
    const p = PU[pu];
    Object.assign(S.rv, { sup: p.s, pu, od: p.d, lines: rvLines(p.s.includes('Стамбул') ? RVS : RVB, 7) });
    S.rv.lines.forEach(ln => { ln.e = [...ln.q]; });
  }
  if (S.s === 'recv') render(); else go('recv');
  setTimeout(() => { const e = $('.rve,.rvb'); if (e) e.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 220);
  if (!S.rv.busy) return;
  setTimeout(() => {
    const r = S.rv; if (!r || !r.busy) return;
    const tr = PU.findIndex(p => p.st === 'В пути' && p.s.includes('Стамбул'));
    if (src === 'file') Object.assign(r, { busy: 0, sup: 'Поставщик, Стамбул', no: 'TR-2412-087', lines: rvLines(RVS, 7), pu: tr >= 0 ? tr : null });
    else Object.assign(r, { busy: 0, sup: 'Цех, Бишкек', no: '318', lines: rvLines(RVB, 6) });
    if (r.pu != null) { r.od = PU[r.pu].d; r.lines.forEach(ln => { ln.e = [...ln.q]; }); const ln = r.lines[3]; if (ln) ln.q[2] = Math.max(0, ln.q[2] - 2); }
    render();
    toast(`${ic('check', 16)}${src === 'photo' ? 'Фото распознано' : 'Накладная прочитана'}: ${r.lines.length} моделей. Проверьте количество`);
  }, 1600);
}
const rvTot = () => S.rv.lines.reduce((a, ln) => { a.q += sum(ln.q); a.s += sum(ln.q) * ln.c; return a; }, { q: 0, s: 0 });
const rvTotHTML = () => { const t = rvTot(), n = S.rv.lines.length; return `<b>${num(t.q)} ${plw(t.q, 'вещь', 'вещи', 'вещей')}</b> <span class="sub">на ${tg(t.s)} по закупу · ${n} ${plw(n, 'модель', 'модели', 'моделей')}</span>`; };
const rvDiff = ln => { const d = sum(ln.q) - sum(ln.e); return d === 0 ? `<span class="good-t">Сходится с заказом: ${sum(ln.e)} шт</span>` : `<span class="bad-t">${d < 0 ? 'Недостача' : 'Излишек'} ${Math.abs(d)} шт · по заказу ${sum(ln.e)}</span>`; };
const rvRow = (ln, x) => { const p = PR[ln.i]; return `<tr><td style="min-width:220px">${prd(p)}</td>
  <td><div class="rvq">${p.sizes.map((s, k) => `<label><span>${s}</span><input type="number" min="0" step="1" inputmode="numeric" value="${ln.q[k]}" data-l="${x}" data-k="${k}"${ln.e && ln.e[k] !== ln.q[k] ? ' class="df"' : ''} aria-label="${esc(p.n)}, размер ${s}"></label>`).join('')}</div>${ln.e ? `<span class="rvd" id="rvd${x}">${rvDiff(ln)}</span>` : ''}</td>
  <td class="r"><b id="rvl${x}">${sum(ln.q)}</b></td><td class="r"><input class="rvc" type="number" min="0" step="100" inputmode="numeric" value="${ln.c}" data-c="${x}" aria-label="Закупочная цена, ${esc(p.n)}"></td>
  <td class="r" id="rvs${x}">${tg(sum(ln.q) * ln.c)}</td><td><button class="ib sm" data-act="rvdel" data-arg="${x}" aria-label="Убрать строку">${ic('x', 14)}</button></td></tr>`; };
function rvEditor() {
  const r = S.rv;
  if (r.busy) return `<div class="card rvb" style="margin-bottom:14px"><div class="spin"></div><div><b>${r.src === 'photo' ? 'Распознаём фото накладной…' : 'Читаем электронную накладную…'}</b><div class="sub">${esc(r.name)} · ищем модели, размеры и количество</div></div>${r.img ? `<img src="${r.img}" alt="Фото накладной">` : ''}</div>`;
  const t = rvTot();
  const head = r.src === 'hand' ? 'Новая накладная' : r.src === 'order' ? `Приёмка партии от ${r.od}` : `${r.src === 'photo' ? 'Распознано с фото' : 'Прочитано из накладной'}: ${r.lines.length} ${plw(r.lines.length, 'модель', 'модели', 'моделей')}, ${t.q} вещей`;
  return `<div class="card rve" style="margin-bottom:14px">
  <div class="rvh">${r.img ? `<img src="${r.img}" alt="Фото накладной">` : `<span class="ico info">${ic(r.src === 'hand' ? 'pen' : r.src === 'order' ? 'truck' : 'doc', 22)}</span>`}
    <div><h3>${head}</h3><div class="sub">${r.src === 'hand' ? 'Выберите модели и впишите количество по каждому размеру.' : 'Пересчитайте товар и исправьте количество, если пришло иначе — расхождение подсветится.'}${r.name ? ` · ${esc(r.name)}` : ''}</div>
    ${r.pu != null ? `<div style="margin-top:8px">${badge(`Сверяем с заказом от ${r.od}: ${PU[r.pu].q} вещей`, 'info')}</div>` : ''}</div><span class="sp"></span><button class="mini" data-act="rvx">${ic('x', 14)}Отменить</button></div>
  <div class="fg rvf4">
    <label class="fl">Поставщик<input data-rf="sup" value="${esc(r.sup)}" placeholder="Например: Стамбул, Лалели"></label>
    <label class="fl">Накладная №<input data-rf="no" value="${esc(r.no)}" placeholder="Номер документа"></label>
    <label class="fl">Куда принимаем<select data-rf="to">${opts(locOpts(), r.to)}</select></label>
    <label class="fl">Оплата поставщику<select data-rf="pay">${opts(['Оплачено', 'В долг'], r.pay)}</select></label></div>
  <div class="scroll"><table class="tbl rvtb"><thead><tr><th>Модель</th><th>Количество по размерам</th><th class="r">Всего</th><th class="r">Закуп за шт</th><th class="r">Сумма</th><th></th></tr></thead><tbody id="rvb">${r.lines.map(rvRow).join('')}</tbody></table></div>
  <div class="rvadd"><select id="rvsel" aria-label="Модель для добавления">${opts(prOpts(), '')}</select><button class="mini" data-act="rvadd">${ic('plus', 14)}Добавить модель</button></div>
  <div class="rvft"><div id="rvT">${rvTotHTML()}</div><span class="sp"></span><button class="btn" data-act="rvok" id="rvok">${ic('check', 16)}Принять на «${locN(r.to)}»</button></div></div>`;
}
function rvAccept() {
  const r = S.rv; if (!r) return;
  const t = rvTot();
  if (!r.sup.trim()) { toast(`${ic('alert', 16)}Укажите поставщика`); return; }
  if (!t.q) { toast(`${ic('alert', 16)}Впишите количество хотя бы по одному размеру`); return; }
  r.lines.forEach(ln => ln.q.forEach((q, k) => { PR[ln.i].st[r.to][k] += q; }));
  const short = r.lines.filter(ln => ln.e && sum(ln.q) !== sum(ln.e)).length;
  if (r.pu != null) { const p = PU[r.pu]; p.q = t.q; p.st = p.pd < p.sm ? 'Принят, долг' : 'Принят на склад'; }
  else {
    const nm = r.lines.map(ln => PR[ln.i].n).filter((x, k, a) => a.indexOf(x) === k);
    PU.unshift({ d: DSH, s: r.sup.trim(), n: nm.slice(0, 3).join(', ') + (nm.length > 3 ? ` и ещё ${nm.length - 3}` : ''), q: t.q, sm: t.s, pd: r.pay === 'Оплачено' ? t.s : 0, st: r.pay === 'Оплачено' ? 'Принят на склад' : 'Принят, долг' });
  }
  ev('wh', WHN, `принял накладную${r.no ? ' №' + r.no : ''} от «${r.sup.trim()}»: ${t.q} вещей на «${locN(r.to)}»${short ? ` · расхождение в ${short} ${plw(short, 'строке', 'строках', 'строках')}` : ''}`);
  S.rv = null; render();
  sheet('Товар принят', `${esc(r.sup)}${r.no ? ' · накладная №' + esc(r.no) : ''}`, `<div class="rs" style="margin-top:14px"><div class="ok">${ic('check', 22)}</div><h3>+${t.q} вещей на «${locN(r.to)}»</h3><p class="sub">Остатки обновлены. Владелец уже видит приход в «Остатках», «Финансах» и в журнале «Команды».</p>
    ${r.lines.filter(ln => sum(ln.q)).map(ln => `<div class="li">${sw(PR[ln.i])}<div class="tx"><b>${esc(PR[ln.i].n)} · ${esc(PR[ln.i].col)}</b><span>${PR[ln.i].sizes.map((s, k) => ln.q[k] ? `${s}: ${ln.q[k]}` : '').filter(Boolean).join(' · ')}</span></div><div class="am">+${sum(ln.q)}</div></div>`).join('')}</div>
    <div class="fa"><button class="btn ghost" data-act="rvtag" data-arg="${t.q}">${ic('tag', 16)}Печать бирок и кодов маркировки</button><button class="btn" data-act="close">Готово</button></div>`);
}
function bindRoles() {
  const rvf = $('#rvf', view), rvp = $('#rvp', view);
  if (rvf) rvf.addEventListener('change', e => { const f = e.target.files[0]; if (f) rvStart('file', f.name); });
  if (rvp) rvp.addEventListener('change', e => { const f = e.target.files[0]; if (f) rvStart('photo', f.name, URL.createObjectURL(f)); });
  const rvb = $('#rvb', view);
  if (rvb) rvb.addEventListener('input', e => {
    const t = e.target, r = S.rv; if (!r) return;
    let x;
    if (t.dataset.l != null) {
      x = +t.dataset.l; const ln = r.lines[x], k = +t.dataset.k; ln.q[k] = Math.max(0, Math.round(+t.value || 0));
      if (ln.e) { t.classList.toggle('df', ln.e[k] !== ln.q[k]); const d = $('#rvd' + x); if (d) d.innerHTML = rvDiff(ln); }
    } else if (t.dataset.c != null) { x = +t.dataset.c; r.lines[x].c = Math.max(0, +t.value || 0); } else return;
    const ln = r.lines[x]; $('#rvl' + x).textContent = sum(ln.q); $('#rvs' + x).textContent = tg(sum(ln.q) * ln.c); $('#rvT').innerHTML = rvTotHTML();
  });
  $$('[data-rf]', view).forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', e => {
    if (!S.rv) return; S.rv[el.dataset.rf] = e.target.value;
    if (el.dataset.rf === 'to') $('#rvok').innerHTML = `${ic('check', 16)}Принять на «${locN(e.target.value)}»`;
  }));
  const cmp = $('#cmp', view);
  if (cmp) {
    cmp.addEventListener('submit', e => { e.preventDefault(); const i = $('#cin'), x = i.value.trim(), l = curL(); if (!x || !l) return; if (!l.mgr) return needSel(); i.value = ''; csend(l, { x }); });
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => $('#cin')?.focus({ preventScroll: true }), 60);
  }
  const thr = $('#thr', view); if (thr) thr.scrollTop = thr.scrollHeight;
}

/* Разделы кабинетов */
const rcLi = r => `<div class="li cl${r.ret ? ' rtd' : ''}" data-act="rc" data-arg="${r.no}" tabindex="0"><span class="tm">${r.t}</span><div class="tx"><b>${esc(r.items.map(x => PR[x.i].n + ' ' + x.sz).join(', '))}</b><span>№${r.no} · ${locN(r.c)} · ${esc(r.sel)} · ${esc(r.pay)}</span></div><div class="am">${tg(r.s)}${r.ret ? '<small class="bad-t">возврат</small>' : r.nw ? '<small class="good-t">только что</small>' : ''}</div></div>`;
Object.assign(VIEWS, {
  my() {
    const pt = S.pt, v = DS[TODAY - 1][pt], c = chk(pt, v), pl = dayPlan(pt), rs = RC.filter(r => r.c === pt || (pt === LP && r.c === 'on'));
    const b = cashNow().box[pt], ss = selStats(TI(), TI()).filter(q => q.pt === pt), xs = XP.filter(x => x.pt === pt);
    return `<div class="ph"><div><h1>Продажи точки</h1><p>${locN(pt)}, ${esc(LOC.find(l => l.id === pt).a)}. Кто сколько продал сегодня, наличные в кассе и расходы — всё считается само из чеков.</p></div>
      <div class="pa"><button class="btn ghost" data-act="xp">${ic('cash', 16)}Расход из кассы</button><button class="btn ghost" data-act="cinc">${ic('coins', 16)}Инкассация</button><button class="btn" data-act="go" data-arg="pos">${ic('scan', 16)}Открыть кассу</button></div></div>
    <div class="grid k4 rk">
      ${kpi('Выручка сегодня', v, 'tg', `${c} ${plw(c, 'чек', 'чека', 'чеков')} · средний ${tg(c ? v / c : 0)}`, 'hero', badge(Math.round(v / pl * 100) + '% плана', '', false))}
      ${kpi('План на сегодня', pl, 'tg', `Осталось ${tg(Math.max(0, pl - v))}${pb(v / pl * 100)}`)}
      ${kpi('Наличные в кассе', b.now, 'tg', `Утром ${tg(b.st)} · за день +${tg(b.in)}${b.inc ? ` · сдано ${tg(b.inc)}` : ''}`)}
      ${kpi('Расходы из кассы', b.ex, 'tg', xs.length ? `${xs.length} ${plw(xs.length, 'запись', 'записи', 'записей')} сегодня` : 'Сегодня расходов нет')}
    </div>
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>Продавцы сегодня</h3><div class="sub">Процент продавца — 1% от его продаж${pt === LP ? '. Онлайн — оплаченные заявки WhatsApp' : ''}</div></div></div>
        ${ss.map(q => `<div class="li"><span class="ava sm">${av(q.n)}</span><div class="tx"><b>${esc(q.n)}</b><span>${num(q.k)} ${plw(q.k, 'чек', 'чека', 'чеков')}${q.on ? ` · онлайн ${tg(q.on)}` : ''} · процент ${tg(q.v * 0.01)}</span></div><div class="am">${tg(q.v)}</div></div>`).join('')}</div>
      <div class="card"><div class="ch"><div><h3>Расходы из кассы сегодня</h3><div class="sub">Вода, еда, такси — владелец видит каждую запись</div></div><button class="mini" data-act="xp">${ic('plus', 14)}Добавить</button></div>
        ${xs.map(xpLi).join('') || '<p class="sub">Сегодня расходов не было</p>'}
        ${INC.filter(x => x.pt === pt).map(incLi).join('')}</div>
    </div>
    <div class="card"><div class="ch"><div><h3>Чеки сегодня</h3><div class="sub">Нажмите на чек — откроется копия, можно оформить возврат</div></div></div>
      ${rs.map(rcLi).join('') || '<p class="sub">Сегодня ещё нет чеков. Откройте кассу.</p>'}</div>`;
  },
  chat() {
    LD.forEach(ensure);
    if (!curL() && matchMedia('(min-width: 821px)').matches) { const f = chatList()[0]; if (f) S.cid = f.id; }
    const cur = curL(); if (cur) cur.un = 0;
    return `<div class="ph"><div><h1>Чаты</h1><p>Рабочий WhatsApp и Instagram Direct в одном окне. Выберите, кто из продавцов отвечает, и напишите клиенту — заявка перейдёт в работу и запишется на этого продавца, а оплата засчитается рекламе, с которой он пришёл.</p></div>
      <div class="pa"><button class="btn ghost" data-act="dlead" data-arg="del">${ic('play', 16)}Показать заявку с доставкой</button><button class="btn ghost" data-act="dlead" data-arg="shop">${ic('play', 16)}Самовывоз из точки</button><span class="conn">WhatsApp Business · +7 708 555 12 12</span></div></div>
    <div class="chat${cur ? ' open' : ''}">
      <div class="card cl-col"><div class="chips sm">${[['all', 'Все'], ['new', 'Без ответа'], ['del', 'Доставка'], ['shop', 'В магазин']].map(([id, n]) => chip(S.cf === id, 'cf', id, n)).join('')}</div><div id="cl">${chatItems()}</div></div>
      <div class="card th-col">${cur ? thread(cur) : `<div class="empty" style="margin:auto">${ic('msg', 30)}<b>Выберите чат</b><span>Слева — все обращения клиентов</span></div>`}</div>
      <div class="card in-col" id="cinfo">${cur ? cinfo(cur) : ''}</div>
    </div>`;
  },
  recv() {
    const tr = PU.filter(p => p.st === 'В пути'), dn = PU.filter(p => p.st !== 'В пути'), debt = sum(PU.map(p => p.sm - p.pd));
    return `<div class="ph"><div><h1>Приёмка товара</h1><p>Поставка пришла — загрузите электронную накладную, сфотографируйте бумажную или заполните вручную. Проверьте количество по размерам и примите: остатки пополнятся сразу, владелец увидит приход.</p></div></div>
    <div class="grid k4">
      ${kpi('Ждём от поставщиков', sum(tr.map(p => p.q)), 'sht', tr.length ? `${tr.length} ${plw(tr.length, 'партия', 'партии', 'партий')} в пути` : 'Всё принято', 'hero')}
      ${kpi('Принято за декабрь', sum(dn.map(p => p.q)), 'sht', `${dn.length} ${plw(dn.length, 'накладная', 'накладные', 'накладных')}`)}
      ${kpi('На складе сейчас', locQ('wh'), 'sht', `${mln(locC('wh'))} по закупу`)}
      ${kpi('Долг поставщикам', debt, 'tg', 'Оплачивает владелец или бухгалтер')}
    </div>
    ${S.rv ? rvEditor() : `<div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Новая приёмка</h3><div class="sub">Выберите, как внести накладную</div></div></div>
      <div class="rvt">
        <label class="rvo"><input type="file" id="rvf" accept=".xlsx,.xls,.csv,.xml,.pdf" hidden><span class="ico info">${ic('doc', 22)}</span><b>Электронная накладная</b><span>Excel, XML или PDF от поставщика — модели, размеры и цены заполнятся сами</span></label>
        <label class="rvo"><input type="file" id="rvp" accept="image/*" capture="environment" hidden><span class="ico good">${ic('camera', 22)}</span><b>Фото накладной</b><span>Сфотографируйте бумажную накладную на телефон — система распознает строки</span></label>
        <button class="rvo" data-act="rvnew" data-arg="hand"><span class="ico">${ic('pen', 22)}</span><b>Вручную</b><span>Если накладной нет: выберите модели и впишите количество по размерам</span></button>
      </div></div>`}
    ${(() => { const os = LD.filter(l => fnOf(l) === 'del' && l.st === 3 && ffOf(l) < 3); return os.length ? `<div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Онлайн-заказы к сборке</h3><div class="sub">Оплачены клиентами — соберите, упакуйте и передайте курьеру</div></div><span class="badge warn">${os.length}</span></div>
      ${os.map(l => `<div class="li">${sw(PR[l.it])}<div class="tx"><b>${esc(PR[l.it].n)} · ${l.sz}</b><span>${esc(l.n)} · ведёт ${esc(l.mgr)} · ${ffOf(l) ? FFD[ffOf(l) - 1].toLowerCase() : 'ждёт сборки'}</span></div><button class="mini acc" data-act="mv" data-arg="${l.id}">${FF[ffOf(l)]}</button></div>`).join('')}</div>` : ''; })()}
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>В пути</h3><div class="sub">Заказано у поставщиков, ещё не принято</div></div></div>
        ${tr.map(p => `<div class="li"><span class="ico info">${ic('truck', 18)}</span><div class="tx"><b>${esc(p.n)}</b><span>${p.d} · ${esc(p.s)} · ${p.q} вещей · ${tg(p.sm)}</span></div><button class="mini acc" data-act="rvpu" data-arg="${PU.indexOf(p)}">Принять</button></div>`).join('') || '<p class="sub">Всё принято</p>'}</div>
      <div class="card"><div class="ch"><div><h3>Последние приёмки</h3><div class="sub">Владелец видит их в «Финансах» и «Остатках»</div></div></div>
        ${dn.slice(0, 5).map(p => `<div class="li"><span class="ico good">${ic('box', 18)}</span><div class="tx"><b>${esc(p.n)}</b><span>${p.d} · ${esc(p.s)}</span></div><div class="am">${p.q} шт<small>${tg(p.sm)}</small></div></div>`).join('')}</div>
    </div>`;
  },
  team() {
    LD.forEach(ensure);
    const td = selStats(TI(), TI()), mo = selStats(H0, TI()), M = n => mo.find(q => q.n === n);
    const mg = staffN(LP).map(n => { const ls = LD.filter(l => l.mgr === n), rts = ls.filter(l => l.rt).map(l => l.rt); return { n, wk: ls.filter(l => l.st > 0 && l.st < 4).length, won: ls.filter(l => l.st >= 3 && l.st < 5).length, lost: ls.filter(l => l.st === 5).length, rt: rts.length ? sum(rts) / rts.length : 0, on: (td.find(q => q.n === n) || {}).on || 0 }; });
    const free = LD.filter(l => !l.mgr && l.st < 4).length;
    return `<div class="ph"><div><h1>Команда</h1><p>Что сделал каждый сотрудник. На кассе точки продавец выбирает себя в каждом чеке, заявке и расходе — поэтому продажи видны по людям, хотя компьютер на точке общий.</p></div><div class="pa"><span class="badge info">${DTXT}, к ${HOUR}</span></div></div>
    <div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Продавцы</h3><div class="sub">План дня продавца — его доля плана точки. Процент — 1% от продаж</div></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Продавец</th><th class="r">Сегодня</th><th class="r">Чеков</th><th class="r">Онлайн</th><th>План дня</th><th class="r">За декабрь</th><th class="r">Процент</th></tr></thead><tbody>
      ${td.map(q => { const pl = dayPlan(q.pt) * wOf(q.pt, q.n), m = M(q.n); return `<tr><td><div class="prd"><span class="ava sm">${av(q.n)}</span><div class="nm"><b>${esc(q.n)}</b><span>${locN(q.pt)} · ${esc(LOC.find(l => l.id === q.pt).a)}</span></div></div></td><td class="r"><b>${tg(q.v)}</b></td><td class="r">${num(q.k)}</td><td class="r">${q.on ? tg(q.on) : '—'}</td><td style="min-width:150px">${pb(q.shop / pl * 100)}<span class="sub">${Math.round(q.shop / pl * 100)}% из ${tg(pl)}</span></td><td class="r">${tg(m.v)}</td><td class="r">${tg(m.v * 0.01)}</td></tr>`; }).join('')}
      </tbody></table></div></div>
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>Заявки WhatsApp · ${locN(LP)}</h3><div class="sub">${free ? `${free} ${plw(free, 'заявку', 'заявки', 'заявок')} ещё никто не взял` : 'Все заявки разобраны'}</div></div><a class="lnk" href="#v4-leads">Заявки ${ic('arrow', 14)}</a></div>
        <div class="scroll"><table class="tbl"><thead><tr><th>Продавец</th><th class="r">В работе</th><th class="r">Купили</th><th class="r">Отказ</th><th class="r">Онлайн сегодня</th><th class="r">Ответ</th></tr></thead><tbody>
        ${mg.map(m => `<tr><td><div class="prd"><span class="ava sm">${av(m.n)}</span><div class="nm"><b>${m.n}</b></div></div></td><td class="r">${m.wk}</td><td class="r good-t">${m.won}</td><td class="r">${m.lost}</td><td class="r">${tg(m.on)}</td><td class="r ${m.rt > 10 ? 'bad-t' : ''}">${m.rt ? Math.round(m.rt) + ' мин' : '—'}</td></tr>`).join('')}
        </tbody></table></div></div>
      <div class="card"><div class="ch"><div><h3>Склад</h3><div class="sub">${WHN}, кладовщик · приёмка и перемещения</div></div></div>
        ${PU.slice(0, 3).map(p => `<div class="li"><span class="ico ${p.st === 'В пути' ? 'info' : 'good'}">${ic(p.st === 'В пути' ? 'truck' : 'box', 18)}</span><div class="tx"><b>${esc(p.n)}</b><span>${p.d} · ${esc(p.s)} · ${p.q} вещей</span></div>${badge(p.st, p.st === 'В пути' ? 'info' : p.pd < p.sm ? 'warn' : 'good')}</div>`).join('')}
        ${MV.slice(0, 2).map(m => `<div class="li">${sw(PR[m.it])}<div class="tx"><b>${esc(PR[m.it].n)} · ${m.sz} × ${m.q}</b><span>${m.d} · ${locN(m.fr)} → ${locN(m.to)}</span></div></div>`).join('')}</div>
    </div>`;
  }
});

/* Начальный журнал: что уже произошло сегодня */
(function seedEV() {
  const a = [];
  RC.forEach(r => a.push(r.c === 'on' ? { t: r.t, r: 'sel', who: r.sel, x: `оформила онлайн-заказ №${r.no} на ${tg(r.s)} — со склада` } : { t: r.t, r: 'sel', who: r.sel, x: `пробил чек №${r.no} на ${tg(r.s)} · ${locN(r.c)}` }));
  LD.filter(l => l.st > 0 && /мин|ч$/.test(l.t)).forEach(l => { ensure(l); const m = clk(l).m + l.rt; if (m <= HM) a.push({ t: hm(m), r: 'mgr', who: l.mgr, x: `ответила клиенту ${l.n} за ${l.rt} мин · ${viaN(l)}` }); });
  a.push({ t: hm(Math.max(600, HM - 150)), r: 'wh', who: WHN, x: `отправил ${PR[0].n} M × 3: Склад → Точка 2` });
  a.sort((x, y) => y.t.localeCompare(x.t)); EV.push(...a.slice(0, 30));
})();
function goalHTML() {
  if (S.role === 'sel') { const d = dayPlan(S.pt), v = DS[TODAY - 1][S.pt]; return `${ring(v / d * 100)}<div><b>План на сегодня</b><span>${tg(v)} из ${tg(d)}</span></div>`; }
  if (isLd()) { const n = LD.filter(l => l.st === 0).length; return `<span class="gi">${ic('msg', 18)}</span><div><b>${n ? `${n} ${plw(n, 'клиент ждёт', 'клиента ждут', 'клиентов ждут')} ответа` : 'Все получили ответ'}</b><span>Цель — ответить за 10 минут</span></div>`; }
  if (S.role === 'wh') { const t = PU.filter(p => p.st === 'В пути'); return `<span class="gi">${ic('truck', 18)}</span><div><b>${t.length ? `${t.length} ${plw(t.length, 'партия', 'партии', 'партий')} в пути` : 'Всё принято'}</b><span>${t.length ? `${sum(t.map(p => p.q))} вещей ждём` : 'Новых поставок нет'}</span></div>`; }
  return `${ring(decRev() / PLAN * 100)}<div><b>План декабря</b><span>${mln(decRev())} из ${mln(PLAN)}</span></div>`;
}

/* Таблицы на телефоне: подписи колонок для карточного вида */
function tblCards(root) {
  $$('.tbl:not(.mx):not(.rvtb)', root).forEach(t => {
    const hs = $$('thead th', t).map(th => th.textContent.trim());
    if (hs.length < 4) return;
    t.classList.add('mc');
    $$('tbody tr', t).forEach(tr => { let k = 0; [...tr.children].forEach(td => { if (!td.hasAttribute('colspan')) td.dataset.l = hs[k] || ''; if (td.querySelector('.szs,.pb,.stk')) td.classList.add('w'); k += +(td.getAttribute('colspan') || 1); }); });
  });
}
let tblQ = 0;
new MutationObserver(() => { if (tblQ) return; tblQ = requestAnimationFrame(() => { tblQ = 0; tblCards(document); }); }).observe(document.body, { childList: true, subtree: true });


/* ===== Дозаказ: что и сколько заказать у поставщика ===== */
const SUP = {
  gz: { n: 'Фабрика, Гуанчжоу', lt: 21, w: 'Карго до Алматы' },
  ist: { n: 'Поставщик, Стамбул', lt: 10, w: 'Авиа-карго' },
  bsk: { n: 'Цех, Бишкек', lt: 7, w: 'Автодоставка' },
  loc: { n: 'Местный цех', lt: 3, w: 'Привозят сами' }
};
const SUPC = { 'Верхняя одежда': 'gz', 'Костюмы и пиджаки': 'ist', 'Рубашки': 'ist', 'Трикотаж': 'ist', 'Обувь': 'ist', 'Брюки и джинсы': 'bsk', 'Футболки и поло': 'bsk', 'Аксессуары': 'loc' };
const ORD = [];       // отправленные заявки поставщикам
const WHA = 'ул. Складская, 8 · приём 9:00–18:00';
const RCV = [21, 30, 45, 60];
// что уже едет: партия «в пути» и отправленные заявки
function incoming(p) {
  const a = p.sizes.map(() => 0);
  PU.forEach(u => { if (u.st === 'В пути' && u.s.includes('Стамбул')) { const ln = rvLines(RVS, 7).find(x => x.i === p.i); if (ln) ln.q.forEach((q, k) => { a[k] += q; }); } });
  ORD.forEach(o => o.ln.forEach(ln => { if (ln.i === p.i) ln.q.forEach((q, k) => { a[k] += q; }); }));
  return a;
}
function reo(p) {
  const sk = SUPC[p.cat], sp = SUP[sk], n = p.sizes.length;
  const w = p.sizes.map((_, k) => n === 1 ? 1 : 0.55 + 0.9 * Math.sin(Math.PI * (k + 0.5) / n)), ws = sum(w);
  const pace = p.sold / 30, have = allSz(p), inc = incoming(p), tot = sum(have), days = pace ? Math.round(tot / pace) : 999;
  const hz = sp.lt + S.rcv;                                     // ждём поставку + держим запас
  const need = p.sizes.map((_, k) => { const pk = pace * w[k] / ws, want = Math.ceil(pk * hz + (pk > 0.04 ? 1 : 0)); return Math.max(0, want - have[k] - inc[k]); });
  const q = sum(need), empty = p.sizes.filter((_, k) => have[k] + inc[k] === 0 && pace * w[k] / ws > 0.04).length;
  const urg = !q ? -1 : days < sp.lt ? 2 : days < hz ? 1 : 0;
  return { p, sk, sp, pace, have, inc, tot, days, need, q, sum: q * p.b, urg, empty };
}
const reoAll = () => PR.map(reo).filter(r => r.q > 0).sort((a, b) => b.urg - a.urg || a.days - b.days);
const URG = [['Не хватает размеров', 'info'], ['Пора заказать', 'warn'], ['Срочно', 'bad']];
const ordNo = () => `З-${pad(TODAY)}12-${pad(ORD.length + 1)}`;
const dPlus = n => { const d = new Date(2026, 11, TODAY + n); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`; };
function reoRow(r) {
  const p = r.p, [ut, uc] = URG[r.urg];
  return `<tr class="cl" data-act="prod" data-arg="${p.i}" tabindex="0"><td>${prd(p)}</td><td class="r">${p.sold} шт<small class="sub" style="display:block">${r.pace.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} в день</small></td><td class="r">${r.tot} шт${sum(r.inc) ? `<small class="sub" style="display:block">+${sum(r.inc)} едет</small>` : ''}</td><td>${badge(ut, uc)}<small class="sub" style="display:block;margin-top:4px">хватит на ${r.days} дн</small></td>
    <td><div class="szs">${p.sizes.map((s, k) => r.need[k] ? `<span class="sz">${s} <b>${r.need[k]}</b></span>` : '').join('')}</div></td><td class="r"><b>${r.q} шт</b></td><td class="r">${tg(r.sum)}</td></tr>`;
}
function reoGroups() {
  const all = reoAll(), g = {};
  all.forEach(r => { (g[r.sk] = g[r.sk] || []).push(r); });
  return { all, g };
}
VIEWS.reorder = function () {
  const { all, g } = reoGroups(), q = sum(all.map(r => r.q)), s = sum(all.map(r => r.sum)), u = all.filter(r => r.urg === 2).length;
  return `<div class="ph"><div><h1>Дозаказ</h1><p>Система сама смотрит продажи за 30 дней и считает, какие модели и размеры закончатся раньше, чем придёт новая партия. Заявка поставщику собирается в PDF одной кнопкой.</p></div>
      <div class="pa"><span class="sub">Запас после прихода</span><div class="chips">${RCV.map(d => chip(S.rcv === d, 'rcv', d, `${d} ${plw(d, 'день', 'дня', 'дней')}`)).join('')}</div></div></div>
    <div class="grid k4 rk">
      ${kpi('Моделей к дозаказу', all.length, 'num', `${u ? `${u} — срочно, закончатся до поставки` : 'Срочных нет'}`, 'hero')}
      ${kpi('Вещей заказать', q, 'sht', `По ${Object.keys(g).length} ${plw(Object.keys(g).length, 'поставщику', 'поставщикам', 'поставщикам')}`)}
      ${kpi('Сумма по закупу', s, mF(s), `В рознице это ${money(sum(all.map(r => r.q * r.p.p)))}`)}
      ${kpi('Уже заказано', sum(ORD.map(o => o.q)), 'sht', ORD.length ? `${ORD.length} ${plw(ORD.length, 'заявка отправлена', 'заявки отправлены', 'заявок отправлено')}` : 'Заявок ещё не отправляли')}
    </div>
    <div class="card how"><span class="ico info">${ic('doc', 18)}</span><div class="tx"><b>Как считаем</b><span>Темп продаж за 30 дней × (срок поставки + ${S.rcv} дней запаса) − остаток во всех точках и на складе − то, что уже едет. Размеры раскладываются по тому, какие из них берут чаще.</span></div></div>
    ${Object.keys(SUP).filter(k => g[k]).map(k => { const sp = SUP[k], rs = g[k], sq = sum(rs.map(r => r.q)), ss = sum(rs.map(r => r.sum)); return `<div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>${esc(sp.n)}</h3><div class="sub">Поставка ~${sp.lt} ${plw(sp.lt, 'день', 'дня', 'дней')} · ${sp.w} · ${rs.length} ${plw(rs.length, 'модель', 'модели', 'моделей')} · ${num(sq)} шт · ${tg(ss)} по закупу</div></div>
      <div class="pa"><button class="btn" data-act="ordv" data-arg="${k}">${ic('doc', 16)}Заявка в PDF</button></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Модель</th><th class="r">Продано за 30 дн</th><th class="r">Остаток</th><th>Статус</th><th>Заказать по размерам</th><th class="r">Всего</th><th class="r">Сумма</th></tr></thead><tbody>${rs.map(reoRow).join('')}</tbody></table></div></div>`; }).join('') || `<div class="card"><p class="sub" style="padding:20px;text-align:center">Всего хватает: ничего не закончится раньше, чем придёт новая партия.</p></div>`}
    ${ORD.length ? `<div class="card"><div class="ch"><div><h3>Отправленные заявки</h3><div class="sub">Пока товар едет, система не заказывает его повторно</div></div></div>${ORD.map(o => `<div class="li cl" data-act="ordo" data-arg="${o.no}"><span class="ico good">${ic('send', 17)}</span><div class="tx"><b>№${o.no} · ${esc(SUP[o.sk].n)}</b><span>${o.d} · ${o.q} вещей · ${tg(o.sm)} · ждём к ${o.due}</span></div>${badge('Отправлена', 'good')}</div>`).join('')}</div>` : ''}`;
};
// документ заявки: данные для HTML и для PDF
function ordDoc(k, fixed) {
  const sp = SUP[k];
  if (fixed) return fixed;
  const rs = reoGroups().g[k] || [];
  const ln = rs.map(r => ({ i: r.p.i, q: [...r.need] }));
  return { no: ordNo(), sk: k, d: DSH, date: dPlus(0), due: dPlus(sp.lt), ln, q: sum(rs.map(r => r.q)), sm: sum(rs.map(r => r.sum)), rcv: S.rcv };
}
const szTxt = (p, q) => p.sizes.map((s, k) => q[k] ? `${s} — ${q[k]}` : '').filter(Boolean).join(' · ');
function ordSheet(k, o) {
  const doc = ordDoc(k, o), sp = SUP[doc.sk], wh = LOC.find(l => l.id === 'wh');
  const paper = `<div class="ordp"><div class="oh"><div><b>ГАРДЕРОБ</b><span>мужская одежда · 3 магазина и склад</span></div><div class="r"><b>ЗАЯВКА НА ПОСТАВКУ</b><span>№ ${doc.no} от ${doc.date}</span></div></div>
    <div class="og"><div><small>Поставщик</small><b>${esc(sp.n)}</b><span>${sp.w}</span></div><div><small>Куда везти</small><b>Склад «Гардероб»</b><span>${WHA}</span></div><div><small>Нужно к</small><b>${doc.due}</b><span>через ${sp.lt} ${plw(sp.lt, 'день', 'дня', 'дней')}</span></div></div>
    <div class="ol">${doc.ln.map((l, j) => { const p = PR[l.i], q = sum(l.q); return `<div class="or"><span class="on">${j + 1}</span><div class="ot"><b>${esc(p.n)}, ${esc(p.col.toLowerCase())}</b><span>${p.art} · ${p.sizes.map((s, k) => l.q[k] ? `<i class="nw">${s} — ${l.q[k]}</i>` : '').filter(Boolean).join(' · ')}</span></div><div class="oa"><b>${q} шт</b><span>${tg(q * p.b)}</span></div></div>`; }).join('')}</div>
    <div class="ot2"><span>Итого: ${doc.ln.length} ${plw(doc.ln.length, 'позиция', 'позиции', 'позиций')}, ${doc.q} шт</span><b>${tg(doc.sm)}</b></div>
    <p class="of">Рассчитано автоматически по продажам за 30 дней, с запасом на ${doc.rcv} дней после прихода. Цены — закупочные по последнему прайсу.</p></div>`;
  const sent = ORD.some(x => x.no === doc.no);
  sheet(`Заявка № ${doc.no}`, `${esc(sp.n)} · ${doc.q} вещей · ${tg(doc.sm)}`, `${paper}
    <div class="fa"><button class="btn ghost" data-act="close">Закрыть</button>${S.role === 'wh' && !sent ? `<button class="btn ghost" data-act="ordsend" data-arg="${k}">${ic('send', 16)}Отправить поставщику</button>` : ''}<button class="btn" data-act="ordpdf" data-arg="${sent ? doc.no : k}">${ic('down', 16)}Скачать PDF</button></div>`);
}
function ordSend(k) {
  const doc = ordDoc(k); if (!doc.q) return;
  ORD.unshift(doc);
  ev('wh', WHN, `отправил заявку №${doc.no} поставщику «${SUP[k].n}»: ${doc.q} вещей на ${tg(doc.sm)}`);
  closeM(); render();
  toast(`${ic('send', 16)}Заявка №${doc.no} отправлена: «${esc(SUP[k].n)}» (в демо — без отправки)`);
}
/* PDF без сторонних библиотек: рисуем лист А4 на canvas и собираем файл */
const PT = 595.28, PH = 841.89, PX = 2.4;
function pdfBlob(pages) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, f) => { offs[n] = len; put(`${n} 0 obj\n`); f(); put('\nendobj\n'); };
  put('%PDF-1.4\n');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, k) => `${3 + k * 3} 0 R`).join(' ')}] >>`));
  pages.forEach((pg, k) => {
    const o = 3 + k * 3, cs = `q ${PT} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
    obj(o, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT} ${PH}] /Resources << /XObject << /Im0 ${o + 2} 0 R >> >> /Contents ${o + 1} 0 R >>`));
    obj(o + 1, () => put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(o + 2, () => { put(`<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpg.length} >>\nstream\n`); put(pg.jpg); put('\nendstream'); });
  });
  const n = 3 + pages.length * 3, x = len;
  put(`xref\n0 ${n}\n0000000000 65535 f \n${offs.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
const jpgOf = c => { const s = atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return { w: c.width, h: c.height, jpg: a }; };
async function ordPdf(arg) {
  const fixed = ORD.find(o => o.no === arg), doc = fixed || ordDoc(arg), sp = SUP[doc.sk], wh = LOC.find(l => l.id === 'wh');
  try { await Promise.all(['400', '600', '700'].map(w => document.fonts.load(`${w} 12px Manrope`))); } catch (e) { /* шрифт не загрузился — возьмём системный */ }
  const F = (w, s) => `${w} ${s}px Manrope, "Helvetica Neue", Arial, sans-serif`, INK = '#1d2230', MUTE = '#6b7183', EDGE = '#dfe2ea', M = 40;
  const pages = []; let c, x, y;
  const page = () => {
    c = document.createElement('canvas'); c.width = Math.round(PT * PX); c.height = Math.round(PH * PX);
    x = c.getContext('2d'); x.scale(PX, PX); x.fillStyle = '#fff'; x.fillRect(0, 0, PT, PH); x.textBaseline = 'alphabetic';
    pages.push(c); y = M;
  };
  const txt = (s, X, Y, f, col = INK, al = 'left') => { x.font = f; x.fillStyle = col; x.textAlign = al; x.fillText(s, X, Y); };
  const wrap = (s, w, f) => { x.font = f; const out = []; let cur = ''; String(s).split(' ').forEach(wd => { const t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; }); if (cur) out.push(cur); return out; };
  const wrapI = (it, w, f) => { x.font = f; const out = []; let cur = ''; it.forEach(t => { const n = cur ? cur + ' · ' + t : t; if (x.measureText(n).width > w && cur) { out.push(cur + ' ·'); cur = t; } else cur = n; }); if (cur) out.push(cur); return out; };
  const line = (Y, col = EDGE, w = 0.8) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(M, Y); x.lineTo(PT - M, Y); x.stroke(); };
  const COLS = [['№', 20, 'l'], ['Артикул', 52, 'l'], ['Наименование, цвет', 150, 'l'], ['Размеры и количество', 128, 'l'], ['Кол-во', 42, 'r'], ['Цена', 56, 'r'], ['Сумма', 67.28, 'r']];
  const head = () => {
    x.fillStyle = '#f1f3f8'; x.fillRect(M, y, PT - 2 * M, 20);
    let cx = M; COLS.forEach(([t, w, al]) => { txt(t, al === 'r' ? cx + w - 6 : cx + 6, y + 13.5, F(600, 7.8), MUTE, al === 'r' ? 'right' : 'left'); cx += w; });
    y += 20;
  };
  const foot = (k, n) => { line(PH - 34); txt(`Сформировано автоматически системой учёта «Гардероб» · ${doc.date}`, M, PH - 20, F(400, 7.5), MUTE); txt(`Стр. ${k} из ${n}`, PT - M, PH - 20, F(400, 7.5), MUTE, 'right'); };
  page();
  // шапка
  x.fillStyle = INK; x.beginPath(); x.roundRect ? x.roundRect(M, y, 26, 26, 6) : x.rect(M, y, 26, 26); x.fill();
  txt('Г', M + 13, y + 18, F(700, 14), '#fff', 'center');
  txt('ГАРДЕРОБ', M + 34, y + 12, F(700, 13)); txt('мужская одежда · 3 магазина и склад', M + 34, y + 24, F(400, 8), MUTE);
  txt('ЗАЯВКА НА ПОСТАВКУ', PT - M, y + 12, F(700, 14), INK, 'right'); txt(`№ ${doc.no} от ${doc.date}`, PT - M, y + 25, F(400, 9), MUTE, 'right');
  y += 44; line(y, INK, 1.2); y += 22;
  const blocks = [['Поставщик', sp.n, sp.w], ['Заказчик и адрес доставки', 'Склад «Гардероб»', WHA], ['Нужно к', doc.due, `срок поставки ~${sp.lt} ${plw(sp.lt, 'день', 'дня', 'дней')}`]], bw = (PT - 2 * M) / 3;
  blocks.forEach(([a, b, d], k) => { const X = M + k * bw; txt(a.toUpperCase(), X, y, F(600, 7), MUTE); txt(b, X, y + 15, F(700, 10.5)); wrap(d, bw - 12, F(400, 8.5)).slice(0, 2).forEach((s, j) => txt(s, X, y + 28 + j * 11, F(400, 8.5), MUTE)); });
  y += 56;
  wrap(`Просим поставить товар ниже. Количество рассчитано системой по продажам трёх магазинов и онлайна за последние 30 дней, с учётом остатков на складе и в точках и запаса на ${doc.rcv} дней после прихода.`, PT - 2 * M, F(400, 9)).forEach(s => { txt(s, M, y, F(400, 9), INK); y += 13; });
  y += 10; head();
  doc.ln.forEach((l, j) => {
    const p = PR[l.i], q = sum(l.q), nm = wrap(`${p.n}, ${p.col.toLowerCase()}`, 150 - 12, F(600, 8.8)), sz = wrapI(p.sizes.map((s, k) => l.q[k] ? `${s} — ${l.q[k]}` : '').filter(Boolean), 128 - 12, F(400, 8.5)), rh = Math.max(nm.length, sz.length) * 11.5 + 12;
    if (y + rh > PH - 150) { page(); head(); }
    let cx = M; const by = y + 15.5;
    txt(String(j + 1), cx + 6, by, F(400, 8.5), MUTE); cx += 20;
    txt(p.art, cx + 6, by, F(400, 8.5)); cx += 52;
    nm.forEach((s, k) => txt(s, cx + 6, by + k * 11.5, F(600, 8.8))); cx += 150;
    sz.forEach((s, k) => txt(s, cx + 6, by + k * 11.5, F(400, 8.5))); cx += 128;
    txt(`${q} шт`, cx + 42 - 6, by, F(600, 8.8), INK, 'right'); cx += 42;
    txt(tg(p.b), cx + 56 - 6, by, F(400, 8.5), INK, 'right'); cx += 56;
    txt(tg(q * p.b), cx + 67.28 - 6, by, F(600, 8.8), INK, 'right');
    y += rh; line(y);
  });
  if (y > PH - 150) page();
  y += 18;
  txt(`Итого: ${doc.ln.length} ${plw(doc.ln.length, 'позиция', 'позиции', 'позиций')}, ${doc.q} шт`, M, y, F(600, 10));
  txt(`Сумма по закупочным ценам: ${tg(doc.sm)}`, PT - M, y, F(700, 11), INK, 'right');
  y += 30;
  ['Просим подтвердить наличие, цены и дату отгрузки ответным письмом или в WhatsApp.', 'Если цена или размерная сетка изменились — сообщите до отгрузки.'].forEach(s => { txt(s, M, y, F(400, 8.5), MUTE); y += 12; });
  y += 34;
  [['Заказчик', `${WHN}, склад`], ['Поставщик', '']].forEach(([a, b], k) => { const X = M + k * (PT - 2 * M) / 2; txt(a, X, y, F(600, 8.5)); x.strokeStyle = INK; x.lineWidth = 0.6; x.beginPath(); x.moveTo(X + 62, y + 2); x.lineTo(X + 200, y + 2); x.stroke(); if (b) txt(b, X + 62, y + 14, F(400, 7.5), MUTE); });
  pages.forEach((pc, k) => { x = pc.getContext('2d'); foot(k + 1, pages.length); });
  const blob = pdfBlob(pages.map(jpgOf)), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `Заявка ${doc.no} — ${sp.n}.pdf`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast(`${ic('down', 16)}PDF готов: заявка №${doc.no}, ${pages.length} ${plw(pages.length, 'страница', 'страницы', 'страниц')}`);
}

/* Клиенты */
function clRows() {
  const q = S.clq.trim().toLowerCase(), d = dg(q);
  const f = CL.filter(c => !q || c.n.toLowerCase().includes(q) || (d.length >= 3 && dg(c.ph).includes(d)));
  return f.map(c => `<tr><td><div class="prd"><span class="ava sm">${av(c.n)}</span><div class="nm"><b>${esc(c.n)}</b><span>${esc(c.ph)}</span></div></div></td><td class="r">${c.vs}</td><td class="r"><b>${tg(c.sp)}</b></td><td class="r">${tg(c.bn)}</td><td>${c.nw ? `<span class="good-t">новый · ${esc(c.by || '')}</span>` : esc(c.last)}</td><td class="sub">${esc(c.src ? srcName(c.src) : 'Пришёл сам')}</td></tr>`).join('') || '<tr><td colspan="6" class="sub">Никого не нашли</td></tr>';
}
VIEWS.abc = () => {
  const rs = abcAll(), all = sum(rs.map(r => r.rv)), G = g => rs.filter(r => r.g === g), sh = a => Math.round(sum(a.map(r => r.rv)) / all * 100), f = S.abg == null ? rs : G(S.abg), dead = G(3);
  return `<div class="ph"><div><h1>Анализ товара</h1><p>Какие модели приносят деньги, какие продаются ровно, а какие лежат и замораживают деньги. Считается по продажам за 30 дней во всех точках и онлайн.</p></div></div>
    <div class="grid k4 rk">
      ${kpi('Хиты', G(0).length, 'num', `${plw(G(0).length, 'модель даёт', 'модели дают', 'моделей дают')} ${sh(G(0))}% выручки`, 'hero')}
      ${kpi('Ходовые', G(1).length, 'num', `Ещё ${sh(G(1))}% выручки — продаются ровно`)}
      ${kpi('Медленные', G(2).length, 'num', `${sh(G(2))}% выручки — не дозаказывать`)}
      ${kpi('Неликвид', dead.length, 'num', dead.length ? `Заморожено ${money(sum(dead.map(r => r.fr)))} по закупу` : 'Залежавшегося товара нет')}
    </div>
    <div class="grid g11">
      <div class="card"><div class="ch"><div><h3>Лучшие по выручке</h3><div class="sub">За 30 дней</div></div></div>${hbars(rs.slice(0, 7), r => r.rv, money)}</div>
      <div class="card"><div class="ch"><div><h3>Лучшие по прибыли</h3><div class="sub">Выручка минус закуп — не всегда то же самое</div></div></div>${hbars([...rs].sort((a, b) => b.pr - a.pr).slice(0, 7), r => r.pr, money)}</div>
    </div>
    <div class="card how" style="margin:14px 0"><span class="ico info">${ic('chart', 18)}</span><div class="tx"><b>Как делим</b><span>Сортируем модели по выручке. <b>Хиты</b> — первые, кто вместе даёт около половины выручки. <b>Ходовые</b> — следующие до 85%. <b>Медленные</b> — остальные. <b>Неликвид</b> — партия лежит дольше 2,5 месяцев, а остатка хватит больше чем на 5 месяцев продаж. «Хватит на» = остаток ÷ продажи в день.</span></div></div>
    <div class="card"><div class="tools"><div class="chips">${chip(S.abg == null, 'abg', 'all', `Все · ${rs.length}`)}${ABG.map((g, j) => chip(S.abg === j, 'abg', j, `${g[0]} · ${G(j).length}`)).join('')}</div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Модель</th><th class="r">Продано за 30 дн</th><th class="r">Выручка</th><th class="r">Наценка</th><th class="r">Остаток</th><th class="r">Хватит на</th><th>Группа</th><th>Что делать</th></tr></thead><tbody>
      ${f.map(r => `<tr><td>${prd(r.p)}</td><td class="r">${r.p.sold} шт</td><td class="r"><b>${tg(r.rv)}</b></td><td class="r">${r.mk}%</td><td class="r">${r.tot} шт</td><td class="r ${r.days < 21 ? 'bad-t' : r.days > 150 ? 'warn-t' : ''}">${r.days > 365 ? 'больше года' : r.days + ' дн'}</td><td>${badge(ABG[r.g][0], ABG[r.g][1], false)}</td><td>${abcDo(r)}</td></tr>`).join('')}</tbody></table></div></div>`;
};

VIEWS.inv = () => {
  if (S.iv) return invActive(S.iv);
  const own = S.role === 'own', L = invLoc(), hs = own ? INVH : INVH.filter(h => h.loc === L), m = INVH.filter(h => h.d >= TI() - 30), last = l => INVH.find(h => h.loc === l.id);
  return `<div class="ph"><div><h1>Инвентаризация</h1><p>${own ? 'Результаты пересчётов на точках и складе: где, когда и на сколько не сошлось. Пересчёт делают продавцы и склад, вы видите итог.' : `Пересчёт товара в «${locN(L)}». Сканируйте бирки или нажимайте размеры — система сама сравнит с остатками и покажет недостачу.`}</p></div>
    ${own ? '' : `<div class="pa"><button class="btn" data-act="ivs">${ic('clip', 16)}Начать пересчёт</button></div>`}</div>
    <div class="grid k4 rk">
      ${kpi('Пересчётов за 30 дней', m.length, 'num', `${new Set(m.map(h => h.loc)).size} из ${LOC.length} мест`, 'hero')}
      ${kpi('Недостача за 30 дней', sum(m.map(h => h.shS)), 'tg', `${sum(m.map(h => h.shQ))} шт · по закупу ${tg(sum(m.map(h => h.shB)))}`)}
      ${kpi('Излишки', sum(m.map(h => h.exQ)), 'sht', 'Вещи, которых не было в системе')}
      ${kpi('Давно не считали', LOC.filter(l => !last(l) || last(l).d < TI() - 30).length, 'num', LOC.map(l => `${l.n}: ${last(l) ? (last(l).d === TI() ? 'сегодня' : dTxt(last(l).d)) : 'не было'}`).join(' · '))}
    </div>
    <div class="card how" style="margin-bottom:14px"><span class="ico info">${ic('clip', 18)}</span><div class="tx"><b>Как проходит пересчёт</b><span>1. «Начать пересчёт» — выбрать себя и категорию. 2. Сканировать каждую вещь или нажимать её размер — система не показывает, сколько должно быть. 3. «Завершить» — система покажет недостачу и излишек. 4. Проверить примерочные и склад и «Провести» — остатки исправятся.</span></div></div>
    <div class="card"><div class="ch"><div><h3>История пересчётов</h3><div class="sub">${own ? 'Все точки и склад' : locN(L)}</div></div></div>${hs.map(invLi).join('') || '<p class="sub">Пересчётов ещё не было</p>'}</div>`;
};

/* ===== Инструкция ===== */
const GD = [
  { id: 'sale', t: 'Продажа на кассе', who: 'Продавец', where: 'Касса точки → «Касса»', steps: [
    'Раздел <b>«Касса»</b> — главный экран точки, держите его открытым весь день. Кнопка <b>«Режим кассы»</b> разворачивает его на весь экран и не даёт компьютеру уснуть.',
    'Найдите вещь. Быстрее всего — <b>отсканировать штрихкод</b> на бирке: вещь сразу попадёт в чек нужного размера. Без сканера наберите в строке поиска <b>артикул</b> (например, MN-1005) или <b>название</b> — «джинсы», «пальто». Клавиша F2 ставит курсор в поиск.',
    'В строке модели нажмите <b>нужный размер</b> — вещь добавится в чек. Серый размер закончился в этой точке: система подскажет, где он есть.',
    'Вверху чека нажмите <b>своё имя</b>. Продажа запишется на вас — из этого считается ваша выручка и процент. Без выбора продавца чек не пробить.',
    'Спросите номер телефона и введите <b>последние 4–6 цифр</b> в поле клиента (F4). Выберите клиента из подсказки. Нового клиента добавьте кнопкой «Добавить» — нужны только имя и телефон.',
    'С каждой покупки клиенту начисляется <b>2% бонусами</b> — сумма видна в итогах чека. Если клиент хочет оплатить бонусами, поставьте галочку <b>«Списать бонусы»</b> — до 30% чека.',
    'Скидку 5, 10 или 15% ставьте, только если её разрешил владелец.',
    'Выберите оплату. <b>Наличные</b>: введите, сколько дал клиент, — система покажет сдачу. <b>Kaspi QR, Kaspi Red, Halyk QR или карта</b>: сумма сама уходит на терминал, клиент платит, и чек закрывается после ответа терминала. Вручную на терминале ничего вводить не нужно.',
    'Нажмите <b>«Пробить чек»</b> (F9). Чек печатается, остаток точки уменьшается, выручка и бонусы клиента обновляются сразу. Enter — следующий покупатель.'],
    tips: ['Ошиблись до оплаты — уберите позицию крестиком или нажмите «Новый чек».', 'Возврат: «Продажи точки» → нужный чек → «Оформить возврат». Вещь вернётся в остаток, деньги — тем же способом, каким платили.'] },
  { id: 'del', t: 'Заявка из WhatsApp и Instagram с доставкой', who: 'Продавец Точки 2', where: 'Касса Точки 2 → «Чаты» и «Воронка»', steps: [
    'Все сообщения из WhatsApp Business и Instagram Direct приходят в раздел <b>«Чаты»</b> на кассе Точки 2. Новая заявка отмечена цифрой, рядом видно, из какой рекламы пришёл клиент.',
    'Откройте чат и над полем ответа нажмите <b>своё имя</b>. Заявку ведёте вы — продажа по ней запишется на вас.',
    'Справа видно, что хочет клиент и <b>в каких точках и на складе есть его размер</b>. Отвечайте быстрыми кнопками: «Размер есть», «Фото», «Счёт Kaspi», «Адрес точки» — или пишите сами.',
    'Клиент согласен на доставку — нажмите <b>«Счёт Kaspi»</b>. Клиенту уходит счёт, заявка переходит в этап <b>«Ждём оплату»</b>.',
    'Деньги пришли — нажмите <b>«Оплачено»</b>. Откроется онлайн-чек: проверьте продавца и способ оплаты и сохраните. Продажа записана, вещь списана со склада.',
    'Склад видит заказ в списке <b>«Онлайн-заказы к сборке»</b> и проходит шаги <b>«Собрать заказ» → «Упаковать» → «Передать курьеру»</b>. Когда заказ передан курьеру, клиенту автоматически уходит сообщение.',
    'Курьер доставил — нажмите <b>«Доставлено»</b>. Заявка в этапе «Выполнена», владелец видит её в воронке и в окупаемости рекламы.'],
    tips: ['Клиент передумал — нажмите «Отказ» и укажите причину. Владелец увидит, почему теряются заявки.', 'Отвечайте в течение 10–15 минут: чем быстрее ответ, тем чаще клиент покупает.'] },
  { id: 'pick', t: 'Самовывоз: отложить вещь в точке', who: 'Продавец Точки 2', where: 'Касса Точки 2 → «Чаты»', steps: [
    'Клиент хочет сначала примерить — нажмите <b>«Адрес точки»</b>. Клиент получит адрес и часы работы, вещь откладывается, этап — <b>«Вещь отложена»</b>.',
    'Клиент подтвердил, когда придёт, — нажмите <b>«Клиент придёт»</b>.',
    'Клиент пришёл и купил — <b>«Купил в точке»</b>. Откроется чек с нужной точкой и продавцом: выберите оплату и сохраните. Заявка выполнена, продажа засчитана рекламе, из которой пришёл клиент.'],
    tips: ['Держите отложенную вещь не дольше суток, иначе её не смогут купить другие.'] },
  { id: 'xp', t: 'Расход из кассы: такси, еда, вода', who: 'Продавец', where: 'Касса точки → кнопка «Расход»', steps: [
    'Взяли деньги из кассы — <b>сразу запишите расход</b>. Кнопка <b>«Расход»</b> есть в шапке кассы, кнопка «Расход из кассы» — в разделе «Продажи точки».',
    'В поле «Кто потратил» выберите <b>себя</b>.',
    `Выберите, <b>на что</b>: ${Object.keys(XPN).join(', ').toLowerCase()}.`,
    'Введите <b>сумму</b> и короткий комментарий: «такси до склада за размером», «обед».',
    'Нажмите <b>«Сохранить»</b>. Наличные в кассе уменьшатся на эту сумму, расход появится в «Продажах точки» и у владельца в «Касса и счета».'],
    tips: ['Чек из такси или магазина оставляйте в кассе до вечера.', 'Незаписанный расход вечером покажется как недостача при инкассации.'] },
  { id: 'inc', t: 'Инкассация: сдать наличные', who: 'Продавец, вечером при закрытии', where: 'Касса точки → «Продажи точки» → «Инкассация»', steps: [
    'В конце дня откройте <b>«Продажи точки»</b> и нажмите <b>«Инкассация»</b>. Система покажет, сколько наличных <b>должно быть</b> в кассе: утренний размен + продажи наличными − расходы.',
    'Пересчитайте наличные и введите, <b>сколько их фактически</b>.',
    'Оставьте <b>размен на завтра</b> — система подставит обычную сумму. Остальное сдаётся.',
    'Выберите, <b>кто сдаёт</b> и <b>кому</b>: инкассатору Halyk на счёт, владельцу лично или в сейф на складе.',
    'Сохраните. Если сумма не сошлась, система сразу покажет <b>недостачу или излишек</b> — владелец увидит это в «Касса и счета».'],
    tips: ['Сданное инкассатору появится на счёте Halyk.', 'Владелец видит все инкассации за период и сколько раз была недостача.'] },
  { id: 'inv', t: 'Инвентаризация: пересчёт товара', who: 'Продавец на точке или склад', where: '«Инвентаризация» → «Начать пересчёт»', steps: [
    'Откройте раздел <b>«Инвентаризация»</b> и нажмите <b>«Начать пересчёт»</b>.',
    'Выберите <b>себя</b> и <b>что считаем</b>: всю точку или одну категорию, например только джинсы. По категориям удобно считать по частям в течение недели.',
    'Пересчёт <b>слепой</b>: система не показывает, сколько вещей должно быть. Так честнее — считают то, что реально лежит.',
    'Берите каждую вещь и <b>сканируйте бирку</b> — счётчик её размера увеличится на 1. Без сканера нажимайте <b>размер</b> в строке модели столько раз, сколько вещей на полке. Ошиблись — «Обнулить» и посчитать модель заново.',
    'Посчитали всё — нажмите <b>«Завершить пересчёт»</b>. Система сравнит с остатками и покажет <b>недостачу</b> (чего нет) и <b>излишек</b> (что лишнее) — в штуках и тенге.',
    'Проверьте расхождения: вещь могла остаться в примерочной, на складе или среди отложенных. Потом нажмите <b>«Провести»</b> — остатки исправятся, итог увидит владелец.'],
    tips: ['Считайте до открытия или после закрытия, когда нет продаж.', 'Всю точку — раз в месяц, по одной категории — раз в неделю.'] },
  { id: 'abc', t: 'Какой товар ходовой, а какой лежит', who: 'Владелец и склад', where: '«Товар» → «Анализ товара»', steps: [
    'Откройте <b>«Анализ товара»</b>. Система берёт продажи за 30 дней по всем точкам и онлайн.',
    'Все модели разделены на группы. <b>Хиты</b> — несколько моделей, которые вместе дают около половины выручки. <b>Ходовые</b> — стабильно продаются. <b>Медленные</b> — продаются редко. <b>Неликвид</b> — лежит больше 2,5 месяцев, а остатка хватит на полгода и больше.',
    'Смотрите не только на штуки, но и на <b>прибыль</b>. Футболки продаются чаще, но одно пальто может принести больше денег.',
    'Колонка <b>«Хватит на»</b> — на сколько дней хватит остатка при нынешних продажах. Хиту, которого хватит на 10 дней, нужен дозаказ. Неликвиду с запасом на год — уценка.',
    'Для неликвида нажмите <b>«Уценить на 20%»</b>: новая цена сразу появится на всех кассах, останется перепечатать ценники.'],
    tips: ['Хиты не должны заканчиваться: пустой размер хита каждый день теряет продажи.', 'Неликвид — это замороженные деньги: система показывает, сколько закупа в нём лежит.'] },
  { id: 'reo', t: 'Что и сколько дозаказать', who: 'Владелец и склад', where: '«Товар» → «Дозаказ»', steps: [
    'Откройте <b>«Дозаказ»</b>. Система сама считает по каждой модели и размеру: <b>продажи в день × (срок поставки + запас) − остаток − то, что уже едет</b>.',
    'Вверху выберите, на сколько дней держать запас после прихода: 21, 30, 45 или 60.',
    'Модели помечены: <b>«Срочно»</b> — закончатся раньше, чем придёт поставка; <b>«Пора заказать»</b>; <b>«Не хватает размеров»</b>.',
    'Заказ разбит <b>по поставщикам</b>: Гуанчжоу, Стамбул, Бишкек, местный цех. У каждого свой срок доставки.',
    'Нажмите <b>«Заявка в PDF»</b> — получится готовая заявка поставщику с размерами и суммой. Отправьте её поставщику в WhatsApp.',
    'Отправленная заявка запоминается: пока товар едет, система не закажет его повторно. Когда товар придёт, склад делает <b>«Приёмку»</b> — остатки пополнятся.'] },
  { id: 'own', t: 'Что Азамату проверять каждый день', who: 'Владелец', where: 'Кабинет владельца', steps: [
    '<b>«Обзор»</b> — выручка за день и за период, выполнение плана, сравнение точек.',
    '<b>«Касса и счета»</b> — наличные в каждой кассе, поступления на Kaspi и Halyk, инкассации и расхождения, расходы продавцов.',
    '<b>«Команда»</b> — кто сколько продал и сколько заявок обработал.',
    '<b>«Заявки» и «Реклама»</b> — сколько клиентов пришло из каждой рекламы и окупилась ли она.',
    '<b>«Анализ товара» и «Дозаказ»</b> — что срочно заказать, а что уценить.',
    '<b>«Инвентаризация»</b> — недостачи по точкам и когда последний раз считали.'] }
];
VIEWS.help = () => `<div class="ph"><div><h1>Инструкция</h1><p>Как работать в системе: по шагам, для продавцов, склада и владельца. Нажмите «Показать в движении» — система сама пройдёт все шаги на настоящих экранах и подпишет каждый.</p></div><div class="pa"><button class="btn ghost" data-act="print">${ic('printer', 16)}Распечатать</button></div></div>
  <div class="gtoc">${GD.map((g, j) => `<button data-act="gto" data-arg="${g.id}"><span>${j + 1}</span>${g.t}</button>`).join('')}</div>
  ${GD.map((g, j) => `<section class="card gch" id="g-${g.id}"><div class="gh"><span class="gn">${j + 1}</span><div class="gt"><h2>${g.t}</h2><div class="sub">${g.who} · ${g.where}</div></div><button class="btn gdemo" data-act="gdemo" data-arg="${g.id}">${ic('play', 16)}Показать в движении</button></div>
    <ol class="gst">${g.steps.map(x => `<li>${x}</li>`).join('')}</ol>
    ${g.tips ? `<div class="gtp">${g.tips.map(t => `<p>${ic('star', 14)}<span>${t}</span></p>`).join('')}</div>` : ''}</section>`).join('')}`;

VIEWS.clients = () => {
  const nw = CL.filter(c => c.nw).length, rep2 = CL.filter(c => c.vs > 1).length, bn = sum(CL.map(c => c.bn));
  return `<div class="ph"><div><h1>Клиенты</h1><p>База покупателей всех точек. Продавец находит клиента по телефону прямо в чеке — с каждой покупки клиенту начисляется 2% бонусами.</p></div></div>
  <div class="grid k4 rk">
    ${kpi('Клиентов в базе', CL.length, 'num', nw ? `+${nw} ${plw(nw, 'новый', 'новых', 'новых')} сегодня` : 'Новых сегодня пока нет', 'hero')}
    ${kpi('Покупают повторно', rep2 / CL.length * 100, 'p', `${rep2} из ${CL.length} — больше одной покупки`)}
    ${kpi('Бонусов на счетах', bn, 'tg', 'Клиенты могут списать их при покупке')}
    ${kpi('Средняя сумма покупок', sum(CL.map(c => c.sp)) / CL.length, 'tg', 'На одного клиента за всё время')}
  </div>
  <div class="card how" style="margin-bottom:14px"><span class="ico info">${ic('star', 18)}</span><div><b>Как работают бонусы</b><p class="sub">С каждой покупки клиенту начисляется ${BON * 100}% бонусами — продавец находит его по телефону прямо в чеке. Бонусами можно оплатить до ${BMAX * 100}% следующей покупки. Скидку продавец ставит вручную, только если нужно.</p></div></div>
  <div class="card"><div class="ch"><div><h3>Все клиенты</h3><div class="sub">Новые — сверху, дальше — кто купил больше всего</div></div><label class="inp s" style="max-width:300px">${ic('search', 16)}<input id="clq" placeholder="Имя или телефон" value="${esc(S.clq)}" autocomplete="off" aria-label="Поиск клиента"></label></div>
    <div class="scroll"><table class="tbl"><thead><tr><th>Клиент</th><th class="r">Покупок</th><th class="r">Сумма</th><th class="r">Бонусы</th><th>Последняя</th><th>Откуда пришёл</th></tr></thead><tbody id="clt">${clRows()}</tbody></table></div></div>`;
};

/* Касса и счета: где сейчас деньги */
VIEWS.cash = () => {
  const C = cashNow(), P = per('cash'), xs = xpRange(P.a, P.b), xt = sum(xs.map(x => x.s));
  const byCat = Object.keys(XPN).map(k => ({ k, v: sum(xs.filter(x => x.cat === k).map(x => x.s)) })).filter(x => x.v).sort((a, b) => b.v - a.v), cm = byCat.length ? byCat[0].v : 1;
  const byW = SELS.map(q => { const f = xs.filter(x => x.who === q.n && x.pt === q.pt); return { ...q, v: sum(f.map(x => x.s)), k: f.length }; }).filter(x => x.v).sort((a, b) => b.v - a.v);
  const ptot = p => sum(CH.map(c => C.P[c.id][p])), bs = k => sum(PTS.map(l => C.box[l.id][k]));
  return `<div class="ph"><div><h1>Касса и счета</h1><p>Где сейчас деньги магазина: наличные в кассе каждой точки и расчётные счета Kaspi и Halyk. Цифры меняются после каждого чека и каждого расхода из кассы.</p></div><div class="pa"><span class="badge info">${DTXT}, ${HOUR}</span></div></div>
  <div class="grid k4 rk">
    ${kpi('Всего денег сейчас', C.all, 'mln', 'Оба счёта и наличные во всех кассах', 'hero')}
    ${kpi('Kaspi Pay · расчётный счёт', C.kaspi, 'mln', `Утром ${mln(ACC0.kaspi)} · сегодня +${tg(C.kin)}`)}
    ${kpi('Halyk Bank · расчётный счёт', C.halyk, 'mln', `Утром ${mln(ACC0.halyk)} · сегодня +${tg(C.hin)}${C.dep ? `, из них инкассация ${tg(C.dep)}` : ''}`)}
    ${kpi('Наличные в кассах', C.bx, 'tg', `${PTS.length} точки · расходы сегодня ${tg(bs('ex'))}`)}
  </div>
  <div class="grid g11">
    <div class="card"><div class="ch"><div><h3>Наличные в кассах</h3><div class="sub">Утром в кассе только размен — остальное сдали инкассацией вчера вечером</div></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Точка</th><th class="r">Утром</th><th class="r">Наличными за день</th><th class="r">Расходы</th><th class="r">Сдано</th><th class="r">В кассе сейчас</th></tr></thead><tbody>
      ${PTS.map(l => { const b = C.box[l.id]; return `<tr><td class="nm"><b>${l.n}</b><span>${esc(l.a)}</span></td><td class="r">${tg(b.st)}</td><td class="r good-t">+${tg(b.in)}</td><td class="r ${b.ex ? 'bad-t' : ''}">${b.ex ? '−' + tg(b.ex) : '—'}</td><td class="r">${b.inc ? '−' + tg(b.inc) : '—'}${b.df ? `<small class="${b.df < 0 ? 'bad-t' : 'good-t'}"> ${b.df < 0 ? 'недостача' : 'излишек'} ${tg(Math.abs(b.df))}</small>` : ''}</td><td class="r"><b>${tg(b.now)}</b></td></tr>`; }).join('')}
      <tr class="tot"><td>Всего</td><td class="r">${tg(bs('st'))}</td><td class="r">+${tg(bs('in'))}</td><td class="r">−${tg(bs('ex'))}</td><td class="r">−${tg(bs('inc'))}</td><td class="r">${tg(C.bx)}</td></tr>
      </tbody></table></div></div>
    <div class="card"><div class="ch"><div><h3>Как платили сегодня</h3><div class="sub">Kaspi QR и Kaspi Red → счёт Kaspi Pay. Halyk QR и карта через терминал → счёт Halyk</div></div></div>
      <div class="scroll"><table class="tbl"><thead><tr><th>Где</th>${PAY.map(p => `<th class="r">${p}</th>`).join('')}</tr></thead><tbody>
      ${CH.map(c => `<tr><td><div class="prd"><span class="cd" style="background:${c.c}"></span><div class="nm"><b>${c.n}</b></div></div></td>${PAY.map(p => `<td class="r">${C.P[c.id][p] ? tg(C.P[c.id][p]) : '—'}</td>`).join('')}</tr>`).join('')}
      <tr class="tot"><td>Всего</td>${PAY.map(p => `<td class="r">${tg(ptot(p))}</td>`).join('')}</tr>
      </tbody></table></div></div>
  </div>
  <div class="ch" style="margin:22px 2px 12px"><div><h3 style="font-size:18px">Инкассация и расходы из кассы</h3><div class="sub">Продавец сдаёт наличные и вносит расходы на кассе точки, выбирая себя. Расхождения при пересчёте видны сразу</div></div></div>
  ${perBar('cash')}
  ${(() => { const is = incRange(P.a, P.b), dn = is.filter(x => x.diff < 0); return `<div class="card" style="margin-bottom:14px"><div class="ch"><div><h3>Инкассация: сдано ${tg(sum(is.map(x => x.s)))}</h3><div class="sub">${P.r} · ${is.length} ${plw(is.length, 'раз', 'раза', 'раз')}${dn.length ? ` · <span class="bad-t">недостача ${dn.length} ${plw(dn.length, 'раз', 'раза', 'раз')} на ${tg(-sum(dn.map(x => x.diff)))}</span>` : ' · расхождений нет'}</div></div></div>
    ${is.slice(0, 8).map(incLi).join('') || '<p class="sub">За этот период инкассаций не было</p>'}${is.length > 8 ? `<p class="sub" style="margin:10px 4px 0">И ещё ${is.length - 8}</p>` : ''}</div>`; })()}
  <div class="grid g21">
    <div class="card"><div class="ch"><div><h3>${xs.length} ${plw(xs.length, 'расход', 'расхода', 'расходов')} на ${tg(xt)}</h3><div class="sub">${P.r}</div></div></div>
      ${xs.slice(0, 14).map(xpLi).join('') || '<p class="sub">Расходов не было</p>'}
      ${xs.length > 14 ? `<p class="sub" style="margin:10px 4px 0">И ещё ${xs.length - 14} — на ${tg(sum(xs.slice(14).map(x => x.s)))}</p>` : ''}</div>
    <div class="card"><div class="ch"><div><h3>На что тратят</h3><div class="sub">${P.r}</div></div></div>
      <div class="hb">${byCat.map((e, i) => `<div class="hr"><span class="n" title="${esc(e.k)}">${esc(e.k)}</span><div class="trk"><i style="width:${Math.max(3, e.v / cm * 100)}%;--d:${i}"></i></div><span class="val">${tg(e.v).replace(' ₸', '')}</span></div>`).join('') || '<p class="sub">Расходов не было</p>'}</div>
      <div class="ch" style="margin:20px 0 6px"><h3>Кто тратит</h3></div>
      ${byW.map(q => `<div class="li"><span class="ava sm">${av(q.n)}</span><div class="tx"><b>${esc(q.n)}</b><span>${locN(q.pt)} · ${q.k} ${plw(q.k, 'раз', 'раза', 'раз')}</span></div><div class="am">${tg(q.v)}</div></div>`).join('')}</div>
  </div>`;
};
function xpForm() {
  const ns = staffN(S.pt);
  form('Расход из кассы', `Деньги берутся из кассы «${locN(S.pt)}». Владелец увидит, кто, на что и сколько потратил.`, [
    { k: 'who', l: 'Кто потратил', t: 'select', o: ns, v: S.sid || ns[0] },
    { k: 'cat', l: 'На что', t: 'select', o: Object.keys(XPN) },
    { k: 's', l: 'Сумма, ₸', t: 'number', req: 1, ph: '2500' },
    { k: 'x', l: 'Комментарий', ph: 'Например: обед, такси до склада' }
  ], d => {
    const v = Math.max(0, Math.round(+d.s || 0)); if (!v) { toast(`${ic('alert', 16)}Укажите сумму`); return; }
    XP.unshift({ pt: S.pt, who: d.who, cat: d.cat, s: v, x: (d.x || '').trim(), t: nowHM() });
    ev('sel', d.who, `взял из кассы ${tg(v)}: ${d.cat}`); render();
    toast(`${ic('check', 16)}Расход ${tg(v)} записан на ${esc(d.who)} — касса уменьшилась`);
  });
}

/* ===== Демо-показ: продажа и заявка сами проходят по шагам ===== */
const DEMO = { on: 0, k: 0 };
const zz = ms => new Promise(r => setTimeout(r, ms));
function demoCap(t, n, all, prep) {
  let c = $('#dcap'); if (!c) { document.body.insertAdjacentHTML('beforeend', '<div class="dcap" id="dcap" role="status" aria-live="polite"></div>'); c = $('#dcap'); }
  if (t) c.innerHTML = prep ? `<span class="dn">…</span><span class="dt">${t}</span>` : `${n ? `<span class="dn">${n}/${all}</span>` : `<span class="dn ok">${ic('check', 14)}</span>`}<span class="dt">${t}</span>${n ? '<button class="mini" data-act="dstop">Стоп</button>' : DEMO.g ? '<button class="mini" data-act="ghelp">К инструкции</button>' : ''}`;
  c.classList.toggle('on', !!t);
}
async function dHit(el, fb) {
  if (!DEMO.on) throw 0;
  const e = typeof el === 'string' ? $(el) : el;
  if (e && e.offsetParent) { e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.classList.add('dhit'); await zz(700); e.classList.remove('dhit'); if (!DEMO.on) throw 0; e.click(); }
  else if (fb) fb();
  await zz(450);
}
async function dType(sel, txt, ms = 85) {
  const e = $(sel); if (!e) return;
  e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.focus({ preventScroll: true }); e.value = '';
  for (const ch of txt) { if (!DEMO.on) throw 0; e.value += ch; e.dispatchEvent(new Event('input', { bubbles: true })); await zz(ms); }
}
async function demoRun(steps, done) {
  if (DEMO.on) return; DEMO.on = 1; DEMO.k++; const t0 = Date.now(); document.documentElement.classList.add('demo');
  try {
    for (let k = 0; k < steps.length; k++) { demoCap(steps[k][0], k + 1, steps.length); await steps[k][1](); if (!DEMO.on) throw 0; await zz(350); }
    demoCap(done(Math.round((Date.now() - t0) / 1000))); const kk = DEMO.k; setTimeout(() => { if (!DEMO.on && DEMO.k === kk) { demoCap(''); DEMO.g = 0; } }, DEMO.g ? 14000 : 5000);
  } catch (e) { if (e) console.error(e); demoCap(''); }
  finally { DEMO.on = 0; document.documentElement.classList.remove('demo'); }
}
function demoSale() {
  if (DEMO.on) return;
  const L = posLoc(), inSt = p => p.sizes.findIndex((z, j) => p.st[L][j] > 0);
  const pool = PR.filter(p => inSt(p) >= 0).sort((a, b) => b.sold - a.sold);
  const p1 = pool[DEMO.k % 4], p2 = pool.filter(p => p.cat !== p1.cat && p.p < 20000)[DEMO.k % 3] || pool[5];
  const cl = CL.filter(c => c.bn > 0)[DEMO.k % 6], pay = ['Наличные', 'Kaspi QR', 'Halyk QR', 'Карта'][DEMO.k % 4];
  const run = () => demoRun([
    [`Продавец ищет товар: вводит «${p1.n.split(' ')[0].toLowerCase()}»`, async () => { await dType('#pq', p1.n.split(' ')[0].toLowerCase()); await zz(500); }],
    ['Нажимает размер прямо в строке — вещь уже в чеке', () => dHit($$('.prw .sz:not(.z)').find(x => x.dataset.arg.startsWith(p1.i + '|')), () => addCart(p1.i, inSt(p1)))],
    ['Сканирует штрихкод второй вещи', async () => { await dType('#pq', p2.bc[inSt(p2)], 30); $('#pq').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await zz(600); }],
    ['Выбирает себя как продавца', () => dHit($$('#cart [data-act="sid"]')[DEMO.k % staffN(S.pt).length])],
    ['Ищет клиента в базе по номеру телефона', async () => { await dType('#cph', dg(cl.ph).slice(-6), 150); await zz(600); await dHit('#csug [data-act="clp"]', () => pickCl(cl.id)); }],
    ['Клиенту начисляется 2% бонусами с покупки', async () => { const e = $('#cart .tt .bn'); if (e) { e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.classList.add('dhit'); await zz(1500); e.classList.remove('dhit'); } }],
    [`Выбирает оплату: ${pay}`, async () => { await dHit(`#cart [data-act="payw"][data-arg="${pay}"]`); if (pay === 'Наличные') { await dType('#ccash', String(Math.ceil(payTot() / 5000) * 5000), 120); await zz(800); } }],
    [pay === 'Наличные' ? 'Оплачено — чек печатается, остаток и отчёты обновились' : `Сумма сама ушла на терминал ${TERM[PACC[pay]].n} — клиент оплачивает`, async () => { await dHit('#cart .btn.pay'); if (pay !== 'Наличные') { for (let t = 0; t < 30 && !$('.dlg [data-act="nextc"]'); t++) { if (!DEMO.on) throw 0; await zz(250); } demoCap('Терминал подтвердил оплату — чек пробит, остаток и отчёты обновились', 8, 9); } await zz(3000); }],
    ['Следующий покупатель', () => dHit('.dlg [data-act="nextc"]', () => ACT.nextc())]
  ], sec => `Продажа пробита за ${sec} сек: 2 вещи, клиент, бонусы, ${pay}`);
  if (S.s !== 'pos') { go('pos'); setTimeout(() => { Object.assign(S, { cart: [], disc: 0, cl: null, ph: '', bu: false, sid: null, pq: '' }); upCart(); run(); }, 900); }
  else { closeM(); Object.assign(S, { cart: [], disc: 0, cl: null, ph: '', bu: false, sid: null, pq: '' }); $('#pq').value = ''; $('#pg').innerHTML = posTiles(); upCart(); run(); }
}
function demoLead(mode) {
  if (DEMO.on) return;
  if (!isLd()) { toast(`${ic('alert', 16)}Заявки ведёт ${locN(LP)} — войдите в её кассу`); return; }
  const del = mode === 'del', sk = p => p.sizes.findIndex((z, j) => p.st.wh[j] > 0 && p.st[LP][j] > 0);
  const p = PR.filter(x => x.cat !== 'Аксессуары' && sk(x) >= 0).sort((a, b) => b.sold - a.sold)[DEMO.k % 5], k = sk(p);
  const nm = ['Ринат К.', 'Бауыржан С.', 'Ильяс Т.', 'Олжас Н.', 'Мирас Д.'][DEMO.k % 5], id = Date.now(), who = staffN(LP)[(DEMO.k + 2) % 3];
  const mv = () => dHit(`#cinfo [data-act="mv"][data-arg="${id}"]`, () => ACT.mv(String(id)));
  const pay = async (pm, note) => { await dHit(`#cinfo [data-act="mv"][data-arg="${id}"]`, () => ACT.mv(String(id))); await zz(900); const f = $('#frm'); if (!f) return; f.querySelector('[name=pay]').value = pm; await dHit('#frm button[type=submit]', () => f.requestSubmit()); await zz(note); };
  const steps = [
    [`Клиент пишет в WhatsApp — заявка сама появилась в CRM`, async () => {
      LD.unshift({ id, n: nm, ph: `+7 70${DEMO.k % 8} ${300 + DEMO.k * 7} ${10 + DEMO.k} ${40 + DEMO.k}`, src: 'c1', it: p.i, sz: p.sizes[k], st: 0, t: 'только что', at: nowM(), via: 'WhatsApp', to: del ? 'Доставка' : locN(LP), mgr: '' });
      ensure(LD[0]).un = 1; S.cf = 'all'; S.cid = null; if (S.s === 'chat') render(); else go('chat'); toast(`${ic('msg', 16)}Новая заявка из WhatsApp: ${esc(nm)}`); await zz(1500); }],
    ['Продавец открывает чат', () => dHit(`#cl .cv[data-arg="${id}"]`, () => ACT.cid(String(id)))],
    [`${who} берёт заявку на себя`, () => dHit(`.who-l [data-arg="${id}|${who}"]`, () => ACT.lsid(`${id}|${who}`))],
    ['Отвечает быстрой кнопкой: размер есть, вот цена', async () => { await dHit('.qr [data-arg="size"]', () => quick('size')); await zz(3100); }],
    ...(del ? [
      ['Отправляет фото товара', async () => { await dHit('.qr [data-arg="photo"]', () => quick('photo')); await zz(3100); }],
      ['Выставляет счёт Kaspi — заявка «Ждём оплату»', async () => { await dHit('.qr [data-arg="bill"]', () => quick('bill')); await zz(3100); }],
      [`Клиент оплатил — онлайн-продажа записана, продавец: ${who}`, () => pay('Kaspi QR', 1300)],
      ['Склад собирает заказ', mv], ['Заказ упакован', mv],
      ['Передают курьеру — клиенту ушло сообщение', async () => { await mv(); await zz(900); }],
      ['Курьер доставил — заявка выполнена', mv]
    ] : [
      [`Откладывает вещь в «${locN(LP)}» до вечера`, async () => { await dHit('.qr [data-arg="addr"]', () => quick('addr')); await zz(3100); }],
      ['Клиент подтвердил, что придёт', mv],
      ['Клиент пришёл, примерил и оплатил на кассе', () => pay('Наличные', 1300)]
    ])
  ];
  demoRun(steps, sec => del ? `Заявка прошла путь за ${sec} сек: сообщение → ответ → счёт Kaspi → оплата → сборка → упаковка → курьер → доставлено` : `Самовывоз за ${sec} сек: сообщение → отложили → клиент пришёл и оплатил на кассе`);
}

/* ===== Инструкция: показ в движении ===== */
async function dLook(el, ms = 1500) {
  if (!DEMO.on) throw 0;
  const e = typeof el === 'string' ? $(el) : el;
  if (e) { e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.add('dhit'); await zz(ms); e.classList.remove('dhit'); } else await zz(400);
  if (!DEMO.on) throw 0;
}
async function dSel(sel, v) { const e = $(sel); if (!e) return; e.classList.add('dhit'); await zz(500); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); await zz(600); e.classList.remove('dhit'); }
async function asRole(r, pt) { if (S.role !== r || (r === 'sel' && pt && S.pt !== pt)) { setRole(r, pt); await zz(1400); } }
async function onView(v) { if (S.s !== v) { go(v); await zz(1000); } scrollTo({ top: 0, behavior: 'smooth' }); await zz(300); }
const selPt = () => S.role === 'sel' ? S.pt : 'p1';
const kpiCash = () => $$('#view .kpi').find(k => k.textContent.includes('Наличные'));
function demoXp() {
  const ns = staffN(S.pt), who = ns[DEMO.k % ns.length], cat = DEMO.k % 2 ? 'Вода и еда' : 'Такси', sm = cat === 'Такси' ? '2400' : '2800', x = cat === 'Такси' ? 'Такси до склада за размером' : 'Обед';
  demoRun([
    ['Продавец взял деньги из кассы — сразу записывает расход', async () => { await onView('my'); await dLook(kpiCash(), 1600); }],
    ['Нажимает «Расход из кассы»', () => dHit('#view [data-act="xp"]', xpForm)],
    [`Выбирает себя: ${who}`, () => dSel('[name=who]', who)],
    [`На что потратил: ${cat.toLowerCase()}`, () => dSel('[name=cat]', cat)],
    ['Вводит сумму и комментарий', async () => { await dType('[name=s]', sm, 140); await dType('[name=x]', x, 40); await zz(400); }],
    ['Сохраняет — наличные в кассе сразу уменьшились', async () => { await dHit('#frm button[type=submit]', () => $('#frm').requestSubmit()); await zz(700); await dLook(kpiCash(), 1800); }],
    ['Расход виден в списке точки, а владелец видит его в «Касса и счета»', () => dLook($$('#view .li').find(l => l.textContent.includes(x)), 2200)]
  ], () => `Расход ${tg(+sm)} записан. Потратил ${who} — касса уменьшилась, владелец видит, кто и на что`);
}
function demoInc() {
  const ns = staffN(S.pt), who = ns[0];
  demoRun([
    ['Вечер, закрываем точку: открываем «Продажи точки»', async () => { await onView('my'); await dLook(kpiCash(), 1600); }],
    ['Нажимаем «Инкассация» — система показывает, сколько наличных должно быть', async () => { await dHit('#view [data-act="cinc"]', collectForm); await dLook('#frm .sub', 2200); }],
    [`Кто сдаёт: ${who}`, () => dSel('[name=who]', who)],
    ['Кому: инкассатору Halyk — деньги пойдут на счёт', () => dSel('[name=to]', 'bank')],
    ['Пересчитали наличные — на 500 ₸ меньше, чем по системе', async () => { const sys = +$('[name=fact]').value, keep = +$('[name=keep]').value; await dType('[name=fact]', String(Math.max(0, sys - 500)), 110); if (sys - 500 <= keep) await dType('[name=keep]', '0', 110); await zz(500); }],
    ['Оставляем размен на завтра — остальное сдаём', () => dLook('[name=keep]', 1400)],
    ['Сохраняем — недостача сразу записана', async () => { await dHit('#frm button[type=submit]', () => $('#frm').requestSubmit()); await zz(800); await dLook($$('#view .li').find(l => l.textContent.includes('сдал')), 2200); }],
    ['Владелец Азамат видит инкассацию и расхождение в «Касса и счета»', async () => { await asRole('own'); await onView('cash'); await dLook($$('#view .card').find(c => c.querySelector('h3')?.textContent.startsWith('Инкассация')), 2800); }]
  ], () => `Инкассация сдана: в кассе остался размен. Сдавал ${who}, недостача 500 ₸ видна владельцу`);
}
function demoInv() {
  const L = invLoc();
  const cs = CATS.map(c => { const ps = PR.filter(p => p.cat === c && qty(p, L) > 0); return { c, ps, n: sum(ps.map(p => qty(p, L))) }; }).filter(x => x.ps.length >= 3).sort((a, b) => a.n - b.n);
  const C = cs.find(x => x.n >= 6) || cs[0], ps = C.ps.slice(0, 6), who = S.role === 'wh' ? WHN : staffN(L)[1 % staffN(L).length], ex = ps[0], miss = ps[ps.length - 1];
  let missed = 0;
  demoRun([
    ['Открываем «Инвентаризация» и начинаем пересчёт', async () => { S.iv = null; await onView('inv'); await dHit('#view [data-act="ivs"]', ivStart); }],
    [`Кто считает: ${who}. Что считаем: ${C.c.toLowerCase()}`, async () => { await dSel('[name=who]', who); await dSel('[name=cat]', C.c); await dHit('#frm button[type=submit]', () => $('#frm').requestSubmit()); await zz(400); }],
    ['Пересчёт слепой: сколько вещей должно быть, система не показывает', () => dLook('#view .ph p', 2000)],
    ['Сканируем бирки — каждая вещь добавляет 1 к своему размеру', async () => { for (const p of ps.slice(0, 2)) { const k = p.st[L].findIndex(q => q > 0); await dType('#iq', p.bc[k], 25); $('#iq').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await zz(800); } }],
    ['Без сканера — нажимаем размер столько раз, сколько вещей на полке', async () => {
      for (const p of ps) for (let k = 0; k < p.sizes.length; k++) {
        let want = p.st[L][k]; if (p === miss && want && !missed) { want--; missed = 1; } if (p === ex && k === 0) want++;
        for (let j = S.iv.cnt[p.i + '|' + k] || 0; j < want; j++) { if (!DEMO.on) throw 0; const b = $(`[data-act="ivp"][data-arg="${p.i}|${k}"]`); if (b) { b.scrollIntoView({ block: 'nearest' }); b.click(); } else ivAdd(p.i, k); await zz(130); }
      }
      await zz(500);
    }],
    ['Посчитали всё — нажимаем «Завершить пересчёт»', async () => { scrollTo({ top: 0, behavior: 'smooth' }); await zz(300); await dHit('#view [data-act="ivf"]', ivFinish); await zz(400); }],
    ['Система сравнила с остатками: недостача и излишек — в штуках и тенге', async () => { await dLook('.dlg .ivsum', 2400); await dLook('.dlg .ivl', 2400); }],
    ['Проверили примерочные и склад — «Провести»: остатки исправлены, итог видит владелец', async () => { await dHit('.dlg [data-act="iva"]', ivApply); await zz(700); await dLook('#view .li', 2400); }]
  ], () => `Пересчёт «${C.c.toLowerCase()}» проведён: найдены недостача и излишек, остатки исправлены`);
}
function demoAbc() {
  demoRun([
    ['Открываем «Анализ товара»: продажи за 30 дней по всем точкам и онлайн', async () => { S.abg = null; await onView('abc'); await dLook('#view .grid', 2400); }],
    ['Лучшие модели по выручке и по прибыли — это не всегда одно и то же', () => dLook($$('#view .grid')[1], 2600)],
    ['Как система делит товар на группы', () => dLook('#view .card.how', 2600)],
    ['Хиты: немного моделей дают около половины выручки — им нельзя заканчиваться', async () => { await dHit('#view [data-act="abg"][data-arg="0"]'); await dLook('#view .tbl tbody tr', 2200); }],
    ['Неликвид: лежит долго, в нём заморожены деньги', async () => { await dHit('#view [data-act="abg"][data-arg="3"]'); await dLook('#view .tbl tbody tr', 2200); }],
    ['Уценяем на 20% — новая цена сразу на всех кассах', async () => { await dHit('#view [data-act="mkd"]'); await zz(900); }],
    ['А что заказать — считает раздел «Дозаказ»', async () => { await onView('reorder'); await dLook('#view .card.how', 2400); }]
  ], () => 'Видно, что приносит деньги, что дозаказать и что уценить');
}
function demoReo() {
  demoRun([
    ['Открываем «Дозаказ»: система сама считает, что закончится', async () => { await onView('reorder'); await dLook('#view .grid', 2200); }],
    ['Формула: продажи в день × (срок поставки + запас) − остаток − то, что едет', () => dLook('#view .card.how', 2800)],
    ['Выбираем запас после прихода: 30 дней', () => dHit('#view [data-act="rcv"][data-arg="30"]')],
    ['Заказ разбит по поставщикам: срочно, пора заказать, не хватает размеров', () => dLook($('#view [data-act="ordv"]')?.closest('.card'), 2800)],
    ['Нажимаем «Заявка в PDF» — готовый документ для поставщика', async () => { await dHit('#view [data-act="ordv"]'); await zz(2600); }],
    ['Отправляем заявку поставщику в WhatsApp. Пока товар едет, система не закажет его повторно', async () => { await dLook('.dlg', 1800); closeM(); await zz(300); }]
  ], () => 'Заявка поставщику готова за минуту — с размерами, количеством и суммой');
}
function demoOwn() {
  demoRun([
    ['«Обзор»: выручка за день, план и сравнение точек', async () => { await onView('dash'); await dLook('#view .grid', 2600); }],
    ['«Касса и счета»: наличные в кассах, Kaspi и Halyk', async () => { await onView('cash'); await dLook('#view .grid', 2600); }],
    ['Инкассации, недостачи и расходы продавцов', () => dLook($$('#view .card').find(c => c.querySelector('h3')?.textContent.startsWith('Инкассация')), 2600)],
    ['«Команда»: кто сколько продал и сколько заявок обработал', async () => { await onView('team'); await dLook('#view .grid', 2600); }],
    ['«Анализ товара»: хиты и неликвид', async () => { S.abg = null; await onView('abc'); await dLook('#view .grid', 2400); }],
    ['«Инвентаризация»: недостачи по точкам и когда последний раз считали', async () => { S.iv = null; await onView('inv'); await dLook('#view .grid', 2600); }]
  ], () => 'Весь контроль за 5 минут в день: деньги, люди и товар');
}
const GDM = {
  sale: async () => { await asRole('sel', selPt()); demoSale(); },
  del: async () => { await asRole('sel', LP); demoLead('del'); },
  pick: async () => { await asRole('sel', LP); demoLead('shop'); },
  xp: async () => { await asRole('sel', selPt()); demoXp(); },
  inc: async () => { await asRole('sel', selPt()); demoInc(); },
  inv: async () => { if (S.role !== 'wh') await asRole('sel', selPt()); S.iv = null; demoInv(); },
  abc: async () => { if (S.role !== 'wh') await asRole('own'); demoAbc(); },
  reo: async () => { if (S.role !== 'wh') await asRole('own'); demoReo(); },
  own: async () => { await asRole('own'); demoOwn(); }
};
function guideDemo(id) { if (DEMO.on) return; DEMO.g = 1; demoCap('Готовим показ…', 0, 0, 1); GDM[id](); }

/* ===== Действия ===== */
let toastT;
function toast(h) { const t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3400); }
const ACT = {
  per: a => { const [sc, k] = a.split(':'); S.pr[sc] = { k }; render(); },
  perc: sc => perForm(sc),
  rcv: d => { S.rcv = +d; render(); },
  ordv: k => ordSheet(k),
  ordo: no => { const o = ORD.find(x => x.no === no); if (o) ordSheet(o.sk, o); },
  ordsend: k => ordSend(k),
  ordpdf: a => { ordPdf(a); },
  who: () => whoShow(),
  whox: () => { const w = $('#who'); if (w) w.hidden = true; document.documentElement.classList.remove('locked'); },
  role: r => setRole(r, S.wpt),
  wsel: id => { S.wpt = id; $$('#who [data-act="wsel"]').forEach(b => b.classList.toggle('on', b.dataset.arg === id)); },
  lfn: f => { S.fn = f; render(); },
  cid: id => { S.cid = +id; const l = curL(); if (l) l.un = 0; if (S.s === 'chat') render(); else go('chat'); if (matchMedia('(max-width: 820px)').matches) scrollTo(0, 0); },
  cback: () => { S.cid = null; render(); },
  cinf: id => { const l = LD.find(x => x.id === +id); if (l) sheet('Карточка клиента', `${esc(l.n)} · ${esc(viaN(l))}`, `<div class="in-sheet">${cinfo(l)}</div>`); },
  cf: f => { S.cf = f; render(); },
  cqr: k => quick(k),
  ltr: id => {
    const l = LD.find(x => x.id === +id); if (!l) return; ensure(l);
    sheet(`Переписка: ${l.n}`, `${esc(viaN(l))} · ведёт ${esc(l.mgr || 'никто')} · ${esc(srcName(l.src))} · этап «${stN(l)}»`, `<div class="trs">${thread(l, true)}</div>`);
    setTimeout(() => { const t = $('.trs .thr'); if (t) t.scrollTop = t.scrollHeight; }, 60);
  },
  rvnew: s => rvStart(s),
  rvpu: i => rvStart('order', '', '', +i),
  rvx: () => { S.rv = null; render(); },
  rvdel: x => { S.rv.lines.splice(+x, 1); render(); },
  rvadd: () => { const i = +$('#rvsel').value, p = PR[i]; S.rv.lines.push({ i, c: p.b, q: p.sizes.map(() => 0) }); render(); },
  rvok: () => rvAccept(),
  rvtag: n => toast(`${ic('tag', 16)}На принтер отправлено ${n} бирок со штрихкодом и кодом Data Matrix (в демо — без печати)`),
  sale: () => go('pos'),
  pt: id => { S.pt = id; S.cart = []; render(); },
  pcat: c => { S.pcat = c; $$('[data-act="pcat"]').forEach(b => b.classList.toggle('on', b.dataset.arg === c)); $('#pg').innerHTML = posTiles(); },
  pz: i => sizePick(+i),
  psz: a => { const [i, k] = a.split('|').map(Number); closeM(); addCart(i, k); },
  pmv: a => {
    const [i, k, fr] = a.split('|'), p = PR[+i], to = posLoc();
    p.st[fr][+k]--; p.st[to][+k]++;
    MV.unshift({ d: DSH, fr, to, it: p.i, sz: p.sizes[+k], q: 1 });
    ev('sel', (S.sid || locN(S.pt)), `запросил ${p.n} ${p.sizes[+k]} из «${locN(fr)}» для покупателя`);
    closeM(); $('#pg').innerHTML = posTiles(); addCart(+i, +k);
    toast(`${ic('swap', 16)}${esc(p.n)} ${p.sizes[+k]}: ${locN(fr)} → ${locN(to)}. Добавлено в чек`);
  },
  cq: a => { const [x, d] = a.split('|').map(Number), c = S.cart[x]; if (!c) return; const max = PR[c.i].st[posLoc()][c.k]; c.q = Math.min(max, c.q + d); if (c.q < 1) S.cart.splice(x, 1); upCart(); },
  cdel: x => { S.cart.splice(+x, 1); upCart(); },
  cclr: () => { Object.assign(S, { cart: [], disc: 0, cl: null, ph: '', bu: false, src: '', cash: '', sid: null, pay: 'Kaspi QR' }); upCart(); focusScan(); },
  disc: d => { S.disc = +d; upCart(); },
  payw: p => { S.pay = p; upCart(); },
  ckout: () => checkout(),
  tcan: () => { TP++; closeM(); toast(`${ic('alert', 16)}Оплата на терминале отменена — чек не пробит, корзина на месте`); },
  dsale: () => { DEMO.g = 0; demoSale(); },
  dlead: m => { DEMO.g = 0; demoLead(m); },
  gdemo: id => guideDemo(id),
  ghelp: () => { demoCap(''); DEMO.g = 0; go('help'); },
  gto: id => { const e = $('#g-' + id); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  print: () => window.print(),
  abg: a => { S.abg = a === 'all' ? null : +a; render(); },
  mkd: i => { const p = PR[+i]; if (!p || p.mkd) return; p.p = Math.round(p.p * 0.8 / 100) * 100; p.mkd = 1; ev('own', 'Азамат', `уценил ${p.n} на 20%`); render(); toast(`${ic('tag', 16)}${esc(p.n)}: новая цена ${tg(p.p)} на всех кассах. Перепечатайте ценники`); },
  ivs: () => ivStart(),
  ivp: a => { const [i, k] = a.split('|').map(Number); ivAdd(i, k); },
  ivz: i => { const iv = S.iv; if (!iv) return; PR[+i].sizes.forEach((z, k) => { delete iv.cnt[i + '|' + k]; }); S.ivf = +i; render(); },
  ivx: () => { S.iv = null; S.ivq = ''; render(); toast(`${ic('alert', 16)}Пересчёт отменён — остатки не менялись`); },
  ivf: () => ivFinish(),
  iva: () => ivApply(),
  dstop: () => { DEMO.on = 0; DEMO.g = 0; demoCap(''); },
  cinc: () => collectForm(),
  qadd: a => { const [i, k] = a.split('|').map(Number); addCart(i, k); if (S.pq) { S.pq = ''; const q = $('#pq'); if (q) q.value = ''; $('#pg').innerHTML = posTiles(); } focusScan(); },
  clp: id => pickCl(id),
  clx: () => { Object.assign(S, { cl: null, ph: '', disc: 0, bu: false, src: '' }); upCart(); },
  cladd: () => clAddNow(),
  nextc: () => { closeM(); focusScan(); },
  kiosk: () => {
    const h = document.documentElement, on = !h.classList.contains('kiosk'); h.classList.toggle('kiosk', on);
    try { if (on) h.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* полный экран недоступен */ }
    try { if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { S.wl = l; }).catch(() => {}); else if (S.wl) { S.wl.release(); S.wl = null; } } catch (e) { /* без блокировки сна */ }
    render(); if (on) toast(`${ic('full', 16)}Режим кассы: экран не гаснет, меню скрыто`); focusScan();
  },
  sid: n => { S.sid = S.sid === n ? null : n; upCart(); },
  xp: () => xpForm(),
  lsid: a => { const [id, n] = a.split('|'), l = LD.find(x => x.id === +id); if (!l || l.mgr === n) return; const was = l.mgr; l.mgr = n; ensure(l).m.push({ k: 'sys', x: was ? `Заявку передали: ${was} → ${n}` : `Заявку ведёт ${n}`, t: nowHM() }); render(); },
  tocart: () => $('#cart').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }),
  rc: no => rcModal(+no, false),
  rret: no => refund(+no),
  rprn: () => window.print(),
  rwa: no => { const r = RC.find(x => x.no === +no); toast(`${ic('check', 16)}Чек №${no} отправлен в WhatsApp на ${esc(r.ph)} (в демо — без отправки)`); },
  rst: () => sheet('Сбросить демо-данные?', 'Продажи, возвраты, заявки и перемещения, сделанные на показе, сотрутся. Всё вернётся к началу.', `<div class="fa"><button class="btn ghost" data-act="close">Отмена</button><button class="btn" data-act="rst2">${ic('reset', 16)}Сбросить</button></div>`),
  rst2: () => { wipe(); location.hash = '#v4-dash'; location.reload(); }, lead: () => leadForm(), exp: () => expForm(), inc: () => incForm(), move: () => moveForm(), close: closeM,
  go: s => { closeM(); go(s); },
  prod: i => prodModal(+i),
  mvp: i => moveForm(+i), incp: i => incForm(+i), salep: i => { closeM(); go('pos'); setTimeout(() => sizePick(+i), 260); },
  loc: l => { S.loc = S.loc === l && S.s === 'stock' ? 'all' : l; if (S.s === 'stock') render(); else go('stock'); },
  cat: c => {
    S.cat = c;
    $$('[data-act="cat"]').forEach(b => b.classList.toggle('on', b.dataset.arg === c));
    if (S.s === 'stock') $('#stb').innerHTML = stockRows(); else if (S.s === 'cat') $('#ctg').innerHTML = catTiles();
  },
  mode: m => { S.mode = m; render(); },
  ch: c => { S.ch = c; const f = CR.filter(x => c === 'Все' || x.ch === c); if (!f.some(x => x.id === S.sel) && f[0]) S.sel = f[0].id; render(); },
  lch: c => { S.lch = c; render(); },
  sel: id => { S.sel = id; render(); },
  pick: id => { S.sel = id; S.ch = 'Все'; go('ads'); },
  off: id => { const c = crBy(id); c.on = !c.on; ev('own', 'Азамат', c.on ? `вернул в работу кампанию ${c.n}` : `пометил к остановке кампанию ${c.n}`); render(); toast(c.on ? `${ic('check', 16)}Кампания снова в работе` : `${ic('pause', 16)}Кампания помечена к остановке — таргетолог увидит`); },
  mv: id => {
    const l = LD.find(x => x.id === +id); if (!l) return;
    if (!l.mgr) return needSel('Откройте чат и выберите, кто из продавцов ведёт заявку');
    if (l.st === 2 && fnOf(l) === 'del') { closeM(); return saleForm(l); }
    if (l.st === 3 && fnOf(l) === 'shop') { closeM(); return saleForm(l); }
    if (l.st === 3 && fnOf(l) === 'del' && ffOf(l) < 3) {
      const k = l.ff++; ensure(l).m.push({ k: 'sys', x: `${FFD[k]} · склад, ${WHN}`, t: nowHM() });
      if (k === 2) l.m.push({ me: 1, x: `${l.n.split(' ')[0]}, ваш заказ передан курьеру. Привезём сегодня до 19:00, курьер позвонит за 30 минут`, t: nowHM() });
      ev('wh', WHN, `${FFD[k].toLowerCase()}: ${l.n}`); closeM(); render(); toast(`${ic('box', 16)}${esc(l.n)}: ${FFD[k].toLowerCase()}`); return;
    }
    if (l.st === 0 && !l.rt) l.rt = Math.max(1, nowM() - clk(l).m);
    l.st++; ensure(l).m.push({ k: 'sys', x: `Этап: ${stN(l)}`, t: nowHM() });
    ev('sel', l.mgr, `перевела ${l.n} → «${stN(l)}»`); closeM(); render(); toast(`${esc(l.n)} → ${stN(l)}`);
  },
  rej: id => { const l = LD.find(x => x.id === +id); if (!l) return; if (!l.mgr) return needSel('Откройте чат и выберите, кто из продавцов ведёт заявку'); l.st = 5; l.why = 'Отметил продавец'; ensure(l).m.push({ k: 'sys', x: 'Заявка закрыта: отказ', t: nowHM() }); ev('sel', l.mgr, `закрыла заявку ${l.n}: отказ`); closeM(); render(); toast(`${esc(l.n)} → отказ`); },
  csv: async () => {
    const d = plDec(), n = plNov();
    const r = [['Статья', `Декабрь ${RNG}`, 'Ноябрь'], ['Выручка', d.rev, n.rev], ['Себестоимость', -d.cogs, -n.cogs], ['Валовая прибыль', d.gross, n.gross], ['Аренда', -sum(d.rent), -sum(n.rent)], ['Зарплаты', -sum(d.sal), -sum(n.sal)], ['Реклама', -d.ad, -n.ad], ['Налоги', -d.tax, -n.tax], ['Комиссии', -d.com, -n.com], ['Прочие', -sum(d.oth), -sum(n.oth)], ['Чистая прибыль', d.net, n.net]];
    const txt = r.map(x => x.map(v => typeof v === 'number' ? Math.round(v) : v).join('\t')).join('\n');
    try { await navigator.clipboard.writeText(txt); toast(`${ic('check', 16)}Отчёт скопирован. Вставьте его в Excel или Google Таблицы.`); } catch { toast('Браузер не дал скопировать. Выделите таблицу вручную.'); }
  }
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!a) { if (e.target === modal) closeM(); return; }
  e.preventDefault();
  ACT[a.dataset.act]?.(a.dataset.arg, a);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) closeM();
  else if (e.key === 'Escape' && S.role && $('#who') && !$('#who').hidden) ACT.whox();
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { const q = $('#q'); if (q && q.offsetParent) { e.preventDefault(); q.focus(); } }
  if (e.key === 'Enter' && e.target.matches?.('tr[data-act],.li[data-act],.wc[data-act],.lc[data-act]')) { const t = e.target; ACT[t.dataset.act]?.(t.dataset.arg); }
});
document.addEventListener('keydown', e => {
  if (S.role !== 'sel' || S.s !== 'pos') return;
  if (!modal.hidden) { if (e.key === 'Enter' && $('.dlg .rs') && !e.target.matches?.('input,textarea,select')) { e.preventDefault(); ACT.nextc(); } return; }
  if (e.key === 'F2') { e.preventDefault(); focusScan(); }
  else if (e.key === 'F4') { e.preventDefault(); const p = $('#cph'); if (p) p.focus(); }
  else if (e.key === 'F9') { e.preventDefault(); checkout(); }
});
addEventListener('hashchange', route);
try { const r = JSON.parse(localStorage.getItem(RKEY) || 'null'); if (r && ROLES[r.r]) { S.role = r.r; if (r.pt) S.pt = r.pt; NAV = navOf(r.r); } } catch (e) { /* нет хранилища */ }
load();
route();
}
