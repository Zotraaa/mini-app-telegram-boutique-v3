/* Enlever le fond d'une photo, sur l'appareil du vendeur (rien n'est envoyé).
   Basique : fond uni, sans IA. Premium : IA U²-Net (4,6 Mo + le moteur), chargée au premier appui. */
(function () {
  const A = MB.A, { $ } = MB;
  const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/", MODELE = "ia/detourage.onnx", MAX = 1100;
  const lisse = (x) => (x = x < 0 ? 0 : x > 1 ? 1 : x, x * x * (3 - 2 * x));

  const lire = async (blob) => {
    const u = URL.createObjectURL(blob);
    try {
      const im = new Image(); im.src = u; await im.decode();
      const k = Math.min(1, MAX / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, cv.width, cv.height);
      return { cv, w: cv.width, h: cv.height, d: x.getImageData(0, 0, cv.width, cv.height).data };
    } finally { URL.revokeObjectURL(u); }
  };

  // Moyenne sur un carré de rayon r (somme glissante, même temps quel que soit r)
  const flou = (s, w, h, r) => {
    const passe = (src, n, m, pas, saut) => {
      const out = new Float32Array(src.length);
      for (let j = 0; j < m; j++) {
        const o = j * saut; let t = 0, c = 0;
        for (let i = 0; i < Math.min(n, r); i++) { t += src[o + i * pas]; c++; }
        for (let i = 0; i < n; i++) {
          if (i + r < n) { t += src[o + (i + r) * pas]; c++; }
          if (i - r - 1 >= 0) { t -= src[o + (i - r - 1) * pas]; c--; }
          out[o + i * pas] = t / c;
        }
      }
      return out;
    };
    return r < 1 ? s : passe(passe(s, w, h, 1, w), h, w, w, 1);
  };

  /* Couleur du fond, estimée sur les bords de la photo. Elle peut varier doucement (lumière d'un côté) :
     couleur = a + b·x + c·y, en ignorant ce qui dépasse (produit qui touche le bord). */
  const estimerFond = ({ w, h, d }) => {
    const pts = [], b = Math.max(2, Math.round(Math.min(w, h) * 0.025)), pas = Math.max(1, Math.round((w + h) / 700));
    for (let y = 0; y < h; y += pas) for (let x = 0; x < w; x += pas) if (x < b || y < b || x >= w - b || y >= h - b) { const i = (y * w + x) * 4; pts.push([x / w - 0.5, y / h - 0.5, d[i], d[i + 1], d[i + 2]]); }
    const med = (k) => { const v = pts.map((p) => p[k]).sort((m, n) => m - n); return v[v.length >> 1]; };
    let plan = [2, 3, 4].map((k) => [med(k), 0, 0]);
    const reste = (p) => Math.hypot(...plan.map((c, k) => p[k + 2] - c[0] - c[1] * p[0] - c[2] * p[1]));
    for (let tour = 0; tour < 4; tour++) {
      const tri = pts.map(reste).sort((m, n) => m - n), seuil = Math.max(10, tri[Math.floor(tri.length * 0.5)] * 2.5), ok = pts.filter((p) => reste(p) < seuil);
      if (ok.length < 30) break;
      let n = 0, X = 0, Y = 0, XX = 0, YY = 0, XY = 0; ok.forEach(([x, y]) => { n++; X += x; Y += y; XX += x * x; YY += y * y; XY += x * y; });
      XX += 1; YY += 1; // évite une pente inventée quand les points sont mal répartis
      const det = n * (XX * YY - XY * XY) - X * (X * YY - XY * Y) + Y * (X * XY - XX * Y); if (Math.abs(det) < 1e-6) break;
      plan = [2, 3, 4].map((k) => {
        let V = 0, VX = 0, VY = 0; ok.forEach((p) => { V += p[k]; VX += p[k] * p[0]; VY += p[k] * p[1]; });
        return [(V * (XX * YY - XY * XY) - X * (VX * YY - XY * VY) + Y * (VX * XY - XX * VY)) / det,
          (n * (VX * YY - VY * XY) - V * (X * YY - XY * Y) + Y * (X * VY - VX * Y)) / det,
          (n * (XX * VY - XY * VX) - X * (X * VY - VX * Y) + V * (X * XY - XX * Y)) / det];
      });
    }
    const tri = pts.map(reste).sort((m, n) => m - n);
    return { plan, bruit: tri[Math.floor(tri.length * 0.6)], uni: tri[Math.floor(tri.length * 0.7)] < 26 };
  };

  // Basique : on part des bords et on efface tout ce qui ressemble au fond, de proche en proche
  const basique = (im, force) => {
    const { w, h, d } = im, N = w * h, f = im.fond || (im.fond = estimerFond(im)), P = f.plan, D = new Float32Array(N);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const X = x / w - 0.5, Y = y / h - 0.5, r = d[i * 4] - P[0][0] - P[0][1] * X - P[0][2] * Y, g = d[i * 4 + 1] - P[1][0] - P[1][1] * X - P[1][2] * Y, b = d[i * 4 + 2] - P[2][0] - P[2][1] * X - P[2][2] * Y;
      const L = 0.3 * r + 0.59 * g + 0.11 * b; // une ombre change la lumière, pas la teinte : elle compte moins
      D[i] = Math.sqrt((L * (L < 0 ? 0.5 : 0.8)) ** 2 + ((r - L) ** 2 + (g - L) ** 2 + (b - L) ** 2) * 1.4);
    }
    const bas = Math.max(5, f.bruit * 1.2) * (0.5 + force / 50), haut = bas * 2.4 + 6;
    const vu = new Uint8Array(N), pile = new Int32Array(N); let n = 0;
    const va = (i) => { if (!vu[i] && D[i] < haut) { vu[i] = 1; pile[n++] = i; } };
    for (let x = 0; x < w; x++) { va(x); va((h - 1) * w + x); } for (let y = 0; y < h; y++) { va(y * w); va(y * w + w - 1); }
    while (n) { const i = pile[--n], x = i % w; if (x) va(i - 1); if (x < w - 1) va(i + 1); if (i >= w) va(i - w); if (i < N - w) va(i + w); }
    const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = vu[i] ? lisse((D[i] - bas) / (haut - bas)) : 1;
    return a;
  };

  /* ---------- Premium ---------- */
  let session = null;
  const charger = async (dire) => {
    if (session) return session;
    dire("Chargement de l'IA…");
    const ort = await import(ORT + "ort.wasm.min.mjs"); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORT;
    const r = await fetch(MODELE); if (!r.ok) throw new Error("modèle introuvable");
    const tot = +r.headers.get("content-length") || 4574861, lec = r.body.getReader(), bouts = []; let lu = 0;
    for (;;) { const { done, value } = await lec.read(); if (done) break; bouts.push(value); lu += value.length; dire("Chargement de l'IA… " + Math.min(99, Math.round(lu / tot * 100)) + " %"); }
    const s = await ort.InferenceSession.create(new Uint8Array(await new Blob(bouts).arrayBuffer()), { executionProviders: ["wasm"] });
    return (session = { s, ort });
  };
  const masqueIA = async (im, dire) => {
    const { s, ort } = await charger(dire); dire("Détourage en cours…"); await new Promise((r) => setTimeout(r, 60));
    const n = 320, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(im.cv, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n).data, t = new Float32Array(3 * n * n), mu = [0.485, 0.456, 0.406], sd = [0.229, 0.224, 0.225]; let mx = 1;
    for (let i = 0; i < n * n; i++) mx = Math.max(mx, d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    for (let i = 0; i < n * n; i++) for (let k = 0; k < 3; k++) t[k * n * n + i] = (d[i * 4 + k] / mx - mu[k]) / sd[k];
    const res = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", t, [1, 3, n, n]) }), y = res[s.outputNames[0]].data;
    let lo = 1e9, hi = -1e9; for (const v of y) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const px = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { px.data[i * 4] = 255 * (y[i] - lo) / (hi - lo || 1); px.data[i * 4 + 3] = 255; } x.putImageData(px, 0, 0);
    const g = document.createElement("canvas"); g.width = im.w; g.height = im.h; const gx = g.getContext("2d", { willReadFrequently: true }); gx.imageSmoothingQuality = "high"; gx.drawImage(c, 0, 0, im.w, im.h);
    const G = gx.getImageData(0, 0, im.w, im.h).data, N = im.w * im.h, m = new Float32Array(N), I = new Float32Array(N);
    for (let i = 0; i < N; i++) { m[i] = G[i * 4] / 255; I[i] = (0.3 * im.d[i * 4] + 0.59 * im.d[i * 4 + 1] + 0.11 * im.d[i * 4 + 2]) / 255; }
    // Le masque de l'IA est petit : on le recale sur les vrais contours de la photo (filtre guidé)
    const r = Math.max(3, Math.round(Math.max(im.w, im.h) / 160)), F = (s) => flou(s, im.w, im.h, r), mI = F(I), mp = F(m), II = F(I.map((v) => v * v)), Ip = F(I.map((v, i) => v * m[i]));
    const a = new Float32Array(N), b = new Float32Array(N); for (let i = 0; i < N; i++) { a[i] = (Ip[i] - mI[i] * mp[i]) / (II[i] - mI[i] * mI[i] + 4e-4); b[i] = mp[i] - a[i] * mI[i]; }
    const ma = F(a), mb = F(b); return I.map((v, i) => Math.min(1, Math.max(0, ma[i] * v + mb[i])));
  };

  /* Finition commune : miettes retirées, contour progressif, reflet du fond retiré sur les bords, recadrage carré */
  const finir = (im, brut, doux) => {
    const { w, h, d } = im, N = w * h, lab = new Int32Array(N), pile = new Int32Array(N), tailles = [0]; let k = 0;
    for (let s = 0; s < N; s++) if (!lab[s] && brut[s] > 0.35) {
      let n = 1, t = 0; pile[0] = s; lab[s] = ++k;
      while (n) { const i = pile[--n], x = i % w; t++; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && !lab[j] && brut[j] > 0.35) { lab[j] = k; pile[n++] = j; } }
      tailles.push(t);
    }
    const gros = tailles.reduce((m, v) => Math.max(m, v), 0), garde = new Float32Array(N);
    for (let i = 0; i < N; i++) garde[i] = lab[i] && tailles[lab[i]] > gros * 0.03 || (im.ret && im.ret[i] === 2) ? 1 : 0; // ce qui est remis à la main reste
    const pres = flou(garde, w, h, 3), a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = pres[i] > 0 ? brut[i] : 0;
    const fl = flou(flou(a, w, h, 1 + Math.round(doux / 2)), w, h, Math.round(doux / 2)); // deux passes : contour doux, rentré d'un rien
    const F = new Float32Array(N); for (let i = 0; i < N; i++) F[i] = Math.min(lisse((fl[i] - 0.3) / 0.68), a[i] > 0.02 ? 1 : 0);
    // Couleur du produit et du fond autour de chaque point du contour
    const R = Math.max(4, Math.round(Math.max(w, h) / 90)), dur = F.map((v) => v > 0.97 ? 1 : 0), pd = flou(dur, w, h, R), out = new ImageData(w, h);
    const co = [0, 1, 2].map((c) => { const s = new Float32Array(N); for (let i = 0; i < N; i++) s[i] = dur[i] ? d[i * 4 + c] : 0; return flou(s, w, h, R); });
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0; i < N; i++) {
      const v = F[i], bord = v > 0 && v <= 0.97 && pd[i] > 0.01 ? 1 - v : 0;
      for (let c = 0; c < 3; c++) out.data[i * 4 + c] = d[i * 4 + c] * (1 - bord) + (bord ? co[c][i] / pd[i] * bord : 0);
      out.data[i * 4 + 3] = v * 255;
      if (v > 0.05) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    const part = F.reduce((s, v) => s + v, 0) / N; if (x1 < x0) return { cv: null, part: 0 };
    const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").putImageData(out, 0, 0);
    const lw = x1 - x0 + 1, lh = y1 - y0 + 1, S = Math.round(Math.max(lw, lh) * 1.06), o = document.createElement("canvas"); o.width = o.height = Math.min(S, 900);
    const q = o.width / S, X = o.getContext("2d"); X.imageSmoothingQuality = "high"; X.drawImage(c, x0, y0, lw, lh, (S - lw) / 2 * q, (S - lh) / 2 * q, lw * q, lh * q);
    return { cv: o, part };
  };

  /* ---------- Retouche à la main : im.ret vaut 1 où le vendeur a enlevé, 2 où il a remis ---------- */
  const retouche = (im, brut) => { const t = im.ret; return t ? brut.map((v, i) => t[i] === 1 ? 0 : t[i] === 2 ? 1 : v) : brut; };
  // Baguette : part du point touché et prend tout ce qui se touche et a presque la même couleur
  const baguette = (im, masque, X, Y, tol) => {
    const { w, h, d } = im, N = w * h, c = [0, 0, 0]; let n = 0;
    for (let y = Math.max(0, Y - 2); y <= Math.min(h - 1, Y + 2); y++) for (let x = Math.max(0, X - 2); x <= Math.min(w - 1, X + 2); x++) { const i = y * w + x; if (masque[i] > 0.05) { for (let k = 0; k < 3; k++) c[k] += d[i * 4 + k]; n++; } }
    if (!n) return null; for (let k = 0; k < 3; k++) c[k] /= n;
    const vu = new Uint8Array(N), pile = new Int32Array(N), T = (6 + tol * 1.3) ** 2, out = []; let m = 0;
    const va = (i) => { if (vu[i] || masque[i] <= 0.05) return; const a = d[i * 4] - c[0], b = d[i * 4 + 1] - c[1], e = d[i * 4 + 2] - c[2], L = 0.3 * a + 0.59 * b + 0.11 * e; if (L * L * 0.6 + ((a - L) ** 2 + (b - L) ** 2 + (e - L) ** 2) * 1.6 < T) { vu[i] = 1; pile[m++] = i; } };
    for (let y = Math.max(0, Y - 2); y <= Math.min(h - 1, Y + 2); y++) for (let x = Math.max(0, X - 2); x <= Math.min(w - 1, X + 2); x++) va(y * w + x);
    while (m) { const i = pile[--m], x = i % w; out.push(i); if (x) va(i - 1); if (x < w - 1) va(i + 1); if (i >= w) va(i - w); if (i < N - w) va(i + w); }
    for (let t = 0, k = 0; t < 3; t++) for (const l = out.length; k < l; k++) { const i = out[k], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && !vu[j]) { vu[j] = 1; out.push(j); } } // trois points de plus : pas de liseré
    return out;
  };

  A.detourer = async (blob) => {
    const im = await lire(blob);
    return new Promise((res) => {
      const back = document.createElement("div"); back.className = "dlg-back"; let mode = "basique", brut = null, der = null, tour = 0;
      back.innerHTML = '<div class="dlg glass det" role="dialog" aria-modal="true" aria-label="Enlever le fond"><h3>Enlever le fond</h3>' +
        '<div class="det-m" role="group" aria-label="Type de détourage"><button data-m="basique"><b>Basique</b><small>Fond uni, instantané</small></button><button data-m="premium"><b>Premium</b><small>IA, pour tous les fonds</small></button></div>' +
        '<div class="det-v"><img class="av" alt="Photo d\'origine"><canvas class="ap" aria-label="Photo sans fond"></canvas><div class="rt" hidden><canvas></canvas><i></i></div><span class="det-w" role="status"></span></div>' +
        '<div class="det-t" hidden><div class="seg" role="group" aria-label="Outil"><button data-o="b">Baguette</button><button data-o="g">Gomme</button><button data-o="r">Remettre</button></div><p class="help"></p><label class="det-r"><span></span><input type="range" min="1" max="100"></label><div class="row"><button class="btn sm ghost" data-un>Revenir en arrière</button><button class="btn sm" data-fini>Terminé</button></div></div>' +
        '<div class="det-f" role="group" aria-label="Fond de l\'aperçu"><button data-f="#6d3fe0" aria-label="Aperçu sur violet"></button><button data-f="#f4f1fc" aria-label="Aperçu sur clair"></button><button data-f="#0d0d1f" aria-label="Aperçu sur sombre"></button><button class="det-o">Voir l\'original</button></div>' +
        '<p class="det-c"></p><label class="det-r det-force"><span>Force</span><input type="range" min="0" max="100" value="25"></label><label class="det-r det-doux"><span>Contour doux</span><input type="range" min="0" max="8" value="2"></label><button class="btn block ghost det-ret">Retoucher à la main</button>' +
        '<div class="stack"><button class="btn block det-ok" disabled>Garder</button><button class="btn block ghost det-no">Annuler</button></div></div>';
      document.body.append(back);
      const q = (s) => $(s, back), dire = (m) => { q(".det-w").textContent = m || ""; }, av = q(".av"), url = URL.createObjectURL(blob); av.src = url;
      const montrer = () => {
        const r = finir(im, retouche(im, brut), +q(".det-doux input").value); der = r.part > 0.005 ? r.cv : null; const c = q(".ap");
        if (der) { c.width = der.width; c.height = der.height; c.getContext("2d").drawImage(der, 0, 0); } else c.width = c.height = 1;
        q(".det-ok").disabled = !der; dire(der ? "" : "Rien trouvé à garder");
        q(".det-c").textContent = mode === "basique" ? (!im.fond.uni ? "Le fond n'a pas l'air uni : essaie Premium, ou reprends la photo sur une feuille de couleur." : "Il manque un bout ? Baisse la force. Il reste du fond ? Monte-la. Produit de la même couleur que le fond : prends Premium.") : "Il reste un bout du décor ? Reprends la photo avec le produit seul, bien éclairé.";
      };
      const calculer = async () => {
        const moi = ++tour, m = mode; back.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m)); q(".det-force").hidden = m !== "basique"; q(".det-ok").disabled = true;
        dire("Détourage en cours…"); await new Promise((r) => setTimeout(r, 40)); if (moi !== tour) return;
        try {
          const b = m === "basique" ? basique(im, +q(".det-force input").value) : im.ia || (im.ia = await masqueIA(im, (t) => { if (moi === tour) dire(t); }));
          if (moi !== tour) return; brut = b; montrer(); q(".det-ret").disabled = false;
        } catch (e) {
          if (moi !== tour) return; mode = "basique"; await calculer();
          q(".det-c").textContent = "L'IA n'a pas pu démarrer sur cet appareil. Vérifie ta connexion et réessaie, ou garde le Basique.";
        }
      };
      // Un doigt : l'outil. Deux doigts : agrandir et se déplacer.
      const boite = q(".rt"), toile = $("canvas", boite), rond = $("i", boite), barre = q(".det-t"), regle = $("input", barre), avant = [], VAL = { b: 25, g: 30, r: 30 }; let outil = "b", dernier = null, z = { k: 1, x: 0, y: 0 }, base = 1;
      const AIDE = { b: "Touche ce que tu veux enlever : toute la zone de la même couleur part d'un coup.", g: "Passe le doigt sur ce que tu veux enlever.", r: "Passe le doigt là où il manque un bout du produit : il revient." };
      const cadre = () => { toile.style.width = im.w * base + "px"; toile.style.height = im.h * base + "px"; toile.style.transform = "translate(" + z.x + "px," + z.y + "px) scale(" + z.k + ")"; };
      const peindre = (x0 = 0, y0 = 0, x1 = im.w, y1 = im.h) => { // ce qui est enlevé reste visible en transparence
        x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(im.w, Math.ceil(x1)); y1 = Math.min(im.h, Math.ceil(y1)); const w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return; const o = new ImageData(w, h);
        for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) { const i = (y + y0) * im.w + x + x0, t = im.ret[i], v = t === 1 ? 0 : t === 2 ? 1 : brut[i]; o.data[j] = im.d[i * 4]; o.data[j + 1] = im.d[i * 4 + 1]; o.data[j + 2] = im.d[i * 4 + 2]; o.data[j + 3] = 40 + v * 215; }
        toile.getContext("2d").putImageData(o, x0, y0); };
      const garde = () => { avant.push(im.ret.slice()); if (avant.length > 12) avant.shift(); q("[data-un]").disabled = false; };
      const choisir = (o) => { outil = o; dernier = null; barre.querySelectorAll("[data-o]").forEach((b) => { b.classList.toggle("on", b.dataset.o === o); b.setAttribute("aria-pressed", b.dataset.o === o); }); $(".help", barre).textContent = AIDE[o] + " Deux doigts pour agrandir."; $(".det-r span", barre).textContent = o === "b" ? "Étendue" : "Taille"; regle.value = VAL[o]; };
      const prendre = (x, y) => { const l = baguette(im, retouche(im, brut), x, y, VAL.b); if (!l) { dire("Touche une partie encore visible"); return false; } garde(); l.forEach((i) => (im.ret[i] = 1)); dire(""); peindre(); return true; };
      const trait = (a, b) => { const R = (4 + VAL[outil] * 0.4) / (base * z.k), v = outil === "g" ? 1 : 2, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (R * 0.4)));
        for (let k = 0; k <= n; k++) { const X = a[0] + (b[0] - a[0]) * k / n, Y = a[1] + (b[1] - a[1]) * k / n; for (let y = Math.max(0, Math.ceil(Y - R)); y <= Math.min(im.h - 1, Y + R); y++) for (let x = Math.max(0, Math.ceil(X - R)); x <= Math.min(im.w - 1, X + R); x++) if ((x - X) ** 2 + (y - Y) ** 2 <= R * R) im.ret[y * im.w + x] = v; }
        peindre(Math.min(a[0], b[0]) - R - 1, Math.min(a[1], b[1]) - R - 1, Math.max(a[0], b[0]) + R + 2, Math.max(a[1], b[1]) + R + 2); };
      const ouvrir = (on) => {
        back.classList.toggle("ret-on", on); boite.hidden = barre.hidden = !on; dire("");
        if (on) { im.ret = im.ret || new Uint8Array(im.w * im.h); toile.width = im.w; toile.height = im.h; const B = q(".det-v").getBoundingClientRect(); base = Math.min(B.width / im.w, B.height / im.h); z = { k: 1, x: (B.width - im.w * base) / 2, y: (B.height - im.h * base) / 2 }; cadre(); peindre(); choisir("b"); q("[data-un]").disabled = !avant.length; } else montrer();
      };
      const doigts = new Map(); let geste = null; const img = (e) => { const r = toile.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * im.w, (e.clientY - r.top) / r.height * im.h]; };
      const suivre = (e, on) => { const r = boite.getBoundingClientRect(), t = 8 + VAL[outil] * 0.8; rond.style.cssText = on && outil !== "b" ? "display:block;width:" + t + "px;height:" + t + "px;left:" + (e.clientX - r.left) + "px;top:" + (e.clientY - r.top) + "px" : ""; };
      const paire = () => { const [a, b] = [...doigts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
      boite.addEventListener("pointerdown", (e) => {
        e.preventDefault(); try { boite.setPointerCapture(e.pointerId); } catch (x) {} doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (doigts.size === 2) { if (geste && geste.p && geste.fait) { im.ret = avant.pop(); peindre(); } geste = { z: Object.assign({}, z), o: paire() }; suivre(e, false); }
        else if (doigts.size === 1) { geste = { p: img(e), x: e.clientX, y: e.clientY }; suivre(e, true); }
      });
      boite.addEventListener("pointermove", (e) => {
        if (!doigts.has(e.pointerId) || !geste) return; doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (geste.o && doigts.size === 2) { const n = paire(), B = boite.getBoundingClientRect(), k = Math.min(8, Math.max(1, geste.z.k * n.d / geste.o.d)), f = k / geste.z.k; z = { k, x: n.x - B.left - (geste.o.x - B.left - geste.z.x) * f, y: n.y - B.top - (geste.o.y - B.top - geste.z.y) * f }; cadre(); }
        else if (geste.p && outil !== "b") { const n = img(e); if (!geste.fait) { garde(); geste.fait = true; } trait(geste.p, n); geste.p = n; suivre(e, true); }
      });
      const lacher = (e) => {
        doigts.delete(e.pointerId); suivre(e, false); const g = geste; if (!doigts.size) geste = null; if (!g || !g.p || e.type !== "pointerup") return;
        if (outil === "b") { if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 12) { const [x, y] = g.p.map(Math.floor); dernier = x >= 0 && y >= 0 && x < im.w && y < im.h && prendre(x, y) ? [x, y] : null; } }
        else if (!g.fait) { garde(); trait(g.p, g.p); }
      };
      boite.addEventListener("pointerup", lacher); boite.addEventListener("pointercancel", lacher);
      regle.oninput = () => { VAL[outil] = +regle.value; };
      regle.onchange = () => { if (outil === "b" && dernier && avant.length) { im.ret = avant.pop(); prendre(...dernier); } }; // l'étendue refait le dernier appui
      const fin = (v) => { tour++; URL.revokeObjectURL(url); document.removeEventListener("keydown", ech); back.remove(); res(v); };
      const ech = (e) => { if (e.key === "Escape") fin(null); }; document.addEventListener("keydown", ech);
      back.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.matches(".det-ret")) ouvrir(true); else if ("fini" in b.dataset) ouvrir(false); else if (b.dataset.o) choisir(b.dataset.o);
        else if ("un" in b.dataset) { if (avant.length) { im.ret = avant.pop(); dernier = null; peindre(); b.disabled = !avant.length; } }
        else if (b.dataset.m) { if (b.dataset.m !== mode) { mode = b.dataset.m; calculer(); } }
        else if (b.dataset.f) q(".det-v").style.background = b.dataset.f;
        else if (b.matches(".det-o")) { const o = q(".det-v").classList.toggle("orig"); b.textContent = o ? "Voir le résultat" : "Voir l'original"; }
        else if (b.matches(".det-no")) fin(null);
        else if (b.matches(".det-ok") && der) der.toBlob((x) => fin(x), "image/png");
      });
      q(".det-force input").onchange = calculer; q(".det-doux input").onchange = () => brut && montrer();
      q("[data-m]").focus(); calculer();
    });
  };
})();
