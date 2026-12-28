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

window.DEFAULT_SHOP = {"version": 4, "shop": {"name": "Snack Nino", "tagline": "Burgers, tacos et desserts faits maison.", "orderHello": "Bonjour, je voudrais commander :", "orderThanks": "Merci !", "logoImg": null, "logoSize": 72, "open": "12:00", "close": "00:00", "days": [0, 1, 2, 3, 4, 5, 6], "closed": {"on": false, "text": "", "until": "", "block": true}, "sections": [{"id": "banner", "on": true}, {"id": "services", "on": true}, {"id": "featured", "on": true}, {"id": "reviews", "on": false}, {"id": "socials", "on": true}], "tgOnly": false}, "services": [{"id": "livraison", "label": "Livraison", "icon": "🛵", "enabled": true, "priceGroup": "livraison", "fee": 0, "carrier": "Coursier", "place": "En ville et autour", "note": "30 min chrono", "minOrder": 15, "zones": [{"id": "z1", "name": "Centre-ville", "fee": 0}, {"id": "z2", "name": "Proche banlieue", "fee": 5}, {"id": "z3", "name": "Plus loin (sur devis)", "fee": 10}]}, {"id": "meetup", "label": "Sur place", "icon": "🥡", "enabled": true, "priceGroup": "retrait", "fee": 0, "carrier": "", "place": "Au comptoir, tous les jours", "note": "Prêt en 15 min", "minOrder": 0, "zones": []}, {"id": "envoi", "label": "Envoi", "icon": "📦", "enabled": false, "priceGroup": "retrait", "fee": 10, "carrier": "La Poste", "place": "", "note": "Colis suivi 48h", "minOrder": 0, "zones": []}], "paiements": "Espèces, Lydia, Crypto (BTC, ETH)", "socials": [{"id": "telegram", "label": "Telegram", "icon": "telegram", "url": "", "enabled": false, "color": null}, {"id": "instagram", "label": "Instagram", "icon": "instagram", "url": "", "enabled": false, "color": null}, {"id": "snapchat", "label": "Snapchat", "icon": "snapchat", "url": "", "enabled": false, "color": null}, {"id": "tiktok", "label": "TikTok", "icon": "tiktok", "url": "", "enabled": false, "color": null}, {"id": "whatsapp", "label": "WhatsApp", "icon": "whatsapp", "url": "", "enabled": false, "color": null}, {"id": "signal", "label": "Signal", "icon": "signal", "url": "", "enabled": false, "color": null}, {"id": "potato", "label": "Potato", "icon": "potato", "url": "", "enabled": false, "color": null}], "contact": {"note": "Une question ou une allergie ? Écris-nous avant de commander.", "orderId": "", "links": []}, "banner": {"on": true, "text": ""}, "codes": [], "promos": [], "intro": {"on": true, "style": "zoom", "showLogo": true, "showName": true, "text": "", "media": null, "duration": "normal", "bg": null, "fx": "none", "items": [], "look": "", "density": "normal"}, "categories": [{"id": "c1", "name": "Burgers & tacos", "emoji": "🍔"}, {"id": "c2", "name": "À côté", "emoji": "🍟"}, {"id": "c3", "name": "Desserts", "emoji": "🍪"}], "products": [{"id": "p1", "name": "Smash Double", "emoji": "🍔", "catId": "c1", "img": "media:burger", "color": "#c8321f", "desc": "Deux steaks smashés, double cheddar, salade et tomate.", "formats": [{"id": "f1", "label": "Seul", "grams": null, "prices": {"livraison": 9.5, "retrait": 9.5}}, {"id": "f2", "label": "En menu", "grams": null, "prices": {"livraison": 12.5, "retrait": 12.5}}], "badges": ["best"], "aromes": [], "media": [], "effects": [], "origin": "", "quality": "", "featured": true}, {"id": "p2", "name": "Tacos", "emoji": "🌯", "catId": "c1", "img": "media:tacos", "color": "#126854", "desc": "Viande grillée, frites et sauce fromagère maison.", "formats": [{"id": "f1", "label": "M", "grams": null, "prices": {"livraison": 8, "retrait": 8}}, {"id": "f2", "label": "L", "grams": null, "prices": {"livraison": 10, "retrait": 10}}, {"id": "f3", "label": "XL", "grams": null, "prices": {"livraison": 12.5, "retrait": 12.5}}], "badges": [], "aromes": [], "media": [], "effects": [], "origin": "", "quality": "", "featured": true}, {"id": "p3", "name": "Frites", "emoji": "🍟", "catId": "c2", "img": "media:frites", "color": "#a8480f", "desc": "Coupées sur place et cuites deux fois.", "formats": [{"id": "f1", "label": "Petite", "grams": null, "prices": {"livraison": 2.5, "retrait": 2.5}}, {"id": "f2", "label": "Grande", "grams": null, "prices": {"livraison": 4, "retrait": 4}}], "badges": [], "aromes": [], "media": [], "effects": [], "origin": "", "quality": "", "featured": false}, {"id": "p4", "name": "Cola", "emoji": "🥤", "catId": "c2", "img": "media:soda", "color": "#1d4f9e", "desc": "Bien frais, avec des glaçons.", "formats": [{"id": "f1", "label": "33 cl", "grams": null, "prices": {"livraison": 2.5, "retrait": 2.5}}], "badges": [], "aromes": [], "media": [], "effects": [], "origin": "", "quality": "", "featured": false}, {"id": "p5", "name": "Cookie", "emoji": "🍪", "catId": "c3", "img": "media:cookie", "color": "#205494", "desc": "Cœur fondant, gros morceaux de chocolat noir.", "formats": [{"id": "f1", "label": "À l'unité", "grams": null, "prices": {"livraison": 3, "retrait": 3}}], "badges": ["new"], "aromes": [], "media": [], "effects": [], "origin": "", "quality": "", "featured": true}, {"id": "p6", "name": "Donut", "emoji": "🍩", "catId": "c3", "img": "media:donut", "color": "#a32a63", "desc": "Glaçage fraise et pépites croquantes.", "formats": [{"id": "f1", "label": "À l'unité", "grams": null, "prices": {"livraison": 2.8, "retrait": 2.8}}], "badges": [], "aromes": [], "media": [], "effects": [], "origin": "", "quality": "", "featured": true}], "reviews": [], "theme": {"accent": "#d8391f", "accent2": "#ffb81f", "bg": "#1a0d09", "card": "#2b1711", "cardOpacity": 0.92, "gradOn": false, "gradType": "linear", "gradAngle": 135, "gradPos": "center", "gradOpacity": 1, "bgImg": null, "blur": 12, "fontDisplay": "Unbounded", "fontBody": "Inter", "emojis": true, "mode": "dark", "preset": null, "motion": "studio", "surface": "solid", "radius": "round", "shadow": "none", "glow": false, "bgStyle": "plain", "film": null, "grain": false, "title": "strong", "density": "comfort", "icons": "filled", "catLayout": "affiche", "priceAnim": "odo", "respectReduced": false, "style": "affiche", "motionV": 2, "nav": "bottom", "navInd": "fill", "home": "banner", "pcard": "overlay", "product": "sheet", "navLabels": "show", "logoPos": "left", "namePos": "left", "nameSize": "l", "tagAnim": "words", "tagSize": "m", "fontName": "", "fontTag": "", "svcLayout": "grid", "featLayout": "scroll", "relLayout": "scroll", "revLayout": "list", "cartCode": true, "fx": {"ticker": false, "words": false, "stack": false, "counters": false, "parallax": false, "italic": false, "type": false, "float": false, "socialsMq": false, "reviewsMq": false}}, "adminPassword": "sha256:b35984383040a2ab6bf0baab253a65631e89c3084b4dc16229263ddb675af705", "media": {"burger": "img/burger.png", "tacos": "img/tacos.png", "frites": "img/frites.png", "soda": "img/soda.png", "cookie": "img/cookie.png", "donut": "img/donut.png"}};
/*fin*/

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
      color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : null, cbd: p.cbd == null || p.cbd === "" ? null : Number(p.cbd), thc: p.thc == null || p.thc === "" ? null : Number(p.thc),
      effects: arr(p.effects) ? p.effects.filter((b) => typeof b === "string") : [],
      promo: { label: obj(p.promo) && typeof p.promo.label === "string" ? p.promo.label : "", pct: obj(p.promo) ? Math.min(90, Math.max(0, Math.round(Number(p.promo.pct) || 0))) : 0 } };
  });

  out.reviews = (arr(c.reviews) ? c.reviews : D.reviews).map((r) => ({
    id: r.id || uid("r"), name: r.name || "Client", stars: Math.min(5, Math.max(1, Number(r.stars) || 5)),
    date: r.date || new Date().toISOString().slice(0, 10), image: r.image || null, video: r.video || null,
    status: ["pending", "ok", "hidden"].includes(r.status) ? r.status : "ok", text: r.text || "" }));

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
