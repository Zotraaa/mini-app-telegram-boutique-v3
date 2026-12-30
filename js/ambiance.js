/* Ambiance autour du produit : fumée, feuilles de chanvre, cristaux, petits exemplaires qui flottent.
   Tout est dessiné ici, sur trois calques : derrière le nom, derrière le produit, devant. */
(function () {
  const TAU = Math.PI * 2, toile = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; };
  const memo = {}, garde = (k, f) => memo[k] || (memo[k] = f());
  const hasard = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
  const bouffee = (i, clair) => garde("f" + i + clair, () => {
    const c = toile(200), x = c.getContext("2d"), r = hasard(31 + i * 97), t = clair ? "168,160,180" : "255,255,255";
    for (let k = 0; k < 46; k++) { const a = r() * TAU, d = r() ** 0.7 * 52, X = 100 + Math.cos(a) * d, Y = 100 + Math.sin(a) * d * 0.8, R = 12 + r() * 34, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, "rgba(" + t + "," + (0.05 + r() * 0.07) + ")"); g.addColorStop(1, "rgba(" + t + ",0)"); x.fillStyle = g; x.fillRect(X - R, Y - R, R * 2, R * 2); }
    return c;
  });
  // Feuille à sept folioles dentelées
  const feuille = (i) => garde("l" + i, () => {
    const c = toile(220), x = c.getContext("2d"), v = [["#3f7a34", "#79b356"], ["#2f6630", "#5f9d49"], ["#577f33", "#a0be5c"]][i]; x.translate(110, 146);
    [[-128, 0.42], [128, 0.42], [-88, 0.68], [88, 0.68], [-44, 0.9], [44, 0.9], [0, 1]].forEach(([a, l]) => {
      x.save(); x.rotate(a * Math.PI / 180); const L = 128 * l, W = 15 * (0.55 + l * 0.45), n = 9; x.beginPath(); x.moveTo(0, 0);
      const w = (u) => Math.sin(Math.min(1, u * 1.08) ** 0.8 * Math.PI) * W; for (let s = -1; s < 2; s += 2) { const p = []; for (let k = 1; k <= n; k++) { const u = k / n; p.push([s * w(u - 0.03), -L * u], [s * w(u) * 0.74, -L * (u - 0.02)]); } if (s > 0) p.reverse(); if (s > 0) x.lineTo(0, -L); p.forEach((q) => x.lineTo(q[0], q[1])); }
      x.closePath(); const g = x.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, v[0]); g.addColorStop(0.5, v[1]); g.addColorStop(1, v[0]); x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(225,240,190,.5)"; x.lineWidth = 1.3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L * 0.92); x.stroke(); x.restore();
    });
    x.strokeStyle = v[0]; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(3, 22, 9, 44); x.stroke(); return c;
  });
  const cristal = () => garde("c", () => { const c = toile(64), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, "rgba(255,250,225,1)"); g.addColorStop(0.16, "rgba(255,232,170,.75)"); g.addColorStop(1, "rgba(255,214,130,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = "#fffdf2"; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 3 : 22; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); return c; });
  const flou = (im, n, q) => { const c = toile(n), x = c.getContext("2d"), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = n * 0.86 / Math.max(w, h); if (q) x.filter = "blur(" + q + "px)"; x.drawImage(im, n / 2 - w * k / 2, n / 2 - h * k / 2, w * k, h * k); return c; };

  /* st : la scène ; S : ses mesures ; produit() : image du produit affiché, source() : [x, y] d'où sort la fumée */
  MB.ambiance = (type, st, S, clair, produit, source, L) => {
    if (!L || (type === "rien" && !L.f)) return null;
    const C = [2, 12, 27].map((z) => { const c = document.createElement("canvas"); c.className = "scn-am"; c.style.zIndex = z; if (z === 2 && type !== "pluie") c.style.opacity = 0.6; c.setAttribute("aria-hidden", "true"); st.append(c); return c; }), X = C.map((c) => c.getContext("2d")), r = hasard(91), R = Math.min(1.25, window.devicePixelRatio || 1);
    const pluie = type === "pluie", F = type === "fumee" || type === "melange", FE = type === "feuilles" || type === "melange", n = FE ? (type === "melange" ? 5 : 8) : type === "minis" ? 6 : type === "cristaux" ? 24 : pluie ? 80 : 0;
    const G = Array.from({ length: n }, (_, i) => ({ x: r(), y: r(), v: 0.55 + r() * 0.7, t: r() * TAU, s: i % 4 === 0 ? 1 : 0, k: i % 3, z: 0.6 + r() * 0.6 }));
    let W = 0, H = 0, mini = null, de = null;
    return (ms) => {
      if (S.w !== W || S.h !== H) { W = S.w; H = S.h; C.forEach((c, i) => { c.width = W * R; c.height = H * R; X[i].setTransform(R, 0, 0, R, 0, 0); }); }
      X.forEach((x) => x.clearRect(0, 0, W, H)); const T = ms / 1000, bas = S.cBas, haut = S.y0; MB.faisceaux(X[1], L, T, W, 0, bas, clair);
      if (F) { const [sx, sy, force] = source(); for (let i = 0; i < 15; i++) { const u = (T / 5.2 + i / 15) % 1, x = X[i % 5 ? 1 : 2], q = W * (0.2 + u * 0.62), a = Math.sin(u * Math.PI) ** 0.8 * (i % 5 ? 0.95 : 0.42) * force * (clair ? 0.6 : 1); x.save(); x.globalAlpha = a; x.translate(sx + Math.sin(u * 5 + i * 2.4) * W * (0.03 + u * 0.17), sy - u * (sy - haut) * 0.95); x.rotate(i + T * 0.16 * (i % 2 ? 1 : -1)); x.drawImage(bouffee(i % 4, clair), -q / 2, -q / 2, q, q); x.restore(); } }
      if (type === "minis") { const p = produit(); if (p !== de) { de = p; mini = null; if (p) try { mini = [flou(p, 130, 4), flou(p, 130, 8)]; } catch (e) {} } }
      G.forEach((g) => {
        const x = X[0]; x.save(); // tout ce qui flotte passe derrière le nom et le produit
        if (pluie) { const y = ((g.y + T * (0.75 + g.z * 0.5)) % 1) * (bas + 60) - 40, l = 16 + g.z * 26, px = g.x * W * 1.2 - y * 0.12; x.globalAlpha = g.s ? 0.3 : 0.17; x.strokeStyle = clair ? "#5a6a86" : "rgb(" + (g.k ? L.d : L.c) + ")"; x.lineWidth = g.s ? 1.5 : 1; x.beginPath(); x.moveTo(px, y); x.lineTo(px - l * 0.12, y + l); x.stroke(); }
        else if (type === "cristaux") { const y = bas - ((g.y + T * 0.035 * g.v) % 1) * (bas - haut), s = 6 + g.z * 13; x.globalAlpha = Math.max(0, Math.sin(T * 1.7 * g.v + g.t)) ** 2 * 0.95; x.translate(g.x * W + Math.sin(T * 0.6 + g.t) * 14, y); x.rotate(g.t + T * 0.3); x.drawImage(cristal(), -s, -s, s * 2, s * 2); }
        else if (type === "minis") { if (mini) { // autour du produit, jamais dessus
          const c = g.t + T * 0.13 * g.v, px = S.cx + Math.cos(c) * W * (0.40 + g.x * 0.1), py = (haut + bas) / 2 + Math.sin(c * 1.3 + g.y * 6) * (bas - haut) * 0.42, s = W * (g.s ? 0.2 : 0.075 + g.x * 0.06); x.globalAlpha = g.s ? 0.6 : 0.8; x.translate(px, py); x.rotate(g.t + Math.sin(T * 0.5 * g.v + g.t) * 0.9); x.drawImage(mini[g.s], -s / 2, -s / 2, s, s); } }
        else { const u = (g.y + T * 0.05 * g.v) % 1, cote = g.x < 0.5 ? g.x * 0.5 : 1 - (1 - g.x) * 0.5, s = W * (g.s ? 0.27 : 0.1 + g.z * 0.06); // les feuilles tombent sur les côtés
          x.globalAlpha = Math.min(1, u * 8, (1 - u) * 8) * (g.s ? 0.75 : 0.95); x.translate(cote * W + Math.sin(T * 0.8 * g.v + g.t) * 26, haut - 20 + u * (bas - haut + 40)); x.rotate(Math.sin(T * 0.55 * g.v + g.t) * 1.1 + g.t); x.scale(0.35 + 0.65 * Math.abs(Math.cos(T * 0.7 * g.v + g.t)), 1); x.drawImage(garde("lf" + g.k + g.s, () => flou(feuille(g.k), 220, g.s ? 9 : 4)), -s / 2, -s / 2, s, s); }
        x.restore();
      });
    };
  };
})();
