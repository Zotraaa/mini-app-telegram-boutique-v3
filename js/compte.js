/* Compte client Telegram, sans serveur ni connexion : Telegram donne le prénom, le pseudo et la photo,
   et garde l'historique dans son CloudStorage (propre au client et à ce bot). Hors Telegram : gardé sur l'appareil.
   Affichage et confort uniquement : rien ici n'est une preuve d'identité ni de paiement. */
(function () {
  const { esc, t, $, $$ } = MB, tg = MB.tg, MAX = 30;
  const user = (MB.inTg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
  const cloud = user && tg.CloudStorage && (!tg.isVersionAtLeast || tg.isVersionAtLeast("6.9")) ? tg.CloudStorage : null;
  const KEY = "mb_account_" + (user ? user.id : "local");
  const vide = () => ({ n: 0, s: 0, used: false, list: [] });
  let A = vide(), ready = !cloud;
  const on = () => MB.cfg.shop.account !== false;

  // CloudStorage en promesses ; un téléphone qui ne répond pas ne bloque jamais la boutique
  const call = (fn, ...a) => new Promise((res, rej) => {
    const to = setTimeout(() => rej(new Error("délai")), 5000);
    try { cloud[fn](...a, (err, v) => { clearTimeout(to); err ? rej(err) : res(v); }); } catch (e) { clearTimeout(to); rej(e); }
  });
  const meta = () => JSON.stringify({ n: A.n, s: A.s, used: A.used, z: A.z || 0 });
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} };
  const okOrder = (o) => o && o.id && Array.isArray(o.l) && typeof o.c === "number";
  const read = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };

  async function load() {
    const l = read(localStorage.getItem(KEY));
    if (l && Array.isArray(l.list)) A = Object.assign(vide(), l, { list: l.list.filter(okOrder) });
    if (!cloud) return;
    try {
      const keys = (await call("getKeys")) || [], ok = keys.filter((k) => k === "meta" || k.startsWith("o_"));
      const v = ok.length ? await call("getItems", ok) : {}, m = read(v.meta) || {};
      const byId = new Map();
      ok.forEach((k) => { const o = k !== "meta" && read(v[k]); if (okOrder(o)) byId.set(o.id, o); });
      // Historique effacé sur un autre appareil : l'ancienne copie locale ne le ressuscite pas
      if ((m.z || 0) > (A.z || 0)) A = Object.assign(vide(), { z: m.z });
      A.list.forEach((o) => { if (!byId.has(o.id)) byId.set(o.id, o); });
      A.list = [...byId.values()].sort((a, b) => b.t - a.t).slice(0, MAX);
      A.n = Math.max(A.n, m.n || 0, A.list.length); A.s = Math.max(A.s, m.s || 0); A.used = A.used || !!m.used || A.n > 0;
      local();
    } catch (e) { /* pas de réseau ou vieux Telegram : on garde ce que l'appareil connaît */ }
    ready = true;
    if (["home", "account", "cart", "checkout"].includes(MB.route().name) && !MB.ui.order && !document.activeElement.matches("input, textarea")) MB.rerender();
  }

  // Remise « première commande » : une fois par compte Telegram (ou par appareil hors Telegram)
  MB.isFirstOrder = () => { let old = false; try { old = !!localStorage.getItem("mb_last_order"); } catch (e) {} return ready && !A.used && !old; };

  MB.hasOrders = () => on() && A.list.length > 0;

  MB.accountRecord = (d) => {
    const o = { id: Date.now().toString(36), t: Date.now(), c: d.total, s: d.service.label, z: d.zone ? d.zone.name : "", sid: d.cart.serviceId, zid: d.cart.zoneId || null,
      l: d.lines.slice(0, 25).map((x) => [x.l.pid, x.l.formatId, x.l.qty, x.p.name.slice(0, 40), x.f.label.slice(0, 20)]) };
    // Même commande renvoyée dans les 10 minutes : on la remplace, on ne la compte pas deux fois
    const p = A.list[0], same = p && o.t - p.t < 6e5 && JSON.stringify(p.l) === JSON.stringify(o.l);
    if (same) { A.s -= p.c; A.n -= 1; o.id = p.id; A.list.shift(); }
    A.list.unshift(o); A.n += 1; A.s += o.c; A.used = true;
    const old = A.list.splice(MAX); local();
    if (cloud) Promise.all([call("setItem", "o_" + o.id, JSON.stringify(o)), call("setItem", "meta", meta())].concat(old.length ? [call("removeItems", old.map((x) => "o_" + x.id))] : [])).catch(() => {});
  };

  const photo = () => {
    const ini = (Array.from(((user && user.first_name) || "?").trim())[0] || "?").toUpperCase(), u = user && /^https:\/\//.test(user.photo_url || "") ? user.photo_url : "";
    return '<span class="acc-ph"><i>' + esc(ini) + "</i>" + (u ? '<img src="' + esc(u) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : "") + "</span>";
  };
  const nb = (n) => n + (n > 1 ? " commandes" : " commande");
  const firstPromo = () => (MB.isFirstOrder() && MB.activePromos("first")[0]) || null;
  MB.accountChip = () => {
    if (!on() || (!user && !A.n)) return "";
    const pr = firstPromo();
    return '<a class="acc-chip glass" href="#/account">' + (user ? photo() : "") + "<span><b>" + (user ? "Salut " + t(user.first_name || user.username || "toi") : "Mes commandes") + "</b><small>" +
      (!ready ? "…" : pr ? "-" + pr.pct + " % sur ta 1re commande" + MB.promoVia(pr) : A.n ? nb(A.n) : "Mon compte") + "</small></span><em>›</em></a>";
  };

  MB.PAGES.account = (el) => {
    if (!on()) { MB.go("#/home"); return; }
    const pr = firstPromo(), D = (x) => new Date(x).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    el.innerHTML = '<button class="back glass" id="acBk">' + MB.ICON.back + "Accueil</button>" +
      '<div class="acc-top">' + (user ? photo() : "") + '<div><h1 class="page-title">' + (user ? t(((user.first_name || "") + " " + (user.last_name || "")).trim() || "Mon compte") : "Mon compte") + "</h1>" + (user && user.username ? '<p class="muted">@' + esc(user.username) + "</p>" : "") + "</div></div>" +
      (pr ? '<div class="acc-first"><b>-' + pr.pct + " %</b><span>sur ta première commande" + t(MB.promoVia(pr)) + (pr.min > 0 ? ", dès " + MB.money(MB.cents(pr.min)) : "") + ". Appliqué tout seul dans le panier.</span></div>" : "") +
      '<div class="acc-stats"><div class="glass"><b>' + A.n + "</b><span>" + (A.n > 1 ? "commandes" : "commande") + '</span></div><div class="glass"><b>' + MB.money(A.s) + "</b><span>au total</span></div></div>" +
      '<div class="sec-h"><h2>Mes commandes</h2></div>' +
      (!ready ? '<p class="muted">Chargement…</p>' : A.list.length ? A.list.map((o, i) => '<div class="acc-o glass"><div class="acc-oh"><b>' + D(o.t) + "</b><strong>" + MB.money(o.c) + "</strong></div><ul>" +
        o.l.map((x) => "<li>" + t(x[3]) + " <span>" + esc(x[4]) + (x[2] > 1 ? " × " + esc(x[2]) : "") + "</span></li>").join("") + '</ul><div class="acc-of"><small class="muted">' + t(o.s + (o.z ? " · " + o.z : "")) + '</small><button class="btn sm" data-re="' + i + '">Recommander</button></div></div>').join("") +
        '<button class="acc-del" id="acDel">Effacer mon historique</button>' : '<div class="empty glass"><b>Aucune commande</b><p>Tes commandes apparaîtront ici.</p><a class="btn sm" href="#/catalog">Voir le catalogue</a></div>') +
      '<p class="hint">Commandes envoyées depuis cette boutique. ' + (cloud ? "Gardées sur ton compte Telegram." : "Gardées sur cet appareil.") + "</p>";
    $("#acBk", el).onclick = () => MB.go("#/home", "back");
    $$("[data-re]", el).forEach((b) => (b.onclick = () => {
      const o = A.list[+b.dataset.re], L = o.l.filter((x) => { const p = MB.product(x[0]), f = p && p.formats.find((y) => y.id === x[1]); return f && MB.isAvail(p, f); });
      if (!L.length) { MB.toast("Ces produits ne sont plus disponibles"); return; }
      const c = MB.cart(); c.lines = L.map((x) => ({ pid: x[0], formatId: x[1], qty: x[2] })); if (MB.service(o.sid)) { c.serviceId = o.sid; c.zoneId = o.zid; }
      MB.saveCart(c); if (L.length < o.l.length) MB.toast("Certains produits ne sont plus disponibles"); MB.go("#/cart");
    }));
    const del = $("#acDel", el);
    // Deux appuis pour effacer. La remise de bienvenue reste utilisée.
    if (del) del.onclick = () => {
      if (!del.dataset.ok) { del.dataset.ok = 1; del.textContent = "Appuie encore pour tout effacer"; return; }
      const ids = A.list.map((o) => "o_" + o.id); A = Object.assign(vide(), { used: true, z: Date.now() }); local();
      if (cloud) Promise.all([call("removeItems", ids), call("setItem", "meta", meta())]).catch(() => {});
      MB.rerender(); MB.toast("Historique effacé");
    };
  };
  MB.accountLoad = load;
})();
