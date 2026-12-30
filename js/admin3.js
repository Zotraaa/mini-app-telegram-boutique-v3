/* Admin : onglets Avis, Contact, Publier */
(function () {
  const { esc, t, $, $$ } = MB;
  const A = MB.A;
  const LABEL = { ok: "Publié", pending: "En attente", hidden: "Masqué" };

  /* ---------- Onglet 7 : Avis ---------- */
  A.newRev = { stars: 5, image: null, video: null };
  A.P.reviews = (p) => {
    const revs = MB.cfg.reviews;
    const local = MB.myReviews().filter((m) => !revs.some((r) => r.id === m.id));
    const nr = A.newRev;
    const row = (r, i, isLocal) => '<div class="item glass" data-i="' + i + '"' + (isLocal ? " data-local" : "") + '><div class="item-h"><span class="ttl">' + t(r.name) + ' <span class="stars">' + MB.stars(r.stars) + "</span></span>" +
      '<span class="st-pill ' + r.status + '">' + (isLocal ? "Sur cet appareil" : LABEL[r.status]) + "</span></div>" +
      (r.text ? '<p class="small" style="margin:8px 2px 0;color:#dcd6f0">' + t(r.text) + "</p>" : "") +
      (r.image ? '<img src="' + esc(MB.mediaUrl(r.image)) + '" alt="" style="display:block;max-width:100%;max-height:220px;border-radius:12px;margin-top:8px">' : "") +
      (r.video ? '<video src="' + esc(MB.mediaUrl(r.video)) + '" controls muted playsinline preload="metadata" style="display:block;max-width:100%;max-height:260px;border-radius:12px;margin-top:8px"></video>' : "") +
      '<div class="btns">' + (r.status !== "ok" ? '<button class="btn sm" data-act="ok">Publier</button>' : "") +
      (!isLocal && r.status !== "hidden" ? '<button class="btn sm ghost" data-act="hidden">Masquer</button>' : "") +
      '<button class="btn sm danger" data-act="del">Supprimer</button><span class="muted small" style="align-self:center;margin-left:auto">' + esc(r.date) + "</span></div></div>";
    p.innerHTML =
      '<form class="card glass" id="nrf"><h3>Ajouter un avis reçu</h3><p class="help">Reporte un vrai avis reçu par message, sur Google ou ailleurs : en recopiant le texte ou en important une capture ou une vidéo.</p>' +
      '<label class="field"><span>Pseudo</span><input class="inp" id="nrn" maxlength="40" placeholder="Ex. Camille_D"></label>' +
      '<div class="field"><span>Note</span><div class="starpick">' + [1, 2, 3, 4, 5].map((n) => '<button type="button" data-n="' + n + '" class="' + (n <= nr.stars ? "on" : "") + '" aria-label="' + n + ' étoiles">★</button>').join("") + "</div></div>" +
      '<label class="field"><span>Texte (optionnel si image ou vidéo)</span><textarea class="inp" id="nrt" maxlength="800"></textarea></label>' +
      '<div class="field"><span>Image ou vidéo (optionnel)</span><div class="upl">' + (nr.image ? '<img class="thumbp contain" src="' + esc(MB.mediaUrl(nr.image)) + '" alt="">' : nr.video ? '<video class="thumbp" src="' + esc(MB.mediaUrl(nr.video)) + '" muted autoplay loop playsinline></video>' : "") +
      (nr.image || nr.video ? '<button type="button" class="btn sm danger" id="nrdel">Retirer</button>' : '<span id="nrup">' + A.upload("Importer une image ou une vidéo", "image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime") + "</span>") + "</div></div>" +
      '<button class="btn block" type="submit">Ajouter et publier</button>' +
      '<p class="legal">Uniquement de vrais avis reçus : publier de faux avis est interdit en France (pratique commerciale trompeuse).</p></form>' +
      (local.length ? '<h3 class="counter" style="margin-top:6px">Avis écrits sur cet appareil</h3>' + local.map((r, i) => row(r, i, true)).join("") : "") +
      '<p class="counter">' + revs.length + " avis · " + revs.filter((r) => r.status === "ok").length + " publiés · " + revs.filter((r) => r.status === "pending").length + " en attente</p>" +
      revs.map((r, i) => row(r, i, false)).join("");

    const keep = () => ({ n: $("#nrn", p).value, t: $("#nrt", p).value });
    const restore = (k) => { $("#nrn", p).value = k.n; $("#nrt", p).value = k.t; };
    $$(".starpick button", p).forEach((b) => b.onclick = () => { nr.stars = +b.dataset.n; $$(".starpick button", p).forEach((x) => x.classList.toggle("on", +x.dataset.n <= nr.stars)); });
    A.onUpload(p, "#nrup", { maxW: 800 }, async (ref, blob) => { const k = keep(); if (/^video\//.test(blob.type)) nr.video = ref; else nr.image = ref; A.panel(); restore(k); });
    const nd = $("#nrdel", p); if (nd) nd.onclick = () => { const k = keep(); if (nr.image) MB.delMedia(nr.image); if (nr.video) MB.delMedia(nr.video); nr.image = nr.video = null; A.panel(); restore(k); };
    $("#nrf", p).onsubmit = (e) => {
      e.preventDefault();
      const name = $("#nrn", p).value.trim(), text = $("#nrt", p).value.trim();
      if (!name) { MB.toast("Indique le nom de la personne"); return; }
      if (!text && !nr.image && !nr.video) { MB.toast("Ajoute un texte, une image ou une vidéo"); return; }
      revs.unshift({ id: MB.uid("r"), name, stars: nr.stars, text, image: nr.image, video: nr.video, date: new Date().toISOString().slice(0, 10), status: "ok" });
      A.newRev = { stars: 5, image: null, video: null };
      A.commit({ panel: true }); MB.toast("Avis ajouté et publié");
    };
    $$(".item", p).forEach((it) => it.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const i = +it.dataset.i, a = b.dataset.act;
      if (it.hasAttribute("data-local")) {
        const l = MB.myReviews(), r = local[i], li = l.findIndex((x) => x.id === r.id);
        if (a === "ok") { revs.unshift(Object.assign({}, r, { status: "ok" })); }
        if (a === "del") { if (!(await A.confirm("Supprimer cet avis ?", "", "Supprimer"))) return; if (r.image) MB.delMedia(r.image); if (r.video) MB.delMedia(r.video); }
        if (li >= 0) l.splice(li, 1); MB.saveMyReviews(l);
        A.commit({ panel: true }); return;
      }
      const r = revs[i];
      if (a === "del") { if (!(await A.confirm("Supprimer l'avis de " + r.name + " ?", "", "Supprimer"))) return; revs.splice(i, 1); if (r.image) MB.delMedia(r.image); if (r.video) MB.delMedia(r.video); }
      else r.status = a;
      A.commit({ panel: true });
    }));
  };

  /* ---------- Onglet 8 : Contact & sécurité ---------- */
  A.P.contact = (p) => {
    const c = MB.cfg.contact, L = c.links, LIB = window.SOCIAL_ICONS;
    const PICK = ["telegram", "whatsapp", "signal", "snapchat", "instagram", "messenger", "discord", "potato", "email", "phone", "web", "link"];
    // Exemple de lien par réseau, et réseau reconnu d'après le lien collé
    const EX = { telegram: "https://t.me/ton_pseudo", whatsapp: "https://wa.me/33612345678", signal: "https://signal.me/#p/+33612345678", snapchat: "https://www.snapchat.com/add/ton_pseudo", instagram: "https://ig.me/m/ton_pseudo", messenger: "https://m.me/ta_page" };
    const HOST = [["telegram", /^https:\/\/(t|telegram)\.me\//i], ["whatsapp", /^https:\/\/(wa\.me|(api|www)\.whatsapp\.com)\//i], ["signal", /^https:\/\/signal\.me\//i], ["snapchat", /^https:\/\/((www|t)\.)?snapchat\.com\//i], ["instagram", /^https:\/\/(ig\.me|(www\.)?instagram\.com)\//i], ["messenger", /^https:\/\/m\.me\//i]];
    const ordBtn = (l) => {
      const on = l.id === (MB.orderLink() || {}).id;
      return '<button class="btn block sm' + (on ? "" : " ghost") + '" data-ord style="margin-top:12px" aria-pressed="' + on + '">' + (on ? "✓ Les commandes arrivent ici" : "Recevoir les commandes ici") + "</button>" +
        (on ? '<p class="help" style="margin:8px 2px 0">' + (/^(telegram|whatsapp)$/.test(l.icon) ? "Ton client voit sa commande déjà écrite, il appuie sur envoyer." : "La commande est copiée et la conversation s'ouvre : ton client la colle et l'envoie.") + "</p>" : "");
    };
    p.innerHTML =
      '<div class="card glass"><h3>Liens de contact</h3><p class="help">Un bouton par lien sur la page Contact (Telegram, WhatsApp, Signal…). Choisis celui qui reçoit les commandes.</p>' +
      L.map((l, i) => '<div class="item glass" data-i="' + i + '" style="margin:10px 0 0"><div class="item-h"><span class="soc soc-prev" style="color:' + esc(MB.socialColor(l)) + '">' + MB.socialIcon(l) + '</span><span class="ttl">' + t(l.label || "Lien") + "</span>" +
        A.mini("up", A.ICONS.up, "Monter", i === 0) + A.mini("down", A.ICONS.down, "Descendre", i === L.length - 1) + A.mini("del", A.ICONS.x, "Supprimer") + "</div>" +
        '<div style="margin-top:10px">' + A.field("Texte du bouton", A.inp("contact.links." + i + ".label", l.label, 'maxlength="30"')) +
        A.field("Lien", A.inp("contact.links." + i + ".url", l.url, 'type="url" inputmode="url" placeholder="' + (EX[l.icon] || "https://") + '"')) +
        '<div class="icgrid sm">' + PICK.map((k) => '<button data-ic="' + k + '" class="' + (l.icon === k ? "on" : "") + '" title="' + esc(LIB[k].label) + '" style="color:' + LIB[k].color + '">' + MB.socialIcon({ icon: k }) + "</button>").join("") + "</div><div data-ordbox>" + ordBtn(l) + "</div></div></div>").join("") +
      '<button class="btn block ghost" id="addL" style="margin-top:12px">+ Ajouter un lien</button>' +
      "</div>" +
      '<div class="card glass"><h3>Note de contact</h3>' +
      A.field("Texte de la page Contact", A.area("contact.note", c.note, 'maxlength="300"')) + "</div>" +
      '<form class="card glass" id="pwf"><h3>' + MB.deco("🔐") + 'Mot de passe admin</h3><p class="help">Le mot de passe n\'est jamais enregistré en clair : seule son empreinte est stockée. Garde le lien de cette page pour toi. Ne mets jamais de secret (token de bot…) dans la boutique.</p>' +
      '<label class="field"><span>Nouveau mot de passe</span><input class="inp" type="password" id="pw1" autocomplete="new-password" minlength="6"></label>' +
      '<label class="field"><span>Confirmer</span><input class="inp" type="password" id="pw2" autocomplete="new-password"></label>' +
      '<button class="btn block" type="submit">Changer le mot de passe</button></form>';
    // Pendant la saisie : icône et bouton suivent, sans fermer le clavier
    const live = () => $$(".item", p).forEach((it) => {
      const l = L[+it.dataset.i], pv = $(".soc-prev", it);
      pv.style.color = MB.socialColor(l); pv.innerHTML = MB.socialIcon(l);
      $$("[data-ic]", it).forEach((b) => b.classList.toggle("on", b.dataset.ic === l.icon));
      $("[data-ordbox]", it).innerHTML = ordBtn(l);
    });
    A.bind(p, (el, v) => {
      if (el.type === "url") { const l = L[+el.closest(".item").dataset.i], full = (l.icon === "telegram" && MB.tgLink(v)) || MB.safeUrl(v), h = HOST.find((x) => x[1].test(full)); if (full && full !== v) { l.url = full; A.commit(); } if (h && l.icon !== h[0]) { l.icon = h[0]; A.commit(); } live(); }
      const it = el.closest(".item"); if (it && /\.label$/.test(el.dataset.k)) $(".ttl", it).innerHTML = t(v || "Lien");
    });
    $$('input[type="url"]', p).forEach((el) => el.addEventListener("change", () => { const l = L[+el.closest(".item").dataset.i]; if (l.url && !MB.safeUrl(l.url)) MB.toast("Ce lien n'est pas bon. Exemple : " + (EX[l.icon] || "https://…")); }));
    $("#addL", p).onclick = () => { L.push({ id: MB.uid("k"), label: "M'écrire", icon: "whatsapp", url: "" }); A.commit({ panel: true }); };
    $$(".item", p).forEach((it) => it.addEventListener("click", async (e) => {
      const i = +it.dataset.i, l = L[i];
      const ic = e.target.closest("[data-ic]");
      if (ic) { l.icon = ic.dataset.ic; A.commit({ panel: true }); return; }
      if (e.target.closest("[data-ord]")) {
        if (!MB.safeUrl(l.url)) { MB.toast("Mets d'abord le lien"); $('input[type="url"]', it).focus(); return; }
        c.orderId = l.id; A.commit({ panel: true }); MB.toast("Les commandes arriveront ici"); return;
      }
      const b = e.target.closest("[data-act]"); if (!b) return;
      const a = b.dataset.act;
      if (a === "up" || a === "down") { const j = a === "up" ? i - 1 : i + 1; [L[i], L[j]] = [L[j], L[i]]; }
      if (a === "del") {
        if (!(await A.confirm("Supprimer le lien « " + (l.label || "Lien") + " » ?", "", "Supprimer"))) return;
        L.splice(i, 1);
        if (c.orderId === l.id) c.orderId = L[0] ? L[0].id : null;
      }
      A.commit({ panel: true });
    }));
    $("#pwf", p).onsubmit = (e) => {
      e.preventDefault();
      const a = $("#pw1", p).value, b = $("#pw2", p).value;
      if (a.length < 6) { MB.toast("6 caractères minimum"); return; }
      if (a !== b) { MB.toast("Les deux mots de passe ne correspondent pas"); return; }
      MB.cfg.adminPassword = "sha256:" + window.mbSha256(a); A.commit({ panel: true }); MB.toast("Mot de passe changé. Publie pour l'appliquer en ligne.");
    };
  };

  /* ---------- Onglet 9 : Publier / Exporter / Importer / Reset ---------- */
  const download = (obj, name) => {
    const blob = obj instanceof Blob ? obj : new Blob([JSON.stringify(obj)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return blob.size;
  };
  const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(n / 1024)) + " Ko");
  // Versions publiées : 1 → 0.0.1, 10 → 0.1.0, 100 → 1.0.0
  A.verName = (n) => Math.floor(n / 100) + "." + (Math.floor(n / 10) % 10) + "." + (n % 10);
  const verDate = (ms) => { const d = new Date(ms), z = (x) => String(x).padStart(2, "0"); return { jour: z(d.getDate()) + "-" + z(d.getMonth() + 1) + "-" + d.getFullYear(), heure: z(d.getHours()) + "h" + z(d.getMinutes()) }; };
  const verLabel = (r) => { const d = verDate(r.t); return "v" + A.verName(r.n) + " du " + d.jour.replace(/-/g, "/") + " à " + d.heure; };
  const lastRel = () => { let l = null; try { l = JSON.parse(localStorage.getItem("mb_release")); } catch (e) {} return Math.max((l && l.n) || 0, (MB.release && MB.release.n) || 0); };
  A.lastRel = lastRel;
  // Site complet prêt à glisser sur Netlify : pages, styles, scripts, reglages.json et dossier media/ (vidéos)
  A.buildSiteZip = async (release) => {
    const vf = {}, cfg = await MB.buildExport(vf), admin = location.pathname.split("/").pop() || "gestion.html";
    const pages = ["index.html", admin], seen = new Set(), list = [];
    for (const pg of pages) {
      const r = await fetch(pg, { cache: "no-store" }); if (!r.ok) throw new Error("Fichier du site introuvable : " + pg);
      const txt = await r.text(); list.push({ name: pg, blob: new Blob([txt], { type: "text/html" }) });
      (txt.match(/(?:src|href)="([^"#?:]+\.(?:js|css|png|svg|ico|webmanifest|json))"/g) || []).forEach((m) => { const u = m.replace(/^(?:src|href)="|"$/g, ""); if (!seen.has(u) && u !== "reglages.json") { seen.add(u); } });
    }
    for (const u of seen) { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) throw new Error("Fichier du site introuvable : " + u); list.push({ name: u, blob: await r.blob() }); }
    for (const u of ["ia/detourage.onnx", "ia/LICENCES.txt"].concat(MB_STYLES.filter((x) => x.scene).flatMap((x) => ["", "-n"].concat(x.jour ? [] : ["-j"]).map((k) => "apercus/" + x.id + k + ".webp")), ["coffret-teinte", "coffret-fixe", "coffret-avant", "podium", "livre"].concat(Object.keys(MB.GEO).filter((k) => k !== "coffret").map((k) => "c-" + k)).map((k) => "scene/" + k + ".webp"))) { const r = await fetch(u); if (!r.ok) throw new Error("Fichier du site introuvable : " + u); list.push({ name: u, blob: await r.blob() }); } // IA du détourage, aperçus et contenants
    list.push({ name: "reglages.json", blob: new Blob([JSON.stringify(Object.assign({}, cfg, { release }))], { type: "application/json" }) });
    Object.keys(vf).forEach((k) => list.push({ name: k, blob: vf[k] }));
    return MB.zip(list);
  };
  A.P.publish = async (p) => {
    p.innerHTML = '<div class="card glass"><h3>' + t("🚀") + ' Publier</h3>' +
      '<p class="small" style="margin:0 0 10px;color:#dcd6f0">Tes modifications sont enregistrées sur cet appareil uniquement. Pour que tes clients les voient :</p>' +
      '<ol class="steps guide">' +
      '<li><b>Appuie sur « Publier »</b> plus bas. Un fichier <b>boutique</b> avec sa version, la date et l\'heure arrive dans tes téléchargements : c\'est ton site complet, déjà prêt.</li>' +
      '<li><b>Ouvre app.netlify.com</b> → ton site → bouton <b>Drop new files</b>.</li>' +
      '<li><b>Glisse le zip tel quel</b>, sans le décompresser. Si Netlify propose de publier, appuie sur <b>Publish</b>.</li>' +
      '<li>Attends quelques secondes, puis vérifie <b>sur ton téléphone, depuis ton bot</b>. Sur ordinateur, ton lien affiche « Cette boutique s\'ouvre uniquement dans Telegram » : c\'est normal. Les clients voient la nouvelle version à leur prochaine ouverture.</li></ol>' +
      '<p class="help" style="margin:10px 2px 0">Sur téléphone : fais la publication depuis un ordinateur, c\'est beaucoup plus simple (Exporter ici → Importer sur l\'ordinateur).</p>' +
      '<div class="row" style="margin:16px 0 12px;gap:24px;flex-wrap:wrap"><div><div class="muted small">À l\'ouverture de l\'appli</div><div class="pub-size" id="sz">…</div></div><div><div class="muted small">Vidéos et musique (chargées à la demande)</div><div class="pub-size" id="szv">…</div></div></div>' +
      '<p class="help" id="relnow">' + (MB.release ? "En ligne : " + verLabel(MB.release) + ". " : "") + "Prochaine version : v" + A.verName(lastRel() + 1) + '.</p><div id="szw"></div><button class="btn block" id="pub">Publier</button></div>' +
      '<div class="card glass"><h3>' + t("💾") + ' Sauvegarde</h3><p class="help"><b>Pas besoin pour publier.</b> Exporter télécharge une copie de tous tes réglages. Elle sert si tu changes d\'appareil ou de navigateur, ou si tu perds tes réglages : appuie sur Importer et choisis la copie.</p>' +
      '<div class="stack" style="margin-top:0"><button class="btn block ghost" id="exp">Exporter</button><label class="btn block ghost">Importer un fichier<input type="file" id="imp" accept="application/json,.json" hidden></label></div></div>' +
      '<div class="card glass"><h3>Réinitialiser</h3><p class="help">Revient à la boutique de démo LUNARI. Tout le reste est effacé de cet appareil.</p>' +
      '<div class="stack" style="margin-top:0">' + (MB.hasPublishedFile ? '<button class="btn block ghost" id="reload">Reprendre la version en ligne</button>' : "") + '<button class="btn block danger" id="reset">Reset de la démo</button></div></div>';
    const vf = {}, data = await MB.buildExport(vf);
    const size = new Blob([JSON.stringify(data)]).size, vsize = Object.values(vf).reduce((a, b) => a + b.size, 0);
    if (!$("#sz", p)) return;
    $("#sz", p).textContent = fmtSize(size); $("#szv", p).textContent = vsize ? fmtSize(vsize) : "aucune";
    if (size > 15 * 1048576) $("#szw", p).innerHTML = '<div class="admin-banner">' + t("⚠️") + " Plus de 15 Mo à l'ouverture : chaque client télécharge tout ça avant de voir la boutique. Allège les photos ou retire des médias.</div>";
    $("#pub", p).onclick = async () => {
      const miss = A.todo().filter((x) => !x.ok && (x.must || A.firstTime()));
      if (miss.length && !(await A.ask("Il reste " + miss.length + (miss.length > 1 ? " choses" : " chose") + " à faire", "Chaque mise en ligne coûte des crédits Netlify. Mieux vaut tout régler avant.", [{ label: "Finir d'abord", value: false }, { label: "Publier quand même", cls: "ghost", value: true }],
        '<ul class="todo-miss">' + miss.map((x) => "<li>" + esc(x.n) + "</li>").join("") + "</ul>"))) return;
      const btn = $("#pub", p); btn.disabled = true; btn.textContent = "Préparation du zip…";
      const rel = { n: lastRel() + 1, t: Date.now() }, d = verDate(rel.t), file = "boutique-v" + A.verName(rel.n) + "_" + d.jour + "_" + d.heure + ".zip";
      try { download(await A.buildSiteZip(rel), file); try { localStorage.setItem("mb_release", JSON.stringify(rel)); } catch (e) {} }
      catch (e) { btn.disabled = false; btn.textContent = "Publier"; A.ask("Zip impossible", e.message || "Réessaie.", [{ label: "OK" }]); return; }
      btn.disabled = false; btn.textContent = "Publier";
      const rn = $("#relnow", p); if (rn) rn.textContent = "Zip prêt : " + verLabel(rel) + ". Il n'est en ligne qu'une fois glissé sur Netlify.";
      A.ask("Zip téléchargé ✅", "Ne le décompresse pas. Sur app.netlify.com, ouvre ton site, clique sur « Drop new files » et glisse " + file + ". Attends quelques secondes, puis vérifie ta boutique.", [{ label: "Compris" }]);
    };
    $("#exp", p).onclick = async () => {
      const d = new Date(), pad = (n) => String(n).padStart(2, "0");
      download(await MB.buildExport(), "boutique-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".json");
      MB.toast("Sauvegarde exportée");
    };
    $("#imp", p).onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = "";
      if (!f) return;
      let raw;
      try { raw = JSON.parse(await f.text()); } catch (err) { raw = null; }
      if (!raw || typeof raw !== "object" || !raw.shop || !Array.isArray(raw.products)) {
        A.ask("Fichier invalide", "Ce fichier n'est pas une sauvegarde de boutique. Rien n'a été modifié.", [{ label: "OK" }]); return;
      }
      if (!(await A.confirm("Remplacer la boutique actuelle ?", "Toute la configuration de cet appareil sera remplacée par celle du fichier.", "Remplacer"))) return;
      try {
        await MB.importEmbedded(raw.media || {});
        const old = MB.collectRefs(MB.cfg);
        MB.cfg = window.migrateConfig(raw);
        const now = MB.collectRefs(MB.cfg);
        old.forEach((id) => { if (!now.has(id)) MB.delMedia("media:" + id); });
        A.commit(); MB.rerender(); MB.toast("Boutique importée");
      } catch (err) { A.ask("Import impossible", "Stockage plein ou fichier abîmé. Rien n'a été modifié.", [{ label: "OK" }]); }
    };
    const rl = $("#reload", p);
    if (rl) rl.onclick = async () => {
      if (!(await A.confirm("Reprendre la version en ligne ?", "Tes modifications non publiées sur cet appareil seront perdues.", "Reprendre"))) return;
      MB.cfg = MB.clone(MB.published); A.commit(); MB.rerender(); MB.toast("Version en ligne rechargée");
    };
    $("#reset", p).onclick = async () => {
      if (!(await A.confirm("Revenir à la démo LUNARI ?", "Produits, thème, avis et réglages de cet appareil seront remplacés par la démo. Pense à exporter avant.", "Tout réinitialiser"))) return;
      MB.collectRefs(MB.cfg).forEach((id) => MB.delMedia("media:" + id));
      MB.cfg = window.migrateConfig(window.DEFAULT_SHOP);
      A.commit(); MB.rerender(); MB.toast("Démo réinitialisée");
    };
  };
})();
