/* Pages client : panier, checkout, avis, contact */
(function () {
  const { esc, t, $, $$, PAGES } = MB;

  // Choix du mode de réception (une bulle de verre glisse sur le mode choisi)
  const modesHtml = (sel) => MB.activeServices().map((s) => { const fs = Number(s.fee) > 0 && MB.freeShipFor(s, MB.cartDetail().sub);
    return '<button class="opt' + (s.id === sel ? " on" : "") + '" data-s="' + esc(s.id) + '"><b>' + MB.svcIcon(s) + " " + t(s.label) + "</b>" +
    (fs ? '<span class="fee free">Frais offerts</span>' : Number(s.fee) > 0 ? '<span class="fee">+ ' + MB.money(MB.cents(s.fee)) + " de frais</span>" : "<small>Sans frais</small>") + "</button>"; }).join("");
  const bindModes = (box, after) => {
    $$(".opt", box).forEach((b) => b.addEventListener("click", () => { MB.setService(b.dataset.s); MB.select(box, b); after(); }));
    requestAnimationFrame(() => MB.liquid(box, false));
  };
  // Zones de livraison du mode choisi (une bulle glisse sur la zone choisie)
  const zonesHtml = (d) => !d.zones ? "" : '<div class="zones"><p class="muted small" style="margin:12px 2px 8px;font-weight:700">Ta zone</p><div class="opt-row zone-row">' +
    d.zones.map((z) => '<button class="opt' + (d.zone && d.zone.id === z.id ? " on" : "") + '" data-z="' + esc(z.id) + '"><b>' + t(z.name) + "</b>" +
      (z.fee > 0 ? '<span class="fee">+ ' + MB.money(MB.cents(z.fee)) + "</span>" : "<small>Sans frais</small>") + "</button>").join("") + "</div></div>";
  const bindZones = (box, after) => {
    const row = $(".zone-row", box); if (!row) return;
    $$(".opt", row).forEach((b) => b.addEventListener("click", () => { MB.setZone(b.dataset.z); MB.select(row, b); after(); }));
    requestAnimationFrame(() => MB.liquid(row, false));
  };
  const paintTotals = (box, d) => {
    if (!box.querySelector(".r.t")) box.innerHTML = '<div class="r"><span>Sous-total</span><span class="v-sub"></span></div><div class="r r-code promo-ok"><span class="l-code"></span><span class="v-code"></span></div><div class="r r-fee"><span class="l-fee"></span><span class="v-fee"></span></div><div class="r t"><span>Total</span><span class="v-tot"></span></div>';
    MB.countTo($(".v-sub", box), d.raw);
    const rc = $(".r-code", box);
    rc.style.display = d.codeDisc ? "" : "none";
    if (d.codeDisc) { $(".l-code", box).textContent = "Code " + d.code.code + " (-" + d.code.pct + " %)"; $(".v-code", box).textContent = "- " + MB.money(d.codeDisc); }
    let rfi = $(".r-first", box);
    if (!rfi) { rfi = document.createElement("div"); rfi.className = "r r-first promo-ok"; rfi.innerHTML = '<span class="l-first"></span><span class="v-first"></span>'; rc.after(rfi); }
    rfi.style.display = d.firstDisc ? "" : "none";
    if (d.firstDisc) { $(".l-first", box).textContent = "Première commande (-" + d.first.pct + " %)"; $(".v-first", box).textContent = "- " + MB.money(d.firstDisc); }
    const rf = $(".r-fee", box);
    const zl = d.zone ? " · " + d.zone.name : "";
    rf.style.display = d.fee || d.needZone ? "" : "none";
    if (d.needZone) { $(".l-fee", box).textContent = "Frais (" + d.service.label + ")"; $(".v-fee", box).textContent = "selon ta zone"; $(".v-fee", box)._v = null; }
    else if (d.fee) { $(".l-fee", box).textContent = "Frais (" + d.service.label + zl + ")"; MB.countTo($(".v-fee", box), d.fee); }
    MB.countTo($(".v-tot", box), d.total);
    // Frais offerts, cadeaux, minimum, fidélité
    let ex = $(".r-extra", box);
    if (!ex) { ex = document.createElement("div"); ex.className = "r-extra"; box.insertBefore(ex, $(".r.t", box)); }
    let h = "";
    if (d.feeOffered) h += '<div class="r promo-ok"><span>Frais (' + esc(d.service.label + zl) + ')</span><span><s class="old">' + MB.money(d.feeOffered) + "</s> Offerts</span></div>";
    if (d.gifts && d.gifts.got) h += '<div class="r promo-ok"><span>' + MB.deco("🎁") + "Cadeau</span><span>" + t(d.gifts.got.gift) + "</span></div>";
    if (d.gifts && d.gifts.next) h += '<p class="gift-hint">Plus que <b>' + MB.money(d.gifts.need) + "</b> pour " + t(d.gifts.next.gift) + "</p>";
    if (d.firstElse) h += '<p class="gift-hint"><b>-' + d.firstElse.pct + " %</b> sur ta première commande" + t(MB.promoVia(d.firstElse)) + (d.firstElse.min > 0 ? ", dès " + MB.money(MB.cents(d.firstElse.min)) : "") + "</p>";
    if (d.minMissing) h += '<p class="warn-hint">Commande minimum ' + MB.money(MB.cents(d.service.minOrder)) + " en " + esc(d.service.label) + " : il manque <b>" + MB.money(d.minMissing) + "</b>.</p>";
    ex.innerHTML = h;
  };

  /* ---------- Panier ---------- */
  PAGES.cart = (el) => {
    const key = (l) => l.pid + "|" + l.formatId;
    const empty = () => {
      const last = MB.lastOrder();
      el.innerHTML = '<h1 class="page-title">Panier</h1><div class="empty glass rv"><div class="big deco">' + t("🛒") + "</div><b>Ton panier est vide</b><p>Ajoute des produits depuis le catalogue.</p>" +
        '<div class="stack" style="margin-top:4px">' + (last ? '<button class="btn" id="again">Refaire ma dernière commande</button>' : "") + '<a class="btn' + (last ? " ghost" : "") + '" href="#/catalog">Voir le catalogue</a></div></div>';
      const ag = $("#again", el);
      if (ag) ag.onclick = () => {
        const c = MB.cart(); c.lines = last.lines.map((l) => Object.assign({}, l)); if (last.serviceId) c.serviceId = last.serviceId; if (last.zoneId) c.zoneId = last.zoneId;
        MB.saveCart(c); MB.toast("Dernière commande remise dans le panier"); MB.rerender();
      };
      MB.reveal(el);
    };
    const d0 = MB.cartDetail();
    MB.saveCart(d0.cart); // applique le nettoyage éventuel
    if (!d0.lines.length) return empty();
    el.innerHTML = '<h1 class="page-title">Panier</h1><div id="lines">' + d0.lines.map((x) =>
      '<div class="line glass rv" data-k="' + esc(key(x.l)) + '"><div class="th">' + MB.thumb(x.p) + '</div><div class="inf"><b>' + t(x.p.name) + "</b>" +
      '<small class="u"></small><small class="g"></small>' +
      '<div class="qty sm" style="margin-top:6px"><button data-a="m" aria-label="Retirer un">−</button><span class="q">' + x.l.qty + '</span><button data-a="p" aria-label="Ajouter un">+</button></div>' +
      "</div>" +
      '<div class="rt"><button class="del" data-a="d" aria-label="Supprimer">' + MB.ICON.trash + '</button><span class="st"></span></div></div>').join("") + "</div>" +
      '<div class="totals glass"><h3 class="muted small" style="margin:0 0 10px;font-weight:700">Mode de réception</h3><div class="opt-row" id="modes">' + modesHtml(d0.cart.serviceId) + '</div><div id="zbox"></div><div id="tot" style="margin-top:12px"></div></div>' +
      (MB.cfg.theme.cartCode !== false && (MB.cfg.codes || []).some((c) => MB.promoActive(c)) ? '<div class="blk glass cart-code"><h3>Code promo</h3><div class="row"><input class="inp grow" id="ccode" maxlength="24" placeholder="Ex. BIENVENUE" autocapitalize="characters" value="' + esc(d0.cart.code || "") + '"><button class="btn sm" id="ccodeOk" style="min-height:48px">Appliquer</button></div><p class="code-msg" id="ccodeMsg"></p></div>' : "") +
      '<div class="stack"><a class="btn block" href="#/checkout">Commander</a></div>';
    // Met à jour les lignes et les totaux sans tout redessiner
    const refresh = () => {
      const d = MB.cartDetail();
      if (!d.lines.length) return empty();
      d.lines.forEach((x) => {
        const row = el.querySelector('.line[data-k="' + CSS.escape(key(x.l)) + '"]'); if (!row) return;
        $(".u", row).innerHTML = t(x.f.label) + (" · " + MB.money(x.unit) + " l'unité") + (x.full !== x.unit ? ' <s class="old">' + MB.money(x.full) + "</s>" : "");
        const q = $(".q", row);
        if (q) MB.rollNum(q, x.l.qty);
        if (q) $("[data-a=m]", row).disabled = x.l.qty <= 1;
        $(".g", row).textContent = x.f.grams ? MB.perGram(x.unit, x.f.grams) : "";
        MB.countTo($(".st", row), x.sub);
      });
      paintTotals($("#tot", el), d);
      paintZones(d);
    };
    let zKey = null;
    const paintZones = (d) => { const k = d.service && d.service.id; if (k === zKey) return; zKey = k; const zb = $("#zbox", el); zb.innerHTML = zonesHtml(d); bindZones(zb, refresh); };
    refresh();
    MB.reveal(el);
    // Code promo directement dans le panier
    const ccb = $("#ccodeOk", el);
    if (ccb) {
      const msg = () => { const d = MB.cartDetail(), m = $("#ccodeMsg", el), v = $("#ccode", el).value.trim(); m.textContent = d.code ? "Code " + d.code.code + " appliqué : \u2212" + MB.money(d.codeDisc) : v ? "Ce code n'est pas valable." : ""; m.classList.toggle("ok", !!d.code); };
      const apply = () => { MB.setCode($("#ccode", el).value.trim().toUpperCase()); refresh(); msg(); const d = MB.cartDetail(); if (d.code) MB.toast("Code " + d.code.code + " appliqué"); };
      ccb.onclick = apply;
      $("#ccode", el).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } });
      if (d0.cart.code) msg();
    }
    $$(".line", el).forEach((row) => row.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-a]"); if (!b) return;
      const c = MB.cart(), l = c.lines.find((x) => key(x) === row.dataset.k); if (!l) return;
      if (b.dataset.a === "p" && l.qty < 99) { l.qty += 1; MB.saveCart(c); refresh(); return; }
      if (b.dataset.a === "m" && l.qty > 1) { l.qty -= 1; MB.saveCart(c); refresh(); return; }
      if (b.dataset.a === "d") {
        c.lines = c.lines.filter((x) => x !== l); MB.saveCart(c);
        const go = () => { row.parentNode && row.parentNode.removeChild(row); refresh(); };
        if (MB.studio && MB.studio()) MB.removeRow(row, ".line, .totals, .stack", refresh);
        else if (!MB.reducedMotion()) { row.classList.add("out"); setTimeout(go, 320); } else go();
        return;
      }
      MB.saveCart(c); refresh();
    }));
    bindModes($("#modes", el), refresh);
  };

  /* ---------- Message de commande ---------- */
  MB.orderMessage = (d, f) => {
    // Message court et lisible : le vendeur sait déjà à qui il parle (c'est sa conversation)
    const sh = MB.cfg.shop;
    const L = [(sh.orderHello || "").trim() || "Yo 👋 je voudrais commander :", ""];
    d.lines.forEach((x) => {
      const what = x.f.grams ? MB.num(x.f.grams * x.l.qty) + " g" : (x.l.qty > 1 ? x.l.qty + " × " : "") + x.f.label;
      L.push("• " + x.p.name + " — " + what + " — " + MB.money(x.sub));
    });
    L.push("");
    const zl = d.zone ? " · " + d.zone.name : "";
    if (d.codeDisc) L.push("🎟️ Code " + d.code.code + " : -" + d.code.pct + " % (- " + MB.money(d.codeDisc) + ")");
    if (d.firstDisc) L.push("✨ Première commande : -" + d.first.pct + " % (- " + MB.money(d.firstDisc) + ")");
    if (d.fee) L.push("🚚 Frais : " + MB.money(d.fee));
    if (d.feeOffered) L.push("🚚 Frais offerts");
    if (d.gifts && d.gifts.got) L.push("🎁 Cadeau : " + d.gifts.got.gift);
    L.push("💰 Total : " + MB.money(d.total));
    const ic = d.service.icon && !d.service.icon.startsWith("media:") ? d.service.icon : "📍";
    L.push(ic + " " + d.service.label + (d.service.carrier ? " · " + d.service.carrier : "") + zl);
    if ((f.note || "").trim()) L.push("📝 " + f.note.trim());
    const bye = (sh.orderThanks || "").trim();
    if (bye) L.push("", bye);
    return L.join("\n");
  };

  /* Copie le message ET ouvre la conversation du vendeur avec le texte pré-rempli.
     L'ouverture se fait tout de suite (avant tout await) pour ne pas être bloquée par le navigateur. */
  const RE_TG = /^https:\/\/(?:t\.me|telegram\.me)\/([A-Za-z0-9_]{3,})\/?$/i, RE_WA = /^https:\/\/(?:wa\.me|api\.whatsapp\.com\/send\?phone=)\/?(\+?\d+)/i;
  // Telegram et WhatsApp acceptent un message déjà écrit, pas les autres
  const canPrefill = () => { const l = MB.orderLink(), u = l ? MB.safeUrl(l.url) : ""; return !l || RE_TG.test(u) || RE_WA.test(u); };
  MB.sendText = async (text) => {
    const link = MB.orderLink();
    const copying = MB.copy(text);
    if (!link) { await copying; return { mode: "demo" }; }
    const dest = MB.safeUrl(link.url);
    let url = null;
    const tgm = dest.match(RE_TG);
    const wam = dest.match(RE_WA);
    if (tgm) url = "https://t.me/" + tgm[1] + "?text=" + encodeURIComponent(text);
    else if (wam) url = "https://api.whatsapp.com/send?phone=" + wam[1].replace("+", "") + "&text=" + encodeURIComponent(text);
    const prefill = url && url.length < 3800;
    MB.openExternal(prefill ? url : dest);
    const copied = await copying;
    if (!prefill) MB.toast(copied ? "Message copié, colle-le dans la conversation" : "Ouvre la conversation et copie le message ci-dessous");
    return { mode: prefill ? "prefill" : "copy", copied };
  };

  MB.lastOrder = () => {
    try {
      const o = JSON.parse(localStorage.getItem("mb_last_order"));
      if (!o || !Array.isArray(o.lines)) return null;
      o.lines = o.lines.filter((l) => { const p = MB.product(l.pid); const f = p && p.formats.find((x) => x.id === l.formatId); return f && MB.isAvail(p, f); });
      return o.lines.length ? o : null;
    } catch (e) { return null; }
  };

  /* ---------- Checkout ---------- */
  PAGES.checkout = (el) => {
    const ui = MB.ui;
    if (ui.order) return confirmView(el);
    const d0 = MB.cartDetail();
    if (!d0.lines.length) { MB.go("#/cart"); return; }
    const form = ui.form || (ui.form = { pseudo: "", note: "", adult: false });
    el.innerHTML =
      '<button class="back glass" id="bk">' + MB.ICON.back + "Panier</button>" +
      '<h1 class="page-title">Finaliser la commande</h1>' +
      (MB.closedNow() ? '<div class="closed-banner">' + MB.deco("🌙") + t(MB.closedText()) + (MB.cfg.shop.closed.block ? "<br><small>Les commandes sont en pause.</small>" : "") + "</div>" : "") +
      '<div class="blk glass" style="margin-top:0"><h3>Mode de réception</h3><div class="opt-row" id="modes"></div><div id="zbox"></div></div>' +
      '<div class="blk glass">' +
      '<label class="field" style="margin:0"><span>Note (optionnel)</span><textarea class="inp" id="nt" maxlength="500" placeholder="Créneau, précisions, point de rendez-vous…">' + esc(form.note) + "</textarea></label></div>" +
      ((MB.cfg.codes || []).some((c) => MB.promoActive(c)) ? '<div class="blk glass"><h3>Code promo</h3><div class="row"><input class="inp grow" id="code" maxlength="24" placeholder="Ex. BIENVENUE" autocapitalize="characters" value="' + esc(d0.cart.code || "") + '"><button class="btn sm" id="codeOk" style="min-height:48px">Appliquer</button></div><p class="code-msg" id="codeMsg"></p></div>' : "") +
      '<div class="totals glass" id="tot"></div>' +
      '<label class="check glass" style="margin-top:14px"><input type="checkbox" id="adult"' + (form.adult ? " checked" : "") + '><span class="box"></span><span>Je confirme avoir 18 ans ou plus.</span></label>' +
      '<div class="stack"><button class="btn block" id="send">Envoyer ma commande</button></div><p class="warn-hint" id="why"></p>' +
      '<p class="hint">' + (canPrefill() ? "La conversation de la boutique s'ouvre avec ta commande déjà écrite. Il te restera à appuyer sur envoyer." : "Ta commande est copiée et la conversation de la boutique s'ouvre. Il te restera à la coller et à l'envoyer.") + "</p>";
    $("#modes", el).innerHTML = modesHtml(d0.cart.serviceId);
    let zKey = null;
    const paint = () => {
      const d = MB.cartDetail();
      paintTotals($("#tot", el), d);
      const k = d.service && d.service.id;
      if (k !== zKey) { zKey = k; const zb = $("#zbox", el); zb.innerHTML = zonesHtml(d); bindZones(zb, paint); }
      const cm = $("#codeMsg", el);
      if (cm) { cm.className = "code-msg" + (d.code ? " ok" : d.codeBad ? " bad" : ""); cm.textContent = d.code ? "Code appliqué : -" + d.code.pct + " %" : d.codeBad ? (d.codeMin ? "Ce code marche dès " + MB.money(MB.cents(d.codeMin)) + " d'achat." : "Code inconnu ou expiré.") : ""; }
      const why = MB.closedNow() && MB.cfg.shop.closed.block ? "La boutique est fermée pour le moment." : d.needZone ? "Choisis ta zone de livraison." : d.minMissing ? "Il manque " + MB.money(d.minMissing) + " pour le minimum de commande." : !form.adult ? "" : "";
      $("#why", el).textContent = why;
      $("#send", el).disabled = !form.adult || !!why;
    };
    bindModes($("#modes", el), () => { paint(); });
    paint();
    const cb = $("#codeOk", el);
    if (cb) {
      const apply = () => { MB.setCode($("#code", el).value.trim().toUpperCase()); paint(); const d = MB.cartDetail(); if (d.code) MB.toast("Code " + d.code.code + " appliqué"); };
      cb.onclick = apply;
      $("#code", el).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } });
    }
    $("#nt", el).oninput = (e) => (form.note = e.target.value);
    $("#adult", el).onchange = (e) => { form.adult = e.target.checked; paint(); };
    $("#bk", el).onclick = () => MB.go("#/cart", "back");
    $("#send", el).onclick = async () => {
      if ($("#send", el).disabled) return;
      const d = MB.cartDetail();
      const msg = MB.orderMessage(d, form);
      ui.order = { msg, mode: "" };
      // « Refaire ma dernière commande »
      try {
        localStorage.setItem("mb_last_order", JSON.stringify({ serviceId: d.cart.serviceId, zoneId: d.cart.zoneId || null, lines: d.cart.lines }));
      } catch (e) {}
      if (MB.accountRecord) MB.accountRecord(d);
      const wait = MB.morphSend ? MB.morphSend($("#send", el)) : 0;
      const r = await MB.sendText(msg);
      ui.order.mode = r.mode;
      setTimeout(() => { MB.rerender(); window.scrollTo(0, 0); }, wait);
    };
  };

  function confirmView(el) {
    const o = MB.ui.order;
    const now = new Date();
    el.innerHTML =
      '<div class="confirm-ok"><div class="ring">' + MB.ICON.check + '</div><h1 class="page-title" style="margin:0 0 4px">Commande prête</h1>' +
      '<p class="muted small" style="margin:0">' + (o.mode === "demo" ? "Aucun contact n'est configuré : copie le message ci-dessous." : o.mode === "copy" ? "Message copié : colle-le dans la conversation qui s'est ouverte." : "La conversation s'est ouverte avec ce message. Il est aussi copié : si besoin, colle-le.") + "</p></div>" +
      '<div class="tgchat"><div class="bubble">' + t(o.msg) + '<span class="tm">' + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0") + "</span></div></div>" +
      '<p class="hint"><b>Appuie sur envoyer dans la conversation pour valider ta commande.</b></p>' +
      '<div class="stack">' + (o.mode !== "demo" ? '<button class="btn block" id="reo">Commander</button>' : "") +
      '<button class="btn block ' + (o.mode !== "demo" ? "ghost" : "") + '" id="cp">Copier le message</button>' +
      '<button class="btn block ghost" id="home">Retour à l\'accueil</button></div>';
    if (MB.studioConfirm) MB.studioConfirm(el);
    const r = $("#reo", el); if (r) r.onclick = () => MB.sendText(o.msg);
    $("#cp", el).onclick = async () => MB.toast((await MB.copy(o.msg)) ? "Message copié" : "Copie impossible : sélectionne le texte à la main");
    $("#home", el).onclick = () => {
      MB.saveCart({ serviceId: MB.cart().serviceId, lines: [] });
      MB.ui.order = null; MB.ui.form = null;
      MB.go("#/home", "back");
    };
  }

  /* ---------- Avis ---------- */
  const MY = "mb_my_reviews";
  MB.myReviews = () => { try { return JSON.parse(localStorage.getItem(MY)) || []; } catch (e) { return []; } };
  MB.saveMyReviews = (l) => localStorage.setItem(MY, JSON.stringify(l));
  MB.revCard = (r, pending) => {
    const img = r.image ? MB.mediaUrl(r.image) : "";
    const ini = (Array.from((r.name || "?").trim())[0] || "?").toUpperCase();
    return '<article class="rev glass rv"><div class="rev-h"><div class="ava">' + esc(ini) + "</div><div><b>" + t(r.name) + '</b><div class="stars" aria-label="' + r.stars + ' sur 5">' + MB.stars(r.stars) + "</div></div>" +
      '<span class="muted small" style="margin-left:auto">' + esc(new Date(r.date + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })) + "</span></div>" +
      (r.text ? "<p>" + t(r.text) + "</p>" : "") + (img ? '<img class="rimg" src="' + esc(img) + '" alt="Photo de l\'avis" loading="lazy">' : "") +
      (r.video && MB.mediaUrl(r.video) ? '<video class="rimg" src="' + esc(MB.mediaUrl(r.video)) + '" controls playsinline muted preload="metadata"></video>' : "") +
      (pending ? '<span class="pend">En attente · visible seulement sur ton appareil</span>' : "") + "</article>";
  };
  MB.reviewMessage = (r) => "⭐ Nouvel avis client\n\n👤 " + r.name + "\n" + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + " (" + r.stars + "/5)\n" + (r.text ? "« " + r.text + " »\n" : "") + (r.image ? "\n📷 J'ajoute ma photo juste après ce message." : "") + (r.video ? "\n🎬 J'ajoute ma vidéo juste après ce message." : "");

  PAGES.reviews = (el) => {
    const pub = MB.cfg.reviews.filter((r) => r.status === "ok").sort((a, b) => b.date.localeCompare(a.date));
    const mine = MB.myReviews().filter((m) => !MB.cfg.reviews.some((r) => r.id === m.id));
    const st = { open: false, stars: 5, image: null, video: null, done: null };
    const keepF = () => ({ n: $("#rn", el).value, t: $("#rt", el).value });
    const restoreF = (k) => { $("#rn", el).value = k.n; $("#rt", el).value = k.t; };
    const paint = () => {
      const avg = pub.length ? pub.reduce((a, r) => a + r.stars, 0) / pub.length : 0;
      let h = '<h1 class="page-title">Avis clients</h1>';
      if (st.done) {
        h += '<div class="blk glass center" style="margin-top:0"><div class="confirm-ok" style="margin:4px 0 6px"><div class="ring">' + MB.ICON.check + '</div></div><b>Merci pour ton avis !</b>' +
          '<p class="muted small">Il est enregistré sur ton appareil. Pour que la boutique le reçoive, envoie-le-lui.' + (st.done.image || st.done.video ? " Pense à ajouter ta " + (st.done.video ? "vidéo" : "photo") + " dans la conversation." : "") + "</p>" +
          '<div class="stack"><button class="btn block" id="sendRev">Envoyer mon avis à la boutique</button><button class="btn block ghost" id="closeRev">Fermer</button></div></div>';
      } else if (st.open) {
        h += '<form class="blk glass" id="rf" style="margin-top:0"><h3>Ton avis</h3>' +
          '<label class="field"><span>Ton prénom ou pseudo</span><input class="inp" id="rn" required maxlength="40" placeholder="Ex. Alex"></label>' +
          '<div class="field"><span>Note</span><div class="starpick" role="radiogroup" aria-label="Note">' + [1, 2, 3, 4, 5].map((n) => '<button type="button" data-n="' + n + '" class="' + (n <= st.stars ? "on" : "") + '" aria-label="' + n + ' étoiles">★</button>').join("") + "</div></div>" +
          '<label class="field"><span>Ton message</span><textarea class="inp" id="rt" maxlength="600" placeholder="Qu\'as-tu pensé de ta commande ?"></textarea></label>' +
          '<div class="field"><span>Photo ou vidéo (optionnel)</span><div class="photo-up">' + (st.image ? '<img class="pv" src="' + esc(MB.mediaUrl(st.image)) + '" alt="">' : st.video ? '<video class="pv" src="' + esc(MB.mediaUrl(st.video)) + '" muted autoplay loop playsinline></video>' : "") +
          (st.image || st.video ? '<button type="button" class="btn sm danger" id="rmPh">Retirer</button>' : '<label class="btn sm ghost">Ajouter une photo ou une vidéo<input type="file" id="ph" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime" hidden></label>') + "</div>" +
          '<p class="help" style="margin:8px 2px 0;font-size:12px;color:var(--faint)">Vidéo : 20 Mo maximum.</p></div>' +
          '<div class="stack"><button class="btn block" type="submit">Publier mon avis</button><button type="button" class="btn block ghost" id="cancel">Annuler</button></div></form>';
      } else {
        h += pub.length ? '<div class="score glass"><div class="n">' + MB.num(Math.round(avg * 10) / 10) + '</div><div><div class="stars" style="font-size:17px">' + MB.stars(Math.round(avg)) + '</div><span class="muted small">' + pub.length + " avis</span></div>" +
          '<button class="btn sm" id="openRev" style="margin-left:auto">Donner mon avis</button></div>' :
          '<div class="empty glass"><div class="big deco">' + t("💬") + "</div><b>Soyez le premier à donner votre avis !</b><p>Ton retour aide la boutique et les autres clients.</p><button class=\"btn\" id=\"openRev\">Donner mon avis</button></div>";
      }
      h += '<div class="rev-list">' + mine.map((r) => MB.revCard(r, true)).join("") + pub.map((r) => MB.revCard(r)).join("") + "</div>";
      el.innerHTML = h;
      MB.reveal(el);
      const o = $("#openRev", el); if (o) o.onclick = () => { st.open = true; paint(); };
      const cc = $("#cancel", el); if (cc) cc.onclick = async () => { if (st.image) await MB.delMedia(st.image); if (st.video) await MB.delMedia(st.video); st.image = st.video = null; st.open = false; paint(); };
      $$(".starpick button", el).forEach((b) => b.onclick = () => { st.stars = +b.dataset.n; $$(".starpick button", el).forEach((x) => x.classList.toggle("on", +x.dataset.n <= st.stars)); });
      const ph = $("#ph", el);
      if (ph) ph.onchange = async () => {
        const f = ph.files[0]; if (!f) return;
        const keep = keepF();
        try {
          const isVid = /^video\//.test(f.type);
          const blob = await MB.processFile(f, { maxW: 800 });
          const ref = await MB.putMedia(blob);
          if (isVid) st.video = ref; else st.image = ref;
        } catch (e) { MB.toast(e.message); }
        paint(); restoreF(keep);
      };
      const rm = $("#rmPh", el);
      if (rm) rm.onclick = async () => { const keep = keepF(); if (st.image) await MB.delMedia(st.image); if (st.video) await MB.delMedia(st.video); st.image = st.video = null; paint(); restoreF(keep); };
      const rf = $("#rf", el);
      if (rf) rf.onsubmit = (e) => {
        e.preventDefault();
        const name = $("#rn", el).value.trim();
        if (!name) { MB.toast("Indique ton prénom ou pseudo"); return; }
        const r = { id: MB.uid("r"), name, stars: st.stars, text: $("#rt", el).value.trim(), image: st.image, video: st.video, date: new Date().toISOString().slice(0, 10), status: "pending" };
        const l = MB.myReviews(); l.unshift(r); MB.saveMyReviews(l); mine.unshift(r);
        st.done = r; st.open = false; st.image = st.video = null; st.stars = 5;
        paint(); window.scrollTo(0, 0);
      };
      const sr = $("#sendRev", el);
      if (sr) sr.onclick = async () => { const res = await MB.sendText(MB.reviewMessage(st.done)); if (res.mode === "demo") MB.toast("Aucun contact configuré : message copié"); };
      const cr = $("#closeRev", el); if (cr) cr.onclick = () => { st.done = null; paint(); };
    };
    paint();
  };

  /* ---------- Contact ---------- */
  PAGES.contact = (el) => {
    const c = MB.cfg.contact, links = MB.contactLinks();
    el.innerHTML = '<div class="contact-card glass rv"><h1>' + MB.deco("📞") + "Contact</h1>" +
      (c.note ? "<p>" + t(c.note) + "</p>" : "") +
      (links.length ? '<div class="clinks">' + links.map((l, i) => {
        const col = MB.socialColor(l);
        return '<a class="btn' + (i ? " ghost" : "") + '" href="' + esc(MB.safeUrl(l.url)) + '" target="_blank" rel="noopener" data-ext>' +
          '<span class="cl-ic" style="color:' + (i ? esc(col) : "#fff") + '">' + MB.socialIcon(l) + "</span>" + t(l.label || "M'écrire") + "</a>";
      }).join("") + "</div>" : '<p class="muted small">Aucun contact configuré pour le moment.</p>') +
      (MB.cfg.paiements ? '<div class="pay"><b>Paiements acceptés</b>' + t(MB.cfg.paiements) + "</div>" : "") +
      "</div>" + (MB.socialsHtml() ? '<section class="sec rv">' + MB.socialsHtml() + "</section>" : "");
    MB.reveal(el);
  };
})();
