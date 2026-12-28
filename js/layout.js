/* Mises en page : indicateurs d'onglet, menu plein écran, rangées qui défilent, effets au défilement */
(function () {
  const { esc, t } = MB;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const th = () => (MB.cfg && MB.cfg.theme) || {};
  const sp = (kind) => (MB.springs ? MB.springs()[kind] : { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
  const vertical = (nav) => nav.clientHeight > nav.clientWidth;

  /* ---------- Indicateur d'onglet : verre liquide, trait, point, encre, pilule, aucun ---------- */
  const geom = (nav, a, kind) => {
    const V = vertical(nav), x = a.offsetLeft, y = a.offsetTop, w = a.offsetWidth, h = a.offsetHeight;
    if (kind === "line") return V ? { x: (th().nav === "right" ? 0 : nav.clientWidth - 3), y: y + h * 0.22, w: 3, h: h * 0.56 } : { x: x + w * 0.28, y: nav.clientHeight - 6, w: w * 0.44, h: 3 };
    if (kind === "dot") return V ? { x: (th().nav === "right" ? 4 : nav.clientWidth - 10), y: y + h / 2 - 3, w: 6, h: 6 } : { x: x + w / 2 - 3, y: nav.clientHeight - 11, w: 6, h: 6 };
    const p = 4;
    return { x: x + p, y: y + p, w: w - p * 2, h: h - p * 2 };
  };
  const place = (el, g) => { el.style.transform = "translate(" + g.x + "px," + g.y + "px)"; el.style.width = g.w + "px"; el.style.height = g.h + "px"; };
  MB.navMove = (nav, from, to) => {
    if (!nav || to < 0) return;
    const kind = th().navInd || "glass";
    if (kind === "glass") return MB.navGlass && MB.navGlass(nav, from, to);
    if (kind === "none") return;
    const tabs = $$(":scope > a", nav), B = tabs[to]; if (!B) return;
    let ind = $(":scope > .nav-ind", nav);
    if (!ind) { ind = document.createElement("span"); ind.className = "nav-ind"; nav.prepend(ind); }
    const g1 = geom(nav, B, kind);
    const A = from != null && from >= 0 ? tabs[from] : null;
    ind.getAnimations().forEach((x) => x.cancel());
    place(ind, g1);
    if (!A || A === B || MB.reducedMotion()) return;
    const g0 = geom(nav, A, kind), V = vertical(nav), S = sp("page");
    const T = (g, extra) => ({ transform: "translate(" + g.x + "px," + g.y + "px)" + (extra || ""), width: g.w + "px", height: g.h + "px" });
    // Union des deux positions : le trait / la pilule / l'encre s'étire puis se resserre
    const U = V ? { x: g1.x, y: Math.min(g0.y, g1.y), w: g1.w, h: Math.max(g0.y + g0.h, g1.y + g1.h) - Math.min(g0.y, g1.y) }
                : { x: Math.min(g0.x, g1.x), y: g1.y, w: Math.max(g0.x + g0.w, g1.x + g1.w) - Math.min(g0.x, g1.x), h: g1.h };
    if (kind === "dot") {
      const mid = V ? { x: g1.x - 12, y: (g0.y + g1.y) / 2, w: 6, h: 6 } : { x: (g0.x + g1.x) / 2, y: g1.y - 16, w: 6, h: 6 };
      ind.animate([T(g0), Object.assign(T(mid, " scale(1.6)"), { offset: 0.45 }), T(g1)], { duration: S.duration, easing: "cubic-bezier(.3,.7,.3,1)" });
      return;
    }
    const k = [T(g0), Object.assign(T(U), { offset: 0.42 }), T(g1)];
    if (kind === "ink") { k[1].borderRadius = "30px"; k[2].borderRadius = "18px"; k[0].borderRadius = "18px"; }
    ind.animate(k, { duration: S.duration, easing: kind === "line" ? "cubic-bezier(.65,0,.35,1)" : S.easing });
  };

  /* ---------- Menu plein écran façon carte de restaurant ---------- */
  MB.buildMenu = () => {
    const nav = $("#nav"); if (!nav || $("#menubtn")) return;
    const btn = document.createElement("button"); btn.id = "menubtn"; btn.setAttribute("aria-label", "Ouvrir le menu");
    btn.innerHTML = "<i></i><span>Menu</span><span class=\"mb-badge\"></span>";
    const ov = document.createElement("div"); ov.id = "menuov"; ov.setAttribute("aria-label", "Menu");
    document.body.append(btn, ov);
    const paint = () => {
      const cur = (MB.route ? MB.route().name : "home");
      const tab = cur === "product" ? "catalog" : cur === "checkout" ? "cart" : cur;
      const n = MB.cartCount();
      const extra = { catalog: MB.cfg.products.length + " produits", cart: n ? n + " article" + (n > 1 ? "s" : "") : "", reviews: "", contact: "" };
      ov.innerHTML = '<button class="mo-close">Fermer</button><div class="mo-title">' + t(MB.cfg.shop.name) + "</div>" +
        $$(":scope > a", nav).map((a, i) => '<a href="' + a.getAttribute("href") + '" class="' + (a.dataset.tab === tab ? "on" : "") + '"><span class="mo-n">' + String(i + 1).padStart(2, "0") + '</span><span class="mo-l">' + esc(a.textContent.trim()) + '</span><span class="mo-dots"></span><span class="mo-r">' + esc(extra[a.dataset.tab] || "") + "</span></a>").join("") +
        '<div class="mo-foot">' + esc(MB.cfg.paiements || "") + "</div>";
      $(".mo-close", ov).onclick = close;
      $$("a", ov).forEach((a) => a.addEventListener("click", () => setTimeout(close, 10)));
    };
    const open = () => {
      paint(); ov.classList.add("open"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      if (!MB.reducedMotion()) {
        const pop = sp("pop");
        ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
        $$("a", ov).forEach((a, i) => a.animate([{ transform: "translateY(18px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: pop.duration, easing: pop.easing, delay: 40 + i * 45, fill: "backwards" }));
      }
    };
    const close = () => {
      if (!ov.classList.contains("open")) return;
      const shut = () => { ov.classList.remove("open"); ov.removeAttribute("role"); ov.removeAttribute("aria-modal"); };
      if (MB.reducedMotion()) return shut();
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-in" }).onfinish = shut;
    };
    btn.onclick = open;
    MB.menuBadge = () => { const b = $(".mb-badge", btn); if (b) { const n = MB.cartCount(); b.textContent = n ? (n > 99 ? "99+" : n) : ""; } };
    MB.menuBadge();
  };

  /* ---------- Rangées qui défilent en boucle ---------- */
  const mqCard = (p) => '<a class="mq-card" href="#/product/' + encodeURIComponent(p.id) + '"><div class="ph">' + MB.thumb(p) + "</div><b>" + t(p.name) + "</b><small>Dès " + MB.money(MB.minPrice(p)) + "</small></a>";
  MB.mqHtml = (items, rev, cls) => {
    if (!items.length) return "";
    let list = items.slice(); while (list.length < 6) list = list.concat(items);
    const one = list.map(mqCard).join("");
    return '<div class="mq' + (rev ? " rev" : "") + (cls ? " " + cls : "") + '" style="--mq-d:' + Math.max(18, list.length * 5) + 's"><div class="mq-track">' + one + one + "</div></div>";
  };
  MB.showcaseHtml = () => {
    const ps = MB.cfg.products.filter((p) => MB.isAvail(p));
    if (!ps.length) return "";
    const half = Math.ceil(ps.length / 2);
    return '<div class="showcase">' + MB.mqHtml(ps.slice(0, half)) + MB.mqHtml(ps.slice(half).length ? ps.slice(half) : ps, true) + "</div>";
  };
  /* Bandeau : promos actives, livraison, paiements, statut */
  MB.tickerHtml = () => {
    const items = [];
    MB.shownPromos().forEach((pr) => items.push(MB.promoText(pr)));
    MB.activeServices().forEach((s) => items.push(s.label + (s.note ? " · " + s.note : "")));
    if (MB.cfg.paiements) items.push(MB.cfg.paiements);
    if ((MB.cfg.banner && MB.cfg.banner.text) || "") items.unshift(MB.cfg.banner.text);
    if (!items.length) items.push(MB.cfg.shop.name);
    const one = items.map((x) => "<span>" + t(x) + "</span>").join("");
    return '<div class="ticker"><div class="mq"><div class="mq-track">' + one + one + one + one + "</div></div></div>";
  };

  /* ---------- Mots qui s'allument au défilement ---------- */
  MB.wordsHtml = (text) => text ? '<p class="words-reveal">' + String(text).split(/\s+/).filter(Boolean).map((w) => "<span>" + t(w) + "</span>").join(" ") + "</p>" : "";
  let rafScroll = 0;
  const onScroll = () => {
    if (rafScroll) return;
    rafScroll = requestAnimationFrame(() => {
      rafScroll = 0;
      const vh = window.innerHeight;
      $$(".page:not(.page-old) .words-reveal").forEach((p) => {
        const r = p.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        const spans = p.children, n = Math.round(prog * spans.length);
        for (let i = 0; i < spans.length; i++) spans[i].classList.toggle("lit", i < n);
      });
      // Parallaxe de l'en-tête
      if (document.documentElement.classList.contains("fx-parallax") && !MB.reducedMotion()) {
        const hero = window.MB_ADMIN ? null : $(".page:not(.page-old) > .hero");
        if (hero) { const y = window.scrollY; hero.style.transform = y < vh ? "translate3d(0," + y * 0.35 + "px,0)" : ""; hero.style.opacity = y < vh ? String(Math.max(0, 1 - y / (vh * 0.7))) : ""; }
      }
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  MB.fxRefresh = () => onScroll();

  /* ---------- Compteurs qui montent à l'arrivée ---------- */
  MB.countersHtml = () => {
    const revs = MB.cfg.reviews.filter((r) => r.status === "ok");
    const avg = revs.length ? revs.reduce((a, r) => a + r.stars, 0) / revs.length : 0;
    return '<div class="counters"><div><b data-count="' + MB.cfg.products.length + '">0</b><span>produits</span></div>' +
      '<div><b data-count="' + MB.activeServices().length + '">0</b><span>façons de recevoir</span></div>' +
      '<div><b data-count="' + Math.round(avg * 10) + '" data-dec="1">0</b><span>note moyenne</span></div></div>';
  };
  MB.runCounters = (root) => {
    const els = $$("[data-count]", root); if (!els.length) return;
    const go = (el) => {
      if (el.parentNode) el.parentNode.classList.add("in");
      const to = Number(el.dataset.count), dec = el.dataset.dec, fmt = (v) => dec ? (v / 10).toFixed(1).replace(".", ",") : String(Math.round(v));
      if (MB.reducedMotion()) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), d = 1100;
      const step = (now) => { const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) return els.forEach(go);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); go(e.target); } }), { threshold: 0.4 });
    els.forEach((e) => io.observe(e));
  };

  /* ---------- Un mot en italique à empattements dans les titres (dernier mot) ---------- */
  MB.accentTitles = (root) => {
    if (!document.documentElement.classList.contains("fx-italic")) return;
    $$(".sec-h h2, .page-title, .crow-h h2", root).forEach((h) => {
      if (h.querySelector("em.acc")) return;
      const n = Array.from(h.childNodes).reverse().find((x) => x.nodeType === 3 && x.textContent.trim());
      if (!n) return;
      const m = n.textContent.match(/^(.*\s)?(\S+)(\s*)$/); if (!m) return;
      const em = document.createElement("em"); em.className = "acc"; em.textContent = m[2];
      n.textContent = (m[1] || "");
      n.after(em, document.createTextNode(m[3] || ""));
    });
  };

  /* ---------- Texte qui s'écrit lettre par lettre ---------- */
  MB.typeText = (el, text, speed) => {
    if (!el || !text) return;
    if (MB.reducedMotion()) { el.textContent = text; return; }
    el.classList.add("typing"); el.textContent = "";
    const chars = Array.from(text); let i = 0;
    const tick = () => {
      if (!el.isConnected) return;
      el.textContent = chars.slice(0, ++i).join("");
      if (i < chars.length) setTimeout(tick, (speed || 26) + (/[,.!?]/.test(chars[i - 1]) ? 140 : 0));
      else setTimeout(() => el.classList.remove("typing"), 1400);
    };
    setTimeout(tick, 380);
  };
  // Champ de recherche : des exemples de produits s'écrivent puis s'effacent
  MB.typePlaceholder = (input) => {
    const ta = th().tagAnim || ((th().fx || {}).type ? "type" : "words");
    if (!input || MB.reducedMotion() || (ta !== "type" && ta !== "pen")) return;
    const names = MB.cfg.products.map((p) => p.name).filter(Boolean);
    if (!names.length) return;
    let k = 0, i = 0, del = false;
    const base = "Rechercher ";
    const step = () => {
      if (!input.isConnected) return;
      if (document.activeElement === input || input.value) { input.placeholder = "Rechercher un produit"; setTimeout(step, 900); return; }
      const w = names[k % names.length];
      i += del ? -1 : 1;
      input.placeholder = base + w.slice(0, Math.max(0, i)) + (del ? "" : "▍");
      if (!del && i >= w.length) { del = true; setTimeout(step, 1400); return; }
      if (del && i <= 0) { del = false; k++; setTimeout(step, 300); return; }
      setTimeout(step, del ? 35 : 70);
    };
    setTimeout(step, 600);
  };

  /* ---------- Stylo qui écrit le slogan, lettre par lettre ---------- */
  const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l3.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L3 21z" fill="currentColor" fill-opacity=".18"/><path d="M13.5 6.5l3 3"/></svg>';
  MB.penText = (el, text) => {
    if (!el || !text) return;
    if (MB.reducedMotion()) { el.textContent = text; return; }
    el.classList.add("pen-on");
    // Mots insécables (le retour à la ligne se fait entre les mots), lettres cachées
    el.innerHTML = String(text).split(/(\s+)/).map((w) => /^\s+$/.test(w) ? w : '<span class="pw">' + Array.from(w).map((ch) => '<span class="pc">' + esc(ch) + "</span>").join("") + "</span>").join("") + '<span class="pen" aria-hidden="true">' + PEN + '</span><span class="ink" aria-hidden="true"></span>';
    el.setAttribute("aria-label", text);
    const cs = Array.from(el.querySelectorAll(".pc")), pen = el.querySelector(".pen"), ink = el.querySelector(".ink");
    let i = 0;
    const put = (c) => {
      const er = el.getBoundingClientRect(), r = c.getBoundingClientRect();
      pen.style.transform = "translate(" + (r.right - er.left - 4) + "px," + (r.bottom - er.top - 30) + "px) rotate(" + (Math.sin(i * 1.7) * 6) + "deg)";
      // Trait d'encre sous la ligne en cours d'écriture
      const lineL = cs.find((x) => Math.abs(x.getBoundingClientRect().top - r.top) < 4);
      const lx = lineL ? lineL.getBoundingClientRect().left - er.left : 0;
      ink.style.transform = "translate(" + lx + "px," + (r.bottom - er.top + 1) + "px) scaleX(" + Math.max(0.001, r.right - er.left - lx) + ")";
    };
    if (cs[0]) { pen.style.transition = "none"; put(cs[0]); pen.offsetWidth; pen.style.transition = ""; }
    const tick = () => {
      if (!el.isConnected) return;
      const c = cs[i++]; if (!c) { pen.classList.add("done"); ink.classList.add("done"); setTimeout(() => { pen.remove(); ink.remove(); }, 700); return; }
      c.classList.add("on"); put(c);
      setTimeout(tick, 34 + (/[,.!?;:]/.test(c.textContent) ? 180 : 0) + (c.parentNode.lastChild === c ? 40 : 0));
    };
    setTimeout(tick, 420);
  };

  /* ---------- Rangées qui défilent : on les attrape et on les fait glisser au doigt ---------- */
  const posOf = (track) => { const m = new DOMMatrix(getComputedStyle(track).transform); return m.m41 || 0; };
  document.addEventListener("pointerdown", (e) => {
    const mq = e.target.closest && e.target.closest(".mq"); if (!mq || e.button > 0) return;
    const track = mq.querySelector(".mq-track"); if (!track) return;
    const W = track.scrollWidth / 2; if (!W) return;
    const dur = parseFloat(getComputedStyle(track).animationDuration) || 30, rev = mq.classList.contains("rev");
    let x = posOf(track), x0 = x, sx = e.clientX, sy = e.clientY, moved = false, lt = performance.now(), lx = e.clientX, v = 0, started = false;
    const wrap = (n) => { while (n > 0) n -= W; while (n < -W) n += W; return n; };
    const begin = () => { started = true; mq.classList.add("drag"); track.style.transform = "translateX(" + x + "px)"; try { mq.setPointerCapture(e.pointerId); } catch (er) {} };
    const move = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!started) { if (Math.abs(dx) < 6) return; if (Math.abs(dy) > Math.abs(dx)) return end(); begin(); }
      moved = true;
      const now = performance.now(); v = (ev.clientX - lx) / Math.max(1, now - lt); lt = now; lx = ev.clientX;
      x = wrap(x0 + dx); track.style.transform = "translateX(" + x + "px)";
    };
    const resume = () => {
      // Le défilement automatique reprend exactement là où on a lâché
      const p = -x / W, t = (rev ? 1 - p : p) * dur;
      mq.classList.remove("drag"); track.style.transform = ""; track.style.animationDelay = (-t).toFixed(3) + "s";
    };
    const end = () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end);
      if (!started) return;
      if (moved) { const stop = (ce) => { ce.preventDefault(); ce.stopPropagation(); }; mq.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => mq.removeEventListener("click", stop, true), 400); }
      // Élan : la rangée continue un peu puis ralentit
      let vv = v * 16;
      const glide = () => { if (Math.abs(vv) < 0.4 || MB.reducedMotion()) return resume(); x = wrap(x + vv); vv *= 0.94; track.style.transform = "translateX(" + x + "px)"; requestAnimationFrame(glide); };
      requestAnimationFrame(glide);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
  });

  document.addEventListener("dragstart", (e) => { if (e.target.closest && e.target.closest(".mq")) e.preventDefault(); });
  /* Pendant le défilement de la page : les vignettes qui flottent s'arrêtent */
  let scT = 0;
  window.addEventListener("scroll", () => { document.documentElement.classList.add("scrolling"); clearTimeout(scT); scT = setTimeout(() => document.documentElement.classList.remove("scrolling"), 180); }, { passive: true });

  /* ---------- Slogan dont les mots s'allument quand on descend ---------- */
  MB.wordsSpans = (text) => '<span class="wlit">' + String(text).split(/\s+/).filter(Boolean).map((w) => "<span>" + t(w) + "</span>").join(" ") + "</span>";
  const litTag = () => {
    const box = document.querySelector(".page:not(.page-old) .tagline .wlit"); if (!box) return;
    const sp = box.children, prog = Math.min(1, 0.28 + window.scrollY / 260), n = Math.round(prog * sp.length);
    for (let k = 0; k < sp.length; k++) sp[k].classList.toggle("lit", k < n);
  };
  let rafT = 0;
  window.addEventListener("scroll", () => {
    if (!rafT) rafT = requestAnimationFrame(() => { rafT = 0; litTag(); document.documentElement.classList.toggle("scrolled", window.scrollY > 40); });
  }, { passive: true });
  const fxR = MB.fxRefresh; MB.fxRefresh = () => { if (fxR) fxR(); litTag(); };

  /* ---------- Le nom de la boutique ne se coupe jamais au milieu d'un mot : il rétrécit juste assez ---------- */
  MB.fitName = (el) => {
    if (!el) return;
    el.style.fontSize = "";
    const fit = () => {
      let fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
      while (el.scrollWidth > el.clientWidth + 1 && n++ < 16 && fs > 18) { fs *= 0.93; el.style.setProperty("font-size", fs.toFixed(1) + "px", "important"); }
    };
    // Mesure : largeur réelle du texte (centré, il peut déborder des deux côtés)
    const wide = () => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
    const fit2 = () => { if (!el.isConnected) return; el.style.fontSize = ""; let fs = parseFloat(getComputedStyle(el).fontSize), n = 0; const max = el.clientWidth;
      while ((wide() > max + 1 || el.scrollWidth > max + 1) && n++ < 18 && fs > 18) { fs *= 0.93; el.style.setProperty("font-size", fs.toFixed(1) + "px", "important"); } };
    fit2();
    // Les polices arrivent parfois un peu après : on réajuste
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit2);
    [350, 1200, 2600].forEach((ms) => setTimeout(fit2, ms));
  };
  window.addEventListener("resize", () => MB.fitName(document.querySelector(".page:not(.page-old) > .hero .shop-name")));
})();
