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
    for (let i = 0; i < N; i++) garde[i] = lab[i] && tailles[lab[i]] > gros * 0.03 ? 1 : 0;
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

  A.detourer = async (blob) => {
    const im = await lire(blob);
    return new Promise((res) => {
      const back = document.createElement("div"); back.className = "dlg-back"; let mode = "basique", brut = null, der = null, tour = 0;
      back.innerHTML = '<div class="dlg glass det" role="dialog" aria-modal="true" aria-label="Enlever le fond"><h3>Enlever le fond</h3>' +
        '<div class="det-m" role="group" aria-label="Type de détourage"><button data-m="basique"><b>Basique</b><small>Fond uni, instantané</small></button><button data-m="premium"><b>Premium</b><small>IA, pour tous les fonds</small></button></div>' +
        '<div class="det-v"><img class="av" alt="Photo d\'origine"><canvas class="ap" aria-label="Photo sans fond"></canvas><span class="det-w" role="status"></span></div>' +
        '<div class="det-f" role="group" aria-label="Fond de l\'aperçu"><button data-f="#6d3fe0" aria-label="Aperçu sur violet"></button><button data-f="#f4f1fc" aria-label="Aperçu sur clair"></button><button data-f="#0d0d1f" aria-label="Aperçu sur sombre"></button><button class="det-o">Voir l\'original</button></div>' +
        '<p class="det-c"></p><label class="det-r det-force"><span>Force</span><input type="range" min="0" max="100" value="25"></label><label class="det-r det-doux"><span>Contour doux</span><input type="range" min="0" max="8" value="2"></label>' +
        '<div class="stack"><button class="btn block det-ok" disabled>Garder</button><button class="btn block ghost det-no">Annuler</button></div></div>';
      document.body.append(back);
      const q = (s) => $(s, back), dire = (m) => { q(".det-w").textContent = m || ""; }, av = q(".av"), url = URL.createObjectURL(blob); av.src = url;
      const montrer = () => {
        const r = finir(im, brut, +q(".det-doux input").value); der = r.part > 0.005 ? r.cv : null; const c = q(".ap");
        if (der) { c.width = der.width; c.height = der.height; c.getContext("2d").drawImage(der, 0, 0); } else c.width = c.height = 1;
        q(".det-ok").disabled = !der; dire(der ? "" : "Rien trouvé à garder");
        q(".det-c").textContent = mode === "basique" ? (!im.fond.uni ? "Le fond n'a pas l'air uni : essaie Premium, ou reprends la photo sur une feuille de couleur." : "Il manque un bout ? Baisse la force. Il reste du fond ? Monte-la. Produit de la même couleur que le fond : prends Premium.") : "Il reste un bout du décor ? Reprends la photo avec le produit seul, bien éclairé.";
      };
      const calculer = async () => {
        const moi = ++tour, m = mode; back.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m)); q(".det-force").hidden = m !== "basique"; q(".det-ok").disabled = true;
        dire("Détourage en cours…"); await new Promise((r) => setTimeout(r, 40)); if (moi !== tour) return;
        try {
          const b = m === "basique" ? basique(im, +q(".det-force input").value) : im.ia || (im.ia = await masqueIA(im, (t) => { if (moi === tour) dire(t); }));
          if (moi !== tour) return; brut = b; montrer();
        } catch (e) {
          if (moi !== tour) return; mode = "basique"; await calculer();
          q(".det-c").textContent = "L'IA n'a pas pu démarrer sur cet appareil. Vérifie ta connexion et réessaie, ou garde le Basique.";
        }
      };
      const fin = (v) => { tour++; URL.revokeObjectURL(url); document.removeEventListener("keydown", ech); back.remove(); res(v); };
      const ech = (e) => { if (e.key === "Escape") fin(null); }; document.addEventListener("keydown", ech);
      back.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.m) { if (b.dataset.m !== mode) { mode = b.dataset.m; calculer(); } }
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
