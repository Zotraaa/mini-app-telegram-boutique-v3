/* Personnalisation en direct, étape par étape, sur la boutique.
   N'apparaît que pour le vendeur venu de son espace dans cette session de navigation : un client ne la voit jamais. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => MB.esc(String(s));
  const YN = [["on", "Oui"], ["off", "Non"]];
  const th = () => MB.cfg.theme;
  const navIs = (...v) => () => v.includes(th().nav);
  const P = (name) => name === "product" ? "#/product/" + encodeURIComponent((MB.cfg.products[0] || {}).id || "") : "#/" + name;
  const introOn = () => MB.cfg.intro.on && MB.cfg.intro.fx && MB.cfg.intro.fx !== "none";
  // { p: page, t: titre, k: réglage, o: choix, h: aide, when: n'apparaît que si…, multi: plusieurs choix, preview: rejoue l'ouverture }
  const STEPS = [
    { p: "home", t: "Animations de la boutique", k: "motion", o: [["studio", "Studio"], ["spring", "Ressort"], ["pro", "Fluide pro"], ["sober", "Sobre"], ["none", "Aucune"]], h: "En premier : sans animations, les effets des étapes suivantes ne bougent pas." },
    { p: "home", t: "Ouverture de la boutique", k: "intro.fx", o: () => [["none", "Simple"]].concat((window.MB_INTROS || []).map((x) => [x.id, x.n])), preview: true, h: "Ce qui s'affiche quand un client ouvre la boutique. 50 ouvertures : touche pour la revoir." },
    { p: "home", t: "Objets de l'ouverture", k: "intro.items", o: () => window.MB_INTRO_ITEMS || [], multi: true, preview: true, when: introOn, h: "Choisis-en un ou plusieurs. Aucun choisi = ceux de l'ouverture." },
    { p: "home", t: "Style des dessins", k: "intro.look", o: () => [["", "Celui de l'ouverture"]].concat(window.MB_INTRO_LOOKS || []), preview: true, when: introOn },
    { p: "home", t: "Quantité d'objets", k: "intro.density", o: [["low", "Peu"], ["normal", "Normal"], ["high", "Beaucoup"]], preview: true, when: introOn },
    { p: "home", t: "Place de la barre", k: "nav", o: [["bottom", "En bas"], ["pill", "Pilule"], ["dock", "Dock"], ["top", "En haut"], ["text", "Onglets texte"], ["left", "À gauche"], ["right", "À droite"], ["menu", "Menu plein écran"]], h: "Pilule : petite et ronde. Dock : grosses icônes qui grossissent." },
    { p: "home", t: "Animation de l'onglet choisi", k: "navInd", o: [["glass", "Verre liquide"], ["line", "Trait qui s'étire"], ["dot", "Point qui saute"], ["ink", "Goutte d'encre"], ["fill", "Pilule pleine"], ["none", "Aucune"]], when: () => th().nav !== "menu", demo: "nav", h: "Je te la montre tout de suite ; tu peux aussi toucher un onglet." },
    { p: "home", t: "Texte sous les icônes", k: "navLabels", o: [["show", "Avec le texte"], ["hide", "Icônes seules"]], when: navIs("bottom", "top", "left", "right") },
    { p: "home", t: "Style des icônes", k: "icons", o: [["outline", "Contour"], ["filled", "Plein"], ["duotone", "Duotone"]], when: () => th().nav !== "text" && th().nav !== "menu" },
    { p: "home", t: "Bords des cases", k: "radius", o: [["square", "Carrés"], ["round", "Arrondis"], ["pill", "Très ronds"]] },
    { p: "home", t: "Matière des cases", k: "surface", o: [["glass", "Verre"], ["solid", "Plein"], ["outline", "Bordure fine"], ["paper", "Papier"], ["relief", "Relief"]] },
    { p: "home", t: "Structure de l'accueil", k: "home", o: [["center", "Centré"], ["editorial", "Éditorial"], ["banner", "Bannière"], ["showcase", "Vitrine qui défile"], ["poster", "Affiche"], ["index", "Index"]] },
    { p: "home", t: "Logo", k: "logoPos", o: [["center", "Centré"], ["left", "À gauche"], ["hide", "Caché"]] },
    { p: "home", t: "Nom de la boutique", k: "namePos", o: [["center", "Centré"], ["left", "À gauche"]] },
    { p: "home", t: "Taille du nom", k: "nameSize", o: [["s", "Petit"], ["m", "Moyen"], ["l", "Grand"]] },
    { p: "home", t: "Le slogan", k: "tagAnim", o: [["pen", "Écrit au stylo"], ["type", "Machine à écrire"], ["words", "Mots qui apparaissent"], ["scroll", "S'allume en descendant"], ["none", "Fixe"]] },
    { p: "home", t: "Taille du slogan", k: "tagSize", o: [["s", "Petit"], ["m", "Moyen"], ["l", "Grand"]] },
    { p: "home", t: "Comment recevoir ta commande", k: "svcLayout", o: [["grid", "En colonnes"], ["row", "En lignes"], ["scroll", "Qui défile au doigt"], ["stack", "Cartes empilées"]], h: "Je descends jusqu'au bloc.", focus: ".svc-grid" },
    { p: "home", t: "Coups de cœur", k: "featLayout", o: [["grid", "Grille"], ["scroll", "Défilement au doigt"], ["marquee", "Défilement automatique"], ["list", "Liste"]], focus: ".sec.feat" },
    { p: "home", t: "Bandeau qui défile en haut", k: "fx.ticker", o: YN, h: "Il reste visible quand on descend." },
    { p: "home", t: "Ciel étoilé et étoile qui flotte", k: "fx.float", o: YN },
    { p: "home", t: "Compteurs qui montent", k: "fx.counters", o: YN, focus: ".counters" },
    { p: "home", t: "Avis qui défilent sur l'accueil", k: "fx.reviewsMq", o: YN, focus: ".rv-mq" },
    { p: "home", t: "Réseaux en bande qui défile", k: "fx.socialsMq", o: YN, focus: ".soc-mq" },
    { p: "home", t: "Haut de l'accueil qui s'efface", k: "fx.parallax", o: YN, h: "En descendant, le logo et le nom glissent doucement et s'estompent." },
    { p: "catalog", t: "Présentation du catalogue", k: "catLayout", o: [["grid", "Grille"], ["marquee", "Rangées qui défilent"], ["rows", "Rangées au doigt"], ["list", "Liste"], ["big", "Grande carte"], ["mosaic", "Mosaïque"], ["circle", "Ronds"], ["diamond", "Losanges"], ["triangle", "Triangles"], ["float", "Vignettes qui flottent"], ["menu", "Menu de restaurant"], ["index", "Index numéroté"]].concat(window.MB_SCN.m.map((x) => [x[0], x[1] + " (swipe)"])), h: "Les rangées qui défilent s'attrapent au doigt." },
    { p: "catalog", t: "Contenant qui s'ouvre", k: "contenant", o: window.MB_SCN.o, h: "Le nom de ta boutique et du produit sont écrits dessus tout seuls.", when: () => th().catLayout === "coffret" },
    { p: "catalog", t: "Ambiance autour du produit", k: "ambiance", o: window.MB_SCN.a, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Couleur de la lumière", k: "lumiere", o: window.MB_SCN.l, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Effets (lumière, fumée, reflets…)", k: "effets", o: [["oui", "Avec"], ["non", "Sans"]], when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Produit en 3D", k: "volume", o: window.MB_SCN.v, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Décor", k: "decor", o: window.MB_SCN.d, when: () => MB.SCENES.includes(th().catLayout) },
    { p: "catalog", t: "Nom du produit en grand", k: "titre", o: window.MB_SCN.t, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Couleur du fond", k: "ton", o: window.MB_SCN.c, when: () => MB.SCENES.includes(th().catLayout) },
    { p: "catalog", t: "Fiche du bas", k: "fiche", o: window.MB_SCN.f, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Sens du glissement", k: "sens", o: window.MB_SCN.s, h: "Les deux sens marchent toujours : ici tu choisis celui qu'on montre au client.", when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Repères", k: "puces", o: window.MB_SCN.n, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Prix", k: "prix", o: window.MB_SCN.p, when: () => MB.SCENES.includes(th().catLayout) && th().catLayout !== "mur" },
    { p: "catalog", t: "Forme des cartes", k: "pcard", o: [["top", "Photo en haut"], ["side", "Photo à gauche"], ["overlay", "Texte sur la photo"], ["polaroid", "Polaroid"], ["ticket", "Ticket"], ["text", "Texte seul"]], when: () => ["grid", "list", "big", "mosaic", "rows"].includes(th().catLayout) },
    { p: "catalog", t: "Un mot en italique dans les titres", k: "fx.italic", o: YN, h: "Le dernier mot des titres passe en lettres fines penchées (ex. « Catalogue »)." },
    { p: "product", t: "Fiche produit", k: "product", o: [["top", "Photo en haut"], ["sheet", "Fiche qui glisse"], ["split", "Côte à côte"], ["gallery", "Galerie"]] },
    { p: "product", t: "« Tu aimeras aussi »", k: "relLayout", o: [["grid", "Grille"], ["scroll", "Défilement au doigt"], ["list", "Liste"]], focus: ".sec.rel" },
    { p: "cart", t: "Code promo dans le panier", k: "cartCode", o: YN, h: "Visible quand le panier contient un article et qu'un code est actif." },
    { p: "cart", t: "Animation des prix", k: "priceAnim", o: [["odo", "Odomètre"], ["count", "Compteur"], ["fixed", "Fixe"]], demo: "price", h: "Je change la quantité pour te la montrer." },
    { p: "reviews", t: "Présentation des avis", k: "revLayout", o: [["list", "Liste"], ["grid", "Grille"], ["bubble", "Bulles"]] }
  ];
  const PAGE_N = { home: "Accueil", catalog: "Catalogue", product: "Fiche produit", cart: "Panier", reviews: "Avis", contact: "Contact" };
  const KEY = "mb_tune";
  const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const store = (st) => { try { st ? sessionStorage.setItem(KEY, JSON.stringify(st)) : sessionStorage.removeItem(KEY); } catch (e) {} };
  const opts = (s) => typeof s.o === "function" ? s.o() : s.o;
  const visible = () => STEPS.filter((s) => !s.when || s.when());
  const get = (path) => {
    if (path.startsWith("intro.")) { const v = MB.cfg.intro[path.slice(6)]; return v == null ? "" : v; }
    if (path.startsWith("fx.")) return (th().fx || {})[path.slice(3)] ? "on" : "off";
    const v = th()[path]; if (typeof v === "boolean") return v ? "on" : "off";
    if (path === "nameSize" && v === "xl") return "l";
    if (path === "radius" && (v === "soft" || v === "concentric")) return "round";
    return v;
  };
  const set = (path, v) => {
    const t = th();
    if (path.startsWith("intro.")) MB.cfg.intro[path.slice(6)] = v;
    else if (path.startsWith("fx.")) { t.fx = t.fx || {}; t.fx[path.slice(3)] = v === "on"; }
    else if (path === "cartCode") t.cartCode = v === "on";
    else t[path] = v;
    if (path === "intro.fx" && v !== "none") MB.cfg.intro.on = true;
  };
  const apply = () => {
    MB.save(); MB.applyTheme(); MB.rerender();
    const nav = $("#nav"), on = nav && $("a.on", nav);
    if (nav && on && MB.navMove) requestAnimationFrame(() => MB.navMove(nav, null, $$(":scope > a", nav).indexOf(on)));
  };
  const curPage = () => (MB.route ? MB.route().name : "home");

  /* Démonstrations : l'onglet qui glisse, le prix qui change */
  const demo = (kind) => {
    if (kind === "nav") {
      const nav = $("#nav"); if (!nav || !MB.navMove) return;
      const tabs = $$(":scope > a", nav), on = tabs.findIndex((a) => a.classList.contains("on"));
      const to = on === 0 ? 2 : 0;
      setTimeout(() => { MB.navMove(nav, on, to); setTimeout(() => MB.navMove(nav, to, on), 900); }, 250);
    }
    if (kind === "price") {
      const plus = $(".line [data-a=p]"); if (!plus) return;
      setTimeout(() => { plus.click(); setTimeout(() => { const m = $(".line [data-a=m]"); if (m) m.click(); }, 1300); }, 300);
    }
  };
  const focusOn = (sel) => { setTimeout(() => { const e = $(".page:not(.page-old) " + sel); if (e) { const r = e.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top - innerHeight * 0.35), behavior: "smooth" }); } }, 350); };
  const previewIntro = () => { if (MB.splash && MB.cfg.intro.on) MB.splash(true); };

  let bar = null, st = null;
  const place = () => { if (bar && st && st.y != null) { bar.style.top = Math.max(4, Math.min(innerHeight - 56, st.y)) + "px"; bar.style.bottom = "auto"; } };
  const paint = () => {
    if (!bar) return;
    const L = visible(); if (st.i >= L.length) st.i = L.length - 1;
    const n = L.length, s = L[st.i], last = st.i === n - 1, val = get(s.k), o = opts(s);
    const chosen = (v) => s.multi ? (val || []).includes(v) : val === v;
    const head = '<div class="tn-head" role="button" tabindex="0" aria-expanded="' + !!st.open + '"><span class="tn-grip" aria-hidden="true"></span><span class="tn-t"><b>Personnaliser</b> · ' + (st.i + 1) + "/" + n + " · " + esc(PAGE_N[s.p]) + " : " + esc(s.t) + '</span><span class="tn-chev">' + (st.open ? "▾" : "▴") + "</span></div>";
    const body = st.open ? '<div class="tn-body"><div class="tn-prog"><i style="width:' + ((st.i + 1) / n * 100).toFixed(1) + '%"></i></div>' +
      '<div class="tn-title"><span>Étape ' + (st.i + 1) + " sur " + n + '</span><b>' + esc(s.t) + "</b></div>" +
      (s.h ? '<p class="tn-help">' + esc(s.h) + "</p>" : "") +
      '<div class="tn-opts">' + o.map((x) => '<button data-v="' + esc(x[0]) + '" class="' + (chosen(x[0]) ? "on" : "") + '">' + esc(x[1]) + "</button>").join("") + "</div>" +
      (s.preview && MB.cfg.intro.on ? '<button class="tn-replay">▶ Revoir l\'ouverture</button>' : "") +
      '<p class="tn-tip">Astuce : touche un titre ou un texte de la boutique pour changer sa police.</p>' +
      '<div class="tn-nav"><button class="tn-prev"' + (st.i === 0 ? " disabled" : "") + '>← Précédent</button>' +
      (last ? '<button class="tn-cancel">Tout annuler</button><button class="tn-save">Enregistrer</button>' : '<button class="tn-skip">Fermer</button><button class="tn-next">Suivant →</button>') + "</div></div>" : "";
    bar.innerHTML = head + body;
    bar.classList.toggle("open", !!st.open);
    bar.classList.toggle("haut", ["fiche", "puces", "prix"].includes(s.k)); // ces réglages changent le bas de l'écran : la barre passe en haut
    place();
    bindHead();
    if (!st.open) return;
    const box = $(".tn-opts", bar), onB = $("button.on", box);
    if (onB) box.scrollLeft = Math.max(0, onB.offsetLeft - box.clientWidth / 2 + onB.clientWidth / 2);
    $$(".tn-opts button", bar).forEach((b) => b.onclick = () => {
      if (s.multi) {
        const cur = (get(s.k) || []).slice(), v = b.dataset.v, i = cur.indexOf(v);
        if (i >= 0) cur.splice(i, 1); else cur.push(v);
        set(s.k, cur); b.classList.toggle("on", i < 0);
      } else { set(s.k, b.dataset.v); $$(".tn-opts button", bar).forEach((x) => x.classList.toggle("on", x === b)); }
      apply();
      if (s.preview) previewIntro();
      if (s.demo) demo(s.demo);
      if (s.k === "intro.fx" || s.k === "nav") paint();
    });
    const rp = $(".tn-replay", bar); if (rp) rp.onclick = previewIntro;
    const pv = $(".tn-prev", bar); if (pv) pv.onclick = () => goStep(st.i - 1);
    const nx = $(".tn-next", bar); if (nx) nx.onclick = () => goStep(st.i + 1);
    const sk = $(".tn-skip", bar); if (sk) sk.onclick = () => finish(true);
    const sv = $(".tn-save", bar); if (sv) sv.onclick = () => finish(true);
    const cn = $(".tn-cancel", bar); if (cn) cn.onclick = () => finish(false);
  };
  /* La barre se déplace au doigt (de haut en bas) ; un simple appui l'ouvre ou la replie */
  const draggable = (handle, box, onTap, onMove) => {
    handle.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || e.target.closest("button:not(.tn-head)")) return;
      const sy = e.clientY, top0 = box.getBoundingClientRect().top; let moved = false;
      const mv = (ev) => {
        const dy = ev.clientY - sy;
        if (!moved && Math.abs(dy) < 6) return;
        moved = true; ev.preventDefault();
        const y = Math.max(4, Math.min(innerHeight - 50, top0 + dy));
        box.style.top = y + "px"; box.style.bottom = "auto"; box.classList.add("dragging");
        if (onMove) onMove(y);
      };
      const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); box.classList.remove("dragging"); if (!moved && onTap) onTap(); };
      window.addEventListener("pointermove", mv, { passive: false }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  };
  const bindHead = () => {
    const h = $(".tn-head", bar);
    draggable(h, bar, () => { st.open = !st.open; store(st); paint(); }, (y) => { st.y = y; store(st); });
    h.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); st.open = !st.open; store(st); paint(); } };
  };
  // Change d'étape ; quand la page change, la boutique y va toute seule
  const goStep = (i) => {
    const L = visible();
    st.i = Math.max(0, Math.min(L.length - 1, i)); store(st);
    const s = L[st.i];
    if (curPage() !== s.p && !(s.p === "cart" && curPage() === "checkout")) {
      if (s.p === "cart" && !MB.cartCount()) {
        // Panier vide : on y met un article pour voir le panier rempli
        const p = MB.cfg.products.find((x) => MB.isAvail(x)); const f = p && p.formats.find((x) => !x.out);
        if (p && f && MB.cartAdd) { MB.cartAdd(p.id, f.id, 1); MB.toast("Un article ajouté pour voir le panier"); }
      }
      MB.go(P(s.p));
    }
    paint();
    if (s.focus) focusOn(s.focus); else if (curPage() === s.p) window.scrollTo({ top: 0, behavior: "smooth" });
    if (s.demo) setTimeout(() => demo(s.demo), 600);
  };
  const finish = (keep) => {
    if (!keep && st.snap) { const sn = JSON.parse(st.snap); MB.cfg.theme = sn.theme; MB.cfg.intro = sn.intro; apply(); MB.toast("Personnalisation annulée"); }
    else { MB.save(); try { localStorage.setItem("mb_tuned", "1"); } catch (e) {} MB.toast("C'est enregistré avec tes autres réglages. Publie quand tout est prêt."); }
    store(null); st = null;
    if (bar) { bar.remove(); bar = null; }
    document.body.removeAttribute("data-noswipe");
    closeFont();
    showStart();
  };
  const start = () => {
    st = { i: 0, open: true, y: null, snap: JSON.stringify({ theme: MB.cfg.theme, intro: MB.cfg.intro }) }; store(st);
    mount(); goStep(0);
  };
  const mount = () => {
    if (bar) return;
    const sb = $("#tunestart"); if (sb) sb.remove();
    bar = document.createElement("div"); bar.id = "tunebar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Personnalisation en direct");
    document.body.appendChild(bar);
    // Pendant les réglages : pas de changement de page en glissant le doigt (évite les erreurs)
    document.body.setAttribute("data-noswipe", "");
    paint();
  };
  const showStart = () => {
    if ($("#tunestart")) return;
    const b = document.createElement("button"); b.id = "tunestart"; b.textContent = "✦ Personnaliser";
    b.onclick = start; document.body.appendChild(b);
  };
  // Sauvegarder : enregistre et ramène à l'espace vendeur, sur « Publier »
  const showSave = (back) => {
    if ($("#tunesave")) return;
    const b = document.createElement("button"); b.id = "tunesave"; b.textContent = "Sauvegarder";
    b.onclick = () => {
      MB.save(); if (st) try { localStorage.setItem("mb_tuned", "1"); } catch (e) {}
      store(null);
      // Jamais publié : retour à la liste « À faire avant de publier », sinon à l'onglet Publier
      try { if (MB.release || localStorage.getItem("mb_release")) sessionStorage.setItem("mb_admin_tab", "publish"); } catch (e) {}
      location.href = back;
    };
    document.body.appendChild(b);
  };
  // Question à l'arrivée, après le choix d'un style (la carte se déplace au doigt)
  const offer = () => {
    const d = document.createElement("div"); d.className = "tn-ask";
    d.innerHTML = '<div class="tn-card" role="dialog" aria-modal="true" aria-labelledby="tnq"><span class="tn-grip" aria-hidden="true"></span><b id="tnq">Passer à la suite de la personnalisation ?</b><p>Tu règles la boutique étape par étape et tu vois chaque changement en direct. Tu peux déplacer cette carte au doigt.</p><div class="tn-btns"><button class="btn ghost" data-a="no">Non, laisser comme ça</button><button class="btn" data-a="yes">Oui</button></div></div>';
    document.body.appendChild(d);
    const card = $(".tn-card", d);
    if (!MB.reducedMotion()) { const pop = MB.springs ? MB.springs().pop : { duration: 380, easing: "ease-out" }; card.animate([{ transform: "translateY(24px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], pop); }
    draggable(card, card, null, () => { card.style.position = "fixed"; card.style.left = "16px"; card.style.right = "16px"; card.style.margin = "0 auto"; card.style.width = "auto"; });
    d.onclick = (e) => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      d.remove();
      if (a.dataset.a === "yes") start(); else showStart();
    };
  };

  /* ---------- Police : on touche un texte, on choisit sa police ---------- */
  const FT = [
    [".hero .shop-name", "fontName", "Nom de la boutique"],
    [".hero .tagline", "fontTag", "Slogan"],
    ["h1, h2, h3, .page-title, .sec-h h2, .crow-h h2, .mcat h2", "fontDisplay", "Titres"],
    [".p-desc, p.foot, .contact-card p, .rev p, .empty p, .svc small, .hero .status", "fontBody", "Textes"]
  ];
  let fpop = null;
  const closeFont = () => { if (fpop) { fpop.remove(); fpop = null; } };
  const openFont = (key, label) => {
    closeFont();
    const fonts = (window.MB_FONTS || []).map((f) => f[0]);
    const cur = th()[key] || "";
    fpop = document.createElement("div"); fpop.id = "fontpop"; fpop.setAttribute("role", "dialog"); fpop.setAttribute("aria-label", "Changer la police");
    fpop.innerHTML = '<div class="fp-h"><b>Police · ' + esc(label) + '</b><button class="fp-x" aria-label="Fermer">✕</button></div>' +
      '<input class="fp-q" placeholder="Rechercher une police" autocomplete="off">' +
      ((key === "fontName" || key === "fontTag") ? '<button class="fp-reset' + (!cur ? " on" : "") + '">Comme les ' + (key === "fontName" ? "titres" : "textes") + "</button>" : "") +
      '<div class="fp-list">' + fonts.map((f) => '<button data-f="' + esc(f) + '" class="' + (f === cur ? "on" : "") + '">' + esc(f) + "</button>").join("") + "</div>";
    document.body.appendChild(fpop);
    // Aperçu : chaque nom s'affiche dans sa police quand il devient visible (petit fichier, juste les lettres du nom)
    const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const f = e.target.dataset.f, l = document.createElement("link"); l.rel = "stylesheet"; l.href = MB.fontUrl(f, f); document.head.appendChild(l);
      e.target.style.fontFamily = '"' + f + '", system-ui';
    }), { root: $(".fp-list", fpop) }) : null;
    $$(".fp-list button", fpop).forEach((b) => { if (io) io.observe(b); b.onclick = () => {
      th()[key] = b.dataset.f; MB.loadFont(b.dataset.f); apply();
      $$(".fp-list button, .fp-reset", fpop).forEach((x) => x.classList.toggle("on", x === b));
    }; });
    const rs = $(".fp-reset", fpop); if (rs) rs.onclick = () => { th()[key] = ""; apply(); $$(".fp-list button", fpop).forEach((x) => x.classList.remove("on")); rs.classList.add("on"); };
    $(".fp-q", fpop).oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$(".fp-list button", fpop).forEach((b) => (b.style.display = !q || b.dataset.f.toLowerCase().includes(q) ? "" : "none")); };
    $(".fp-x", fpop).onclick = closeFont;
    const on = $(".fp-list button.on", fpop); if (on) on.scrollIntoView({ block: "center" });
  };
  document.addEventListener("click", (e) => {
    if (!bar || e.target.closest("#tunebar, #fontpop, #tunesave, #backadm, #tunestart, a, button, input, textarea")) return;
    for (const f of FT) {
      const hit = e.target.closest(f[0]);
      if (hit && hit.closest("#view")) { e.preventDefault(); e.stopPropagation(); openFont(f[1], f[2]); return; }
    }
  }, true);

  MB.tuneInit = () => {
    let back = null; try { back = sessionStorage.getItem("mb_admin_url"); } catch (e) {}
    if (!back || !/^(https?:|file:)/.test(back)) return; // un client ne voit jamais rien de tout ça
    showSave(back);
    let ask = null; try { ask = sessionStorage.getItem("mb_tune_offer"); sessionStorage.removeItem("mb_tune_offer"); } catch (e) {}
    st = load();
    if (ask === "start") return start();
    if (st) return mount();
    if (ask === "1") return offer();
    showStart();
  };
  MB.tuneSteps = STEPS;
})();
