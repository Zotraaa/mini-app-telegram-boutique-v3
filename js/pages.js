/* Pages client : accueil, catalogue, fiche produit */
(function () {
  const { esc, t, $, $$, PAGES } = MB;

  /* ---------- Accueil ---------- */
  MB.paintStatus = (el) => {
    const s = MB.cfg.shop, closed = MB.closedNow(), open = !closed && MB.isOpen(s);
    el.classList.add("status"); el.classList.toggle("open", open);
    if (closed) { el.innerHTML = "<i></i>Fermé exceptionnellement"; return; }
    const h24 = s.open === s.close;
    el.innerHTML = "<i></i>" + (open ? (h24 ? "Ouvert 24h/24" : "Ouvert · jusqu'à " + esc(s.close)) : "Fermé · ouvre à " + esc(s.open));
  };
  MB.logoHtml = (forceSize) => {
    const s = MB.cfg.shop, size = forceSize || s.logoSize || 72, u = MB.mediaUrl(s.logoImg);
    if (u) return '<img class="logo-img" src="' + esc(u) + '" alt="' + esc(s.name) + '" style="width:' + size + "px;height:" + size + 'px">';
    const ini = (Array.from((s.name || "?").trim())[0] || "?").toUpperCase();
    return '<div class="logo-fallback" style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.46) + 'px">' + esc(ini) + "</div>";
  };

  // Bannière promo : texte du vendeur, sinon résumé des promos actives ; rien s'il n'y a rien
  MB.bannerHtml = () => {
    const b = MB.cfg.banner || {};
    if (!b.on) return "";
    const custom = (b.text || "").trim();
    const items = custom ? [{ txt: custom, left: "" }] : MB.shownPromos().map((pr) => ({ txt: MB.promoText(pr), left: MB.timeLeft(pr.until) }));
    // Client déjà venu : un mot pour lui à la place de l'annonce « première commande »
    const back = !custom && MB.activePromos("first").length && MB.hasOrders && MB.hasOrders();
    if (!items.length && !back) return "";
    return '<div class="promo-banner rv"><span class="pb-ic deco">' + t(items.length ? "🏷️" : "👋") + '</span><div class="pb-list">' +
      items.map((x) => "<span>" + t(x.txt) + (x.left ? ' <em class="pb-left">' + esc(x.left) + "</em>" : "") + "</span>").join("") + (back ? '<a class="pb-back" href="#/account">Content de te revoir ! <u>Reprendre ma dernière commande</u></a>' : "") + "</div></div>";
  };
  PAGES.home = (el) => {
    const c = MB.cfg, cart = MB.cart();
    const svcs = MB.activeServices();
    const feat = c.products.filter((p) => p.featured);
    const T = c.theme, fx = T.fx || {};
    const tagA = T.tagAnim || (fx.type ? "type" : "words");
    // Sections de l'accueil, dans l'ordre choisi par le vendeur
    const SEC = {
      banner: () => MB.bannerHtml(),
      services: () => svcs.length ? '<section class="sec"><div class="sec-h c"><h2>Comment recevoir ta commande</h2></div><div class="svc-grid">' +
        svcs.map((s) => '<button class="svc glass rv' + (cart.serviceId === s.id ? " sel" : "") + '" data-sid="' + esc(s.id) + '" aria-pressed="' + (cart.serviceId === s.id) + '">' +
          '<span class="ic">' + MB.svcIcon(s) + "</span><b>" + t(s.label) + "</b>" +
          (s.carrier ? "<small>" + t(s.carrier) + "</small>" : "") +
          (s.place ? "<small>" + t(s.place) + "</small>" : "") +
          (s.note ? '<small class="note">' + t(s.note) + "</small>" : "") +
          (s.minOrder ? '<small class="note">Dès ' + MB.money(MB.cents(s.minOrder)).replace(/,00(?=\s*€)/, "") + "</small>" : "") + "</button>").join("") + "</div></section>" : "",
      featured: () => feat.length ? '<section class="sec feat"><div class="sec-h"><h2>Coups de cœur</h2><a href="#/catalog">Tout voir</a></div>' +
        (T.featLayout === "marquee" && MB.mqHtml ? MB.mqHtml(feat) : '<div class="grid">' + feat.map(MB.pcard).join("") + "</div>") + "</section>" : "",
      socials: () => {
        if (!MB.socialsHtml()) return "";
        if (!fx.socialsMq) return '<section class="sec">' + MB.socialsHtml() + "</section>";
        // Réseaux en bande qui défile (on peut toucher un réseau pour l'ouvrir)
        const so = c.socials.filter((x) => x.enabled && MB.safeUrl(x.url));
        let list = so.slice(); while (list.length < 8) list = list.concat(so);
        const one = list.map((x) => { const col = MB.socialColor(x); return '<a class="soc-chip" href="' + esc(MB.safeUrl(x.url)) + '" target="_blank" rel="noopener" data-ext style="--sc:' + esc(col) + '"><span class="soc-i">' + MB.socialIcon(x) + "</span>" + t(x.label) + "</a>"; }).join("");
        return '<section class="sec"><div class="sec-h c"><h2>Retrouve-nous</h2></div><div class="mq soc-mq" style="--mq-d:' + Math.max(16, list.length * 3) + 's"><div class="mq-track">' + one + one + "</div></div></section>";
      },
      reviews: () => {
        // Avis qui défilent, dans un ordre différent à chaque visite
        const rv = c.reviews.filter((r) => r.status === "ok" && r.text).slice().sort(() => Math.random() - 0.5);
        if (!rv.length) return "";
        let list = rv.slice(); while (list.length < 6) list = list.concat(rv);
        const card = (r) => '<div class="rv-chip"><div class="stars">' + MB.stars(r.stars) + "</div><p>« " + t(r.text.length > 120 ? r.text.slice(0, 117) + "…" : r.text) + ' »</p><b>' + t(r.name) + "</b></div>";
        const half = Math.ceil(list.length / 2), a = list.slice(0, half), b = list.slice(half).length ? list.slice(half) : list;
        return '<section class="sec"><div class="sec-h"><h2>Ce qu\'ils en disent</h2><a href="#/reviews">Tous les avis</a></div>' +
          '<div class="mq rv-mq" style="--mq-d:' + Math.max(30, a.length * 9) + 's"><div class="mq-track">' + a.map(card).join("") + a.map(card).join("") + "</div></div>" +
          '<div class="mq rv-mq rev" style="--mq-d:' + Math.max(34, b.length * 10) + 's"><div class="mq-track">' + b.map(card).join("") + b.map(card).join("") + "</div></div></section>";
      }
    };
    // Animation d'entrée complète seulement à la première ouverture
    const intro = MB.firstHome; MB.firstHome = false;
    const NAVS = [["#/catalog", "Catalogue", c.products.length + " produits"], ["#/cart", "Panier", MB.cartCount() ? MB.cartCount() + " article" + (MB.cartCount() > 1 ? "s" : "") : ""], ["#/reviews", "Avis", ""], ["#/contact", "Contact", ""]];
    el.innerHTML =
      (fx.ticker ? MB.tickerHtml() : "") +
      '<header class="hero"><span class="fstar s1" aria-hidden="true"></span><span class="fstar s2" aria-hidden="true"></span><div class="logo-wrap' + (intro ? " pop" : "") + '">' + MB.logoHtml() + "</div>" +
      '<h1 class="shop-name' + (intro ? " blurin" : "") + '">' + t(c.shop.name) + "</h1>" +
      (c.shop.tagline ? '<p class="tagline">' + (tagA === "words" && !MB.reducedMotion() ? MB.words(c.shop.tagline, 250) : tagA === "scroll" ? MB.wordsSpans(c.shop.tagline) : (tagA === "type" || tagA === "pen") && !MB.reducedMotion() ? "" : t(c.shop.tagline)) + "</p>" : "") +
      '<div id="status" class="status' + (intro ? " rv" : "") + '"></div>' + (MB.accountChip ? MB.accountChip() : "") + '</header>' +
      (T.home === "index" ? '<nav class="home-index">' + NAVS.map((n, i) => '<a href="' + n[0] + '"><span>' + String(i + 1).padStart(2, "0") + "</span><b>" + n[1] + "</b><em>" + esc(n[2]) + "</em></a>").join("") + "</nav>" : "") +
      (T.home === "showcase" ? MB.showcaseHtml() : "") +
      (MB.closedNow() ? '<div class="closed-banner rv">' + MB.deco("🌙") + t(MB.closedText()) + (c.shop.closed.block ? "<br><small>Les commandes sont en pause, tu peux quand même regarder le catalogue.</small>" : "") + "</div>" : "") +
      c.shop.sections.filter((x) => x.on || (x.id === "reviews" && fx.reviewsMq)).map((x) => SEC[x.id] ? SEC[x.id]() : "").join("") +
      (fx.counters ? MB.countersHtml() : "") +
      '<p class="foot">Réservé aux 18 ans et plus.</p>';
    $$(".svc-grid .svc", el).forEach((x, i) => x.style.setProperty("--i", i));
    if (MB.fitName) MB.fitName($(".hero .shop-name", el));
    if (MB.accentTitles) MB.accentTitles(el);
    if (fx.counters && MB.runCounters) MB.runCounters(el);
    if (MB.fxRefresh) MB.fxRefresh();
    // Slogan qui s'écrit lettre par lettre (première ouverture)
    // Slogan qui s'écrit (machine à écrire ou stylo), à chaque arrivée sur l'accueil
    if (c.shop.tagline && (tagA === "type" || tagA === "pen")) {
      const tg = $(".hero .tagline", el);
      if (tagA === "pen" && MB.penText) MB.penText(tg, c.shop.tagline); else if (MB.typeText) MB.typeText(tg, c.shop.tagline);
    }
    MB.paintStatus($("#status", el));
    MB.reveal(el);
    $$(".svc", el).forEach((b) => b.addEventListener("click", () => {
      MB.setService(b.dataset.sid);
      $$(".svc", el).forEach((x) => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); });
      MB.toast("Mode choisi : " + MB.service(b.dataset.sid).label);
    }));
    $$(".pcard", el).forEach((b) => b.addEventListener("click", () => MB.go("#/product/" + encodeURIComponent(b.dataset.pid))));
  };

  /* ---------- Catalogue ---------- */
  PAGES.catalog = (el, arg) => {
    const c = MB.cfg, ui = MB.ui;
    if (arg && MB.category(arg)) ui.cat = arg; else if (!arg) ui.cat = ui.restore ? ui.cat : "all";
    if (ui.cat !== "all" && !MB.category(ui.cat)) ui.cat = "all";
    el.innerHTML =
      '<h1 class="page-title">Catalogue</h1>' +
      '<label class="search glass">' + MB.ICON.search + '<input type="search" id="q" placeholder="Rechercher un produit" value="' + esc(ui.q) + '" aria-label="Rechercher"></label>' +
      MB.hsWrap('<button class="chip' + (ui.cat === "all" ? " on" : "") + '" data-cat="all">Tout</button>' +
        c.categories.map((k) => '<button class="chip' + (ui.cat === k.id ? " on" : "") + '" data-cat="' + esc(k.id) + '">' + (k.emoji ? '<span class="deco">' + t(k.emoji) + " </span>" : "") + t(k.name) + "</button>").join(""), "cats") +
      '<div id="plist" style="margin-top:14px"></div>';
    const list = $("#plist", el);
    let painted = false;
    const paint = () => {
      const q = ui.q.trim().toLowerCase();
      const items = c.products.filter((p) => (ui.cat === "all" || p.catId === ui.cat) && (!q || p.name.toLowerCase().includes(q)));
      if (!items.length) {
        list.innerHTML = '<div class="empty glass"><div class="big deco">' + t("🔍") + "</div><b>Aucun produit trouvé</b><p>" +
          (q ? "Rien ne correspond à « " + esc(ui.q) + " »." : "Cette catégorie est vide pour le moment.") + "</p>" +
          (q || ui.cat !== "all" ? '<button class="btn sm ghost" id="clr">' + (q ? "Effacer la recherche" : "Voir tous les produits") + "</button>" : "") + "</div>";
        const b = $("#clr", list);
        if (b) b.onclick = () => { ui.q = ""; ui.cat = "all"; MB.rerender(); };
        return;
      }
      // Présentation choisie : grille, liste, grande carte, mosaïque, rangées, menu, index, défilement
      const mode = c.theme.catLayout || "grid", plain = !!q || ui.cat !== "all";
      if (MB.SCENES && MB.SCENES.includes(mode)) { MB.scene(list, items, mode); painted = false; return; }
      const groups = () => c.categories.map((k) => ({ k, items: items.filter((p) => p.catId === k.id) })).filter((g) => g.items.length);
      const from = (p) => "Dès " + MB.money(MB.minPrice(p));
      const menuItem = (p) => '<button class="mitem rv' + (MB.isAvail(p) ? "" : " out") + '" data-pid="' + esc(p.id) + '"><div class="mline"><b>' + t(p.name) + '</b><i></i><em>' + from(p) + "</em></div>" +
        '<div class="mdesc">' + t(p.desc || p.quality || "") + (MB.promoLabel(p) ? ' <span class="promo-badge sm">' + t(MB.promoLabel(p)) + "</span>" : "") + (MB.isAvail(p) ? "" : " · Rupture") + "</div></button>";
      const indexRow = (p, i) => '<button class="irow rv' + (MB.isAvail(p) ? "" : " out") + '" data-pid="' + esc(p.id) + '"><span class="n">' + String(i + 1).padStart(2, "0") + "</span><span><b>" + t(p.name) + "</b><small>" + t(p.quality || p.origin || (p.formats.length + " formats")) + "</small></span><em>" + from(p) + "</em></button>";
      const html = () => {
        if (mode === "menu") return '<div class="menu-list">' + groups().map((g) => '<div class="mcat"><h2>' + t(g.k.name) + '</h2><div class="msub">' + g.items.length + " produit" + (g.items.length > 1 ? "s" : "") + "</div>" + g.items.map(menuItem).join("") + "</div>").join("") + "</div>";
        if (mode === "index") return '<div class="index-list">' + items.map(indexRow).join("") + "</div>";
        if (!plain && mode === "rows") return '<div class="cat-rows">' + groups().map((g) => '<div class="crow"><div class="crow-h"><h2>' + t(g.k.name) + '</h2><button data-see="' + esc(g.k.id) + '">Tout voir</button></div><div class="crow-s">' + g.items.map(MB.pcard).join("") + "</div></div>").join("") + "</div>";
        if (!plain && mode === "marquee") return '<div class="cat-mq">' + groups().map((g, i) => '<div class="crow"><div class="crow-h"><h2>' + t(g.k.name) + "</h2></div>" + MB.mqHtml(g.items, i % 2 === 1) + "</div>").join("") + "</div>";
        return '<div class="grid">' + items.map(MB.pcard).join("") + "</div>";
      };
      const fill = () => { list.innerHTML = html(); };
      // Filtre / recherche : les cartes glissent vers leur nouvelle place (studio)
      if (painted && MB.studio && MB.studio()) MB.flip(list, "[data-pid]", (x) => x.dataset.pid, fill);
      else { fill(); MB.reveal(list); }
      painted = true;
      $$("[data-pid]", list).forEach((b) => b.addEventListener("click", () => MB.go("#/product/" + encodeURIComponent(b.dataset.pid))));
      $$("[data-see]", list).forEach((b) => b.addEventListener("click", () => { const chip = $('.chip[data-cat="' + b.dataset.see + '"]', el); if (chip) chip.click(); }));
      if (MB.accentTitles) MB.accentTitles(list);
    };
    paint();
    $("#q", el).addEventListener("input", (e) => { ui.q = e.target.value; paint(); });
    if (MB.typePlaceholder) MB.typePlaceholder($("#q", el));
    if (MB.accentTitles) MB.accentTitles(el);
    const hs = $(".hs", el);
    $$(".chip", el).forEach((b) => b.addEventListener("click", () => {
      ui.cat = b.dataset.cat;
      MB.select(hs, b);
      history.replaceState(null, "", "#/catalog" + (ui.cat !== "all" ? "/" + encodeURIComponent(ui.cat) : ""));
      paint();
    }));
    MB.hscroll($(".hs-wrap", el));
    requestAnimationFrame(() => MB.liquid(hs, false));
  };

  // « Tu aimeras aussi » : même catégorie d'abord, puis le reste
  const relatedHtml = (p) => {
    const all = MB.cfg.products.filter((x) => x.id !== p.id && MB.isAvail(x));
    const list = all.filter((x) => x.catId === p.catId).concat(all.filter((x) => x.catId !== p.catId)).slice(0, 4);
    return list.length ? '<section class="sec rel"><div class="sec-h"><h2>Tu aimeras aussi</h2></div><div class="grid">' + list.map(MB.pcard).join("") + "</div></section>" : "";
  };

  /* ---------- Fiche produit ---------- */
  PAGES.product = (el, id) => {
    const p = MB.product(id);
    if (!p) {
      el.innerHTML = '<div class="empty glass"><div class="big deco">' + t("🫥") + "</div><b>Ce produit n'existe plus</b><p>Il a peut-être été retiré de la boutique.</p><a class=\"btn sm\" href=\"#/catalog\">Voir le catalogue</a></div>";
      return;
    }
    const firstOk = p.formats.find((f) => !f.out) || p.formats[0];
    const st = { media: 0, fmt: firstOk.id, qty: 1 };
    const pOut = !MB.isAvail(p);
    const cart = MB.cart();
    let sid = cart.serviceId;
    // Médias : image principale + galerie
    const medias = [];
    if (p.img && MB.mediaUrl(p.img)) medias.push({ type: "photo", src: p.img, label: p.name });
    p.media.forEach((m) => { if (MB.mediaUrl(m.src)) medias.push(m); });
    const groups = MB.activeGroups();

    // Morceaux de la fiche, assemblés selon la mise en page choisie (photo en haut, fiche qui glisse, côte à côte, galerie)
    const PL = MB.cfg.theme.product || "top";
    el.classList.add("prod", "prod-" + PL);
    const H = {
      back: '<button class="back glass" id="backBtn">' + MB.ICON.back + "Retour catalogue</button>",
      gal: '<div class="gal-main" id="gmain"></div>',
      thumbs: medias.length > 1 ? '<div class="thumbs" id="thumbs">' + medias.map((m, i) =>
        '<button class="thumb' + (i === 0 ? " on" : "") + '" data-i="' + i + '" aria-label="Média ' + (i + 1) + '">' +
        (m.type === "video" ? (m.poster && MB.mediaUrl(m.poster) ? '<img src="' + esc(MB.mediaUrl(m.poster)) + '" alt="">' : '<video src="' + esc(MB.mediaUrl(m.src)) + '#t=0.1" muted preload="metadata" playsinline></video>') + '<span class="play">' + MB.ICON.play + "</span>" : '<img src="' + esc(MB.mediaUrl(m.src)) + '" alt="">') +
        "</button>").join("") + "</div>" : "",
      strip: medias.length > 1 ? '<div class="gal-strip">' + medias.map((m) => "<div>" + (m.type === "video" ? '<video src="' + esc(MB.mediaUrl(m.src)) + '"' + (m.poster && MB.mediaUrl(m.poster) ? ' poster="' + esc(MB.mediaUrl(m.poster)) + '"' : "") + ' muted autoplay loop playsinline></video>' : '<img src="' + esc(MB.mediaUrl(m.src)) + '" alt="">') + "</div>").join("") + "</div>" : "",
      title: '<h1 class="p-title">' + t(p.name) + (p.emoji ? ' <span class="deco">' + t(p.emoji) + "</span>" : "") + "</h1>",
      badges: '<div class="p-badges">' + (pOut ? '<span class="pbadge lg" style="--bc:#64748b">Rupture de stock</span>' : "") + (MB.promoLabel(p) ? '<span class="promo-badge lg">' + t(MB.promoLabel(p)) + "</span>" : "") + MB.badgesHtml(p).replace(/class="pbadge"/g, 'class="pbadge lg"') + "</div>",
      meta: '<div class="p-meta">' + (p.origin ? "<span>Origine <b>" + t(p.origin) + "</b></span>" : "") + (p.quality ? "<span>" + t(p.quality) + "</span>" : "") + "</div>",
      body: (p.desc ? '<p class="p-desc">' + t(p.desc) + "</p>" : "") +
        (p.effects && p.effects.length ? '<div class="effects">' + p.effects.map((x) => '<span class="effect">' + t(x) + "</span>").join("") + "</div>" : "") +
        (p.aromes.length ? '<div class="tags">' + p.aromes.map((a) => '<span class="tag">' + t(a) + "</span>").join("") + "</div>" : "") +
        (groups.length > 1 ? '<div class="blk glass"><h3>Mode de réception</h3><div class="opt-row" id="grp"></div></div>' : "") +
        '<div class="blk glass"><h3>Format</h3><div class="opt-row fmt-grid" id="fmts"></div></div>' +
        '<div class="buy">' + (!pOut ? '<div class="qty"><button id="qm" aria-label="Retirer un">−</button><span id="qv">1</span><button id="qp" aria-label="Ajouter un">+</button></div>' : "") +
        (pOut ? '<button class="btn" id="add" disabled>Rupture — bientôt de retour</button></div>' : '<button class="btn xf" id="add"><span class="xf-a">Ajouter au panier — <span id="addp"></span></span><span class="xf-b">Ajouté ✓</span></button></div>') +
        relatedHtml(p)
    };
    if (PL === "split") el.innerHTML = H.back + '<div class="p-head">' + H.gal + "<div>" + H.title + H.badges + H.meta + "</div></div>" + H.thumbs + H.body;
    else if (PL === "sheet") el.innerHTML = H.back + H.gal + '<div class="sheet-body">' + H.thumbs + H.title + H.badges + H.meta + H.body + "</div>";
    else if (PL === "gallery" && H.strip) el.innerHTML = H.back + '<div class="gal-main" id="gmain" style="display:none"></div>' + H.strip + H.title + H.badges + H.meta + H.body;
    else el.innerHTML = H.back + H.gal + H.thumbs + H.title + H.badges + H.meta + H.body;

    const gmain = $("#gmain", el);
    const showMedia = (i) => {
      st.media = i;
      const m = medias[i];
      if (!m) { gmain.innerHTML = '<div class="placeholder">' + t(p.emoji || "📦") + "</div>"; return; }
      const u = esc(MB.mediaUrl(m.src));
      const isPng = MB.mediaType(m.src) === "image/png";
      // Vidéo : lecture automatique, son coupé (le client peut remettre le son)
      gmain.innerHTML = m.type === "video" ? '<video src="' + u + '"' + (m.poster && MB.mediaUrl(m.poster) ? ' poster="' + esc(MB.mediaUrl(m.poster)) + '"' : "") + (m.mute ? "" : " controls") + ' playsinline muted autoplay loop preload="auto"></video>' + (m.mute ? "" : '<button class="snd glass" aria-label="Activer le son">🔇</button>') : '<img src="' + u + '" alt="' + esc(m.label || p.name) + '"' + (isPng ? ' class="contain"' : "") + ">";
      $$(".thumb", el).forEach((b) => b.classList.toggle("on", +b.dataset.i === i));
      const v = $("video", gmain); if (v) { v.muted = true; const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
      const sb = $(".snd", gmain);
      if (v && sb) { const sync = () => { sb.textContent = v.muted ? "🔇" : "🔊"; sb.setAttribute("aria-label", v.muted ? "Activer le son" : "Couper le son"); }; sb.onclick = (e) => { e.stopPropagation(); v.muted = !v.muted; if (!v.muted) v.play().catch(() => {}); sync(); }; v.addEventListener("volumechange", sync); }
      if (v && m.mute) v.addEventListener("volumechange", () => { if (!v.muted) v.muted = true; });
      if (!MB.reducedMotion()) gmain.firstElementChild && gmain.firstElementChild.animate([{ opacity: 0, filter: "blur(10px)", transform: "scale(1.03)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" });
    };
    showMedia(0);
    // Photo qui voyage depuis la carte du catalogue (élément partagé)
    const fl = MB.ui.flip; MB.ui.flip = null;
    const Mo = MB.motion();
    if (fl && Date.now() - fl.t < 1500 && !MB.reducedMotion() && Mo.k !== "sober" && Mo.k !== "neon") {
      el.classList.remove("in-r", "in-l"); el.classList.add("in-f"); MB.ui.noSlide = true;
      requestAnimationFrame(() => {
        const r = gmain.getBoundingClientRect(); if (!r.width) return;
        const sx = fl.w / r.width, sy = fl.h / r.height;
        gmain.animate([{ transform: "translate(" + (fl.x - r.left) + "px," + (fl.y - r.top) + "px) scale(" + sx + "," + sy + ")", transformOrigin: "0 0", borderRadius: "22px" },
          { transform: "none", transformOrigin: "0 0" }], { duration: Mo.k === "spring" ? 560 : 380, easing: Mo.ease });
      });
    }
    $$(".thumb", el).forEach((b) => b.addEventListener("click", () => showMedia(+b.dataset.i)));

    const curGroup = () => (MB.service(sid) || MB.activeServices()[0]).priceGroup;
    const paintGroups = () => {
      const box = $("#grp", el); if (!box) return;
      box.innerHTML = groups.map((g) => {
        const svs = MB.activeServices().filter((s) => s.priceGroup === g);
        // « Meet-up / Envoi (+10 €) » : les frais suivent le mode concerné, sans répéter son nom
        const lbl = svs.map((s) => {
          if (!(Number(s.fee) > 0)) return t(s.label);
          const fs = MB.freeShipFor(s, null);
          const fee = fs ? (fs.min > 0 ? "offerts dès " + MB.money(MB.cents(fs.min)).replace(/,00(?=\s*€)/, "") : "offerts") : "+" + MB.money(MB.cents(s.fee)).replace(/,00(?=\s*€)/, "");
          return t(s.label) + ' <span class="fee' + (fs ? " free" : "") + '">(' + fee + ")</span>";
        }).join(" / ");
        const ic = svs.map((s) => s.icon && !s.icon.startsWith("media:") ? s.icon : "").filter(Boolean)[0] || "";
        return '<button class="opt grp' + (g === curGroup() ? " on" : "") + '" data-g="' + esc(g) + '"><span class="gi">' + t(ic) + '</span><span class="gl">' + lbl + "</span></button>";
      }).join("");
      $$(".opt", box).forEach((b) => b.addEventListener("click", () => {
        const g = b.dataset.g;
        if (curGroup() !== g) { sid = MB.activeServices().find((s) => s.priceGroup === g).id; MB.setService(sid); }
        MB.select(box, b); updatePrices(); paintBuy();
      }));
      requestAnimationFrame(() => MB.liquid(box, false));
    };
    const paintFormats = () => {
      const box = $("#fmts", el);
      box.innerHTML = p.formats.map((f) => {
        const pr = MB.priceFor(f, sid);
        const full = MB.fullPrice(f, sid);
        return '<button class="opt' + (f.id === st.fmt ? " on" : "") + (f.out ? " out" : "") + '" data-f="' + esc(f.id) + '"' + (f.out || pOut ? " disabled" : "") + "><b>" + t(f.label) + (f.out ? ' <em class="sold">Épuisé</em>' : "") + '</b><span class="pr">' + MB.money(pr) + "</span>" + (full !== pr ? '<s class="old">' + MB.money(full) + "</s>" : "") + (f.grams ? "<small>" + MB.perGram(pr, f.grams) + "</small>" : "") + "</button>";
      }).join("");
      $$(".opt", box).forEach((b) => b.addEventListener("click", () => { st.fmt = b.dataset.f; MB.select(box, b); paintBuy(); }));
      box.querySelectorAll(".pr").forEach((x, i) => (x._v = MB.priceFor(p.formats[i], sid)));
      requestAnimationFrame(() => MB.liquid(box, false));
    };
    // Change les prix des formats sans redessiner (les chiffres défilent)
    const updatePrices = () => {
      $$("#fmts .opt", el).forEach((b, i) => {
        const f = p.formats[i], pr = MB.priceFor(f, sid);
        MB.countTo($(".pr", b), pr);
        const o = $(".old", b); if (o) o.textContent = MB.money(MB.fullPrice(f, sid));
        const sm = $("small", b); if (sm) sm.textContent = MB.perGram(pr, f.grams);
      });
    };
    // Bouton : prix du format choisi, ou « déjà dans le panier »
    const paintBuy = () => {
      if (pOut) return;
      const f = p.formats.find((x) => x.id === st.fmt), btn = $("#add", el);
      const q = $("#qv", el);
      if (q) {
        MB.rollNum(q, st.qty);
        $("#qm", el).disabled = st.qty <= 1; $("#qp", el).disabled = st.qty >= 99;
      }
      if (!$("#addp", btn)) btn.innerHTML = '<span class="xf-a">Ajouter au panier — <span id="addp"></span></span><span class="xf-b">Ajouté ✓</span>';
      MB.countTo($("#addp", el), MB.priceFor(f, sid) * st.qty);
    };
    paintGroups(); paintFormats(); paintBuy();
    if (!pOut) {
      $("#qm", el).onclick = () => { if (st.qty > 1) { st.qty--; paintBuy(); } };
      $("#qp", el).onclick = () => { if (st.qty < 99) { st.qty++; paintBuy(); } };
    }
    $$(".rel .pcard", el).forEach((b) => b.addEventListener("click", () => MB.go("#/product/" + encodeURIComponent(b.dataset.pid), "fwd")));
    MB.reveal(el);
    $("#add", el).onclick = () => {
      if (pOut) return;
      MB.cartAdd(p.id, st.fmt, st.qty);
      const f = p.formats.find((x) => x.id === st.fmt);
      MB.flyToCart(gmain);
      // Fondu croisé « Ajouter » → « Ajouté ✓ » puis retour
      const ab = $("#add", el); ab.classList.add("on"); clearTimeout(ab._xf); ab._xf = setTimeout(() => ab.classList.remove("on"), 1200);
      MB.toast((st.qty > 1 ? st.qty + " × " : "") + p.name + " · " + f.label + " ajouté au panier");
      st.qty = 1; paintBuy();
    };
    $("#backBtn", el).onclick = () => MB.backToCatalog();
  };
})();
