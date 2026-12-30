/* Shell (routes, nav, swipe, Telegram) + pages client */
(function () {
  const { esc, t, $, $$ } = MB;
  const TABS = ["home", "catalog", "cart", "reviews", "contact"];
  const ADMIN = !!window.MB_ADMIN; // page admin séparée
  const tg = (window.Telegram && window.Telegram.WebApp) || null;
  const inTg = !!(tg && tg.initData);
  MB.tg = tg; MB.inTg = inTg;
  MB.ui = { cat: "all", q: "", scroll: 0, fromCatalog: false, restore: false, order: null };

  const ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  MB.ICON = ICON;

  /* ---------- Fragments partagés ---------- */
  // Premier visuel d'un produit : l'image principale, sinon l'aperçu choisi de la vidéo placée en premier
  MB.coverRef = (p) => p.img || (p.media && p.media[0] && p.media[0].type === "video" && (p.media[0].posterCrop || p.media[0].poster)) || (p.media && p.media[0] && p.media[0].type === "photo" ? p.media[0].src : null);
  MB.thumb = (p, cls) => {
    const u = MB.mediaUrl(MB.coverRef(p));
    if (u) return '<img class="pi ' + (cls || "") + '" src="' + esc(u) + '" alt="' + esc(p.name) + '" loading="lazy">';
    return '<div class="placeholder">' + t(p.emoji || "📦") + "</div>";
  };
  MB.socialIcon = (s) => {
    if (s.icon && s.icon.startsWith("media:")) return '<img src="' + esc(MB.mediaUrl(s.icon)) + '" alt="">';
    const ic = window.SOCIAL_ICONS[s.icon] || window.SOCIAL_ICONS.link;
    if (ic.fill) return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + ic.fill + '"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ic.stroke + '"/></svg>';
  };
  MB.socialColor = (s) => s.color || ((window.SOCIAL_ICONS[s.icon] || {}).color) || "#c4b5fd";
  MB.socialsHtml = () => {
    const list = MB.cfg.socials.filter((s) => s.enabled && MB.safeUrl(s.url));
    if (!list.length) return "";
    return '<div class="socials">' + list.map((s) => {
      const c = MB.socialColor(s);
      return '<a class="soc" href="' + esc(MB.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '" data-ext style="color:' + esc(c) + ";border-color:" + MB.rgba(c, 0.35) + ";background:" + MB.rgba(c, 0.12) + '">' + MB.socialIcon(s) + "</a>";
    }).join("") + "</div>";
  };
  MB.pcard = (p) => {
    const n = p.formats.length;
    const out = !MB.isAvail(p);
    return '<button class="pcard glass rv' + (out ? " out" : "") + '" data-pid="' + esc(p.id) + '">' +
      '<div class="ph">' + MB.thumb(p) + '<div class="ph-badges">' + (out ? '<span class="pbadge" style="--bc:#64748b">Rupture</span>' : "") +
      (MB.promoLabel(p) && !out ? '<span class="promo-badge">' + t(MB.promoLabel(p)) + "</span>" : "") + MB.badgesHtml(p, 1) + "</div></div>" +
      '<div class="bd"><span class="tx-emo">' + t(p.emoji || "") + "</span><h3>" + t(p.name) + "</h3>" +
      '<div class="desc">' + t(p.desc || p.quality || "") + "</div>" +
      '<div class="from"><span>Dès </span>' + MB.money(MB.minPrice(p)) + (MB.promoPct(p) ? ' <s class="old">' + MB.money(MB.minPrice(p, true)) + "</s>" : "") + "</div>" +
      '<div class="fmts">' + n + (n > 1 ? " FORMATS" : " FORMAT") + "</div></div></button>";
  };
  MB.svcIcon = (s) => (s.icon && s.icon.startsWith("media:") ? '<img class="up" src="' + esc(MB.mediaUrl(s.icon)) + '" alt="">' : t(s.icon || "📍"));
  MB.stars = (n) => "★".repeat(n) + '<span class="off">' + "★".repeat(5 - n) + "</span>";

  /* Scroll horizontal : flèches PC + glisser à la souris */
  MB.hscroll = (wrap) => {
    if (!wrap) return;
    const sc = $(".hs", wrap);
    const upd = () => {
      wrap.classList.toggle("can-l", sc.scrollLeft > 4);
      wrap.classList.toggle("can-r", sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 4);
    };
    sc.addEventListener("scroll", upd, { passive: true });
    new ResizeObserver(upd).observe(sc);
    $$(".hs-arrow", wrap).forEach((a) => a.addEventListener("click", () => sc.scrollBy({ left: (a.classList.contains("l") ? -1 : 1) * sc.clientWidth * 0.7 })));
    let down = false, sx = 0, sl = 0, moved = false;
    sc.addEventListener("mousedown", (e) => { down = true; moved = false; sx = e.pageX; sl = sc.scrollLeft; });
    window.addEventListener("mousemove", (e) => {
      if (!down) return;
      const dx = e.pageX - sx;
      if (Math.abs(dx) > 5) { moved = true; sc.classList.add("drag"); }
      if (moved) sc.scrollLeft = sl - dx;
    });
    window.addEventListener("mouseup", () => { if (down) { down = false; setTimeout(() => sc.classList.remove("drag"), 0); } });
    sc.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    const on = $(".on", sc);
    if (on) sc.scrollLeft = Math.max(0, on.offsetLeft - sc.clientWidth / 2 + on.offsetWidth / 2);
    upd();
  };
  MB.hsWrap = (inner, cls) => '<div class="hs-wrap ' + (cls || "") + '"><button class="hs-arrow l" aria-label="Précédent">‹</button><div class="hs">' + inner + '</div><button class="hs-arrow r" aria-label="Suivant">›</button></div>';

  /* ---------- Routeur ---------- */
  let current = null, nextDir = null, lastTab = null;
  const parse = () => {
    if (ADMIN) return { name: "admin", arg: null };
    const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/");
    return { name: parts[0] || "home", arg: parts[1] ? decodeURIComponent(parts[1]) : null };
  };
  const depth = (n) => (n === "product" || n === "checkout" || n === "account" ? 1 : 0);
  MB.go = (hash, dir) => { nextDir = dir || null; if (location.hash === hash) render(); else location.hash = hash; };
  MB.back = () => {
    const r = parse();
    if (r.name === "product") MB.backToCatalog();
    else if (r.name === "checkout") MB.go("#/cart", "back");
    else if (r.name === "account") MB.go("#/home", "back");
  };
  MB.backToCatalog = () => {
    // Photo qui revient vers sa carte (studio)
    const g = $("#gmain"), cr = parse();
    if (g && cr.name === "product" && MB.studio && MB.studio()) {
      const b = g.getBoundingClientRect();
      MB.ui.flipBack = { pid: cr.arg, x: b.left, y: b.top, w: b.width, h: b.height, t: Date.now() };
      MB.ui.noSlide = true;
    } MB.ui.restore = MB.ui.fromCatalog; MB.go("#/catalog" + (MB.ui.cat !== "all" ? "/" + encodeURIComponent(MB.ui.cat) : ""), "back"); };

  const PAGES = {};
  MB.PAGES = PAGES;
  function render() {
    const r = parse();
    if (!PAGES[r.name]) { location.replace("#/home"); return; }
    // Sens de l'animation
    let dir = nextDir;
    if (!dir && current) {
      if (depth(r.name) > depth(current.name)) dir = "fwd";
      else if (depth(r.name) < depth(current.name)) dir = "back";
      else {
        const a = TABS.indexOf(current.name), b = TABS.indexOf(r.name);
        dir = b > a ? "fwd" : b < a ? "back" : null;
      }
    }
    nextDir = null;
    if (current && current.name === "catalog" && r.name === "product") { MB.ui.scroll = window.scrollY; MB.ui.fromCatalog = true; }
    else if (r.name === "product" && (!current || current.name !== "product")) MB.ui.fromCatalog = false;
    current = r;
    const view = $("#view");
    const page = document.createElement("div");
    // Studio : l'ancien écran reste à sa place et part pendant que le nouveau arrive
    const st = MB.studio && MB.studio();
    $$(".page-old", view).forEach((x) => x.remove());
    const old = st ? view.querySelector(".page") : null;
    if (old) { MB.pageHold(old); MB.ui.swapping = !!dir && !MB.ui.noSlide; } else view.replaceChildren();
    page.className = "page" + (st ? "" : " " + (dir === "fwd" ? "in-r" : dir === "back" ? "in-l" : "in-f"));
    view.appendChild(page);
    PAGES[r.name](page, r.arg);
    if (r.name === "catalog" && MB.ui.restore) { const y = MB.ui.scroll; requestAnimationFrame(() => { window.scrollTo(0, y); if (MB.flipBackRun) MB.flipBackRun(); }); }
    else window.scrollTo(0, 0);
    if (old) MB.pageSwap(old, page, dir);
    MB.ui.restore = false;
    // Nav
    const tab = r.name === "product" ? "catalog" : r.name === "checkout" ? "cart" : r.name === "account" ? "home" : r.name;
    const i = TABS.indexOf(tab);
    const nav = $("#nav");
    if (nav) {
      $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
      if (MB.navMove) MB.navMove(nav, lastTab, i); else if (MB.navGlass) MB.navGlass(nav, lastTab, i);
      lastTab = i;
      nav.classList.remove("compact");
    }
    MB.updateBadge();
    if (inTg && tg.BackButton) { depth(r.name) ? tg.BackButton.show() : tg.BackButton.hide(); }
  }
  MB.render = render;
  MB.rerender = () => { const y = window.scrollY; const r = parse(); const page = $("#view .page"); if (!page) return; page.className = "page"; page.innerHTML = ""; PAGES[r.name](page, r.arg); window.scrollTo(0, y); };
  MB.route = parse;

  // Badge + pilule « panier » au-dessus de la nav
  MB.updateBadge = () => {
    const b = $("#badge"); if (!b) return;
    const n = MB.cartCount();
    b.textContent = n ? (n > 99 ? "99+" : n) : "";
    if (MB.menuBadge) MB.menuBadge();
    const pill = $("#cartpill"); if (!pill) return;
    const r = parse();
    const show = n > 0 && !["cart", "checkout", "admin"].includes(r.name);
    if (show) {
      const d = MB.cartDetail();
      pill.querySelector(".cp-n").innerHTML = n + (n > 1 ? "<i> articles</i>" : "<i> article</i>");
      MB.countTo(pill.querySelector(".cp-t"), d.sub);
    }
    pill.classList.toggle("show", show);
    document.body.classList.toggle("has-pill", show);
  };

  /* ---------- Swipe ---------- */
  function initSwipe() {
    let sx = 0, sy = 0, st = 0, ok = false;
    document.addEventListener("touchstart", (e) => {
      ok = false;
      if (e.touches.length !== 1) return;
      const el = e.target;
      if (el.closest(".hs, .thumbs, input, textarea, select, video, [data-noswipe], .admin, .starpick")) return;
      ok = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    document.addEventListener("touchend", (e) => {
      if (!ok) return; ok = false;
      const x = e.changedTouches[0].clientX, y = e.changedTouches[0].clientY;
      const dx = x - sx, dy = y - sy;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - st > 800) return;
      const r = parse();
      if (ADMIN) return;
      if (depth(r.name)) { if (dx > 0) MB.back(); return; }
      const order = TABS.slice(0, 5);
      const i = order.indexOf(r.name);
      if (i < 0) return;
      const j = dx < 0 ? i + 1 : i - 1;
      if (j < 0 || j >= order.length) return;
      MB.go("#/" + order[j], dx < 0 ? "fwd" : "back");
    }, { passive: true });
  }

  /* ---------- Fly to cart ---------- */
  MB.flyToCart = (fromEl) => {
    const pill = $("#cartpill");
    const target = pill && pill.classList.contains("show") ? pill : $('#nav a[data-tab="cart"]');
    const badge = $("#badge");
    const bump = () => { [badge, pill].forEach((x) => { if (!x) return; x.classList.remove("bump"); void x.offsetWidth; x.classList.add("bump"); }); };
    if (!fromEl || MB.reducedMotion()) { bump(); return; }
    const M = MB.motion();
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const size = Math.min(a.width, 140);
    const c = fromEl.cloneNode(true);
    c.className = "fly"; c.removeAttribute("id");
    Object.assign(c.style, { left: a.left + a.width / 2 - size / 2 + "px", top: a.top + a.height / 2 - size / 2 + "px", width: size + "px", height: size + "px" });
    document.body.appendChild(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const an = c.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: "translate(" + dx * 0.45 + "px," + (dy * 0.2 - 80) + "px) scale(.55)", opacity: 1, offset: 0.45 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(.12)", opacity: 0.6 }
    ], { duration: Math.round(720 * Math.max(0.6, M.d)), easing: "cubic-bezier(.5,0,.3,1)" });
    an.onfinish = () => { c.remove(); bump(); };
  };

  /* Photo qui voyage : on retient où était la photo de la carte touchée */
  document.addEventListener("click", (e) => {
    const c = e.target.closest && e.target.closest(".pcard"); if (!c) return;
    const ph = c.querySelector(".ph"); if (!ph) return;
    const r = ph.getBoundingClientRect();
    MB.ui.flip = { x: r.left, y: r.top, w: r.width, h: r.height, t: Date.now() };
  }, true);

  /* ---------- Démarrage ---------- */
  async function boot() {
    if (tg) {
      try { tg.ready(); tg.expand(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) {}
      try { tg.BackButton.onClick(() => MB.back()); } catch (e) {}
    }
    await MB.load();
    MB.applyTheme();
    document.title = MB.cfg.shop.name;
    if (!ADMIN && MB.cfg.shop.tgOnly && !fromTelegram() && !sellerHere()) { lockScreen(); return; }
    if (!ADMIN && MB.accountLoad) MB.accountLoad(); // sans attendre : la boutique s'ouvre tout de suite
    MB.updateBadge();
    window.addEventListener("hashchange", render);
    // Liens externes : dans Telegram, passer par l'API
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-ext]");
      if (!a || !inTg) return;
      e.preventDefault();
      MB.openExternal(a.href);
    });
    initSwipe();
    initCompactNav();
    if (!ADMIN && MB.buildMenu) MB.buildMenu();
    window.addEventListener("resize", () => { const nav = $("#nav"); if (nav && MB.navMove && lastTab != null) MB.navMove(nav, null, lastTab); });
    const pill = $("#cartpill"); if (pill) pill.onclick = () => MB.go("#/cart");
    let seen = false;
    try { seen = !!sessionStorage.getItem("mb_intro_seen"); sessionStorage.setItem("mb_intro_seen", "1"); } catch (e) {}
    if (!ADMIN && MB.splash && MB.cfg.intro.on && !seen) { try { await MB.splash(); } catch (e) {} }
    MB.firstHome = !ADMIN;
    // Vendeur venu de l'admin (même session) : bouton pour y revenir. Les clients ne l'ont jamais.
    let back = null; try { back = sessionStorage.getItem("mb_admin_url"); } catch (e) {}
    if (!ADMIN && back && /^(https?:|file:)/.test(back)) {
      const a = document.createElement("a"); a.id = "backadm"; a.href = back; a.textContent = "← Admin";
      document.body.appendChild(a);
    }
    render();
    if (!ADMIN && MB.musicInit) MB.musicInit();
    if (!ADMIN && MB.tuneInit) MB.tuneInit();
    setInterval(() => { const s = $("#status"); if (s) MB.paintStatus(s); }, 60000);
  }
  /* ---------- « Ouvrir uniquement dans Telegram » ----------
     Barrière côté navigateur : elle arrête un lien partagé, pas quelqu'un qui lit le code du site. */
  const fromTelegram = () => inTg || !!(tg && tg.platform && tg.platform !== "unknown") || /tgWebApp(Data|Platform)=/.test(location.hash);
  const sellerHere = () => { try { return sessionStorage.getItem("mb_admin_ok") === "1"; } catch (e) { return false; } };
  function lockScreen() {
    const s = MB.cfg.shop, url = s.tgBtn === false ? "" : MB.tgLink(s.tgLink); // sans bouton : rien ne mène au bot
    ["#nav", "#cartpill"].forEach((q) => { const el = $(q); if (el) el.remove(); });
    $("#view").innerHTML = '<div class="tg-lock"><div>' + MB.logoHtml() + '</div><h1 class="shop-name">' + t(s.name) + "</h1>" +
      "<p>Cette boutique s'ouvre uniquement dans Telegram.</p>" +
      (url ? '<a class="btn" href="' + esc(url) + '">Ouvrir dans Telegram</a>' : "") + "</div>";
  }
  /* Nav qui se réduit quand on descend, revient quand on remonte */
  function initCompactNav() {
    const nav = $("#nav"); if (!nav) return;
    let last = window.scrollY;
    window.addEventListener("scroll", () => {
      const y = window.scrollY, dy = y - last;
      if (Math.abs(dy) < 6) return;
      nav.classList.toggle("compact", dy > 0 && y > 90);
      document.body.classList.toggle("nav-compact", dy > 0 && y > 90);
      last = y;
    }, { passive: true });
  }

  // « mon_bot », « @mon_bot », « t.me/mon_bot » ou lien complet → lien Telegram, sinon rien
  MB.tgLink = (v) => {
    const u = String(v || "").trim().replace(/^@?(?=[a-z]\w{4,31}$)/i, "https://t.me/").replace(/^(?=(t|telegram)\.me\/)/i, "https://");
    return /^https:\/\/(t|telegram)\.me\/\w/i.test(u) ? u : "";
  };
  MB.openExternal = (url) => {
    if (inTg && /^https:\/\/(t\.me|telegram\.me)\//i.test(url) && tg.openTelegramLink) { try { tg.openTelegramLink(url); return; } catch (e) {} }
    if (inTg && tg.openLink && /^https:/i.test(url)) { try { tg.openLink(url); return; } catch (e) {} }
    const w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (e) {} } else location.href = url;
  };
  document.addEventListener("DOMContentLoaded", boot);
})();
