/* analytics.js */
try {
/* FansCash — deep analytics section (journey, attribution, ROI per link, cohorts) */
(() => {
  const root = document.getElementById("analytics");
  if (!root) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nf = new Intl.NumberFormat("ru-RU");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SRC = {
    vp:      { n: "ВП",             c: "248,103,196" },
    posev:   { n: "Посев",          c: "98,173,255" },
    tgads:   { n: "X / Twitter",   c: "127,77,255" },
    partner: { n: "Партнёры",       c: "76,240,178" },
    x:       { n: "X · внешняя",    c: "255,160,92" },
    bot:     { n: "Рассылка бота",  c: "255,201,87" },
  };
  const K = { join: "180,170,210", view: "180,170,210", bot: "98,173,255", offer: "255,201,87", drop: "255,103,136", pay: "76,240,178", seg: "127,77,255" };

  /* ---------- subscribers (demo) ---------- */
  const SUBS = [
    {
      id: "ID 5•••8213", sub: "Купил на 6-й день", st: "paid", ava: "А", av: "linear-gradient(135deg,#ff8ad4,#7f4dff)",
      card: [["Пришёл", "12 ноя"], ["Источников", "3"], ["LTV", "$27"]],
      why: "Что сработало: пришёл из ВП, сам попросил превью, а через сутки после ухода с оффера бот напомнил о себе со скидкой 20%.",
      buy: 4.7,
      ev: [
        { t: "12 ноя", h: "21:14", k: "click", s: "vp", d: 0, b: "Перешёл по ссылке из ВП", x: "<code>vp_lina_1111</code> · взаимопиар с каналом @lina_club" },
        { t: "12 ноя", h: "21:15", k: "join", b: "Вошёл в промо-канал", x: "Бот входа одобрил заявку и запомнил Telegram ID" },
        { t: "13 ноя", h: "19:30", k: "bot", b: "Запросил превью в боте", x: "Нажал «Смотреть превью» · бот прислал видео-тизер", tag: "интерес: видео" },
        { t: "15 ноя", h: "23:40", k: "click", s: "posev", d: 3.1, b: "Вернулся по другой ссылке", x: "<code>posev_night_07</code> · посев в канале «Ночной», второй источник", tag: "узнан по ID" },
        { t: "16 ноя", h: "00:02", k: "offer", b: "Запустил бота и открыл оффер", x: "Приват за $15 · до оплаты не дошёл", tag: "ушёл с оффера" },
        { t: "17 ноя", h: "00:10", k: "click", s: "bot", d: 4.6, b: "Рассылка бота со скидкой", x: "«−20% на 24 часа» · нажал кнопку через 6 минут" },
        { t: "17 ноя", h: "00:17", k: "pay", b: "Оплатил $12", x: "Доступ в приват выдан автоматически", tag: "первая покупка" },
        { t: "17 дек", h: "00:17", k: "pay", b: "Продлил подписку · $15", x: "Автопродление через месяц", tag: "повторная покупка" },
      ],
    },
    {
      id: "ID 7•••0457", sub: "Купил на 18-й день", st: "paid", ava: "Б", av: "linear-gradient(135deg,#62adff,#4cf0b2)",
      card: [["Пришёл", "2 ноя"], ["Источников", "3"], ["LTV", "$64"]],
      why: "Что сработало: пришёл с посева, остыл, но вернулся через ВП и купил после поста в X. Без первого касания этой продажи бы не было.",
      buy: 17.2,
      ev: [
        { t: "2 ноя", h: "19:02", k: "click", s: "posev", d: 0, b: "Перешёл по ссылке из посева", x: "<code>posev_bigcat_03</code> · закупленный пост в канале-подборке" },
        { t: "2 ноя", h: "19:03", k: "join", b: "Вошёл в промо-канал", x: "Telegram ID записан в базу" },
        { t: "4 ноя", h: "08:30", k: "drop", b: "Отписался от промо", x: "Пробыл в канале меньше двух суток" },
        { t: "8 ноя", h: "22:47", k: "click", s: "vp", d: 6, b: "Вернулся через ВП", x: "<code>vp_mia_1124</code> · взаимопиар с каналом @mia", tag: "узнан по ID" },
        { t: "12 ноя", h: "23:05", k: "bot", b: "Написал боту", x: "«А фотосеты в привате есть?» · бот ответил и показал тарифы", tag: "интерес: фото" },
        { t: "19 ноя", h: "13:20", k: "click", s: "tgads", d: 17, b: "Кликнул ссылку из поста в X", x: "<code>x_promo_a</code> · оффер VIP" },
        { t: "19 ноя", h: "13:26", k: "pay", b: "Купил VIP · $49", x: "Оплата Telegram Stars", tag: "первая покупка" },
        { t: "24 ноя", h: "20:05", k: "pay", b: "Докупил набор · $15", x: "Допродажа из сценария бота", tag: "повторная покупка" },
      ],
    },
    {
      id: "ID 6•••3390", sub: "Не купил", st: "lost", ava: "В", av: "linear-gradient(135deg,#ffa05c,#f43f68)",
      card: [["Пришёл", "20 ноя"], ["Источников", "1"], ["LTV", "$0"]],
      why: "Почему не купил: дошёл до выбора способа оплаты и ушёл. Попал в сегмент «Почти купили», следующая рассылка для него будет с оплатой Telegram Stars.",
      lost: true,
      ev: [
        { t: "20 ноя", h: "18:41", k: "click", s: "tgads", d: 0, b: "Клик по рекламной ссылке", x: "<code>x_promo_a</code> · пост в X" },
        { t: "20 ноя", h: "18:42", k: "join", b: "Вошёл в промо-канал", x: "Бот входа одобрил заявку" },
        { t: "20 ноя", h: "18:50", k: "bot", b: "Запустил бота из закрепа", x: "Ссылка на бота в закреплённом посте промо-канала" },
        { t: "20 ноя", h: "18:53", k: "offer", b: "Открыл оффер", x: "Приват за $15 · нажал «Оплатить»" },
        { t: "20 ноя", h: "18:54", k: "drop", b: "Ушёл на выборе способа оплаты", x: "Не выбрал ни один способ оплаты", tag: "барьер: способ оплаты" },
        { t: "21 ноя", h: "12:00", k: "seg", b: "Добавлен в сегмент «Почти купили»", x: "Бот предложит оплату Telegram Stars" },
      ],
    },
  ];

  /* ---------- attribution ---------- */
  const MODEL_N = { first: "первому касанию", last: "последнему касанию", linear: "линейной модели", decay: "модели «по времени»" };
  let model = "linear";

  function weights(touches, buy, m) {
    const n = touches.length;
    let w;
    if (m === "first") w = touches.map((_, i) => (i === 0 ? 1 : 0));
    else if (m === "last") w = touches.map((_, i) => (i === n - 1 ? 1 : 0));
    else if (m === "linear") w = touches.map(() => 1 / n);
    else { const raw = touches.map((t) => Math.pow(2, -(buy - t.d) / 7)); const s = raw.reduce((a, b) => a + b, 0); w = raw.map((r) => r / s); }
    const by = {};
    touches.forEach((t, i) => (by[t.s] = (by[t.s] || 0) + w[i]));
    return Object.entries(by);
  }

  /* ---------- journey ---------- */
  const pick = $(".jr__pick", root), card = $("#jrCard"), tl = $("#jrTl"), bars = $("#jrBars");
  let cur = 0;

  SUBS.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab");
    b.innerHTML = `<span class="ava" style="--av:${s.av}">${s.ava}</span><span><b>${s.id}</b><small>${s.sub}</small></span><span class="st st--${s.st}">${s.st === "paid" ? "оплатил" : "ушёл"}</span>`;
    b.addEventListener("click", () => { touched = true; showSub(i); });
    pick.appendChild(b);
  });

  function evHTML(e, i) {
    const c = e.k === "click" ? SRC[e.s].c : K[e.k];
    const big = e.k === "pay" || e.k === "click";
    const src = e.k === "click" ? `<span class="ev__tag">источник: ${SRC[e.s].n}</span>` : e.tag ? `<span class="ev__tag">${e.tag}</span>` : "";
    const extra = e.k === "click" && e.tag ? ` <span class="ev__tag">${e.tag}</span>` : "";
    return `<li class="ev ev--${e.k}" style="--ec:${c};animation-delay:${reduce ? 0 : i * 70}ms">
      <span class="ev__t"><b>${e.t}</b>${e.h}</span>
      <span class="ev__dot${big ? " big" : ""}"></span>
      <div class="ev__b"><b>${e.b}</b><span>${e.x}</span>${src}${extra}</div>
    </li>`;
  }

  function renderBars() {
    const s = SUBS[cur];
    if (s.lost) { bars.innerHTML = `<p class="jr__none">Продажи не было — засчитывать нечего. Зато видно, на каком шаге человек ушёл и что ему предложить.</p>`; return; }
    const touches = s.ev.filter((e) => e.k === "click");
    const w = weights(touches, s.buy, model).sort((a, b) => b[1] - a[1]);
    // keep a stable row per source so bars can animate between models
    const order = [...new Set(touches.map((t) => t.s))];
    if (bars.dataset.sub !== String(cur)) {
      bars.dataset.sub = cur;
      bars.innerHTML = order.map((k) => `<div class="jbar" data-k="${k}" style="--sc:${SRC[k].c}"><span>${SRC[k].n}</span><i></i><b>0%</b></div>`).join("");
      bars.offsetWidth; // commit 0-width so the first fill animates
    }
    const map = Object.fromEntries(w);
    $$(".jbar", bars).forEach((row) => {
      const v = map[row.dataset.k] || 0;
      row.style.setProperty("--v", v.toFixed(3));
      row.querySelector("b").textContent = Math.round(v * 100) + "%";
    });
  }

  function showSub(i) {
    cur = i;
    const s = SUBS[i];
    $$("button", pick).forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-selected", j === i); });
    card.innerHTML = s.card.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join("") +
      `<div class="why2${s.lost ? " lost" : ""}"><b>${s.why}</b></div>`;
    tl.innerHTML = s.ev.map(evHTML).join("");
    tl.scrollTop = 0;
    renderBars();
  }

  // the list and the card keep the height of the longest timeline
  const reserve = () => {
    const keep = [tl.innerHTML, card.innerHTML];
    let a = 0, b = 0;
    tl.style.minHeight = card.style.minHeight = "";
    SUBS.forEach((s) => {
      tl.innerHTML = s.ev.map(evHTML).join("");
      card.innerHTML = s.card.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join("") + `<div class="why2${s.lost ? " lost" : ""}"><b>${s.why}</b></div>`;
      a = Math.max(a, tl.offsetHeight); b = Math.max(b, card.offsetHeight);
    });
    tl.innerHTML = keep[0]; card.innerHTML = keep[1];
    tl.style.minHeight = a + "px"; card.style.minHeight = b + "px";
  };
  let wide = innerWidth;
  if (document.fonts) document.fonts.ready.then(reserve);
  addEventListener("load", reserve);
  addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; reserve(); } });

  /* ---------- ROI per link ---------- */
  const LINKS = [
    { code: "posev_night_07",  s: "posev",   sub: "Посев · канал «Ночной»",     cost: 60, subs: 157, buy: 21, r: { first: 210, last: 130, linear: 170, decay: 150 } },
    { code: "posev_lina_12",   s: "posev",   sub: "Посев · канал @lina_club",   cost: 45,  subs: 111, buy: 17, r: { first: 130, last: 170, linear: 150, decay: 160 } },
    { code: "x_promo_a",  s: "tgads",   sub: "X · закреп с превью",   cost: 90, subs: 73, buy: 13, r: { first: 75, last: 135, linear: 105, decay: 120 } },
    { code: "partner_club_x",  s: "partner", sub: "Партнёрская сеть",           cost: 30,  subs: 27,  buy: 6, r: { first: 45,  last: 85, linear: 65, decay: 75 } },
    { code: "posev_bigcat_03", s: "posev",   sub: "Посев · канал-подборка",     cost: 70, subs: 145, buy: 8, r: { first: 120, last: 60, linear: 90, decay: 75 } },
    { code: "x_promo_1124",    s: "x",       sub: "X · внешняя ссылка в бота",  cost: 15,  subs: 31,  buy: 3,  r: { first: 40,  last: 40,  linear: 40,  decay: 40 } },
  ];
  const INSIGHT = {
    first: "По первому касанию у посева <b>posev_bigcat_03</b> ROI +71%: он приводит новых людей. А <b>x_promo_a</b> уходит в минус, хотя многие покупают именно после него.",
    last: "По последнему клику посев <b>posev_bigcat_03</b> убыточен (−14%), и кажется, что его пора отключать. Но переключитесь на «Первое касание»: этот посев приводит людей, которые потом покупают через ВП, рекламу и рассылки.",
    linear: "Линейная модель делит каждую продажу поровну между всеми касаниями. Окупаются все ссылки, лучше всех — посев <b>posev_lina_12</b> (+233%).",
    decay: "Модель «по времени» даёт больший вес касаниям ближе к покупке. Слабее всех посев <b>posev_bigcat_03</b> (+7%): стоит сменить креатив поста, а не отказываться от канала.",
  };
  const rowsEl = $("#roiRows"), totalEl = $("#roiTotal"), insightEl = $("#roiInsight");
  const roiOf = (r, c) => Math.round(((r - c) / c) * 100);
  const sign = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + "%";

  rowsEl.innerHTML = LINKS.map((l) => `<div class="roi__row" role="row" data-code="${l.code}">
      <span class="lnk" role="cell" style="--sc:${SRC[l.s].c}"><i></i><div><code>${l.code}</code><small>${l.sub}</small></div></span>
      <span class="c-n" role="cell">${nf.format(l.cost)}</span>
      <span class="c-n c-opt" role="cell">${nf.format(l.subs)}</span>
      <span class="c-n c-opt" role="cell">${nf.format(l.buy)}</span>
      <span class="c-n" role="cell" data-rev>0</span>
      <span class="rv" role="cell"><i></i><b>0%</b></span>
    </div>`).join("");
  const cost = LINKS.reduce((a, l) => a + l.cost, 0);
  totalEl.innerHTML = `<span role="cell">Итого · 6 ссылок</span><span class="c-n" role="cell">${nf.format(cost)}</span>
    <span class="c-n c-opt" role="cell">${nf.format(LINKS.reduce((a, l) => a + l.subs, 0))}</span>
    <span class="c-n c-opt" role="cell">${nf.format(LINKS.reduce((a, l) => a + l.buy, 0))}</span>
    <span class="c-n" role="cell" data-rev>0</span><span class="rv" role="cell"><i></i><b>0%</b></span>`;

  function tween(el, to) {
    const from = +el.dataset.v || 0; el.dataset.v = to;
    if (reduce || from === to) { el.textContent = nf.format(to); return; }
    const t0 = performance.now(), dur = 700;
    const step = (now) => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = nf.format(Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function setRv(el, v) {
    el.classList.toggle("neg", v < 0);
    el.style.setProperty("--p", (v < 0 ? Math.min(1, -v / 50) : Math.min(1, v / 300)).toFixed(3));
    el.querySelector("b").textContent = sign(v);
  }
  let roiOn = false;
  function renderRoi() {
    if (!roiOn) return;
    const rows = LINKS.map((l) => rowsEl.querySelector(`[data-code="${l.code}"]`)); // rows may be re-sorted
    let rev = 0;
    LINKS.forEach((l, i) => {
      const r = l.r[model]; rev += r;
      tween(rows[i].querySelector("[data-rev]"), r);
      setRv(rows[i].querySelector(".rv"), roiOf(r, l.cost));
    });
    tween(totalEl.querySelector("[data-rev]"), rev);
    setRv(totalEl.querySelector(".rv"), roiOf(rev, cost));
    insightEl.innerHTML = INSIGHT[model];
  }
  insightEl.innerHTML = INSIGHT[model];

  /* ---------- model switch (shared by journey + ROI) ---------- */
  function setModel(m) {
    model = m;
    $$(".model button", root).forEach((b) => b.classList.toggle("on", b.dataset.m === m));
    $$(".model button", root).forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m));
    renderBars(); renderRoi();
  }
  $$(".model button", root).forEach((b) => b.addEventListener("click", () => { touched = true; setModel(b.dataset.m); }));

  /* ---------- cohorts heatmap ---------- */
  const COH = {
    all:    { base: [100, 62, 48, 41, 36, 33], ltv: "$46", days: "3,8", ret: "48%" },
    vp:     { base: [100, 71, 60, 54, 50, 47], ltv: "$61", days: "4,2", ret: "60%" },
    posev:  { base: [100, 54, 38, 30, 25, 22], ltv: "$33", days: "2,1", ret: "38%" },
    tgads:  { base: [100, 46, 31, 25, 21, 18], ltv: "$27", days: "1,6", ret: "28%" },
  };
  const WEEKS = ["Нед. 40", "Нед. 41", "Нед. 42", "Нед. 43", "Нед. 44", "Нед. 45"];
  const grid = $("#heatGrid");
  grid.innerHTML = `<span class="hh"></span>` + [0, 1, 2, 3, 4, 5].map((m) => `<span class="hh">М${m}</span>`).join("") +
    WEEKS.map((w, i) => `<span class="hr">${w}</span>` + [0, 1, 2, 3, 4, 5].map((m) => `<span class="hm${m > 5 - i ? " na" : ""}" data-r="${i}" data-m="${m}"></span>`).join("")).join("");
  function renderHeat(src) {
    const c = COH[src];
    $$(".hm", grid).forEach((el) => {
      const i = +el.dataset.r, m = +el.dataset.m;
      if (m > 5 - i) return;
      const v = m === 0 ? 100 : Math.round(c.base[m] * (1 + (((i * 7 + m * 3) % 5) - 2) * 0.035));
      el.textContent = v + "%";
      el.title = `${WEEKS[i]} · месяц ${m}: платят ${v}%`;
      el.style.setProperty("--a", Math.max(0.06, (v / 100) * 0.85).toFixed(2));
      el.classList.toggle("lo", v < 35);
    });
    $("#cohLtv").textContent = c.ltv; $("#cohDays").textContent = c.days; $("#cohRet").textContent = c.ret;
    $$(".heat__src button", root).forEach((b) => { b.classList.toggle("on", b.dataset.s === src); b.setAttribute("aria-pressed", b.dataset.s === src); });
  }
  $$(".heat__src button", root).forEach((b) => b.addEventListener("click", () => renderHeat(b.dataset.s)));
  renderHeat("all");

  /* ---------- boot + gentle autoplay of journeys until the visitor interacts ---------- */
  let touched = false, auto = null;
  showSub(0);
  const jr = $("#jr");
  new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (e.isIntersecting && !touched && !reduce) auto = setInterval(() => { if (!touched) showSub((cur + 1) % SUBS.length); else clearInterval(auto); }, 9000);
  }, { threshold: 0.35 }).observe(jr);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { roiOn = true; renderRoi(); o.disconnect(); } }, { threshold: 0.25 }).observe($("#roi"));
})();

} catch (e) { console.error(e); }
;
/* vp.js */
try {
/* FansCash — VP (mutual promo) manager: partner audience score, auto links, exact publishing, mirror deletion */
(() => {
  const root = document.getElementById("vpDemo");
  if (!root) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nf = (v) => Math.round(v).toLocaleString("ru-RU");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  /* Demo data. Both channels are on FansCash: the bot compares subscribers' Telegram IDs and their FansCash payments.
     spend = share of partner's subscribers by spend on FansCash over 90 days: 0 / <10 / 10–30 / 30–100 / 100+ $ */
  const BUCKETS = ["0", "до 10", "10–30", "30–100", "100+"];
  const P = [
    {
      id: "lina", name: "Лина · косплей", sub: "6,2 тыс. подписчиков", trust: 88, fc: true, slug: "lina",
      spend: [73, 8, 10, 6, 3],
      sig: [
        ["Новые для вас", "ok", "86% · 5,3 тыс. человек"],
        ["Платят на FansCash", "ok", "27% за 90 дней"],
        ["Средний чек", "ok", "$14"],
        ["Покупают повторно", "ok", "41% платящих"],
        ["Пик активности", "ok", "Ср–Чт, 22:00–01:00, у вас — 20:00"],
        ["Прошлые ВП", "ok", "+110 подписчиков, 78% остались"],
      ],
      fc_: [100, 140], buy: [7, 11], start: { d: 2, h: 22 }, mine: -26,
      verdict: ["go", "Делать ВП", "Аудитория почти не пересекается с вашей, каждый четвёртый подписчик платит за контент. Пики разные, поэтому бот разведёт выход: её пост у вас — во вторник в 20:00, ваш у неё — в среду в 22:00."],
      res: { subs: 128, buy: 9 },
      ad: { price: 40, res: { subs: 68, buy: 5 }, verdict: ["go", "Покупать", "Аудитория почти не пересекается с вашей, каждый четвёртый подписчик платит за контент. Прогноз выручки в 4–6 раз выше цены поста. Лучшее время выхода — среда, 22:00, пик её аудитории."] },
      fx: { nps: 54, keep: 78, get: { subs: [100, 140], pay: [7, 11], rev: [150, 240] }, give: { subs: [90, 125], pay: [6, 10], rev: [130, 220] } },
    },
    {
      id: "night", name: "Ночной вайб", sub: "14 тыс. подписчиков", trust: 31, fc: true, slug: "night",
      spend: [97, 2, 0.7, 0.2, 0.1],
      sig: [
        ["Новые для вас", "ok", "91% · 12,7 тыс. человек"],
        ["Платят на FansCash", "bad", "3% за 90 дней"],
        ["Средний чек", "bad", "$4"],
        ["Покупают повторно", "bad", "6% платящих"],
        ["Пик активности", "warn", "01:00–04:00, у вас — 20:00"],
        ["Прошлые ВП", "warn", "+150 подписчиков, 1 оплата"],
      ],
      fc_: [125, 175], buy: [1, 2], start: { d: 5, h: 1 }, mine: -5,
      verdict: ["stop", "Не делать ВП", "Аудитория большая, но почти не платит: за 90 дней покупали 3% подписчиков. ВП даст подписчиков, но не продажи."],
      res: { subs: 150, buy: 1 },
      ad: { price: 60, res: { subs: 160, buy: 1 }, verdict: ["stop", "Не покупать", "Аудитория большая, но почти не платит: за 90 дней покупали 3% подписчиков. Пост за $60 даст подписчиков, а вернёт $5–15."] },
      fx: { nps: 9, keep: 41, get: { subs: [125, 175], pay: [1, 2], rev: [5, 15] }, give: { subs: [90, 115], pay: [6, 9], rev: [120, 190] } },
    },
    {
      id: "kate", name: "Fitness Kate", sub: "3,4 тыс. подписчиков", trust: 54, fc: true, slug: "kate",
      spend: [78, 6, 9, 5, 2],
      sig: [
        ["Новые для вас", "warn", "39% · 61% уже подписаны на вас"],
        ["Платят на FansCash", "ok", "22% за 90 дней"],
        ["Средний чек", "hid", "партнёр скрыл"],
        ["Покупают повторно", "ok", "35% платящих"],
        ["Пик активности", "ok", "Сб, 18:00–21:00, у вас — 20:00"],
        ["Прошлые ВП", "ok", "+55 подписчиков, 81% остались"],
      ],
      fc_: [22, 35], buy: [1, 3], start: { d: 5, h: 19 }, mine: 1,
      verdict: ["wait", "Пока рано", "Аудитория платит, но 61% уже подписаны на вас. Вернитесь через 3 недели, когда у партнёра наберутся новые подписчики."],
      res: { subs: 30, buy: 2 },
      ad: { price: 20, res: { subs: 28, buy: 2 }, verdict: ["wait", "Пока рано", "Аудитория платит, но 61% уже подписаны на вас: вы заплатите за тех, кто у вас уже есть. Вернитесь через 3 недели, когда у канала наберутся новые подписчики."] },
      fx: { nps: 61, keep: 81, get: { subs: [22, 35], pay: [1, 3], rev: null }, give: { subs: [75, 100], pay: [5, 8], rev: [100, 170] } },
    },
    {
      id: "art", name: "Арт-сетка · 5 каналов", sub: "11 тыс. подписчиков", trust: 76, fc: true, slug: "artnet",
      spend: [81, 7, 7, 3, 2],
      sig: [
        ["Новые для вас", "ok", "81% · 8,9 тыс. человек"],
        ["Платят на FansCash", "warn", "19%, в канале №4 — 2%"],
        ["Средний чек", "ok", "$12"],
        ["Покупают повторно", "ok", "33% платящих"],
        ["Пик активности", "ok", "Чт, 21:00–23:00, у вас — 20:00"],
        ["Прошлые ВП", "hid", "партнёр скрыл"],
      ],
      fc_: [150, 200], buy: [9, 13], start: { d: 3, h: 21 }, mine: -1,
      verdict: ["go", "Делать, без канала №4", "В четырёх каналах платит каждый пятый подписчик. В канале №4 — 2%: исключите его из сделки. Пост партнёра у вас — в четверг в 20:00, ваш у партнёра — в 21:00."],
      res: { subs: 172, buy: 11 },
      ad: { price: 80, res: { subs: 175, buy: 11 }, verdict: ["go", "Покупать, без канала №4", "В четырёх каналах платит каждый пятый подписчик, в канале №4 — 2%: уберите его из заказа. Прогноз выручки в 2 раза выше цены."] },
      fx: { nps: null, keep: 72, get: { subs: [150, 200], pay: [9, 13], rev: [140, 200] }, give: { subs: [105, 140], pay: [7, 10], rev: [125, 180] } },
    },
  ];

  /* share settings: what you show the partner (demo toggles) */
  const set = document.getElementById("vptSet");
  if (set) {
    const sw = [...set.querySelectorAll("button")], res = document.getElementById("vptRes");
    const upd = () => { const n = sw.filter((b) => b.classList.contains("on")).length; res.innerHTML = n ? `открыто ${n} из ${sw.length} · настройка для каждого партнёра своя` : "партнёр не увидит ни одной метрики"; };
    sw.forEach((b) => b.addEventListener("click", () => { const on = b.classList.toggle("on"); b.setAttribute("aria-checked", on); upd(); }));
  }

  const HOURS = [12, 24, 48];
  const state = { cur: P[0], hours: 24, mirror: true, run: 0, mode: "vp" };
  const isAd = () => state.mode === "ad";
  const V = (p) => (isAd() ? p.ad.verdict : p.verdict);

  const list = $("#vpList"), scan = $("#vpScan"), plan = $("#vpPlan"), fxEl = $("#vpFx");
  /* your channel: same metrics the partner sees about you */
  const YOU = { nps: 48, keep: 74 };
  const tone = (t) => (t >= 75 ? "hi" : t >= 45 ? "mid" : "lo");
  const mark = { ok: "✓", warn: "!", bad: "×", hid: "–" };

  list.innerHTML = P.map((p, i) => `
    <button type="button" role="tab" data-i="${i}">
      <b>${p.name}</b><small>${p.sub}</small>
      <span class="vp__ts ${tone(p.trust)}">${p.trust}</span>
    </button>`).join("") + `
    <div class="vp__lock" aria-label="Партнёр не открыл доступ">
      <b>Маша · стримы</b><small>не открыла доступ — данных нет</small>
      <span class="vp__ts vp__ts--lock" aria-hidden="true"><svg viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg></span>
    </div>`;

  /* time helpers: start day/hour + offset hours → "Ср 20:00" */
  const at = (p, off, sec = "") => {
    const tot = p.start.d * 24 + p.start.h + off;
    const d = Math.floor(tot / 24) % 7, h = Math.floor(tot % 24), m = Math.round((tot % 1) * 60);
    return `${DAYS[d]} ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}${sec}`;
  };

  function renderScan(p) {
    const t = tone(p.trust), C = 2 * Math.PI * 42;
    const max = Math.max(...p.spend);
    const paid = Math.round(100 - p.spend[0]);
    scan.innerHTML = `
      <div class="tx__head"><span>${isAd() ? "Оценка рекламы" : "Оценка ВП"}</span><span class="vp__v ${V(p)[0]}">${V(p)[1]}</span></div>
      <div class="vp__top">
        <div class="vp__gauge ${t}" role="img" aria-label="Потенциал ${isAd() ? "рекламы" : "ВП"} ${p.trust} из 100">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="42" class="tr" />
            <circle cx="50" cy="50" r="42" class="fl" style="stroke-dasharray:${C};stroke-dashoffset:${C}" />
          </svg>
          <b id="vpTs">0</b><small>потенциал</small>
        </div>
        <div class="vp__growth">
          <small>Траты подписчиков · 90 дней, $</small>
          <div class="vp__bars" aria-hidden="true">${p.spend.map((g, i) => `<i class="${i ? "p" : ""}" style="--h:${Math.max(4, (g / max) * 100)}%"></i>`).join("")}</div>
          <div class="vp__bl" aria-hidden="true">${BUCKETS.map((b) => `<span>${b}</span>`).join("")}</div>
          <span class="vp__gnote">платили за контент: <b>${paid}%</b> подписчиков</span>
        </div>
      </div>
      <p class="vp__open">Только метрики, которые ${isAd() ? "владелец канала" : "партнёр"} открыл вам. Открыто: ${p.sig.filter((x) => x[1] !== "hid").length} из ${p.sig.length}</p>
      <ul class="vp__sig">${p.sig.map(([k, s, v]) => `<li class="${s}"><i>${mark[s]}</i><span>${isAd() && k === "Прошлые ВП" ? "Прошлые размещения" : k}</span><b>${v}</b></li>`).join("")}</ul>
      <div class="vp__ai ${V(p)[0]}">
        <small>вывод ии</small>
        <p>${V(p)[2]}</p>
        ${isAd() ? `<div class="vp__fc vp__fc--price"><span>цена поста</span><b>$${nf(p.ad.price)}</b></div>` : ""}
        <div class="vp__fc"><span>прогноз</span><b>+${nf(p.fc_[0])}–${nf(p.fc_[1])}</b><span>подписчиков · ${p.buy[0]}–${p.buy[1]} оплат${p.fx.get.rev ? ` · $${nf(p.fx.get.rev[0])}–${nf(p.fx.get.rev[1])}` : ""}</span></div>
      </div>`;
    const fl = $(".fl", scan), ts = $("#vpTs");
    const go = () => {
      fl.style.strokeDashoffset = C * (1 - p.trust / 100);
      if (reduce) { ts.textContent = p.trust; return; }
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3);
        ts.textContent = Math.round(p.trust * e);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    requestAnimationFrame(() => requestAnimationFrame(go));
  }

  function renderPlan(p) {
    if (isAd()) return renderAdPlan(p);
    const mirror = p.fc && state.mirror;
    plan.innerHTML = `
      <div class="tx__head"><span>План ВП</span><span class="vp__src">источник сохранён</span></div>
      <div class="vp__link">
        <small>Рекламная ссылка · создал бот</small>
        <code>t.me/+FC-${p.slug}-7Qk2</code>
        <span>метка: <b>ВП · ${p.name}</b></span>
      </div>
      <dl class="vp__rows">
        <div><dt>Пост партнёра у вас</dt><dd>${at(p, p.mine, ":00")} <em>ваш пик</em></dd></div>
        <div><dt>Ваш пост у партнёра</dt><dd>${at(p, 0, ":00")} <em>пик партнёра</em></dd></div>
        <div><dt>Удаление</dt><dd class="vp__hrs" role="group" aria-label="Через сколько удалить оба поста">${HOURS.map((h) => `<button type="button" data-h="${h}" class="${h === state.hours ? "on" : ""}" aria-pressed="${h === state.hours}">${h} ч</button>`).join("")}</dd></div>
        <div class="vp__mir${p.fc ? "" : " off"}">
          <dt>FansCash — гарант</dt>
          <dd>
            <button type="button" class="vp__sw${mirror ? " on" : ""}" id="vpMirror" role="switch" aria-checked="${mirror}" ${p.fc ? "" : "disabled"} aria-label="Зеркальное удаление"><i></i></button>
          </dd>
          <p>${p.fc ? "Бот публикует и удаляет оба поста по расписанию. Если партнёр снимет ваш пост раньше, бот снимет его пост у вас." : "Партнёра нет на FansCash — ваш пост удалится по таймеру."}</p>
        </div>
      </dl>
      <button type="button" class="btn btn--sm ${V(p)[0] === "go" ? "btn--neon" : "btn--ghost"} vp__go" id="vpGo">${V(p)[0] === "go" ? "Запустить ВП" : "Всё равно запустить"}</button>
      <ol class="vp__log" id="vpLog" aria-live="polite"></ol>`;

    $$(".vp__hrs button", plan).forEach((b) => b.addEventListener("click", () => { state.hours = +b.dataset.h; renderPlan(p); }));
    const sw = $("#vpMirror");
    if (p.fc) sw.addEventListener("click", () => { state.mirror = !state.mirror; renderPlan(p); });
    $("#vpGo").addEventListener("click", () => simulate(p));
  }

  /* paid ad: one post in someone else's channel, no exchange */
  function renderAdPlan(p) {
    plan.innerHTML = `
      <div class="tx__head"><span>План рекламы</span><span class="vp__src">источник сохранён</span></div>
      <div class="vp__link">
        <small>Рекламная ссылка · создал бот</small>
        <code>t.me/+FC-${p.slug}-ad9X</code>
        <span>метка: <b>Реклама · ${p.name}</b></span>
      </div>
      <dl class="vp__rows">
        <div><dt>Ваш пост в канале</dt><dd>${at(p, 0, ":00")} <em>пик канала</em></dd></div>
        <div><dt>Цена поста</dt><dd>$${nf(p.ad.price)}</dd></div>
        <div><dt>Срок</dt><dd class="vp__hrs" role="group" aria-label="Сколько висит пост">${HOURS.map((h) => `<button type="button" data-h="${h}" class="${h === state.hours ? "on" : ""}" aria-pressed="${h === state.hours}">${h} ч</button>`).join("")}</dd></div>
      </dl>
      <button type="button" class="btn btn--sm ${V(p)[0] === "go" ? "btn--neon" : "btn--ghost"} vp__go" id="vpGo">${V(p)[0] === "go" ? "Запустить рекламу" : "Всё равно запустить"}</button>
      <ol class="vp__log" id="vpLog" aria-live="polite"></ol>`;
    $$(".vp__hrs button", plan).forEach((b) => b.addEventListener("click", () => { state.hours = +b.dataset.h; renderPlan(p); }));
    $("#vpGo").addEventListener("click", () => simulate(p));
  }

  /* deal forecast: what each side gets, exchange balance, audience quality */
  const rng = (a) => `${nf(a[0])}–${nf(a[1])}`;
  const mid = (a) => (a[0] + a[1]) / 2;
  const times = (r) => (r >= 5 ? `${Math.round(r)} раз` : `${r.toFixed(1).replace(".", ",")} раза`);

  function funnel(title, who, d, keep) {
    const stay = d.subs.map((v) => Math.round(v * keep / 100));
    const w = (a) => Math.max(5, (mid(a) / mid(d.subs)) * 100);
    return `
      <div class="fx__col">
        <div class="fx__k"><b>${title}</b><span>${who}</span></div>
        <ul class="fx__fun">
          <li style="--w:100%"><span>Придут по ссылке</span><b>${rng(d.subs)}</b></li>
          <li style="--w:${w(stay)}%"><span>Останутся через 30 дней</span><b>${rng(stay)}</b></li>
          <li style="--w:${w(d.pay)}%"><span>Начнут платить</span><b>${rng(d.pay)}</b></li>
        </ul>
        <div class="fx__rev${d.rev ? "" : " hid"}"><span>Выручка за 90 дней</span><b>${d.rev ? "$" + rng(d.rev) : "партнёр скрыл средний чек"}</b></div>
      </div>`;
  }

  function renderAdFx(p) {
    const f = p.fx, price = p.ad.price;
    const cmp = (k, you, them, suf = "") => them == null ? `
      <div><dt>${k}</dt><dd><span>у вас <b>${you}${suf}</b></span><span class="no">канал не проводил опрос</span></dd></div>` : `
      <div><dt>${k}</dt><dd><span class="${you >= them ? "w" : ""}">у вас <b>${you}${suf}</b></span><span class="${them > you ? "w" : ""}">у канала <b>${them}${suf}</b></span></dd></div>`;
    let roi;
    if (f.get.rev) {
      const m = mid(f.get.rev), ok = m >= price, pct = Math.round((m - price) / price * 100);
      const a = Math.round((price / (price + m)) * 100);
      roi = `
          <div class="fx__k"><b>Окупаемость</b><span>цена поста и прогноз выручки</span></div>
          <div class="fx__split ${ok ? "ok" : "bad"}" style="--a:${100 - a}%"><i></i></div>
          <div class="fx__sl"><span>цена $${nf(price)}</span><span>выручка $${rng(f.get.rev)}</span></div>
          <b class="fx__verdict ${ok ? "ok" : "bad"}">${ok ? `Окупится · ROI ≈ +${nf(pct)}%` : `Не окупится · минус ≈ $${nf(price - m)}`}</b>`;
    } else {
      roi = `
          <div class="fx__k"><b>Окупаемость</b><span>цена поста и прогноз оплат</span></div>
          <div class="fx__sl"><span>цена $${nf(price)}</span><span>оплат ${rng(f.get.pay)}</span></div>
          <b class="fx__verdict">Канал скрыл средний чек</b>
          <p class="fx__note">Пост окупится, если средний чек выше $${nf(Math.ceil(price / mid(f.get.pay)))}.</p>`;
    }
    fxEl.innerHTML = `
      <div class="tx__head"><span>Прогноз рекламы · 90 дней после выхода</span><span class="fx__src">${f.get.rev ? "по выручке" : "по числу оплат"}</span></div>
      <div class="fx__grid">
        ${funnel("Вы получите", "от поста в канале", f.get, f.keep)}
        <div class="fx__col fx__bal">${roi}</div>
        <div class="fx__col fx__bal">
          <div class="fx__k"><b>Качество аудитории</b><span>вы и канал</span></div>
          <dl class="fx__q">
            ${cmp("NPS подписчиков", YOU.nps, f.nps)}
            ${cmp("Остаются через 30 дней", YOU.keep, f.keep, "%")}
          </dl>
        </div>
      </div>
      <p class="fx__how">Подписчики — по&nbsp;пересечению аудиторий и&nbsp;итогам прошлых размещений в&nbsp;канале. Оплаты и&nbsp;выручка — по&nbsp;тратам подписчиков на&nbsp;FansCash за&nbsp;90&nbsp;дней. Цену поста называет владелец канала.</p>`;
  }

  function renderFx(p) {
    if (isAd()) return renderAdFx(p);
    const f = p.fx, byRev = !!(f.get.rev && f.give.rev);
    const g = byRev ? mid(f.get.rev) : mid(f.get.pay), y = byRev ? mid(f.give.rev) : mid(f.give.pay);
    const a = Math.round((g / (g + y)) * 100), r = g / y;
    const bal = r > 1.25 ? ["ok", `В вашу пользу в ${times(r)}`]
      : r < 0.8 ? ["bad", `Партнёр получит в ${times(1 / r)} больше`]
      : ["ok", "Обмен ровный"];
    const cmp = (k, you, them, suf = "") => them == null ? `
      <div><dt>${k}</dt><dd><span>у вас <b>${you}${suf}</b></span><span class="no">партнёр не проводил опрос</span></dd></div>` : `
      <div><dt>${k}</dt><dd><span class="${you >= them ? "w" : ""}">у вас <b>${you}${suf}</b></span><span class="${them > you ? "w" : ""}">у партнёра <b>${them}${suf}</b></span></dd></div>`;
    fxEl.innerHTML = `
      <div class="tx__head"><span>Прогноз сделки · 90 дней после выхода</span><span class="fx__src">${byRev ? "по выручке" : "по числу оплат"}</span></div>
      <div class="fx__grid">
        ${funnel("Вы получите", "от партнёра", f.get, f.keep)}
        ${funnel("Партнёр получит", "от вас", f.give, YOU.keep)}
        <div class="fx__col fx__bal">
          <div class="fx__k"><b>Баланс обмена</b><span>${byRev ? "выручка" : "оплаты"}</span></div>
          <div class="fx__split ${bal[0]}" style="--a:${a}%"><i></i></div>
          <div class="fx__sl"><span>вам ${a}%</span><span>партнёру ${100 - a}%</span></div>
          <b class="fx__verdict ${bal[0]}">${bal[1]}</b>
          <dl class="fx__q">
            ${cmp("NPS подписчиков", YOU.nps, f.nps)}
            ${cmp("Остаются через 30 дней", YOU.keep, f.keep, "%")}
          </dl>
        </div>
      </div>
      <p class="fx__how">Подписчики — по&nbsp;пересечению аудиторий и&nbsp;итогам прошлых ВП. Оплаты и&nbsp;выручка — по&nbsp;тратам подписчиков на&nbsp;FansCash за&nbsp;90&nbsp;дней. Удержание — по&nbsp;вступлениям и&nbsp;выходам через бот. NPS — по&nbsp;опросу «Насколько вероятно, что вы&nbsp;посоветуете канал? 0–10», если креатор проводил его в&nbsp;боте.</p>`;
  }

  function simulateAd(p) {
    const run = ++state.run;
    const log = $("#vpLog"), go = $("#vpGo"), H = state.hours, res = p.ad.res;
    go.disabled = true;
    go.textContent = "Реклама идёт…";
    log.innerHTML = "";
    const ev = [
      [at(p, -0.03, ":00"), "Ссылка создана, источник записан в аналитику", ""],
      [at(p, 0, ":00"), "Ваш пост вышел в канале — в пик его аудитории", "ok"],
      ["первые 3 ч", `<span class="cnt" data-to="${res.subs}">+0</span> подписчиков по ссылке`, "up"],
      [at(p, H, ":00"), `Пост провисел оплаченные ${H} ч`, "ok"],
      ["итог", `<b>+${nf(res.subs)}</b> подписчиков · <b>${res.buy}</b> оплат · источник «Реклама · ${p.name}» в отчёте ROI`, "sum"],
    ];
    const gap = reduce ? 0 : 650;
    ev.forEach(([t, txt, cls], i) => {
      setTimeout(() => {
        if (run !== state.run) return;
        const li = document.createElement("li");
        li.className = cls;
        li.innerHTML = `<time>${t}</time><span>${txt}</span>`;
        log.appendChild(li);
        const c = $(".cnt", li);
        if (c) countUp(c, +c.dataset.to, run);
        if (i === ev.length - 1) { go.disabled = false; go.textContent = "Повторить"; }
      }, i * gap);
    });
  }

  function simulate(p) {
    if (isAd()) return simulateAd(p);
    const run = ++state.run;
    const log = $("#vpLog"), go = $("#vpGo");
    const H = state.hours, mirror = p.fc && state.mirror;
    const early = Math.round(H * 0.55 * 60) / 60 + 0.12;
    go.disabled = true;
    go.textContent = "ВП идёт…";
    log.innerHTML = "";

    const m = p.mine, last = Math.max(0, m);
    const ev = [
      [Math.min(0, m) - 0.03, "Ссылки созданы, источники записаны в аналитику", ""],
      [m, "Пост партнёра вышел у вас — в пик вашей аудитории", "ok"],
      [0, "Ваш пост вышел у партнёра — в пик его аудитории", "ok"],
      [last + 0.01, `<span class="cnt" data-to="${p.res.subs}">+0</span> подписчиков по ссылке за первые 3 ч`, "up", "первые 3 ч"],
    ];
    if (p.fc) {
      ev.push([early, "Партнёр удалил ваш пост раньше срока", "warn"]);
      ev.push(mirror
        ? [early + 0.01, "Бот снял пост партнёра у вас — зеркально", "ok"]
        : [early + 0.02, "Зеркальное удаление выключено — пост партнёра висит до таймера", "warn"]);
    }
    if (!mirror) ev.push([m + H, "Пост партнёра у вас удалён по таймеру", ""]);
    ev.sort((a, b) => a[0] - b[0]);
    ev.forEach((e) => { e[0] = e[3] || at(p, e[0], ":00"); });
    ev.push(["итог", `<b>+${nf(p.res.subs)}</b> подписчиков · <b>${p.res.buy}</b> оплат · источник «ВП · ${p.name}» в отчёте ROI`, "sum"]);

    const gap = reduce ? 0 : 650;
    ev.forEach(([t, txt, cls], i) => {
      setTimeout(() => {
        if (run !== state.run) return;
        const li = document.createElement("li");
        li.className = cls;
        li.innerHTML = `<time>${t}</time><span>${txt}</span>`;
        log.appendChild(li);
        const c = $(".cnt", li);
        if (c) countUp(c, +c.dataset.to, run);
        if (i === ev.length - 1) { go.disabled = false; go.textContent = "Повторить"; }
      }, i * gap);
    });
  }

  function countUp(el, to, run) {
    if (reduce) { el.textContent = "+" + nf(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      if (run !== state.run) return;
      const k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      el.textContent = "+" + nf(to * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function select(i) {
    state.cur = P[i];
    state.run++;
    $$("button", list).forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-selected", j === i); });
    root.dataset.tone = tone(state.cur.trust);
    renderScan(state.cur);
    renderPlan(state.cur);
    renderFx(state.cur);
  }

  document.addEventListener("vp:mode", (e) => {
    state.mode = e.detail;
    select(P.indexOf(state.cur));
  });

  list.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (b) select(+b.dataset.i);
  });
  list.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = (P.indexOf(state.cur) + (e.key === "ArrowDown" ? 1 : P.length - 1)) % P.length;
    select(i);
    $$("button", list)[i].focus();
  });

  select(0);
})();

/* scenario switch: mutual promo or paid ad */
(() => {
  const sw = document.getElementById("vpMode");
  if (!sw) return;
  const sec = sw.closest("section");
  const btns = [...sw.querySelectorAll("button")];
  const apply = (m) => {
    btns.forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    sec.dataset.mode = m;
    sec.querySelectorAll("[data-m]").forEach((el) => { el.hidden = el.dataset.m !== m; });
    document.dispatchEvent(new CustomEvent("vp:mode", { detail: m }));
  };
  btns.forEach((b) => b.addEventListener("click", () => apply(b.dataset.mode)));
  sec.querySelectorAll("[data-m]").forEach((el) => { el.hidden = el.dataset.m !== "vp"; });
})();

/* who does what: auto-playing bot scenes */
(() => {
  const root = document.getElementById("vpw");
  if (!root) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mode = "vp";
  const allTabs = [...root.querySelectorAll(".vpw__steps button")];
  let tabs = [], scenes = [];
  const pick = () => {
    tabs = [...root.querySelectorAll(`.vpw__steps[data-m="${mode}"] button`)];
    scenes = [...root.querySelectorAll(`.vpw__sc[data-m="${mode}"]`)];
    root.querySelectorAll(".vpw__sc").forEach((s) => s.classList.remove("on"));
  };
  pick();
  const DUR = 3600;
  let cur = 0, timer = 0, timers = [], visible = false, paused = false;

  const later = (fn, ms) => timers.push(setTimeout(fn, reduce ? 0 : ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(timer); };

  function runScene(sc) {
    const code = sc.querySelector("code[data-type]");
    if (code) {
      const t = code.dataset.type;
      code.textContent = reduce ? t : "";
      if (!reduce) [...t].forEach((_, k) => later(() => { code.textContent = t.slice(0, k + 1); }, 150 + k * 40));
    }
    const clock = sc.querySelector("[data-clock]");
    if (clock) {
      clock.classList.remove("hit");
      ["19:59:57", "19:59:58", "19:59:59", "20:00:00"].forEach((v, k) => later(() => {
        clock.textContent = v;
        if (k === 3) clock.classList.add("hit");
      }, k * 300));
    }
    sc.querySelectorAll("dd[data-to]").forEach((dd) => {
      const to = +dd.dataset.to, pre = dd.dataset.pre || "", suf = dd.dataset.suf || "";
      const steps = reduce ? 1 : 24;
      for (let k = 1; k <= steps; k++) later(() => {
        const e = 1 - Math.pow(1 - k / steps, 3);
        dd.textContent = pre + Math.round(to * e) + suf;
      }, 200 + k * 40);
    });
  }

  function show(i, auto) {
    clear();
    cur = i;
    tabs.forEach((b, k) => {
      b.classList.toggle("on", k === i);
      b.classList.toggle("done", k < i);
      b.setAttribute("aria-selected", k === i);
    });
    scenes.forEach((s, k) => s.classList.toggle("on", k === i));
    root.classList.remove("play");
    void root.offsetWidth;
    runScene(scenes[i]);
    if (auto && !reduce) {
      root.style.setProperty("--dur", DUR + "ms");
      root.classList.add("play");
      timer = setTimeout(() => show((cur + 1) % scenes.length, true), DUR);
    }
  }

  allTabs.forEach((b) => b.addEventListener("click", () => { paused = true; show(tabs.indexOf(b), false); }));
  document.addEventListener("vp:mode", (e) => {
    mode = e.detail;
    pick();
    paused = false;
    show(0, visible);
  });
  root.addEventListener("mouseleave", () => { if (paused && visible) { paused = false; show((cur + 1) % scenes.length, true); } });

  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !paused) show(cur, true);
    else if (!visible) { clear(); root.classList.remove("play"); }
  }, { threshold: 0.35 }).observe(root);

  show(0, false);
})();

} catch (e) { console.error(e); }
;
/* bench.js */
try {
/* FansCash — market benchmarks: ads and sales metrics vs anonymous aggregated market, by segment, with AI insights */
(() => {
  const root = document.getElementById("bmDemo");
  if (!root) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nf = (v, d = 0) => v.toLocaleString("ru-RU", { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- segments ---------- */
  const THEMES = [
    { id: "all", name: "Все", share: 1 },
    { id: "cos", name: "Косплей", share: 0.14, mine: true },
    { id: "fit", name: "Фитнес", share: 0.11 },
    { id: "art", name: "Арт", share: 0.09 },
  ];
  const SIZES = [
    { id: "all", name: "Все", share: 1 },
    { id: "s", name: "до 10 тыс.", share: 0.58 },
    { id: "m", name: "10–50 тыс.", share: 0.31, mine: true },
    { id: "l", name: "50 тыс.+", share: 0.11 },
  ];

  /* ---------- metrics (demo data), one set per page: ads and sales ----------
     you / prev — your last 30 days and the 30 days before;
     med — segment median for "косплей · 10–50 тыс.", scaled by th/sz multipliers;
     iqr — spread in log space (p75/p25), better: +1 higher is better, −1 lower is better;
     dm — market change for the period, by theme (in % or p.p. — same unit as your change) */
  const pctU = (v) => nf(v, v < 10 ? 1 : 0) + "%";
  const usdt = (v) => "$" + nf(v, v < 10 ? 2 : v < 100 ? 1 : 0);

  const PAGES = {
    grow: {
      M: [
        { k: "ctr", name: "CTR рекламных ссылок", sub: "клик → старт бота", you: 31, prev: 38, med: 35, iqr: 0.45, better: 1, f: pctU,
          th: { fit: 0.92, art: 1.05 }, sz: { s: 1.08, l: 0.9 }, dm: { all: -1, cos: -1, fit: -2, art: 0 } },
        { k: "cac", name: "Цена подписчика", sub: "реклама в каналах", you: 1.44, prev: 1.2, med: 1.3, iqr: 0.5, better: -1, f: usdt, rel: true,
          th: { all: 1.05, fit: 1.3, art: 0.85 }, sz: { s: 0.8, l: 1.22 }, dm: { all: 9, cos: 8, fit: 14, art: 5 } },
        { k: "adpay", name: "Платят из пришедших", sub: "по рекламной ссылке", you: 8.1, prev: 8.2, med: 7.4, iqr: 0.5, better: 1, f: pctU,
          th: { fit: 1.1, art: 0.9 }, sz: { s: 1.14, l: 0.88 }, dm: { all: -0.1, cos: -0.1, fit: -0.3, art: 0.1 } },
        { k: "romi", name: "ROMI рекламы", sub: "окупаемость закупки", you: 118, prev: 164, med: 160, iqr: 0.7, better: 1, f: pctU,
          th: { all: 0.95, fit: 0.82, art: 1.06 }, sz: { s: 1.1, l: 0.9 }, dm: { all: -6, cos: -5, fit: -14, art: 2 } },
        { k: "adrenew", name: "Продления из рекламы", sub: "оплатили второй месяц", you: 66, prev: 67, med: 58, iqr: 0.3, better: 1, f: pctU,
          th: { all: 0.98, fit: 0.92, art: 1.04 }, sz: { s: 0.94, l: 1.05 }, dm: { all: -1, cos: -1, fit: -3, art: 0 } },
      ],
      Q: [
        { id: "price", q: "Реклама подорожала у всех?", focus: ["cac", "ctr"] },
        { id: "ads", q: "Окупается ли реклама?", focus: ["romi", "cac", "adpay", "adrenew"] },
        { id: "best", q: "В чём я лучше рынка?", focus: ["adpay", "adrenew"] },
      ],
      best: { strong: ["adrenew", "adpay"], weak: "ctr", cta: ["#analytics", "Смотреть аналитику"] },
    },
    sales: {
      M: [
        { k: "rev", name: "Выручка", sub: "за 30 дней", you: 1120, prev: 1400, med: 1230, iqr: 1.1, better: 1, f: usdt, rel: true,
          th: { all: 0.95, fit: 0.85, art: 0.72 }, sz: { all: 0.9, s: 0.36, l: 2.7 }, dm: { all: -4, cos: -3, fit: -9, art: 2 } },
        { k: "sales", name: "Продажи", sub: "оплат за 30 дней", you: 74, prev: 93, med: 78, iqr: 1.05, better: 1, f: (v) => nf(Math.round(v)), rel: true,
          th: { all: 0.97, fit: 0.8, art: 0.85 }, sz: { all: 0.92, s: 0.38, l: 2.4 }, dm: { all: -4, cos: -3, fit: -8, art: 3 } },
        { k: "conv", name: "Конверсия бота", sub: "старт → оплата", you: 3.1, prev: 5.0, med: 5.4, iqr: 0.6, better: 1, f: pctU,
          th: { all: 0.96, fit: 1.12, art: 0.9 }, sz: { s: 1.18, l: 0.86 }, dm: { all: -0.1, cos: -0.1, fit: -0.4, art: 0.1 } },
        { k: "arpu", name: "ARPU", sub: "выручка на покупателя", you: 15.1, prev: 15.4, med: 15.9, iqr: 0.5, better: 1, f: usdt, rel: true,
          th: { all: 1.02, fit: 1.1, art: 0.84 }, sz: { s: 0.86, l: 1.16 }, dm: { all: -1, cos: -1, fit: -2, art: 0 } },
        { k: "renew", name: "Продления", sub: "доля продливших", you: 71, prev: 72, med: 63, iqr: 0.28, better: 1, f: pctU,
          th: { all: 0.98, fit: 0.92, art: 1.04 }, sz: { s: 0.94, l: 1.05 }, dm: { all: -1, cos: -1, fit: -3, art: 0 } },
      ],
      Q: [
        { id: "sales", q: "Почему упали продажи?", focus: ["sales", "conv"] },
        { id: "rev", q: "Почему снизилась выручка?", focus: ["rev", "sales", "arpu", "renew"] },
        { id: "best", q: "В чём я лучше рынка?", focus: ["renew"] },
      ],
      best: { strong: ["renew"], weak: "conv", cta: ["#fn", "Смотреть воронку"] },
    },
  };
  const P = PAGES[document.body.dataset.page];
  if (!P) return;
  const { M, Q } = P;
  const byK = Object.fromEntries(M.map((m) => [m.k, m]));

  const state = { q: Q[0], th: THEMES[1], sz: SIZES[2], run: 0 };

  /* ---------- stats ---------- */
  const erf = (x) => { // Abramowitz–Stegun
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

  function stat(m) {
    const t = state.th.id, s = state.sz.id;
    const med = m.med * (m.th[t] ?? 1) * (m.sz[s] ?? 1);
    const sig = m.iqr / 1.349;
    const raw = Phi(Math.log(m.you / med) / sig);
    const good = Math.round(100 * (m.better > 0 ? raw : 1 - raw)); // % of segment you beat
    const dYou = m.rel ? Math.round((m.you / m.prev - 1) * 100) : +(m.you - m.prev).toFixed(1);
    const dMkt = m.dm[t] ?? m.dm.all;
    return { med, good: Math.min(99, Math.max(1, good)), dYou, dMkt };
  }
  const S = () => Object.fromEntries(M.map((m) => [m.k, stat(m)]));

  const sgn = (v) => (v > 0 ? "+" : v < 0 ? "−" : "±");
  const fd = (m, d) => `${sgn(d)}${nf(Math.abs(d), m.rel || Number.isInteger(d) ? 0 : 1)}${m.rel ? "%" : " п.п."}`;
  const dCls = (m, d) => (Math.abs(d) < (m.rel ? 2 : 0.5) ? "" : d * m.better > 0 ? "up" : "dn");
  const tone = (g) => (g >= 50 ? "hi" : g >= 25 ? "mid" : "lo");

  /* ---------- controls ---------- */
  const qs = $("#bmQs"), thEl = $("#bmTheme"), szEl = $("#bmSize"), pool = $("#bmPool"), rows = $("#bmRows"), ai = $("#bmAi");

  qs.innerHTML = Q.map((q, i) => `<button type="button" role="tab" data-i="${i}">${q.q}</button>`).join("");
  const chips = (arr, el, key) => {
    el.innerHTML = arr.map((x, i) => `<button type="button" data-i="${i}">${x.name}${x.mine ? "<i>ваш</i>" : ""}</button>`).join("");
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (!b) return;
      state[key] = arr[+b.dataset.i];
      update();
    });
  };
  chips(THEMES, thEl, "th");
  chips(SIZES, szEl, "sz");

  qs.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (b) { state.q = Q[+b.dataset.i]; update(); }
  });
  qs.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = (Q.indexOf(state.q) + (e.key === "ArrowDown" ? 1 : Q.length - 1)) % Q.length;
    state.q = Q[i];
    update();
    $$("button", qs)[i].focus();
  });

  /* rows are built once so the dots can glide between segments */
  rows.innerHTML = M.map((m) => `
    <li data-k="${m.k}">
      <div class="bm__n"><b>${m.name}</b><small>${m.sub}</small></div>
      <div class="bm__you"><b>${m.f(m.you)}</b><span></span></div>
      <div class="bm__trk"><span class="bm__bar"><i class="band"></i><i class="med"></i><i class="dot"></i></span><small></small></div>
      <div class="bm__mkt"><b></b><span></span></div>
    </li>`).join("");

  /* ---------- AI copy ---------- */
  const seasonal = (you, mkt) => Math.abs(you) - Math.abs(Math.min(0, mkt)) <= 6;
  const times = (you, mkt) => (mkt < -1 ? Math.max(2, Math.round(you / mkt)) : 0);
  const v = (k, x = byK[k].you) => `<b>${byK[k].f(x)}</b>`;
  const dv = (k, d) => `<b>${fd(byK[k], d)}</b>`;
  const vs = (g) => (g >= 50 ? `лучше, чем у&nbsp;${g}%` : `хуже, чем у&nbsp;${100 - g}%`);
  const plusSales = (st) => Math.max(0, Math.round(byK.sales.you * (st.conv.med / byK.conv.you - 1)));
  const plusRev = (st) => Math.round((plusSales(st) * byK.arpu.you) / 10) * 10;

  const AI = {
    price(st) {
      const c = st.cac, x = st.ctr, own = c.dYou - c.dMkt > 6;
      const romiMed = Math.round((100 + byK.romi.you) * Math.max(1, byK.cac.you / c.med) - 100);
      return {
        tag: own ? ["stop", "Дорожает сильнее рынка"] : ["wait", "Дорожает весь рынок"],
        p: [
          `Подписчик у&nbsp;вас: ${dv("cac", c.dYou)}, у&nbsp;сегмента: ${dv("cac", c.dMkt)}. ${own ? "Рынок объясняет только часть подорожания." : "Почти всё подорожание общее для сегмента."}`,
          `CTR ваших ссылок ${v("ctr")} при медиане ${v("ctr", x.med)}. За&nbsp;месяц ${dv("ctr", x.dYou)}, у&nbsp;сегмента ${dv("ctr", x.dMkt)}`,
          `Из&nbsp;пришедших платят ${v("adpay")} при медиане ${v("adpay", st.adpay.med)}.`,
        ],
        top: ["Заменить креатив и&nbsp;сравнить CTR по&nbsp;отдельным ссылкам", "Убрать площадки с&nbsp;дорогим подписчиком", "Заменить часть закупки на&nbsp;ВП с&nbsp;прогнозом оплат"],
        fc: [`${nf(romiMed)}% ROMI`, `сейчас ${nf(byK.romi.you)}%. Расчёт для цены подписчика не&nbsp;выше медианы`],
        cta: ["#analytics", "Сравнить ссылки"],
      };
    },
    ads(st) {
      const o = st.romi;
      return {
        tag: byK.romi.you < 0 ? ["stop", "Не окупается"] : o.good < 50 ? ["wait", "Окупается, но хуже рынка"] : ["go", "Окупается лучше рынка"],
        p: [
          `ROMI рекламы&nbsp;— ${v("romi")} при медиане ${v("romi", o.med)}, ${vs(o.good)} каналов.`,
          `Подписчик стоит ${v("cac")} при медиане ${v("cac", st.cac.med)}. Платят из&nbsp;пришедших ${v("adpay")}, второй месяц оплачивают ${v("adrenew")}.`,
        ],
        top: ["ВП с&nbsp;партнёрами, у&nbsp;которых бот прогнозирует оплаты", "Отдельный сценарий бота под каждый источник", "Новый креатив вместо роста бюджета"],
        fc: [`${byK.romi.f(o.med)} ROMI`, "медиана выбранного сегмента"],
        cta: ["#vp", "Посмотреть прогноз ВП"],
      };
    },
    sales(st) {
      const ss = st.sales, c = st.conv, own = !seasonal(ss.dYou, ss.dMkt), x = times(ss.dYou, ss.dMkt);
      return {
        tag: own ? ["stop", "Причина — ваша воронка"] : ["wait", "Во многом — сезон"],
        p: [
          `Продажи у&nbsp;вас ${dv("sales", ss.dYou)}, у&nbsp;сегмента&nbsp;— ${dv("sales", ss.dMkt)}. ${own ? (x ? `Вы просели в&nbsp;${x} раз${x < 5 ? "а" : ""} сильнее рынка&nbsp;— это не&nbsp;сезон.` : "Рынок стоит, а&nbsp;вы падаете&nbsp;— это не&nbsp;сезон.") : "Почти всё падение&nbsp;— сезонное, весь сегмент проседает так&nbsp;же."}`,
          `Главная причина&nbsp;— конверсия бота: ${v("conv")} против медианы ${v("conv", c.med)}, ${vs(c.good)} похожих каналов. Просадка началась 12&nbsp;ноября, после смены первого оффера.`,
        ],
        top: ["Первый экран&nbsp;— пробник на&nbsp;7&nbsp;дней за&nbsp;$5, а&nbsp;не&nbsp;сразу месяц", "Дожим через 24&nbsp;ч тем, кто открыл бота и&nbsp;не&nbsp;оплатил", "Превью контента до&nbsp;оплаты"],
        fc: [`+${nf(plusSales(st))} продаж · +${usdt(plusRev(st))}`, "в&nbsp;месяц, если догнать медиану конверсии"],
        cta: ["#fu", "Настроить дожим"],
      };
    },
    rev(st) {
      const sr = st.rev, c = st.conv, own = !seasonal(sr.dYou, sr.dMkt);
      return {
        tag: own ? ["stop", "Падают новые продажи"] : ["wait", "Во многом — сезон"],
        p: [
          `Выручка ${dv("rev", sr.dYou)}, у&nbsp;сегмента ${dv("rev", sr.dMkt)}. ${own ? "Отставание от&nbsp;рынка&nbsp;— ваше, не&nbsp;сезонное." : "Большая часть просадки&nbsp;— общая для&nbsp;сегмента."}`,
          `Старые подписчики платят исправно: продления ${v("renew")}, ${vs(st.renew.good)} каналов. ARPU ${v("arpu")} при медиане ${v("arpu", st.arpu.med)}.`,
          `Проседают новые продажи: ${dv("sales", st.sales.dYou)}. Конверсия бота ${v("conv")} против ${v("conv", c.med)} у&nbsp;рынка.`,
        ],
        top: ["Бандл «месяц + архив»: ARPU у&nbsp;топ-25% выше на&nbsp;18%", "Скидка на&nbsp;3&nbsp;месяца вместо скидки на&nbsp;первый", "Пробник на&nbsp;входе в&nbsp;воронку"],
        fc: [`+${usdt(plusRev(st))}`, "в&nbsp;месяц, если вернуть конверсию к&nbsp;медиане"],
        cta: ["#fn", "Открыть воронку"],
      };
    },
    best(st) {
      const { strong, weak, cta } = P.best;
      const k0 = strong[0], g = st[k0].good;
      return {
        tag: ["go", "Сильные стороны"],
        p: [
          ...strong.map((k) => `${byK[k].name}: ${v(k)} при медиане ${v(k, st[k].med)}, ${vs(st[k].good)} похожих каналов.`),
          `Слабое место&nbsp;— «${byK[weak].name}»: ${v(weak)} против ${v(weak, st[weak].med)}.`,
        ],
        top: ["Сильные показатели не&nbsp;менять без проверки", "Сначала подтянуть слабый показатель"],
        fc: [byK[k0].f(byK[k0].you), `${byK[k0].name}: ${g >= 50 ? "лучше" : "хуже"}, чем у&nbsp;${g >= 50 ? g : 100 - g}% сегмента`],
        cta,
      };
    },
  };
  const insight = (st) => AI[state.q.id](st);

  /* ---------- render ---------- */
  function update() {
    const run = ++state.run;
    const st = S();
    const mine = state.th.mine && state.sz.mine;

    $$("button", qs).forEach((b, i) => { const on = Q[i] === state.q; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    [[THEMES, thEl, "th"], [SIZES, szEl, "sz"]].forEach(([arr, el, key]) =>
      $$("button", el).forEach((b, i) => { const on = arr[i] === state[key]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }));

    pool.innerHTML = `${mine ? "Это ваш сегмент: похожие каналы, самое точное сравнение." : state.th.id === "all" && state.sz.id === "all" ? "Весь рынок: ориентир, но&nbsp;каналы очень разные." : "Можно сравнить себя и&nbsp;с&nbsp;соседним сегментом."} Сегмент считается, если в&nbsp;нём от&nbsp;5&nbsp;каналов.`;

    M.forEach((m) => {
      const s = st[m.k], li = $(`[data-k="${m.k}"]`, rows);
      li.classList.toggle("on", state.q.focus.includes(m.k));
      li.dataset.tone = tone(s.good);
      const ys = $(".bm__you span", li);
      ys.textContent = fd(m, s.dYou);
      ys.className = dCls(m, s.dYou);
      $(".dot", li).style.left = s.good + "%";
      $(".bm__trk small", li).textContent = s.good >= 50 ? `лучше, чем у ${s.good}%` : `хуже, чем у ${100 - s.good}%`;
      $(".bm__mkt b", li).textContent = m.f(s.med);
      const ms = $(".bm__mkt span", li);
      ms.textContent = "рынок " + fd(m, s.dMkt);
    });

    const I = insight(st);
    const draw = () => {
      if (run !== state.run) return;
      ai.innerHTML = `
        <div class="tx__head"><span>Вывод ИИ</span><span class="vp__v ${I.tag[0]}">${I.tag[1]}</span></div>
        <p class="bm__q">«${state.q.q}»</p>
        <div class="bm__ans">${I.p.map((t) => `<p>${t}</p>`).join("")}</div>
        <div class="bm__top"><small>${state.q.id === "best" ? "что делать дальше" : "что делают топ-25% сегмента"}</small><ul>${I.top.map((t) => `<li>${t}</li>`).join("")}</ul></div>
        <div class="bm__fc"><b>${I.fc[0]}</b><span>${I.fc[1]}</span></div>
        <a class="btn btn--sm btn--ghost bm__go" href="${I.cta[0]}">${I.cta[1]} →</a>`;
    };
    if (reduce) { draw(); return; }
    const n = Math.max(5, Math.round(1840 * state.th.share * state.sz.share)); // demo pool size
    ai.innerHTML = `<div class="tx__head"><span>Вывод ИИ</span></div><p class="bm__think"><span class="typing"><i></i><i></i><i></i></span>Сравниваю с&nbsp;${nf(n)} каналами…</p>`;
    setTimeout(draw, 650);
  }

  update();
})();

} catch (e) { console.error(e); }
;
/* cost.js */
try {
/* FansCash — "cost of doing nothing" blocks on topic pages: the price of a bot ban
   (Защита) and of forgotten manual renewals (Оплата). Plain arithmetic on the reader's
   numbers; they share localStorage `fc_calc` with the hub calculator. */
(() => {
  const boxes = [...document.querySelectorAll("[data-cost]")]; if (!boxes.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KEY = "fc_calc2";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...v })); } catch (e) { /* private mode */ } };
  const fmt = (x) => (x >= 100 ? Math.round(x) : Math.round(x * 100) / 100).toLocaleString("ru-RU");
  const dayWord = (x) => (x % 10 === 1 && x % 100 !== 11 ? "день" : x % 10 >= 2 && x % 10 <= 4 && (x % 100 < 10 || x % 100 >= 20) ? "дня" : "дней");

  const MODES = {
    ban: (v, o) => {
      const day = (v.subs * v.price) / 30;
      o.num("lost", day * v.days);
      const sec = day / 86400; // one second of downtime: usually under a cent
      if (sec < 0.01) o.text("lostFc", "<$0,01"); else o.num("lostFc", sec);
      o.text("daysT", `${v.days} ${dayWord(v.days)}`);
      o.width("barBad", 100); o.width("barOk", Math.max(0.6, 100 / (86400 * v.days)));
    },
    vp: (v, o) => {
      const need = Math.ceil(v.adp / v.price);
      o.num("need", need); o.text("needW", need % 10 === 1 && need % 100 !== 11 ? "человек" : need % 10 >= 2 && need % 10 <= 4 && (need % 100 < 10 || need % 100 >= 20) ? "человека" : "человек");
      o.num("came2", v.came);
      o.text("share", (Math.min(100, (need / v.came) * 100)).toLocaleString("ru-RU", { maximumFractionDigits: 1 }) + "%");
    },
    conv: (v, o) => {
      const plus = v.opens * 0.01 * v.price;
      o.num("plus", plus); o.num("year", plus * 12);
      o.num("now", v.opens * (v.conv / 100) * v.price);
      o.text("payers", Math.round(v.opens * v.conv / 100).toLocaleString("ru-RU"));
    },
    renew: (v, o) => {
      const month = v.subs * (v.forget / 100) * v.price;
      o.num("month", month); o.num("year", month * 12);
    },
  };

  boxes.forEach((box) => {
    const mode = MODES[box.dataset.cost]; if (!mode) return;
    const inputs = [...box.querySelectorAll("input[type=range]")];
    const saved = load();
    inputs.forEach((i) => { if (saved[i.dataset.k] != null) i.value = saved[i.dataset.k]; });
    const out = (k) => box.querySelector(`[data-o="${k}"]`);
    const last = new Map();
    const o = {
      text: (k, t) => { last.delete(out(k)); out(k).textContent = t; },
      width: (k, w) => { out(k).style.width = w + "%"; },
      num: (k, to) => {
        const el = out(k), cur = el.hasAttribute("data-cur") ? "$" : "";
        if (reduce) { el.textContent = cur + fmt(to); return; }
        const from = last.get(el) ?? to; last.set(el, to);
        const t0 = performance.now();
        const f = (now) => { const p = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - p, 3); el.textContent = cur + fmt(from + (to - from) * e); if (p < 1 && last.get(el) === to) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      },
    };
    const upd = (user) => {
      const v = Object.fromEntries(inputs.map((i) => [i.dataset.k, +i.value]));
      inputs.forEach((i) => {
        box.querySelector(`[data-v="${i.dataset.k}"]`).textContent = (+i.value).toLocaleString("ru-RU");
        i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min)) * 100 + "%");
      });
      mode(v, o);
      if (user === true) { save(v); document.dispatchEvent(new CustomEvent("fc:calc", { detail: load() })); }
    };
    inputs.forEach((i) => i.addEventListener("input", () => upd(true)));
    upd(false);
  });
})();

} catch (e) { console.error(e); }
;
/* chapter.js */
try {
/* FansCash — pain scene #ache on every topic page: the same events side by side,
   "Без FansCash" and "С FansCash". Totals share one scale, rows appear on scroll. */
(() => {
  const root = document.getElementById("ac"); if (!root) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => "$" + Math.round(n).toLocaleString("ru-RU").replace(/ |\s/g, " ");

  // [time, title, pain text, fix text, loss $, saved $, pain label, fix label]
  const D = {
    pay: {
      sum: ["Потеряно за месяц", "Осталось у вас"],
      rows: [
        ["День 1", "Российская карта не&nbsp;прошла", "Зарубежный провайдер отклонил карту. Другого способа оплаты в&nbsp;боте нет, 2&nbsp;человека уходят.", "Бот сразу предложил код с&nbsp;маркетплейса, Telegram Stars или крипту. Оба заплатили.", 30, 30],
        ["День 9", "Провайдер не&nbsp;отвечает 6&nbsp;часов", "Оплаты вечером не&nbsp;проходят. Кто хотел купить, купил у&nbsp;другого автора.", "В&nbsp;сценарии указан резервный провайдер: бот переключил оплату на&nbsp;него.", 30, 30],
        ["День 14", "Оплата ночью", "Чеки вы&nbsp;проверяете вручную. 3&nbsp;человека оплачивали ночью, не&nbsp;дождались доступа и&nbsp;попросили деньги назад.", "Бот сам проверил код после оплаты и&nbsp;сразу открыл доступ. Ждать, пока вы&nbsp;проснётесь, не&nbsp;пришлось.", 45, 45],
        ["День 22", "«Оплата прошла?»", "Платёж ещё обрабатывается, а&nbsp;бот молчит. 4&nbsp;человека решили, что оплата не&nbsp;удалась, и&nbsp;ушли.", "Бот показал, что платёж проверяется, и&nbsp;дал кнопку поддержки. 3&nbsp;из&nbsp;4 дождались доступа.", 60, 45],
      ],
    },
    shield: {
      sum: ["Потеряно", "Осталось у вас"],
      rows: [
        ["02:14", "В&nbsp;канал заходят 300 ботов", "Заявки на&nbsp;вступление никто не&nbsp;проверяет. Боты для жалоб заходят вместе с&nbsp;подписчиками.", "Бот входа FansCash проверил заявки и&nbsp;не&nbsp;пустил ботов в&nbsp;канал.", 0, 0, "300 ботов", "0 в канале"],
        ["03:40", "Жалобы на&nbsp;заказ", "Боты отправили жалобы одновременно. Утром канал заблокирован, посты пропали.", "Контент лежит в&nbsp;закрытом архиве, запасной канал создан заранее.", 0, 0, "архив потерян", "архив цел"],
        ["09:00", "Заблокирован бот оплаты", "Пока нет нового бота, оплаты и&nbsp;продления не&nbsp;проходят. Три дня без выручки.", "Сценарий за&nbsp;секунду переехал на&nbsp;запасного бота с&nbsp;той&nbsp;же базой подписчиков.", 120, 120],
        ["День 2", "Подписчики теряют вас", "Старые ссылки не&nbsp;работают. 8&nbsp;человек не&nbsp;нашли новый канал и&nbsp;не&nbsp;продлили.", "О&nbsp;новом боте подписчики узнают из&nbsp;других ботов FansCash и&nbsp;постов в&nbsp;канале. База Telegram&nbsp;ID цела.", 120, 120],
      ],
    },
    grow: {
      sum: ["Ушло впустую", "Сэкономлено"],
      rows: [
        ["Пн", "Рекламный пост за&nbsp;$50", "Telegram показал +90&nbsp;подписчиков. Сколько из&nbsp;них заплатили, неизвестно.", "У&nbsp;поста своя ссылка. Отчёт показал: пост принёс $20 оплат при цене $50.", 30, 0, "", "видно сразу"],
        ["Ср", "Обмен постами (ВП)", "Пришли 150&nbsp;человек. Половина уже была у&nbsp;вас, платят единицы. Место в&nbsp;ленте занято зря.", "Оба канала на&nbsp;FansCash: до&nbsp;сделки виден прогноз новых подписчиков и&nbsp;оплат. От&nbsp;обмена вы&nbsp;отказались.", 0, 0, "0 оплат", "прогноз до сделки"],
        ["Пт", "Второй пост в&nbsp;том&nbsp;же канале", "Первый не&nbsp;окупился, но&nbsp;узнать это было нечем. Ещё $50 туда&nbsp;же.", "Второй пост вы&nbsp;не&nbsp;покупаете: отчёт по&nbsp;первому уже есть.", 30, 30],
        ["День 30", "Подписчик подорожал на&nbsp;20%", "Непонятно, подорожал рынок или не&nbsp;работает ваш креатив. Менять наугад&nbsp;— платить за&nbsp;каждую проверку.", "У&nbsp;каналов вашего размера цена выросла на&nbsp;8%. По&nbsp;сравнению видно, что отстаёт CTR ваших ссылок.", 0, 0, "причина неизвестна", "видно, что отстаёт"],
      ],
    },
    sales: {
      sum: ["Потеряно за месяц", "Вернули"],
      rows: [
        ["Шаг «Тарифы»", "128 ушли, увидев цену", "Закрыли бота на&nbsp;экране с&nbsp;ценами. Почему, неизвестно.", "Бот спросил ушедших, что остановило. Ответы собраны в&nbsp;отчёте по&nbsp;этому шагу.", 0, 0, "причина неизвестна", "причина в отчёте"],
        ["Шаг «Оплата»", "24 бросили оплату", "Открыли оплату и&nbsp;не&nbsp;закончили. Никто им&nbsp;не&nbsp;написал.", "Через 2&nbsp;часа бот напомнил и&nbsp;предложил другой способ. 6&nbsp;человек заплатили.", 360, 90],
        ["День 30", "12 не&nbsp;продлили", "Ушли молча. Вы&nbsp;узнаёте об&nbsp;этом по&nbsp;падению выручки.", "Перед продлением бот спросил, что улучшить, ушедшим предложил вернуться. 5&nbsp;вернулись.", 180, 75],
        ["Весь месяц", "Одно изменение в&nbsp;месяц", "Новую цену или оффер ждёте от&nbsp;разработчика. За&nbsp;месяц проверили одну идею.", "ИИ-стратег предложил изменение, вы&nbsp;нажали «Применить». Оплат стало меньше&nbsp;— «Откатить».", 0, 0, "1 проверка", "каждую неделю"],
      ],
    },
    bot: {
      sum: ["Не заработано за месяц", "Заработано за месяц"],
      rows: [
        ["День 1", "Нужна механика, которой нет", "Хотите продавать набор фото поверх подписки. В&nbsp;вашем боте такой функции нет.", "Описываете задачу словами. ИИ или команда FansCash добавляет нужные шаги в&nbsp;сценарий.", 0, 0, "функции нет", "шаги в сценарии"],
        ["День 2", "Запрос в&nbsp;поддержку", "Ответ: «Добавили в&nbsp;планы». Сроков нет.", "Движок проверил, что изменение не&nbsp;оборвёт начатые диалоги, и&nbsp;опубликовал функцию.", 0, 0, "ждёте", "работает"],
        ["Неделя 3", "Покупатели уходят к&nbsp;другим", "Купили бы набор фото, но&nbsp;кнопки нет. Его покупают у&nbsp;автора, у&nbsp;которого он&nbsp;есть.", "Набор фото продаётся. Кнопки в&nbsp;сообщениях, разосланных раньше, работают.", 90, 90, "в месяц", "в месяц"],
        ["День 30", "Функцию сделали&nbsp;— не&nbsp;такую", "Похожую функцию выпустили для всех, но&nbsp;с&nbsp;ограничениями, которые вам не&nbsp;подходят.", "Новый экран стал шагом воронки: видно, сколько дошли до&nbsp;набора фото и&nbsp;сколько купили.", 0, 0, "не подходит", "шаг воронки"],
      ],
    },
  };

  const d = D[document.body.dataset.page]; if (!d) return;
  const q = (sel) => root.querySelector(sel);
  const list = q(".duel__list");

  const all = d.rows.reduce((s, r) => s + r[4], 0), saved = d.rows.reduce((s, r) => s + r[5], 0), rest = all - saved;
  q("[data-all]").textContent = fmt(all);
  q("[data-no-l]").textContent = d.sum[0];
  q("[data-yes-l]").textContent = d.sum[1];
  q("[data-no-n]").textContent = `все ${fmt(all)}`;
  q("[data-yes-n]").textContent = rest ? `${fmt(saved)} из ${fmt(all)}. Остальные ${fmt(rest)} потеряны` : `все ${fmt(all)}`;
  root.style.setProperty("--k", all ? saved / all : 0);

  const cell = (kind, mark, tag, text, n, label, sign) => `
    <div class="duel__cell duel__cell--${kind}">
      <span class="duel__tag" aria-hidden="true">${tag}</span>
      <div class="duel__body" role="group" aria-label="${tag}"><i class="duel__mark" aria-hidden="true">${mark}</i><p>${text}</p></div>
      <p class="duel__amt${n || !label ? "" : " t"}">${n ? sign + fmt(n) : (label || "$0")}${n && label ? `<small>${label}</small>` : ""}</p>
    </div>`;
  list.innerHTML = d.rows.map(([t, b, p, f, loss, save, pl, fl]) => `
    <li class="duel__row">
      <div class="duel__ev"><time>${t}</time><b>${b}</b></div>
      ${cell("no", "✕", "Без FansCash", p, loss, pl, "−")}
      ${cell("yes", "✓", "С&nbsp;FansCash", f, save, fl, "+")}
    </li>`).join("");
  const rows = [...list.children];

  // each event links to the block that solves it; the block links back (a.evt, set in tools/chapters.py)
  let go = []; try { go = JSON.parse(list.dataset.go || "[]"); } catch (e) { go = []; }
  const jump = (el) => {
    const y = el.getBoundingClientRect().top + window.scrollY - 96;
    if (window.fcLenis && window.fcLenis.scrollTo) window.fcLenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  rows.forEach((r, i) => {
    const g = go[i]; if (!g) return;
    const a = document.createElement("a");
    // a target with ".html" lives on another page: plain link, no in-page jump
    const cross = g[0].includes(".html");
    a.className = "duel__go"; a.href = cross ? g[0] : "#" + g[0]; a.innerHTML = "Как это работает <i>↓</i>";
    a.addEventListener("click", (e) => {
      if (cross) return;
      const t = document.getElementById(g[0]); if (!t) return;
      e.preventDefault(); e.stopImmediatePropagation(); jump(t);
      if (g[1]) { const b = t.querySelector(`[data-k="${g[1]}"]`); if (b) setTimeout(() => b.click(), 500); }
    });
    r.querySelector(".duel__ev").append(a);
  });
  document.querySelectorAll("a.evt").forEach((a) => a.addEventListener("click", (e) => {
    const r = rows[(+a.dataset.ev || 1) - 1]; if (!r) return;
    e.preventDefault(); e.stopImmediatePropagation(); jump(r);
    r.classList.add("on");
    r.classList.remove("flash"); void r.offsetWidth; r.classList.add("flash");
  }));

  const tween = (el, to, sign) => {
    const put = (n) => { el.textContent = (Math.round(n) ? sign : "") + fmt(n); };
    if (reduce) return put(to);
    const t0 = performance.now(), dur = 1200;
    const step = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3); put(to * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const once = (els, threshold, fn) => {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); fn(e.target);
    }), { threshold });
    els.forEach((el) => io.observe(el));
  };
  once([q(".duel__head")], 0.35, () => {
    root.classList.add("go");
    tween(q("[data-no]"), all, "−");
    tween(q("[data-yes]"), saved, "");
  });
  once(rows, 0.25, (r) => r.classList.add("on"));
})();

} catch (e) { console.error(e); }
;
/* motion.js */
try {
/* FansCash — scroll choreography (GSAP ScrollTrigger, transform/opacity only).
   Loaded BEFORE main.js: it takes the animated mockups out of the generic .reveal system,
   so CSS transitions and GSAP tweens never fight over the same transform.

   Two modes:
   - smooth (mouse/trackpad desktop, Lenis eases the wheel in main.js): scenes are scroll-linked and
     run in lockstep with the page (scrub: true — Lenis already eases; a second lag reads as wobble);
   - touch (phones, tablets): the page scrolls natively on the compositor, so anything tied to the
     scroll position would trail the finger. Every block plays one short timed entrance instead. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  // mobile address bar show/hide must not re-measure every trigger mid-scroll
  ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });
  document.documentElement.classList.add("motion");

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const own = (el) => { if (!el) return null; el.classList.remove("reveal"); el.classList.add("in", "mx"); return el; };

  const MOCKS = ["#cn", "#jr", "#roi", "#heat", "#bmDemo", "#vpDemo", "#fx", "#fn", "#fu", "#ai", "#ef", "#own", "#subDemo", ".loop", ".why"];
  const mocks = MOCKS.map((s) => own($(s))).filter(Boolean);
  const hub = own($(".hub"));
  const ctaH = own($(".cta h2"));
  const ctaLogo = own($(".cta__logo"));
  const steps = $$(".steps .step").map(own);
  const svs = $$(".srv__grid .sv").map(own);

  const SMOOTH = "(min-width: 681px) and (hover: hover) and (pointer: fine)";
  const mm = gsap.matchMedia();
  mm.add({ smooth: SMOOTH, touch: `not all and ${SMOOTH}` }, (ctx) => {
    if (ctx.conditions.touch) { touchMotion(); return; }

    /* ---- hero: the phone and the floating cards drift apart on the way out ---- */
    // only the hub has the phone hero; chapter pages skip this (GSAP warned on every missing target)
    if ($(".hero")) {
      const hero = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
      [[".f-pay", "-150px"], [".f-ai", "-70px"], [".f-cr", "-220px"]].forEach(([s, v]) => {
        if ($(s)) gsap.to(s, { "--py": v, ease: "none", scrollTrigger: hero });
      });
      if ($(".phone")) gsap.to(".phone", { rotateX: 8, transformPerspective: 1400, transformOrigin: "50% 100%", ease: "none", scrollTrigger: hero });
    }

    /* ---- mockups "assemble": the screen lands and its panels fall into place ---- */
    mocks.forEach((el) => {
      const parts = [...el.children].filter((c) => !c.matches("svg, defs, script"));
      // the big mockup gets its own GPU layer only while its range is active
      const layer = (on) => { el.style.willChange = on ? "transform, opacity" : ""; };
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 98%", end: "top 42%", scrub: true, onToggle: (st) => layer(st.isActive) },
      });
      tl.fromTo(el,
        { y: 120, scale: 0.92, rotateX: 18, opacity: 0.15, transformPerspective: 1600, transformOrigin: "50% 0%" },
        { y: 0, scale: 1, rotateX: 0, opacity: 1, ease: "power2.out", duration: 1 }, 0);
      if (parts.length > 1) {
        tl.fromTo(parts, { y: 44, opacity: 0 }, { y: 0, opacity: 1, ease: "power2.out", stagger: 0.12, duration: 0.6 }, 0.25);
      }
    });

    /* ---- payments hub: providers fly out of the FansCash core and plug in ---- */
    if (hub) {
      const chips = $$(".hc", hub);
      const tl = gsap.timeline({ scrollTrigger: { trigger: hub, start: "top 95%", end: "center 55%", scrub: true } });
      tl.fromTo(hub, { scale: 0.86, opacity: 0.2 }, { scale: 1, opacity: 1, ease: "power2.out", duration: 1 }, 0);
      tl.fromTo($(".hub__core", hub), { scale: 0.4 }, { scale: 1, ease: "back.out(1.6)", duration: 0.6 }, 0);
      tl.fromTo($(".hub__lines", hub), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.35);
      const w = hub.offsetWidth, h = hub.offsetHeight; // measured once, not per chip
      chips.forEach((c, i) => {
        const x = parseFloat(c.style.getPropertyValue("--x")) / 100;
        const y = parseFloat(c.style.getPropertyValue("--y")) / 100;
        tl.fromTo(c,
          { "--hx": `${(0.5 - x) * w}px`, "--hy": `${(0.5 - y) * h}px`, opacity: 0, scale: 0.6 },
          { "--hx": "0px", "--hy": "0px", opacity: 1, scale: 1, ease: "power3.out", duration: 0.6 }, 0.15 + i * 0.05);
      });
    }

    payFlow();

    /* ---- surveys: two cards slide in from the sides ---- */
    svs.forEach((el, i) => {
      gsap.fromTo(el, { x: i ? 120 : -120, rotate: i ? 3 : -3, opacity: 0.1 },
        { x: 0, rotate: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 95%", end: "top 50%", scrub: true } });
    });

    /* ---- how: three steps rise in a staircase ---- */
    if (steps.length) {
      // offset goes through the --py custom property (CSS `translate`), not `transform`: the hover tilt in main.js
      // writes `transform` on the same card, and the two must not overwrite each other
      gsap.fromTo(steps, { "--py": (i) => 120 + i * 70 + "px", opacity: 0 },
        { "--py": "0px", opacity: 1, ease: "power2.out", stagger: 0.08, scrollTrigger: { trigger: ".steps", start: "top 95%", end: "top 45%", scrub: true } });
    }

    /* ---- pillars under each demo: cascade ---- */
    gsap.utils.toArray(".pillars").forEach((row) => {
      gsap.fromTo($$(".pil", row), { "--py": "80px" },
        { "--py": "0px", ease: "power2.out", stagger: 0.1, scrollTrigger: { trigger: row, start: "top 95%", end: "top 55%", scrub: true } });
    });

    /* ---- CTA: the final line grows out of the light ---- */
    if (ctaH) {
      gsap.fromTo(ctaH, { scale: 0.86, y: 70, opacity: 0.1 },
        { scale: 1, y: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: ".cta", start: "top 90%", end: "top 25%", scrub: true } });
    }
    if (ctaLogo) {
      gsap.fromTo(ctaLogo, { scale: 0.5, rotate: -12, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, ease: "back.out(1.4)", scrollTrigger: { trigger: ".cta", start: "top 85%", end: "top 35%", scrub: true } });
    }
  });

  /* ---- payment flow: the four steps light up one after another (class changes only on a new step) ---- */
  function payFlow() {
    const flow = $$(".pay__flow li");
    if (!flow.length) return;
    let lastN = -1;
    ScrollTrigger.create({
      trigger: ".pay__flow", start: "top 85%", end: "top 35%",
      onUpdate: (st) => {
        const n = Math.round(st.progress * flow.length);
        if (n === lastN) return;
        lastN = n;
        flow.forEach((li, i) => li.classList.toggle("on", i < n));
      },
      onLeave: () => flow.forEach((li) => li.classList.add("on")),
    });
  }

  /* ---- touch screens: every block enters once, on a timer, transform + opacity only ---- */
  // The tween is built paused and started when the block reaches the trigger line. The faster the page
  // is moving (window.fcSpeed, set by main.js), the faster the entrance plays: a flick never waits 1.1s.
  // function declarations, not const: touchMotion() runs inside mm.add() above, before any const here is initialised
  function speedUp() { return 1 + (window.fcSpeed || 0) * 3; }
  function onceIn(tw, trigger, start = "top 90%") {
    return ScrollTrigger.create({ trigger, start, once: true, onEnter: () => tw.timeScale(speedUp()).play() });
  }

  function touchMotion() {
    const enter = (targets, trigger, from, extra = {}) => {
      if (!targets || (Array.isArray(targets) && !targets.length)) return;
      const tw = gsap.fromTo(targets, { opacity: 0, ...from },
        { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: "expo.out", paused: true, ...extra });
      onceIn(tw, trigger);
    };
    mocks.forEach((el) => enter(el, el, { y: 36, scale: 0.97 }));
    if (hub) enter(hub, hub, { y: 36, scale: 0.96 });
    payFlow();
    svs.forEach((el, i) => enter(el, el, { x: i ? 40 : -40 }));
    if (steps.length) enter(steps, ".steps", { y: 40 }, { stagger: 0.1 });
    // pillars keep their CSS .reveal fade; GSAP only lifts them via --py (separate `translate`), no conflict
    gsap.utils.toArray(".pillars").forEach((row) => {
      const tw = gsap.fromTo($$(".pil", row), { "--py": "28px" },
        { "--py": "0px", duration: 1.1, ease: "expo.out", stagger: 0.08, paused: true });
      onceIn(tw, row);
    });
    if (ctaH) enter(ctaH, ".cta", { y: 40, scale: 0.96 });
    if (ctaLogo) enter(ctaLogo, ".cta", { scale: 0.7 }, { ease: "back.out(1.5)", duration: 1.2 });
  }

  addEventListener("load", () => ScrollTrigger.refresh());
})();

} catch (e) { console.error(e); }
;
/* main.js */
try {
/* FansCash — interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- smooth scroll (Lenis + GSAP) ---------- */
  // perf: Lenis smooths only the wheel on desktop. Touch screens keep native (compositor) scroll —
  // a JS-driven scroll on phones always lags a frame behind the finger.
  let lenis = null;
  if (window.Lenis && !reduce && fine) {
    // lerp 0.2 (was 0.1): the page closes ~2x faster on the wheel, so content no longer trails the scroll
    lenis = new Lenis({ lerp: 0.2, smoothWheel: true, syncTouch: false, wheelMultiplier: 1 });
    window.fcLenis = lenis;
    if (window.gsap) {
      // prioritised: Lenis moves the page FIRST in the tick, then ScrollTrigger reads the position and
      // the tweens write styles — reads never land after writes, so no forced layout per frame
      gsap.ticker.add((t) => lenis.raf(t * 1000), false, true);
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    $$('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -20, duration: 1.4 }); }
      })
    );
  }

  /* ---------- nav state ---------- */
  // perf: one scroll source for the whole page. With Lenis the position comes from Lenis itself
  // (no DOM read); without it scrollY is read inside the scroll event, before any rAF writes.
  const nav = $("#nav");
  let navOn = null;
  const bar = $("#progress");
  let progMax = 1, progLast = -1, sy = scrollY;
  const measure = () => { progMax = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  const paint = (y) => {
    const on = y > 30;
    if (on !== navOn) { navOn = on; nav.classList.toggle("scrolled", on); }
    if (!bar) return;
    const k = Math.min(1, Math.max(0, y / progMax));
    if (Math.abs(k - progLast) < 0.0005) return;
    progLast = k;
    bar.style.transform = `scaleX(${k})`;
  };
  /* ---------- scroll speed: one shared signal for every entrance ---------- */
  // window.fcSpeed (0..1) follows how fast the page moves right now; html.is-fast is on while it is
  // high. Timed entrances read it to play faster on a flick, and CSS drops reveal delays under it.
  // Written only inside the scroll handlers below, never read per frame.
  const docEl = document.documentElement;
  let spY = scrollY, spT = 0;
  window.fcSpeed = 0;
  const pulse = (y) => {
    const d = Math.abs(y - spY); spY = y;
    window.fcSpeed = Math.min(1, window.fcSpeed * 0.5 + Math.min(1, d / 30) * 0.5);
    if (window.fcSpeed > 0.4) docEl.classList.add("is-fast");
    clearTimeout(spT);
    spT = setTimeout(() => { window.fcSpeed = 0; docEl.classList.remove("is-fast"); }, 140);
  };
  if (lenis) lenis.on("scroll", (l) => { progMax = Math.max(1, l.limit); paint(l.scroll); pulse(l.scroll); });
  else addEventListener("scroll", () => { sy = scrollY; paint(sy); pulse(sy); }, { passive: true });
  addEventListener("resize", () => { measure(); paint(lenis ? lenis.scroll : scrollY); });
  addEventListener("load", () => { measure(); paint(lenis ? lenis.scroll : scrollY); });
  measure(); paint(sy);

  /* ---------- headline line masks (lines rise from under a mask) ---------- */
  $$(".sec-head h2:not(.scramble), .act__title, .cta h2").forEach((h) => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i)
      .map((part, i) => `<span class="tl-m"><span class="tl-i" style="transition-delay:${i * 0.09}s">${part.trim()}</span></span>`)
      .join("");
  });
  $$(".hero__title .line").forEach((l, i) => {
    l.innerHTML = `<span class="tl-i" style="transition-delay:${0.15 + i * 0.1}s">${l.innerHTML}</span>`;
  });

  /* ---------- reveal: staggered, then hand transitions back to the element ---------- */
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const p = el.parentElement, n = groups.get(p) || 0;
    groups.set(p, n + 1);
    el.dataset.delay = Math.min(n * 70, 280);
  });
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, d = docEl.classList.contains("is-fast") ? 0 : +el.dataset.delay || 0;
      el.style.transitionDelay = d + "ms";
      el.classList.add("in");
      io.unobserve(el);
      setTimeout(() => { el.classList.remove("reveal"); el.style.transitionDelay = ""; }, d + 1300);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- perf: freeze CSS + SVG animations in sections that are off-screen ---------- */
  const offIO = new IntersectionObserver((ents) => ents.forEach((e) => {
    const off = !e.isIntersecting;
    e.target.classList.toggle("is-off", off);
    e.target.querySelectorAll("svg").forEach((s) => { if (s.pauseAnimations) { if (off) s.pauseAnimations(); else s.unpauseAnimations(); } });
  }), { rootMargin: "150px 0px" });
  $$("main > section").forEach((s) => offIO.observe(s));

  /* ---------- scroll progress: painted by the scroll loop above ---------- */
  // page height changes (accordions, demos) are picked up lazily, never read per frame
  if (window.ResizeObserver) { let ro = 0; new ResizeObserver(() => { cancelAnimationFrame(ro); ro = requestAnimationFrame(measure); }).observe(document.body); }

  /* ---------- cursor glow + spotlight + magnetic ---------- */
  if (fine) {

    // Spotlight, batched into one rAF per card. The card itself stays still: tilting or lifting it under the
    // pointer shook the text and flickered :hover at the edges.
    $$(".spot").forEach((el) => {
      let raf = 0, ex = 0, ey = 0;
      el.addEventListener("pointermove", (e) => {
        ex = e.clientX; ey = e.clientY;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${ex - r.left}px`); el.style.setProperty("--my", `${ey - r.top}px`);
        });
      });
    });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px) scale(1.04)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });

    // phone tilt: the phone glides toward the pointer (eased every frame) instead of copying it 1:1,
    // and glides back to flat the same way. The rAF loop runs only until it settles.
    const phone = $(".phone-wrap"), stage = $("#stage");
    if (stage && phone && !reduce) {
      let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, last = 0;
      const frame = (now) => {
        const k = 1 - Math.exp(-Math.min(64, Math.max(0, now - last)) / 220);
        last = now; cx += (tx - cx) * k; cy += (ty - cy) * k;
        const done = Math.abs(tx - cx) < .001 && Math.abs(ty - cy) < .001;
        if (done) { cx = tx; cy = ty; }
        phone.style.transform = done && !cx && !cy ? "" : `perspective(1400px) rotateY(${cx * 9}deg) rotateX(${-cy * 6}deg)`;
        raf = done ? 0 : requestAnimationFrame(frame);
      };
      const wake = () => { if (!raf) { phone.style.transition = "none"; last = performance.now(); raf = requestAnimationFrame(frame); } };
      stage.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
        wake();
      });
      stage.addEventListener("pointerleave", () => { tx = ty = 0; wake(); });
    }
  }

  // perf: demos that loop forever wait while their block is off screen — each step of the chat reads
  // layout and writes the DOM, which must not compete with scrolling somewhere else on the page
  const whenSeen = (el) => {
    let seen = true, waiting = [];
    const flush = () => { if (seen && !document.hidden) waiting.splice(0).forEach((r) => r()); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; flush(); }).observe(el);
    document.addEventListener("visibilitychange", flush);
    return {
      now: () => seen && !document.hidden,
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)).then(() => (seen && !document.hidden ? 0 : new Promise((r) => waiting.push(r)))),
    };
  };

  /* ---------- rotating hero word ---------- */
  (function rotator() {
    const el = $("#rotWord"); if (!el) return;
    const words = ["ценой", "рекламой", "продлениями", "воронкой", "доступом"];
    let i = 0;
    const { sleep } = whenSeen(el.parentElement);
    (async function run() {
      while (true) {
        await sleep(2200);
        const w = el.textContent;
        for (let k = w.length; k >= 0; k--) { el.textContent = w.slice(0, k) || "​"; await sleep(38); }
        i = (i + 1) % words.length;
        const nw = words[i];
        for (let k = 1; k <= nw.length; k++) { el.textContent = nw.slice(0, k); await sleep(70); }
      }
    })();
  })();

  /* ---------- telegram chat loop ---------- */
  (function chat() {
    const box = $("#chat"); if (!box) return;
    const view = whenSeen(box.closest("section") || box), { sleep } = view;
    const EASE = "cubic-bezier(.22, 1, .36, 1)";
    // every change to the chat goes through here: bubbles that stay glide to their new place instead of jumping.
    // offsetTop ignores transforms, and composite "add" lets a new glide stack on one still running.
    const glide = (change) => {
      const was = new Map([...box.children].map((el) => [el, el.offsetTop]));
      change();
      if (reduce) return;
      was.forEach((top, el) => {
        const dy = el.isConnected ? top - el.offsetTop : 0;
        if (dy) el.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: 850, easing: EASE, composite: "add" });
      });
    };
    // `from` is the typing bubble the message replaces: both happen in one move
    const add = (cls, html, from) => {
      const d = document.createElement("div"); d.className = "msg " + cls; d.innerHTML = html;
      // the oldest bubble has already dissolved under the top fade, so dropping it is invisible
      glide(() => { if (from) from.remove(); box.appendChild(d); while (box.children.length > 7) box.firstChild.remove(); });
      return d;
    };
    const typing = async (ms = 900) => { const t = add("bot typing", "<i></i><i></i><i></i>"); await sleep(ms); return t; };
    const clear = async () => {
      if (!box.children.length) return;
      const out = box.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 -14px" }], { duration: reduce ? 1 : 700, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "forwards" });
      await out.finished; box.innerHTML = ""; out.cancel();
    };
    (async function run() {
      while (true) {
        await clear();
        await sleep(600);
        let t = await typing(1100);
        add("bot", "Привет! 💜 Это доступ в мой закрытый канал", t);
        await sleep(700);
        t = await typing(900);
        const k = add("bot", 'Выбери тариф:<div class="kb"><span>1 месяц — $15</span>' + (window.fcQuarter ? '<span class="kb--new">3 месяца — $36</span>' : '') + '<span>Навсегда — $99</span></div>', t);
        await sleep(1900);
        k.querySelector(".kb span").classList.add("tap");
        await sleep(850);
        add("me", "1 месяц — $15");
        await sleep(600);
        t = await typing(900);
        add("pay", 'USDT · TRC-20<div class="qr"></div>$15,00 · ⏱ 14:59', t);
        await sleep(2400);
        add("ok", "✓ Оплата получена");
        await sleep(800);
        t = await typing(900);
        add("bot", "Готово! 🔥 Вот ссылка на канал", t);
        await sleep(4200);
      }
    })();

    const amt = $("#payAmt"); const list = ["$15", "$99", "0,005 ETH", "20 USDC", "$49"]; let j = 0;
    if (amt) setInterval(() => { if (!view.now()) return; j = (j + 1) % list.length; amt.textContent = list[j]; amt.parentElement.parentElement.animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 500, easing: "cubic-bezier(.22,1,.36,1)" }); }, 2600);
  })();

  /* ---------- live feed: join requests (demo) ---------- */
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const feed = (box, make, max, every) => {
    if (!box) return;
    const push = () => { box.prepend(make()); while (box.children.length > max) box.lastChild.remove(); };
    for (let i = 0; i < max; i++) push();
    if (!reduce) setInterval(() => { if (!document.hidden && !box.closest(".is-off")) push(); }, every);
  };

  const names = ["anna_k", "max.ph", "lera_22", "dmitry_v", "kate.m", "sun_fan", "ivan_t", "mila.art"];
  const bad = [["spam_bot_", "спам"], ["massreport", "бот для жалоб"], ["crypto_promo", "спам"], ["new_acc_", "бот"]];
  feed($("#gateRows"), () => {
    const d = document.createElement("div");
    if (Math.random() < .45) {
      const [n, why] = pick(bad);
      d.className = "grow no"; d.innerHTML = `<span>@${n}${(Math.random() * 900 + 100) | 0}</span><b>✕ ${why}</b>`;
    } else {
      d.className = "grow ok"; d.innerHTML = `<span>@${pick(names)}</span><b>✓ принят</b>`;
    }
    return d;
  }, 4, 1900);

  /* ---------- shield: a blocked channel recovers from its archive ---------- */
  (function shield() {
    const root = $("#cn"); if (!root) return;
    const cols = $$(".col", root), sim = $("#sim"), btns = $$(".sim__btns button");
    const notify = $("#simNotify");
    const text = {
      pr: "Бот входа рассылает ссылку на&nbsp;новый промо-канал",
      pv: "Бот доступа рассылает ссылку на&nbsp;новый приват",
    };
    const idle = notify.innerHTML;
    let cur = null, auto = null, touched = false;
    const set = (id) => {
      cur = id;
      cols.forEach((c) => c.classList.toggle("is-hit", c.dataset.col === id));
      btns.forEach((b) => b.classList.toggle("on", b.dataset.hit === id));
      sim.classList.toggle("is-hit", !!id);
      notify.innerHTML = id ? text[id] : idle;
    };
    const hit = (id) => { touched = true; clearInterval(auto); set(cur === id ? null : id); };
    btns.forEach((b) => b.addEventListener("click", () => hit(b.dataset.hit)));
    cols.forEach((c) => {
      const live = $(".n-live", c), id = c.dataset.col;
      live.addEventListener("click", () => hit(id));
      live.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(id); } });
    });
    if (reduce) return;
    const seq = ["pv", null, "pr", null];
    let i = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(auto);
      if (e.isIntersecting && !touched) auto = setInterval(() => set(seq[i++ % seq.length]), 3600);
    }, { threshold: 0.3 }).observe(root);
  })();

  /* ---------- GSAP scroll cinematics ---------- */
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on("scroll", ScrollTrigger.update);

    // parallax only where the scroll itself is smooth (desktop + Lenis): it moves in lockstep with
    // the page (scrub: true — Lenis already eases, a second lag on top reads as wobble).
    // On touch screens a scroll-linked transform runs on the main thread and trails the finger.
    if (lenis) {
      if ($(".hero")) {
        gsap.to(".hero__copy", { yPercent: -8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
        // the fade starts only once the bottom of the hero (the three-layer stack) has been read
        gsap.to(".hero__copy", { opacity: .25, ease: "none", scrollTrigger: { trigger: ".hero", start: "bottom 45%", end: "bottom top", scrub: true } });
        gsap.to(".hero__stage", { yPercent: 4, scale: .97, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      }
      $$(".step__n").forEach((n) => gsap.fromTo(n, { y: 60 }, { y: -20, ease: "none", scrollTrigger: { trigger: n.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    }
  }
})();

} catch (e) { console.error(e); }
;
/* scenes.js */
try {
/* FansCash — scenes: background and light change as each block takes the screen.
   The section that crosses the middle of the viewport sets data-scene on .scene;
   identity.css transitions the colours (@property) and moves the lights (transform). */
(() => {
  const scene = document.querySelector(".scene");
  if (!scene) return;
  const blocks = [...document.querySelectorAll("main > section, .foot")];
  const name = (el) => el.id || (el.classList.contains("hero") ? "hero" : el.classList.contains("foot") ? "start" : "");
  const root = document.documentElement;
  const set = (n) => { if (n && root.dataset.scene !== n) root.dataset.scene = n; };
  set("hero");
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) set(name(e.target)); });
  }, { rootMargin: "-50% 0px -50% 0px", threshold: 0 });
  blocks.forEach((b) => io.observe(b));
})();

} catch (e) { console.error(e); }
;
/* narrative.js */
try {
/* FansCash — narrative layer: the setup rail and the final "controlled revenue" chart. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);

  /* rAF-throttled scroll listener */
  // perf: element positions are measured once per resize/refresh; on scroll only scrollY is read,
  // so the handlers never force a layout in the middle of a frame.
  // The scroll position is taken from Lenis (desktop) or read inside the scroll event itself —
  // never inside rAF after other scripts have written styles (that read forces a layout).
  const curY = () => (window.fcLenis ? window.fcLenis.scroll : scrollY);
  const onScroll = (el, fn) => {
    let t = false, top = 0, h = 0, y = curY(), vh = innerHeight;
    const measure = () => { const r = el.getBoundingClientRect(); y = curY(); top = r.top + y; h = r.height; vh = innerHeight; };
    const run = () => { t = false; fn(top - y, h, vh); };
    const re = () => { measure(); run(); };
    const tick = () => { if (!t) { t = true; requestAnimationFrame(run); } };
    if (window.fcLenis) window.fcLenis.on("scroll", (l) => { y = l.scroll; tick(); });
    else addEventListener("scroll", () => { y = scrollY; tick(); }, { passive: true });
    addEventListener("resize", re);
    addEventListener("load", re);
    if (window.ScrollTrigger) ScrollTrigger.addEventListener("refresh", re);
    re();
  };
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* ---------- how: the rail fills and each step gets its check ---------- */
  (function rail() {
    const list = $("#steps"), fill = $("#railFill");
    if (!list || !fill) return;
    const steps = [...list.children];
    steps.forEach((s) => s.insertAdjacentHTML("beforeend", '<span class="step__ok" aria-hidden="true">✓</span>'));
    if (reduce) { fill.style.setProperty("--p", 1); steps.forEach((s) => s.classList.add("done")); return; }
    let last = -1;
    onScroll(list, (top, h, vh) => {
      const p = +clamp((vh * 0.85 - top) / (h * 0.9 + vh * 0.35)).toFixed(3);
      if (p === last) return;
      last = p;
      fill.style.setProperty("--p", p);
      steps.forEach((s, i) => s.classList.toggle("done", p >= (i + 1) / steps.length - 0.02));
    });
  })();

  /* ---------- CTA: the same revenue, before and after control ---------- */
  (function chart() {
    const svg = $("#ctaChart"); if (!svg) return;
    const line = $("#ctaLine"), area = $("#ctaArea"), dot = $("#ctaDot");
    const W = 1200, H = 360, N = 40;
    // deterministic noise so the "chaos" looks the same on every visit
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const chaos = [], calm = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const spike = rnd() < 0.18 ? (rnd() < 0.5 ? -1 : 1) * (70 + rnd() * 60) : 0; // freezes, bans, lucky days
      chaos.push(H * 0.55 + (rnd() - 0.5) * 120 + spike - t * 20);
      calm.push(H * 0.78 - Math.pow(t, 1.25) * H * 0.6 + Math.sin(t * 9) * 5);
    }
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const draw = (k) => {
      // the data ends at 92% of the width with a dot; the line runs on to the edge and fades out (mask in CSS)
      const X = W * 0.92;
      const pts = chaos.map((c, i) => [i / (N - 1) * X, c + (calm[i] - c) * ease(k)]);
      const last = pts[pts.length - 1];
      const run = pts.concat([[W, last[1] + (pts[N - 1][1] - pts[N - 3][1]) * 2.2]]);
      const d = run.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      line.setAttribute("d", d);
      area.setAttribute("d", d + ` L${W} ${H} L0 ${H} Z`);
      area.style.opacity = k;
      dot.setAttribute("cx", last[0]); dot.setAttribute("cy", last[1]);
      dot.style.opacity = k;
    };
    // perf: the glow is a wide soft stroke under the line instead of a drop-shadow filter —
    // a filter on a path that changes every frame re-blurs the whole 1200px chart per frame
    const glow = line.cloneNode(); glow.removeAttribute("id"); glow.setAttribute("class", "cta__lnGlow");
    line.before(glow);
    const draw0 = draw;
    const drawG = (k) => { draw0(k); glow.setAttribute("d", line.getAttribute("d")); };
    if (reduce) { drawG(1); return; }
    const cta = $(".cta");
    // touch screens: the chart settles once, on a timer (a scroll-linked redraw would trail the finger)
    if (!window.fcLenis) {
      drawG(0);
      new IntersectionObserver(([e], o) => {
        if (!e.isIntersecting) return;
        o.disconnect();
        const t0 = performance.now(), ms = 1800;
        const f = (t) => { const k = Math.min(1, (t - t0) / ms); drawG(k); if (k < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }, { threshold: 0.25 }).observe(cta);
      return;
    }
    let last = -1;
    onScroll(cta, (top, h, vh) => {
      const k = +clamp((vh * 0.95 - top) / (vh * 0.7)).toFixed(3);
      if (k === last) return;
      last = k;
      drawG(k);
    });
  })();

  const once = (el, fn, th = 0.35) => el && new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el);
  const num = (s) => parseFloat(String(s).replace(/[^\d,.\-−]/g, "").replace("−", "-").replace(",", ".")) || 0;

  /* ---------- ROI: the same links through Telegram's eyes, then through FansCash's ---------- */
  (function lens() {
    const roi = $("#roi"), rows = $("#roiRows"), insight = $("#roiInsight");
    if (!roi || !rows) return;
    const head = roi.querySelector(".roi__head");
    head.insertAdjacentHTML("beforeend", `<div class="model lens" role="group" aria-label="Чьими глазами смотреть">
      <button type="button" data-l="tg">Как видит Telegram</button><button type="button" data-l="fc">Как видит FansCash</button></div>`);
    const btns = [...head.querySelectorAll(".lens button")];
    const list = () => [...rows.children];
    const subsOf = (r) => num(r.children[2].textContent);
    const roiOf = (r) => num(r.querySelector(".rv b").textContent);
    let lensNow = "fc", touched = false;

    // FLIP: reorder rows and let them slide to their new places
    const reorder = (key) => {
      const rs = list(), before = new Map(rs.map((r) => [r, r.getBoundingClientRect().top]));
      const rankBefore = new Map(rs.map((r, i) => [r, i]));
      rs.slice().sort((a, b) => key(b) - key(a)).forEach((r) => rows.appendChild(r));
      list().forEach((r, i) => {
        const dy = before.get(r) - r.getBoundingClientRect().top;
        const moved = i - rankBefore.get(r);
        r.classList.remove("up", "down");
        if (lensNow === "fc" && Math.abs(moved) >= 2) r.classList.add(moved > 0 ? "down" : "up");
        if (!dy || reduce) return;
        r.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", delay: i * 40, fill: "backwards" });
      });
    };
    const fcText = () => insight.dataset.fc || insight.innerHTML;
    const set = (l) => {
      lensNow = l;
      roi.classList.toggle("is-tg", l === "tg");
      btns.forEach((b) => { b.classList.toggle("on", b.dataset.l === l); b.setAttribute("aria-pressed", b.dataset.l === l); });
      if (l === "tg") {
        insight.dataset.fc = insight.innerHTML;
        reorder(subsOf);
        const top = list().slice(0, 2).map((r) => r.querySelector("code").textContent);
        insight.innerHTML = `Telegram показывает только вступления. По&nbsp;ним лучшие ссылки&nbsp;— <b>${top[0]}</b> и&nbsp;<b>${top[1]}</b>. Сколько денег они принесли, Telegram не&nbsp;показывает.`;
      } else {
        insight.innerHTML = fcText();
        delete insight.dataset.fc;
        reorder(roiOf);
      }
    };
    btns.forEach((b) => b.addEventListener("click", () => { touched = true; set(b.dataset.l); }));
    // attribution model changes the ROI → re-rank (analytics.js renders first)
    roi.closest("section").querySelectorAll(".model:not(.lens) button").forEach((b) =>
      b.addEventListener("click", () => setTimeout(() => { delete insight.dataset.fc; set("fc"); }, 30)));
    set("tg");
    once(roi, () => { if (!reduce) setTimeout(() => { if (!touched) set("fc"); }, 2600); else set("fc"); });
  })();

  /* ---------- bench: your dots start on the median, then drift to where you really are ---------- */
  (function bench() {
    const box = $("#bmDemo"); if (!box || reduce) return;
    const dots = [...box.querySelectorAll(".bm__bar .dot")];
    const real = dots.map((d) => d.style.left);
    dots.forEach((d) => { d.style.transition = "none"; d.style.left = "50%"; });
    box.classList.add("bm-pre");
    once(box, () => setTimeout(() => {
      box.classList.remove("bm-pre");
      dots.forEach((d, i) => {
        d.style.transition = `left 1.3s cubic-bezier(.22,1,.36,1) ${i * 0.12}s, background .4s, box-shadow .4s`;
        d.style.left = real[i];
        setTimeout(() => (d.style.transition = ""), 1400 + i * 120);
      });
    }, 300), 0.4);
  })();

  /* ---------- funnel: name the biggest leak and link it to the follow-up ---------- */
  (function leak() {
    const fn = $("#fn"); if (!fn) return;
    const mark = () => {
      const steps = [...fn.querySelectorAll(".fs")];
      let worst = null, low = 101;
      steps.forEach((li, i) => {
        li.classList.remove("is-leak");
        li.querySelector(".fs__leak")?.remove();
        if (!i) return;
        const p = num(li.querySelector(".ok").textContent);
        if (p && p < low) { low = p; worst = li; }
      });
      if (!worst) return;
      worst.classList.add("is-leak");
      const lost = worst.querySelector(".ls").textContent.replace(" ушли", "").replace(/[−-]/, "");
      worst.querySelector(".fs__n").insertAdjacentHTML("beforeend", `<a class="fs__leak" href="#fu">главная утечка: ${lost} ${(() => { const n = parseInt(lost, 10) % 100; return n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14) ? "человека" : "человек"; })()} → дожим</a>`);
    };
    mark();
    fn.querySelectorAll(".heat__src button").forEach((b) => b.addEventListener("click", () => setTimeout(mark, 60)));
  })();
})();

} catch (e) { console.error(e); }
;
/* engine.js */
try {
/* FansCash — engine thread: hero change cycle, scenario editor, module plaques, revenue race. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (v, d = 1) => v.toFixed(d).replace(".", ",");
  const onView = (el, fn, opts = { threshold: 0.35 }) => {
    if (!el) return;
    const io = new IntersectionObserver((ents) => ents.forEach((e) => fn(e.isIntersecting)), opts);
    io.observe(el);
  };
  const tween = (ms, step, done) => {
    if (reduce) { step(1); done && done(); return; }
    const t0 = performance.now();
    const f = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); step(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(f); else done && done(); };
    requestAnimationFrame(f);
  };

  /* ---------- hero: funnel step → AI advice → check → payments ---------- */
  (function heroCycle() {
    const card = $("#hcy"); if (!card) return;
    const steps = $$(".hcy__steps li", card), stages = $$(".hcy__s", card);
    const clock = $("#hcyClock"), btn = $(".hcy__btn", card), conv = $("#hcyConv");
    const T = 2300;
    card.style.setProperty("--hcy-t", T + "ms");
    const show = (i) => {
      steps.forEach((s, j) => { s.classList.toggle("on", j === i); s.classList.toggle("done", j < i); });
      stages.forEach((s, j) => s.classList.toggle("on", j === i));
    };
    if (reduce) { show(3); clock.textContent = "0:52"; conv.textContent = "11,2%"; return; }
    let visible = true;
    onView(card.closest(".hero"), (v) => (visible = v), { threshold: 0 });
    const runClock = (from, to, ms) => tween(ms, (k) => { const s = Math.round(from + (to - from) * k); clock.textContent = `0:${String(s).padStart(2, "0")}`; });
    (async function loop() {
      while (true) {
        while (!visible) await sleep(500);
        window.fcQuarter = false; conv.textContent = "9,6%"; clock.textContent = "0:00";
        show(0); runClock(0, 9, T); await sleep(T);
        show(1); runClock(9, 21, T); await sleep(T * 0.6); btn.classList.add("tap"); await sleep(260); btn.classList.remove("tap"); await sleep(T * 0.4 - 260);
        show(2); runClock(21, 40, T); window.fcQuarter = true; await sleep(T);
        show(3); runClock(40, 52, T);
        tween(900, (k) => (conv.textContent = fmt(9.6 + 1.6 * k) + "%"));
        await sleep(T + 2600);
      }
    })();
  })();

  /* ---------- PAY: how a subscriber pays ---------- */
  (function paySim() {
    const root = $("#pz"); if (!root) return;
    const tabs = $$(".pz__list button", root), box = $("#pzMsgs"), res = $("#pzRes"), resT = $("#pzResT");
    const kb = (keys, tap) => `<div class="pzm__kb">${keys.map((k) => `<span${k === tap ? ' data-tap="1"' : ""}>${k}</span>`).join("")}</div>`;
    const METHODS = ["Крипта", "Карта", "Telegram Stars", "Перевод"];
    const S = {
      ru: [
        ["bot", "Выбери способ оплаты" + kb(METHODS, "Карта")],
        ["bot", "Какая у&nbsp;тебя карта?" + kb(["Мир / СБП", "Visa / Mastercard"], "Мир / СБП")],
        ["bot", "Купи код на&nbsp;маркетплейсе картой Мир или через СБП и&nbsp;пришли его сюда"],
        ["me", "XK7QD-M2PRT-4WJ9B"],
        ["ok", "✓ Код принят. Доступ открыт до&nbsp;29&nbsp;декабря"],
        "Российская карта проходит, доступ открылся сам",
      ],
      intl: [
        ["bot", "Выбери способ оплаты" + kb(METHODS, "Карта")],
        ["bot", "Какая у&nbsp;тебя карта?" + kb(["Мир / СБП", "Visa / Mastercard"], "Visa / Mastercard")],
        ["bot", "Оформи подписку&nbsp;— доступ откроется сам" + kb(["Оплатить $15"], "Оплатить $15")],
        ["ok", "✓ Оплата подтверждена. Добро пожаловать в&nbsp;приват"],
        "Сервис подтвердил оплату, проверять ничего не&nbsp;нужно",
      ],
      stars: [
        ["bot", "Выбери способ оплаты" + kb(METHODS, "Telegram Stars")],
        ["bot", "Оплати звёздами, не&nbsp;выходя из&nbsp;Telegram" + kb(["Оплатить 750 ⭐"], "Оплатить 750 ⭐")],
        ["ok", "✓ Звёзды получены. Доступ открыт"],
        "Подписчик заплатил, не&nbsp;вводя карту",
      ],
      crypto: [
        ["bot", "Выбери способ оплаты" + kb(METHODS, "Крипта")],
        ["pay", "<b>$15 · TRC-20</b>Отправь сумму на&nbsp;адрес из&nbsp;сообщения"],
        ["ok", "✓ Смарт-контракт перевёл $15 на&nbsp;кошелёк автора. Доступ открыт"],
        "Деньги сразу в&nbsp;вашем кошельке, чарджбек невозможен",
      ],
      card: [
        ["bot", "Выбери способ оплаты" + kb(METHODS, "Перевод")],
        ["bot", "Переведи $15 на&nbsp;карту 2200&nbsp;••••&nbsp;4417 и&nbsp;пришли чек"],
        ["me", "📎 чек.jpg"],
        ["admin", "Вам · @anna_k прислала чек на&nbsp;$15" + kb(["Подтвердить"], "Подтвердить")],
        ["ok", "✓ Оплата подтверждена. Доступ открыт"],
        "Вы подтвердили чек одной кнопкой",
      ],
      down: [
        ["bot", "Выбери способ оплаты" + kb(METHODS, "Крипта")],
        ["warn", "⚠ Сервис криптоплатежей недоступен. Деньги не&nbsp;списаны"],
        ["bot", "Оплати через Telegram Stars&nbsp;— доступ откроется сразу" + kb(["Telegram Stars"], "Telegram Stars")],
        ["ok", "✓ Звёзды получены. Доступ открыт"],
        "Сбой сервиса не&nbsp;стоил вам продажи",
      ],
    };
    const order = tabs.map((t) => t.dataset.k);
    const T = 7600;
    root.style.setProperty("--pz-t", T + "ms");
    let run = 0, cur = order[0], timer = null, touched = false, visible = false, first = true;
    const add = (who, html) => {
      const d = document.createElement("div");
      d.className = "pzm" + (who === "bot" ? "" : " pzm--" + who); d.innerHTML = html;
      box.appendChild(d); while (box.children.length > 6) box.firstChild.remove(); return d;
    };
    async function play(k) {
      const id = ++run, alive = () => id === run, seq = S[k];
      cur = k;
      tabs.forEach((t) => { const on = t.dataset.k === k; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); });
      root.classList.remove("auto"); void root.offsetWidth; if (!touched && !reduce) root.classList.add("auto");
      box.innerHTML = ""; res.classList.remove("on");
      const steps = seq.slice(0, -1), result = seq[seq.length - 1];
      for (const [who, html] of steps) {
        if (!alive()) return;
        const m = add(who, html);
        const tap = $("[data-tap]", m);
        if (tap && !reduce) { await sleep(700); if (!alive()) return; tap.classList.add("tap"); }
        await sleep(reduce ? 0 : 750);
      }
      if (!alive()) return;
      resT.innerHTML = result; res.classList.add("on");
    }
    const arm = () => {
      clearTimeout(timer);
      if (touched || reduce || !visible) return;
      timer = setTimeout(() => { play(order[(order.indexOf(cur) + 1) % order.length]); arm(); }, T);
    };
    tabs.forEach((t) => t.addEventListener("click", () => { touched = true; clearTimeout(timer); play(t.dataset.k); }));
    onView(root, (v) => { visible = v; if (v && first) { first = false; play(cur); } arm(); }, { threshold: 0.35 });
  })();

  /* ---------- ENGINE: three ways to work with a scenario ---------- */
  (function tiers() {
    const root = $("#tr"); if (!root) return;
    const tabs = $$(".tr__tabs button", root), panes = $$(".tr__p", root);
    const T = 9000;
    root.style.setProperty("--tr-t", T + "ms");
    let cur = 0, run = 0, timer = null, touched = false, visible = false;
    const seq = {
      0: async (v, alive) => {
        v.classList.remove("s1", "s2", "s3");
        await sleep(1200); if (!alive()) return; v.classList.add("s1");
        await sleep(400); if (!alive()) return; v.classList.add("s2");
        await sleep(900); if (!alive()) return; v.classList.add("s3");
      },
      1: async (v, alive) => {
        const m = $$(".tvm", v); m.forEach((x) => x.classList.remove("on"));
        for (const x of m) { await sleep(x === m[0] ? 400 : 1300); if (!alive()) return; x.classList.add("on"); }
      },
      2: async (v, alive) => {
        const l = $$(".ln", v); v.classList.remove("ok"); l.forEach((x) => x.classList.remove("on"));
        await sleep(300);
        for (const x of l) { if (!alive()) return; x.classList.add("on"); await sleep(260); }
        await sleep(500); if (!alive()) return; v.classList.add("ok");
      },
    };
    const show = (k) => {
      cur = k; const id = ++run;
      tabs.forEach((t, i) => { t.classList.toggle("on", i === k); t.setAttribute("aria-selected", i === k); });
      panes.forEach((p, i) => p.classList.toggle("on", i === k));
      root.classList.remove("auto"); void root.offsetWidth;
      if (!touched && !reduce) root.classList.add("auto");
      const vis = $(".tr__vis", panes[k]);
      if (reduce) {
        vis.classList.add("s1", "s2", "s3", "ok");
        $$(".tvm, .ln", vis).forEach((x) => x.classList.add("on"));
        return;
      }
      seq[k](vis, () => id === run);
    };
    const arm = () => {
      clearTimeout(timer);
      if (touched || reduce || !visible) return;
      timer = setTimeout(() => { show((cur + 1) % tabs.length); arm(); }, T);
    };
    tabs.forEach((t, i) => t.addEventListener("click", () => { touched = true; clearTimeout(timer); root.classList.remove("auto"); show(i); }));
    let first = true;
    onView(root, (v) => {
      visible = v;
      if (v && first) { first = false; show(0); }
      arm();
    }, { threshold: 0.3 });
  })();

  /* ---------- ENGINE: one change → every subscriber within a minute ---------- */
  (function liveUpdate() {
    const root = $("#lu"); if (!root) return;
    const go = $("#luGo"), goT = $("#luGoT"), price = $("#luPrice"), clock = $("#luClock"), say = $("#luSay");
    const bar = $("#luBar"), cnt = $("#luN");
    const phones = $$(".lu__ph", root), old = $(".lu__ph--old", root), oldBtn = $(".lu__btn--old", root);
    const TOTAL = 964;
    let state = "idle", played = false;
    const setPrice = (v) => { price.textContent = `"$${v}"`; $$(".lu__ph:not(.lu__ph--old) .lu__btn b", root).forEach((b) => (b.textContent = "$" + v)); };
    const reset = () => {
      root.classList.remove("on", "run"); phones.forEach((p) => p.classList.remove("upd", "toast", "moved", "tap"));
      oldBtn.classList.remove("tap"); setPrice(15); clock.textContent = "0:00"; bar.style.width = "0%"; cnt.textContent = "0";
      say.innerHTML = "изменение ещё не&nbsp;опубликовано"; goT.innerHTML = "Снизить цену до&nbsp;$12 и&nbsp;опубликовать"; go.disabled = false; state = "idle";
    };
    const publish = async () => {
      if (state === "run") return;
      if (state === "done") { reset(); return; }
      state = "run"; go.disabled = true; root.classList.add("on", "run");
      price.textContent = '"$12"';
      say.innerHTML = "движок проверил сценарий и&nbsp;обновляет экраны";
      const ms = reduce ? 0 : 3200;
      tween(ms, (k) => {
        const s = Math.round(47 * k);
        clock.textContent = `0:${String(s).padStart(2, "0")}`;
        bar.style.width = (k * 100) + "%";
        cnt.textContent = Math.round(TOTAL * k).toLocaleString("ru-RU");
      });
      const live = phones.filter((p) => p !== old);
      for (let i = 0; i < live.length; i++) {
        await sleep(reduce ? 0 : 500 + i * 250);
        live[i].classList.add("upd"); $(".lu__btn b", live[i]).textContent = "$12";
      }
      await sleep(reduce ? 0 : 700);
      oldBtn.classList.add("tap");
      await sleep(reduce ? 0 : 450);
      old.classList.add("toast");
      await sleep(reduce ? 0 : 1100);
      old.classList.remove("toast"); old.classList.add("moved", "upd");
      await sleep(reduce ? 0 : 500);
      root.classList.remove("run");
      say.innerHTML = "все подписчики видят $12. Старая кнопка открыла актуальный экран";
      goT.innerHTML = "↺ Откатить к&nbsp;$15";
      go.disabled = false; state = "done";
    };
    go.addEventListener("click", publish);
    onView(root, (v) => { if (v && !played) { played = true; setTimeout(publish, reduce ? 0 : 900); } }, { threshold: 0.45 });
  })();

  /* ---------- ENGINE: the scenario universe ---------- */
  (function universe() {
    const root = $("#uv"); if (!root) return;
    const chips = $$(".uv__f button", root), cards = $$(".uvc", root);
    const pick = (f) => {
      chips.forEach((x) => { const on = x.dataset.f === f; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
      let i = 0;
      cards.forEach((card) => {
        const show = card.dataset.f === f || card.dataset.f === "all";
        card.classList.toggle("off", !show);
        card.classList.remove("show", "open");
        if (show) { card.style.setProperty("--i", i++); void card.offsetWidth; card.classList.add("show"); }
      });
    };
    chips.forEach((c) => c.addEventListener("click", () => pick(c.dataset.f)));
    pick(chips[0].dataset.f);
    cards.forEach((card) => {
      const b = $("button", card);
      if (b) b.addEventListener("click", () => card.classList.toggle("open"));
    });
  })();

  /* ---------- shield: every channel and bot has its own spares; a blocked one is replaced ---------- */
  (function hydra() {
    const root = document.getElementById("mv"); if (!root) return;
    const q = (s, el) => (el || root).querySelector(s);
    const net = q("#hyNet"), svg = q(".hy__links"), fly = q(".hy__fly"), core = q(".hy__core");
    const say = q("#hySay"), go = q("#hyGo"), bans = q("#hyBans"), res = q("#hyRes");
    const botDone = (who) => `включён запасной ${who}, ссылку на него присылают каналы и другие боты`;
    // dots = how many subscriber dots fly to the replacement (the copier has no subscribers)
    const ROLE = {
      promo: { ch: true, name: (n) => `Промо ${n}`, to: "на промо-канал", dots: 36, done: "включён запасной промо, бот входа рассылает ссылку 5 000 подписчиков" },
      priv: { ch: true, name: (n) => `Приват ${n}`, to: "на приват", dots: 14, done: "включён запасной приват, бот доступа рассылает ссылку 80 платящим" },
      entry: { name: (n) => `@club_in${n}_bot`, to: "на бота входа", dots: 12, done: botDone("бот входа") },
      sales: { name: (n) => `@club_buy${n}_bot`, to: "на бота продаж", dots: 12, done: botDone("бот продаж") },
      access: { name: (n) => `@club_key${n}_bot`, to: "на бота доступа", dots: 12, done: botDone("бот доступа") },
      copy: { name: (n) => `@club_copy${n}_bot`, to: "на копировщика", dots: 0, done: "включён запасной копировщик, контент в архиве цел" },
    };
    const ORDER = ["promo", "entry", "priv", "sales", "access", "copy"];
    const LABEL = { live: "работает", spare: "в запасе", hit: "идут жалобы", dead: "заблокирован" };
    const SLOTS = 3, NS = "http://www.w3.org/2000/svg";
    const lanes = {};
    let banned = 0, turn = 0, busy = false, visible = false, touched = false, timer = 0;

    const paint = (lane) => {
      const s = lane.list.some((n) => n.state === "hit") ? "hit" : lane.list.some((n) => n.state === "live") ? "live" : "dead";
      lane.line.setAttribute("class", "is-" + s);
      lane.el.classList.toggle("is-hit", s === "hit");
    };
    const setState = (node, state) => {
      node.state = state;
      node.el.dataset.s = state;
      node.st.textContent = LABEL[state];
      node.el.disabled = state === "dead";
      paint(lanes[node.role]);
    };
    root.querySelectorAll(".hy__lane").forEach((el) => {
      const role = el.dataset.role, line = document.createElementNS(NS, "path");
      svg.appendChild(line);
      const lane = lanes[role] = { el, line, list: [], next: SLOTS + 1 };
      for (let i = 0; i < SLOTS; i++) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "hy__n hy__n--" + (ROLE[role].ch ? "ch" : "bot");
        b.innerHTML = `<i aria-hidden="true"></i><b>${ROLE[role].name(i + 1)}</b><small>${LABEL.spare}</small>`;
        q(".hy__slots", el).appendChild(b);
        const node = { role, el: b, name: q("b", b), st: q("small", b), order: i + 1, state: "spare" };
        lane.list.push(node);
        b.addEventListener("click", () => { stop(); attack(node); });
      }
      lane.list.forEach((n, i) => setState(n, i === 0 ? "live" : "spare"));
    });
    const count = () => {
      bans.textContent = banned;
      res.textContent = Object.values(lanes).reduce((s, l) => s + l.list.filter((n) => n.state === "spare").length, 0);
    };

    /* offset* ignores transforms, so lines stay put while tiles scale or shake */
    const box = (el) => {
      let x = 0, y = 0;
      for (let e = el; e && e !== net; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, top: y, bottom: y + el.offsetHeight };
    };
    const draw = () => {
      svg.setAttribute("viewBox", `0 0 ${net.offsetWidth} ${net.offsetHeight}`);
      const c = box(core);
      Object.entries(lanes).forEach(([role, l]) => {
        const p = box(l.el), up = ROLE[role].ch;
        const from = up ? c.top : c.bottom, to = up ? p.bottom : p.top, h = (from + to) / 2;
        l.line.setAttribute("d", `M${c.x} ${from}C${c.x} ${h} ${p.x} ${h} ${p.x} ${to}`);
      });
    };
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(net); else addEventListener("resize", draw);
    draw(); count();

    /* subscribers travel from the blocked node through FansCash to its replacement */
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const migrate = (from, to, dots) => {
      if (still || !fly.animate) return;
      const a = box(from.el), c = box(core), b = box(to.el);
      for (let i = 0; i < dots; i++) {
        const dot = document.createElement("i");
        fly.appendChild(dot);
        const j = () => (Math.random() - .5) * 40;
        const at = (p) => `translate(${p.x + j()}px, ${p.y + j() * .5}px)`;
        dot.animate(
          [{ transform: at(a), opacity: 0 }, { opacity: 1, offset: .15 }, { transform: at(c), opacity: 1, offset: .5 }, { opacity: 1, offset: .85 }, { transform: at(b), opacity: 0 }],
          { duration: 950, delay: i * (640 / dots), easing: "cubic-bezier(.55,.05,.3,1)", fill: "both" }
        ).onfinish = () => dot.remove();
      }
    };

    /* the blocked slot is later refilled with a new spare */
    const refill = (node) => setTimeout(() => {
      const n = lanes[node.role].next++;
      node.order = n; node.name.textContent = ROLE[node.role].name(n);
      setState(node, "spare"); count();
    }, 6500);

    const attack = (node) => {
      if (busy || node.state === "dead" || node.state === "hit") return;
      busy = true; go.disabled = true;
      const was = node.state, r = ROLE[node.role];
      setState(node, "hit");
      root.classList.remove("swap"); root.classList.add("attack");
      say.textContent = `жалобы ${r.to}: это занимает часы или дни`;
      setTimeout(() => {
        setState(node, "dead"); banned++;
        root.classList.remove("attack");
        if (was === "live") {
          const next = lanes[node.role].list.filter((n) => n.state === "spare").sort((x, y) => x.order - y.order)[0];
          if (next) {
            setState(next, "live"); migrate(node, next, r.dots);
            void root.offsetWidth; root.classList.add("swap");
            say.textContent = r.done;
          } else say.textContent = "запас закончился: добавьте новый";
        } else say.textContent = "из запаса выбыл один, работающие не задеты";
        count(); refill(node);
        setTimeout(() => { busy = false; go.disabled = false; }, 900);
      }, 1700);
    };
    const hitNext = () => {
      if (busy) return;
      const node = lanes[ORDER[turn % ORDER.length]].list.find((n) => n.state === "live");
      turn++;
      if (node) attack(node);
    };
    const stop = () => { touched = true; clearInterval(timer); };
    go.addEventListener("click", () => { stop(); hitNext(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting; clearInterval(timer);
      if (visible && !touched && !still) {
        setTimeout(() => { if (visible && !touched) hitNext(); }, 900);
        timer = setInterval(hitNext, 4200);
      }
    }, { threshold: 0.2 }).observe(net);
  })();

  /* ---------- analytics: a new scenario screen becomes a funnel step ---------- */
  (function funnel() {
    const root = $("#fnx"); if (!root) return;
    onView(root, (v) => { if (v) setTimeout(() => root.classList.add("on"), reduce ? 0 : 700); }, { threshold: 0.5 });
  })();

  /* ---------- sales: apply the AI advice, roll it back ---------- */
  (function apply() {
    const root = $("#ap"); if (!root) return;
    const go = $("#apGo"), undo = $("#apUndo"), val = $("#apVal"), bar = $("#apBar"), note = $("#apNote");
    let v = 6.2;
    const to = (target, on) => {
      const from = v;
      root.classList.toggle("on", on);
      go.disabled = on; undo.disabled = !on;
      note.textContent = on ? "прогноз после изменения · откат в любой момент" : "сейчас";
      bar.style.width = (target / 20 * 100) + "%";
      tween(800, (k) => { v = from + (target - from) * k; val.textContent = fmt(v) + "%"; });
    };
    bar.style.width = (6.2 / 20 * 100) + "%";
    go.addEventListener("click", () => to(9.3, true));
    undo.addEventListener("click", () => to(6.2, false));
  })();

  /* ---------- CLIMAX: revenue race, FansCash vs a coded bot ---------- */
  (function race() {
    const root = $("#rc"); if (!root) return;
    const W = 1000, H = 380, PT = 34, PB = 26, N = 26, BAN = 12;
    const e = $("#rcE"), g = $("#rcG2"), ban = $("#rcBan");
    const ev = $("#rcEv"), gv = $("#rcGv");
    const P = { fc: $("#rcFc"), fca: $("#rcFcA"), old: $("#rcOld"), olda: $("#rcOldA") };
    const dot = $("#rcDot"), banLn = $("#rcBanLn"), banLbl = $("#rcBanLbl"), endFc = $("#rcEndFc"), endOld = $("#rcEndOld");
    const sFc = $("#rcSumFc"), sOld = $("#rcSumOld"), sD = $("#rcSumD"), grid = $("#rcGrid");
    let prog = reduce ? 1 : 0, shown = false;

    const model = () => {
      const E = +e.value, G = +g.value / 100, B = ban.classList.contains("on");
      const fc = [], old = [];
      for (let w = 0; w <= N; w++) {
        let a = Math.pow(1 + G, Math.floor(w * E / 4.33));
        if (B && w === BAN) a *= 0.985; // one minute offline: a notch, not a crash
        fc.push(a);
        let b = Math.pow(1 + G, Math.floor(w / 4.33));
        if (B && w >= BAN) {
          const t = w - BAN;
          b *= t >= 4 ? 0.8 : 0.1 + (0.8 - 0.1) * (t / 4);
        }
        old.push(b);
      }
      return { fc, old, E, G, B };
    };
    const x = (w) => (w / N) * W;
    let yMax = 2;
    const y = (v) => PT + (1 - v / yMax) * (H - PT - PB);
    const path = (arr, upto) => {
      const last = upto * N;
      const pts = [];
      for (let w = 0; w <= N; w++) {
        if (w > last) { const a = arr[w - 1], b = arr[w], f = last - (w - 1); pts.push([x(last), y(a + (b - a) * f)]); break; }
        pts.push([x(w), y(arr[w])]);
      }
      return pts;
    };
    const d = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = (pts) => pts.length ? d(pts) + ` L${pts[pts.length - 1][0].toFixed(1)} ${H - PB} L0 ${H - PB} Z` : "";

    const draw = () => {
      const m = model();
      yMax = Math.max(1.3, Math.max(...m.fc) * 1.1);
      grid.innerHTML = [0.5, 1, 1.5, 2, 2.5, 3].filter((v) => v < yMax).map((v) => `<line class="rc__gl" x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" />`).join("");
      grid.classList.add("rc__grid");
      const a = path(m.fc, prog), b = path(m.old, prog);
      P.fc.setAttribute("d", d(a)); P.fca.setAttribute("d", area(a));
      P.old.setAttribute("d", d(b)); P.olda.setAttribute("d", area(b));
      const lp = a[a.length - 1]; dot.setAttribute("cx", lp[0]); dot.setAttribute("cy", lp[1]);
      root.classList.toggle("noban", !m.B || prog * N < BAN);
      banLn.setAttribute("x1", x(BAN)); banLn.setAttribute("x2", x(BAN));
      banLbl.style.left = (BAN / N * 100) + "%";
      const show = prog >= 0.999;
      endFc.style.opacity = endOld.style.opacity = show ? 1 : 0;
      endFc.style.top = (y(m.fc[N]) / H * 100) + "%"; endOld.style.top = (y(m.old[N]) / H * 100) + "%";
      endFc.textContent = "×" + fmt(m.fc[N], 2); endOld.textContent = "×" + fmt(m.old[N], 2);
      const sum = (arr) => arr.slice(1).reduce((s, v) => s + v, 0) / N;
      const f = sum(m.fc), o = sum(m.old);
      sFc.textContent = "×" + fmt(f, 2); sOld.textContent = "×" + fmt(o, 2);
      sD.textContent = "+" + Math.round((f / o - 1) * 100) + "%";
      ev.textContent = m.E; gv.textContent = fmt(m.G * 100, m.G * 100 % 1 ? 1 : 0) + "%";
      [e, g].forEach((r) => r.style.setProperty("--f", ((r.value - r.min) / (r.max - r.min) * 100) + "%"));
    };
    [e, g].forEach((r) => r.addEventListener("input", draw));
    ban.addEventListener("click", () => { const on = !ban.classList.contains("on"); ban.classList.toggle("on", on); ban.setAttribute("aria-pressed", on); draw(); });
    draw();
    onView(root, (v) => {
      if (!v || shown || reduce) return;
      shown = true;
      tween(2600, (k) => { prog = k; draw(); });
    }, { threshold: 0.4 });
  })();
})();

} catch (e) { console.error(e); }
;
/* ctl.js */
try {
/* FansCash — control room: change the price, replace a blocked bot, switch off a payment service.
   Shows what every subscriber sees a minute later, and that started payments still go through. */
(() => {
  const root = document.getElementById("ctl"); if (!root) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const tween = (ms, step, done) => {
    if (reduce) { step(1); done && done(); return; }
    const t0 = performance.now();
    const f = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); step(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(f); else done && done(); };
    requestAnimationFrame(f);
  };
  const btn = (t, cls = "") => `<span class="lu__btn ${cls}">${t}</span>`;
  const kb = (arr) => `<div class="ctl__kb">${arr.map((x) => `<span>${x}</span>`).join("")}</div>`;

  const SRC = ["бот доступа", "бот доступа", "пост в&nbsp;привате", "пост в&nbsp;промо-канале"];
  const NEW = [
    `Бот канала переехал. Доступ сохранён до&nbsp;12&nbsp;янв.${btn("Открыть @club_2_bot")}`,
    `<span class="ctl__okm">✓ Оплата $15 получена. Доступ открыт</span>`,
    `📌 Бот канала переехал. Все доступы сохранены.${btn("Открыть @club_2_bot")}`,
    `📌 Купить доступ теперь можно здесь:${btn("Открыть @club_2_bot")}`,
  ];
  const OLD_PRICE = `Главный экран теперь ниже. Выбери тариф:${btn("1 месяц — <b>$12</b>")}`;
  const OLD_PAY = `Главный экран теперь ниже. Выбери способ оплаты:${kb(["Крипта", "Stars"])}`;
  const PAID = `<span class="ctl__okm">✓ Оплата картой получена. Доступ открыт</span>`;

  const SC = {
    price: {
      tab: "Изменить цену",
      panel: `<small class="sx__cap">сценарий · тарифы</small>
        <pre class="lu__code"><span><span class="c-k">offer</span> monthly {</span><span class="lu__line">    <span class="c-k">price</span> <span class="c-s" data-v>"$15"</span></span><span>}</span></pre>`,
      go: "Снизить цену до&nbsp;$12",
      back: "↺ Вернуть $15",
      phones: [
        ["@anna_k · сейчас в&nbsp;боте", `Выбери тариф:${btn("1 месяц — <b>$15</b>")}`],
        ["@max.ph · открыл тарифы", `Выбери тариф:${btn("1 месяц — <b>$15</b>")}`],
        ["@lera_22 · доступ закончился", `Продли доступ:${btn("1 месяц — <b>$15</b>")}`],
        ["@ivan_t · рассылка 3&nbsp;дня назад", `Скидка закончится завтра:${btn("Оплатить $15", "lu__btn--old")}`, true],
      ],
      async run(ph, say) {
        $("[data-v]").textContent = '"$12"';
        say("движок проверил сценарий и&nbsp;обновляет экраны");
        for (let i = 0; i < 3; i++) { await sleep(450 + i * 220); ph[i].classList.add("upd"); $(".lu__btn b", ph[i]).textContent = "$12"; }
        await oldButton(ph[3], OLD_PRICE);
        return "все видят $12, старая кнопка открыла актуальный экран";
      },
    },
    ban: {
      tab: "Бот заблокирован",
      panel: `<div class="ctl__alert"><i>!</i><span><b>@club_bot заблокирован Telegram</b>Подписчики пишут в&nbsp;поддержку</span></div>
        <label class="ctl__field"><small>Токен нового бота из&nbsp;@BotFather</small><span data-tok></span></label>`,
      go: "Подключить нового бота",
      back: "↺ Показать снова",
      phones: [
        ["@anna_k · в&nbsp;привате", `<span class="ctl__dead">@club_bot · бот недоступен</span>`],
        ["@max.ph · платит прямо сейчас", `Оплата $15<br /><small class="ctl__wait">⏳ ждёт подтверждения сети</small>`],
        ["@lera_22 · доступ до&nbsp;5&nbsp;дек.", `<span class="ctl__dead">@club_bot · бот недоступен</span>`],
        ["@ivan_t · хотел купить", `<span class="ctl__dead">@club_bot · бот недоступен</span>`],
      ],
      async run(ph, say) {
        const tok = $("[data-tok]"), T = "8143021977:AAHk3…Qz";
        for (let i = 1; i <= T.length; i++) { tok.textContent = T.slice(0, i); await sleep(28); }
        say("база Telegram&nbsp;ID переехала на&nbsp;@club_2_bot, бот доступа и&nbsp;канал рассылают ссылку");
        for (let i = 0; i < 4; i++) {
          await sleep(380 + i * 200);
          ph[i].classList.add("upd");
          $("small", ph[i]).innerHTML = $("small", ph[i]).innerHTML.split(" · ")[0] + " · " + SRC[i];
          $(".lu__m", ph[i]).innerHTML = NEW[i];
        }
        return "новый бот работает: ссылку прислали бот доступа и&nbsp;каналы, оплата, начатая до&nbsp;бана, прошла";
      },
    },
    pay: {
      tab: "Отключить способ оплаты",
      panel: `<ul class="ctl__methods"><li>Крипта <i>вкл</i></li><li>Telegram Stars <i>вкл</i></li><li data-m>Сервис карт <i>вкл</i></li></ul>
        <div class="ctl__warn" data-warn><b>⚠ У&nbsp;3&nbsp;подписчиков начаты оплаты через «Сервис карт»</b>Если удалить сервис сейчас, они не&nbsp;получат доступ.<div class="ctl__wb"><span data-hide>Скрыть для новых оплат</span><span>Отмена</span></div></div>`,
      go: "Отключить «Сервис карт»",
      back: "↺ Показать снова",
      phones: [
        ["@anna_k · новый подписчик", `Выбери способ оплаты:${kb(["Крипта", "Карта", "Stars"])}`],
        ["@max.ph · платит картой", `Оплата картой $15<br /><small class="ctl__wait">⏳ ждёт подтверждения сервиса</small>`],
        ["@lera_22 · рассылка вчера", `Продли доступ:${btn("Оплатить картой", "lu__btn--old")}`, true],
        ["@ivan_t · доступ до&nbsp;5&nbsp;дек.", `✓ Доступ активен до&nbsp;5&nbsp;дек.`],
      ],
      async run(ph, say) {
        const warn = $("[data-warn]"), hide = $("[data-hide]"), m = $("[data-m]");
        warn.classList.add("on");
        say("бот предупреждает: удаление сорвёт начатые оплаты");
        await sleep(1500);
        hide.classList.add("tap");
        await sleep(400);
        warn.classList.remove("on"); m.classList.add("off"); $("i", m).textContent = "скрыт";
        say("сервис скрыт для новых оплат, начатые завершаются");
        await sleep(400);
        ph[0].classList.add("upd"); $(".lu__m", ph[0]).innerHTML = `Выбери способ оплаты:${kb(["Крипта", "Stars"])}`;
        await sleep(500);
        ph[1].classList.add("upd"); $(".lu__m", ph[1]).innerHTML = PAID;
        await oldButton(ph[2], OLD_PAY);
        ph[3].classList.add("calm");
        return "новые оплаты идут через крипту и&nbsp;Stars, начатые завершились";
      },
    },
  };

  async function oldButton(ph, html) {
    await sleep(600);
    $(".lu__btn--old", ph).classList.add("tap");
    await sleep(450);
    ph.classList.add("toast");
    await sleep(1100);
    ph.classList.remove("toast");
    const n = document.createElement("div"); n.className = "lu__m lu__m--new"; n.innerHTML = html;
    ph.appendChild(n); ph.classList.add("moved", "upd");
  }

  root.classList.add("lu");
  root.innerHTML = `
    <div class="ctl__tabs" role="tablist" aria-label="Что изменить">${Object.entries(SC).map(([k, s], i) => `<button type="button" role="tab" data-k="${k}"${i ? "" : ' class="on"'}>${s.tab}</button>`).join("")}</div>
    <div class="lu__body">
      <div class="lu__ctl">
        <div class="ctl__panel"></div>
        <button type="button" class="lu__go"></button>
        <div class="lu__clock"><b>0:00</b><span>изменение ещё не&nbsp;опубликовано</span></div>
        <div class="lu__bar"><i></i></div>
        <small class="lu__cnt"><b>0</b> из&nbsp;964 подписчиков видят изменение</small>
      </div>
      <div class="lu__stage" aria-hidden="true"><div class="lu__phones lu__live"></div></div>
    </div>`;
  const tabs = $$(".ctl__tabs button"), panel = $(".ctl__panel"), go = $(".lu__go"), phones = $(".lu__live");
  const clock = $(".lu__clock b"), sayEl = $(".lu__clock span"), bar = $(".lu__bar i"), cnt = $(".lu__cnt b");
  let cur = "price", state = "idle", run = 0;
  const say = (t) => (sayEl.innerHTML = t);

  const phoneHtml = ([who, html, old], extra = "", cls = "") => `<div class="lu__ph${old ? " lu__ph--old" : ""}${cls}"><small>${who}</small><div class="lu__m">${html}</div>${extra}</div>`;
  const toast = '<div class="lu__toast">Этот вариант больше недоступен</div>';
  // Hidden copies of every scenario's last frame share the grid cell with the live phones: the block
  // keeps the height of the tallest one, so nothing below it moves while the demo plays.
  const END = [
    SC.price.phones.map(([w, h, o]) => (o ? [w, h, o, OLD_PRICE] : [w, h.replace("$15", "$12")])),
    SC.ban.phones.map(([w], i) => [w.split(" · ")[0] + " · " + SRC[i], NEW[i]]),
    SC.pay.phones.map(([w, h, o], i) => [w, i === 0 ? `Выбери способ оплаты:${kb(["Крипта", "Stars"])}` : i === 1 ? PAID : h, o, o ? OLD_PAY : ""]),
  ];
  phones.insertAdjacentHTML("beforebegin", END.map((list) => `<div class="lu__phones lu__ghost" inert>${
    list.map(([w, h, o, n]) => phoneHtml([w, h, o], n ? `<div class="lu__m lu__m--new">${n}</div>` : "", n ? " moved" : "")).join("")}</div>`).join(""));

  const load = (k) => {
    run++; cur = k; state = "idle";
    const s = SC[k];
    tabs.forEach((t) => { const on = t.dataset.k === k; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); });
    root.classList.remove("on", "run");
    panel.innerHTML = s.panel;
    phones.innerHTML = s.phones.map((p) => phoneHtml(p, p[2] ? toast : "")).join("");
    go.innerHTML = s.go; go.disabled = false;
    clock.textContent = "0:00"; bar.style.width = "0%"; cnt.textContent = "0";
    say("изменение ещё не&nbsp;опубликовано");
  };
  const fire = async () => {
    if (state === "run") return;
    if (state === "done") { load(cur); return; }
    const id = run, s = SC[cur];
    state = "run"; go.disabled = true; root.classList.add("on", "run");
    const SEC = cur === "ban" ? 58 : 47;
    tween(3400, (k) => {
      if (id !== run) return;
      clock.textContent = `0:${String(Math.round(SEC * k)).padStart(2, "0")}`;
      bar.style.width = k * 100 + "%";
      cnt.textContent = Math.round(964 * k).toLocaleString("ru-RU");
    });
    const msg = await s.run($$(".lu__ph", phones), (t) => { if (id === run) say(t); });
    if (id !== run) return;
    root.classList.remove("run");
    say(msg); go.innerHTML = s.back; go.disabled = false; state = "done";
  };
  tabs.forEach((t) => t.addEventListener("click", () => { load(t.dataset.k); setTimeout(fire, 350); }));
  go.addEventListener("click", fire);
  load("price");
  let played = false;
  new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting && !played) { played = true; setTimeout(fire, reduce ? 0 : 800); } }), { threshold: 0.4 }).observe(root);
})();

} catch (e) { console.error(e); }
;
/* loop.js */
try {
/* FansCash — the loop: pick a pain on the hub, "what else hurts" at the end of every page,
   progress through the five topics (remembered in this browser only). */
(() => {
  const PAGES = [
    { k: "pay", href: "oplata.html", t: "Деньги", pain: "Холды, отказы карт, сбои провайдеров", sol: "Каждая оплата доходит до&nbsp;вас", c: "185,150,255" },
    { k: "shield", href: "zashita.html", t: "Безопасность", pain: "Канал и&nbsp;бота сносят жалобами", sol: "Запасной бот за&nbsp;секунду, база подписчиков цела", c: "185,150,255" },
    { k: "grow", href: "rost.html", t: "Маркетинг", pain: "Непонятно, какая реклама окупилась", sol: "Видно, сколько денег принесла каждая ссылка", c: "185,150,255" },
    { k: "sales", href: "prodazhi.html", t: "Продажи и&nbsp;удержание", pain: "Смотрят цену и&nbsp;уходят, не&nbsp;продлевают", sol: "Видно, где уходят, и&nbsp;бот возвращает их", c: "185,150,255" },
    { k: "bot", href: "vozmozhnosti.html", t: "Возможности бота", pain: "Нужна своя механика, а&nbsp;бот её&nbsp;не&nbsp;умеет", sol: "Вы&nbsp;управляете ботом полностью", c: "185,150,255" },
  ];
  const NEXT = {
    pay: ["sales", "shield", "grow", "bot"],
    shield: ["pay", "sales", "bot", "grow"],
    grow: ["sales", "bot", "pay", "shield"],
    sales: ["bot", "grow", "pay", "shield"],
    bot: ["shield", "pay", "sales", "grow"],
    index: ["pay", "shield", "grow", "sales", "bot"],
  };
  const cur = document.body.dataset.page || "index";
  const KEY = "fc_seen";
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { seen = []; }
  if (cur !== "index" && !seen.includes(cur)) {
    seen.push(cur);
    try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) { /* private mode: progress just isn't kept */ }
  }

  const grid = document.getElementById("nxGrid");
  if (grid) {
    const order = NEXT[cur] || NEXT.index;
    grid.innerHTML = order.map((k, i) => {
      const p = PAGES.find((x) => x.k === k);
      const done = seen.includes(k);
      const lead = cur !== "index" && i === 0;
      return `<a class="nxc reveal${lead ? " nxc--lead" : ""}${done ? " is-done" : ""}" href="${p.href}" style="--c:${p.c}">
        <i class="pa pa--${k} pa--s" aria-hidden="true"></i>
        <span class="nxc__t">${p.t}${done ? '<em class="nxc__ok">✓ изучено</em>' : ""}</span>
        <span class="nxc__pain">${p.pain}</span>
        <b class="nxc__sol">${p.sol}</b>
        <span class="nxc__go">${lead ? "Дальше" : "Открыть"} <span>→</span></span>
      </a>`;
    }).join("");
    // reveal: main.js observes .reveal at load; these were added later, so show them on view here
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
    grid.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = Math.min(i * 80, 320) + "ms"; io.observe(el); });
  }

  const prog = document.getElementById("nxProg");
  if (prog) {
    const n = PAGES.filter((p) => seen.includes(p.k)).length;
    const dots = PAGES.map((p) => `<a href="${p.href}" class="${seen.includes(p.k) ? "on" : ""}${p.k === cur ? " cur" : ""}" style="--c:${p.c}" title="${p.t.replace(/&nbsp;/g, " ")}"></a>`).join("");
    const all = n === PAGES.length;
    prog.innerHTML = `<div class="nx__dots">${dots}</div><span>${all ? "Вы&nbsp;изучили все пять тем." : n ? `Изучено ${n} из&nbsp;5&nbsp;тем` : "Пять тем. Начните с&nbsp;той, что болит сильнее"}</span>${all ? '<a class="btn btn--neon btn--sm" href="#start">Подключить FansCash <span class="arr">→</span></a>' : ""}`;
  }
})();

} catch (e) { console.error(e); }
;
/* vs.js */
try {
/* FansCash — "your own mechanic": a typical service (ticket → wait for its developers)
   against FansCash (the assistant adds a few lines to your scenario → publish in a minute). */
(() => {
  const root = document.getElementById("cmx"); if (!root) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const $ = (s, r = root) => r.querySelector(s);
  const k = (t) => `<span class="c-k">${t}</span>`, s = (t) => `<span class="c-s">${t}</span>`, n = (t) => `<span class="c-n">${t}</span>`;

  const T = {
    winback: {
      chip: "Вернуть ушедших скидкой",
      ask: "Хочу, чтобы тем, кто не&nbsp;продлил доступ, через 3&nbsp;дня приходила скидка 20%",
      code: [
        `${k("notification")} winback {`,
        `    ${k("when")} scope.expired`,
        `    ${k("when")} now &gt;= scope.ends_at + ${n("3 days")}`,
        `    ${k("once per")} scope.ends_at`,
        `    ${k("text")} winback(discount = ${n("20%")})`,
        `    ${k("button")} come_back -&gt; ${k("goto")} offer_winback`,
        `}`,
      ],
      chat: `<b>Скучаем по&nbsp;тебе</b>Вернись со&nbsp;скидкой 20%: $12 вместо 15.<span class="cm__kb">Вернуться за&nbsp;$12</span>`,
    },
    ads: {
      chip: "Своя цена для рекламы",
      ask: "Подписчикам из&nbsp;рекламы в&nbsp;@night_city нужна цена $12 вместо 15",
      code: [
        `${k("offer")} monthly_ads {`,
        `    ${k("when")} user.source == ${s('"night_city"')}`,
        `    ${k("price")} ${s('"$12"')}`,
        `    ${k("replaces")} monthly`,
        `}`,
      ],
      chat: `Выбери тариф:<span class="cm__kb">1 месяц — $12</span>`,
    },
    survey: {
      chip: "Спросить, почему ушли",
      ask: "Хочу спрашивать тех, кто не&nbsp;продлил, почему они ушли",
      code: [
        `${k("interaction")} churn_reason {`,
        `    ${k("when")} scope.expired`,
        `    ${k("once per")} scope.ends_at`,
        `    ${k("ask")} reason ${s('"Почему не продлил?"')}`,
        `        ${k("options")} price, content, other`,
        `}`,
      ],
      chat: `Почему не&nbsp;продлил?<span class="cm__kb cm__kb--3"><i>Дорого</i><i>Контент</i><i>Другое</i></span>`,
    },
  };

  // The chat fills up line by line. Hidden copies of every finished dialogue sit in the same grid cell,
  // so the lane is as tall as the longest one from the start and the page below never moves.
  const SUPPORT = "<small>Поддержка</small>Спасибо! Передали задачу разработчикам. Сообщим, когда она появится в&nbsp;плане.";
  const CHECK = "✓ Движок проверил сценарий: ошибок нет";
  const aiHtml = (t, code) => `<small>Ассистент FansCash</small>Добавил в&nbsp;сценарий ${t.code.length}&nbsp;строк:<pre class="cm__code">${code}</pre>`;
  const subHtml = (t) => `<small>так видит подписчик</small>${t.chat}`;
  const bubble = (cls, html) => `<div class="cm__m ${cls}">${html}</div>`;
  const ghosts = (lane) => Object.values(T).map((t) => `<div class="cm__ghost" aria-hidden="true" inert>${
    bubble("cm__m--me", t.ask) + (lane === "old" ? bubble("", SUPPORT)
      : bubble("cm__m--ai", aiHtml(t, t.code.map((l) => `<span class="d-add">${l}</span>`).join(""))) +
        bubble("cm__m--chk", CHECK) + bubble("cm__m--btn", "Применить") + bubble("cm__m--sub", subHtml(t)))}</div>`).join("");

  root.innerHTML = `
    <div class="cm__chips" role="tablist" aria-label="Задача">${Object.entries(T).map(([key, t], i) => `<button type="button" role="tab" data-k="${key}"${i ? "" : ' class="on"'}>${t.chip}</button>`).join("")}</div>
    <div class="cm__lanes">
      <div class="cm__lane cm__lane--old">
        <div class="cm__top"><b>Обычный сервис</b><small>функции добавляет команда сервиса</small></div>
        <div class="cm__msgs"><div class="cm__stack">${ghosts("old")}<div class="cm__live" data-old></div></div></div>
        <div class="cm__foot"><span class="cm__days"><b data-days>0</b> <span data-dw>дней</span></span><span class="cm__st cm__st--wait">ждёт разработки</span></div>
      </div>
      <div class="cm__lane cm__lane--fc">
        <div class="cm__top"><b>FansCash</b><small>сценарий бота принадлежит вам</small></div>
        <div class="cm__msgs"><div class="cm__stack">${ghosts("fc")}<div class="cm__live" data-fc></div></div></div>
        <div class="cm__foot"><span class="cm__days"><b data-time>0:00</b> до&nbsp;публикации</span><span class="cm__st" data-st>пишете задачу</span></div>
      </div>
    </div>`;

  const old = $("[data-old]"), fc = $("[data-fc]"), days = $("[data-days]"), dw = $("[data-dw]"), time = $("[data-time]"), st = $("[data-st]");
  const chips = [...root.querySelectorAll(".cm__chips button")];
  const plural = (x) => (x % 10 === 1 && x % 100 !== 11 ? "день" : x % 10 >= 2 && x % 10 <= 4 && (x % 100 < 10 || x % 100 >= 20) ? "дня" : "дней");
  const msg = (box, cls, html) => { const d = document.createElement("div"); d.className = "cm__m " + cls; d.innerHTML = html; box.appendChild(d); return d; };
  let run = 0, cur = "winback", dayTimer = null;

  const play = async (key) => {
    const id = ++run, t = T[key]; cur = key;
    chips.forEach((c) => { const on = c.dataset.k === key; c.classList.toggle("on", on); c.setAttribute("aria-selected", on); });
    old.innerHTML = fc.innerHTML = ""; root.classList.remove("done");
    clearInterval(dayTimer); days.textContent = "0"; dw.textContent = "дней"; time.textContent = "0:00"; st.textContent = "пишете задачу"; st.className = "cm__st";
    const alive = () => id === run;

    msg(old, "cm__m--me", t.ask);
    msg(fc, "cm__m--me", t.ask);
    await sleep(900); if (!alive()) return;
    msg(old, "", SUPPORT);
    let d = 0;
    dayTimer = setInterval(() => { if (!alive()) return clearInterval(dayTimer); d = Math.min(d + 1, 30); days.textContent = d + (d === 30 ? "+" : ""); dw.textContent = plural(d); if (d === 30) clearInterval(dayTimer); }, reduce ? 0 : 160);

    st.textContent = "ассистент пишет код"; st.className = "cm__st cm__st--run";
    const a = msg(fc, "cm__m--ai", aiHtml(t, ""));
    const pre = $(".cm__code", a);
    for (const line of t.code) { await sleep(230); if (!alive()) return; const l = document.createElement("span"); l.className = "d-add"; l.innerHTML = line; pre.appendChild(l); }
    await sleep(400); if (!alive()) return;
    msg(fc, "cm__m--chk", CHECK);
    const ap = msg(fc, "cm__m--btn", "Применить");
    await sleep(700); if (!alive()) return;
    ap.classList.add("tap");
    st.textContent = "публикация";
    const t0 = performance.now();
    await new Promise((res) => {
      const f = (now) => { if (!alive()) return res(); const kk = Math.min(1, Math.max(0, (now - t0) / (reduce ? 1 : 1300))); time.textContent = "0:" + String(Math.round(47 * kk)).padStart(2, "0"); kk < 1 ? requestAnimationFrame(f) : res(); };
      requestAnimationFrame(f);
    });
    if (!alive()) return;
    msg(fc, "cm__m--sub", subHtml(t));
    st.textContent = "видят все подписчики"; st.className = "cm__st cm__st--ok";
    root.classList.add("done");
  };

  chips.forEach((c) => c.addEventListener("click", () => play(c.dataset.k)));
  let started = false;
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !started) { started = true; o.disconnect(); setTimeout(() => play(cur), reduce ? 0 : 500); } }, { threshold: 0.35 }).observe(root);
})();

} catch (e) { console.error(e); }
;
/* home.js */
try {
/* FansCash — hub: "what can't your bot do" in the hero, the cost-of-downtime calculator,
   the revenue formula, the channel network. The calculator numbers stay in this browser
   (localStorage) and feed the line in the final CTA on every page. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = "fc_calc2";
  const fmt = (x) => (x >= 100 ? Math.round(x) : Math.round(x * 100) / 100).toLocaleString("ru-RU");
  const dayWord = (x) => (x % 10 === 1 && x % 100 !== 11 ? "день" : x % 10 >= 2 && x % 10 <= 4 && (x % 100 < 10 || x % 100 >= 20) ? "дня" : "дней");
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify({ ...(load() || {}), ...v })); } catch (e) { /* private mode */ } };

  /* ---------- hero: what can't your bot do ---------- */
  (function ask() {
    const form = $("#ask"), chipsBox = $("#askChips"), input = $("#askIn"), hcy = $("#hcy");
    if (!form || !hcy) return;
    const k = (t) => `<span class="c-k">${t}</span>`, s = (t) => `<span class="c-s">${t}</span>`, n = (t) => `<span class="c-n">${t}</span>`;
    const T = [
      { chip: "Стрим тем, кто платит полгода", task: "Стрим тем, кто платит 6&nbsp;месяцев подряд",
        code: [`${k("text")} vip_bonus ${k("if")} months_paid &gt;= ${n("6")}`, `${k("button")} open_stream -&gt; url(links.stream)`],
        chat: [["bot", '<b>Полгода с&nbsp;тобой 🔥</b><br />Открываю закрытый стрим<div class="kb"><span class="kb--new">Смотреть стрим</span></div>']] },
      { chip: "Пробный день за $1", task: "Новичкам&nbsp;— сутки в&nbsp;привате за&nbsp;$1",
        code: [`${k("offer")} trial ${k("if")} count(payments) == ${n("0")} {`, `    ${k("price")} ${s('"$1"')}  ${k("period")} ${n("1 day")}`, `}`],
        chat: [["bot", 'Выбери тариф:<div class="kb"><span class="kb--new">Сутки — $1</span><span>1 месяц — $15</span></div>']] },
      { chip: "Друг оплатил — +7 дней", task: "Подписчик привёл друга, друг оплатил&nbsp;— +7&nbsp;дней доступа",
        code: [`${k("when")} referral.paid`, `    -&gt; ${k("call")} grant_days(${n("7")})`],
        chat: [["ok", "Твой друг оплатил доступ 💜 +7 дней к&nbsp;подписке"]] },
      { chip: "Пауза без потери дней", task: "Пауза в&nbsp;подписке, оплаченные дни не&nbsp;сгорают",
        code: [`${k("button")} pause -&gt; ${k("call")} pause_access`, `${k("text")} paid_days_saved(days)`],
        chat: [["bot", 'Доступ на&nbsp;паузе. <b>Сохранено 18&nbsp;дней</b><div class="kb"><span class="kb--new">Вернуться</span></div>']] },
    ];
    chipsBox.innerHTML = T.map((t, i) => `<button type="button" data-i="${i}">${t.chip}</button>`).join("");

    const layer = document.createElement("div");
    layer.className = "hcy__ask"; layer.setAttribute("aria-live", "polite");
    hcy.appendChild(layer);

    // the hero chat loop (main.js) keeps writing into the node it holds; we swap in a fresh one
    let chat = null;
    const takeChat = () => {
      if (chat) return chat;
      const old = $("#chat"); if (!old) return null;
      chat = old.cloneNode(true); old.replaceWith(chat); return chat;
    };
    const say = (cls, html) => { const c = takeChat(); if (!c) return; const d = document.createElement("div"); d.className = "msg " + cls; d.innerHTML = html; c.appendChild(d); while (c.children.length > 5) c.firstChild.remove(); };
    const typing = async (ms) => { const c = takeChat(); if (!c) return; const d = document.createElement("div"); d.className = "msg bot typing"; d.innerHTML = "<i></i><i></i><i></i>"; c.appendChild(d); await sleep(ms); d.remove(); };

    let run = 0;
    const play = async (t, free) => {
      const id = ++run, alive = () => id === run;
      $$("button", chipsBox).forEach((b) => b.classList.toggle("on", !free && T[b.dataset.i] === t));
      hcy.classList.add("asking");
      const task = free ? free : t.task;
      layer.innerHTML = `<small>Задача</small><p class="hcy__task">${task}</p><pre class="hcy__diff"></pre><div class="hcy__res"></div>`;
      const pre = $(".hcy__diff", layer), res = $(".hcy__res", layer);
      if (free) {
        pre.remove();
        await sleep(500); if (!alive()) return;
        res.innerHTML = `<span class="hcy__ok">Такую механику ассистент FansCash допишет в&nbsp;сценарий вашего бота</span><a class="hcy__go" href="https://t.me/FansCash?direct" target="_blank" rel="noopener">Описать задачу ассистенту →</a>`;
        return;
      }
      for (const line of t.code) { await sleep(260); if (!alive()) return; const l = document.createElement("span"); l.className = "d-add"; l.innerHTML = "+ " + line; pre.appendChild(l); }
      await sleep(380); if (!alive()) return;
      res.innerHTML = `<span class="hcy__ok">✓ сценарий проверен · опубликован</span>`;
      await typing(650); if (!alive()) return;
      t.chat.forEach(([cls, html]) => say(cls, html));
      await sleep(400); if (!alive()) return;
      res.insertAdjacentHTML("beforeend", `<span class="hcy__all">видят все подписчики · откат одной кнопкой</span>`);
    };

    // on narrow screens the bot sits below the form: bring it into view
    const reveal = () => { if (innerWidth < 900) $("#stage")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); };
    chipsBox.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; input.value = ""; reveal(); play(T[b.dataset.i]); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim(); if (!v) { play(T[0]); return; }
      const safe = v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      play(null, safe);
    });
  })();

  /* ---------- cost of a day ---------- */
  (function calc() {
    const box = $("#calcBox"); if (!box) return;
    const inputs = $$("input[type=range]", box);
    const saved = load();
    if (saved) inputs.forEach((i) => { if (saved[i.dataset.k] != null) i.value = saved[i.dataset.k]; });
    const out = (k) => $(`[data-o="${k}"]`, box);
    const tween = new Map();
    const setNum = (el, to) => {
      const cur = el.hasAttribute("data-cur") ? "$" : "";
      if (reduce) { el.textContent = cur + fmt(to); return; }
      const from = tween.get(el) ?? to; tween.set(el, to);
      const t0 = performance.now();
      const f = (now) => { const p = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - p, 3); el.textContent = cur + fmt(from + (to - from) * e); if (p < 1 && tween.get(el) === to) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    const upd = (user) => {
      const v = Object.fromEntries(inputs.map((i) => [i.dataset.k, +i.value]));
      inputs.forEach((i) => {
        $(`[data-v="${i.dataset.k}"]`, box).textContent = (+i.value).toLocaleString("ru-RU");
        i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min)) * 100 + "%");
      });
      const day = (v.subs * v.price) / 30;
      setNum(out("day"), day);
      setNum(out("lost"), day * v.days);
      setNum(out("lostFc"), day / 1440);
      setNum(out("adsY"), v.ads * v.adp * 12);
      out("daysT").textContent = `${v.days} ${dayWord(v.days)}`;
      out("barBad").style.width = "100%";
      out("barOk").style.width = Math.max(0.6, (1 / (1440 * v.days)) * 100) + "%";
      if (user !== true) return; // only numbers the reader set themselves reach the CTA
      save(v);
      document.dispatchEvent(new CustomEvent("fc:calc", { detail: v }));
    };
    inputs.forEach((i) => i.addEventListener("input", () => upd(true)));
    upd(false);
  })();

  /* ---------- revenue formula: highlight the factor of the row in view / under the pointer ---------- */
  (function formula() {
    const fml = $("#fml"); if (!fml) return;
    const rows = $$(".probs__list > li[data-m]");
    const mark = (m) => $$("span[data-m]", fml).forEach((s) => s.classList.toggle("on", s.dataset.m === m));
    rows.forEach((r) => {
      r.addEventListener("pointerenter", () => mark(r.dataset.m));
      r.addEventListener("focusin", () => mark(r.dataset.m));
    });
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) mark(e.target.dataset.m); }), { rootMargin: "-45% 0px -45% 0px" });
    rows.forEach((r) => io.observe(r));
  })();

  /* ---------- channel network ---------- */
  (function net() {
    const box = $("#netBox"); if (!box) return;
    const svg = $("#netSvg", box), NS = "http://www.w3.org/2000/svg";
    // you, the partner, other channels; "fc" = connected to FansCash
    const nodes = [
      { x: 210, y: 190, r: 20, t: "вы", me: 1 }, { x: 330, y: 110, r: 15, t: "@lina", partner: 1 },
      { x: 90, y: 90, r: 9, fc: 1 }, { x: 70, y: 230, r: 11, fc: 1 }, { x: 150, y: 320, r: 8, fc: 1 }, { x: 300, y: 300, r: 10, fc: 1 },
      { x: 370, y: 230, r: 8, fc: 1 }, { x: 200, y: 60, r: 9, fc: 1 }, { x: 40, y: 150, r: 6 }, { x: 260, y: 360, r: 6 }, { x: 395, y: 40, r: 6 }, { x: 30, y: 330, r: 6 },
    ];
    const el = (name, attrs) => { const e = document.createElementNS(NS, name); for (const a in attrs) e.setAttribute(a, attrs[a]); svg.appendChild(e); return e; };
    const me = nodes[0];
    const links = nodes.slice(1).filter((n) => n.fc || n.partner).map((n) => {
      const l = el("line", { x1: me.x, y1: me.y, x2: n.x, y2: n.y, class: "net__ln" + (n.partner ? " net__ln--p" : "") });
      return { l, n };
    });
    nodes.forEach((n, i) => {
      const g = el("g", { class: "net__n" + (n.me ? " net__n--me" : n.partner ? " net__n--p" : n.fc ? " net__n--fc" : "") });
      g.appendChild(Object.assign(document.createElementNS(NS, "circle"), {})).setAttribute("r", n.r);
      g.firstChild.setAttribute("cx", n.x); g.firstChild.setAttribute("cy", n.y);
      if (n.t) { const tx = document.createElementNS(NS, "text"); tx.setAttribute("x", n.x); tx.setAttribute("y", n.y + n.r + 16); tx.textContent = n.t; g.appendChild(tx); }
      g.style.setProperty("--d", i * 60 + "ms");
      svg.appendChild(g);
    });
    const btns = $$(".net__sw button", box), vals = $$("[data-on]", box);
    const set = (s) => {
      box.dataset.s = s;
      btns.forEach((b) => { const on = b.dataset.s === s; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      vals.forEach((v) => { v.innerHTML = v.dataset[s]; });
    };
    btns.forEach((b) => b.addEventListener("click", () => set(b.dataset.s)));
    set("on");
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { box.classList.add("live"); o.disconnect(); } }, { threshold: 0.3 }).observe(box);
  })();

  /* ---------- final CTA: the reader's own downtime number ---------- */
  (function cta() {
    const line = $("[data-fc-cta]"); if (!line) return;
    const show = (v) => {
      if (!v || !v.subs || !v.price || !v.days) return;
      const lost = (v.subs * v.price / 30) * v.days;
      $("[data-c=days]", line).textContent = `${v.days} ${dayWord(v.days)}`;
      $("[data-c=lost]", line).textContent = fmt(lost);
      $("[data-c-wrap]", line).hidden = false;
      $("[data-c-empty]", line).hidden = true;
    };
    show(load());
    document.addEventListener("fc:calc", (e) => show(e.detail));
  })();
})();

} catch (e) { console.error(e); }
;
/* waitlist.js */
try {
/* FansCash — лист ожидания. Открывается по любой кнопке «Подключить» на всех страницах.
   Стили: waitlist.css. */
(() => {
  const CHANNEL = "https://t.me/FansCash";

  const root = document.documentElement;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TRIGGERS = 'a[href="#start"], .cta a.btn--xl, [data-waitlist]';

  let dlg, cta, opener, closing = 0;

  const html = () => `
  <div class="wl__panel" data-lenis-prevent>
    <i class="wl__edge" aria-hidden="true"></i>
    <div class="wl__body">
      <i class="wl__light" aria-hidden="true"></i>
      <button type="button" class="wl__x" aria-label="Закрыть"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>

      <div class="wl__crest wl__in" style="--i:0" aria-hidden="true">
        <i class="wl__orb wl__orb--1"><b></b></i><i class="wl__orb wl__orb--2"><b></b></i>
        <img src="assets/logo-mark.webp" alt="" width="46" height="37" />
      </div>
      <p class="wl__tag wl__in" style="--i:1"><i></i>Идёт тестирование</p>
      <h2 class="wl__title wl__in" style="--i:2" id="wlTitle">FansCash ещё <span>не&nbsp;вышел в&nbsp;релиз</span></h2>
      <p class="wl__lead wl__in" style="--i:3" id="wlLead">Сейчас сервис тестируют первые пользователи. Чтобы встать в&nbsp;лист ожидания, подпишитесь на&nbsp;наш Telegram-канал.</p>

      <ol class="wl__path wl__in" style="--i:4">
        <li class="is-now"><i></i><b>Сейчас</b><span>Тестируют первые пользователи</span></li>
        <li class="is-you"><i></i><b>Ваш шаг</b><span>Подписка на&nbsp;канал</span></li>
        <li><i></i><b>Дальше</b><span>Обновления в&nbsp;канале</span></li>
      </ol>

      <div class="wl__in" style="--i:5">
        <a class="wl__go" href="${CHANNEL}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.2 4.3 2.9 11.4c-.9.35-.86 1.62.05 1.9l4.6 1.45 1.75 5.4c.24.74 1.18.95 1.7.37l2.55-2.8 4.6 3.4c.62.46 1.5.12 1.66-.63l3-14.8c.18-.9-.7-1.7-1.61-1.39ZM9.9 14.5l-.4 3.7-1.3-4.1 10-6.4-8.3 6.8Z"/></svg>
          <span>Подписаться</span>
        </a>
        <p class="wl__hint">Заполнять ничего не&nbsp;нужно.</p>
      </div>
    </div>
  </div>`;

  const build = () => {
    dlg = document.createElement("dialog");
    dlg.className = "wl";
    dlg.setAttribute("aria-labelledby", "wlTitle");
    dlg.setAttribute("aria-describedby", "wlLead");
    dlg.innerHTML = html();
    document.body.appendChild(dlg);

    const $ = (s) => dlg.querySelector(s);
    cta = $(".wl__go");

    $(".wl__x").addEventListener("click", () => close());
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    // клик мимо панели; нажатие тоже должно начаться мимо, иначе выделение текста закрывает окно
    let downOut = false;
    dlg.addEventListener("pointerdown", (e) => (downOut = e.target === dlg));
    dlg.addEventListener("click", (e) => { if (downOut && e.target === dlg) close(); });

    if (fine && !reduce) {
      const body = $(".wl__body"), light = $(".wl__light");
      let raf = 0, x = 0, y = 0;
      body.addEventListener("pointermove", (e) => {
        x = e.clientX; y = e.clientY;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = body.getBoundingClientRect();
          light.style.transform = `translate3d(${x - r.left}px,${y - r.top}px,0)`;
          light.style.opacity = 1;
        });
      });
      body.addEventListener("pointerleave", () => (light.style.opacity = 0));
    }
  };

  const open = (e, from) => {
    if (!dlg) build();
    clearTimeout(closing);
    opener = from || document.activeElement;
    if (!dlg.open) {
      // окно вырастает из точки клика
      const px = e && e.clientX ? e.clientX - innerWidth / 2 : 0;
      const py = e && e.clientY ? e.clientY - innerHeight / 2 : 80;
      dlg.style.setProperty("--ox", (px * 0.22).toFixed(0) + "px");
      dlg.style.setProperty("--oy", (py * 0.22).toFixed(0) + "px");
      if (typeof dlg.showModal !== "function") { window.open(CHANNEL, "_blank", "noopener"); return; }
      dlg.showModal();
    }
    root.classList.add("wl-open");
    if (window.fcLenis) window.fcLenis.stop();
    void dlg.offsetWidth;
    dlg.classList.add("is-in");
    (fine ? cta : dlg.querySelector(".wl__x")).focus({ preventScroll: true });
  };

  const close = () => {
    if (!dlg || !dlg.open) return;
    dlg.classList.remove("is-in");
    closing = setTimeout(() => {
      dlg.close();
      root.classList.remove("wl-open");
      if (window.fcLenis) window.fcLenis.start();
      if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
    }, reduce ? 0 : 320);
    if (location.hash === "#waitlist") history.replaceState(null, "", location.pathname + location.search);
  };

  /* capture + stopPropagation: срабатывает раньше плавной прокрутки к #start (main.js) */
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest(TRIGGERS);
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    const nav = document.getElementById("nav"), burger = nav && nav.querySelector(".nav__burger");
    const fromMenu = nav && nav.classList.contains("is-open") && nav.contains(a);
    if (fromMenu) {
      nav.classList.remove("is-open");
      if (burger) { burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Открыть меню"); }
    }
    open(e, fromMenu ? burger : a);
  }, true);

  /* прямая ссылка на окно: любая-страница.html#waitlist */
  const byHash = () => { if (location.hash === "#waitlist") open(); };
  addEventListener("hashchange", byHash);
  byHash();
})();

} catch (e) { console.error(e); }
;
/* nav.js */
try {
/* Мобильная навигация: на планшетах и телефонах (до 1020px) разделы прячутся в меню-кнопку.
   Без JS шапка остаётся с логотипом и кнопкой «Подключить»; меню появляется только с JS.
   Кнопка и пункт «Подключить» в меню создаются здесь, поэтому разметку страниц не трогаем. */
(function () {
  var nav = document.getElementById("nav");
  if (!nav) return;
  var links = nav.querySelector(".nav__links");
  if (!links) return;

  if (!links.id) links.id = "navLinks";

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "nav__burger";
  btn.setAttribute("aria-controls", links.id);
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", "Открыть меню");
  btn.innerHTML = "<span></span><span></span><span></span>";
  nav.appendChild(btn);

  var cta = nav.querySelector(".btn--sm");
  if (cta) {
    var mobileCta = document.createElement("a");
    mobileCta.href = cta.getAttribute("href") || "#start";
    mobileCta.className = "nav__cta-m";
    mobileCta.textContent = cta.textContent;
    links.appendChild(mobileCta);
  }

  /* Бегущая подсветка: ровно по размеру пункта. Выезжает из текущего раздела
     и возвращается в него, когда мышь уходит из меню. */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var glide = document.createElement("i");
    glide.className = "nav__glide";
    glide.setAttribute("aria-hidden", "true");
    links.insertBefore(glide, links.firstChild);
    var current = links.querySelector('a[aria-current="page"]');

    var place = function (a) {
      glide.style.width = a.offsetWidth + "px";
      glide.style.transform = "translate3d(" + a.offsetLeft + "px,0,0)";
    };
    var show = function (a) {
      if (!glide.classList.contains("on")) {
        glide.style.transition = "none";
        place(current || a);
        void glide.offsetWidth;
        glide.style.transition = "";
      }
      place(a);
      glide.classList.add("on");
    };
    var hide = function () {
      if (current) place(current);
      glide.classList.remove("on");
    };

    Array.prototype.forEach.call(links.querySelectorAll("a:not(.nav__cta-m)"), function (a) {
      a.addEventListener("pointerenter", function () { show(a); });
      a.addEventListener("focus", function () { show(a); });
    });
    links.addEventListener("pointerleave", hide);
    links.addEventListener("focusout", function (e) { if (!links.contains(e.relatedTarget)) hide(); });
  }

  var wide = window.matchMedia("(min-width: 1021px)");

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }

  btn.addEventListener("click", function () {
    setOpen(!nav.classList.contains("is-open"));
  });

  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      btn.focus();
    }
  });

  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target)) setOpen(false);
  });

  function onWide(e) {
    if (e.matches) setOpen(false);
  }
  if (wide.addEventListener) wide.addEventListener("change", onWide);
  else if (wide.addListener) wide.addListener(onWide);
})();

} catch (e) { console.error(e); }
;
/* fx.js */
try {
/* FansCash FX layer (2026-11-29) — loaded last on every page. See fx.css.
   Desktop (mouse): full set. Touch: background at low resolution and 30 fps, timed entrances, no cursor.
   Reduced motion: nothing moves on its own. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const smooth = fine && innerWidth >= 681;
  // phones and tablets (same test as turbo.css): the picture stays, the per-frame work goes
  const lite = matchMedia("(hover: none), (max-width: 680px)").matches;
  const pg = (getComputedStyle(document.body).getPropertyValue("--pg").trim() || "185,150,255").split(",").map((n) => +n / 255);

  /* ================= boot sequence ================= */
  const boot = $(".fx-boot-ov");
  if (boot && root.classList.contains("fx-boot")) {
    const num = $(".fx-boot-ov__t b", boot);
    // count from the first paint (when the CSS ring starts drawing), not from when this script arrived
    const t0 = Math.min(performance.now(), 250), dur = 800;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (k < 1) requestAnimationFrame(tick);
      else setTimeout(() => {
        boot.classList.add("out");
        setTimeout(() => { root.classList.remove("fx-boot"); boot.remove(); }, 800);
      }, 60);
    };
    requestAnimationFrame(tick);
  } else if (boot) boot.remove();

  /* ================= page transitions ================= */
  const vt = "onpagereveal" in window && !reduce;
  if (!reduce) {
    const curtain = document.createElement("div");
    curtain.className = "fx-curtain";
    document.body.appendChild(curtain);
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
      const vx = ((e.clientX || innerWidth / 2) / innerWidth * 100).toFixed(1), vy = ((e.clientY || innerHeight / 2) / innerHeight * 100).toFixed(1);
      try { sessionStorage.setItem("fx-v", JSON.stringify([vx, vy])); } catch (_) {}
      root.style.setProperty("--vx", vx + "%"); root.style.setProperty("--vy", vy + "%");
      if (vt) return; // the browser runs the view transition (fx.css)
      e.preventDefault();
      root.classList.add("fx-leaving");
      setTimeout(() => { location.href = a.href; }, 380);
    });
    addEventListener("pageshow", () => root.classList.remove("fx-leaving"));
    if (root.classList.contains("fx-arrive")) {
      const w = document.createElement("i");
      w.className = "fx-wave";
      document.body.appendChild(w);
      setTimeout(() => w.remove(), 1100);
    }
  }

  /* ================= WebGL aurora ================= */
  const gl = (() => {
    if (reduce) return null;
    const c = document.createElement("canvas");
    c.className = "fx-gl"; c.setAttribute("aria-hidden", "true");
    const scene = $(".scene");
    (scene ? scene.after(c) : document.body.prepend(c));
    const g = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!g) { c.remove(); return null; }
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;
uniform vec2 R;uniform float T;uniform vec3 A;uniform vec3 B;uniform vec2 M;uniform float S;uniform float H;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,w=.5;for(int i=0;i<4;i++){v+=w*n(p);p=p*2.03+vec2(1.7,9.2);w*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y; p+=(M-.5)*vec2(.05,-.035);
  float t=T*.022;
  /* smoke: slow domain-warped noise, deep and desaturated */
  vec2 q=vec2(fb(p*1.1+vec2(t,-t)),fb(p*1.1+vec2(-t*.7,t*1.1)+3.1));
  float f=fb(p*1.5+q*1.7+vec2(0.,S*1.2-t));
  vec3 P=vec3(1.,.28,.70);
  vec3 c=mix(B,mix(A,P,smoothstep(.42,.72,q.y)),smoothstep(.3,.75,q.x))*pow(f,3.)*1.05;
  /* one silk ribbon of light: wide, soft, barely there */
  float y=.12*sin(p.x*1.15+t*3.+q.y*2.2)-.05+(S-.5)*.18;
  float d=p.y-y+(f-.5)*.18;
  c+=mix(A,vec3(1.),.25)*exp(-d*d*260.)*.075*smoothstep(1.3,.1,abs(p.x));
  c+=A*exp(-d*d*18.)*.085;
  float y2=.16*sin(p.x*.9-t*2.4+q.x*2.6)+.2-(S-.5)*.24;
  float d2=p.y-y2+(f-.5)*.22;
  c+=(mix(P,vec3(1.),.2)*exp(-d2*d2*340.)*.07+P*exp(-d2*d2*22.)*.07)*smoothstep(1.35,.1,abs(p.x));
  /* hero horizon: a quiet line of light, no grid */
  float hy=p.y+.24;
  c+=mix(A,vec3(1.),.3)*.0024/(abs(hy)+.006)*H*smoothstep(.95,0.,abs(p.x))*smoothstep(0.,.08,.08+hy);
  c+=A*exp(-hy*hy*30.)*.05*H*step(hy,0.)*smoothstep(1.1,0.,abs(p.x));
  /* dust: sparse, small, white */
  vec2 sp=gl_FragCoord.xy/R.y*90.;float s=h(floor(sp));
  c+=mix(vec3(1.),A,.2)*step(.9985,s)*pow(.5+.5*sin(T*.7+s*80.),4.)*.38*smoothstep(.28,.0,length(fract(sp)-.5));
  /* vignette keeps the edges near black */
  c*=smoothstep(1.25,.15,length(p*vec2(.78,1.05)));
  c+=(h(gl_FragCoord.xy+T)-.5)/255.;
  float a=clamp(max(c.r,max(c.g,c.b)),0.,1.);
  gl_FragColor=vec4(c,a);
}`;
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : (console.warn(g.getShaderInfoLog(s)), null); };
    const v = sh(g.VERTEX_SHADER, vs), f = sh(g.FRAGMENT_SHADER, fs);
    if (!v || !f) { c.remove(); return null; }
    const pr = g.createProgram(); g.attachShader(pr, v); g.attachShader(pr, f); g.linkProgram(pr); g.useProgram(pr);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    const U = {}; ["R", "T", "A", "B", "M", "S", "H"].forEach((k) => (U[k] = g.getUniformLocation(pr, k)));
    // 60 fps while the page moves (scroll, mouse); the slow smoke alone needs only 30 — half the GPU work at rest
    const scale = smooth ? 0.42 : 0.3, idleGap = 1000 / (smooth ? 30 : 20);
    // weak device: if frames keep arriving late, the smoke stops on its last frame and the page gets the GPU
    let prev = 0, slow = 0, frozen = false, scrolledAt = 0;
    let busyUntil = 0;
    const busy = () => { busyUntil = performance.now() + 900; };
    const size = () => { c.width = Math.max(2, Math.round(innerWidth * scale)); c.height = Math.max(2, Math.round(innerHeight * scale)); g.viewport(0, 0, c.width, c.height); };
    size();
    if (lite) {
      // the smoke drifts too slowly to be seen on a phone screen: it is painted once and the GPU is free
      // for scrolling. Repainted only when the width changes (rotation), not when the address bar moves.
      const still = () => {
        g.uniform2f(U.R, c.width, c.height); g.uniform1f(U.T, 14);
        g.uniform3fv(U.A, pg); g.uniform3fv(U.B, [127 / 255, 77 / 255, 1]); g.uniform2f(U.M, 0.5, 0.5);
        g.uniform1f(U.S, 0); g.uniform1f(U.H, 0);
        g.drawArrays(g.TRIANGLES, 0, 3);
      };
      let wide = innerWidth;
      addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; size(); still(); } });
      c.addEventListener("webglcontextlost", () => c.remove());
      requestAnimationFrame(() => { still(); c.classList.add("on"); });
      return null;
    }
    addEventListener("resize", size);
    const acc = [...pg], tgt = [...pg], vio = [127 / 255, 77 / 255, 1];
    const mouse = [0.5, 0.5], mt = [0.5, 0.5];
    let scroll = 0, hero = 1, last = 0, run = true, t0 = performance.now();
    if (fine) addEventListener("pointermove", (e) => { mt[0] = e.clientX / innerWidth; mt[1] = e.clientY / innerHeight; busy(); }, { passive: true });
    document.addEventListener("visibilitychange", () => { const was = run; run = !document.hidden; if (run && !was) requestAnimationFrame(frame); });
    const frame = (now) => {
      if (!run || frozen) return;
      requestAnimationFrame(frame);
      const dt = now - prev; prev = now;
      if (now - t0 > 3000 && dt < 250) { slow = dt > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) frozen = true; }
      if (!smooth && now - scrolledAt < 160) return;
      const gap = smooth && now < busyUntil ? 0 : idleGap;
      if (gap && now - last < gap - 2) return;
      last = now;
      for (let i = 0; i < 3; i++) acc[i] += (tgt[i] - acc[i]) * 0.04;
      mouse[0] += (mt[0] - mouse[0]) * 0.05; mouse[1] += (mt[1] - mouse[1]) * 0.05;
      g.uniform2f(U.R, c.width, c.height); g.uniform1f(U.T, (now - t0) / 1000);
      g.uniform3fv(U.A, acc); g.uniform3fv(U.B, vio); g.uniform2fv(U.M, mouse);
      g.uniform1f(U.S, scroll); g.uniform1f(U.H, hero);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(frame);
    requestAnimationFrame(() => c.classList.add("on"));
    return {
      // scroll only feeds the uniforms: the shader stays at 30 fps while the page moves. Boosting it to 60 fps
      // on every scroll event made the full-screen fragment shader compete with the page's compositing and judder it.
      setScroll(k, y) { scrolledAt = performance.now(); scroll = k; const hh = innerHeight * 1.1; hero = Math.max(0, 1 - y / hh); },
      setAccent(rgb) { for (let i = 0; i < 3; i++) tgt[i] = rgb[i]; },
    };
  })();

  // scene accent → shader accent
  if (gl) {
    const parse = (s) => {
      const m = s.match(/\d+(\.\d+)?/g); if (!m) return null;
      if (s.startsWith("#")) { const hx = s.replace("#", ""); return [0, 2, 4].map((i) => parseInt(hx.substr(i, 2), 16) / 255); }
      return m.slice(0, 3).map((x) => +x / 255);
    };
    const scene = $(".scene");
    const upd = () => {
      if (!scene) return;
      const v = getComputedStyle(scene).getPropertyValue("--s-acc").trim();
      const rgb = parse(v);
      // white finale accent → keep the page colour, just brighter
      if (rgb && !(rgb[0] > .95 && rgb[1] > .95 && rgb[2] > .95)) gl.setAccent(rgb); else gl.setAccent(pg);
    };
    new MutationObserver(() => setTimeout(upd, 60)).observe(root, { attributes: true, attributeFilter: ["data-scene"] });
    upd();
  }

  /* ================= grain ================= */
  if (!reduce && !lite) { const gr = document.createElement("div"); gr.className = "fx-grain"; gr.setAttribute("aria-hidden", "true"); document.body.appendChild(gr); }

  /* ================= scroll: spark + shader ================= */
  const spark = document.createElement("i");
  spark.className = "fx-spark"; spark.setAttribute("aria-hidden", "true");
  if (!reduce && !lite && $(".progress")) document.body.appendChild(spark);
  let maxY = 1;
  const measure = () => { maxY = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  measure(); addEventListener("resize", measure); addEventListener("load", measure);
  if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(document.body);
  const onScroll = (y) => {
    const k = Math.min(1, Math.max(0, y / maxY));
    spark.style.transform = `translate3d(${k * innerWidth}px,0,0)`;
    spark.style.opacity = k < 0.002 ? 0 : 1;
    if (gl) gl.setScroll(k, y);
  };
  if (!lite) {
    if (window.fcLenis) window.fcLenis.on("scroll", (l) => onScroll(l.scroll));
    else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
    onScroll(scrollY);
  }

  /* ================= cursor ================= */
  if (fine && !reduce) {
    const dot = document.createElement("div"), ring = document.createElement("div");
    dot.className = "fx-cur"; ring.className = "fx-ring"; ring.innerHTML = "<i></i>";
    document.body.append(dot, ring);
    let x = -100, y = -100, rx = -100, ry = -100, shown = false, raf = 0;
    // the ring trails the dot only while they are apart; at rest no frame is spent
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (Math.abs(x - rx) < 0.1 && Math.abs(y - ry) < 0.1) { rx = x; ry = y; raf = 0; }
      else raf = requestAnimationFrame(loop);
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; root.classList.add("fx-cursor-on"); }
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (!raf) raf = requestAnimationFrame(loop);
      const t = e.target;
      ring.classList.toggle("is-link", !!(t.closest && t.closest("a, button, [role=tab], summary, label, .magnetic")));
      ring.classList.toggle("is-text", !!(t.closest && t.closest("input, textarea")));
    }, { passive: true });
    document.addEventListener("pointerleave", () => { root.classList.remove("fx-cursor-on"); shown = false; });
    addEventListener("pointerdown", () => ring.classList.add("is-down"));
    addEventListener("pointerup", () => ring.classList.remove("is-down"));
  }

  /* ================= buttons: ripple + magnetic ================= */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .pf__tabs button");
    if (!b || reduce) return;
    const r = b.getBoundingClientRect(), s = document.createElement("span");
    s.className = "fx-rip"; s.style.left = e.clientX - r.left + "px"; s.style.top = e.clientY - r.top + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.appendChild(s); setTimeout(() => s.remove(), 850);
  });
  if (fine && !reduce) {
    $$(".btn--lg:not(.magnetic), .btn--xl:not(.magnetic), .nav .btn").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ================= cards: edge light + entrance lap ================= */
  const CARDS = ".pil, .step, .pf__card, .prob, .br, .fin > li, .float, .pm__sim, .net__card, .jr__card, .own, .sv, .ma, .mx, .hcy, .lgr, .hero__stack li, .obj, .tier, .card, .cell, [class$='__card']";
  const lapIO = "IntersectionObserver" in window && !reduce && smooth ? new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    lapIO.unobserve(e.target);
    const lap = e.target.querySelector(":scope > .fx-lap");
    if (lap) setTimeout(() => lap.classList.add("run"), 250 + Math.random() * 400);
  }), { threshold: 0.35 }) : null;
  // two passes: every size and style is read first, then everything is written: one layout, not one per card
  const cardify = () => $$(CARDS).map((el) => {
    if (el.classList.contains("fx-card") || el.closest(".fx-boot-ov")) return null;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.borderTopLeftRadius) < 6 || cs.display === "inline") return null;
    const width = el.offsetWidth;
    return width < 100 ? null : { el, width, stat: cs.position === "static" };
  }).filter(Boolean).forEach(({ el, width, stat }) => {
    if (stat) el.style.position = "relative";
    el.classList.add("fx-card");
    const glow = document.createElement("i"); glow.className = "fx-glow"; glow.setAttribute("aria-hidden", "true");
    const edge = document.createElement("i"); edge.className = "fx-edge"; edge.setAttribute("aria-hidden", "true");
    el.append(glow, edge);
    if (lapIO && width > 220) {
      const lap = document.createElement("i"); lap.className = "fx-lap"; lap.setAttribute("aria-hidden", "true");
      el.append(lap); lapIO.observe(el);
    }
  });
  cardify();
  // late layout (fonts, demo scripts): pick up cards that had no size on the first pass
  addEventListener("load", () => { cardify(); setTimeout(cardify, 1200); });
  if (fine && !reduce) {
    let raf = 0, ev = null;
    document.addEventListener("pointermove", (e) => {
      ev = e; if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const card = ev.target.closest && ev.target.closest(".fx-card");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ev.clientX - r.left + "px");
        card.style.setProperty("--my", ev.clientY - r.top + "px");
      });
    }, { passive: true });
  }

  /* ================= kicker decode ================= */
  if (!reduce) {
    const CH = "01ABCDEFGHJKLMNPRSTUVXYZ#%$&*+=<>/";
    const decode = (el) => {
      const src = el.textContent, n = src.length;
      let f = 0; const total = 26;
      const step = () => {
        f++;
        let out = "";
        for (let i = 0; i < n; i++) {
          const c = src[i];
          if (c === " " || c === " " || f / total > i / n + 0.12) out += c;
          else out += CH[(Math.random() * CH.length) | 0];
        }
        el.textContent = out;
        if (f < total + 6) requestAnimationFrame(step); else el.textContent = src;
      };
      step();
    };
    const kIO = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      kIO.unobserve(e.target);
      e.target.classList.add("fx-k-on");
      if (smooth && !e.target.children.length && !e.target.closest("#universe")) decode(e.target);
    }), { threshold: 0.6 });
    $$(".kicker").forEach((k) => kIO.observe(k));
  }

  /* ================= hero details ================= */
  const stage = $("#stage") || $(".hero__stage");
  if (stage && !reduce) {
    const o = document.createElement("div");
    o.className = "fx-orbit"; o.setAttribute("aria-hidden", "true");
    o.innerHTML = '<div class="fx-orbit__r r1"><i></i></div><div class="fx-orbit__r r2"><i></i></div><div class="fx-orbit__r r3"><i></i></div><span class="fx-orbit__p"></span><span class="fx-orbit__p"></span><span class="fx-orbit__p"></span>';
    stage.prepend(o);
  }
  const stack = $$(".hero__stack li");
  if (stack.length && !reduce) {
    let i = 0;
    setInterval(() => { if (document.hidden || stack[0].closest(".is-off")) return; stack.forEach((li, j) => li.classList.toggle("fx-hot", j === i)); i = (i + 1) % stack.length; }, 1800);
  }

  /* ================= section beams ================= */
  const sections = $$("main > section").filter((s, i) => i > 0 && !s.classList.contains("hero") && !s.classList.contains("phero"));
  sections.forEach((s) => {
    if (getComputedStyle(s).position === "static") s.style.position = "relative";
    const b = document.createElement("i"); b.className = "fx-beam"; b.setAttribute("aria-hidden", "true");
    s.prepend(b);
  });
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    $$(".fx-beam").forEach((b) => {
      if (smooth) {
        gsap.fromTo(b, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: .75, ease: "none",
          scrollTrigger: { trigger: b.parentElement, start: "top 100%", end: "top 45%", scrub: true } });
      } else {
        gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: b.parentElement, start: "top 85%", once: true } });
      }
    });
  } else $$(".fx-beam").forEach((b) => (b.style.transform = "none"));

  /* ================= finale wordmark ================= */
  const cta = $(".cta");
  if (cta) {
    const m = document.createElement("div");
    m.className = "fx-mega"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = "<span>FansCash</span><b>FansCash</b>";
    const foot = $(".foot");
    if (foot) foot.prepend(m);
    const mIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { m.classList.add("in"); mIO.disconnect(); } }, { threshold: 0.4 });
    mIO.observe(m);
  }

  addEventListener("load", () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();

} catch (e) { console.error(e); }