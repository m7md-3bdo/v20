/* =====================================================
   v20.0.0 — release page
   ===================================================== */

/* ---------- CONFIG ----------
   الرسايل بتتسجل في Google Form (والردود بتتجمع في Google Sheet عندك).
   حط هنا الـ FORM_ID وأرقام الـ entry بتوع السؤالين.
   لو سبتهم فاضيين، الزرار هيفتح الدايركت على إنستجرام كبديل.
*/
const CONFIG = {
  formId: "1FAIpQLSfg40JEsN09Ns2HGBVdfKoaEKOsmoZylbotkFqsIrEHcvPZIQ",
  nameEntry: "924358052",
  messageEntry: "1495447516",
  instagram: "m7md.3bdilwahab",
};

const RELEASE = Date.parse("2027-01-03T00:00:00+02:00");
const BUILD_START = Date.parse("2026-01-03T00:00:00+02:00");
const params = new URLSearchParams(location.search);
const PREVIEW = params.has("preview");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ---------- Background particles (light) ---------- */
function startFx() {
  const c = $("#fx");
  const g = c.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0;
  let h = 0;
  let parts = [];
  let running = true;
  let raf = 0;

  function resize() {
    w = innerWidth;
    h = innerHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 16000));
    parts = Array.from({ length: n }, () => {
      const big = Math.random() < 0.15;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: big ? 3 + Math.random() * 7 : 0.6 + Math.random() * 1.6,
        a: big ? 0.08 + Math.random() * 0.12 : 0.25 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.05 - Math.random() * 0.2,
        warm: Math.random() < 0.2,
        tw: Math.random() * Math.PI * 2,
      };
    });
  }

  function draw() {
    g.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.tw += 0.02;
      if (p.y < -20) {
        p.y = h + 20;
        p.x = Math.random() * w;
      }
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;
      const alpha = p.a * (0.7 + 0.3 * Math.sin(p.tw));
      g.fillStyle = p.warm
        ? `rgba(255,170,110,${alpha})`
        : `rgba(111,214,255,${alpha})`;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }
    if (running && !reduceMotion) raf = requestAnimationFrame(draw);
  }

  resize();
  draw();

  let t;
  addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(() => {
      resize();
      if (reduceMotion) draw();
    }, 200);
  });

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    cancelAnimationFrame(raf);
    if (running && !reduceMotion) raf = requestAnimationFrame(draw);
  });
}

/* ---------- Lock screen ---------- */
function startLock() {
  const pad = (n) => String(n).padStart(2, "0");
  const total = RELEASE - BUILD_START;

  function tick() {
    const now = Date.now();
    const left = RELEASE - now;

    if (left <= 0) {
      release();
      return;
    }

    const pct = Math.min(99.99, ((now - BUILD_START) / total) * 100);
    $("#pct").textContent = pct.toFixed(2);
    $("#barFill").style.width = pct + "%";

    const s = Math.floor(left / 1000);
    $("#cd").textContent = pad(Math.floor(s / 86400));
    $("#ch").textContent = pad(Math.floor((s % 86400) / 3600));
    $("#cm").textContent = pad(Math.floor((s % 3600) / 60));
    $("#cs").textContent = pad(s % 60);

    setTimeout(tick, 1000 - (now % 1000));
  }

  tick();
}

/* ---------- Released ---------- */
function release() {
  document.body.classList.remove("is-locked");
  $("#lock").remove();
  $("#app").hidden = false;
  document.title = "Mohamed v20.0 — Released";

  splitLetters();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => $(".hero").classList.add("is-in"));
  });

  observeReveals();
  navOnScroll();
  spotlight();
  setupForm();
  setupGallery();
}

function splitLetters() {
  const delays = { "t-ver": 300, "t-num": 650, "t-rel": 1150 };
  $$(".split").forEach((el) => {
    const text = el.textContent;
    const base = Object.entries(delays).find(([k]) => el.classList.contains(k));
    el.textContent = "";
    el.setAttribute("aria-hidden", "true");
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch;
      s.style.setProperty("--i", i);
      s.style.setProperty("--d", (base ? base[1] : 0) + "ms");
      el.appendChild(s);
    });
  });
}

function observeReveals() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
        if (e.target.id === "upd") installUpdate();
        if (e.target.classList.contains("ver")) bumpVersion();
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
  );

  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 90 + "ms";
    io.observe(el);
  });
}

function navOnScroll() {
  const nav = $(".nav");
  const on = () => nav.classList.toggle("is-scrolled", scrollY > 40);
  addEventListener("scroll", on, { passive: true });
  on();
}

function spotlight() {
  $$(".spot").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
}

/* Phone-style "installing update" */
function installUpdate() {
  const fill = $("#updFill");
  const state = $("#updState");
  const finish = () => {
    fill.style.width = "100%";
    state.textContent = "✓ Installed · تم التحديث";
    state.classList.add("is-done");
  };
  if (reduceMotion) {
    finish();
    return;
  }
  setTimeout(() => (fill.style.width = "100%"), 300);
  setTimeout(() => (state.textContent = "Installing... 64%"), 1200);
  setTimeout(finish, 2800);
}

/* 19 → 20 */
function bumpVersion() {
  const el = $("#verNew");
  if (reduceMotion) {
    el.textContent = "20";
    return;
  }
  const seq = ["19", "1_", "2_", "20"];
  seq.forEach((v, i) => setTimeout(() => (el.textContent = v), 400 + i * 160));
}

/* ---------- Messages ---------- */
function setupForm() {
  const form = $("#form");
  const status = $("#status");
  const btn = $("#send");
  const hasForm = CONFIG.formId && CONFIG.nameEntry && CONFIG.messageEntry;

  const wrap = $("#formWrap");
  const toggle = $("#openForm");

  toggle.addEventListener("click", () => {
    const open = wrap.hidden;
    wrap.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      wrap.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      setTimeout(() => form.name.focus({ preventScroll: true }), 450);
    }
  });

  if (localStorage.getItem("v20-sent")) showDone(localStorage.getItem("v20-sent"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const message = form.message.value.trim();

    if (!name || !message) {
      status.textContent = "اكتب اسمك ورسالتك الأول";
      return;
    }

    if (!hasForm) {
      try {
        await navigator.clipboard.writeText(message);
      } catch (_) {}
      status.textContent = "اتنسخت ✓ بنفتح الدايركت...";
      location.href = "https://ig.me/m/" + CONFIG.instagram;
      return;
    }

    btn.disabled = true;
    status.textContent = "بيتبعت...";

    const data = new URLSearchParams();
    data.append("entry." + CONFIG.nameEntry, name);
    data.append("entry." + CONFIG.messageEntry, message);

    try {
      await fetch(
        "https://docs.google.com/forms/d/e/" + CONFIG.formId + "/formResponse",
        { method: "POST", mode: "no-cors", body: data }
      );
      const no = "1";
      try {
        localStorage.setItem("v20-sent", no);
      } catch (_) {}
      showDone(no);
    } catch (err) {
      btn.disabled = false;
      status.textContent = "حصلت مشكلة في النت، جرب تاني";
    }
  });

  function showDone(no) {
    $("#issueNo").textContent = no;
    form.hidden = true;
    $("#done").hidden = false;
  }
}

/* ---------- Photo viewer (tap to open, swipe / arrows) ---------- */
function setupGallery() {
  const btns = [...$$(".shot__btn")];
  const lb = $("#lb");
  const img = $("#lbImg");
  const cap = $("#lbCap");
  const stage = $("#lbStage");
  let i = 0;
  let startX = 0;
  let dx = 0;
  let dragging = false;
  let lastFocus = null;
  let swiped = false;

  function show(n, dir = 0) {
    i = (n + btns.length) % btns.length;
    const b = btns[i];
    const caption = b.closest("figure").querySelector("figcaption").textContent;
    img.classList.add("is-dragging");
    img.style.opacity = "0";
    img.style.transform = `translateX(${dir * 40}px)`;
    img.onload = () => {
      requestAnimationFrame(() => {
        img.classList.remove("is-dragging");
        img.style.opacity = "1";
        img.style.transform = "none";
      });
    };
    img.src = b.dataset.full;
    cap.textContent = `${i + 1} / ${btns.length} · ${caption}`;
    // preload neighbours
    [i + 1, i - 1].forEach((k) => {
      const p = new Image();
      p.src = btns[(k + btns.length) % btns.length].dataset.full;
    });
  }

  function open(n) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(n);
    $("#lbClose").focus();
  }

  function close() {
    lb.hidden = true;
    document.body.style.overflow = "";
    img.removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }

  btns.forEach((b, n) => b.addEventListener("click", () => open(n)));
  $("#lbClose").addEventListener("click", close);
  $("#lbNext").addEventListener("click", () => show(i + 1, 1));
  $("#lbPrev").addEventListener("click", () => show(i - 1, -1));

  lb.addEventListener("click", (e) => {
    if (swiped) {
      swiped = false;
      return;
    }
    if (e.target === lb || e.target === stage) close();
  });

  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(i + 1, 1);
    if (e.key === "ArrowLeft") show(i - 1, -1);
  });

  // swipe
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    startX = e.clientX;
    dx = 0;
    img.classList.add("is-dragging");
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    img.style.transform = `translateX(${dx}px)`;
  });

  const end = () => {
    if (!dragging) return;
    dragging = false;
    img.classList.remove("is-dragging");
    swiped = Math.abs(dx) > 10;
    if (dx < -50) show(i + 1, 1);
    else if (dx > 50) show(i - 1, -1);
    else img.style.transform = "none";
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("pointerleave", end);
}

/* ---------- Boot ---------- */
startFx();
if (PREVIEW || Date.now() >= RELEASE) {
  release();
} else {
  startLock();
}
