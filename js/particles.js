/* Ouvertures animées : objets qui tombent, flottent, s'envolent… dessinés en 3 styles (dessin, dessin animé, réaliste).
   Tout est dessiné par le code (aucune image à télécharger) dans un <canvas>, à 60 images/s. */
(function () {
  const ITEMS = [
    ["leaf", "Feuilles"], ["bud", "Têtes"], ["hash", "Shit"], ["paper", "Feuilles à rouler"], ["grinder", "Grinder"],
    ["tray", "Plateau"], ["joint", "Pré-roulés"], ["smoke", "Fumée"], ["star", "Étoiles"], ["sparkle", "Étincelles"], ["snow", "Flocons"]
  ];
  const LOOKS = [["line", "Dessin"], ["cartoon", "Dessin animé"], ["real", "Réaliste"]];
  const MOTIONS = { fall: "Qui tombent", rain: "En pluie", rise: "Qui montent", drift: "Au vent", burst: "Qui éclatent", orbit: "En ronde", float: "Qui flottent", pop: "Qui apparaissent" };
  // [nom, mouvement, objets, style, quantité]
  const P = [
    ["Neige douce", "fall", ["snow"], "line", 40], ["Tempête de neige", "rain", ["snow"], "line", 90], ["Ciel étoilé", "float", ["star", "sparkle"], "real", 40],
    ["Étoiles filantes", "rain", ["sparkle"], "real", 18], ["Pluie d'étoiles", "fall", ["star"], "cartoon", 35], ["Paillettes", "burst", ["sparkle"], "real", 60],
    ["Constellation", "orbit", ["star"], "line", 24], ["Flocons dessinés", "fall", ["snow"], "cartoon", 30], ["Feuilles qui tombent", "fall", ["leaf"], "real", 26],
    ["Pluie de feuilles", "rain", ["leaf"], "cartoon", 45], ["Feuilles au vent", "drift", ["leaf"], "real", 22], ["Bouquet qui éclate", "burst", ["leaf"], "cartoon", 40],
    ["Ronde de feuilles", "orbit", ["leaf"], "line", 16], ["Feuilles dessinées", "float", ["leaf"], "line", 20], ["Jardin", "float", ["leaf", "bud"], "real", 26],
    ["Têtes qui tombent", "fall", ["bud"], "real", 24], ["Pluie de têtes", "rain", ["bud"], "cartoon", 40], ["Récolte", "burst", ["bud", "leaf"], "real", 44],
    ["Têtes en ronde", "orbit", ["bud"], "cartoon", 14], ["Têtes qui flottent", "float", ["bud"], "real", 18], ["Morceaux qui tombent", "fall", ["hash"], "real", 22],
    ["Pluie de shit", "rain", ["hash"], "cartoon", 36], ["Plaquettes qui flottent", "float", ["hash"], "real", 14], ["Éclats", "burst", ["hash"], "cartoon", 34],
    ["Feuilles à rouler au vent", "drift", ["paper"], "real", 18], ["Papiers qui tombent", "fall", ["paper"], "cartoon", 24], ["Carnet qui s'envole", "burst", ["paper"], "line", 26],
    ["Grinders qui tombent", "fall", ["grinder"], "real", 16], ["Grinders en ronde", "orbit", ["grinder"], "cartoon", 10], ["Grinders qui flottent", "float", ["grinder"], "line", 12],
    ["Plateaux qui flottent", "float", ["tray"], "cartoon", 10], ["Plateaux qui tombent", "fall", ["tray"], "real", 12], ["Pré-roulés qui tombent", "fall", ["joint"], "real", 20],
    ["Pluie de pré-roulés", "rain", ["joint"], "cartoon", 32], ["Pré-roulés en ronde", "orbit", ["joint"], "line", 12], ["Pré-roulés qui flottent", "float", ["joint"], "real", 14],
    ["Fumée qui monte", "rise", ["smoke"], "real", 26], ["Nuage doux", "float", ["smoke"], "real", 20], ["Fumée et étincelles", "rise", ["smoke", "sparkle"], "real", 30],
    ["Le kit complet", "fall", ["leaf", "bud", "hash", "paper", "grinder", "joint"], "cartoon", 36], ["Kit dessiné", "float", ["leaf", "bud", "paper", "grinder", "joint"], "line", 24],
    ["Kit réaliste", "burst", ["bud", "hash", "joint", "grinder", "leaf"], "real", 40], ["Session", "rise", ["smoke", "joint", "leaf"], "real", 26],
    ["Atelier roulage", "drift", ["paper", "grinder", "tray", "joint"], "cartoon", 22], ["Vitrine", "orbit", ["bud", "hash", "joint", "grinder"], "real", 14],
    ["Pop CBD", "pop", ["leaf", "bud", "joint", "hash"], "cartoon", 30], ["Bulles d'étoiles", "rise", ["star", "sparkle"], "cartoon", 30],
    ["Neige et feuilles", "fall", ["snow", "leaf"], "real", 34], ["Nuit étoilée et feuilles", "float", ["star", "leaf", "sparkle"], "real", 30], ["Feu d'artifice", "burst", ["sparkle", "star"], "real", 70]
  ];
  window.MB_INTROS = P.map((x, i) => ({ id: "i" + (i + 1), n: x[0], motion: x[1], items: x[2], look: x[3], count: x[4] }));
  window.MB_INTRO_ITEMS = ITEMS; window.MB_INTRO_LOOKS = LOOKS; window.MB_INTRO_MOTIONS = MOTIONS;

  /* ---------- Dessins (boîte de 64 × 64, centre 32,32) ---------- */
  const COL = { leaf: ["#3fae49", "#1e6b2a"], bud: ["#8bc34a", "#4a7a1f"], hash: ["#7a4e2d", "#3e2513"], paper: ["#f4ecd6", "#b9a77c"], grinder: ["#c3cad2", "#5d6670"],
    tray: ["#9b59b6", "#5b2c6f"], joint: ["#f7f1e3", "#a9946b"], smoke: ["#d9dde3", "#8a919c"], star: ["#ffd54a", "#c79200"], sparkle: ["#ffffff", "#b9c4ff"], snow: ["#eaf6ff", "#8fc4ea"] };
  const shape = {
    leaf(c) {
      const lf = (a, L, W) => { c.save(); c.translate(32, 46); c.rotate(a); c.moveTo(0, 0); c.quadraticCurveTo(W, -L * 0.45, 0, -L); c.quadraticCurveTo(-W, -L * 0.45, 0, 0); c.restore(); };
      c.beginPath();
      [[0, 38, 7], [-0.62, 31, 6], [0.62, 31, 6], [-1.2, 23, 5], [1.2, 23, 5], [-1.75, 14, 3.6], [1.75, 14, 3.6]].forEach((v) => lf(v[0], v[1], v[2]));
      return { stem: () => { c.beginPath(); c.moveTo(32, 46); c.lineTo(32, 58); } };
    },
    bud(c) { c.beginPath(); [[32, 20, 9], [24, 28, 9], [40, 28, 9], [28, 38, 10], [37, 38, 10], [32, 47, 8]].forEach((b) => { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0], b[1], b[2], 0, 7); }); return { hairs: true }; },
    hash(c) { c.beginPath(); c.moveTo(14, 24); c.lineTo(46, 18); c.quadraticCurveTo(52, 18, 52, 24); c.lineTo(50, 42); c.quadraticCurveTo(49, 47, 44, 47); c.lineTo(18, 48); c.quadraticCurveTo(12, 48, 12, 42); c.lineTo(12, 29); c.quadraticCurveTo(12, 25, 14, 24); return { stamp: true }; },
    paper(c) { c.beginPath(); c.rect(10, 22, 44, 22); return { gum: true }; },
    grinder(c) { c.beginPath(); c.arc(32, 32, 21, 0, 7); return { ring: true }; },
    tray(c) { c.beginPath(); const r = 8; c.moveTo(10 + r, 16); c.arcTo(54, 16, 54, 48, r); c.arcTo(54, 48, 10, 48, r); c.arcTo(10, 48, 10, 16, r); c.arcTo(10, 16, 54, 16, r); return { rim: true }; },
    joint(c) { c.beginPath(); c.moveTo(12, 38); c.lineTo(48, 18); c.quadraticCurveTo(56, 16, 55, 24); c.lineTo(17, 45); c.quadraticCurveTo(11, 44, 12, 38); return { tip: true }; },
    smoke(c) { c.beginPath(); [[24, 36, 12], [36, 30, 14], [44, 40, 10], [30, 44, 10]].forEach((b) => { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0], b[1], b[2], 0, 7); }); return {}; },
    star(c) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(32 + Math.cos(a) * r, 33 + Math.sin(a) * r); } c.closePath(); return {}; },
    sparkle(c) { c.beginPath(); c.moveTo(32, 6); c.quadraticCurveTo(35, 29, 58, 32); c.quadraticCurveTo(35, 35, 32, 58); c.quadraticCurveTo(29, 35, 6, 32); c.quadraticCurveTo(29, 29, 32, 6); return {}; },
    snow(c) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a), y = Math.sin(a); c.moveTo(32, 32); c.lineTo(32 + x * 24, 32 + y * 24); [10, 17].forEach((d) => { const bx = 32 + x * d, by = 32 + y * d, b = 6; c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + 0.7) * b, by + Math.sin(a + 0.7) * b); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - 0.7) * b, by + Math.sin(a - 0.7) * b); }); } return { strokeOnly: true }; }
  };
  const details = (c, id, extra, look, col) => {
    const lineC = look === "line" ? "rgba(255,255,255,.95)" : look === "cartoon" ? "#1b1b22" : col[1];
    c.save(); c.lineWidth = look === "line" ? 2 : look === "cartoon" ? 2.4 : 1.4; c.strokeStyle = lineC; c.lineCap = "round";
    if (extra.stem) { extra.stem(); c.lineWidth = look === "line" ? 2.4 : 3; c.strokeStyle = look === "line" ? lineC : col[1]; c.stroke(); }
    if (extra.hairs) { c.strokeStyle = look === "line" ? lineC : "#ff9f43"; c.lineWidth = 1.6; [[26, 22, 21, 18], [40, 24, 45, 20], [30, 36, 26, 33], [38, 40, 43, 37], [33, 46, 36, 51]].forEach((h) => { c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[2], h[3]); c.stroke(); }); }
    if (extra.stamp) { c.beginPath(); c.arc(31, 33, 7, 0, 7); c.moveTo(27, 33); c.lineTo(35, 33); c.globalAlpha = 0.6; c.stroke(); }
    if (extra.gum) { c.beginPath(); c.moveTo(12, 27); c.lineTo(52, 27); c.globalAlpha = 0.7; c.stroke(); }
    if (extra.ring) { c.beginPath(); c.arc(32, 32, 13, 0, 7); c.stroke(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; c.beginPath(); c.moveTo(32 + Math.cos(a) * 18, 32 + Math.sin(a) * 18); c.lineTo(32 + Math.cos(a) * 21, 32 + Math.sin(a) * 21); c.stroke(); } }
    if (extra.rim) { c.beginPath(); c.rect(15, 21, 34, 22); c.globalAlpha = 0.6; c.stroke(); }
    if (extra.tip) { c.beginPath(); c.moveTo(12, 38); c.lineTo(20, 33.6); c.lineTo(24, 41); c.lineTo(17, 45); c.closePath(); c.fillStyle = look === "line" ? "transparent" : "#c98b4f"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(50, 17); c.lineTo(56, 13); c.stroke(); }
    c.restore();
  };
  const sprite = (id, look, px) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = px; const c = cv.getContext("2d");
    c.scale(px / 64, px / 64);
    const col = COL[id] || ["#fff", "#999"];
    const extra = shape[id](c) || {};
    if (look === "line" || extra.strokeOnly) {
      c.lineWidth = id === "snow" ? 2.6 : 2.4; c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = look === "line" ? "rgba(255,255,255,.95)" : col[look === "real" ? 0 : 1];
      if (id === "snow" && look !== "line") { c.shadowColor = col[1]; c.shadowBlur = look === "real" ? 6 : 0; }
      c.stroke();
    } else if (look === "cartoon") {
      c.fillStyle = col[0]; c.fill(); c.lineWidth = 3; c.lineJoin = "round"; c.strokeStyle = "#1b1b22"; c.stroke();
      c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(24, 22, 14, 7, -0.5, 0, 7); c.fill(); c.restore();
    } else {
      const g = c.createRadialGradient(24, 22, 2, 32, 32, 34); g.addColorStop(0, "#ffffff"); g.addColorStop(0.18, col[0]); g.addColorStop(1, col[1]);
      c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillStyle = id === "smoke" ? "rgba(220,224,230,.55)" : g; c.fill(); c.restore();
      if (id === "sparkle" || id === "star") { c.save(); c.globalCompositeOperation = "lighter"; c.shadowColor = col[0]; c.shadowBlur = 12; c.fillStyle = "rgba(255,255,255,.35)"; c.fill(); c.restore(); }
    }
    shape[id](c); // repart du même tracé pour les détails
    details(c, id, extra, look, col);
    return cv;
  };

  /* ---------- Animation ---------- */
  MB.particles = (canvas, opt) => {
    const ctx = canvas.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.scale(dpr, dpr);
    const items = (opt.items && opt.items.length ? opt.items : ["sparkle"]).filter((x) => shape[x]);
    const look = opt.look || "real", mot = opt.motion || "fall";
    const sprites = {}; items.forEach((id) => (sprites[id] = sprite(id, look, Math.round(72 * dpr))));
    const n = Math.max(4, Math.round((opt.count || 30) * (opt.density || 1)));
    const R = (a, b) => a + Math.random() * (b - a);
    const cx = W / 2, cy = H / 2;
    const ps = Array.from({ length: n }, (_, i) => {
      const s = R(30, 60) * (items[i % items.length] === "smoke" ? 1.8 : items[i % items.length] === "sparkle" || items[i % items.length] === "snow" ? 0.75 : 1), p = { id: items[i % items.length], s, rot: R(0, 6.28), vr: R(-1.2, 1.2), a: 1, t0: R(0, mot === "burst" ? 0.15 : 0.5), ph: R(0, 6.28) };
      if (mot === "fall") Object.assign(p, { x: R(0, W), y: R(-H * 0.25, H * 0.85), vx: R(-10, 10), vy: R(60, 140) });
      if (mot === "rain") Object.assign(p, { x: R(-W * 0.3, W), y: R(-H * 0.4, H * 0.9), vx: R(120, 180), vy: R(300, 460), vr: 0, rot: 0.55 });
      if (mot === "rise") Object.assign(p, { x: R(0, W), y: R(H * 0.15, H * 1.2), vx: R(-12, 12), vy: R(-140, -60) });
      if (mot === "drift") Object.assign(p, { x: R(-W * 0.4, W * 0.9), y: R(0, H), vx: R(110, 200), vy: R(-14, 14) });
      if (mot === "burst") { const a = R(0, 6.28), v = R(180, 520); Object.assign(p, { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
      if (mot === "orbit") Object.assign(p, { rad: R(70, Math.min(W, H) * 0.46), ang: (i / n) * 6.28, va: R(0.5, 1.1) * (i % 2 ? 1 : -1) });
      if (mot === "float" || mot === "pop") Object.assign(p, { x: R(0, W), y: R(0, H), vx: R(-8, 8), vy: R(-12, 6) });
      return p;
    });
    let raf = 0, last = performance.now(), T = 0, stopped = false;
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        const t = T - p.t0; if (t < 0) continue;
        if (mot === "orbit") { p.ang += p.va * dt; p.x = cx + Math.cos(p.ang) * p.rad; p.y = cy + Math.sin(p.ang) * p.rad * 0.8; p.a = Math.min(1, t * 2); }
        else if (mot === "burst") { p.vx *= Math.pow(0.12, dt); p.vy = p.vy * Math.pow(0.12, dt) + 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a = Math.max(0, 1 - t / 1.9); }
        else if (mot === "float") { p.x += p.vx * dt + Math.sin(T * 0.9 + p.ph) * 0.3; p.y += p.vy * dt + Math.cos(T * 1.1 + p.ph) * 0.3; p.a = Math.min(1, t * 1.5) * (0.65 + 0.35 * Math.sin(T * 2 + p.ph)); }
        else if (mot === "pop") { const k = (t % 1.6) / 1.6; p.a = Math.sin(k * Math.PI); if (k < dt / 1.6) { p.x = R(0, W); p.y = R(0, H); } }
        else { p.x += (p.vx + Math.sin(T * 1.6 + p.ph) * (mot === "fall" ? 22 : 8)) * dt; p.y += p.vy * dt; p.a = Math.min(1, t * 2.5);
          if (mot === "fall" && p.y > H + 50) { p.y = -40; p.x = R(0, W); }
          if (mot === "rain" && p.y > H + 50) { p.y = R(-200, -40); p.x = R(-W * 0.3, W); }
          if (mot === "rise" && p.y < -60) { p.y = H + 40; p.x = R(0, W); }
          if (mot === "drift" && p.x > W + 60) { p.x = -50; p.y = R(0, H); } }
        if (mot === "rise" && p.id === "smoke") { p.s += dt * 10; p.a *= Math.max(0, Math.min(1, p.y / H + 0.2)); }
        p.rot += p.vr * dt;
        const sc = mot === "pop" ? 0.4 + 0.6 * p.a : 1;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.a));
        ctx.setTransform(dpr * sc, 0, 0, dpr * sc, p.x * dpr, p.y * dpr); ctx.rotate(p.rot);
        ctx.drawImage(sprites[p.id], -p.s / 2 / sc * sc, -p.s / 2, p.s, p.s);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      ctx.globalAlpha = 1;
      if (!stopped) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { stopped = true; cancelAnimationFrame(raf); };
  };
  // Réglages effectifs de l'ouverture : l'ouverture choisie, avec les objets et le style choisis par le vendeur
  MB.introFx = (I) => {
    const pr = window.MB_INTROS.find((x) => x.id === I.fx); if (!pr) return null;
    return { motion: pr.motion, items: I.items && I.items.length ? I.items : pr.items, look: I.look || pr.look, count: pr.count, density: { low: 0.55, normal: 1, high: 1.7 }[I.density || "normal"] || 1 };
  };
})();
