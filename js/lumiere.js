/* Lumière et réalisme des scènes : couleur de la lumière, faisceaux dans la brume, matière des murs, étalonnage.
   Tout se coupe d'un coup avec theme.effets = "non". */
(function () {
  // d : couleur de la lumière principale, c : contre-jour de l'autre côté, f : force des faisceaux, g : étalonnage du décor
  const LUM = {
    rien: { d: [255, 255, 255], c: [255, 255, 255], f: 0, g: "" },
    studio: { d: [255, 250, 240], c: [214, 226, 255], f: 0.16, g: "linear-gradient(140deg, rgba(255,246,228,.5), transparent 45%, rgba(14,16,40,.5))" },
    soleil: { d: [255, 190, 112], c: [255, 104, 88], f: 0.42, g: "linear-gradient(155deg, rgba(255,186,92,.9), rgba(255,120,84,.35) 45%, rgba(40,10,60,.6))" },
    neon: { d: [255, 84, 196], c: [60, 214, 255], f: 0.3, g: "linear-gradient(100deg, rgba(255,40,170,.75), rgba(40,10,80,.35) 50%, rgba(0,190,255,.7))" },
    or: { d: [255, 220, 142], c: [255, 176, 72], f: 0.36, g: "linear-gradient(170deg, rgba(255,214,120,.8), transparent 50%, rgba(56,24,0,.6))" },
    froid: { d: [206, 232, 255], c: [112, 150, 255], f: 0.3, g: "linear-gradient(160deg, rgba(160,212,255,.7), transparent 50%, rgba(6,14,58,.6))" },
    serre: { d: [226, 255, 170], c: [96, 230, 150], f: 0.34, g: "linear-gradient(150deg, rgba(214,255,130,.65), transparent 50%, rgba(0,40,26,.65))" }
  };
  MB.lumiere = () => { const th = MB.cfg.theme; return th.effets === "non" ? null : Object.assign({ id: LUM[th.lumiere] ? th.lumiere : "studio" }, LUM[th.lumiere] || LUM.studio); };
  const toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; }, rgba = (c, a) => "rgba(" + c.join(",") + "," + a + ")";

  /* Les objets prennent la lumière de la pièce : claire du côté de la lampe, colorée en contre-jour */
  MB.eclaire = (cv, L) => {
    if (!L || L.id === "rien") return cv; const x = cv.getContext("2d"), n = cv.width; x.save();
    const g = x.createLinearGradient(n * 0.15, 0, n * 0.85, n * 0.25); g.addColorStop(0, rgba(L.d, 0.26)); g.addColorStop(0.45, rgba(L.d, 0)); g.addColorStop(0.62, rgba(L.c, 0)); g.addColorStop(1, rgba(L.c, 0.3));
    x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(0, 0, n, n);
    const b = x.createLinearGradient(0, n * 0.72, 0, n); b.addColorStop(0, "rgba(0,0,0,0)"); b.addColorStop(1, "rgba(0,0,0,.4)"); x.fillStyle = b; x.fillRect(0, 0, n, n); // assombri près du sol
    x.restore(); return cv;
  };

  // Plâtre et sol : un relief calculé puis éclairé de côté
  let mur = ""; MB.matiere = () => mur || (mur = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360"><filter id="m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".022 .03" numOctaves="5" seed="8" stitchTiles="stitch"/><feDiffuseLighting surfaceScale="3.4" lighting-color="#fff"><feDistantLight azimuth="222" elevation="56"/></feDiffuseLighting></filter><rect width="360" height="360" filter="url(#m)"/></svg>') + '")');

  // Un faisceau flou, avec la brume qui traîne dedans ; dessiné une fois par couleur
  const memo = {};
  const faisceau = (c) => memo[c] || (memo[c] = (() => {
    const w = 72, h = 160, t = toile(w, h), x = t.getContext("2d"), d = x.createImageData(w, h), o = d.data;
    for (let j = 0; j < h; j++) { const v = j / h, l = 3 + v * 30; for (let i = 0; i < w; i++) { const u = (i - w / 2) / l, q = (j * w + i) * 4, br = 0.78 + 0.22 * Math.sin(i * 0.15 + j * 0.084 + Math.sin(j * 0.052) * 3); o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; o[q + 3] = 255 * Math.exp(-u * u * 2.6) * (1 - v) ** 1.25 * Math.min(1, v * 14) * br; } }
    x.putImageData(d, 0, 0); return t;
  })());
  MB.faisceaux = (x, L, T, W, haut, bas, clair) => {
    if (!L.f) return; const H = (bas - haut) * 1.25; x.save(); if (!clair) x.globalCompositeOperation = "lighter";
    (L.id === "neon" ? [[-0.02, -0.5, L.d], [0.1, -0.2, L.d], [1.02, 0.5, L.c], [0.9, 0.2, L.c]] : [[-0.04, -0.62, L.d], [0.1, -0.42, L.d], [0.26, -0.26, L.d], [1.05, 0.55, L.c]]).forEach(([px, a, c], i) => {
      x.save(); x.globalAlpha = L.f * (clair ? 1.25 : 1) * (0.72 + 0.28 * Math.sin(T * 0.5 + i * 2.1)); x.translate(px * W, haut - H * 0.12); x.rotate(a + Math.sin(T * 0.17 + i * 1.7) * 0.07); x.drawImage(faisceau(c), -W * 0.27, 0, W * 0.54, H); x.restore();
    }); x.restore();
  };
})();
