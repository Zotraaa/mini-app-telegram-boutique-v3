/* Animations : bulle de verre, chiffres, apparitions, intro d'ouverture */
(function () {
  const { esc, t } = MB;
  const reduced = () => MB.reducedMotion();
  const SPRING = "cubic-bezier(.34,1.4,.5,1)";

  /* ---------- Bulle de verre (style « liquid glass ») ----------
     container : élément qui contient les options ; l'option active porte la classe .on
     La bulle glisse vers l'option active en s'étirant puis se pose. */
  MB.liquid = (container, animate) => {
    if (!container) return;
    container.classList.add("lq");
    let b = container.querySelector(":scope > .lq-bubble");
    const first = !b;
    if (first) {
      b = document.createElement("span");
      b.className = "lq-bubble";
      container.prepend(b);
      new ResizeObserver(() => MB.liquid(container, false)).observe(container);
    }
    const on = container.querySelector(":scope > .on");
    if (!on) { b.style.opacity = "0"; return; }
    const to = { x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight };
    const from = b._pos;
    b._pos = to;
    const place = (p) => { b.style.transform = "translate(" + p.x + "px," + p.y + "px)"; b.style.width = p.w + "px"; b.style.height = p.h + "px"; b.style.opacity = "1"; };
    if (!from || animate === false || reduced() || (from.x === to.x && from.y === to.y && from.w === to.w)) {
      if (b._anim) b._anim.cancel();
      place(to); return;
    }
    if (b._anim) b._anim.cancel();
    // Pendant le trajet : la bulle s'étire, grossit et déborde un peu, comme une goutte
    const midX = Math.min(from.x, to.x), midW = Math.max(from.x + from.w, to.x + to.w) - midX;
    const stretch = Math.min(midW, Math.max(from.w, to.w) * 1.6);
    const cx = (from.x + from.w / 2 + to.x + to.w / 2) / 2;
    const mh = Math.max(from.h, to.h);
    const k = [
      { transform: "translate(" + from.x + "px," + from.y + "px) scale(1)", width: from.w + "px", height: from.h + "px" },
      { transform: "translate(" + (cx - stretch / 2) + "px," + ((from.y + to.y) / 2 - mh * 0.12) + "px) scale(1)", width: stretch + "px", height: mh * 1.24 + "px", offset: 0.42 },
      { transform: "translate(" + to.x + "px," + to.y + "px) scale(1)", width: to.w + "px", height: to.h + "px" }
    ];
    place(to);
    const M = MB.motion();
    b._anim = b.animate(k, { duration: (M.k === "spring" ? 560 : 520) * M.d, easing: M.k === "neon" ? "cubic-bezier(.3,.9,.3,1)" : M.ease });
    b.classList.remove("wob"); void b.offsetWidth; b.classList.add("wob");
  };
  // Sélectionne une option d'un groupe et fait glisser la bulle
  MB.select = (container, el) => {
    Array.from(container.children).forEach((x) => x.classList && x.classList.toggle("on", x === el));
    MB.liquid(container, true);
  };

  /* ---------- Barre du bas : bulle de verre façon X/Twitter ----------
     Au repos : pas de bulle, l'onglet choisi est simplement blanc.
     Au changement : une bulle de verre transparente apparaît sur l'ancien onglet,
     plus haute que la barre, s'étire jusqu'au nouvel onglet en grossissant les icônes
     qu'elle survole (effet loupe), se pose avec un petit rebond, puis s'efface. */
  MB.navGlass = (nav, from, to) => {
    if (!nav || from == null || from < 0 || to < 0 || from === to || reduced()) return;
    const tabs = Array.from(nav.querySelectorAll(":scope > a"));
    const A = tabs[from], B = tabs[to]; if (!A || !B) return;
    let g = nav.querySelector(":scope > .nav-glass");
    if (!g) { g = document.createElement("span"); g.className = "nav-glass"; nav.prepend(g); }
    g.getAnimations().forEach((x) => x.cancel());
    // Rail vertical : la bulle glisse de haut en bas, déborde à gauche et à droite
    if (nav.clientHeight > nav.clientWidth) {
      const pv = 4, ov = 7, hh = A.offsetHeight + pv * 2, ww = nav.clientWidth + ov * 2;
      const y0 = A.offsetTop - pv, y1 = B.offsetTop - pv, top0 = Math.min(y0, y1), spanV = Math.abs(y1 - y0) + hh, xx = -ov - 1;
      g.style.width = ww + "px"; g.style.height = hh + "px";
      const TV = (yy, s) => "translate(" + xx + "px," + yy + "px) scale(" + s + ")";
      const DV = Math.round(760 * Math.max(0.6, MB.motion().d));
      g.animate([
        { transform: TV(y0, 0.86), height: hh + "px", opacity: 0, offset: 0 },
        { transform: TV(y0, 1), height: hh + "px", opacity: 1, offset: 0.14 },
        { transform: TV(top0, 1), height: spanV + "px", opacity: 1, offset: 0.42, easing: "cubic-bezier(.3,.7,.2,1)" },
        { transform: TV(y1, 1), height: hh + "px", opacity: 1, offset: 0.72 },
        { transform: TV(y1, 0.9), height: hh + "px", opacity: 0, offset: 1 }
      ], { duration: DV, easing: "cubic-bezier(.25,.8,.25,1)" });
      return;
    }
    const pad = 4, over = 7;
    const w = A.offsetWidth + pad * 2, h = nav.clientHeight + over * 2;
    const x0 = A.offsetLeft - pad, x1 = B.offsetLeft - pad;
    const left = Math.min(x0, x1), span = Math.abs(x1 - x0) + w;
    const y = -over - 1; // déborde en haut et en bas
    g.style.width = w + "px"; g.style.height = h + "px";
    const T = (x, sx, sy) => "translate(" + x + "px," + y + "px) scale(" + sx + "," + sy + ")";
    const D = Math.round(760 * Math.max(0.6, MB.motion().d));
    g.animate([
      { transform: T(x0, 0.86, 0.86), width: w + "px", opacity: 0, offset: 0 },
      { transform: T(x0, 1, 1), width: w + "px", opacity: 1, offset: 0.14 },
      { transform: T(left, 1, 0.94), width: span + "px", opacity: 1, offset: 0.42, easing: "cubic-bezier(.3,.7,.2,1)" },
      { transform: T(x1 - 3, 1, 1.03), width: w + 6 + "px", opacity: 1, offset: 0.6 },
      { transform: T(x1, 1, 1), width: w + "px", opacity: 1, offset: 0.72 },
      { transform: T(x1, 0.9, 0.9), width: w + "px", opacity: 0, offset: 1 }
    ], { duration: D, easing: "cubic-bezier(.25,.8,.25,1)", fill: "none" });
    // Effet loupe : chaque icône grossit quand la bulle passe dessus
    const dir = to > from ? 1 : -1;
    tabs.forEach((tab, i) => {
      const between = (i - from) * dir; const dist = Math.abs(to - from);
      if (between < 0 || between > dist) return;
      const svg = tab.querySelector("svg"); if (!svg) return;
      const at = 0.14 + (dist ? between / dist : 0) * 0.46; // moment où la bulle est au-dessus
      const k = [{ transform: "scale(1)", offset: 0 }];
      if (at - 0.12 > 0) k.push({ transform: "scale(1)", offset: at - 0.12 });
      k.push({ transform: "scale(1.28)", offset: at });
      k.push({ transform: "scale(1)", offset: Math.min(1, at + 0.16) });
      if (at + 0.16 < 1) k.push({ transform: "scale(1)", offset: 1 });
      svg.animate(k, { duration: D, easing: "ease-out" });
    });
  };

  /* ---------- Chiffres qui défilent ---------- */
  /* ---------- Odomètre : chaque chiffre qui change roule dans sa case (largeur fixe).
     Au repos, seul le vrai chiffre est dans la page (lecture d'écran et copie restent justes). ---------- */
  MB.odo = (el, text) => {
    const chars = Array.from(text);
    const isD = (c) => /\d/.test(c);
    let box = el.querySelector(":scope > .odo");
    const sig = chars.map((c) => (isD(c) ? "d" : c)).join("");
    if (!box || box._sig !== sig) {
      box = document.createElement("span"); box.className = "odo"; box._sig = sig;
      box.innerHTML = chars.map((c) => isD(c) ? '<span class="odo-d" data-v="' + c + '"><span class="odo-v">' + c + "</span></span>" : '<span class="odo-c">' + MB.esc(c) + "</span>").join("");
      el.replaceChildren(box);
      return;
    }
    const ds = box.querySelectorAll(".odo-d"); let i = 0;
    const pop = MB.springs ? MB.springs().pop : { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" };
    chars.forEach((c) => {
      if (!isD(c)) return;
      const d = ds[i++]; const cur = d.dataset.v;
      if (cur === c) return;
      d.dataset.v = c;
      const up = Number(c) > Number(cur);
      d.querySelectorAll(".odo-v.old").forEach((x) => x.remove());
      const old = d.querySelector(".odo-v"), nv = document.createElement("span");
      nv.className = "odo-v"; nv.textContent = c;
      if (!old || reduced()) { d.replaceChildren(nv); return; }
      old.classList.add("old"); d.appendChild(nv);
      old.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(" + (up ? -100 : 100) + "%)", opacity: 0 }], { duration: 260, easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards" }).onfinish = () => old.remove();
      nv.animate([{ transform: "translateY(" + (up ? 100 : -100) + "%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: pop.duration, easing: pop.easing });
    });
  };
  MB.countTo = (el, cents, fmt) => {
    if (!el) return;
    fmt = fmt || MB.money;
    const pa = MB.cfg && MB.cfg.theme.priceAnim;
    if (pa === "odo") { el._v = cents; MB.odo(el, fmt(cents)); return; }
    if (pa === "fixed") { el._v = cents; el.textContent = fmt(cents); return; }
    const from = el._v == null ? cents : el._v;
    el._v = cents;
    if (el._raf) cancelAnimationFrame(el._raf);
    if (from === cents || reduced()) { el.textContent = fmt(cents); return; }
    const t0 = performance.now(), d = 420 * Math.max(0.5, MB.motion().d);
    const step = (now) => {
      const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(from + (cents - from) * e));
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
    el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  };

  /* ---------- Apparitions en cascade (flou + montée) ---------- */
  let io = null;
  MB.reveal = (root) => {
    const els = Array.from((root || document).querySelectorAll(".rv:not(.in)"));
    if (reduced() || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    if (!io) io = new IntersectionObserver((entries) => {
      if (MB.studio && MB.studio()) {
        const vis = entries.filter((en) => en.isIntersecting).map((en) => en.target);
        vis.forEach((t) => io.unobserve(t));
        MB.studioReveal(vis); return;
      }
      let n = 0;
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.style.transitionDelay = Math.min(n++, 8) * 55 + "ms";
        en.target.classList.add("in");
        io.unobserve(en.target);
        setTimeout(() => { en.target.style.transitionDelay = ""; }, 1200);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach((e) => io.observe(e));
  };

  /* ---------- Texte mot par mot ---------- */
  MB.words = (text, base) => String(text || "").split(/\s+/).filter(Boolean)
    .map((w, i) => '<span class="w" style="animation-delay:' + ((base || 0) + i * 55) + 'ms">' + t(w) + "</span>").join(" ");

  /* ---------- Intro d'ouverture ---------- */
  const DUR = { short: 1100, normal: 1800, long: 2800 };
  MB.splash = (preview) => new Promise((resolve) => {
    const c = MB.cfg, I = c.intro, s = c.shop;
    const pfx = !reduced() && MB.introFx ? MB.introFx(I) : null;
    const total = reduced() ? 350 : Math.max(pfx ? 2600 : 0, DUR[I.duration] || 1800);
    const el = document.createElement("div");
    el.id = "splash";
    el.className = "sp-" + (reduced() ? "fade" : I.style || "zoom");
    el.style.setProperty("--sp-d", total + "ms");
    if (I.bg) el.style.background = I.bg;
    const mu = I.media ? MB.mediaUrl(I.media) : "";
    const isVid = mu && /^video\//.test(MB.mediaType(I.media));
    let inner = "";
    if (mu) inner = isVid ? '<video class="sp-media" src="' + esc(mu) + '" autoplay muted playsinline></video>' : '<img class="sp-media" src="' + esc(mu) + '" alt="">';
    else {
      if (I.showLogo) inner += '<div class="sp-logo">' + MB.logoHtml(Math.max(80, Math.min(140, s.logoSize * 1.4))) + "</div>";
      if (I.showName) {
        const name = I.style === "letters" ? Array.from(s.name || "").map((ch, i) => '<span style="animation-delay:' + (200 + i * 70) + 'ms">' + (ch === " " ? "&nbsp;" : esc(ch)) + "</span>").join("") : t(s.name);
        inner += '<div class="sp-name">' + name + "</div>";
      }
      if (I.text) inner += '<div class="sp-text">' + t(I.text) + "</div>";
    }
    el.innerHTML = '<div class="sp-halo"></div><div class="sp-in">' + inner + "</div>";
    document.body.appendChild(el);
    // Objets animés de l'ouverture (feuilles, têtes, étoiles…)
    let stopFx = null;
    if (pfx) { const cv = document.createElement("canvas"); cv.className = "sp-fx"; el.insertBefore(cv, el.firstChild); stopFx = MB.particles(cv, pfx); }
    let done = false;
    const end = () => {
      if (done) return; done = true;
      el.classList.add("out");
      if (stopFx) setTimeout(stopFx, 700);
      resolve();
      setTimeout(() => el.remove(), 650);
    };
    el.addEventListener("click", end);
    if (isVid) {
      const v = el.querySelector("video");
      v.addEventListener("ended", end);
      v.addEventListener("error", () => setTimeout(end, 400));
      setTimeout(end, 8000);
    } else setTimeout(end, total);
  });
})();
