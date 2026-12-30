/* Admin : connexion, structure, onglets 1 à 3 */
(function () {
  const { esc, t, $, $$, PAGES } = MB;
  let firstTab = "shop"; try { const tb = sessionStorage.getItem("mb_admin_tab"); if (tb) { firstTab = tb; sessionStorage.removeItem("mb_admin_tab"); } } catch (e) {}
  const A = (MB.A = { tab: firstTab, edit: null });
  const TABS = [
    ["shop", "🏪", "Boutique"], ["services", "🛵", "Services"], ["socials", "🔗", "Réseaux"], ["theme", "🎨", "Thème"],
    ["cats", "🏷️", "Catégories"], ["products", "📦", "Produits"], ["promos", "🏷️", "Promos"], ["reviews", "⭐", "Avis"], ["contact", "📞", "Contact"], ["publish", "🚀", "Publier"]
  ];
  A.ICONS = {
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
  };

  /* ---------- Helpers ---------- */
  A.commit = (opts) => {
    MB.save(); MB.applyTheme();
    document.title = MB.cfg.shop.name;
    A.banner();
    if (opts && opts.panel) A.panel();
  };
  A.field = (label, inner, help) => '<label class="field"><span>' + esc(label) + "</span>" + inner + "</label>" + (help ? '<p class="help">' + help + "</p>" : "");
  A.inp = (k, val, attrs) => '<input class="inp" data-k="' + k + '" value="' + esc(val == null ? "" : val) + '" ' + (attrs || "") + ">";
  A.area = (k, val, attrs) => '<textarea class="inp" data-k="' + k + '" ' + (attrs || "") + ">" + esc(val || "") + "</textarea>";
  A.tgl = (k, on, label) => '<label class="tgl" title="' + esc(label || "") + '"><input type="checkbox" data-k="' + k + '"' + (on ? " checked" : "") + ' aria-label="' + esc(label || "Activer") + '"><span></span></label>';
  A.range = (k, val, min, max, step, unit) => '<div class="rng"><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '" data-unit="' + (unit || "") + '"><output>' + val + (unit || "") + "</output></div>";
  A.mini = (act, icon, label, dis) => '<button class="mini' + (act === "del" ? " x" : "") + '" data-act="' + act + '" aria-label="' + esc(label) + '"' + (dis ? " disabled" : "") + ">" + icon + "</button>";
  // Accès à un chemin type "services.0.label"
  A.get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), MB.cfg);
  A.set = (path, v) => {
    const ks = path.split("."); const last = ks.pop();
    const o = ks.reduce((o, k) => o[k], MB.cfg); o[last] = v;
  };
  // Liaison automatique des champs [data-k]
  A.bind = (root, after) => {
    $$("[data-k]", root).forEach((el) => {
      const ev = el.type === "checkbox" || el.tagName === "SELECT" || el.type === "color" ? "change" : "input";
      const handler = () => {
        let v = el.type === "checkbox" ? el.checked : el.value;
        if (el.type === "range" || el.type === "number" || el.dataset.num) v = el.value === "" ? (el.dataset.nullable ? null : 0) : Number(String(el.value).replace(",", "."));
        if (el.type === "range") { const o = el.parentNode.querySelector("output"); if (o) o.textContent = el.value + (el.dataset.unit || ""); }
        A.set(el.dataset.k, v);
        A.commit();
        if (after) after(el, v);
      };
      el.addEventListener(ev, handler);
      if (el.type === "color") el.addEventListener("input", handler);
    });
  };
  // Bouton d'upload ; cb(ref) reçoit la référence media:<id>
  A.upload = (label, accept, cls) => '<label class="btn sm ' + (cls || "ghost") + '">' + esc(label) + '<input type="file" accept="' + accept + '" hidden></label>';
  A.onUpload = (root, sel, opts, cb) => {
    const inp = $(sel + " input[type=file]", root) || $(sel, root);
    if (!inp) return;
    inp.addEventListener("change", async () => {
      const files = Array.from(inp.files || []); inp.value = "";
      for (const f of files) {
        try {
          let blob = await MB.processFile(f, Object.assign({ bigVideo: true }, typeof opts === "function" ? opts() : opts));
          if (/^video\//.test(blob.type || "")) {
            const info = await MB.videoInfo(blob);
            if (!info) throw new Error("Vidéo illisible sur ce navigateur. Essaie depuis l'iPhone (Safari) ou un Chrome à jour.");
            if (info && info.dur > 180) throw new Error("Vidéo trop longue : 3 minutes maximum.");
            if (MB.needsCompress(blob, info)) { blob = await A.compressDialog(blob, info); if (!blob) continue; }
          }
          const ref = await MB.putMedia(blob);
          await cb(ref, blob);
        } catch (e) { MB.toast(e.message || "Échec de l'import"); }
      }
    });
  };
  /* Compression d'une vidéo lourde (4K iPhone…) en 1080p, avec barre de progression */
  A.compressDialog = (file, info) => new Promise((done) => {
    const mo = (n) => (n / 1048576).toFixed(n > 104857600 ? 0 : 1).replace(".", ",") + " Mo";
    const dur = info && info.dur ? info.dur : 0, dtxt = dur ? Math.floor(dur / 60) + " min " + String(Math.round(dur % 60)).padStart(2, "0") : "";
    const est = dur ? (MB.VIDEO_BPS + 128000) * dur / 8 : 0;
    const back = document.createElement("div"); back.className = "pp-back";
    back.innerHTML = '<div class="pp glass" role="dialog" aria-modal="true" aria-labelledby="vcT"><h3 id="vcT">Compresser la vidéo</h3>' +
      '<p class="help">Vidéo de <b>' + mo(file.size) + "</b>" + (info ? " (" + info.w + "×" + info.h + (dtxt ? ", " + dtxt : "") + ")" : "") + ". On la convertit en 1080p pour qu'elle se charge vite chez tes clients" + (est ? " : environ <b>" + mo(est) + "</b>" : "") + ".</p>" +
      '<label class="vc-snd"><input type="checkbox" checked> Garder le son <span class="muted small">(la vidéo démarre toujours sans son chez le client)</span></label>' +
      '<div class="vc-prog" hidden><div class="vc-bar"><i></i></div><div class="vc-txt">Compression… 0 %</div><p class="help">Garde cette page ouverte' + (dtxt ? " : ça prend environ " + dtxt : "") + ".</p></div>" +
      '<div class="stack"><button class="btn block" data-a="go">Compresser</button><button class="btn block ghost" data-a="no">Annuler</button></div></div>';
    document.body.appendChild(back);
    let ctl = null;
    const close = (r) => { back.remove(); done(r); };
    back.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "no") { if (ctl) ctl.abort(); return close(null); }
      if (ctl) return;
      if (!MB.canCompress()) { MB.toast("Ce navigateur ne sait pas compresser les vidéos : utilise Safari (iPhone) ou Chrome à jour."); return close(null); }
      ctl = new AbortController(); b.style.display = "none"; $(".vc-snd", back).style.display = "none"; $(".vc-prog", back).hidden = false;
      const bar = $(".vc-bar i", back), txt = $(".vc-txt", back);
      MB.compressVideo(file, { audio: $(".vc-snd input", back).checked, signal: ctl.signal, onProgress: (k) => { bar.style.width = k * 100 + "%"; txt.textContent = "Compression… " + Math.round(k * 100) + " %"; } })
        .then((out) => { MB.toast("Vidéo compressée : " + mo(out.size)); close(out); })
        .catch((err) => { if (back.isConnected) { MB.toast(err.message || "Compression impossible"); close(null); } });
    });
  });
  A.IMG = "image/png,image/jpeg,image/webp,image/gif";
  A.MEDIA = "image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime";

  /* Boîte de dialogue (admin) */
  A.ask = (title, text, buttons, extraHtml) => new Promise((res) => {
    const back = document.createElement("div");
    back.className = "dlg-back";
    back.innerHTML = '<div class="dlg glass" role="dialog" aria-modal="true"><h3>' + t(title) + "</h3>" + (text ? "<p>" + t(text) + "</p>" : "") + (extraHtml || "") +
      '<div class="stack">' + buttons.map((b, i) => '<button class="btn block ' + (b.cls || "") + '" data-i="' + i + '">' + esc(b.label) + "</button>").join("") + "</div></div>";
    document.body.appendChild(back);
    if (MB.studio && MB.studio()) {
      back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
      back.firstElementChild.animate([{ transform: "scale(.92) translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }], MB.springs().pop);
    }
    const close = (v) => { back.remove(); res(v); };
    back.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]");
      if (b) { const bt = buttons[+b.dataset.i]; close(bt.value === undefined ? true : typeof bt.value === "function" ? bt.value(back) : bt.value); }
      else if (e.target === back) close(null);
    });
    const f = $("button", back); if (f) f.focus();
  });
  A.confirm = (title, text, okLabel) => A.ask(title, text, [{ label: okLabel || "Confirmer", cls: "danger", value: true }, { label: "Annuler", cls: "ghost", value: false }]);

  /* ---------- Page ---------- */
  A.logged = () => sessionStorage.getItem("mb_admin_ok") === "1";
  PAGES.admin = (el) => {
    el.classList.add("admin");
    A.root = el;
    if (!A.logged()) return login(el);
    // Retour à l'admin depuis la boutique : l'adresse reste dans la session du vendeur seulement
    try { sessionStorage.setItem("mb_admin_url", location.href.split("#")[0]); } catch (e) {}
    el.innerHTML = '<header class="adm-head"><div class="logo-wrap">' + MB.logoHtml(56) + '</div><h1>Espace vendeur</h1><p>' + t(MB.cfg.shop.name) + '</p>' +
      '<div class="adm-top"><a class="btn sm ghost" href="index.html">Voir la boutique</a><button class="btn sm ghost" id="out">Se déconnecter</button><button class="btn sm" id="tuneGo">✦ Personnaliser la boutique</button></div></header>' +
      '<div id="banner"></div>' +
      MB.hsWrap(TABS.map((x) => '<button class="chip' + (A.tab === x[0] ? " on" : "") + '" data-tab="' + x[0] + '">' + t(x[1]) + " " + x[2] + "</button>").join(""), "tabs") +
      '<div class="panel" id="panel"></div>';
    $("#tuneGo", el).onclick = A.goTune;
    $("#out", el).onclick = () => { sessionStorage.removeItem("mb_admin_ok"); try { sessionStorage.removeItem("mb_admin_url"); } catch (e) {} MB.rerender(); };
    $$(".tabs .chip", el).forEach((b) => b.addEventListener("click", () => {
      A.tab = b.dataset.tab; A.edit = null;
      MB.select($(".tabs .hs", el), b);
      A.banner(); A.panel(); if (A.firstTime()) $("#panel", el).scrollIntoView({ block: "start" }); else window.scrollTo({ top: 0 });
    }));
    MB.hscroll($(".hs-wrap", el));
    requestAnimationFrame(() => MB.liquid($(".tabs .hs", el), false));
    A.banner(); A.panel();
  };
  // Ouvre la boutique directement sur la personnalisation étape par étape (js/tune.js)
  A.goTune = () => { MB.save(); try { sessionStorage.setItem("mb_tune_offer", "start"); sessionStorage.setItem("mb_admin_url", location.href.split("#")[0]); } catch (e) {} location.href = "index.html"; };
  // À régler avant la première publication : une mise en ligne coûte des crédits à l'hébergeur, autant n'en faire qu'une.
  // must : manque signalé à chaque publication, pas seulement la première.
  A.todo = () => {
    const c = MB.cfg, s = c.shop, pub = MB.published || {}, chg = (k) => MB.hash(c[k]) !== MB.hash(pub[k]);
    let tuned = false, seen = ""; try { tuned = !!localStorage.getItem("mb_tuned"); seen = localStorage.getItem("mb_seen") || ""; } catch (e) {}
    const vu = (k) => chg(k) || seen.includes(k); // les réglages de base peuvent convenir : ouvrir suffit
    return [
      { tab: "shop", n: "Nom de ta boutique", h: "Remplace « " + s.name + " » par ton nom", ok: s.name !== (pub.shop || {}).name },
      { tab: "contact", n: "Contact qui reçoit les commandes", h: "Mets ton lien, par exemple @ton_pseudo", ok: !!MB.orderLink(), must: true },
      { tab: "shop", to: "#tgcard", n: s.tgOnly ? "Uniquement dans Telegram : le nom de ton bot" : "Uniquement dans Telegram : désactivé", h: "Écris @ton_bot", ok: !s.tgOnly || s.tgBtn === false || !!MB.tgLink(s.tgLink), must: true },
      { tab: "services", n: "Livraison, zones et frais", h: "Ouvre et vérifie", ok: vu("services") },
      { tab: "products", n: "Tes produits et tes prix", h: "Remplace les produits d'exemple", ok: chg("products") },
      { tab: "theme", n: "Le style de la boutique", h: "Ouvre et choisis", ok: vu("theme") },
      { tune: true, n: "Personnaliser en direct, étape par étape", h: "Fais les étapes, puis Sauvegarder", ok: tuned }
    ];
  };
  A.firstTime = () => !A.lastRel();
  const todoHtml = () => {
    const L = A.todo(), left = L.filter((x) => !x.ok).length;
    return '<div class="card glass todo"><h3>À faire avant de publier <span class="sp">' + (L.length - left) + "/" + L.length + "</span></h3>" +
      '<p class="help">Tout est gardé sur cet appareil. Règle tout, puis publie <b>une seule fois</b> : chaque mise en ligne coûte des crédits Netlify.</p>' +
      (MB.cfg.shop.tgOnly ? '<p class="help">Pour voir ta boutique ici : « Voir la boutique ». Une fois en ligne, regarde-la <b>sur ton téléphone, depuis ton bot</b> : sur ordinateur, elle est bloquée.</p>' : "") +
      L.map((x, i) => '<button data-todo="' + i + '" class="' + (x.ok ? "ok" : "") + '"><i>' + (x.ok ? "✓" : "") + "</i><span>" + esc(x.n) + (x.ok ? "" : "<small>" + esc(x.h) + "</small>") + "</span><em>›</em></button>").join("") +
      '<button class="btn block' + (left ? " ghost" : "") + '" id="goPub" style="margin-top:12px">' + (left ? "Publier" : "Tout est prêt : publier") + "</button></div>";
  };
  A.banner = () => {
    const b = A.root && $("#banner", A.root); if (!b) return;
    if (A.firstTime()) b.innerHTML = A.tab === "publish" ? "" : todoHtml();
    else if (MB.dirty()) b.innerHTML = '<div class="admin-banner">' + t("⚠️") + " Modifications non publiées : les visiteurs voient encore l'ancienne version.<button id=\"goPub\">Publier</button></div>";
    else b.innerHTML = '<div class="admin-banner ok">' + t("✅") + " Tout est publié : les visiteurs voient cette version.</div>";
    $$("[data-todo]", b).forEach((x) => (x.onclick = () => {
      const it = A.todo()[+x.dataset.todo]; if (it.tune) return A.goTune();
      try { localStorage.setItem("mb_seen", (localStorage.getItem("mb_seen") || "") + " " + it.tab); } catch (e) {}
      A.tab = it.tab; A.edit = null; MB.rerender(); const p = (it.to && $(it.to, A.root)) || $("#panel", A.root); if (p) p.scrollIntoView({ block: "start" });
    }));
    const g = $("#goPub", b);
    if (g) g.onclick = () => { A.tab = "publish"; A.edit = null; MB.rerender(); const k = $("#pub", A.root); if (k) k.scrollIntoView({ block: "center" }); }; // droit sur le bouton Publier
  };
  A.panel = () => {
    const p = $("#panel", A.root); if (!p) return;
    p.innerHTML = "";
    A.P[A.tab](p);
    A.seg(p);
  };
  A.P = {};
  // Bulles de verre sur tous les groupes de boutons « .seg » du panneau
  A.seg = (root) => {
    $$(".seg", root).forEach((g) => {
      requestAnimationFrame(() => MB.liquid(g, false));
      if (g._lq) return; g._lq = 1;
      g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.parentNode === g && !b.classList.contains("on")) MB.select(g, b); }, true);
    });
  };

  function login(el) {
    const isDefault = MB.isDemoPw();
    el.innerHTML = '<form class="login glass" id="lf"><div class="lock">' + t("🔐") + '</div><h1 class="page-title" style="margin:0;justify-content:center">Espace vendeur</h1>' +
      '<p class="muted small">Gère ta boutique : produits, prix, thème, avis.</p>' +
      '<input class="inp" type="password" id="pw" placeholder="Mot de passe" autocomplete="current-password" aria-label="Mot de passe">' +
      '<button class="btn block" type="submit">Se connecter</button>' +
      (isDefault ? '<p class="hintpw">Mot de passe de démo : <b>lunari-demo</b>. Change-le dans l\'onglet Contact.</p>' : "") + "</form>";
    $("#lf", el).onsubmit = (e) => {
      e.preventDefault();
      const v = $("#pw", el).value;
      if (!MB.checkPw(v)) { const f = $("#lf", el); f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); MB.toast("Mot de passe incorrect"); return; }
      sessionStorage.setItem("mb_admin_ok", "1");
      if (!MB.isSeller()) { MB.setSeller(true); }
      if (!localStorage.getItem("mb_shop_config")) MB.save();
      MB.rerender();
    };
    setTimeout(() => { const p = $("#pw", el); if (p && matchMedia("(hover: hover)").matches) p.focus(); }, 50);
  }

  /* ---------- Onglet 1 : Boutique ---------- */
  A.logoMode = "fit";
  const SECN = { banner: "🏷️ Bannière promo", services: "🛵 Modes de réception", featured: "⭐ Coups de cœur", reviews: "💬 Avis qui défilent", socials: "🔗 Réseaux" };
  A.P.shop = (p) => {
    const s = MB.cfg.shop;
    const tgBtn = s.tgBtn !== false;
    const D = ["L", "M", "M", "J", "V", "S", "D"], order = [1, 2, 3, 4, 5, 6, 0];
    p.innerHTML =
      '<div class="card glass"><h3>Identité</h3>' + A.field("Nom de la boutique", A.inp("shop.name", s.name, 'maxlength="40"')) +
      A.field("Accroche", A.area("shop.tagline", s.tagline, 'maxlength="160"')) + "</div>" +
      '<div class="card glass" id="tgcard" style="scroll-margin-top:12px"><h3>Uniquement dans Telegram <span class="sp">' + A.tgl("shop.tgOnly", !!s.tgOnly, "Ouvrir uniquement dans Telegram") + "</span></h3>" +
      '<p class="help">Si quelqu\'un ouvre ton lien dans Chrome ou Safari, il voit seulement que la boutique s\'ouvre dans Telegram. Toi, tu la vois avec « Voir la boutique ». Quelqu\'un qui sait lire le code d\'un site peut quand même passer : ne mets rien de confidentiel dans la boutique.</p>' +
      '<div class="row" style="justify-content:space-between"><span>Bouton vers mon bot</span>' + A.tgl("shop.tgBtn", tgBtn, "Afficher un bouton vers mon bot") + "</div>" +
      '<p class="help" style="margin-top:10px">' + (tgBtn ? "La page de blocage propose « Ouvrir dans Telegram »." : "Coupé : la page de blocage ne montre pas ton bot. Il faut déjà le connaître pour entrer.") + "</p>" +
      (tgBtn ? A.field("Lien de ton bot", A.inp("shop.tgLink", s.tgLink, 'maxlength="120" placeholder="@ton_bot"')) : "") + '<p class="help" id="tgwarn"></p></div>' +
      '<div class="card glass"><h3>Message de commande</h3><p class="help">Le client envoie ce message dans ta conversation : début, liste des produits (nom, quantité, prix), total, mode de réception, puis la fin.</p>' +
      A.field("Début du message", A.inp("shop.orderHello", s.orderHello, 'maxlength="80" placeholder="Yo 👋 je voudrais commander :"')) +
      A.field("Fin du message (optionnel)", A.inp("shop.orderThanks", s.orderThanks, 'maxlength="80" placeholder="Merci le boss 🙏"')) + "</div>" +
      '<div class="card glass"><h3>Logo</h3><div class="logo-prev"><div class="hero" style="padding:16px 0 10px"><div class="logo-wrap" id="lp">' + MB.logoHtml() + '</div><div class="shop-name">' + t(s.name) + "</div></div></div>" +
      A.field("Taille d'affichage", A.range("shop.logoSize", s.logoSize, 40, 160, 1, " px")) +
      '<div class="field"><span>Mise au carré</span><div class="seg" id="lmode"><button data-m="fit" class="' + (A.logoMode === "fit" ? "on" : "") + '">Ajuster (tout le logo)</button><button data-m="fill" class="' + (A.logoMode === "fill" ? "on" : "") + '">Remplir (recadrer)</button></div></div>' +
      '<div class="upl"><span id="lup">' + A.upload(s.logoImg ? "Changer le logo" : "Importer un logo", "image/png,image/jpeg,image/webp,image/gif", "") + "</span>" +
      (s.logoImg ? '<button class="btn sm danger" id="ldel">Supprimer le logo</button>' : "") + "</div>" +
      '<p class="help" style="margin-top:10px">PNG transparent conseillé : la transparence est conservée, aucun fond n\'est ajouté. Sans logo, l\'initiale du nom s\'affiche.</p></div>' +
      A.musicCard() +
      '<div class="card glass"><h3>Horaires</h3><div class="two">' + A.field("Ouverture", A.inp("shop.open", s.open, 'type="time"')) + A.field("Fermeture", A.inp("shop.close", s.close, 'type="time"')) + "</div>" +
      '<p class="help">Fermeture après minuit possible (ex. 18:00 → 02:00). Même heure d\'ouverture et de fermeture = ouvert 24h/24.</p>' +
      '<div class="field"><span>Jours d\'ouverture</span><div class="days">' + order.map((d) => '<label><input type="checkbox" data-day="' + d + '"' + (s.days.includes(d) ? " checked" : "") + '><span>' + D[order.indexOf(d)] + "</span></label>").join("") + "</div></div>" +
      '<p class="muted small" id="stnow"></p></div>' +
      '<div class="card glass"><h3>Fermeture exceptionnelle <span class="sp">' + A.tgl("shop.closed.on", s.closed.on, "Activer la fermeture") + "</span></h3>" +
      '<p class="help">Vacances, rupture générale… Un bandeau s\'affiche sur l\'accueil. La fermeture s\'arrête toute seule le jour du retour.</p>' +
      '<div id="clopts"' + (s.closed.on ? "" : ' style="opacity:.45;pointer-events:none"') + ">" +
      A.field("Date de retour (optionnel)", A.inp("shop.closed.until", s.closed.until, 'type="date"')) +
      A.field("Message (optionnel)", A.inp("shop.closed.text", s.closed.text, 'maxlength="100" placeholder="Vide = « Fermeture exceptionnelle : retour le … »"')) +
      '<div class="row" style="justify-content:space-between"><span>Bloquer les commandes</span>' + A.tgl("shop.closed.block", s.closed.block, "Bloquer les commandes") + "</div></div></div>" +
      '<div class="card glass"><h3>Compte client <span class="sp">' + A.tgl("shop.account", s.account !== false, "Activer le compte client") + "</span></h3>" +
      '<p class="help">Ouvert depuis ton bot Telegram, le client est reconnu sans se connecter : prénom, photo, commandes passées et bouton « Recommander ». Ses commandes restent sur son compte Telegram, tu ne les vois pas ici.</p></div>' +
      '<div class="card glass"><h3>Sections de l\'accueil</h3><p class="help">Change l\'ordre avec les flèches, masque ce que tu ne veux pas.</p>' +
      s.sections.map((x, i) => '<div class="item glass sec-item' + (x.on ? "" : " off") + '" data-si="' + i + '" style="margin:8px 0 0;padding:10px 12px"><div class="item-h"><span class="ttl">' + t(SECN[x.id]) + "</span>" +
        A.tgl("shop.sections." + i + ".on", x.on, "Afficher") + A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === s.sections.length - 1) + "</div></div>").join("") + "</div>";
    $$(".sec-item", p).forEach((it) => it.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const i = +it.dataset.si, j = b.dataset.act === "up" ? i - 1 : i + 1;
      [s.sections[i], s.sections[j]] = [s.sections[j], s.sections[i]]; A.commit({ panel: true });
    }));
    const paintNow = () => { $("#stnow", p).textContent = MB.isOpen(s) ? "En ce moment : ouvert." : "En ce moment : fermé."; };
    const tgWarn = () => { $("#tgwarn", p).textContent = !tgBtn ? "" : s.tgLink && !MB.tgLink(s.tgLink) ? "Ce lien n'est pas bon. Exemple : @ton_bot" : s.tgOnly && !s.tgLink ? "Ajoute le lien de ton bot, sinon il n'y aura pas de bouton pour ouvrir Telegram." : ""; };
    paintNow(); tgWarn();
    A.bind(p, (el) => {
      tgWarn();
      if (el.dataset.k === "shop.tgBtn") { if (!s.tgBtn) s.tgLink = ""; A.commit({ panel: true }); return; } // coupé : le lien du bot n'est plus dans le site
      if (el.dataset.k === "shop.logoSize" || el.dataset.k === "shop.name") $("#lp", p).innerHTML = MB.logoHtml();
      if (el.dataset.k === "shop.name") $(".logo-prev .shop-name", p).innerHTML = t(s.name);
      if (el.dataset.k === "shop.closed.on") A.panel();
      if (/^shop\.sections\.\d+\.on$/.test(el.dataset.k)) el.closest(".item").classList.toggle("off", !el.checked);
      paintNow();
    });
    $$("[data-day]", p).forEach((c) => c.onchange = () => {
      const d = +c.dataset.day;
      s.days = c.checked ? [...new Set([...s.days, d])].sort() : s.days.filter((x) => x !== d);
      A.commit(); paintNow();
    });
    $$("#lmode button", p).forEach((b) => b.onclick = () => { A.logoMode = b.dataset.m; $$("#lmode button", p).forEach((x) => x.classList.toggle("on", x === b)); });
    A.onUpload(p, "#lup", () => ({ square: A.logoMode, maxW: 400 }), async (ref) => {
      const old = s.logoImg; s.logoImg = ref; A.commit({ panel: true }); if (old) await MB.delMedia(old);
    });
    A.bindMusic(p);
    const ld = $("#ldel", p);
    if (ld) ld.onclick = async () => { const old = s.logoImg; s.logoImg = null; A.commit({ panel: true }); await MB.delMedia(old); };
  };

  /* ---------- Onglet 2 : Services & paiements ---------- */
  A.cleanGroups = () => {
    const gs = MB.allGroups();
    MB.cfg.products.forEach((p) => p.formats.forEach((f) => {
      Object.keys(f.prices).forEach((k) => { if (!gs.includes(k)) delete f.prices[k]; });
      gs.forEach((g) => { if (f.prices[g] == null) f.prices[g] = Object.values(f.prices)[0] || 0; });
    }));
  };
  A.P.services = (p) => {
    const sv = MB.cfg.services;
    p.innerHTML = '<div class="addbar"><button class="btn block" id="addSvc">+ Ajouter un service</button></div>' +
      sv.map((s, i) => {
        const others = MB.allGroups().filter((g) => sv.some((x) => x !== s && x.priceGroup === g));
        const own = !sv.some((x) => x !== s && x.priceGroup === s.priceGroup);
        const ic = s.icon && s.icon.startsWith("media:");
        return '<div class="item glass' + (s.enabled ? "" : " off") + '" data-i="' + i + '"><div class="item-h"><span style="font-size:20px">' + MB.svcIcon(s) + '</span><span class="ttl">' + t(s.label) + "</span>" +
          A.tgl("services." + i + ".enabled", s.enabled, "Activer") + A.mini("del", A.ICONS.x, "Supprimer") + "</div>" +
          '<div style="margin-top:12px"><div class="two">' + A.field("Nom", A.inp("services." + i + ".label", s.label, 'maxlength="30"')) +
          '<div class="field"><span>Icône</span><div class="row">' + (ic ? '<img class="upl thumbp" style="width:44px;height:44px;border-radius:12px;object-fit:contain" src="' + esc(MB.mediaUrl(s.icon)) + '" alt=""><button class="btn sm ghost" data-act="icdel">Émoji</button>' : '<input class="inp" data-k="services.' + i + '.icon" value="' + esc(s.icon) + '" maxlength="8" style="width:64px;text-align:center" aria-label="Émoji">') +
          '<span data-icup>' + A.upload("Image", A.IMG) + "</span></div></div></div>" +
          A.field("Transporteur ou lieu", A.inp("services." + i + ".carrier", s.carrier, 'placeholder="Ex. Coursier, La Poste"')) +
          A.field("Zones ou points de RDV", A.inp("services." + i + ".place", s.place)) +
          A.field("Note", A.inp("services." + i + ".note", s.note, 'placeholder="Ex. 30 min chrono"')) +
          '<div class="two"><label class="field"><span>Prix</span><select class="inp" data-act="group"><option value="__own"' + (own ? " selected" : "") + ">Prix propre</option>" +
          others.map((g) => '<option value="' + esc(g) + '"' + (!own && s.priceGroup === g ? " selected" : "") + ">Même prix que " + esc(sv.filter((x) => x !== s && x.priceGroup === g).map((x) => x.label).join(" / ")) + "</option>").join("") + "</select></label>" +
          A.field(s.zones.length ? "Frais (remplacés par les zones)" : "Frais par commande (€)", '<input class="inp" type="number" min="0" step="0.5" inputmode="decimal" data-num="1" data-k="services.' + i + '.fee" value="' + (s.fee || 0) + '"' + (s.zones.length ? " disabled" : "") + ">") + "</div>" +
          A.field("Commande minimum (€) · 0 = aucun", '<input class="inp" type="number" min="0" step="1" inputmode="decimal" data-num="1" data-k="services.' + i + '.minOrder" value="' + (s.minOrder || 0) + '">') +
          '<details class="more"' + (s.zones.length ? " open" : "") + '><summary>Zones de livraison (' + s.zones.length + ") ▾</summary>" +
          '<p class="help" style="margin:8px 2px 10px">Le client choisit sa zone ; le frais de la zone remplace le frais du service. Aucune zone = frais unique.</p>' +
          s.zones.map((z, j) => '<div class="row zrow" style="margin-bottom:8px"><input class="inp grow" data-k="services.' + i + ".zones." + j + '.name" value="' + esc(z.name) + '" maxlength="40" placeholder="Nom de la zone" aria-label="Zone">' +
            '<input class="inp" type="number" min="0" step="0.5" inputmode="decimal" data-num="1" data-k="services.' + i + ".zones." + j + '.fee" value="' + z.fee + '" style="width:84px" aria-label="Frais (€)">' +
            '<button class="mini x" data-act="zdel" data-z="' + j + '" aria-label="Supprimer la zone">' + A.ICONS.x + "</button></div>").join("") +
          '<button class="btn sm ghost" data-act="zadd">+ Ajouter une zone</button></details>' +
          '<div class="btns">' + A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === sv.length - 1) + "</div></div></div>";
      }).join("") +
      '<div class="card glass"><h3>' + t("💳") + ' Paiements acceptés</h3><p class="help">Affiché sur la page Contact. Écris librement : espèces, virement, crypto…</p>' + A.area("paiements", MB.cfg.paiements, 'maxlength="300"') + "</div>" +
      '<p class="help">Le prix de chaque format se règle par groupe dans l\'onglet Produits. Les frais s\'ajoutent une seule fois par commande, quand ce mode est choisi.</p>';
    A.bind(p, (el, v) => {
      const m = el.dataset.k.match(/^services\.(\d+)\.enabled$/);
      if (m && !v && !MB.activeServices().length) { sv[+m[1]].enabled = true; el.checked = true; A.commit(); MB.toast("Il faut au moins un service actif"); return; }
      if (m) el.closest(".item").classList.toggle("off", !v);
      if (/\.label$/.test(el.dataset.k)) $(".ttl", el.closest(".item")).innerHTML = t(v);
    });
    p.insertAdjacentHTML("beforeend", '<button class="btn block ghost" id="addSvc2" style="margin-top:12px">+ Ajouter un service</button>');
    $("#addSvc2", p).onclick = () => $("#addSvc", p).click();
    $("#addSvc", p).onclick = () => {
      const id = MB.uid("s");
      const base = sv.find((s) => s.id === "livraison") || sv[0];
      MB.cfg.products.forEach((pr) => pr.formats.forEach((f) => { f.prices[id] = f.prices[base.priceGroup] != null ? f.prices[base.priceGroup] : 0; }));
      sv.unshift({ id, label: "Nouveau service", icon: "📍", enabled: true, priceGroup: id, fee: 0, carrier: "", place: "", note: "", minOrder: 0, zones: [] });
      A.commit({ panel: true });
      MB.toast("Service ajouté en haut de la liste");
    };
    $$(".item", p).forEach((it) => {
      const i = +it.dataset.i, s = sv[i];
      it.addEventListener("click", async (e) => {
        const b = e.target.closest("[data-act]"); if (!b || b.tagName === "SELECT") return;
        const a = b.dataset.act;
        if (a === "del") {
          if (sv.length === 1 || (s.enabled && MB.activeServices().length === 1)) { MB.toast("Il faut garder au moins un service actif"); return; }
          if (!(await A.confirm("Supprimer « " + s.label + " » ?", "Ce mode de réception disparaîtra de la boutique.", "Supprimer"))) return;
          sv.splice(i, 1); if (s.icon && s.icon.startsWith("media:")) MB.delMedia(s.icon);
          A.cleanGroups(); A.commit({ panel: true });
        }
        if (a === "up" || a === "down") { const j = a === "up" ? i - 1 : i + 1; [sv[i], sv[j]] = [sv[j], sv[i]]; A.commit({ panel: true }); }
        if (a === "icdel") { const old = s.icon; s.icon = "📍"; A.commit({ panel: true }); MB.delMedia(old); }
        if (a === "zadd") { s.zones.push({ id: MB.uid("z"), name: "", fee: Number(s.fee) || 0 }); A.commit({ panel: true }); }
        if (a === "zdel") { s.zones.splice(+b.dataset.z, 1); A.commit({ panel: true }); }
      });
      $("[data-act=group]", it).addEventListener("change", (e) => {
        const v = e.target.value, oldG = s.priceGroup;
        if (v === "__own") {
          let g = s.id; if (sv.some((x) => x !== s && x.priceGroup === g)) g = MB.uid("g");
          MB.cfg.products.forEach((pr) => pr.formats.forEach((f) => { f.prices[g] = f.prices[oldG] != null ? f.prices[oldG] : 0; }));
          s.priceGroup = g;
        } else s.priceGroup = v;
        A.cleanGroups(); A.commit({ panel: true });
      });
      A.onUpload(it, "[data-icup]", { square: "fit", maxW: 128 }, async (ref) => { const old = s.icon; s.icon = ref; A.commit({ panel: true }); if (old && old.startsWith("media:")) MB.delMedia(old); });
    });
  };

  /* ---------- Onglet 3 : Réseaux ---------- */
  A.P.socials = (p) => {
    const so = MB.cfg.socials, LIB = window.SOCIAL_ICONS;
    p.innerHTML = '<div class="addbar"><button class="btn block" id="addSo">+ Ajouter un réseau</button></div>' +
      '<p class="help" style="margin:0 2px 12px">Seuls les réseaux activés et avec un lien s\'affichent dans la boutique.</p>' +
      so.map((s, i) => {
        const c = MB.socialColor(s), up = s.icon && s.icon.startsWith("media:");
        return '<div class="item glass' + (s.enabled ? "" : " off") + '" data-i="' + i + '"><div class="item-h"><span class="soc soc-prev" style="color:' + esc(c) + ";border-color:" + MB.rgba(c, 0.35) + ";background:" + MB.rgba(c, 0.12) + '">' + MB.socialIcon(s) + '</span><span class="ttl">' + t(s.label) + "</span>" +
          A.tgl("socials." + i + ".enabled", s.enabled, "Afficher") + A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === so.length - 1) + A.mini("del", A.ICONS.x, "Supprimer") + "</div>" +
          '<div style="margin-top:12px">' + '<div class="two">' + A.field("Nom", A.inp("socials." + i + ".label", s.label, 'maxlength="30"')) +
          '<div class="field"><span>Couleur</span><div class="row"><input type="color" data-k="socials.' + i + '.color" value="' + esc(c) + '" aria-label="Couleur"><button class="btn sm ghost" data-act="rc"' + (s.color ? "" : " disabled") + ">Couleur d'origine</button></div></div></div>" +
          A.field("Lien", A.inp("socials." + i + ".url", s.url, 'type="url" inputmode="url" placeholder="https://…"')) +
          '<details class="more"><summary>Changer l\'icône ▾</summary><div class="icgrid">' + Object.keys(LIB).map((k) => {
            const ss = { icon: k }; return '<button data-ic="' + k + '" class="' + (s.icon === k ? "on" : "") + '" title="' + esc(LIB[k].label) + '" style="color:' + LIB[k].color + '">' + MB.socialIcon(ss) + "</button>";
          }).join("") + '</div><div class="upl" style="margin-top:10px"><span data-soup>' + A.upload(up ? "Changer le logo importé" : "Importer un logo", A.IMG) + "</span>" +
          '<span class="help" style="margin:0">Logo importé : la couleur ne s\'applique qu\'au contour.</span></div></details></div></div>';
      }).join("");
    A.bind(p, (el, v) => {
      const it = el.closest(".item");
      if (/\.enabled$/.test(el.dataset.k)) it.classList.toggle("off", !v);
      if (/\.label$/.test(el.dataset.k)) $(".ttl", it).innerHTML = t(v);
      if (/\.color$/.test(el.dataset.k)) {
        const pv = $(".soc-prev", it); pv.style.color = v; pv.style.borderColor = MB.rgba(v, 0.35); pv.style.background = MB.rgba(v, 0.12);
        $("[data-act=rc]", it).disabled = false;
      }
      if (/\.url$/.test(el.dataset.k) && v && !MB.safeUrl(v)) MB.toast("Le lien doit commencer par https://, mailto: ou tel:");
    });
    $("#addSo", p).onclick = () => { so.push({ id: MB.uid("so"), label: "Nouveau réseau", icon: "link", url: "", enabled: true, color: null }); A.commit({ panel: true }); window.scrollTo({ top: document.body.scrollHeight }); };
    $$(".item", p).forEach((it) => {
      const i = +it.dataset.i, s = so[i];
      it.addEventListener("click", async (e) => {
        const ic = e.target.closest("[data-ic]");
        if (ic) {
          const old = s.icon; s.icon = ic.dataset.ic;
          const lib = window.SOCIAL_ICONS[ic.dataset.ic];
          if (/^(Nouveau réseau|Lien)$/.test(s.label)) s.label = lib.label;
          A.commit({ panel: true }); if (old && old.startsWith("media:")) MB.delMedia(old); return;
        }
        const b = e.target.closest("[data-act]"); if (!b) return;
        const a = b.dataset.act;
        if (a === "rc") { s.color = null; A.commit({ panel: true }); }
        if (a === "up" || a === "down") { const j = a === "up" ? i - 1 : i + 1; [so[i], so[j]] = [so[j], so[i]]; A.commit({ panel: true }); }
        if (a === "del") {
          if (!(await A.confirm("Supprimer « " + s.label + " » ?", "", "Supprimer"))) return;
          so.splice(i, 1); if (s.icon && s.icon.startsWith("media:")) MB.delMedia(s.icon); A.commit({ panel: true });
        }
      });
      A.onUpload(it, "[data-soup]", { square: "fit", maxW: 128 }, async (ref) => { const old = s.icon; s.icon = ref; A.commit({ panel: true }); if (old && old.startsWith("media:")) MB.delMedia(old); });
    });
  };
})();
