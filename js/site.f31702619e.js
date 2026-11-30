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
/* own.js */
try {
/* FansCash — control block: wires draw in when the map is on screen; the switch detaches FansCash. */
(() => {
  const box = document.getElementById("own");
  if (!box) return;
  const sw = document.getElementById("ownSw");
  const say = document.getElementById("ownSay");
  const label = sw.querySelector("span");

  const TEXT = {
    on: "<b>FansCash подключён.</b> Управляет ботами по&nbsp;токенам и&nbsp;получает подтверждения оплат.",
    off: "<b>FansCash отключён.</b> Каналы, боты и&nbsp;деньги остались на&nbsp;ваших аккаунтах. Боты перестали выдавать доступ и&nbsp;вести продажи.",
  };

  // Wires draw in once the map is mostly visible; packets pause off-screen.
  new IntersectionObserver(([e]) => box.classList.toggle("lit", e.isIntersecting), { threshold: 0.45 }).observe(box);

  let t;
  sw.addEventListener("click", () => {
    const on = box.dataset.on !== "1";
    box.dataset.on = on ? "1" : "0";
    sw.setAttribute("aria-pressed", String(on));
    label.textContent = on ? "FansCash подключён" : "FansCash отключён";
    say.innerHTML = on ? TEXT.on : TEXT.off;
    box.classList.remove("flash");
    clearTimeout(t);
    if (!on) { void box.offsetWidth; box.classList.add("flash"); t = setTimeout(() => box.classList.remove("flash"), 1500); }
  });
})();

} catch (e) { console.error(e); }
;
/* obj.js */
try {
/* FansCash — hub #obj: quote, answer and comparison each play their entrance once on view.
   The answer never starts before the quote has finished, even when both are on screen. */
(() => {
  const root = document.getElementById("obj"); if (!root) return;
  root.querySelectorAll(".obj__r").forEach((r, i) => r.style.setProperty("--i", i));
  const parts = [".obj__q", ".obj__a", ".obj__t", ".obj__end"].map((s) => root.querySelector(s));
  if (!("IntersectionObserver" in window)) { parts.forEach((p) => p.classList.add("in")); return; }
  const QUOTE_MS = 2300, ANSWER_MS = 2100;
  const free = [0, 0, 0, 0]; // earliest start time of each part
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const i = parts.indexOf(e.target), now = performance.now();
    const fast = (window.fcSpeed || 0) > .5; // fast scroll: no queue
    const at = fast ? now : Math.max(now, free[i]);
    if (i === 0) free[1] = at + QUOTE_MS;
    if (i === 1) free[2] = free[3] = at + ANSWER_MS;
    setTimeout(() => e.target.classList.add("in"), at - now);
    io.unobserve(e.target);
  }), { threshold: 0.35 });
  parts.forEach((p) => io.observe(p));
})();

} catch (e) { console.error(e); }
;
/* beyond.js */
try {
/* FansCash — #beyond: staged entrance of the slogan and a living infinity sign.
   Canvas runs only while the block is on screen and the tab is visible. */
(() => {
  const root = document.getElementById('beyond');
  if (!root) return;
  const cv = root.querySelector('.beyond__cv');
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lite = matchMedia('(hover: none), (max-width: 680px)').matches;
  const STEPS = lite ? 96 : 180, GAP = lite ? 30 : 0;

  // ---- split the text
  const main = root.querySelector('.beyond__main');
  const words = main.textContent.trim().split(/ +/); // &nbsp; pairs stay glued
  main.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'beyond__w'; s.style.setProperty('--i', i); s.textContent = w;
    main.append(s, ' ');
  });

  const end = root.querySelector('.beyond__end');
  const text = end.textContent.trim();
  const stops = [[201, 173, 255], [255, 255, 255], [244, 174, 211]];
  const mix = (k) => {
    const a = k < .5 ? 0 : 1, t = k * 2 - a;
    return 'rgb(' + stops[a].map((v, j) => Math.round(v + (stops[a + 1][j] - v) * t)).join(',') + ')';
  };
  const total = text.replace(/ /g, '').length;
  let n = 0;
  end.textContent = '';
  end.classList.add('is-split');
  text.split(' ').forEach((word) => {
    const box = document.createElement('span');
    box.className = 'beyond__word';
    [...word].forEach((ch) => {
      const l = document.createElement('span');
      l.className = 'beyond__l'; l.dataset.ch = ch; l.textContent = ch;
      l.style.setProperty('--i', n); l.style.setProperty('--c', mix(n / (total - 1)));
      box.append(l); n++;
    });
    end.append(box, ' ');
  });

  // ---- infinity sign
  let W = 0, H = 0, A = 0, grad = null;
  const point = (t) => { // lemniscate of Bernoulli
    const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s;
    return [W / 2 + A * c / d, H / 2 + A * s * c / d * 1.12];
  };
  const trace = (from, to, steps) => {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const [x, y] = point(from + (to - from) * i / steps);
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
  };
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  {
    const g = glow.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.14, 'rgba(232,218,255,.75)');
    r.addColorStop(.45, 'rgba(185,150,255,.16)'); r.addColorStop(1, 'rgba(185,150,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  }
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75);
    W = cv.clientWidth; H = cv.clientHeight;
    if (!W || !H) return;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    A = Math.min(W * .39, H * 1.08);
    grad = ctx.createLinearGradient(W / 2 - A, 0, W / 2 + A, 0);
    grad.addColorStop(0, '#9b6bff'); grad.addColorStop(.5, '#f1e9ff'); grad.addColorStop(1, '#ff8ad4');
  };

  // sparks leave the line and fly outwards, past the edge of the sign
  const sparks = [];
  const COMETS = [{ off: 0, col: '216,196,255' }, { off: Math.PI, col: '244,184,216' }];
  // [scale, width, alpha]: soft body, crisp core, two thinner echoes
  const LINES = [[1, 16, .05], [1, 6, .1], [1, 1.5, .75], [1.12, 1, .14], [1.24, 1, .06]];
  const draw = (time, grow) => {
    if (!grad) return;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const to = Math.PI * 2 * grow;
    ctx.strokeStyle = grad;
    LINES.forEach(([k, w, a]) => {
      ctx.save();
      ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
      ctx.globalAlpha = a; ctx.lineWidth = w / k;
      trace(0, to, STEPS); ctx.stroke();
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    if (grow < 1) {
      const [x, y] = point(to);
      ctx.drawImage(glow, x - 28, y - 28, 56, 56);
      return;
    }
    ctx.globalCompositeOperation = 'lighter';
    COMETS.forEach((cm) => {
      const head = time * .00085 + cm.off;
      const SEG = lite ? 15 : 26, LEN = 1.35;
      for (let i = 0; i < SEG; i++) {
        const k = 1 - i / SEG;
        ctx.strokeStyle = 'rgba(' + cm.col + ',' + (k * k * .85).toFixed(3) + ')';
        ctx.lineWidth = .6 + k * 3.6;
        trace(head - LEN * (i + 1) / SEG, head - LEN * i / SEG, 3); ctx.stroke();
      }
      const [x, y] = point(head);
      const R = Math.max(22, W * .032);
      ctx.drawImage(glow, x - R, y - R, R * 2, R * 2);
      if (Math.random() < .35) {
        const dx = x - W / 2, dy = y - H / 2, d = Math.hypot(dx, dy) || 1;
        sparks.push({ x, y, vx: dx / d * (.15 + Math.random() * .5), vy: dy / d * (.15 + Math.random() * .5) + (Math.random() - .5) * .35, life: 1, r: .6 + Math.random() * 1.2 });
      }
    });
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      const f = lite ? 2 : 1; p.x += p.vx * f; p.y += p.vy * f; p.life -= .011 * f;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = 'rgba(236,224,255,' + (p.life * .8).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  let raf = 0, t0 = 0, last = 0, seen = false;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    // phones: 30 fps, and no repaint while the page is flying past
    if (GAP && (now - last < GAP || window.fcSpeed > 0.4)) return;
    last = now;
    if (!t0) t0 = now;
    const k = Math.min(1, (now - t0) / 1800);
    draw(now, 1 - Math.pow(1 - k, 3));
  };
  const run = () => {
    const want = seen && !document.hidden && !still;
    if (want && !raf) raf = requestAnimationFrame(frame);
    if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
    root.classList.toggle('is-live', want);
  };

  new ResizeObserver(() => { resize(); if (still) draw(0, 1); }).observe(cv);
  document.addEventListener('visibilitychange', run);
  if (!still) root.classList.add('is-armed');
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(root);
  const enter = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { root.classList.add('is-on'); enter.disconnect(); }
  }, { threshold: .3 });
  enter.observe(root);
})();

} catch (e) { console.error(e); }
;
/* platform.js */
try {
/* FansCash — hub: "constructor vs platform" (#pf). Tabs switch the analogy;
   the looping illustrations only run while the block is on screen. */
(() => {
  const root = document.getElementById("pf"); if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const sets = [...root.querySelectorAll(".pf__set")];
  const bar = root.querySelector(".pf__tabs");

  const show = (i, focus) => {
    bar.style.setProperty("--i", i);
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    sets.forEach((s, k) => {
      const on = k === i;
      if (on === !s.hidden) return;
      s.hidden = !on; s.classList.toggle("on", on);
      if (on) {
        // restart the loops so both cards start in sync
        s.classList.remove("enter"); void s.offsetWidth; s.classList.add("enter");
        s.querySelectorAll(".pf__fig *, .pf__chips li, .pf__steps li").forEach((el) => { el.style.animation = "none"; });
        void s.offsetWidth;
        s.querySelectorAll(".pf__fig *, .pf__chips li, .pf__steps li").forEach((el) => { el.style.animation = ""; });
      }
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => t.addEventListener("click", () => show(i)));
  bar.addEventListener("keydown", (e) => {
    const cur = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); show((cur + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length, true); }
  });

  const io = new IntersectionObserver(([e]) => root.classList.toggle("play", e.isIntersecting), { rootMargin: "120px 0px" });
  io.observe(root);

  const end = document.getElementById("pfEnd");
  if (end) new IntersectionObserver((ents, o) => { if (ents[0].isIntersecting) { end.classList.add("go"); o.disconnect(); } }, { threshold: 0.45 }).observe(end);
})();

} catch (e) { console.error(e); }
;
/* route.js */
try {
/* Блок «С какой боли начнёте?» на главной.
   Вкладки-боли: клик, стрелки, Home/End. Кнопка «Дальше» ведёт к следующей боли.
   Без JS блок остаётся читаемым: все панели в HTML, первая видна по умолчанию. */
(function () {
  var root = document.getElementById("route");
  if (!root) return;

  var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = [].slice.call(root.querySelectorAll('[role="tabpanel"]'));
  if (!tabs.length || tabs.length !== panels.length) return;

  function show(i, focus) {
    if (i < 0) i = 0;
    if (i > tabs.length - 1) i = tabs.length - 1;

    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });

    panels.forEach(function (p, k) {
      var on = k === i;
      p.hidden = !on;
      p.classList.remove("is-in");
      if (on) {
        void p.offsetWidth; // перезапуск входной анимации панели
        p.classList.add("is-in");
      }
    });

    if (focus) tabs[i].focus();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(i, false); });
    t.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n !== null) {
        e.preventDefault();
        show(n, true);
      }
    });
  });

  root.querySelectorAll("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () {
      show(parseInt(b.getAttribute("data-go"), 10), true);
    });
  });

  show(0, false);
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
;
/* arch.js */
try {
/* FansCash — #arch: the three layers light up in turn (language → engine → modules).
   Wide screens: a cycle with the rail; a pointer over a card takes over. Narrow: each card plays when it is on screen. */
(() => {
  const root = document.getElementById("arch"); if (!root) return;
  const cards = [...root.querySelectorAll(".arch__card")];
  const rail = root.querySelector(".arch__rail");
  const dots = rail ? [...rail.querySelectorAll("b")] : [];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { dots.forEach((d) => d.classList.add("on")); if (rail) rail.style.setProperty("--k", 1); return; }
  if (!("IntersectionObserver" in window)) return;

  if (!matchMedia("(min-width: 1081px)").matches) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => ["is-on", "is-play"].forEach((c) => e.target.classList.toggle(c, e.isIntersecting))), { rootMargin: "-25% 0px -25% 0px" });
    cards.forEach((c) => io.observe(c));
    return;
  }

  const STEP = 3800;
  let cur = -1, timer = 0, seen = false, held = false;
  // play = false (pointer): light the card only, its content stays fully visible
  const show = (i, play = true) => {
    if (!play) cards.forEach((c) => c.classList.remove("is-play"));
    if (i === cur) return;
    cur = i;
    cards.forEach((c, j) => { c.classList.toggle("is-on", j === i); c.classList.toggle("is-play", play && j === i); });
    dots.forEach((d, j) => d.classList.toggle("on", j <= i));
    if (rail) rail.style.setProperty("--k", i / (cards.length - 1));
  };
  const run = () => {
    clearInterval(timer);
    if (seen && !held) timer = setInterval(() => show((cur + 1) % cards.length), STEP);
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && cur < 0) show(0);
    run();
  }, { threshold: 0.25 }).observe(root.querySelector(".arch__grid"));
  cards.forEach((c, i) => {
    c.addEventListener("pointerenter", () => { held = true; show(i, false); run(); });
    c.addEventListener("pointerleave", () => { held = false; run(); });
  });
})();

} catch (e) { console.error(e); }
;
/* gen.js */
try {
/* FansCash — #gen: an endless dive through constructors that create constructors.
   The tree is self-similar: the camera zooms into one child until it takes the parent's
   exact place, then the level counter grows and the loop starts again without a seam. */
(() => {
  const stage = document.getElementById("genStage"); if (!stage) return;
  const cv = document.getElementById("genCanvas");
  let ctx = cv.getContext("2d"); if (!ctx) return;
  // Every small branch looks the same, so it is drawn once into a sprite and then only copied.
  // A frame draws two live nodes (parent and the child we dive into) plus a dozen copies.
  const SPR = 0.29;                              // largest on-screen scale served by the sprite
  const sprite = document.createElement("canvas"), sctx = sprite.getContext("2d");
  const depthEl = document.getElementById("genDepth");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const lite = matchMedia("(hover: none), (max-width: 680px)").matches, GAP = lite ? 31 : 15;
  const HOLD = 1100, ZOOM = 3900, PERIOD = HOLD + ZOOM;

  let W = 0, H = 0, R = 0.28, kids = [], bots = [], target = 0, level = 1;

  const layout = () => {
    if (!stage.clientWidth) return false;
    W = stage.clientWidth; H = stage.clientHeight;
    // never more than ~1.6 MP: a full-width canvas on a retina screen is expensive to repaint
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5, Math.sqrt(1.6e6 / (W * H)));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const tall = W < 680;
    R = tall ? 0.27 : 0.28;
    const ax = W * (tall ? 0.31 : 0.34), ay = H * (tall ? 0.29 : 0.31);
    // five child constructors on an ellipse, bots of the same node between them
    const at = (deg, k) => { const a = deg * Math.PI / 180; return [Math.cos(a) * ax * k, Math.sin(a) * ay * k]; };
    kids = [-90, -18, 54, 126, 198].map((d) => at(d, 1));
    bots = [-54, 18, 90, 162, 234].map((d) => at(d, 0.7));
    target = 1;
    bake(dpr);
    return true;
  };

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;

  // control point of a gently curved link
  const bend = (x0, y0, x1, y1) => [(x0 + x1) / 2 - (y1 - y0) * 0.12, (y0 + y1) / 2 + (x1 - x0) * 0.12];
  const link = (x0, y0, x1, y1, color, width, alpha) => {
    const [cx, cy] = bend(x0, y0, x1, y1);
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
  };
  const spark = (x0, y0, x1, y1, p, size, color, alpha) => {
    const [cx, cy] = bend(x0, y0, x1, y1), q = 1 - p;
    const x = q * q * x0 + 2 * q * p * cx + p * p * x1, y = q * q * y0 + 2 * q * p * cy + p * p * y1;
    const a = alpha * Math.sin(p * Math.PI);
    ctx.fillStyle = color;
    ctx.globalAlpha = a * 0.18; ctx.beginPath(); ctx.arc(x, y, size * 3.2, 0, TAU); ctx.fill();
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, size, 0, TAU); ctx.fill();
  };

  // the card of a constructor; its size follows the on-screen scale s
  const chip = (x, y, s, lvl, alpha) => {
    const k = Math.pow(s, 0.82);
    const w = Math.min(190, W * 0.37) * k, h = (W < 680 ? 48 : 54) * k;
    if (w < 7) {
      ctx.globalAlpha = alpha; ctx.fillStyle = "#b996ff";
      const d = Math.max(1.6, w * 0.7); ctx.fillRect(x - d / 2, y - d / 2, d, d);
      return;
    }
    const lead = clamp((s - 0.42) / 0.58); // how much this card is the current parent
    ctx.globalAlpha = alpha;
    roundRect(x - w / 2, y - h / 2, w, h, h * 0.3);
    ctx.fillStyle = "#15111f"; ctx.fill();
    ctx.fillStyle = `rgba(185,150,255,${0.12 + lead * 0.12})`; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = `rgba(217,200,255,${0.5 + lead * 0.4})`; ctx.stroke();
    if (lead > 0) { ctx.globalAlpha = alpha * lead * 0.22; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = alpha; }
    const fs = h * 0.27;
    if (fs < 3.5) return;
    const text = clamp((fs - 3.5) / 3);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.globalAlpha = alpha * text; ctx.fillStyle = "#fff";
    ctx.font = `600 ${fs}px Geist, sans-serif`;
    ctx.fillText("Конструктор", x, y - h * 0.13);
    if (lvl) levelText(x, y, h, fs, lvl);
  };
  const levelText = (x, y, h, fs, lvl) => {
    ctx.fillStyle = "#b996ff"; ctx.font = `500 ${fs * 0.72}px "Geist Mono", monospace`;
    ctx.fillText("уровень " + lvl, x, y + h * 0.22);
  };
  // the level line over a sprite copy, only where it is large enough to read
  const number = (x, y, s, lvl, alpha) => {
    const h = (W < 680 ? 48 : 54) * Math.pow(s, 0.82), fs = h * 0.27;
    if (fs < 4.5) return;
    ctx.globalAlpha = alpha * clamp((fs - 3.5) / 3);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    levelText(x, y, h, fs, lvl);
  };

  const bot = (x, y, s, alpha) => {
    const r = 15 * Math.pow(s, 0.82);
    if (r < 0.7) return;
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = r > 5 ? "#1d1320" : "#ff8ad4"; ctx.fill();
    if (r <= 5) return;
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,138,212,.9)"; ctx.stroke();
    if (r > 8) {
      ctx.fillStyle = "#f6d6e9"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `600 ${r * 0.68}px Geist, sans-serif`; ctx.fillText("бот", x, y);
    }
  };

  // the static picture of a branch (links, bots, descendants, cards), without sparks
  const tree = (x, y, s) => {
    if (s > 0.05) {
      for (let i = 0; i < 5; i++) {
        link(x, y, x + kids[i][0] * s, y + kids[i][1] * s, "#7f4dff", Math.max(0.5, Math.min(1.6, s * 1.6)), 0.6);
        link(x, y, x + bots[i][0] * s, y + bots[i][1] * s, "#ff8ad4", Math.max(0.4, Math.min(1, s)), 0.24);
        bot(x + bots[i][0] * s, y + bots[i][1] * s, s, 1);
      }
      for (let i = 0; i < 5; i++) tree(x + kids[i][0] * s, y + kids[i][1] * s, s * R);
    }
    chip(x, y, s, 0, 1);
  };
  // level numbers differ between branches, so sprite cards have none: they are added live
  function bake(dpr) {
    const w = W * SPR * 1.1, h = H * SPR * 1.1, main = ctx;
    sprite.width = Math.max(1, Math.round(w * dpr)); sprite.height = Math.max(1, Math.round(h * dpr));
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx = sctx; tree(w / 2, h / 2, SPR); ctx = main;
  }

  // one constructor with everything it has created; (x, y) and s are in screen space
  const node = (x, y, s, lvl, alpha, now, phase) => {
    const hw = W * 0.55 * s, hh = H * 0.55 * s;
    if (alpha < 0.01 || x + hw < 0 || x - hw > W || y + hh < 0 || y - hh > H) return;
    if (s <= SPR) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, x - hw, y - hh, hw * 2, hh * 2);
      number(x, y, s, lvl, alpha);
      return;
    }
    const live = clamp((s - SPR) / 0.2); // sparks fade in as the branch comes alive
    for (let i = 0; i < 5; i++) {
      const kx = x + kids[i][0] * s, ky = y + kids[i][1] * s;
      const bx = x + bots[i][0] * s, by = y + bots[i][1] * s;
      link(x, y, kx, ky, "#7f4dff", Math.min(1.6, s * 1.6), alpha * 0.6);
      link(x, y, bx, by, "#ff8ad4", Math.min(1, s), alpha * 0.24);
      const t = now / 2100 + i * 0.2 + phase;
      const size = Math.min(2.8, 1 + s * 2), a = alpha * live;
      if (a > 0.02) {
        spark(x, y, kx, ky, t % 1, size, "#ffffff", a);        // creates
        spark(kx, ky, x, y, (t + 0.5) % 1, size * 0.7, "#b996ff", a * 0.8); // reports back
        spark(x, y, bx, by, (t + 0.3) % 1, size * 0.7, "#ff8ad4", a);
      }
      bot(bx, by, s, alpha);
    }
    for (let i = 0; i < 5; i++) node(x + kids[i][0] * s, y + kids[i][1] * s, s * R, lvl + 1, alpha, now, phase + 0.13);
    chip(x, y, s, lvl, alpha);
  };

  const draw = (t, now) => {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    const k = Math.pow(1 / R, t);                 // camera scale: 1 → 1/R
    const px = kids[target][0] / (1 - R), py = kids[target][1] / (1 - R); // fixed point of the zoom
    const sx = (wx) => cx + px + (wx - px) * k, sy = (wy) => cy + py + (wy - py) * k;
    const x0 = sx(0), y0 = sy(0);
    const fade = clamp(1 - t * 1.15);             // the old parent and its other branches leave

    for (let i = 0; i < 5; i++) {
      const kx = sx(kids[i][0]), ky = sy(kids[i][1]), bx = sx(bots[i][0]), by = sy(bots[i][1]);
      link(x0, y0, kx, ky, "#7f4dff", 1.6, 0.6 * fade);
      link(x0, y0, bx, by, "#ff8ad4", 1, 0.24 * fade);
      if (fade > 0) {
        const p = now / 2100 + i * 0.2;
        spark(x0, y0, kx, ky, p % 1, 2.8, "#ffffff", fade);
        spark(kx, ky, x0, y0, (p + 0.5) % 1, 2, "#b996ff", fade * 0.8);
        spark(x0, y0, bx, by, (p + 0.3) % 1, 2, "#ff8ad4", fade);
      }
      bot(bx, by, k, fade);
    }
    for (let i = 0; i < 5; i++) {
      // phase 0.13 on every child matches the recursion, so sparks stay put across the seam
      if (i !== target) node(sx(kids[i][0]), sy(kids[i][1]), R * k, level + 1, fade, now, 0.13);
    }
    chip(x0, y0, k, level, fade);
    node(sx(kids[target][0]), sy(kids[target][1]), R * k, level + 1, 1, now, 0.13 * (1 - t));
    ctx.globalAlpha = 1;
  };

  if (!layout()) return;
  let raf = 0, last = 0, clock = 0, shown = false;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    // 120–144 Hz screens do not need every frame; phones draw at 30 fps and skip frames during a flick
    if (last && (now - last < GAP || (lite && window.fcSpeed > 0.4))) return;
    clock += Math.min(64, last ? now - last : 16); last = now;
    if (clock >= PERIOD) {
      clock -= PERIOD; level += 1;
      if (depthEl) { depthEl.textContent = level; depthEl.classList.remove("is-tick"); void depthEl.offsetWidth; depthEl.classList.add("is-tick"); }
    }
    const u = clamp((clock - HOLD) / ZOOM);
    draw(u * u * (3 - 2 * u), clock + level * PERIOD);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  const play = () => { if (!raf && shown && !document.hidden && !still) raf = requestAnimationFrame(frame); };

  const redraw = () => { if (layout()) draw(0, level * PERIOD + 600); };
  redraw();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!raf) redraw(); else layout(); });
  if ("ResizeObserver" in window) new ResizeObserver(() => {
    if (stage.clientWidth === W && stage.clientHeight === H) return;
    if (layout() && !raf) draw(0, level * PERIOD + 600);
  }).observe(stage);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { shown = e.isIntersecting; shown ? play() : stop(); }).observe(stage);
  else { shown = true; play(); }
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
})();

/* FansCash as the ground: a horizon of light and threads that grow from it into the
   three steps. Horizon and threads are painted once; only the pulses are redrawn. */
(() => {
  const flow = document.getElementById("genFlow"); if (!flow) return;
  const sky = flow.querySelector(".gen__sky");
  const cvs = ["land", "fib", "live"].map((n) => flow.querySelector(".gen__cv--" + n));
  const ctxs = cvs.map((c) => c && c.getContext("2d")); if (ctxs.some((c) => !c)) return;
  const [land, fib, live] = ctxs;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = matchMedia("(hover: none), (max-width: 680px)").matches, GAP = lite ? 31 : 15;
  const TONES = ["154,112,255", "226,214,255", "255,128,208"];
  let W = 0, H = 0, A = 250, sag = 100, strands = [], pulses = [];

  // the horizon: a very wide, shallow curve with its top in the middle
  const ground = (x) => { const u = (x - W / 2) / (W / 2); return A + sag * u * u; };
  const horizon = (c) => { c.beginPath(); c.moveTo(0, A + sag); c.quadraticCurveTo(W / 2, A - sag, W, A + sag); };
  const across = (c, stops) => {
    const g = c.createLinearGradient(0, 0, W, 0);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  };
  const glow = (c, x, y, rx, ry, rgb, a) => {
    c.save(); c.translate(x, y); c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
  };

  const paintLand = () => {
    land.clearRect(0, 0, W, H);
    glow(land, W * 0.34, A + 20, W * 0.34, A * 0.72, "116,62,255", 0.34);
    glow(land, W * 0.66, A + 20, W * 0.34, A * 0.72, "224,52,164", 0.28);
    glow(land, W / 2, A, W * 0.2, A * 0.42, "214,190,255", 0.42);
    // the ground itself: dark, lit from the edge, gone before the section ends
    land.save(); horizon(land); land.lineTo(W, H); land.lineTo(0, H); land.closePath(); land.clip();
    land.fillStyle = "#090514"; land.fillRect(0, 0, W, H);
    glow(land, W / 2, A - 6, W * 0.46, 150, "150,92,255", 0.62);
    glow(land, W * 0.76, A + sag * 0.4, W * 0.26, 120, "236,60,170", 0.3);
    glow(land, W * 0.22, A + sag * 0.4, W * 0.26, 120, "110,60,255", 0.3);
    land.restore();
    const rim = (width, a) => {
      land.lineWidth = width;
      land.strokeStyle = across(land, [[0, "rgba(127,77,255,0)"], [0.22, `rgba(127,77,255,${a * 0.8})`], [0.5, `rgba(255,255,255,${a})`], [0.78, `rgba(255,120,205,${a * 0.8})`], [1, "rgba(255,120,205,0)"]]);
      horizon(land); land.stroke();
    };
    rim(26, 0.05); rim(11, 0.1); rim(4, 0.26); rim(1.3, 1);
    // soften the sides and the bottom so no rectangle edge can be seen
    land.globalCompositeOperation = "destination-out";
    const side = 0.07;
    land.fillStyle = across(land, [[0, "#000"], [side, "rgba(0,0,0,0)"], [1 - side, "rgba(0,0,0,0)"], [1, "#000"]]);
    land.fillRect(0, 0, W, H);
    const from = A + sag * 0.6;
    const down = land.createLinearGradient(0, from, 0, H);
    down.addColorStop(0, "rgba(0,0,0,0)"); down.addColorStop(1, "#000");
    land.fillStyle = down; land.fillRect(0, from, W, H - from);
    land.globalCompositeOperation = "source-over";
  };

  // three bundles: each starts packed on the top of the horizon and opens under its step
  const build = () => {
    const narrow = W < 860;
    const gap = Math.min(20, Math.max(12, W * 0.013));
    const edge = narrow ? W * 0.19 : (W - 2 * gap) / 6;
    const tops = [edge, W / 2, W - edge];
    const fan = narrow ? W * 0.12 : Math.min(W * 0.105, 170);
    const root = narrow ? W * 0.12 : Math.min(W * 0.085, 140);
    const base = narrow ? W * 0.1 : Math.min(W * 0.07, 112);
    const N = narrow ? 11 : 26;
    // fixed sequence instead of random: the picture is the same after every resize
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    strands = [];
    tops.forEach((tx, b) => {
      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * 2 - 1, j = rnd() - 0.5;
        const x0 = W / 2 + (b - 1) * root + u * base * 0.5, y0 = ground(x0) + 1;
        const x3 = tx + (u + j * 0.12) * fan;
        strands.push({
          p: [x0, y0, x0 + j * 10, y0 - A * (0.5 + rnd() * 0.22), x3 - j * 14, A * (0.46 + rnd() * 0.22), x3, 0],
          a: 0.16 + rnd() * 0.34 * (1 - Math.abs(u) * 0.5),
          b,
        });
      }
    });
    const count = narrow ? 9 : 21;
    pulses = Array.from({ length: count }, (_, i) => ({ b: i % 3, wait: (i / count) * 3.4 + rnd() * 0.5, t: 0 }));
    pulses.forEach(aim);
  };
  function aim(q) {
    const own = strands.length / 3;
    q.s = strands[q.b * own + Math.floor(Math.random() * own)];
    q.dur = 2.1 + Math.random() * 1.5;
  }

  const paintFib = () => {
    fib.clearRect(0, 0, W, H);
    fib.globalCompositeOperation = "lighter";
    for (const s of strands) {
      const p = s.p, rgb = TONES[s.b];
      const g = fib.createLinearGradient(0, p[1], 0, 0);
      g.addColorStop(0, `rgba(255,255,255,${s.a + 0.28})`);
      g.addColorStop(0.2, `rgba(${rgb},${s.a})`);
      g.addColorStop(0.62, `rgba(${rgb},${s.a * 0.42})`);
      g.addColorStop(1, `rgba(${rgb},${s.a * 0.85})`);
      fib.strokeStyle = g; fib.lineWidth = 0.85;
      fib.beginPath(); fib.moveTo(p[0], p[1]); fib.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); fib.stroke();
      fib.fillStyle = `rgba(${rgb},${Math.min(1, s.a * 1.7)})`; fib.fillRect(p[6] - 0.9, 0, 1.8, 3);
    }
    glow(fib, W / 2, A, Math.min(260, W * 0.4), 44, "255,255,255", 0.55);
    fib.globalCompositeOperation = "source-over";
  };

  const point = (p, t) => {
    const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
    return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
  };
  const ease = (v) => v * v * (3 - 2 * v);
  const TAIL = 0.17, SEG = 12;
  const paintLive = (dt) => {
    live.clearRect(0, 0, W, A + sag + 24);
    live.globalCompositeOperation = "lighter"; live.lineCap = "round";
    for (const q of pulses) {
      if (q.wait > 0) { q.wait -= dt; continue; }
      q.t += dt / q.dur;
      if (q.t >= 1 + TAIL) { q.t = 0; q.wait = Math.random() * 0.9; aim(q); continue; }
      const rgb = TONES[q.b];
      let prev = null;
      for (let i = 0; i <= SEG; i++) {
        const v = q.t - TAIL * (1 - i / SEG);
        if (v < 0 || v > 1) { prev = null; continue; }
        const pt = point(q.s.p, ease(v));
        if (prev) {
          const k = i / SEG;
          live.strokeStyle = `rgba(${rgb},${k * k * 0.95})`; live.lineWidth = 0.6 + k * 1.5;
          live.beginPath(); live.moveTo(prev[0], prev[1]); live.lineTo(pt[0], pt[1]); live.stroke();
        }
        prev = pt;
      }
      if (q.t < 1) { const h = point(q.s.p, ease(q.t)); glow(live, h[0], h[1], 11, 11, rgb, 0.85); }
      else glow(live, q.s.p[6], 1, 54, 6, rgb, Math.max(0, 1 - (q.t - 1) / TAIL)); // arrives under its step
    }
    live.globalCompositeOperation = "source-over";
  };

  const layout = () => {
    const w = sky.clientWidth, h = sky.clientHeight;
    if (!w || (w === W && h === H)) return;
    W = w; H = h;
    A = parseFloat(getComputedStyle(flow).getPropertyValue("--crest")) || 250;
    sag = W < 860 ? 40 : Math.min(112, W * 0.065);
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.6, Math.sqrt(2.2e6 / (W * H)));
    cvs.forEach((c, i) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); ctxs[i].setTransform(dpr, 0, 0, dpr, 0, 0); });
    build(); paintLand(); paintFib();
  };

  let raf = 0, last = 0, seen = false, opened = false, startAt = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (last && (now - last < GAP || (lite && window.fcSpeed > 0.4))) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    if (now >= startAt) paintLive(dt);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  const play = () => { if (!raf && seen && opened && !document.hidden) raf = requestAnimationFrame(frame); };

  layout();
  if ("ResizeObserver" in window) new ResizeObserver(layout).observe(sky);
  if (!("IntersectionObserver" in window) || still) return;
  flow.classList.add("is-armed");
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (e.intersectionRatio >= 0.3 && !opened) { opened = true; flow.classList.add("is-on"); startAt = performance.now() + 1500; }
    seen ? play() : stop();
  }, { threshold: [0, 0.3] }).observe(flow);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
})();

} catch (e) { console.error(e); }
;
/* easy.js */
try {
/* FansCash — hub #easy: play both sides at once. The AI side is finished and published
   while the constructor side is still going through its manual steps. */
(() => {
  const box = document.getElementById("ezBox"); if (!box) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const steps = [...box.querySelectorAll(".ez__todo li")];
  const [oldN, fcN] = box.querySelectorAll("[data-ez-n]");
  const me = box.querySelector(".ez__m--me"), ai = box.querySelector(".ez__m--ai"), apply = box.querySelector(".ez__apply");
  const replay = box.querySelector(".ez__replay");
  let timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  const reset = () => {
    timers.forEach(clearTimeout); timers = [];
    box.classList.add("anim", "reset");
    [...steps, me, ai, apply].forEach((el) => el.classList.remove("on", "tap", "done"));
    oldN.textContent = fcN.textContent = "0";
    replay.hidden = true;
    void box.offsetWidth;
    box.classList.remove("reset");
  };

  const play = () => {
    reset();
    at(200, () => { me.classList.add("on"); fcN.textContent = "1"; });
    at(1100, () => ai.classList.add("on"));
    at(1900, () => apply.classList.add("on"));
    at(2800, () => apply.classList.add("tap"));
    at(3050, () => { apply.classList.add("done"); fcN.textContent = "2"; });
    steps.forEach((li, i) => at(200 + i * 620, () => { li.classList.add("on"); oldN.textContent = String(i + 1); }));
    at(200 + steps.length * 620, () => { replay.hidden = false; });
  };

  reset();
  replay.addEventListener("click", play);
  new IntersectionObserver((ents, io) => {
    if (!ents[0].isIntersecting) return;
    io.disconnect(); play();
  }, { threshold: 0.25 }).observe(box);
})();

} catch (e) { console.error(e); }
;
/* uni.js */
try {
/* FansCash — #universe. A request is typed, the AI writes the code, a spark flies from the
   console and a new module appears around your product. Modules are real DOM text in fixed
   slots (always crisp, never overlap); the loop moves things with transform and opacity. */
(() => {
  const stage = document.getElementById("uniStage"); if (!stage) return;
  const $ = (s) => stage.querySelector(s);
  const sky = $(".uni__sky"), map = $(".uni__map"), mods = $(".uni__mods"), spark = $(".uni__spark");
  const ai = $(".uni__ai"), textEl = $(".uni__text"), countEl = $(".uni__count b");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const TAU = Math.PI * 2;

  const IDEAS = [
    ["Колесо удачи", "Добавь колесо удачи: приз за продление"],
    ["Уровни фанатов", "Сделай уровни фанатов с наградами за каждый"],
    ["Витрина клипов", "Собери витрину клипов с покупкой по одному"],
    ["Квест", "Придумай квест из пяти заданий со скидкой в конце"],
    ["Подарки", "Пусть подписку можно будет подарить другу"],
    ["Чаевые", "Добавь чаевые с благодарностью в ответ"],
    ["Аукцион", "Устрой аукцион за персональное видео"],
    ["Календарь", "Сделай календарь выхода нового контента"],
    ["Мини-игра", "Добавь мини-игру с бонусными днями"],
    ["Заказ видео", "Сделай анкету для заказа видео"],
    ["Клуб VIP", "Открой клуб для тех, кто с вами полгода"],
    ["Серия дней", "Награждай за семь дней подряд в боте"],
    ["Тайный бокс", "Продавай тайный бокс с контентом"],
    ["Голосование", "Пусть фанаты выбирают тему следующей съёмки"],
  ];
  const TONES = ["#b996ff", "#ff8ad4", "#79b8ff"];

  // slot = [orbit, angle°]; the order keeps the picture balanced while it fills up
  const WIDE = [[1, 196], [1, -16], [0, 90], [0, -90], [1, 160], [1, 20], [0, 180], [0, 0]];
  const NARROW = [[1, 238], [1, 58], [1, -58], [1, 122], [0, -90], [0, 90]];

  const START = 3, TYPE = 750, CODE = 600, FLY = 500, REST = 650, INTRO = 600;

  /* ---------- scene ---------- */
  const svg = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.appendChild(el); return el;
  };

  // quiet stars, placed once; a fixed seed so the sky is the same on every visit
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = $(".uni__stars");
  for (let i = 0; i < 80; i++) {
    const c = svg("circle", { cx: (rnd() * 100).toFixed(2) + "%", cy: (rnd() * 100).toFixed(2) + "%", r: (0.5 + rnd() * 0.9).toFixed(2), opacity: (0.14 + rnd() * 0.42).toFixed(2) }, stars);
    if (i % 10 === 0) { c.setAttribute("class", "is-twinkle"); c.style.animationDelay = -(rnd() * 4).toFixed(2) + "s"; }
  }

  const gOrbits = svg("g", { class: "uni__rings" }, map);
  const gLinks = svg("g", {}, map);
  const orbitEls = [svg("ellipse", {}, gOrbits), svg("ellipse", {}, gOrbits)];
  const lights = [...stage.querySelectorAll(".uni__light")];
  // [orbit, start angle, radians per second]
  const LIGHTS = [[0, 0.6, 0.6], [1, 3.4, -0.38], [1, 0.2, -0.38]];

  let spec = null, geo = null, slots = [];
  const fill = (i, idea) => {
    const slot = slots[i]; slot.idea = idea;
    slot.name.textContent = IDEAS[idea % IDEAS.length][0];
    slot.el.style.setProperty("--c", TONES[idea % TONES.length]);
    slot.el.classList.add("is-on"); slot.line.classList.add("is-on");
  };
  const clear = (i) => { slots[i].idea = null; slots[i].el.classList.remove("is-on", "is-new"); slots[i].line.classList.remove("is-on"); };

  const build = (list) => {
    const keep = slots.map((x) => x.idea).filter((x) => x !== null);
    mods.textContent = ""; gLinks.textContent = "";
    slots = list.map((_, i) => {
      const el = document.createElement("div"); el.className = "uni__mod";
      el.innerHTML = "<div><span><i></i><b></b></span></div>";
      el.style.setProperty("--d", (-i * 0.9) + "s");
      mods.appendChild(el);
      return { el, name: el.querySelector("b"), line: svg("line", { pathLength: 1 }, gLinks), idea: null, x: 0, y: 0 };
    });
    keep.slice(-list.length).forEach((idea, i) => fill(i, idea));
  };

  const drawLights = () => {
    lights.forEach((el, i) => {
      const [ring, from, v] = LIGHTS[i], a = from + time * 0.001 * v;
      el.style.transform = `translate3d(${(geo.cx + Math.cos(a) * geo.rings[ring][0]).toFixed(2)}px, ${(geo.cy + Math.sin(a) * geo.rings[ring][1]).toFixed(2)}px, 0)`;
    });
  };

  let time = 0, clock = 0, next = START, total = START, typed = -1, phase = "", born = false;

  const layout = () => {
    const W = sky.clientWidth, H = sky.clientHeight;
    if (!W || !H) return false;
    const narrow = W < 640;
    const want = narrow ? NARROW : WIDE;
    if (want !== spec) { spec = want; build(spec); }
    const cx = W / 2, cy = H / 2;
    const rings = narrow
      ? [[W * 0.31, H * 0.26], [W * 0.47, H * 0.47]]
      : [[Math.min(W * 0.235, 300), H * 0.3], [Math.min(W * 0.4, 540), H * 0.45]];
    geo = { cx, cy, rings };
    map.setAttribute("viewBox", `0 0 ${W} ${H}`);
    rings.forEach(([rx, ry], i) => {
      const o = orbitEls[i]; o.setAttribute("cx", cx); o.setAttribute("cy", cy); o.setAttribute("rx", rx); o.setAttribute("ry", ry);
    });
    spec.forEach(([ring, deg], i) => {
      const a = deg * TAU / 360, slot = slots[i];
      slot.x = cx + Math.cos(a) * rings[ring][0]; slot.y = cy + Math.sin(a) * rings[ring][1];
      slot.el.style.transform = `translate3d(${slot.x.toFixed(1)}px, ${slot.y.toFixed(1)}px, 0)`;
      slot.line.setAttribute("x1", cx); slot.line.setAttribute("y1", cy);
      slot.line.setAttribute("x2", slot.x); slot.line.setAttribute("y2", slot.y);
    });
    drawLights();
    return true;
  };

  /* ---------- motion ---------- */
  const setPhase = (p) => { if (p !== phase) { phase = p; ai.dataset.phase = p; } };

  const bump = () => {
    countEl.textContent = ++total;
    if (countEl.animate) countEl.animate([{ opacity: 0, transform: "translate3d(0, .8em, 0)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.22, 1, .36, 1)" });
  };

  // restart a one-off CSS animation without forcing a layout
  const replay = (el, cls) => { el.classList.remove(cls); requestAnimationFrame(() => el.classList.add(cls)); };

  // the spark: from the console up to the free slot, along a soft arc
  const flySpark = (f, slot) => {
    const x0 = geo.cx, y0 = geo.cy * 2 + 40;
    const qx = x0 + (slot.x - x0) * 0.1, qy = slot.y + (y0 - slot.y) * 0.1;
    const u = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2, v = 1 - u;
    const x = v * v * x0 + 2 * v * u * qx + u * u * slot.x, y = v * v * y0 + 2 * v * u * qy + u * u * slot.y;
    const dx = 2 * v * (qx - x0) + 2 * u * (slot.x - qx), dy = 2 * v * (qy - y0) + 2 * u * (slot.y - qy);
    spark.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
    spark.style.opacity = Math.max(0, Math.min(1, f * 8, (1 - f) * 7)).toFixed(3);
  };

  const script = () => {
    const idea = next % IDEAS.length, prompt = IDEAS[idea][1], i = next % slots.length;
    const slot = slots[i];
    if (clock < TYPE) {
      setPhase("type");
      const n = Math.ceil(prompt.length * Math.min(1, clock / (TYPE * 0.8)));
      if (n !== typed) { typed = n; textEl.textContent = prompt.slice(0, n); }
      return;
    }
    if (typed !== prompt.length) { typed = prompt.length; textEl.textContent = prompt; }
    if (clock < TYPE + CODE + FLY) {
      setPhase("code");
      if (slot.idea !== null && !born) clear(i); // the oldest module makes room
      const f = (clock - TYPE - CODE) / FLY;
      if (f > 0) flySpark(f, slot);
      return;
    }
    if (!born) {
      born = true; spark.style.opacity = 0; setPhase("done");
      fill(i, next); bump();
      replay(slot.el, "is-new"); replay(stage, "is-hit");
    }
    if (clock >= TYPE + CODE + FLY + REST) { clock = 0; next += 1; born = false; typed = -1; }
  };

  /* ---------- run ---------- */
  stage.classList.add("is-js");
  if (!layout()) return;

  let raf = 0, last = 0, seen = false, started = false;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const ms = Math.min(48, last ? now - last : 16); last = now;
    time += ms; drawLights();
    if (started && time > INTRO) { clock += ms; script(); }
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; stage.classList.remove("is-live"); };
  const play = () => {
    if (raf || !seen || document.hidden || still) return;
    stage.classList.add("is-live"); raf = requestAnimationFrame(frame);
  };
  const intro = () => {
    if (started) return; started = true; time = 0;
    stage.classList.add("is-in");
    for (let i = 0; i < START; i++) setTimeout(() => { if (slots[i].idea === null) fill(i, i); }, 150 + i * 110);
  };

  const poster = () => {
    slots.forEach((_, i) => fill(i, i));
    total = slots.length; countEl.textContent = total;
    textEl.textContent = IDEAS[0][1]; setPhase("done");
  };
  if (still) { started = true; stage.classList.add("is-in"); poster(); }

  let timer = 0;
  const relayout = () => { const had = spec; if (layout() && still && had !== spec) poster(); };
  if ("ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(relayout, 60); }).observe(sky);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) return stop();
      if (e.intersectionRatio >= 0.3) intro();
      play();
    }, { threshold: [0, 0.3] }).observe(stage);
  } else { seen = true; intro(); play(); }
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
})();

/* the finale: three words rise once */
(() => {
  const box = document.getElementById("uniFinal"); if (!box) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.classList.add("is-armed");
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { box.classList.add("is-on"); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(box);
})();

} catch (e) { console.error(e); }
;
/* mcp.js */
try {
/* FansCash — .mcp: play the example request once, when the chat comes into view.
   Without JS or with reduced motion the finished chat is simply visible. */
(() => {
  const box = document.querySelector(".mcp"); if (!box) return;
  const chat = box.querySelector(".mcp__chat");
  if (!chat || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.classList.add("is-armed");
  const io = new IntersectionObserver((list) => {
    if (list.some((e) => e.isIntersecting)) { box.classList.add("is-on"); io.disconnect(); }
  }, { threshold: 0.45 });
  io.observe(chat);
})();

} catch (e) { console.error(e); }
;
/* manifest.js */
try {
/* FansCash — #manifest: the headline is played as a scene. Words slam in, «ограничения» gets caged,
   a blade of light cuts it apart, «только ваша свобода» bursts out. CSS runs the timeline
   (transform/opacity); this file splits the letters and throws the shards.
   Without JS or with reduced motion the headline is simply there. */
(() => {
  const root = document.getElementById("manifest");
  if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const stage = root.querySelector(".mf__stage"), free = root.querySelector(".mf__free"), cut = root.querySelector(".mf__cut");
  const cv = root.querySelector(".mf__cv"), ctx = cv.getContext("2d");
  const SLASH_MS = 1750; // the same moment as the delays in manifest.css

  /* letters of the answer, each with its own colour of the brand gradient */
  const STOPS = [[201, 173, 255], [173, 125, 255], [231, 122, 232], [255, 134, 207]];
  const mix = (t) => {
    const x = t * (STOPS.length - 1), i = Math.min(STOPS.length - 2, x | 0), f = x - i;
    return `rgb(${STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * f)).join(",")})`;
  };
  // split on the ordinary space only: &nbsp; keeps word pairs together
  const words = free.textContent.trim().split(" ");
  const total = words.join("").replace(/\s/g, "").length;
  let n = 0;
  free.textContent = "";
  words.forEach((w, wi) => {
    const box = document.createElement("span"); box.className = "mf__word";
    [...w].forEach((ch) => {
      if (!ch.trim()) { box.appendChild(document.createTextNode(ch)); return; }
      const l = document.createElement("span");
      l.className = "mf__ch"; l.textContent = ch; l.dataset.ch = ch;
      l.style.setProperty("--i", n); l.style.setProperty("--c", mix(n / (total - 1))); n++;
      box.appendChild(l);
    });
    if (wi) free.appendChild(document.createTextNode(" "));
    free.appendChild(box);
  });
  root.classList.add("is-armed");

  /* shards of light thrown from the cut; the canvas works for a second and a half and stops */
  let raf = 0;
  const burst = () => {
    const box = cv.getBoundingClientRect(), c = cut.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5), small = innerWidth < 700;
    cv.width = box.width * dpr; cv.height = box.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const y = c.top - box.top + c.height * .52;
    const colors = ["#fff", "#d9c8ff", "#b996ff", "#ff8ad4"];
    const parts = Array.from({ length: small ? 60 : 170 }, (_, i) => {
      const up = i % 2 ? 1 : -1, a = up * (Math.PI / 2) + (Math.random() - .5) * 2.4;
      const v = (small ? 160 : 260) + Math.random() * (small ? 380 : 820);
      return { x: c.left - box.left + Math.random() * c.width, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75,
        life: .6 + Math.random() * .9, w: .6 + Math.random() * 2.2, c: colors[i % 4] };
    });
    const t0 = performance.now(); let last = t0;
    const frame = (now) => {
      const t = (now - t0) / 1000, dt = Math.max(0, Math.min(.04, (now - last) / 1000)); last = now;
      ctx.clearRect(0, 0, box.width, box.height);
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      let alive = 0;
      for (const p of parts) {
        if (t > p.life) continue;
        alive++;
        p.vx *= 1 - 2.6 * dt; p.vy = p.vy * (1 - 2.6 * dt) + 260 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.min(1, 1 - t / p.life); ctx.strokeStyle = p.c; ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); ctx.stroke();
      }
      if (alive) raf = requestAnimationFrame(frame); else ctx.clearRect(0, 0, box.width, box.height);
    };
    raf = requestAnimationFrame(frame);
  };

  // the scene plays once; after that the headline stays on screen for good
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || e.intersectionRatio < .55) return;
    io.disconnect();
    root.classList.add("is-play");
    setTimeout(burst, SLASH_MS);
  }, { threshold: .55 });
  io.observe(stage);
})();

} catch (e) { console.error(e); }
;
/* simple.js */
try {
/* FansCash — #simple: a catalogue of switches over one simple base. */
(() => {
  const box = document.getElementById("spBox");
  if (!box) return;
  const switches = [...box.querySelectorAll('[role="switch"]')];
  const presets = [...box.querySelectorAll("[data-sp]")];
  const count = box.querySelector("[data-sp-n]");
  const isOn = (s) => s.getAttribute("aria-checked") === "true";

  const paint = () => {
    const n = switches.filter(isOn).length;
    count.textContent = n + 1; // the base is always on
    presets.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.sp === "one" ? n === 0 : n === switches.length)));
  };

  box.addEventListener("click", (e) => {
    const preset = e.target.closest("[data-sp]");
    if (preset) {
      switches.forEach((s) => s.setAttribute("aria-checked", String(preset.dataset.sp === "all")));
      return paint();
    }
    const sw = e.target.closest('[role="switch"]');
    if (!sw) return;
    sw.setAttribute("aria-checked", String(!isOn(sw)));
    paint();
  });
})();

} catch (e) { console.error(e); }