/* Admin : onglets Thème, Catégories, Produits */
(function () {
  const { esc, t, $, $$ } = MB;
  const A = MB.A;

  /* ---------- Onglet 4 : Thème ---------- */
  const SW1 = ["#8b5cf6", "#6366f1", "#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#e879f9"];
  const SW2 = ["#ff4fa3", "#f472b6", "#fb7185", "#f97316", "#facc15", "#22d3ee", "#a78bfa", "#34d399"];
  const PRESETS = [
    { n: "Aurore", gradType: "linear", gradAngle: 135 },
    { n: "Horizon", gradType: "linear", gradAngle: 90 },
    { n: "Chute", gradType: "linear", gradAngle: 180 },
    { n: "Diagonale", gradType: "linear", gradAngle: 45 },
    { n: "Halo", gradType: "radial", gradPos: "center" },
    { n: "Lune", gradType: "radial", gradPos: "top" },
    { n: "Coin", gradType: "radial", gradPos: "corner" },
    { n: "Prisme", gradType: "conic", gradAngle: 0 },
    { n: "Éclipse", gradType: "conic", gradAngle: 220 },
    { n: "Voile", gradType: "linear", gradAngle: 160, gradOpacity: 0.6 }
  ];
  // Ambiances toutes faites : couleurs + polices + mode en un clic
  const MOODS = [
    { id: "neon", n: "Néon violet", accent: "#8b5cf6", accent2: "#ff4fa3", bg: "#0d0d1f", card: "#1a1a2e", cardOpacity: 0.65, gradOn: false, gradType: "linear", gradAngle: 135, fontDisplay: "Unbounded", fontBody: "Manrope", mode: "dark" },
    { id: "gold", n: "Or & noir", accent: "#c9a227", accent2: "#f3d98b", bg: "#0b0a08", card: "#1b1813", cardOpacity: 0.75, gradOn: true, gradType: "linear", gradAngle: 135, fontDisplay: "Playfair Display", fontBody: "DM Sans", mode: "dark" },
    { id: "nature", n: "Vert nature", accent: "#22c55e", accent2: "#a3e635", bg: "#07140d", card: "#10241a", cardOpacity: 0.7, gradOn: true, gradType: "linear", gradAngle: 120, fontDisplay: "Fraunces", fontBody: "Outfit", mode: "dark" },
    { id: "ocean", n: "Océan", accent: "#06b6d4", accent2: "#3b82f6", bg: "#06121f", card: "#0e2233", cardOpacity: 0.7, gradOn: true, gradType: "linear", gradAngle: 160, fontDisplay: "Sora", fontBody: "Inter", mode: "dark" },
    { id: "fire", n: "Feu", accent: "#f97316", accent2: "#ef4444", bg: "#140a06", card: "#24130c", cardOpacity: 0.7, gradOn: true, gradType: "radial", gradPos: "corner", fontDisplay: "Bebas Neue", fontBody: "Poppins", mode: "dark" },
    { id: "candy", n: "Rose bonbon", accent: "#ec4899", accent2: "#c084fc", bg: "#170a14", card: "#2a1426", cardOpacity: 0.68, gradOn: true, gradType: "linear", gradAngle: 45, fontDisplay: "Fredoka", fontBody: "Quicksand", mode: "dark" },
    { id: "white", n: "Blanc minimal", accent: "#7c3aed", accent2: "#ec4899", bg: "#f6f4fb", card: "#ffffff", cardOpacity: 0.85, gradOn: false, gradType: "linear", gradAngle: 135, fontDisplay: "Space Grotesk", fontBody: "Inter", mode: "light" },
    { id: "cream", n: "Crème", accent: "#b45309", accent2: "#d97706", bg: "#faf6ef", card: "#ffffff", cardOpacity: 0.85, gradOn: true, gradType: "linear", gradAngle: 135, fontDisplay: "DM Serif Display", fontBody: "DM Sans", mode: "light" }
  ];
  /* ---------- Styles prédéfinis (galerie) ---------- */
  const ADV_DEFAULT = { motion: "studio", surface: "glass", radius: "round", shadow: "default", glow: true, bgStyle: "halo", film: null, grain: false, title: "normal", icons: "outline", style: null };
  const filmCss = (f) => "linear-gradient(180deg, " + f.map((s) => s[0] + " " + s[1] + "%").join(", ") + ")";
  A.styleUi = { fam: "all", q: "", grp: null };
  const enSwipe = (s) => s.fam === "swipe", groupe = () => A.styleUi.grp || (MB_SCN.m.some((x) => x[0] === MB.cfg.theme.catLayout) && MB.cfg.theme.catLayout !== "mur" ? "swipe" : "classique");
  // Vrai nombre de mélanges possibles avec les réglages de mise en page, sans compter couleurs et polices
  const combien = (g) => { const n = (k) => LAY.find((a) => a[0] === k)[2].length, L = MB_SCN, sw = L.m.length - 1, com = n("nav") * n("navLabels"); return (g === "swipe" ? (sw - 1 + L.o.length) * L.d.length * L.t.length * L.c.length * L.f.length * L.n.length * L.p.length * L.a.length * L.l.length * com : (n("catLayout") - sw) * n("pcard") * n("home") * n("product") * com).toLocaleString("fr-FR"); };
  const applyStyle = (th, s, mode) => {
    mode = mode || th.jn || deBase(s); // jour ou nuit : le choix du vendeur, sinon la lumière pour laquelle le style est fait
    const P = (mode === "light" ? s.light : s.dark) || s;
    Object.assign(th, s.layout ? JSON.parse(JSON.stringify(s.layout)) : {});
    Object.assign(th, {
      accent: P.accent || s.accent, accent2: P.accent2 || s.accent2, bg: P.bg, card: P.card, cardOpacity: P.op, fontDisplay: s.fd, fontBody: s.fb, mode: mode === "light" ? "light" : "dark",
      motion: s.motion, surface: s.surface, radius: s.radius, shadow: s.shadow, glow: s.glow, bgStyle: s.bgStyle, film: s.film ? s.film.map((x) => x.slice()) : null,
      grain: s.grain, title: s.title, icons: s.icons, gradOn: !!s.grad, gradOpacity: 1, style: s.id, preset: null
    });
    th.film = P.film ? P.film.map((x) => x.slice()) : null;
    if (s.grad) { th.gradType = s.grad.type || "linear"; if (s.grad.angle != null) th.gradAngle = s.grad.angle; }
  };
  MB.enMode = (th, s) => { const garde = {}; Object.keys(s.layout || {}).forEach((k) => (garde[k] = th[k])); applyStyle(th, s); Object.assign(th, garde); };
  const deBase = (s) => (s.jour ? "light" : "dark");
  const vignette = (s, on) => {
    const jn = MB.cfg.theme.jn;
    if (s.scene) return '<button class="sty sty-img' + (on ? " on" : "") + '" data-sty="' + s.id + '"><img src="apercus/' + s.id + (jn === "dark" ? "-n" : jn === "light" && !s.jour ? "-j" : "") + '.webp" alt="" loading="lazy"><b>' + esc(s.n) + "</b></button>";
    const radius = { square: 2, soft: 8, round: 14, pill: 22, concentric: 16 }[s.radius] || 14;
    const bg = s.film && s.bgStyle === "film" ? filmCss(s.film) : s.bg, ink = s.mode === "light" ? "#1d1830" : "#ffffff";
    const cardBg = s.surface === "outline" ? "transparent" : s.card, border = s.surface === "outline" || s.shadow === "offset" ? (s.shadow === "offset" ? "2px solid " + ink : "1px solid " + (s.mode === "light" ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.22)")) : "1px solid transparent";
    const sh = s.shadow === "offset" ? "3px 3px 0 " + ink : s.glow ? "0 6px 18px -6px " + s.accent : "none";
    return '<button class="sty' + (on ? " on" : "") + '" data-sty="' + s.id + '" style="background:' + bg + ";color:" + ink + '">' +
      '<span class="sty-card" style="background:' + cardBg + ";border:" + border + ";border-radius:" + radius + "px;box-shadow:" + sh + '">' +
      '<b style="font-family:\'' + s.fd + '\'">' + esc(s.n.split(" · ")[0]) + "</b>" +
      '<span class="sty-btn" style="background:' + (s.grad ? "linear-gradient(120deg," + s.accent + "," + s.accent2 + ")" : s.accent) + ";border-radius:" + (s.radius === "pill" || s.radius === "round" ? 999 : radius) + 'px"></span></span>' +
      '<span class="sty-meta"><i style="background:' + s.accent + '"></i><i style="background:' + s.accent2 + '"></i><em>' + esc(s.n.includes(" · ") ? s.n.split(" · ")[1] : s.fd) + "</em></span></button>";
  };
  const stylesList = () => {
    const q = A.styleUi.q.trim().toLowerCase();
    return window.MB_STYLES.filter((s) => enSwipe(s) === (groupe() === "swipe") && (enSwipe(s) || A.styleUi.fam === "all" || s.fam === A.styleUi.fam) && (!q || (s.n + " " + s.fd + " " + s.fam).toLowerCase().includes(q)));
  };
  const stylesCard = (th) => {
    const all = window.MB_STYLES || [];
    if (!all.length) return "";
    let prev = null; try { prev = JSON.parse(localStorage.getItem("mb_theme_prev")); } catch (e) {}
    return '<div class="card glass" id="stylesCard"><h3>Styles prédéfinis <span class="sp muted small">' + all.length + "</span></h3>" +
      '<p class="help">Chaque style règle tout d\'un coup : couleurs, polices, matière des cartes, arrondis, ombres, mouvement et fond. Touche un style pour l\'essayer sur toute la page, puis garde-le ou reviens en arrière.</p>' +
      (A.trial ? '<div class="sty-trial"><span>Essai : <b>' + esc((all.find((s) => s.id === th.style) || {}).n || "") + '</b></span><button class="btn sm" id="styKeep">Garder</button><button class="btn sm ghost" id="styBack">Revenir</button><a class="btn sm sty-view" id="styView" href="index.html">Voir la boutique →</a></div>' : "") +
      '<input class="inp" id="styQ" type="search" placeholder="Rechercher un style" value="' + esc(A.styleUi.q) + '" aria-label="Rechercher un style">' +
      '<div class="det-m sty-grp" role="group" aria-label="Type de style">' + [["swipe", "Style Swipe"], ["classique", "Style Classique"]].map(([k, n]) => '<button data-grp="' + k + '" aria-pressed="' + (groupe() === k) + '"><b>' + n + "</b><small>(" + combien(k) + " combinaisons possibles)</small></button>").join("") + "</div>" +
      '<div class="field"><span>Jour ou nuit</span><div class="seg" id="styJn">' + [["", "Selon le style"], ["light", "Jour"], ["dark", "Nuit"]].map((m) => '<button data-v="' + m[0] + '" class="' + ((th.jn || "") === m[0] ? "on" : "") + '">' + m[1] + "</button>").join("") + "</div></div>" +
      '<div class="sty-fams"' + (groupe() === "swipe" ? " hidden" : "") + ">" + [["all", "Tous"]].concat(window.MB_STYLE_FAMILIES.filter((f) => f[0] !== "swipe")).map((f) => '<button data-fam="' + f[0] + '" class="' + (A.styleUi.fam === f[0] ? "on" : "") + '">' + esc(f[1]) + "</button>").join("") + "</div>" +
      '<div class="sty-grid" id="styGrid">' + stylesList().map((s) => vignette(s, th.style === s.id)).join("") + "</div>" +
      (groupe() === "swipe" ? '<div class="sty-eff"><label class="row emb-l"><input type="checkbox" id="styEff"' + (th.effets === "non" ? "" : " checked") + "> Effets : lumière, fumée, reflets, flou</label>" + (th.effets === "non" ? "" : [["ambiance", "Autour du produit", MB_SCN.a], ["lumiere", "Lumière", MB_SCN.l]].map(([k, n, l]) => '<label class="field"><span>' + n + '</span><select class="inp" data-eff="' + k + '">' + l.map((o) => '<option value="' + o[0] + '"' + ((th[k] || l[0][0]) === o[0] ? " selected" : "") + ">" + o[1] + "</option>").join("") + "</select></label>").join("")) + "</div>" : "") +
      '<button class="btn block ghost" id="styEmb" style="margin-top:12px">Écrire sur mes contenants (bocal, pot, pochon…)</button>' +
      (prev && !A.trial ? '<button class="btn sm ghost" id="styPrev" style="margin-top:12px">Revenir à mon style d\'avant</button>' : "") + "</div>";
  };
  const bindStyles = (p, th) => {
    const card = $("#stylesCard", p); if (!card) return;
    const grid = $("#styGrid", card);
    window.MB_STYLES.forEach((s) => MB.loadFont(s.fd));
    const repaint = () => { grid.innerHTML = stylesList().map((s) => vignette(s, th.style === s.id)).join(""); };
    $$("[data-grp]", card).forEach((b) => (b.onclick = () => { A.styleUi.grp = b.dataset.grp; A.panel(); const c = $("#stylesCard", A.root); if (c) c.scrollIntoView({ block: "start" }); }));
    // Vaut pour le style en place et pour tous ceux qu'on essaie ensuite
    $$("#styJn button", card).forEach((b) => (b.onclick = () => {
      th.jn = b.dataset.v; const cur = window.MB_STYLES.find((x) => x.id === th.style);
      if (cur) MB.enMode(th, cur); else if (th.jn) th.mode = th.jn;
      A.commit({ panel: true }); const c = $("#stylesCard", A.root); if (c) c.scrollIntoView({ block: "start" });
    }));
    const eff = $("#styEff", card); if (eff) eff.onchange = () => { th.effets = eff.checked ? "oui" : "non"; A.commit({ panel: true }); }; // gardé même si on change de style
    $$("[data-eff]", card).forEach((e) => (e.onchange = () => { th[e.dataset.eff] = e.value; A.commit(); }));
    $("#styEmb", card).onclick = async () => { if ((await MB.reglerEmballage(null)) !== null) { A.commit({ panel: true }); MB.toast("Contenants enregistrés"); } };
    $("#styQ", card).addEventListener("input", (e) => { A.styleUi.q = e.target.value; repaint(); });
    $$(".sty-fams button", card).forEach((b) => b.addEventListener("click", () => { A.styleUi.fam = b.dataset.fam; $$(".sty-fams button", card).forEach((x) => x.classList.toggle("on", x === b)); repaint(); }));
    grid.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sty]"); if (!b) return;
      const s = window.MB_STYLES.find((x) => x.id === b.dataset.sty); if (!s) return;
      if (!A.trial) A.trial = JSON.parse(JSON.stringify(th));
      applyStyle(th, s); A.commit({ panel: true });
      MB.toast("Essai du style « " + s.n + " »");
      const c = $("#stylesCard", A.root); if (c) c.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    const keep = $("#styKeep", card);
    if (keep) keep.onclick = () => { try { localStorage.setItem("mb_theme_prev", JSON.stringify(A.trial)); } catch (e) {} A.trial = null; A.commit({ panel: true }); MB.toast("Style gardé"); };
    // Voir la boutique avec ce style : il est gardé, et la boutique propose la suite de la personnalisation
    const vw = $("#styView", card);
    if (vw) vw.onclick = () => { try { localStorage.setItem("mb_theme_prev", JSON.stringify(A.trial)); sessionStorage.setItem("mb_tune_offer", "1"); sessionStorage.setItem("mb_admin_url", location.href.split("#")[0]); } catch (e) {} A.trial = null; MB.save(); };
    const back = $("#styBack", card);
    if (back) back.onclick = () => { Object.assign(th, A.trial); A.trial = null; A.commit({ panel: true }); MB.toast("Retour au style précédent"); };
    const pv = $("#styPrev", card);
    if (pv) pv.onclick = () => { let prev = null; try { prev = JSON.parse(localStorage.getItem("mb_theme_prev")); } catch (e) {} if (!prev) return; const cur = JSON.parse(JSON.stringify(th)); Object.assign(th, prev); try { localStorage.setItem("mb_theme_prev", JSON.stringify(cur)); } catch (e) {} A.commit({ panel: true }); MB.toast("Style d'avant remis"); };
  };

  /* ---------- Style avancé ---------- */
  const ADV = [
    ["motion", "Style de mouvement", [["studio", "Studio (recommandé)"], ["spring", "Ressort physique"], ["pro", "Fluide pro"], ["neon", "Néon (ancien)"], ["sober", "Sobre"], ["none", "Aucun"]]],
    ["surface", "Matière des cartes", [["glass", "Verre"], ["solid", "Plein"], ["outline", "Bordure fine"], ["paper", "Papier"], ["relief", "Relief doux"]]],
    ["radius", "Arrondis", [["square", "Carré"], ["soft", "Doux"], ["round", "Arrondi"], ["pill", "Pilule"], ["concentric", "Concentrique"]]],
    ["shadow", "Ombres", [["default", "D'origine"], ["none", "Aucune"], ["soft", "Douce"], ["elevated", "Élévation réelle"], ["offset", "Décalée"]]],
    ["bgStyle", "Fond", [["halo", "Halo"], ["plain", "Uni"], ["film", "Dégradé film"], ["grain", "Grain"]]],
    ["title", "Titres", [["normal", "Normal"], ["strong", "Fort"], ["editorial", "Éditorial"]]],
    ["density", "Densité", [["compact", "Compacte"], ["comfort", "Confort"], ["airy", "Aérée"]]],
    ["icons", "Icônes du menu", [["outline", "Contour"], ["filled", "Plein"], ["duotone", "Duotone"]]],
    ["priceAnim", "Prix", [["odo", "Odomètre"], ["count", "Compteur"], ["fixed", "Fixe"]]]
  ];
  const FILMS = [
    ["Shinonome", [["#151944", 0], ["#837bc7", 39], ["#ff734c", 57], ["#ffe6ac", 100]]], ["Tokiwa", [["#ede7c9", 0], ["#99c799", 31], ["#00735c", 69], ["#062e2a", 100]]],
    ["Botan", [["#300d26", 0], ["#9d164b", 33], ["#ff3972", 54], ["#ffd7c4", 100]]], ["Shirayuki", [["#fff9ed", 0], ["#dad9d6", 45], ["#89848b", 76], ["#322e39", 100]]],
    ["Hotaru", [["#101d25", 0], ["#285346", 42], ["#d6ef62", 60], ["#fff1c3", 100]]], ["Sumire", [["#f8deda", 0], ["#cbaced", 28], ["#7848b1", 63], ["#29183f", 100]]],
    ["Momiji", [["#481429", 0], ["#c32619", 37], ["#ff731f", 66], ["#ffd876", 100]]], ["Kuroshio", [["#080f2b", 0], ["#104b91", 48], ["#34b9c9", 76], ["#c5efe0", 100]]],
    ["Toki", [["#f6eddf", 0], ["#ffa897", 40], ["#c86474", 71], ["#622e46", 100]]], ["Kintsugi", [["#191b1c", 0], ["#524637", 46], ["#d7a046", 64], ["#f5e3bc", 100]]],
    ["Nordic Winter", [["#3a3346", 0], ["#5b6b8a", 50], ["#c9c4d6", 100]]], ["Tokyo Midnight", [["#1f6e6a", 0], ["#3a2a1e", 55], ["#e59654", 100]]],
    ["Hong Kong 1962", [["#3d0c10", 0], ["#b23632", 55], ["#265962", 100]]], ["Ocean Solitude", [["#3b2a16", 0], ["#8a6a3d", 55], ["#e8d7b0", 100]]],
    ["Silver Gelatin", [["#f4f3ee", 0], ["#babbb1", 55], ["#545558", 100]]], ["Seoul Afterglow", [["#3a569c", 0], ["#8e5a9c", 50], ["#f2e2e6", 100]]]
  ];
  const advancedCard = (th) => '<div class="card glass" id="advCard"><h3>Style avancé</h3><p class="help">Réglages fins, par-dessus l\'ambiance ou le style choisi. Les valeurs « d\'origine » gardent le rendu de base.</p>' +
    ADV.map((a) => '<div class="field"><span>' + a[1] + '</span><div class="seg" data-adv="' + a[0] + '">' + a[2].map((o) => '<button data-v="' + o[0] + '" class="' + ((th[a[0]] || a[2][0][0]) === o[0] ? "on" : "") + '">' + o[1] + "</button>").join("") + "</div></div>").join("") +
    (th.bgStyle === "film" ? '<div class="field"><span>Dégradé du fond</span><div class="films">' + FILMS.map((f, i) => '<button data-film="' + i + '" title="' + esc(f[0]) + '" class="' + (JSON.stringify(th.film) === JSON.stringify(f[1]) ? "on" : "") + '" style="background:' + filmCss(f[1]) + '"><span>' + esc(f[0]) + "</span></button>").join("") + "</div></div>" : "") +
    '<div class="row" style="justify-content:space-between;margin:6px 0 10px"><span>Lueurs néon</span>' + A.tgl("theme.glow", th.glow !== false, "Lueurs néon") + "</div>" +
    '<div class="row" style="justify-content:space-between;margin:0 0 10px"><span>Grain sur le fond</span>' + A.tgl("theme.grain", !!th.grain, "Grain") + "</div>" +
    '<div class="row" style="justify-content:space-between;margin:0"><span>Respecter « Réduire les animations » du téléphone</span>' + A.tgl("theme.respectReduced", !!th.respectReduced, "Respecter le réglage du téléphone") + "</div>" +
    '<button class="btn sm ghost" id="advReset" style="margin-top:14px">Remettre les réglages d\'origine</button></div>';
  const bindAdvanced = (p, th) => {
    const card = $("#advCard", p); if (!card) return;
    $$("[data-adv]", card).forEach((g) => g.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-v]"); if (!b) return;
      const k = g.dataset.adv; th[k] = b.dataset.v;
      if (k === "bgStyle" && b.dataset.v === "film" && !th.film) th.film = FILMS[0][1].map((x) => x.slice());
      th.style = null; A.commit();
      if (k === "bgStyle") A.panel();
    }));
    $$("[data-film]", card).forEach((b) => b.addEventListener("click", () => { th.film = FILMS[+b.dataset.film][1].map((x) => x.slice()); th.style = null; A.commit({ panel: true }); }));
    $("#advReset", card).onclick = () => { Object.assign(th, ADV_DEFAULT, { density: "comfort", catLayout: "grid", priceAnim: "odo" }); A.commit({ panel: true }); MB.toast("Réglages d'origine remis"); };
  };
  /* ---------- Mise en page : la structure de la boutique ---------- */
  const LAY = [
    ["nav", "Navigation", [["bottom", "Barre en bas"], ["pill", "Pilule flottante"], ["dock", "Dock"], ["top", "Barre en haut"], ["text", "Onglets texte"], ["left", "Rail à gauche"], ["right", "Rail à droite"], ["menu", "Menu plein écran"]]],
    ["navInd", "Indicateur d'onglet", [["glass", "Verre liquide"], ["line", "Trait qui s'étire"], ["dot", "Point qui saute"], ["ink", "Goutte d'encre"], ["fill", "Pilule pleine"], ["none", "Aucun"]]],
    ["home", "Accueil", [["center", "Centré"], ["editorial", "Éditorial"], ["banner", "Bannière"], ["showcase", "Vitrine qui défile"], ["poster", "Affiche"], ["index", "Index"]]],
    ["catLayout", "Catalogue", [["grid", "Grille"], ["list", "Liste"], ["big", "Grande carte"], ["mosaic", "Mosaïque"], ["rows", "Rangées"], ["menu", "Menu de restaurant"], ["index", "Index numéroté"], ["marquee", "Défilement"], ["circle", "Ronds"], ["diamond", "Losanges"], ["triangle", "Triangles"], ["float", "Vignettes qui flottent"]].concat(MB_SCN.m.map((x) => [x[0], x[1] + " (swipe)"]))],
    ["decor", "Décor (styles swipe)", MB_SCN.d], ["titre", "Nom du produit (styles swipe)", MB_SCN.t], ["ton", "Couleur du fond (styles swipe)", MB_SCN.c],
    ["contenant", "Contenant qui s'ouvre (styles swipe)", MB_SCN.o], ["volume", "Produit en 3D (styles swipe)", MB_SCN.v], ["ambiance", "Ambiance autour du produit (styles swipe)", MB_SCN.a], ["lumiere", "Couleur de la lumière (styles swipe)", MB_SCN.l],
    ["fiche", "Fiche du bas (styles swipe)", MB_SCN.f], ["sens", "Sens du glissement (styles swipe)", MB_SCN.s], ["puces", "Repères (styles swipe)", MB_SCN.n], ["prix", "Prix (styles swipe)", MB_SCN.p],
    ["navLabels", "Texte sous les icônes", [["show", "Avec le texte"], ["hide", "Icônes seules"]]],
    ["logoPos", "Logo", [["center", "Centré"], ["left", "À gauche"], ["hide", "Caché"]]],
    ["namePos", "Nom de la boutique", [["center", "Centré"], ["left", "À gauche"]]],
    ["nameSize", "Taille du nom", [["s", "Petit"], ["m", "Moyen"], ["l", "Grand"], ["xl", "Géant"]]],
    ["tagAnim", "Slogan", [["words", "Mots qui apparaissent"], ["pen", "Écrit au stylo"], ["type", "Machine à écrire"], ["none", "Fixe"]]],
    ["svcLayout", "Modes de réception", [["grid", "En colonnes"], ["row", "En lignes"], ["scroll", "Qui défile"], ["stack", "Empilés"]]],
    ["featLayout", "Coups de cœur", [["grid", "Grille"], ["scroll", "Défilement au doigt"], ["marquee", "Défilement automatique"], ["list", "Liste"]]],
    ["relLayout", "« Tu aimeras aussi »", [["grid", "Grille"], ["scroll", "Défilement au doigt"], ["list", "Liste"]]],
    ["revLayout", "Page des avis", [["list", "Liste"], ["grid", "Grille"], ["bubble", "Bulles"]]],
    ["pcard", "Cartes produit", [["top", "Photo en haut"], ["side", "Photo à gauche"], ["overlay", "Texte sur la photo"], ["polaroid", "Polaroid"], ["ticket", "Ticket"], ["text", "Texte seul"]]],
    ["product", "Fiche produit", [["top", "Photo en haut"], ["sheet", "Fiche qui glisse"], ["split", "Côte à côte"], ["gallery", "Galerie"]]]
  ];
  const FX = [["ticker", "Bandeau qui défile"], ["words", "Mots qui s'allument au défilement"], ["float", "Étoile qui flotte"],
    ["socialsMq", "Réseaux en bande qui défile"], ["reviewsMq", "Avis qui défilent"], ["counters", "Compteurs qui montent"], ["parallax", "Parallaxe de l'en-tête"], ["italic", "Mot en italique dans les titres"]];
  const layoutCard = (th) => '<div class="card glass" id="layCard"><h3>Mise en page</h3><p class="help">La structure de la boutique : navigation, accueil, catalogue, fiche produit et effets au défilement. Chaque style prédéfini a déjà la sienne.</p>' +
    LAY.map((a) => '<div class="field"><span>' + a[1] + '</span><div class="seg" data-lay="' + a[0] + '">' + a[2].map((o) => '<button data-v="' + o[0] + '" class="' + ((th[a[0]] || a[2][0][0]) === o[0] ? "on" : "") + '">' + o[1] + "</button>").join("") + "</div></div>").join("") +
    '<div class="field"><span>Effets au défilement</span></div>' +
    FX.map((f) => '<div class="row" style="justify-content:space-between;margin:0 0 10px"><span>' + f[1] + "</span>" + A.tgl("theme.fx." + f[0], !!(th.fx || {})[f[0]], f[1]) + "</div>").join("") +
    '<div class="stack" style="margin-top:8px"><button class="btn sm" id="laySurprise">Surprends-moi</button><button class="btn sm ghost" id="layReset">Structure d\'origine</button></div></div>';
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const bindLayout = (p, th) => {
    const card = $("#layCard", p); if (!card) return;
    $$("[data-lay]", card).forEach((g) => g.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-v]"); if (!b) return;
      th[g.dataset.lay] = b.dataset.v; th.style = null; A.commit();
    }));
    $("#laySurprise", card).onclick = () => {
      LAY.forEach((a) => (th[a[0]] = pick(a[2])[0]));
      th.fx = {}; FX.forEach((f) => (th.fx[f[0]] = Math.random() < 0.4));
      th.style = null; A.commit({ panel: true }); MB.toast("Nouvelle mise en page tirée au sort");
    };
    $("#layReset", card).onclick = () => {
      Object.assign(th, { nav: "bottom", navInd: "glass", home: "center", catLayout: "grid", pcard: "top", product: "top", navLabels: "show", logoPos: "center", namePos: "center", nameSize: "m", tagAnim: "words", svcLayout: "grid", featLayout: "grid", relLayout: "grid", revLayout: "list" });
      th.fx = {}; FX.forEach((f) => (th.fx[f[0]] = false));
      A.commit({ panel: true }); MB.toast("Structure d'origine remise");
    };
  };
  const luminance = (h) => { h = String(h || "#000").replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); const n = parseInt(h, 16) || 0; return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  A.P.theme = (p) => {
    const th = MB.cfg.theme;
    const sw = (k, list) => '<div class="swatches" data-sw="' + k + '">' + list.map((c) => '<button style="background:' + c + '" data-c="' + c + '" class="' + (th[k].toLowerCase() === c ? "on" : "") + '" aria-label="' + c + '"></button>').join("") + "</div>";
    p.innerHTML =
      '<div class="card glass"><h3>Ambiances toutes faites</h3><p class="help">Un clic change les couleurs, les polices et le mode d\'un coup. Tu peux ensuite tout ajuster plus bas.</p><div class="moods">' +
      MOODS.map((m) => '<button class="mood' + (th.preset === m.id ? " on" : "") + '" data-mood="' + m.id + '" style="background:' + m.bg + ";color:" + (m.mode === "light" ? "#1d1830" : "#fff") + '"><span class="mdots"><i style="background:' + m.accent + '"></i><i style="background:' + m.accent2 + '"></i></span><b style="font-family:\'' + m.fontDisplay + '\'">' + esc(m.n) + "</b></button>").join("") + "</div>" +
      '<div class="field" style="margin-top:14px"><span>Mode</span><div class="seg" id="tmode"><button data-v="dark" class="' + (th.mode !== "light" ? "on" : "") + '">Sombre</button><button data-v="light" class="' + (th.mode === "light" ? "on" : "") + '">Clair</button></div></div></div>' +
      stylesCard(th) +
      '<div class="card glass live-card"><h3>Personnaliser en direct</h3><p class="help">Ouvre ta boutique et règle-la étape par étape : barre, accueil, catalogue, fiche, panier, avis. Chaque changement se voit tout de suite.</p><a class="btn block" id="liveTune" href="index.html">Personnaliser en direct →</a></div>' +
      '<details class="card glass manual"' + (A.manualOpen ? " open" : "") + '><summary><b>Réglages manuels</b><span class="help"> · la même chose, sans voir la boutique</span></summary>' + layoutCard(th) + advancedCard(th) + "</details>" +
      '<div class="card glass"><h3>Couleurs</h3>' +
      '<div class="field"><span>Accent principal</span><div class="row"><input type="color" data-k="theme.accent" value="' + esc(th.accent) + '" aria-label="Accent principal"><span class="muted small">' + esc(th.accent) + "</span></div>" + sw("accent", SW1) + "</div>" +
      '<div class="field"><span>Accent secondaire</span><div class="row"><input type="color" data-k="theme.accent2" value="' + esc(th.accent2) + '" aria-label="Accent secondaire"><span class="muted small">' + esc(th.accent2) + "</span></div>" + sw("accent2", SW2) + "</div>" +
      '<div class="field"><span>Couleur des cartes</span><div class="row"><input type="color" data-k="theme.card" value="' + esc(th.card) + '" aria-label="Couleur des cartes"></div></div>' +
      A.field("Opacité des cartes", A.range("theme.cardOpacity", th.cardOpacity, 0.2, 1, 0.05)) + "</div>" +
      '<div class="card glass"><h3>Dégradé <span class="sp">' + A.tgl("theme.gradOn", th.gradOn, "Activer le dégradé") + "</span></h3>" +
      '<p class="help">Désactivé : couleur unie. Activé : dégradé de l\'accent principal vers le secondaire, sur les boutons, le nom, le logo par défaut, les puces actives et les visuels sans photo.</p>' +
      '<div class="grad-prev" id="gprev"><span class="shop-name" style="font-size:22px">' + t(MB.cfg.shop.name) + '</span><span class="btn sm">Ajouter au panier</span></div>' +
      '<div id="gopts"' + (th.gradOn ? "" : ' style="opacity:.45;pointer-events:none"') + ">" +
      '<div class="field" style="margin-top:12px"><span>Préréglages</span><div class="presets">' + PRESETS.map((x, i) => {
        const tt = Object.assign({}, th, { gradOn: true, gradOpacity: 1 }, x);
        return '<button data-pre="' + i + '" style="background:' + MB.gradCss(tt) + '"><span>' + esc(x.n) + "</span></button>";
      }).join("") + "</div></div>" +
      '<div class="field"><span>Forme</span><div class="seg" id="gtype">' + [["linear", "Linéaire"], ["radial", "Radial"], ["conic", "Conique"]].map((x) => '<button data-v="' + x[0] + '" class="' + (th.gradType === x[0] ? "on" : "") + '">' + x[1] + "</button>").join("") + "</div></div>" +
      (th.gradType === "radial" ? '<div class="field"><span>Centre</span><div class="seg" id="gpos">' + [["center", "Centre"], ["top", "Haut"], ["corner", "Coin"]].map((x) => '<button data-v="' + x[0] + '" class="' + (th.gradPos === x[0] ? "on" : "") + '">' + x[1] + "</button>").join("") + "</div></div>" :
        A.field(th.gradType === "conic" ? "Angle de départ" : "Angle", A.range("theme.gradAngle", th.gradAngle, 0, 360, 5, "°"))) +
      A.field("Opacité du dégradé", A.range("theme.gradOpacity", th.gradOpacity, 0.1, 1, 0.05)) + "</div></div>" +
      '<div class="card glass"><h3>Image de fond</h3><div class="bg-prev" id="bgp" style="' + (th.bgImg ? "background-image:url(&quot;" + esc(MB.mediaUrl(th.bgImg)) + "&quot;);filter:blur(" + Math.min(th.blur, 8) + "px)" : "") + '"></div>' +
      '<div class="upl"><span id="bgup">' + A.upload(th.bgImg ? "Changer l'image" : "Importer une image", "image/png,image/jpeg,image/webp", "") + "</span>" + (th.bgImg ? '<button class="btn sm danger" id="bgdel">Supprimer l\'image de fond</button>' : "") + "</div>" +
      '<div style="margin-top:12px">' + A.field("Flou", A.range("theme.blur", th.blur, 0, 30, 1, " px")) + '</div><p class="help">Format vertical conseillé. L\'image est réduite à 1200 px de haut. Dans les styles swipe, elle devient le mur du décor : elle prend la lumière, les ombres et la couleur du style.</p></div>' +
      fontsCard(th) +
      '<div class="card glass"><h3>Émojis décoratifs <span class="sp">' + A.tgl("theme.emojis", th.emojis !== false, "Afficher les émojis décoratifs") + "</span></h3>" +
      '<p class="help">Désactivé : les émojis d\'ornement disparaissent (titres, catégories, pages vides). Les émojis de chaque produit, catégorie et service se changent ou s\'effacent dans leur onglet.</p></div>' +
      introCard();
    const refreshPrev = () => {};
    A.bind(p, (el) => {
      if (el.dataset.k === "theme.gradOn") A.panel();
      if (el.type === "color" && el.nextElementSibling) el.nextElementSibling.textContent = el.value;
      if (el.dataset.k === "theme.blur" && th.bgImg) $("#bgp", p).style.filter = "blur(" + Math.min(th.blur, 8) + "px)";
      refreshPrev();
    });
    $$("[data-sw]", p).forEach((box) => box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]"); if (!b) return;
      th[box.dataset.sw] = b.dataset.c; A.commit({ panel: true });
    }));
    $$("[data-pre]", p).forEach((b) => b.onclick = () => {
      const x = PRESETS[+b.dataset.pre];
      Object.assign(th, { gradOn: true, gradOpacity: x.gradOpacity || 1, gradType: x.gradType });
      if (x.gradAngle != null) th.gradAngle = x.gradAngle;
      if (x.gradPos) th.gradPos = x.gradPos;
      A.commit({ panel: true });
    });
    $$("#gtype button", p).forEach((b) => b.onclick = () => { th.gradType = b.dataset.v; A.commit({ panel: true }); });
    $$("#gpos button", p).forEach((b) => b.onclick = () => { th.gradPos = b.dataset.v; A.commit({ panel: true }); });
    A.onUpload(p, "#bgup", { maxH: 1200, maxW: 1200 }, async (ref) => { const old = th.bgImg; th.bgImg = ref; A.commit({ panel: true }); if (old) MB.delMedia(old); });
    const bd = $("#bgdel", p);
    if (bd) bd.onclick = async () => { const old = th.bgImg; th.bgImg = null; A.commit({ panel: true }); MB.delMedia(old); };
    bindFonts(p, th);
    bindStyles(p, th);
    bindAdvanced(p, th);
    bindLayout(p, th);
    const man = $("details.manual", p); if (man) man.addEventListener("toggle", () => { A.manualOpen = man.open; });
    const lt = $("#liveTune", p);
    if (lt) lt.onclick = () => { try { sessionStorage.setItem("mb_tune_offer", "start"); sessionStorage.setItem("mb_admin_url", location.href.split("#")[0]); } catch (e) {} MB.save(); };
    MOODS.forEach((m) => MB.loadFont(m.fontDisplay));
    $$("[data-mood]", p).forEach((b) => b.onclick = () => {
      const m = MOODS.find((x) => x.id === b.dataset.mood);
      Object.keys(m).forEach((k) => { if (k !== "id" && k !== "n") th[k] = m[k]; });
      Object.assign(th, ADV_DEFAULT);
      th.preset = m.id; th.gradOpacity = 1;
      A.commit({ panel: true }); MB.toast("Ambiance « " + m.n + " » appliquée");
    });
    $$("#tmode button", p).forEach((b) => b.addEventListener("click", () => {
      const cur = th.style && window.MB_STYLES ? window.MB_STYLES.find((x) => x.id === th.style) : null;
      th.jn = b.dataset.v;
      if (cur) { applyStyle(th, cur, b.dataset.v); A.commit({ panel: true }); return; }
      th.mode = b.dataset.v;
      if (th.mode === "light" && luminance(th.bg) < 0.5) { th.bg = "#f6f4fb"; th.card = "#ffffff"; th.cardOpacity = 0.85; }
      if (th.mode === "dark" && luminance(th.bg) >= 0.5) { th.bg = "#0d0d1f"; th.card = "#1a1a2e"; th.cardOpacity = 0.65; }
      th.preset = null; A.commit({ panel: true });
    }));
    bindIntro(p);
  };

  /* Polices : deux listes avec recherche, chaque nom écrit dans sa police */
  let previewLoaded = false;
  const loadPreviews = () => {
    if (previewLoaded) return; previewLoaded = true;
    const names = window.MB_FONTS.map((f) => f[0]);
    const chars = Array.from(new Set(names.join("").split(""))).join("");
    // Une seule requête : seulement les lettres des noms (très léger)
    for (let i = 0; i < names.length; i += 40) {
      const part = names.slice(i, i + 40);
      const l = document.createElement("link"); l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?" + part.map((n) => "family=" + encodeURIComponent(n).replace(/%20/g, "+")).join("&") + "&text=" + encodeURIComponent(chars) + "&display=swap";
      document.head.appendChild(l);
    }
  };
  const fontPicker = (k, label, cur) => '<div class="field fpick" data-fk="' + k + '"><span>' + label + ' · <b style="font-family:\'' + esc(cur) + '\'">' + esc(cur) + "</b></span>" +
    '<input class="inp fsearch" type="search" placeholder="Rechercher une police (' + window.MB_FONTS.length + ')" aria-label="Rechercher une police">' +
    '<div class="flist">' + window.MB_FONTS.map((f) => '<button type="button" data-f="' + esc(f[0]) + '" class="' + (f[0] === cur ? "on" : "") + '" style="font-family:\'' + esc(f[0]) + '\', system-ui">' + esc(f[0]) + "</button>").join("") + "</div></div>";
  const fontsCard = (th) => '<div class="card glass"><h3>Polices</h3><p class="help">Chaque nom est écrit dans sa police. Par défaut : Unbounded pour les titres, Manrope pour le texte.</p>' +
    fontPicker("fontDisplay", "Titres", th.fontDisplay || "Unbounded") + fontPicker("fontBody", "Texte", th.fontBody || "Manrope") +
    '<button class="btn sm ghost" id="fReset">Polices par défaut</button></div>';
  const bindFonts = (p, th) => {
    loadPreviews();
    $$(".fpick", p).forEach((box) => {
      const k = box.dataset.fk, list = $(".flist", box);
      const on = $(".on", list); if (on) list.scrollTop = on.offsetTop - list.clientHeight / 2 + on.offsetHeight / 2;
      $(".fsearch", box).addEventListener("input", (e) => {
        const q = e.target.value.trim().toLowerCase();
        $$("button", list).forEach((b) => (b.hidden = q && !b.dataset.f.toLowerCase().includes(q)));
      });
      list.addEventListener("click", (e) => {
        const b = e.target.closest("[data-f]"); if (!b) return;
        th[k] = b.dataset.f; A.commit();
        $$("button", list).forEach((x) => x.classList.toggle("on", x === b));
        const cur = $("span b", box); cur.textContent = b.dataset.f; cur.style.fontFamily = "'" + b.dataset.f + "'";
        MB.toast((k === "fontDisplay" ? "Titres" : "Texte") + " : " + b.dataset.f);
      });
    });
    $("#fReset", p).onclick = () => { th.fontDisplay = "Unbounded"; th.fontBody = "Manrope"; A.commit({ panel: true }); };
  };

  /* Musique : fichier (vrai fond sonore) ou lien (petit lecteur officiel) */
  const SONS = { mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", wav: "audio/wav" };
  const lienTxt = (l) => (!l ? "" : l.err || (l.son ? "Fichier son reconnu : il jouera en fond." : l.n + " reconnu. Le client appuie sur la note de musique, puis sur lecture si besoin."));
  A.musicCard = () => {
    const M = MB.cfg.music, lien = M.mode === "link", son = M.src && MB.mediaUrl(M.src), fond = !lien || !!(MB.musicLink(M.url) || {}).son;
    return '<div class="card glass" id="muscard"><h3>Musique de la boutique <span class="sp">' + A.tgl("music.on", M.on, "Activer la musique") + "</span></h3>" +
      '<p class="help">Un petit fond sonore pendant que tes clients regardent. Ils ont toujours un bouton pour couper.</p>' +
      '<div' + (M.on ? "" : ' style="display:none"') + ">" +
      '<div class="field"><span>Ta musique vient de</span><div class="seg" id="musmode"><button data-v="file" class="' + (lien ? "" : "on") + '">Un fichier MP3</button><button data-v="link" class="' + (lien ? "on" : "") + '">Un lien</button></div></div>' +
      (lien
        ? A.field("Lien YouTube, Spotify, Deezer, SoundCloud ou Apple Music", A.inp("music.url", M.url, 'type="url" inputmode="url" maxlength="400" placeholder="Colle le lien ici"')) + '<p class="help" id="musinfo" aria-live="polite">' + esc(lienTxt(MB.musicLink(M.url))) + "</p>" +
          '<div class="mus-try" id="mustry"></div><button class="btn sm ghost" id="musgo" style="margin-bottom:12px">Essayer le lien</button>' +
          '<p class="help">Avec un lien, un petit lecteur s\'ouvre dans la boutique : le service ne laisse pas jouer son morceau caché en fond. Spotify, Deezer et Apple Music peuvent se limiter à un extrait si le client n\'est pas connecté à son compte.</p>'
        : (son ? '<div class="mus-try"><audio controls preload="metadata" src="' + esc(son) + '"></audio></div>' : "") +
          '<div class="upl" style="margin-bottom:12px"><span id="musup">' + A.upload(son ? "Changer le fichier" : "Importer un MP3", "audio/*,.mp3,.m4a,.aac,.ogg,.wav") + "</span>" + (son ? '<button class="btn sm danger" id="musdel">Retirer</button>' : "") + "</div>" +
          '<p class="help">MP3 ou M4A, 15 Mo maximum. Le morceau tourne en boucle.</p>') +
      A.field("Titre affiché (optionnel)", A.inp("music.titre", M.titre, 'maxlength="40" placeholder="Ex. Ambiance du soir"')) +
      (fond ? A.field("Volume", A.range("music.vol", M.vol, 5, 100, 5, " %")) +
        '<div class="row" style="justify-content:space-between;margin:4px 0 10px"><span>Démarrer au premier appui du client</span>' + A.tgl("music.auto", M.auto !== false, "Démarrer au premier appui") + "</div>" +
        '<p class="help">Les téléphones interdisent le son tant que le client n\'a rien touché. S\'il coupe la musique, elle reste coupée à sa prochaine visite.</p>' : "") +
      '<p class="help">Prends une musique que tu as le droit d\'utiliser pour un commerce (libre de droits, ou à toi).</p></div></div>';
  };
  A.bindMusic = (p) => {
    const M = MB.cfg.music, c = $("#muscard", p), refait = () => { A.commit({ panel: true }); const n = $("#muscard", A.root); if (n) n.scrollIntoView({ block: "start" }); };
    $("[data-k='music.on']", c).addEventListener("change", refait);
    $$("#musmode button", c).forEach((b) => (b.onclick = () => { M.mode = b.dataset.v; refait(); }));
    const f = $("#musup input", c);
    if (f) f.onchange = async () => {
      const x = f.files[0]; f.value = ""; if (!x) return;
      try {
        const ty = SONS[(x.name.split(".").pop() || "").toLowerCase()] || (Object.values(SONS).includes(x.type) ? x.type : "");
        if (!ty) throw new Error("Choisis un fichier MP3 ou M4A.");
        if (x.size > 15 * 1048576) throw new Error("Fichier trop lourd : 15 Mo maximum.");
        const u = URL.createObjectURL(x), dur = await new Promise((r) => { const a = new Audio(); a.onloadedmetadata = () => r(1); a.onerror = () => r(0); setTimeout(() => r(0), 10000); a.src = u; });
        URL.revokeObjectURL(u); if (!dur) throw new Error("Ce fichier son est illisible.");
        const ref = await MB.putMedia(new Blob([x], { type: ty })), old = M.src;
        M.src = ref; if (!M.titre) M.titre = x.name.replace(/\.\w+$/, "").replace(/_+/g, " ").slice(0, 40);
        refait(); if (old) MB.delMedia(old); MB.toast("Musique ajoutée");
      } catch (e) { MB.toast(e.message || "Échec de l'import"); }
    };
    const d = $("#musdel", c); if (d) d.onclick = () => { const old = M.src; M.src = null; refait(); MB.delMedia(old); };
    const l = $("[data-k='music.url']", c);
    if (l) {
      l.addEventListener("input", () => { $("#musinfo", c).textContent = lienTxt(MB.musicLink(l.value)); $("#mustry", c).innerHTML = ""; });
      const av = !!(MB.musicLink(M.url) || {}).son; l.addEventListener("change", () => { const ap = !!(MB.musicLink(l.value) || {}).son; if (ap !== av) refait(); }); // le volume n'existe que pour un fichier son
      $("#musgo", c).onclick = () => { const k = MB.musicLink(l.value); if (!k || k.err) return MB.toast(k ? k.err : "Colle d'abord un lien"); $("#mustry", c).innerHTML = k.son ? '<audio controls autoplay src="' + esc(k.son) + '"></audio>' : MB.musicFrame(k); };
    }
  };

  /* Animation d'ouverture */
  const introCard = () => {
    const I = MB.cfg.intro, mu = I.media ? MB.mediaUrl(I.media) : "", isVid = mu && /^video\//.test(MB.mediaType(I.media));
    const seg = (id, cur, opts) => '<div class="seg" id="' + id + '">' + opts.map((x) => '<button data-v="' + x[0] + '" class="' + (cur === x[0] ? "on" : "") + '">' + x[1] + "</button>").join("") + "</div>";
    return '<div class="card glass"><h3>Animation d\'ouverture <span class="sp">' + A.tgl("intro.on", I.on, "Activer l'animation d'ouverture") + "</span></h3>" +
      '<p class="help">Jouée une fois à l\'ouverture du lien de la boutique. Un appui la passe.</p>' +
      '<div id="iopts"' + (I.on ? "" : ' style="opacity:.45;pointer-events:none"') + ">" +
      '<div class="field"><span>Style</span>' + seg("istyle", I.style, [["zoom", "Zoom"], ["blur", "Flou"], ["rise", "Montée"], ["letters", "Lettres"], ["pulse", "Pulsation"]]) + "</div>" +
      '<div class="field"><span>Durée</span>' + seg("idur", I.duration, [["short", "Courte"], ["normal", "Normale"], ["long", "Longue"]]) + "</div>" +
      '<div class="row" style="justify-content:space-between;margin:4px 0 10px"><span>Afficher le logo</span>' + A.tgl("intro.showLogo", I.showLogo, "Afficher le logo") + "</div>" +
      '<div class="row" style="justify-content:space-between;margin:0 0 12px"><span>Afficher le nom</span>' + A.tgl("intro.showName", I.showName, "Afficher le nom") + "</div>" +
      A.field("Texte (optionnel)", A.inp("intro.text", I.text, 'maxlength="60" placeholder="Ex. Bienvenue"')) +
      '<div class="field"><span>Fond de l\'animation</span><div class="row"><input type="color" id="ibg" value="' + esc(I.bg || MB.cfg.theme.bg || "#0d0d1f") + '" aria-label="Fond de l\'animation"><button class="btn sm ghost" id="ibgr"' + (I.bg ? "" : " disabled") + ">Fond du thème</button></div></div>" +
      '<div class="field"><span>Image, GIF ou vidéo perso (remplace logo et nom)</span><div class="upl">' +
      (mu ? (isVid ? '<video class="thumbp" src="' + esc(mu) + '" muted autoplay loop playsinline></video>' : '<img class="thumbp contain" src="' + esc(mu) + '" alt="">') + '<button class="btn sm danger" id="imdel">Retirer</button>' : '<span id="imup">' + A.upload("Importer", A.MEDIA) + "</span>") + "</div></div>" +
      "</div>" + '<button class="btn block" id="ireplay">Revoir l\'animation</button></div>';
  };
  const bindIntro = (p) => {
    const I = MB.cfg.intro;
    $$("#istyle button", p).forEach((b) => b.addEventListener("click", () => { I.style = b.dataset.v; A.commit(); }));
    $$("#idur button", p).forEach((b) => b.addEventListener("click", () => { I.duration = b.dataset.v; A.commit(); }));
    $("[data-k='intro.on']", p).addEventListener("change", () => A.panel());
    const bg = $("#ibg", p); bg.addEventListener("input", () => { I.bg = bg.value; A.commit(); $("#ibgr", p).disabled = false; });
    $("#ibgr", p).onclick = () => { I.bg = null; A.commit({ panel: true }); };
    A.onUpload(p, "#imup", { maxW: 800, maxH: 800 }, async (ref) => { const old = I.media; I.media = ref; A.commit({ panel: true }); if (old) MB.delMedia(old); });
    const d = $("#imdel", p); if (d) d.onclick = () => { const old = I.media; I.media = null; A.commit({ panel: true }); MB.delMedia(old); };
    $("#ireplay", p).onclick = () => MB.splash();
  };

  /* ---------- Onglet 5 : Catégories ---------- */
  A.P.cats = (p) => {
    const cats = MB.cfg.categories;
    p.innerHTML = '<form class="card glass" id="addCat"><h3>Nouvelle catégorie</h3><div class="row"><input class="inp" id="ce" value="🏷️" maxlength="8" style="width:64px;text-align:center" aria-label="Émoji"><input class="inp grow" id="cn" placeholder="Nom de la catégorie" maxlength="30" aria-label="Nom"></div>' +
      '<button class="btn block" style="margin-top:10px" type="submit">+ Ajouter la catégorie</button></form>' +
      cats.map((c, i) => {
        const n = MB.cfg.products.filter((x) => x.catId === c.id).length;
        return '<div class="item glass" data-i="' + i + '"><div class="item-h"><input class="inp" data-k="categories.' + i + '.emoji" value="' + esc(c.emoji) + '" maxlength="8" style="width:56px;text-align:center;min-height:40px" aria-label="Émoji">' +
          '<input class="inp" data-k="categories.' + i + '.name" value="' + esc(c.name) + '" maxlength="30" style="flex:1;min-height:40px" aria-label="Nom">' +
          A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === cats.length - 1) + A.mini("del", A.ICONS.x, "Supprimer") + "</div>" +
          '<p class="muted small" style="margin:6px 2px 0">' + n + " produit" + (n > 1 ? "s" : "") + "</p></div>";
      }).join("");
    A.bind(p);
    $("#addCat", p).onsubmit = (e) => {
      e.preventDefault();
      const name = $("#cn", p).value.trim();
      if (!name) { MB.toast("Donne un nom à la catégorie"); return; }
      cats.push({ id: MB.uid("c"), name, emoji: $("#ce", p).value.trim() || "🏷️" });
      A.commit({ panel: true }); MB.toast("Catégorie ajoutée");
    };
    $$(".item", p).forEach((it) => it.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const i = +it.dataset.i, c = cats[i], a = b.dataset.act;
      if (a === "up" || a === "down") { const j = a === "up" ? i - 1 : i + 1; [cats[i], cats[j]] = [cats[j], cats[i]]; A.commit({ panel: true }); return; }
      const prods = MB.cfg.products.filter((x) => x.catId === c.id);
      if (!prods.length) {
        if (await A.confirm("Supprimer « " + c.name + " » ?", "La catégorie est vide.", "Supprimer")) { cats.splice(i, 1); A.commit({ panel: true }); }
        return;
      }
      const others = cats.filter((x) => x !== c);
      const sel = others.length ? '<label class="field"><span>Déplacer vers</span><select class="inp" id="mvTo">' + others.map((x) => '<option value="' + esc(x.id) + '">' + esc(x.emoji + " " + x.name) + "</option>").join("") + "</select></label>" : "";
      const btns = [];
      if (others.length) btns.push({ label: "Déplacer les produits", value: (d) => "move:" + $("#mvTo", d).value });
      btns.push({ label: "Supprimer aussi les " + prods.length + " produits", cls: "danger", value: "del" }, { label: "Annuler", cls: "ghost", value: null });
      const r = await A.ask("Supprimer « " + c.name + " » ?", "Elle contient " + prods.length + " produit" + (prods.length > 1 ? "s" : "") + ". Que faire de " + (prods.length > 1 ? "ces produits" : "ce produit") + " ?", btns, sel);
      if (!r) return;
      if (r === "del") {
        prods.forEach((x) => A.dropProductMedia(x));
        MB.cfg.products = MB.cfg.products.filter((x) => x.catId !== c.id);
      } else { const to = r.slice(5); prods.forEach((x) => (x.catId = to)); }
      cats.splice(i, 1); A.commit({ panel: true });
    }));
  };

  /* ---------- Onglet 6 : Produits ---------- */
  // Supprime un média seulement si aucun autre produit ne l'utilise (produits dupliqués)
  A.safeDel = (ref, owner) => {
    if (!ref) return;
    const used = MB.cfg.products.some((o) => o !== owner && (o.img === ref || o.imgFull === ref || o.media.some((m) => m.src === ref || m.poster === ref || m.posterCrop === ref)));
    if (!used) MB.delMedia(ref);
  };
  A.dropProductMedia = (pr) => { A.safeDel(pr.img, pr); A.safeDel(pr.imgFull, pr); pr.media.forEach((m) => { A.safeDel(m.src, pr); A.safeDel(m.poster, pr); A.safeDel(m.posterCrop, pr); }); };
  /* Cadrer une vignette : cadre carré de la carte, on glisse pour centrer, on pince ou on zoome pour la taille, aperçu de la carte en direct.
     Renvoie { blob, crop } ou null (« Garder tel quel »). */
  A.cropImage = (blob, x, prev) => new Promise((done) => {
    const url = URL.createObjectURL(blob), keepPng = /png|webp|gif/.test(blob.type);
    const back = document.createElement("div"); back.className = "pp-back";
    back.innerHTML = '<div class="pp glass" role="dialog" aria-modal="true" aria-labelledby="cpT"><h3 id="cpT">Cadrer la vignette</h3><p class="help">Fais glisser l\'image pour la centrer, pince avec deux doigts ou utilise le zoom.</p>' +
      '<div class="cp-frame"><img class="cp-img" src="' + url + '" alt="" draggable="false"><div class="cp-mask"></div></div>' +
      '<label class="cp-zoom"><span>Zoom</span><input type="range" min="100" max="400" value="100" aria-label="Zoom"></label>' +
      '<div class="cp-prev"><div class="cp-card"><div class="cp-ph"><img alt=""></div><b>' + esc(x.name || "Produit") + '</b><small>Dès ' + MB.money(MB.minPrice(x)) + '</small></div><span class="help">Aperçu de la carte</span></div>' +
      '<div class="stack"><button class="btn block" data-a="ok">Valider</button><div class="row" style="gap:8px"><button class="btn block ghost" data-a="reset">Recentrer</button><button class="btn block ghost" data-a="skip">Garder tel quel</button></div></div></div>';
    document.body.appendChild(back);
    const fr = $(".cp-frame", back), im = $(".cp-img", back), zr = $(".cp-zoom input", back), pv = $(".cp-ph img", back);
    let W = 0, H = 0, F = 0, z = 1, cx = .5, cy = .5; // cx, cy : centre visé dans l'image (0..1)
    const clampC = () => { const vw = 1 / (z * Math.max(F / W, F / H)) * F / W, vh = 1 / (z * Math.max(F / W, F / H)) * F / H; cx = Math.max(vw / 2, Math.min(1 - vw / 2, cx)); cy = Math.max(vh / 2, Math.min(1 - vh / 2, cy)); };
    const paint = () => { if (!W) return; clampC(); const s = z * Math.max(F / W, F / H), w = W * s, h = H * s;
      im.style.width = w + "px"; im.style.height = h + "px"; im.style.transform = "translate(" + (F / 2 - cx * w) + "px," + (F / 2 - cy * h) + "px)";
      const k = 120 / F; pv.style.width = w * k + "px"; pv.style.height = h * k + "px"; pv.style.transform = "translate(" + (F / 2 - cx * w) * k + "px," + (F / 2 - cy * h) * k + "px)"; };
    im.onload = () => { W = im.naturalWidth; H = im.naturalHeight; F = fr.clientWidth; pv.src = url; if (prev) { z = prev.z || 1; cx = prev.cx || .5; cy = prev.cy || .5; zr.value = Math.round(z * 100); } paint(); };
    zr.oninput = () => { z = zr.value / 100; paint(); };
    // Glisser (un doigt) et pincer (deux doigts)
    const pts = new Map(); let start = null;
    fr.addEventListener("pointerdown", (e) => { fr.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); start = { cx, cy, z, pts: new Map(pts) }; });
    fr.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId) || !start) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      const s = z * Math.max(F / W, F / H);
      if (pts.size === 1 && start.pts.size === 1) { const [a] = start.pts.values(), [b] = pts.values(); cx = start.cx - (b[0] - a[0]) / (W * s); cy = start.cy - (b[1] - a[1]) / (H * s); }
      else if (pts.size >= 2 && start.pts.size >= 2) { const d = (m) => { const v = Array.from(m.values()); return Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); }; z = Math.max(1, Math.min(4, start.z * d(pts) / d(start.pts))); zr.value = Math.round(z * 100); }
      paint(); });
    const up = (e) => { pts.delete(e.pointerId); start = { cx, cy, z, pts: new Map(pts) }; };
    fr.addEventListener("pointerup", up); fr.addEventListener("pointercancel", up);
    fr.addEventListener("wheel", (e) => { e.preventDefault(); z = Math.max(1, Math.min(4, z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); zr.value = Math.round(z * 100); paint(); }, { passive: false });
    const close = (r) => { back.remove(); URL.revokeObjectURL(url); done(r); };
    back.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "reset") { z = 1; cx = .5; cy = .5; zr.value = 100; paint(); return; }
      if (b.dataset.a === "skip") return close(null);
      // Découpe carrée en 800 × 800 (transparence gardée pour les PNG / WebP)
      const s = z * Math.max(F / W, F / H), side = F / s, sx = cx * W - side / 2, sy = cy * H - side / 2, out = Math.min(800, Math.max(400, Math.round(side)));
      const c = document.createElement("canvas"); c.width = out; c.height = out; c.getContext("2d").drawImage(im, sx, sy, side, side, 0, 0, out, out);
      const nb = await new Promise((r) => c.toBlob(r, keepPng ? "image/png" : "image/jpeg", .9));
      close(nb ? { blob: nb, crop: { z, cx, cy } } : null);
    });
  });
  /* Choix de l'image d'aperçu d'une vidéo : on glisse sur la frise, l'image suit, on valide */
  A.pickPoster = (x, m) => new Promise((done) => {
    const url = MB.mediaUrl(m.src); if (!url) return done(false);
    const back = document.createElement("div"); back.className = "pp-back";
    back.innerHTML = '<div class="pp glass" role="dialog" aria-modal="true" aria-labelledby="ppT"><h3 id="ppT">Choisis l\'image d\'aperçu</h3><p class="help">Elle s\'affiche sur la carte du produit et avant la lecture. Fais glisser ton doigt sur la frise.</p>' +
      '<div class="pp-view"><video playsinline muted preload="auto" src="' + esc(url) + '"></video></div>' +
      '<div class="pp-strip" aria-hidden="true"><div class="pp-thumbs"></div><div class="pp-cursor"></div></div>' +
      '<div class="pp-time">0,0 s</div>' +
      '<div class="stack"><button class="btn block" data-a="ok">Utiliser cette image</button><button class="btn block ghost" data-a="no">Plus tard</button></div></div>';
    document.body.appendChild(back);
    const v = $("video", back), strip = $(".pp-strip", back), cur = $(".pp-cursor", back), tm = $(".pp-time", back);
    let dur = 0;
    const setPos = (k) => { k = Math.max(0, Math.min(1, k)); strip.setAttribute("aria-valuenow", Math.round(k * 100)); cur.style.left = (k * 100) + "%"; if (dur) { v.currentTime = Math.min(dur - .05, k * dur); tm.textContent = (k * dur).toFixed(1).replace(".", ",") + " s"; } };
    const startAt = m.poster && m.posterAt ? m.posterAt : 0;
    v.addEventListener("loadedmetadata", async () => {
      dur = v.duration || 0; setPos(dur ? startAt / dur : 0);
      // Frise : 8 vignettes prises tout au long de la vidéo (avec une 2e vidéo cachée pour ne pas gêner l'aperçu)
      const v2 = document.createElement("video"); v2.muted = true; v2.playsInline = true; v2.preload = "auto"; v2.src = url;
      await new Promise((r) => { v2.onloadeddata = r; v2.onerror = r; setTimeout(r, 4000); });
      const box = $(".pp-thumbs", back);
      for (let i = 0; i < 8 && back.isConnected; i++) {
        await new Promise((r) => { v2.onseeked = r; v2.currentTime = Math.min(dur - .05, (i + .5) / 8 * dur); setTimeout(r, 1500); });
        const c = document.createElement("canvas"); c.width = 90; c.height = Math.round(90 * (v2.videoHeight || 160) / (v2.videoWidth || 90));
        try { c.getContext("2d").drawImage(v2, 0, 0, c.width, c.height); } catch (e) {}
        box.appendChild(c);
      }
    });
    strip.setAttribute("role", "slider"); strip.setAttribute("tabindex", "0"); strip.setAttribute("aria-label", "Moment de la vidéo"); strip.removeAttribute("aria-hidden");
    strip.addEventListener("keydown", (e) => { const k = (parseFloat(cur.style.left) || 0) / 100; if (e.key === "ArrowRight") setPos(k + .02); if (e.key === "ArrowLeft") setPos(k - .02); });
    const drag = (e) => { const r = strip.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width); };
    strip.addEventListener("pointerdown", (e) => { strip.setPointerCapture(e.pointerId); drag(e); strip.onpointermove = drag; });
    strip.addEventListener("pointerup", () => { strip.onpointermove = null; });
    const close = (ok) => { back.remove(); done(ok); };
    back.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "no") return close(false);
      try {
        // Photo de l'image affichée, enregistrée comme une image du produit (s'affiche tout de suite, partout)
        const w = Math.min(800, v.videoWidth || 800), h = Math.round(w * (v.videoHeight || 1) / (v.videoWidth || 1));
        const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(v, 0, 0, w, h);
        const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", .88));
        if (!blob) throw new Error("vide");
        const ref = await MB.putMedia(blob), old = m.poster;
        m.poster = ref; m.posterAt = v.currentTime || 0; if (old) A.safeDel(old, null);
        close(true);
        const cr = await A.cropImage(blob, x, m.crop);
        if (cr) { const oldC = m.posterCrop; m.posterCrop = await MB.putMedia(cr.blob); m.crop = cr.crop; if (oldC) A.safeDel(oldC, null); }
        A.commit({ panel: true }); MB.toast("Image d'aperçu enregistrée");
      } catch (err) { MB.toast("Impossible de prendre cette image, essaie un autre moment"); }
    });
  });
  // La vidéo est le premier visuel (pas d'image principale) et n'a pas encore d'aperçu : on propose d'en choisir un
  A.posterNeeded = (x) => !x.img && x.media[0] && x.media[0].type === "video" && !x.media[0].poster;
  A.duplicate = (x) => {
    const c = JSON.parse(JSON.stringify(x));
    c.id = MB.uid("p"); c.name = x.name + " (copie)"; c.featured = false;
    c.formats.forEach((f) => (f.id = MB.uid("f"))); c.media.forEach((m) => (m.id = MB.uid("m")));
    MB.cfg.products.splice(MB.cfg.products.indexOf(x) + 1, 0, c);
    return c;
  };
  A.P.products = (p) => (A.prices ? priceTable(p) : A.edit ? editProduct(p) : listProducts(p));

  /* Tableau : tous les prix sur une seule page */
  function priceTable(p) {
    const groups = MB.allGroups();
    p.innerHTML = '<button class="back glass" id="bkList">' + MB.ICON.back + "Liste des produits</button>" +
      '<p class="help" style="margin:0 2px 12px">Tous les prix (€) sur une page. Chaque changement est enregistré tout de suite.</p>' +
      MB.cfg.products.map((x, pi) => '<div class="card glass ptab"><h3>' + t(x.name || "Sans nom") + "</h3>" +
        '<div class="ptab-g" style="grid-template-columns:minmax(70px,1fr) repeat(' + groups.length + ',minmax(70px,1fr))"><span></span>' + groups.map((g) => "<span class=\"muted small\">" + t(MB.groupLabel(g)) + "</span>").join("") +
        x.formats.map((f, fi) => '<span class="fl">' + t(f.label || "—") + "</span>" + groups.map((g) => '<input class="inp" type="number" min="0" step="0.5" inputmode="decimal" data-num="1" data-k="products.' + pi + ".formats." + fi + ".prices." + g + '" value="' + (f.prices[g] == null ? 0 : f.prices[g]) + '" aria-label="' + esc(f.label + " " + MB.groupLabel(g)) + '">').join("")).join("") +
        "</div></div>").join("") +
      '<button class="btn block" id="done">Terminé</button>';
    A.bind(p);
    const back = () => { A.prices = false; A.panel(); window.scrollTo({ top: 0 }); };
    $("#bkList", p).onclick = back; $("#done", p).onclick = back;
  }

  function listProducts(p) {
    const prods = MB.cfg.products;
    const nf = prods.filter((x) => x.featured).length;
    p.innerHTML = '<div class="addbar two"><button class="btn block" id="newP">+ Nouveau produit</button><button class="btn block ghost" id="allPrices">Modifier tous les prix</button></div>' +
      '<p class="counter">' + prods.length + " produit" + (prods.length > 1 ? "s" : "") + " · " + t("⭐") + " " + nf + " en coup de cœur (sans limite)</p>" +
      '<div class="plist">' + prods.map((x, i) => {
        const c = MB.category(x.catId);
        return '<div class="pi-row glass" data-i="' + i + '"><div class="th">' + MB.thumb(x) + '</div><div class="inf"><b>' + t(x.name) + (MB.promoLabel(x) ? ' <span class="promo-badge sm">' + t(MB.promoLabel(x)) + "</span>" : "") + "</b><small>" + (c ? t(c.emoji + " " + c.name) : "Sans catégorie") + " · " + x.formats.length + " format" + (x.formats.length > 1 ? "s" : "") + (!MB.isAvail(x) ? ' · <b style="color:#fca5a5">Rupture</b>' : "") + "</small></div>" +
          '<button class="star' + (x.featured ? " on" : "") + '" data-act="star" aria-pressed="' + x.featured + '" aria-label="Coup de cœur">★</button>' +
          '<button class="btn sm ghost" data-act="edit">Éditer</button>' + A.mini("dup", A.ICONS.dup, "Dupliquer") + A.mini("del", A.ICONS.x, "Supprimer") + "</div>";
      }).join("") + "</div>" +
      (prods.length ? "" : '<div class="empty glass"><b>Aucun produit</b><p>Crée ton premier produit.</p></div>');
    $("#allPrices", p).onclick = () => { A.prices = true; A.panel(); window.scrollTo({ top: 0 }); };
    $("#newP", p).onclick = () => {
      const groups = MB.allGroups(), prices = {}; groups.forEach((g) => (prices[g] = 0));
      const np = { id: MB.uid("p"), name: "", emoji: "🌿", catId: (MB.cfg.categories[0] || {}).id || "", img: null, origin: "", quality: "", desc: "", aromes: [], media: [], featured: false, promo: { label: "", pct: 0 },
        out: false, badges: [], cbd: null, thc: null, effects: [],
        formats: [{ id: MB.uid("f"), label: "1 g", grams: 1, prices, out: false }] };
      MB.cfg.products.unshift(np); A.edit = np.id; A.commit({ panel: true }); window.scrollTo({ top: 0 });
    };
    $$(".pi-row", p).forEach((row) => row.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]"), x = prods[+row.dataset.i];
      if (!b) return;
      if (b.dataset.act === "star") { x.featured = !x.featured; b.classList.toggle("on", x.featured); b.setAttribute("aria-pressed", x.featured); A.commit(); $(".counter", p).innerHTML = prods.length + " produits · " + t("⭐") + " " + prods.filter((y) => y.featured).length + " en coup de cœur (sans limite)"; }
      if (b.dataset.act === "edit") { A.edit = x.id; A.panel(); window.scrollTo({ top: 0 }); }
      if (b.dataset.act === "dup") { const c = A.duplicate(x); A.commit({ panel: true }); MB.toast("« " + c.name + " » créé"); }
      if (b.dataset.act === "del") {
        if (!(await A.confirm("Supprimer « " + (x.name || "ce produit") + " » ?", "Ses photos et vidéos seront aussi supprimées.", "Supprimer"))) return;
        A.dropProductMedia(x); MB.cfg.products.splice(+row.dataset.i, 1); A.commit({ panel: true });
      }
    }));
  }

  function editProduct(p) {
    const idx = MB.cfg.products.findIndex((x) => x.id === A.edit);
    if (idx < 0) { A.edit = null; return listProducts(p); }
    const x = MB.cfg.products[idx], K = "products." + idx + ".";
    const groups = MB.allGroups();
    p.innerHTML = '<button class="back glass" id="bkList">' + MB.ICON.back + "Liste des produits</button>" +
      '<div class="card glass"><h3>Infos</h3>' +
      '<div class="row" style="align-items:flex-start"><label class="field" style="width:70px"><span>Émoji</span><input class="inp" data-k="' + K + 'emoji" value="' + esc(x.emoji) + '" maxlength="8" style="text-align:center"></label>' +
      '<label class="field grow"><span>Nom *</span><input class="inp" id="pname" data-k="' + K + 'name" value="' + esc(x.name) + '" maxlength="50" placeholder="Nom du produit" required></label></div>' +
      '<label class="field"><span>Catégorie</span><select class="inp" data-k="' + K + 'catId">' + MB.cfg.categories.map((c) => '<option value="' + esc(c.id) + '"' + (c.id === x.catId ? " selected" : "") + ">" + esc(c.emoji + " " + c.name) + "</option>").join("") + "</select></label>" +
      '<div class="two">' + A.field("Origine", A.inp(K + "origin", x.origin, 'placeholder="Ex. Suisse"')) + A.field("Qualité", A.inp(K + "quality", x.quality, 'placeholder="Ex. Hybride, Indoor"')) + "</div>" +
      A.field("Description", A.area(K + "desc", x.desc, 'maxlength="600"')) +
      '<div class="field"><span>Arômes</span><div class="chipset" id="ar">' + x.aromes.map((a, i) => '<span class="tag">' + t(a) + '<button data-ar="' + i + '" aria-label="Retirer">×</button></span>').join("") + "</div>" +
      '<div class="row"><input class="inp grow" id="arIn" placeholder="Ajouter un arôme" maxlength="24"><button class="btn sm ghost" id="arAdd">Ajouter</button></div></div>' +
      '<div class="row" style="justify-content:space-between;margin-top:6px"><b>' + MB.deco("⭐") + 'Coup de cœur</b>' + A.tgl(K + "featured", x.featured, "Coup de cœur") + "</div>" +
      '<div class="row" style="justify-content:space-between;margin-top:10px"><b>' + MB.deco("⛔") + 'En rupture de stock</b>' + A.tgl(K + "out", x.out, "En rupture de stock") + "</div>" +
      '<p class="help" style="margin:6px 2px 0">En rupture : le produit reste visible mais grisé, on ne peut pas le commander. Un seul format épuisé ? Coche « Épuisé » sur ce format plus bas.</p></div>' +

      '<div class="card glass"><h3>Badges et effets</h3>' +
      '<div class="field"><span>Badges</span><div class="chipset pick" id="bdg">' + Object.keys(MB.BADGES).map((k) => '<button type="button" data-badge="' + k + '" class="pk' + (x.badges.includes(k) ? " on" : "") + '" style="--bc:' + MB.BADGES[k][1] + '">' + esc(MB.BADGES[k][0]) + "</button>").join("") + "</div></div>" +
      '<div class="field"><span>Effets</span><div class="chipset pick" id="eff">' + MB.EFFECTS.concat(x.effects.filter((e) => !MB.EFFECTS.includes(e))).map((e) => '<button type="button" data-eff="' + esc(e) + '" class="pk' + (x.effects.includes(e) ? " on" : "") + '">' + esc(e) + "</button>").join("") + "</div>" +
      '<div class="row" style="margin-top:8px"><input class="inp grow" id="effIn" placeholder="Autre effet" maxlength="20"><button class="btn sm ghost" id="effAdd">Ajouter</button></div></div></div>' +

      '<div class="card glass"><h3>Promo</h3><p class="help">Étiquette affichée sur le produit (ex. « Offre spéciale », « Nouveau »). Le pourcentage baisse vraiment le prix : l\'ancien prix est barré, le panier et la commande utilisent le prix réduit. 0 % = pas de baisse.</p>' +
      A.field("Étiquette", A.inp(K + "promo.label", x.promo.label, 'maxlength="24" placeholder="Ex. Offre spéciale"')) +
      A.field("Baisse de prix", A.range(K + "promo.pct", x.promo.pct, 0, 90, 5, " %")) +
      '<div id="promoPrev" class="promo-prev"></div></div>' +

      '<div class="card glass"><h3>Image principale</h3><div class="upl">' + (x.img ? '<img class="thumbp' + (MB.mediaType(x.img) === "image/png" ? " contain" : "") + '" src="' + esc(MB.mediaUrl(x.img)) + '" alt="">' : '<div class="thumbp" style="display:grid;place-items:center">' + t(x.emoji) + "</div>") +
      '<span id="imgUp">' + A.upload(x.img ? "Changer" : "Importer une image", A.IMG, "") + '</span><button class="btn sm ghost" id="imgEmb">Contenant</button>' + (x.img ? '<button class="btn sm" id="imgCut">Enlever le fond</button><button class="btn sm ghost" id="imgCrop">Recadrer</button><button class="btn sm danger" id="imgDel">Supprimer</button>' : "") + "</div>" +
      '<p class="help" style="margin-top:10px">Elle remplace l\'émoji dans la carte produit. Transparence conservée. Pour bien enlever le fond : pose le produit seul sur un fond uni, d\'une couleur différente du produit, sans ombre forte.</p><div class="row" style="justify-content:space-between;gap:10px"><label for="pcol">Couleur du fond <span class="muted small">(styles swipe)</span></label><span class="row" style="gap:8px"><input type="color" id="pcol" value="' + (x.color || "#8b5cf6") + '"><button class="btn sm ghost" id="pauto">' + (x.color ? "Remettre auto" : "Auto") + '</button></span></div></div>' +

      '<div class="card glass"><h3>Galerie</h3><div class="gal-list">' + x.media.map((m, i) => '<div class="g" data-i="' + i + '">' +
        (m.type === "video" ? (m.poster && MB.mediaUrl(m.poster) ? '<span class="vthumb"><img class="thumbp" src="' + esc(MB.mediaUrl(m.posterCrop || m.poster)) + '" alt=""><i>▶</i></span>' : '<video class="thumbp" src="' + esc(MB.mediaUrl(m.src)) + '#t=0.1" muted preload="metadata"></video>') : '<img class="thumbp" src="' + esc(MB.mediaUrl(m.src)) + '" alt="">') +
        (m.type === "video" ? '<button class="btn sm ghost pp-btn" data-act="poster">' + (m.poster ? "Changer l'aperçu" : "Choisir l'aperçu") + "</button>" + (m.poster ? '<button class="btn sm ghost pp-btn" data-act="recrop">Recadrer</button>' : "") + '<button class="btn sm ghost pp-btn" data-act="mute" aria-pressed="' + !!m.mute + '">' + (m.mute ? "🔇 Son coupé" : "🔊 Son") + "</button>" : "") +
        '<input class="inp grow" data-k="' + K + "media." + i + '.label" value="' + esc(m.label) + '" placeholder="Légende" style="min-height:40px">' +
        A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === x.media.length - 1) + A.mini("del", A.ICONS.x, "Supprimer") + "</div>").join("") + "</div>" +
      '<label class="btn sm ghost" id="galUp">+ Photos ou vidéos<input type="file" accept="' + A.MEDIA + '" multiple hidden></label>' +
      '<p class="help" style="margin-top:10px">Photos, GIF (5 Mo max) et vidéos jusqu\'à 3 min, même en 4K iPhone : elles sont compressées automatiquement en 1080p. Les photos sont nettoyées de leurs métadonnées (GPS, appareil) ; les GIF sont gardés tels quels.</p></div>' +

      '<div class="card glass"><h3>Formats et prix <span class="sp muted small">' + x.formats.length + "/16</span></h3>" +
      x.formats.map((f, i) => '<div class="fmt" data-i="' + i + '"><div class="row" style="align-items:flex-end"><label class="field grow" style="margin:0"><span>Nom du format</span><input class="inp" data-k="' + K + "formats." + i + '.label" value="' + esc(f.label) + '" placeholder="Ex. 3 g" style="min-height:40px"></label>' +
        '<label class="field" style="margin:0;width:84px"><span>Grammes</span><input class="inp" type="number" min="0" step="0.1" inputmode="decimal" data-num="1" data-nullable="1" data-k="' + K + "formats." + i + '.grams" value="' + (f.grams == null ? "" : f.grams) + '" placeholder="—" style="min-height:40px"></label>' +
        A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === x.formats.length - 1) + A.mini("del", A.ICONS.x, "Supprimer", x.formats.length === 1) + "</div>" +
        '<div class="prices">' + groups.map((g) => '<label class="field" style="margin:0"><span>' + t(MB.groupLabel(g)) + ' (€)</span><input class="inp" type="number" min="0" step="0.5" inputmode="decimal" data-num="1" data-k="' + K + "formats." + i + ".prices." + g + '" value="' + (f.prices[g] == null ? 0 : f.prices[g]) + '" style="min-height:40px"></label>').join("") + "</div>" +
        '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px"><span class="muted small">Épuisé</span>' + A.tgl(K + "formats." + i + ".out", !!f.out, "Format épuisé") + "</div></div>").join("") +
      '<p class="help" style="margin-top:8px">Grammage vide = pas de prix au gramme (packs, accessoires).</p>' +
      (x.formats.length < 16 ? '<button class="btn sm ghost" id="fAdd">+ Ajouter un format</button>' : "") + "</div>" +
      '<div class="stack"><button class="btn block" id="done">Terminé</button><button class="btn block ghost" id="pDup">Dupliquer le produit</button><button class="btn block danger" id="pDel">Supprimer le produit</button></div>';

    const promoPrev = () => {
      const pp = $("#promoPrev", p); if (!pp) return;
      const f = x.formats[0], full = MB.fullPrice(f), now = MB.priceFor(f, null, x), lb = MB.promoLabel(x);
      pp.innerHTML = lb || now !== full ? (lb ? '<span class="promo-badge">' + t(lb) + "</span>" : "") + '<span class="muted small">' + t(f.label) + " : " + (now !== full ? "<s>" + MB.money(full) + "</s> <b>" + MB.money(now) + "</b>" : MB.money(full)) + "</span>" : '<span class="muted small">Aucune promo sur ce produit.</span>';
    };
    promoPrev();
    $("#pcol", p).onchange = (e) => { x.color = e.target.value; A.commit({ panel: true }); };
    $("#pauto", p).onclick = () => { x.color = null; A.commit({ panel: true }); };
    A.bind(p, (el) => { if (el.id === "pname") el.style.borderColor = el.value.trim() ? "" : "var(--danger)"; if (/promo\.|prices/.test(el.dataset.k || "")) promoPrev(); });
    const leave = () => {
      if (!x.name.trim()) { MB.toast("Le nom du produit est obligatoire"); const n = $("#pname", p); n.style.borderColor = "var(--danger)"; n.focus(); return; }
      A.edit = null; A.panel(); window.scrollTo({ top: 0 });
    };
    $("#bkList", p).onclick = leave; $("#done", p).onclick = leave;
    $("#pDup", p).onclick = () => { if (!x.name.trim()) return leave(); const c = A.duplicate(x); A.edit = c.id; A.commit({ panel: true }); window.scrollTo({ top: 0 }); MB.toast("Copie créée : modifie-la ici"); };
    $("#bdg", p).onclick = (e) => { const b = e.target.closest("[data-badge]"); if (!b) return; const k = b.dataset.badge; x.badges = x.badges.includes(k) ? x.badges.filter((y) => y !== k) : x.badges.concat(k); b.classList.toggle("on"); A.commit(); };
    $("#eff", p).onclick = (e) => { const b = e.target.closest("[data-eff]"); if (!b) return; const k = b.dataset.eff; x.effects = x.effects.includes(k) ? x.effects.filter((y) => y !== k) : x.effects.concat(k); b.classList.toggle("on"); A.commit(); };
    const addEff = () => { const v = $("#effIn", p).value.trim(); if (!v || x.effects.includes(v)) return; x.effects.push(v); A.commit({ panel: true }); };
    $("#effAdd", p).onclick = addEff;
    $("#effIn", p).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); addEff(); } };
    $("#pDel", p).onclick = async () => {
      if (!(await A.confirm("Supprimer « " + (x.name || "ce produit") + " » ?", "Ses photos et vidéos seront aussi supprimées.", "Supprimer"))) return;
      A.dropProductMedia(x); MB.cfg.products.splice(idx, 1); A.edit = null; A.commit({ panel: true });
    };
    const addAr = () => { const v = $("#arIn", p).value.trim(); if (!v) return; x.aromes.push(v); A.commit({ panel: true }); setTimeout(() => $("#arIn", p) && $("#arIn", p).focus(), 0); };
    $("#arAdd", p).onclick = addAr;
    $("#arIn", p).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); addAr(); } };
    $("#ar", p).onclick = (e) => { const b = e.target.closest("[data-ar]"); if (b) { x.aromes.splice(+b.dataset.ar, 1); A.commit({ panel: true }); } };
    // Image principale : on garde l'original et on propose de cadrer la vignette
    const setMain = async (full, fullBlob, prevCrop) => {
      const cr = await A.cropImage(fullBlob, x, prevCrop); const oldImg = x.img, oldFull = x.imgFull;
      x.imgFull = full; x.img = cr ? await MB.putMedia(cr.blob) : full; x.imgCrop = cr ? cr.crop : null;
      A.commit({ panel: true }); [oldImg, oldFull].forEach((r) => { if (r && r !== x.img && r !== x.imgFull) A.safeDel(r, x); });
    };
    A.onUpload(p, "#imgUp", { maxW: 1600 }, async (ref, blob) => { await setMain(ref, blob, null); });
    const rcp = $("#imgCrop", p); if (rcp) rcp.onclick = async () => { const src = x.imgFull || x.img; const u = MB.mediaUrl(src); if (!u) return; const bl = await (await fetch(u)).blob(); await setMain(src, bl, x.imgCrop); };
    // Le PNG détouré remplace la photo (il est déjà recadré)
    const cut = $("#imgCut", p); if (cut) cut.onclick = async () => {
      const u = MB.mediaUrl(x.imgFull || x.img); if (!u) return; cut.disabled = true;
      try {
        const png = await A.detourer(await (await fetch(u)).blob()); if (!png) return;
        const vieux = [x.img, x.imgFull], ref = await MB.putMedia(png); x.img = x.imgFull = ref; x.imgCrop = null;
        A.commit({ panel: true }); vieux.forEach((r, i) => { if (r && vieux.indexOf(r) === i) A.safeDel(r, x); }); MB.toast("Fond enlevé");
      } catch (e) { MB.toast(e.message || "Cette photo n'a pas pu être lue"); } finally { cut.disabled = false; }
    };
    $("#imgEmb", p).onclick = async () => {
      const r = await MB.reglerEmballage(x); if (r === null) return;
      if (r) { const vieux = [x.img, x.imgFull], ref = await MB.putMedia(r); x.img = x.imgFull = ref; x.imgCrop = null; vieux.forEach((o, i) => { if (o && vieux.indexOf(o) === i) A.safeDel(o, x); }); }
      A.commit({ panel: true }); MB.toast("Contenant enregistré");
    };
    const idl = $("#imgDel", p); if (idl) idl.onclick = () => { const old = x.img, oldF = x.imgFull; x.img = null; x.imgFull = null; x.imgCrop = null; A.commit({ panel: true }); A.safeDel(old, x); if (oldF && oldF !== old) A.safeDel(oldF, x); };
    A.onUpload(p, "#galUp", { maxW: 800 }, async (ref, blob) => { x.media.push({ id: MB.uid("m"), type: blob.type.startsWith("video/") ? "video" : "photo", label: "", src: ref, poster: null }); A.commit({ panel: true }); if (A.posterNeeded(x)) A.pickPoster(x, x.media[0]); });
    $$(".gal-list .g", p).forEach((g) => g.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const i = +g.dataset.i, a = b.dataset.act;
      if (a === "poster") { A.pickPoster(x, x.media[i]); return; }
      if (a === "mute") { x.media[i].mute = !x.media[i].mute; A.commit({ panel: true }); MB.toast(x.media[i].mute ? "Son coupé pour cette vidéo" : "Son remis : le client peut l'activer"); return; }
      if (a === "recrop") { const m = x.media[i], u = MB.mediaUrl(m.poster); if (!u) return; const bl = await (await fetch(u)).blob(); const cr = await A.cropImage(bl, x, m.crop); if (cr) { const oldC = m.posterCrop; m.posterCrop = await MB.putMedia(cr.blob); m.crop = cr.crop; if (oldC) A.safeDel(oldC, null); A.commit({ panel: true }); } return; }
      if (a === "del") { const m = x.media.splice(i, 1)[0]; A.safeDel(m.src, x); A.safeDel(m.poster, x); }
      else { const j = a === "up" ? i - 1 : i + 1; [x.media[i], x.media[j]] = [x.media[j], x.media[i]]; }
      A.commit({ panel: true });
      if (a !== "del" && A.posterNeeded(x)) A.pickPoster(x, x.media[0]);
    }));
    $$(".fmt", p).forEach((fd) => fd.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const i = +fd.dataset.i, a = b.dataset.act;
      if (a === "del") { if (x.formats.length > 1) x.formats.splice(i, 1); }
      else { const j = a === "up" ? i - 1 : i + 1; [x.formats[i], x.formats[j]] = [x.formats[j], x.formats[i]]; }
      A.commit({ panel: true });
    }));
    const fa = $("#fAdd", p);
    if (fa) fa.onclick = () => {
      const last = x.formats[x.formats.length - 1];
      x.formats.push({ id: MB.uid("f"), label: "", grams: null, prices: Object.assign({}, last.prices), out: false });
      A.commit({ panel: true });
    };
  }

  /* ---------- Onglet Promos ---------- */
  const PTYPE = { pct: ["🏷️", "Réduction"], freeship: ["🚚", "Frais offerts"], gift: ["🎁", "Cadeau dès un montant"], first: ["✨", "Première commande"] };
  const DUR = [["", "Sans fin"], ["24", "24 h"], ["48", "48 h"], ["168", "7 jours"]];
  A.P.promos = (p) => {
    const L = MB.cfg.promos, b = MB.cfg.banner;
    const status = (pr) => !pr.on ? ["hidden", "Désactivée"] : MB.promoActive(pr) ? ["ok", "Active" + (pr.until ? " · " + MB.timeLeft(pr.until) : "")] : ["pending", "Terminée"];
    const fmtEnd = (u) => new Date(u).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    p.innerHTML =
      '<div class="card glass"><h3>Bannière de l\'accueil <span class="sp">' + A.tgl("banner.on", b.on, "Afficher la bannière") + "</span></h3>" +
      '<p class="help">Texte vide : la bannière résume toute seule les promos actives (avec le temps restant). Aucune promo active et pas de texte : rien ne s\'affiche.</p>' +
      A.field("Texte perso (optionnel)", A.inp("banner.text", b.text, 'maxlength="90" placeholder="Vide = résumé automatique"')) + "</div>" +
      '<div class="card glass"><h3>Ajouter une promo</h3><div class="padd">' +
      Object.keys(PTYPE).map((k) => '<button class="btn sm ghost" data-add="' + k + '">' + t(PTYPE[k][0]) + " " + PTYPE[k][1] + "</button>").join("") + "</div>" +
      '<p class="help" style="margin:10px 2px 0">Réduction sur toute la boutique ou une catégorie · frais de livraison offerts (24 h, 48 h…) · cadeau dès un montant (100 € = 1 g offert, 200 € = 2 g offert…). Une réduction peut viser toute la boutique, une catégorie ou un seul produit. Les réductions ne se cumulent pas : la plus forte s\'applique.</p></div>' +
      (L.length ? "" : '<div class="empty glass"><b>Aucune promo</b><p>Ajoute-en une avec les boutons ci-dessus.</p></div>') +
      L.map((pr, i) => {
        const K = "promos." + i + ".", st = status(pr);
        let f = "";
        if (pr.type === "pct") f = A.field("Réduction", A.range(K + "pct", pr.pct, 5, 90, 5, " %")) +
          '<label class="field"><span>Sur</span><select class="inp" data-k="' + K + 'target"><option value="all"' + (pr.target === "all" ? " selected" : "") + ">Toute la boutique</option>" +
          '<optgroup label="Une catégorie">' + MB.cfg.categories.map((c) => '<option value="' + esc(c.id) + '"' + (pr.target === c.id ? " selected" : "") + ">" + esc(c.emoji + " " + c.name) + "</option>").join("") + "</optgroup>" +
          '<optgroup label="Un produit">' + MB.cfg.products.map((x) => '<option value="p:' + esc(x.id) + '"' + (pr.target === "p:" + x.id ? " selected" : "") + ">" + esc(x.name || "Sans nom") + "</option>").join("") + "</optgroup></select></label>" +
          A.field("Étiquette sur les produits (optionnel)", A.inp(K + "label", pr.label, 'maxlength="24" placeholder="Ex. Offre spéciale"'));
        if (pr.type === "freeship") f = '<label class="field"><span>Mode de réception</span><select class="inp" data-k="' + K + 'service"><option value="all"' + (pr.service === "all" ? " selected" : "") + ">Tous les modes avec frais</option>" +
          MB.cfg.services.map((s) => '<option value="' + esc(s.id) + '"' + (pr.service === s.id ? " selected" : "") + ">" + esc(s.label) + (Number(s.fee) > 0 ? " (" + MB.money(MB.cents(s.fee)) + ")" : " (sans frais)") + "</option>").join("") + "</select></label>" +
          A.field("Dès (€) · 0 = sans minimum", A.inp(K + "min", pr.min, 'type="number" min="0" step="1" inputmode="decimal" data-num="1"'));
        if (pr.type === "first") f = '<label class="field"><span>Valable sur</span><select class="inp" data-k="' + K + 'service"><option value="all"' + (pr.service === "all" ? " selected" : "") + ">Tous les modes de réception</option>" +
          MB.cfg.services.map((s) => '<option value="' + esc(s.id) + '"' + (pr.service === s.id ? " selected" : "") + ">" + esc(s.label) + (s.enabled ? "" : " (désactivé)") + "</option>").join("") + "</select></label>" +
          A.field("Réduction", A.range(K + "pct", pr.pct, 5, 50, 5, " %")) +
          A.field("Dès (€) de sous-total, sans la livraison · 0 = sans minimum", A.inp(K + "min", pr.min, 'type="number" min="0" step="1" inputmode="decimal" data-num="1"')) +
          '<p class="help" style="margin:-4px 2px 10px">Appliquée toute seule, une fois par compte Telegram, même si le client change de téléphone. Si la boutique est ouverte hors de Telegram : une fois par appareil. Tu n\'as rien à vérifier.</p>';
        if (pr.type === "gift") f = '<div class="two">' + A.field("Dès (€)", A.inp(K + "min", pr.min, 'type="number" min="0" step="1" inputmode="decimal" data-num="1"')) +
          A.field("Cadeau", A.inp(K + "gift", pr.gift, 'maxlength="40" placeholder="Ex. 1 g offert"')) + "</div>";
        return '<div class="item glass' + (pr.on ? "" : " off") + '" data-i="' + i + '"><div class="item-h"><span class="ttl">' + t(PTYPE[pr.type][0]) + " " + t(MB.promoText(pr)) + "</span>" +
          A.tgl(K + "on", pr.on, "Activer") + A.mini("del", A.ICONS.x, "Supprimer") + "</div>" +
          '<span class="st-pill ' + st[0] + '" style="margin:8px 0 2px;display:inline-block">' + esc(st[1]) + "</span>" +
          '<div style="margin-top:10px">' + f +
          '<div class="field"><span>Durée</span><div class="seg" data-dur>' + DUR.map((d) => '<button data-h="' + d[0] + '" class="' + (!pr.until && !d[0] ? "on" : "") + '">' + d[1] + "</button>").join("") + "</div></div>" +
          (pr.until ? '<p class="help" style="margin:-4px 2px 0">' + (MB.promoActive(pr) || !pr.on ? "Se termine " : "Terminée depuis ") + esc(fmtEnd(pr.until)) + ". Un appui sur une durée la relance à partir de maintenant.</p>" : "") +
          "</div></div>";
      }).join("") +
      // Codes promo
      '<div class="card glass" id="codes"><h3>Codes promo</h3><p class="help">Le client tape le code au moment de commander. La réduction s\'applique au sous-total (en plus des promos). Attention : les codes sont lisibles par quelqu\'un qui fouille le code du site, garde-les pour de petites remises.</p>' +
      MB.cfg.codes.map((k, i) => { const K = "codes." + i + "."; const on = MB.promoActive(k);
        return '<div class="item glass' + (k.on ? "" : " off") + '" data-ci="' + i + '" style="margin:10px 0 0"><div class="item-h"><span class="ttl">🎟️ ' + esc(k.code || "SANS-CODE") + " · -" + k.pct + " %</span>" + A.tgl(K + "on", k.on, "Activer") + A.mini("del", A.ICONS.x, "Supprimer") + "</div>" +
          '<span class="st-pill ' + (!k.on ? "hidden" : on ? "ok" : "pending") + '" style="margin:8px 0 2px;display:inline-block">' + (!k.on ? "Désactivé" : on ? "Actif" + (k.until ? " · " + MB.timeLeft(k.until) : "") : "Terminé") + "</span>" +
          '<div class="two" style="margin-top:10px">' + A.field("Code", A.inp(K + "code", k.code, 'maxlength="20" autocapitalize="characters" data-code="1"')) + A.field("Dès (€)", A.inp(K + "min", k.min, 'type="number" min="0" step="1" inputmode="decimal" data-num="1"')) + "</div>" +
          A.field("Réduction", A.range(K + "pct", k.pct, 5, 50, 5, " %")) +
          '<div class="field"><span>Durée</span><div class="seg" data-cdur>' + DUR.map((d) => '<button data-h="' + d[0] + '" class="' + (!k.until && !d[0] ? "on" : "") + '">' + d[1] + "</button>").join("") + "</div></div></div>";
      }).join("") + '<button class="btn sm ghost" id="addCode" style="margin-top:12px">+ Ajouter un code</button></div>';
    A.bind(p, (el) => {
      if (el.dataset.code) { const v = el.value.toUpperCase().replace(/\s+/g, ""); if (v !== el.value) el.value = v; A.set(el.dataset.k, v); A.commit(); }
      if (/^codes\.\d+\.on$/.test(el.dataset.k || "")) A.panel();
      const it = el.closest(".item[data-i]");
      if (it) { const pr = L[+it.dataset.i]; $(".ttl", it).innerHTML = t(PTYPE[pr.type][0]) + " " + t(MB.promoText(pr)); if (/\.on$/.test(el.dataset.k)) A.panel(); }
    });
    $$("[data-add]", p).forEach((bt) => bt.onclick = () => {
      const k = bt.dataset.add;
      L.unshift({ id: MB.uid("pr"), type: k, on: true, label: "", pct: 10, target: "all", service: k === "first" && MB.service("envoi") ? "envoi" : "all", min: k === "gift" ? 100 : k === "first" ? 50 : 0, gift: k === "gift" ? "1 g offert" : "", until: k === "freeship" ? new Date(Date.now() + 24 * 3600000).toISOString() : null });
      A.commit({ panel: true }); MB.toast("Promo ajoutée");
    });
    $("#addCode", p).onclick = () => { MB.cfg.codes.push({ id: MB.uid("cd"), code: "PROMO" + (MB.cfg.codes.length + 1), pct: 10, min: 0, on: true, until: null }); A.commit({ panel: true }); };
    $$(".item[data-ci]", p).forEach((it) => it.addEventListener("click", async (e) => {
      const k = MB.cfg.codes[+it.dataset.ci];
      const d = e.target.closest("[data-h]");
      if (d) { k.until = d.dataset.h ? new Date(Date.now() + Number(d.dataset.h) * 3600000).toISOString() : null; k.on = true; A.commit({ panel: true }); return; }
      const bt = e.target.closest("[data-act=del]"); if (!bt) return;
      if (!(await A.confirm("Supprimer le code " + k.code + " ?", "", "Supprimer"))) return;
      MB.cfg.codes.splice(+it.dataset.ci, 1); A.commit({ panel: true });
    }));
    $$(".item[data-i]", p).forEach((it) => it.addEventListener("click", async (e) => {
      const pr = L[+it.dataset.i];
      const d = e.target.closest("[data-h]");
      if (d) { pr.until = d.dataset.h ? new Date(Date.now() + Number(d.dataset.h) * 3600000).toISOString() : null; pr.on = true; A.commit({ panel: true }); return; }
      const bt = e.target.closest("[data-act=del]"); if (!bt) return;
      if (!(await A.confirm("Supprimer cette promo ?", MB.promoText(pr), "Supprimer"))) return;
      L.splice(+it.dataset.i, 1); A.commit({ panel: true });
    }));
  };
})();
