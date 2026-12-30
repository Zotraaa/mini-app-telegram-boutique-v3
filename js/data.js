/* Données de démo + migration de config */
window.MB_VER = 4;

  /* SHA-256 (synchrone, sans dépendance) pour l'empreinte du mot de passe admin */
window.mbSha256 = function (str) {
  const K = [], H = [];
  let n = 2, c = 0;
  const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  while (c < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c++] = frac(Math.pow(n, 1 / 3)); } n++; }
  const bytes = Array.from(new TextEncoder().encode(str));
  const bl = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bl >>> (i * 8)) & 255);
  const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < bytes.length; o += 64) {
    const w = [];
    for (let i = 0; i < 16; i++) w[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, cc, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & cc) ^ (b & cc))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
};

const MB_DEMO_PW = "sha256:" + window.mbSha256("lunari-demo");
window.MB_DEMO_PW = MB_DEMO_PW;

window.DEFAULT_SHOP = {
  version: 4,
  shop: {
    name: "LUNARI",
    tagline: "Fleurs & concentrés CBD soigneusement sélectionnés. Livraison discrète, meet-up rapide.",
    orderHello: "Yo 👋 je voudrais commander :",
    orderThanks: "Merci le boss 🙏",
    logoImg: null,
    logoSize: 72,
    open: "12:00",
    close: "00:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    // Fermeture exceptionnelle (vacances) : until = date de réouverture (AAAA-MM-JJ)
    closed: { on: false, text: "", until: "", block: true },
    // Ordre et affichage des sections de l'accueil
    sections: [{ id: "banner", on: true }, { id: "services", on: true }, { id: "featured", on: true }, { id: "reviews", on: false }, { id: "socials", on: true }]
  },
  services: [
    { id: "livraison", label: "Livraison", icon: "🛵", enabled: true, priceGroup: "livraison", fee: 0,
      carrier: "Coursier", place: "Centre-ville et alentours", note: "30 min chrono", minOrder: 30,
      zones: [{ id: "z1", name: "Centre-ville", fee: 0 }, { id: "z2", name: "Proche banlieue", fee: 5 }, { id: "z3", name: "Plus loin (sur devis)", fee: 10 }] },
    { id: "meetup", label: "Meet-up", icon: "🤝", enabled: true, priceGroup: "retrait", fee: 0,
      carrier: "", place: "Point de RDV donné par message, 19h / 21h", note: "Sur RDV", minOrder: 0, zones: [] },
    { id: "envoi", label: "Envoi", icon: "📦", enabled: true, priceGroup: "retrait", fee: 10,
      carrier: "La Poste", place: "", note: "Colis suivi 48h", minOrder: 0, zones: [] }
  ],
  paiements: "Espèces, Lydia, Crypto (BTC, ETH)",
  socials: [
    { id: "telegram", label: "Telegram", icon: "telegram", url: "https://t.me/ton_pseudo", enabled: true, color: null },
    { id: "instagram", label: "Instagram", icon: "instagram", url: "https://instagram.com/ton_pseudo", enabled: true, color: null },
    { id: "snapchat", label: "Snapchat", icon: "snapchat", url: "", enabled: false, color: null },
    { id: "tiktok", label: "TikTok", icon: "tiktok", url: "", enabled: false, color: null },
    { id: "whatsapp", label: "WhatsApp", icon: "whatsapp", url: "", enabled: false, color: null },
    { id: "signal", label: "Signal", icon: "signal", url: "", enabled: false, color: null },
    { id: "potato", label: "Potato", icon: "potato", url: "", enabled: false, color: null }
  ],
  contact: {
    note: "Si tu as des questions ou une demande spéciale, écris-moi. Je réponds en général en moins d'une heure.",
    orderId: "k1", // lien qui reçoit les commandes et les avis
    links: [
      { id: "k1", label: "M'écrire", icon: "telegram", url: "https://t.me/ton_pseudo" }
    ]
  },
  // Bannière promo de l'accueil : cachée si désactivée ou sans texte
  banner: { on: true, text: "" }, // texte vide = résumé automatique des promos actives
  // Promotions de la boutique : pct (réduction), freeship (frais offerts), gift (cadeau dès un montant)
  // Codes promo à taper au checkout (lisibles dans le code du site : à réserver aux petites remises)
  codes: [{ id: "cd1", code: "BIENVENUE", pct: 10, min: 0, on: true, until: null }],
  promos: [
    { id: "pr1", type: "gift", on: true, label: "", pct: 10, target: "all", service: "all", min: 100, gift: "1 g offert", until: null },
    { id: "pr2", type: "gift", on: true, label: "", pct: 10, target: "all", service: "all", min: 200, gift: "2 g offert", until: null }
  ],
  intro: {
    on: true,
    style: "zoom",        // "zoom" | "blur" | "rise" | "letters" | "pulse"
    showLogo: true,
    showName: true,
    text: "",
    media: null,          // "media:<id>" image, GIF ou vidéo
    duration: "normal",   // "short" | "normal" | "long"
    bg: null,             // null = fond du thème
    fx: "none",           // ouverture animée (MB_INTROS) ou "none"
    items: [],            // objets choisis par le vendeur ([] = ceux de l'ouverture)
    look: "",             // "line" | "cartoon" | "real" ("" = celui de l'ouverture)
    density: "normal"     // "low" | "normal" | "high"
  },
  // Fond sonore : mode "file" (src = "media:<id>") ou "link" (YouTube, Spotify, Deezer…). vol en %, auto = démarre au premier appui
  music: { on: false, mode: "file", src: null, url: "", titre: "", vol: 35, auto: true },
  categories: [
    { id: "c1", name: "Fleurs", emoji: "🌿" },
    { id: "c2", name: "Concentrés", emoji: "💧" },
    { id: "c3", name: "Packs", emoji: "🎁" },
    { id: "c4", name: "Accessoires", emoji: "⚙️" }
  ],
  products: [
    { id: "p1", name: "Lunar Haze", emoji: "🌙", catId: "c1", img: null, origin: "Suisse",
      quality: "Hybride 60/40",
      desc: "Fleur dense et givrée, notes d'agrumes et de pin.",
      aromes: ["Agrumes", "Pin", "Sucré"], media: [], featured: true, badges: ["best"], effects: ["Relaxant", "Créatif"],
      formats: [
        { id: "f1", label: "1 g", grams: 1, prices: { livraison: 8, retrait: 6 } },
        { id: "f2", label: "3 g", grams: 3, prices: { livraison: 20, retrait: 17 } },
        { id: "f3", label: "10 g", grams: 10, prices: { livraison: 55, retrait: 48 } }
      ] },
    { id: "p2", name: "Golden Dream", emoji: "☀️", catId: "c1", img: null, origin: "Italie",
      quality: "Sativa",
      desc: "Têtes aérées et parfumées, profil fruité et légèrement épicé.",
      aromes: ["Fruité", "Épicé", "Miel"], media: [], featured: false, badges: ["new"], effects: ["Énergisant", "Bonne humeur"],
      formats: [
        { id: "f1", label: "1 g", grams: 1, prices: { livraison: 9, retrait: 7 } },
        { id: "f2", label: "3 g", grams: 3, prices: { livraison: 23, retrait: 20 } },
        { id: "f3", label: "10 g", grams: 10, prices: { livraison: 62, retrait: 55 } }
      ] },
    { id: "p3", name: "Résine Or", emoji: "💧", catId: "c2", img: null, origin: "",
      quality: "Résine souple",
      desc: "Résine souple et facile à travailler, aux notes boisées.",
      aromes: ["Boisé", "Terreux"], media: [], featured: false,
      formats: [
        { id: "f1", label: "0,5 g", grams: 0.5, prices: { livraison: 7, retrait: 5 } },
        { id: "f2", label: "1 g", grams: 1, prices: { livraison: 12, retrait: 10 } }
      ] },
    { id: "p4", name: "Live Badder", emoji: "⚡", catId: "c2", img: null, origin: "",
      quality: "Extrait à froid",
      desc: "Texture crémeuse, extraction à froid qui garde tout le parfum de la plante.",
      aromes: ["Citron", "Gaz", "Pin"], media: [], featured: false, promo: { label: "Offre spéciale", pct: 10 },
      formats: [
        { id: "f1", label: "0,5 g", grams: 0.5, prices: { livraison: 18, retrait: 15 } },
        { id: "f2", label: "1 g", grams: 1, prices: { livraison: 32, retrait: 28 } }
      ] },
    { id: "p5", name: "Pack Découverte", emoji: "🎁", catId: "c3", img: null, origin: "",
      quality: "Assortiment",
      desc: "Un peu de tout pour goûter la gamme : 2 fleurs, 1 résine et des feuilles.",
      aromes: [], media: [], featured: true,
      formats: [ { id: "f1", label: "Pack complet", grams: null, prices: { livraison: 35, retrait: 30 } } ] },
    { id: "p6", name: "Grinder Luna", emoji: "⚙️", catId: "c4", img: null, origin: "",
      quality: "Aluminium",
      desc: "Grinder 4 parties, dents en losange et tamis fin.",
      aromes: [], media: [], featured: false, out: true,
      formats: [ { id: "f1", label: "À l'unité", grams: null, prices: { livraison: 15, retrait: 12 } } ] },
    { id: "p7", name: "Plateau Roule", emoji: "🌀", catId: "c4", img: null, origin: "",
      quality: "Métal",
      desc: "Plateau à bords relevés, format poche.",
      aromes: [], media: [], featured: false,
      formats: [ { id: "f1", label: "À l'unité", grams: null, prices: { livraison: 12, retrait: 10 } } ] }
  ],
  reviews: [
    { id: "r1", name: "Thomas L.", stars: 5, date: "2026-12-02", image: null, status: "ok",
      text: "Service ultra rapide, fleur au top, l'emballage est soigné." },
    { id: "r2", name: "Sarah B.", stars: 5, date: "2026-11-24", image: null, status: "ok",
      text: "Livraison en 20 minutes, prix corrects et bonne sélection." },
    { id: "r3", name: "Yanis K.", stars: 4, date: "2026-11-10", image: null, status: "ok",
      text: "Bonne qualité dans l'ensemble, le pack découverte est très bien." }
  ],
  theme: {
    accent: "#8b5cf6", accent2: "#ff4fa3", bg: "#0d0d1f", card: "#1a1a2e", cardOpacity: 0.65,
    gradOn: false, gradType: "linear", gradAngle: 135, gradPos: "center", gradOpacity: 1,
    bgImg: null, blur: 12,
    fontDisplay: "Unbounded", fontBody: "Manrope", emojis: true, mode: "dark", preset: "neon",
    // Style avancé (valeurs par défaut = rendu d'origine)
    motion: "studio", surface: "glass", radius: "round", shadow: "default", glow: true, bgStyle: "halo", film: null, grain: false,
    title: "normal", density: "comfort", icons: "outline", catLayout: "grid", priceAnim: "odo", respectReduced: false, style: null, motionV: 2,
    // Mise en page (valeurs par défaut = structure d'origine)
    nav: "bottom", navInd: "glass", home: "center", pcard: "top", product: "top",
    navLabels: "show", logoPos: "center", namePos: "center", nameSize: "m", tagAnim: "words", tagSize: "m", fontName: "", fontTag: "", svcLayout: "grid", featLayout: "grid", relLayout: "grid", revLayout: "list", cartCode: true,
    fx: { ticker: false, words: false, stack: false, counters: false, parallax: false, italic: false, type: false, float: false, socialsMq: false, reviewsMq: false }
  },
  adminPassword: MB_DEMO_PW // empreinte SHA-256, jamais le mot de passe en clair
};

/* Convertit une config ancienne (ou incomplète) au schéma actuel. Ne lève jamais d'erreur. */
window.migrateConfig = function (raw) {
  const D = JSON.parse(JSON.stringify(window.DEFAULT_SHOP));
  if (!raw || typeof raw !== "object") return D;
  const c = JSON.parse(JSON.stringify(raw));
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const arr = (v) => Array.isArray(v);
  let n = 0; const uid = (p) => p + Date.now().toString(36) + (n++);

  const out = {};
  out.version = window.MB_VER;
  out.shop = Object.assign({}, D.shop, obj(c.shop) ? c.shop : {});
  if (!c.shop && c.name) out.shop.name = c.name;
  if (!c.shop && c.tagline) out.shop.tagline = c.tagline;
  if (out.shop.logo && !out.shop.logoImg) out.shop.logoImg = out.shop.logo;
  delete out.shop.logo;
  out.shop.logoSize = Math.min(160, Math.max(40, Number(out.shop.logoSize) || 72));
  if (!arr(out.shop.days)) out.shop.days = D.shop.days.slice();

  // Services
  const svcs = arr(c.services) && c.services.length ? c.services : D.services;
  out.services = svcs.map((s, i) => {
    const id = s.id || uid("s");
    let pg = s.priceGroup;
    if (!pg) pg = id === "meetup" || id === "envoi" ? "retrait" : id;
    return { id, label: s.label || s.name || "Service", icon: s.icon || "📍", enabled: s.enabled !== false,
      priceGroup: pg, fee: Number(s.fee) || 0, carrier: s.carrier || "", place: s.place || (typeof s.zones === "string" ? s.zones : "") || "", note: s.note || "",
      minOrder: Math.max(0, Number(s.minOrder) || 0),
      zones: arr(s.zones) ? s.zones.filter(obj).map((z) => ({ id: z.id || uid("z"), name: z.name || "Zone", fee: Math.max(0, Number(z.fee) || 0) })) : [] };
  });
  if (!out.services.some((s) => s.enabled)) out.services[0].enabled = true;
  const groups = [...new Set(out.services.map((s) => s.priceGroup))];

  out.paiements = typeof c.paiements === "string" ? c.paiements : (typeof c.payments === "string" ? c.payments : D.paiements);

  out.socials = (arr(c.socials) ? c.socials : D.socials).map((s) => ({
    id: s.id || uid("so"), label: s.label || s.name || "Lien", icon: s.icon || s.id || "link",
    url: s.url || "", enabled: s.enabled !== false && !!(s.url || s.enabled), color: s.color || null
  }));

  // Contact : ancienne forme (url, buttonText, orderUrl) → liste de liens
  const oc = obj(c.contact) ? c.contact : {};
  let links = arr(oc.links) ? oc.links.filter((l) => l && typeof l === "object") : null;
  if (!links) {
    links = [];
    if (oc.url || !c.contact) links.push({ id: "k1", label: oc.buttonText || "M'écrire", icon: /wa\.me|whatsapp/i.test(oc.url || "") ? "whatsapp" : "telegram", url: c.contact ? oc.url || "" : D.contact.links[0].url });
    if (oc.orderUrl) links.push({ id: "k2", label: "Commander", icon: /wa\.me|whatsapp/i.test(oc.orderUrl) ? "whatsapp" : "telegram", url: oc.orderUrl });
  }
  links = links.map((l) => ({ id: l.id || uid("k"), label: l.label || "M'écrire", icon: l.icon || "link", url: l.url || "" }));
  let orderId = oc.orderId;
  if (!links.some((l) => l.id === orderId)) orderId = oc.orderUrl && links[1] ? links[1].id : (links[0] || {}).id || null;
  out.contact = { note: typeof oc.note === "string" ? oc.note : D.contact.note, orderId, links };
  out.music = Object.assign({}, D.music, obj(c.music) ? c.music : {});
  out.intro = Object.assign({}, D.intro, obj(c.intro) ? c.intro : {});
  out.banner = Object.assign({}, D.banner, obj(c.banner) ? c.banner : {});
  out.promos = (arr(c.promos) ? c.promos : []).filter(obj).map((pr) => ({
    id: pr.id || uid("pr"), type: ["pct", "freeship", "gift", "first"].includes(pr.type) ? pr.type : "pct", on: pr.on !== false,
    label: typeof pr.label === "string" ? pr.label : "", pct: Math.min(90, Math.max(1, Math.round(Number(pr.pct) || 10))),
    target: pr.target || "all", service: pr.service || "all", min: Math.max(0, Number(pr.min) || 0),
    gift: typeof pr.gift === "string" ? pr.gift : "", until: pr.until || null }));

  out.categories = (arr(c.categories) ? c.categories : D.categories).map((k) => ({
    id: k.id || uid("c"), name: k.name || "Catégorie", emoji: k.emoji || "🏷️" }));

  out.products = (arr(c.products) ? c.products : D.products).map((p) => {
    const formats = (arr(p.formats) && p.formats.length ? p.formats : [{ label: "À l'unité", price: 0 }]).map((f, i) => {
      const prices = {};
      const src = obj(f.prices) ? f.prices : {};
      groups.forEach((g) => {
        let v = src[g];
        if (v == null && g === "retrait") v = src.meetup != null ? src.meetup : src.envoi;
        if (v == null) v = src.livraison != null ? src.livraison : f.price;
        if (v == null) { const vals = Object.values(src).filter((x) => typeof x === "number"); v = vals[0]; }
        prices[g] = Number(v) || 0;
      });
      let grams = f.grams;
      if (grams === undefined) { const m = String(f.label || "").replace(",", ".").match(/([\d.]+)\s*g\b/i); grams = m ? Number(m[1]) : null; }
      return { id: f.id || "f" + (i + 1) + uid(""), label: f.label || "Format", grams: grams == null || grams === "" ? null : Number(grams), prices, out: !!f.out };
    });
    return { id: p.id || uid("p"), name: p.name || "Produit", emoji: p.emoji || "📦",
      catId: p.catId || (out.categories[0] && out.categories[0].id) || "", img: p.img || null,
      origin: p.origin || "", quality: p.quality || "", desc: p.desc || p.description || "",
      imgFull: typeof p.imgFull === "string" ? p.imgFull : null, imgCrop: p.imgCrop && typeof p.imgCrop === "object" ? p.imgCrop : null, aromes: arr(p.aromes) ? p.aromes : [], media: arr(p.media) ? p.media.filter((m) => m && m.src).map((m) => ({
        id: m.id || uid("m"), type: m.type === "video" ? "video" : "photo", label: m.label || "", src: m.src, poster: m.type === "video" && typeof m.poster === "string" ? m.poster : null, posterAt: Number(m.posterAt) || 0, posterCrop: m.type === "video" && typeof m.posterCrop === "string" ? m.posterCrop : null, mute: m.type === "video" && !!m.mute, crop: m.crop && typeof m.crop === "object" ? m.crop : null })) : [],
      formats: formats.slice(0, 16), featured: !!p.featured,
      out: !!p.out, badges: arr(p.badges) ? p.badges.filter((b) => typeof b === "string") : [],
      color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : null, pack: obj(p.pack) ? p.pack : null, cbd: p.cbd == null || p.cbd === "" ? null : Number(p.cbd), thc: p.thc == null || p.thc === "" ? null : Number(p.thc),
      effects: arr(p.effects) ? p.effects.filter((b) => typeof b === "string") : [],
      promo: { label: obj(p.promo) && typeof p.promo.label === "string" ? p.promo.label : "", pct: obj(p.promo) ? Math.min(90, Math.max(0, Math.round(Number(p.promo.pct) || 0))) : 0 } };
  });

  out.reviews = (arr(c.reviews) ? c.reviews : D.reviews).map((r) => ({
    id: r.id || uid("r"), name: r.name || "Client", stars: Math.min(5, Math.max(1, Number(r.stars) || 5)),
    date: r.date || new Date().toISOString().slice(0, 10), image: r.image || null, video: r.video || null,
    status: ["pending", "ok", "hidden"].includes(r.status) ? r.status : "ok", text: r.text || "" }));

  out.emballage = obj(c.emballage) ? c.emballage : {}; // textes et couleurs des contenants
  out.theme = Object.assign({}, D.theme, obj(c.theme) ? c.theme : {});
  if (out.theme.mode !== "light") out.theme.mode = "dark";
  out.theme.fx = Object.assign({}, D.theme.fx, obj(out.theme.fx) ? out.theme.fx : {});
  // Anciens interrupteurs devenus des choix
  if (!(obj(c.theme) && c.theme.tagAnim) && out.theme.fx.type) out.theme.tagAnim = "type";
  if (!(obj(c.theme) && c.theme.svcLayout) && out.theme.fx.stack) out.theme.svcLayout = "stack";
  // Passage au moteur d'animation « studio » (une seule fois ; « Néon » reste au choix ensuite)
  if (out.theme.motionV !== 2) { if (out.theme.motion === "neon") out.theme.motion = "studio"; if (out.theme.priceAnim === "count") out.theme.priceAnim = "odo"; out.theme.motionV = 2; }
  out.shop.closed = Object.assign({}, D.shop.closed, obj(out.shop.closed) ? out.shop.closed : {});
  const secs = arr(out.shop.sections) ? out.shop.sections.filter((x) => obj(x) && D.shop.sections.some((d) => d.id === x.id)) : [];
  D.shop.sections.forEach((d) => { if (!secs.some((x) => x.id === d.id)) secs.push({ id: d.id, on: d.on }); });
  out.shop.sections = secs.map((x) => ({ id: x.id, on: x.on !== false }));
  out.codes = (arr(c.codes) ? c.codes : []).filter(obj).map((k) => ({
    id: k.id || uid("cd"), code: String(k.code || "").toUpperCase().replace(/\s+/g, ""), pct: Math.min(90, Math.max(1, Math.round(Number(k.pct) || 10))),
    min: Math.max(0, Number(k.min) || 0), on: k.on !== false, until: k.until || null }));
  let pw = typeof c.adminPassword === "string" && c.adminPassword ? c.adminPassword : D.adminPassword;
  if (!pw.startsWith("sha256:")) pw = "sha256:" + window.mbSha256(pw); // ancien mot de passe en clair
  out.adminPassword = pw;
  return out;
};
