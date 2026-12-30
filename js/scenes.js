/* Scènes premium du catalogue. Un produit en grand, un décor, un mouvement.
   Le rendu vient des réglages du thème : catLayout (mouvement), decor, titre, ton, fiche, puces, prix.
   Les contenants et le volume des produits sont dans emballage.js. */
(function () {
  const { esc, t, $ } = MB, L = window.MB_SCN;
  MB.SCENES = L.m.map((x) => x[0]);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => (x = cl(x), x * x * (3 - 2 * x));
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (c) => "rgb(" + c.map(Math.round) + ")";
  const lum = (c) => { const k = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return k[0] * 0.2126 + k[1] * 0.7152 + k[2] * 0.0722; };
  const clair = () => MB.cfg.theme.mode === "light", NOIR = [10, 9, 14], BLANC = [255, 255, 255];
  // Le texte doit rester lisible : fond foncé en mode sombre, fond clair en mode clair
  const vers = (c, min, max) => { c = c.slice(); for (let i = 0; i < 90 && lum(c) < min; i++) c = mix(c, BLANC, 0.05); for (let i = 0; i < 90 && lum(c) > max; i++) c = c.map((v) => v * 0.96); return c; };
  const lisible = (c) => clair() ? vers(c, 0.5, 1) : vers(c, 0, MB.cfg.theme.jn === "dark" ? 0.035 : 0.15); // « Nuit » choisi par le vendeur : vraiment foncé
  // Couleur la plus vive de la photo, et photo sans fond ou non
  const vues = new Map();
  const analyse = (im) => {
    if (vues.has(im.src)) return vues.get(im.src);
    const cv = document.createElement("canvas"); cv.width = cv.height = 48;
    const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, 48, 48);
    const d = x.getImageData(0, 0, 48, 48).data, S = {};
    for (let k = 0; k < d.length; k += 4) {
      if (d[k + 3] < 200) continue;
      const v = [d[k], d[k + 1], d[k + 2]], M = Math.max(...v), w = (M - Math.min(...v)) / (M || 1) * (M / 255) ** 2.5 + 0.004;
      const o = S[v.map((q) => q >> 5).join()] ||= { w: 0, s: [0, 0, 0] }; o.w += w; v.forEach((q, j) => (o.s[j] += q * w));
    }
    const o = Object.values(S).sort((a, b) => b.w - a.w)[0];
    const r = { c: o ? o.s.map((v) => v / o.w) : null, nu: [0, 47, 47 * 48, 48 * 48 - 1].filter((k) => d[k * 4 + 3] < 30).length >= 2 };
    vues.set(im.src, r); return r;
  };
  // Nom long : deux lignes, coupées à l'espace le plus proche du milieu
  const lignes = (n) => {
    if (n.length < 10 || !n.includes(" ")) return [n];
    const e = [...n].map((c, i) => c === " " ? i : -1).filter((i) => i > 0).sort((a, b) => Math.abs(a - n.length / 2) - Math.abs(b - n.length / 2))[0];
    return [n.slice(0, e), n.slice(e + 1)];
  };
  const ligne = (x) => "<span>" + x + "</span>";
  const titreHtml = (nom, ti) => {
    nom = nom.trim(); const N = nom.toUpperCase();
    if (ti === "bande") return ligne(Array(4).fill(esc(N)).join(" <u>●</u> ") + " <u>●</u> ");
    if (ti === "echo") return Array(4).fill(ligne(esc(N))).join("");
    if (ti === "vertical") return ligne(esc(N));
    if (ti === "fin") return lignes(nom).map((l) => ligne(esc(l))).join("");
    if (ti === "bombe") return lignes(N).map((l, k, A) => { const c = [...l], m = (c.length - 1) / 2 || 1; return ligne(c.map((x, i) => { const u = 1 - ((i - m) / m) ** 2; return '<b style="transform:translateY(' + (A.length > 1 && k ? u * 0.13 : -u * 0.13).toFixed(3) + "em) scaleY(" + (0.86 + u * 0.34).toFixed(3) + ')">' + (x === " " ? "&nbsp;" : esc(x)) + "</b>"; }).join("")); }).join("");
    return lignes(N).map((l) => ligne(esc(l))).join("");
  };

  /* ---------- Décors : des calques, dessinés en CSS et SVG ---------- */
  const svg = (w, h, s) => "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none">' + s + "</svg>") + "\")";
  const alea = (g) => () => (g = (g * 16807) % 2147483647) / 2147483647;
  let images = null;
  const dessins = () => {
    if (images) return images;
    const r = alea(77); let f = "", n = "", e = "";
    // Branches de palmier, floues, pour l'ombre portée sur le mur
    [[330, -30, 118, 330], [420, 130, 160, 300], [60, -40, 66, 250]].forEach(([x, y, a, long]) => {
      const A = a * Math.PI / 180, c = Math.cos(A), s = Math.sin(A);
      for (let k = 1; k < 13; k++) { const u = k / 13, px = x + c * long * u, py = y + s * long * u, l = 105 * Math.sin(u * 2.4 + 0.5); [-1, 1].forEach((z) => (f += '<ellipse cx="' + l / 2 + '" rx="' + l / 2 + '" ry="8.5" transform="translate(' + px.toFixed(0) + " " + py.toFixed(0) + ") rotate(" + (a + z * (62 - u * 28)).toFixed(0) + ')"/>')); }
    });
    for (let i = 0; i < 46; i++) { const x = r() * 800, y = 120 + r() * 120, q = 34 + r() * 60; n += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + q.toFixed(0) + '"/>' + (x < 100 ? '<circle cx="' + (x + 800).toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + q.toFixed(0) + '"/>' : x > 700 ? '<circle cx="' + (x - 800).toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + q.toFixed(0) + '"/>' : ""); }
    for (let i = 0; i < 90; i++) e += '<circle cx="' + (r() * 400).toFixed(0) + '" cy="' + (r() * 800).toFixed(0) + '" r="' + (0.5 + r() * r() * 2).toFixed(1) + '" opacity="' + (0.3 + r() * 0.7).toFixed(2) + '"/>';
    const flou = (q) => '<filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + q + '"/></filter>';
    images = {
      feuilles: svg(480, 480, flou(6) + '<g filter="url(#f)" fill="#000">' + f + "</g>"),
      fenetre: svg(480, 480, flou(9) + '<g filter="url(#f)" transform="skewY(-14)" fill="#fff"><path d="M150 130h110v150H150zM280 130h110v150H280zM150 300h110v150H150zM280 300h110v150H280z"/></g>'),
      nuages: svg(800, 320, flou(13) + '<g filter="url(#f)" fill="#fff">' + n + '<path d="M0 200h800v200H0z"/></g>'),
      etoiles: svg(400, 800, '<g fill="#fff">' + e + "</g>"),
      vague: svg(400, 200, '<path fill="#fff" d="M0 40C70 0 130 0 200 40s130 40 200 0v160H0z"/>'),
      marbre: svg(900, 900, '<filter id="m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0035 .007" numOctaves="5" seed="8"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 .05 .1 .2 .85 .14 .05 .3 .08 0 0 0"/></feComponentTransfer></filter><g transform="rotate(-28 450 450) scale(1.5) translate(-150 -150)"><rect width="900" height="900" filter="url(#m)"/></g>'),
      grain: svg(220, 220, '<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.1 -.35"/></filter><rect width="220" height="220" filter="url(#g)"/>'),
      rond: svg(140, 80, '<path d="M22 44C16 18 60 6 96 12s44 34 20 50-92 12-104-10C6 38 30 14 78 9" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/>')
    };
    const s = document.documentElement.style; Object.keys(images).forEach((k) => s.setProperty("--scn-" + k, images[k]));
    return images;
  };
  const SOL = ["studio", "feuilles", "fenetre", "spots", "carrelage", "niche", "marbre"]; // décors où le produit est posé et projette son ombre
  // Photo de fond du vendeur : posée sur le mur (et reflétée au sol), puis teintée. Les lumières et ombres du décor passent par-dessus.
  const photoHtml = (d) => MB.cfg.theme.bgImg ? '<div class="scn-ph' + (SOL.includes(d) || d === "grille" ? " pose" : "") + '"><b><u></u></b><b><u></u></b></div>' : "";
  // Photo très claire la nuit : on baisse la lumière. Photo très sombre le jour : on laisse passer la couleur du fond.
  const dosePhoto = () => {
    const u = MB.mediaUrl(MB.cfg.theme.bgImg), s = document.documentElement.style; if (!u) return;
    const im = new Image(); im.onload = () => { try {
      const cv = document.createElement("canvas"); cv.width = cv.height = 16; const x = cv.getContext("2d"); x.drawImage(im, 0, 0, 16, 16);
      const d = x.getImageData(0, 0, 16, 16).data; let m = 0; for (let k = 0; k < d.length; k += 4) m += (d[k] * 0.3 + d[k + 1] * 0.6 + d[k + 2] * 0.1) / 65280;
      s.setProperty("--ph-n", cl(0.3 / (m || 0.01), 0.36, 0.72).toFixed(2)); s.setProperty("--ph-j", cl(m * 1.9, 0.4, 1).toFixed(2));
    } catch (e) {} }; im.src = u;
  };
  const decorHtml = (d) => photoHtml(d) + '<i class="a"></i><i class="b"></i><i class="c"></i>';

  /* ---------- Mouvements : où est chaque produit quand il est à d pas du centre ----------
     renvoie [x, y, transform, opacité, plan]. S = { w, h, T, cx, cy, ms, fl, n } ; x et y partent du centre. */
  const P3 = "perspective(1100px) ";
  const pale = (d) => 1 - 0.65 * cl(-d); // au-dessus, derrière le nom : presque effacé
  const deg = (x) => x.toFixed(2) + "deg)", ech = (x) => "scale(" + x.toFixed(3) + ")";
  const MV = {
    affiche: { i: (d, a, S) => [S.y ? 0 : d * S.w * 1.05, S.y ? S.fl + d * S.h * 0.8 : S.fl + a * S.T * 0.1, "rotate(" + deg(d * 26) + ech(1 - cl(a) * 0.25), a > 1 ? 0 : 1, 20] },
    carrousel: { f: 1, n: "haut", anneau: 1, i: (d, a, S) => { const r = d / Math.max(4, S.n) * Math.PI * 2, z = (Math.cos(r) + 1) / 2; return [Math.sin(r) * S.w * 0.4, S.T * 0.12 - (1 - z) * S.T * 0.46 + S.fl * z, ech(0.28 + 0.64 * z ** 1.7) + "rotate(" + deg(-d * 14), 1, z < 0.93 ? 3 : 10 + Math.round(z * 30)]; } },
    vitrine: { n: "ecrase", i: (d, a, S) => { const e = cl(d), s = cl(-d); return [0, S.fl + sm(e) * S.h * 0.5 - sm(s) * S.h * 0.62, "perspective(900px) rotateX(" + deg(e * 50) + "rotateZ(" + deg(e * -34 + s * 22) + ech(1 - 0.72 * sm(e) + 1.1 * sm(s)), d < 0 ? sm(2.1 - a * 3.2) : sm(1.9 - a * 2), d < 0 ? 40 : 20]; } },
    galerie: { f: 1, pan: 1, k: 0.86, n: "fondu", i: (d, a, S) => [d * S.T * 0.62, S.fl * (1 - cl(a)), P3 + "translateZ(" + (-cl(a, 0, 2) * 190).toFixed(0) + "px) rotateY(" + deg(-cl(d, -1, 1) * 58), sm(3.2 - a), 40 - Math.round(a * 6)] },
    cube: { pan: 1, k: 0.86, n: "fondu", i: (d, a, S) => [0, 0, P3 + "translateZ(" + (-S.T / 2).toFixed(0) + "px) " + (S.y ? "rotateY(-12deg) rotateX(" + deg(-d * 90) : "rotateX(-9deg) rotateY(" + deg(d * 90)) + "translateZ(" + (S.T / 2).toFixed(0) + "px)", a > 0.98 ? 0 : 1, 30 - Math.round(a * 10)] },
    cartes: { f: 1, pan: 1, k: 0.88, n: "fondu", i: (d, a, S) => d < 0 ? [S.y ? d * S.w * 0.2 : d * S.w * 1.25, S.y ? d * S.h : a * S.T * 0.15, "rotate(" + deg(d * 24), a > 1 ? 0 : 1, 45] : [0, -d * S.T * 0.085, ech(1 - d * 0.075) + "rotate(" + deg(cl(d) * 4 * (Math.round(d) % 2 ? 1 : -1)), sm(2.6 - d), 40 - Math.round(d * 5)] },
    eventail: { f: 1, pan: 1, k: 0.74, n: "fondu", i: (d, a, S) => { const r = d * 0.3, R = S.T * 1.7; return [Math.sin(r) * R, (1 - Math.cos(r)) * R - (1 - cl(a)) * S.T * 0.07, "rotate(" + deg(r * 57.3) + ech(1 + (1 - cl(a)) * 0.08), sm(3.4 - a), 40 - Math.round(a * 5)]; } },
    roue: { f: 1, n: "haut", roue: 1, i: (d, a, S) => { const r = d * 0.95, R = S.w * 0.98; return [Math.sin(r) * R, (1 - Math.cos(r)) * R + S.fl, "rotate(" + deg(r * 57.3) + ech(1 - cl(a) * 0.35), a > 2 ? 0 : 1, 20]; } },
    piece: { n: "ecrase", i: (d, a, S) => [0, S.fl - Math.sin(cl(a) * Math.PI) * S.T * 0.16, P3 + "rotateY(" + deg(d * 180), a < 0.5 ? 1 : 0, 20] },
    orbite: { f: 3, n: "fondu", anneau: 2, i: (d, a, S) => { const k = sm(1 - a), r = d / S.n * Math.PI * 2 + S.ms / 6500 - Math.PI / 2, z = (Math.sin(r) + 1) / 2; return [Math.cos(r) * S.w * 0.42 * (1 - k), Math.sin(r) * S.T * 0.3 * (1 - k) + S.fl * k, ech(k * 0.78 + (1 - k) * (0.17 + z * 0.1)), k > 0.02 ? 1 : 0.55 + z * 0.45, k > 0.4 ? 25 : z > 0.5 ? 30 : 3]; } },
    tunnel: { f: 1, n: "zoom", i: (d, a, S) => d > 0 ? [Math.sin(d * 2.2) * S.T * 0.3, -sm(d) * S.T * 0.5 + S.fl, ech(0.42 ** d) + "rotate(" + deg(d * 16), sm(2.6 - d), d > 0.5 ? 3 : 20] : [0, a * S.T * 0.5, ech(1 + a * 2.6) + "rotate(" + deg(d * 12), sm(1 - a * 1.5), 40] },
    pendule: { corde: 1, k: 0.86, n: "cote", i: (d, a, S) => { const r = cl(d, -1.2, 1.2) * 1.15 + (S.calme ? 0 : Math.sin(S.ms / 850) * 0.055), R = S.cy + S.T * 0.3; return [Math.sin(r) * R, -(1 - Math.cos(r)) * R + S.T * 0.06, "rotate(" + deg(-r * 57.3), a > 1.1 ? 0 : 1, 20]; } },
    podium: { f: 1, bloc: 1, k: 0.82, n: "fondu", i: (d, a, S) => { const k = sm(1 - a); return [d * S.w * 0.35, (1 - k) * S.T * 0.27, ech(0.52 + k * 0.48), sm(2.4 - a), 20 + Math.round(k * 10)]; } },
    saut: { f: 1, n: "cote", i: (d, a, S) => { const u = Math.abs(Math.sin(d * Math.PI * 2)); return [d * S.w * 0.72, -u * S.T * 0.24, "scale(" + (1 - cl(a) * 0.5 - u * 0.05).toFixed(3) + "," + (1 - cl(a) * 0.5 + u * 0.09).toFixed(3) + ") rotate(" + deg(d * 10), sm(2 - a), 20 - Math.round(a)]; } },
    rebond: { n: "ecrase", i: (d, a, S) => { if (d < 0) return [0, sm(a) * S.h, "rotate(" + deg(d * 40), a > 1 ? 0 : 1, 15]; const k = 1 - cl(d), b = k < 0.45 ? 1 - (k / 0.45) ** 2 : k < 0.75 ? 0.16 * (1 - ((k - 0.6) / 0.15) ** 2) : 0.04 * (1 - ((k - 0.875) / 0.125) ** 2), e = b < 0.03 && d > 0.01 ? 0.07 : 0; return [0, -Math.max(0, b) * S.h * 0.85, "scale(" + (1 + e) + "," + (1 - e) + ") rotate(" + deg(Math.max(0, b) * -22), d >= 1 ? 0 : 1, 25]; } },
    livre: { pan: 2, k: 0.98, n: "fondu", i: (d, a, S) => d < 0 ? [0, 0, P3 + "rotateY(" + deg(-cl(a) * 172), a > 0.98 ? 0 : 1, 45] : [cl(d) * 5, cl(d) * 4, "rotate(0)", d < 2 ? 1 : 0, 40 - Math.round(d * 5)] },
    dechire: { plan: 1, coupe: 1, l: (d, a, S, q) => { const k = d < 0 ? sm(a) : 0; [-1, 1].forEach((s, j) => { const e = q.L[j], net = k < 0.0005; if (e.net !== net) { e.net = net; e.lastChild.style.clipPath = net ? "none" : coupe(s, 0); e.firstChild.style.display = net ? "none" : ""; } e.style.transform = "translate3d(" + (s * k * S.w * 0.72).toFixed(1) + "px," + (k * k * S.h * 0.12).toFixed(1) + "px,0) rotate(" + deg(s * k * 13); vis(e, a < 0.999 && !(net && j), d <= 0 ? 30 : 20); }); return 1; } },
    stores: { cases: [6, 1], n: "cote", i: (d, a, S) => [0, S.fl, "", a > 0.985 ? 0 : 1, 20], k1: (d, a, c, r, S) => "translate3d(0," + ((c % 2 ? 1 : -1) * d * S.h * (0.8 + (c % 3) * 0.12)).toFixed(1) + "px,0)" },
    carreaux: { cases: [4, 4], n: "fondu", i: (d, a, S) => [0, S.fl, "", a > 0.985 ? 0 : 1, d < 0 ? 22 : 20], k1: (d, a, c, r) => { const x = sm(cl(a * 1.9 - ((c * 5 + r * 3) % 7) * 0.13)); return "translate3d(" + (Math.sign(d) * x * 60).toFixed(0) + "px,0,0) rotateY(" + deg(x * 90) + ech(1 - x * 0.5); } },
    relief: { k: 0.96, n: "cote", vol: 1, tour: (d, a, S) => Math.sin(d * 3.14) * 1.1, i: (d, a, S) => [S.y ? 0 : d * S.w * 0.95, S.y ? S.fl + d * S.h * 0.8 : S.fl, ech(1 - cl(a) * 0.3), a > 1.05 ? 0 : 1, 20] },
    // Le contenant arrive fermé, s'ouvre, le produit en sort en tournant ; au swipe tout se referme et repart
    coffret: { cont: 1, k: 0.74, n: "fondu", tour: (d, a, S) => Math.sin(cl(a / 0.6) * 3.14) * 1.1 * Math.sign(d || 1), i: (d, a, S, q) => {
      const k = 1 - sm(a / 0.26), b = q.b; if (!b) return [0, 0, "", 0, 18]; const g = b.g, [x, y] = glisse2(d, a, S), pres = g === MB.GEO.bocal; // du bocal, le produit sort et vient vers toi
      const dep = b.y0 + (g.bord + (g.bas - g.bord) * 0.5) * b.K - S.cy, fin = b.haut - S.cy - S.T * (pres ? 0.3 : 0.37), saut = pres ? Math.sin(cl(k) * Math.PI) * S.T * 0.42 : 0;
      return [x, y + dep + (fin - dep) * k - saut + S.fl * k, ech(0.42 + (pres ? 0.72 : 0.58) * k), a > 0.36 ? 0 : 1, pres && k > 0.62 ? 25 : 18]; } },
    panneaux: { plan: 1, l: (d, a, S, q) => { const e = q.L[0]; e.style.transform = d > 0 ? "translate3d(0," + (cl(d) * S.h).toFixed(1) + "px,0)" : "translate3d(0," + (-cl(a) * S.h * 0.1).toFixed(1) + "px,0) scale(" + (1 - cl(a) * 0.12).toFixed(3) + ")"; e.style.borderRadius = cl(a * 12) * 34 + "px"; vis(e, a < 0.999, d > 0 ? 30 : 20); return 1; } },
    travelling: { n: "loin", i: (d, a, S) => [S.y ? Math.sin(d * 2) * S.w * 0.2 : d * S.w * 1.15, S.y ? S.fl + d * S.h * 0.85 : S.fl + Math.sin(d * 2) * S.T * 0.12, ech(1 - cl(a) * 0.3) + "rotate(" + deg(d * 18), a > 1.2 ? 0 : 1, 20] },
    // Faits pour glisser vers le haut
    etages: { f: 1, etage: 1, k: 0.9, n: "fondu", i: (d, a, S) => [0, d * S.T * 1.16, ech(1 - cl(a) * 0.3), sm(1.5 - a * 1.4), a > 0.5 ? 3 : 20] },
    roulette: { f: 1, n: "ecrase", i: (d, a, S) => { const R = S.T * 1.3; return [0, 0, P3 + "translateZ(" + (-R).toFixed(0) + "px) rotateX(" + deg(-d * 46) + "translateZ(" + R.toFixed(0) + "px)", sm(2.1 - a) * pale(d), a > 0.5 ? 3 : 20]; } },
    spirale: { f: 1, n: "fondu", i: (d, a, S) => { const r = d * 1.15, z = (Math.cos(r) + 1) / 2; return [Math.sin(r) * S.w * 0.36, d * S.T * 0.6 + S.fl, ech(0.3 + 0.7 * z ** 1.5) + "rotate(" + deg(d * 18), sm(2.6 - a) * pale(d), a > 0.5 ? 3 : 20]; } },
    coupure: { cases: [1, 2], n: "ecrase", i: (d, a, S) => [0, S.fl, "", a > 0.985 ? 0 : 1, 20], k1: (d, a, c, r, S) => "translate3d(0," + ((r ? 1 : -1) * sm(a) * S.h * 0.75).toFixed(1) + "px,0)" },
    lames: { cases: [1, 9], n: "cote", i: (d, a, S) => [0, S.fl, "", a > 0.985 ? 0 : 1, 20], k1: (d, a, c, r, S) => "translate3d(" + ((r % 2 ? 1 : -1) * d * S.w * (0.9 + (r % 3) * 0.1)).toFixed(1) + "px,0,0)" },
    levitation: { vol: 1, n: "cote", tour: (d, a, S) => Math.sin(d * 3.14) * 0.95 + (S.calme ? 0 : Math.sin(S.ms / 2100) * 0.25), i: (d, a, S) => [Math.sin(d * 3) * S.w * 0.08, d * S.h * 0.85 + S.fl * 2.4, ech(1 - cl(a) * 0.2), a > 1.05 ? 0 : 1, 20] },
    escalier: { f: 1, n: "cote", i: (d, a, S) => [d * S.w * 0.54, d * S.T * 0.82 + S.fl, ech(1 - cl(a) * 0.45), sm(2.2 - a) * pale(d), a > 0.5 ? 3 : 20] },
    paquet: { pan: 1, k: 0.92, n: "fondu", i: (d, a, S) => d > 0 ? [0, d * S.h * 0.78, "", d > 1.05 ? 0 : 1, 45] : [0, -a * S.T * 0.075, ech(1 - a * 0.08), sm(2.9 - a), 40 - Math.round(a * 5)] },
    fondu: { f: 2, n: "fondu", i: (d, a, S) => [0, S.fl + d * S.T * 0.14, ech(d > 0 ? 1 - cl(d) * 0.25 : 1 + a * 0.4), sm(1 - a * 1.7), 20] },
    arche: { plan: 1, l: (d, a, S, q) => ouvreP(d, a, S, q, (k) => "inset(" + (k * 100).toFixed(1) + "% " + (sm(k) * 12).toFixed(1) + "% 0 round " + (cl(k * 3) * 50).toFixed(1) + "vw " + (cl(k * 3) * 50).toFixed(1) + "vw 0 0)") },
    diagonale: { plan: 1, l: (d, a, S, q) => ouvreP(d, a, S, q, (k) => "polygon(0 " + (k * 135).toFixed(1) + "%,100% " + (k * 135 - 35).toFixed(1) + "%,100% 100%,0 100%)") },
    colonnes: { plan: 1, l: (d, a, S, q) => ouvreP(d, a, S, q, (k) => { let t = ""; for (let i = 0; i < 5; i++) { const y = (sm(cl(k * 1.6 - (4 - i) * 0.15)) * 100).toFixed(1); t += i * 20 + "% " + y + "%," + (i + 1) * 20 + "% " + y + "%,"; } return "polygon(" + t + "100% 100%,0 100%)"; }) },
    iris: { plan: 1, l: (d, a, S, q) => { const e = q.L[0]; e.style.clipPath = d > 0 ? "circle(" + (sm(1 - cl(d)) * Math.hypot(S.w, S.h) * 0.62).toFixed(0) + "px at 50% " + S.cy.toFixed(0) + "px)" : "none"; e.style.transform = d < 0 ? "scale(" + (1 + a * 0.18).toFixed(3) + ")" : "none"; vis(e, a < 0.999, d > 0 ? 30 : 20); return d > 0 ? 0.6 + sm(1 - d) * 0.4 : 1; } }
  };
  // Un écran de couleur en découvre un autre, avec la découpe donnée
  const ouvreP = (d, a, S, q, dec) => { const e = q.L[0]; e.style.clipPath = d > 0 ? dec(cl(d)) : "none"; e.style.transform = d < 0 ? "translate3d(0," + (-cl(a) * S.h * 0.08).toFixed(1) + "px,0)" : "none"; vis(e, a < 0.999, d > 0 ? 30 : 20); return d > 0 ? 0.75 + sm(1 - d) * 0.25 : 1; };
  const glisse2 = (d, a, S) => { const k = sm((a - 0.3) / 0.6) * Math.sign(d); return S.y ? [0, k * S.h * 1.1] : [k * S.w * 1.2, 0]; };
  const HAUT = ["affiche", "vitrine", "piece", "tunnel", "rebond", "stores", "carreaux", "relief", "coffret", "panneaux", "travelling", "iris", "etages", "roulette", "spirale", "coupure", "lames", "levitation", "escalier", "paquet", "fondu", "arche", "diagonale", "colonnes"]; // se glissent vers le haut, comme un fil de vidéos
  const vis = (e, on, z) => { e.style.visibility = on ? "" : "hidden"; e.style.zIndex = z; };
  // Nom du produit : décalage selon le mouvement → [x, y, écrasement, opacité]
  const NM = {
    cote: (d, a, S) => [S.y ? 0 : d * S.w * 0.55, S.y ? d * S.T * 0.8 : 0, 1, sm(1 - a * 1.5)], haut: (d, a, S) => [0, d * S.T * 0.7, 1 - cl(a) * 0.5, sm(1 - a * 1.8)], ecrase: (d, a, S) => [0, 0, 1 - sm(a * 1.6) * 0.9, sm(1 - a * 2.2)],
    fondu: (d, a) => [0, 0, 1, sm(1 - a * 2)], zoom: (d, a, S) => [0, d * S.T * 0.25, 1 - d * 0.3, sm(1 - a * 2)], loin: (d, a, S) => [S.y ? 0 : d * S.w * 1.9, S.y ? d * S.h * 0.6 : 0, 1, sm(1.4 - a * 1.4)]
  };
  const bord = (() => { const r = alea(5), p = []; for (let i = 0; i <= 26; i++) p.push([50 + (r() - 0.5) * 9 + Math.sin(i * 0.7) * 3, i / 26 * 100]); return p; })();
  const coupe = (s, m) => "polygon(" + (s < 0 ? "-20% 0," : "120% 0,") + bord.map(([x, y], i) => (x - s * m * (1 + (i % 3) * 0.6)).toFixed(1) + "% " + y.toFixed(1) + "%").join(",") + (s < 0 ? ",-20% 100%" : ",120% 100%") + ")";

  MB.scene = (list, items, mode) => {
    const th = MB.cfg.theme, val = (k, l) => l.some((x) => x[0] === th[k]) ? th[k] : l[0][0];
    const de = val("decor", L.d), ti = val("titre", L.t), ton = val("ton", L.c), fi = val("fiche", L.f), pu = val("puces", L.n), px = val("prix", L.p);
    const n = items.length, mv = MV[mode] || {}, haut = th.sens === "haut" || (th.sens !== "cote" && HAUT.includes(mode)), boucle = n > 2, calme = !!(MB.reducedMotion && MB.reducedMotion());
    const lu = MB.lumiere(), brille = lu && lu.id === "neon" && !clair(); // null = effets coupés par le vendeur
    dessins(); if (lu) document.documentElement.style.setProperty("--scn-mur", MB.matiere());
    if (th.bgImg) dosePhoto();
    document.querySelectorAll(".scn-bg").forEach((x) => x.remove());
    const fond = document.createElement("div"); fond.className = "scn-bg dec dec-" + de + (calme ? " calme" : "") + (lu ? " reel" : ""); fond.innerHTML = decorHtml(de) + (lu && lu.g ? '<i class="eta" style="background:' + lu.g + '"></i>' : ""); $("#bgshade").after(fond);

    // Couleurs : celle du produit (choisie, sinon lue sur la photo, sinon une teinte proche de la boutique)
    const accent = rgb(/^#[0-9a-f]{6}$/i.test(th.accent) ? th.accent : "#c8321f"), TEINTES = ["#6d3fe0", "#2f55c9", "#b8327e", "#0f7285", "#8a2fb0", "#a8480f"].map(rgb);
    const teinte = (q, c) => {
      q.v = lisible(c);
      q.c = ton === "accent" ? lisible(accent) : ton === "neutre" ? (clair() ? mix([246, 240, 229], c, 0.05) : mix([22, 21, 25], c, 0.06)) : ton === "profond" ? (clair() ? vers(mix(c, BLANC, 0.82), 0.72, 1) : mix(c, NOIR, 0.84)) : q.v;
      q.k = ton === "produit" || ton === "accent" ? (clair() ? mix(q.c, BLANC, 0.45) : mix(q.c, BLANC, 0.1)) : q.v; // cartes et panneaux
      q.t = clair() ? vers(ton === "accent" ? accent : c, 0, 0.09) : ton === "profond" || ton === "neutre" ? vers(c, 0.36, 1) : mix(BLANC, [255, 214, 150], 0.38); // nom en grand
    };
    const habille = (q, e) => { const s = e.style; s.setProperty("--pc", css(q.c)); s.setProperty("--pk", css(q.k)); s.setProperty("--pt", css(q.t)); s.setProperty("--pv", css(q.v)); };
    const Q = items.map((p, i) => { const q = { p }; teinte(q, p.color ? rgb(p.color) : TEINTES[i % TEINTES.length]); return q; });
    const visuel = (p) => { const u = MB.mediaUrl(MB.coverRef(p)); return u ? '<img src="' + esc(u) + '" alt="' + esc(p.name) + '" draggable="false">' : '<b class="scn-e">' + t(p.emoji || "📦") + "</b>"; };
    const prixHtml = (x) => { const pr = MB.promoPct(x); return (x.formats.length > 1 ? "<small>Dès</small> " : "") + MB.money(MB.minPrice(x)) + (pr ? ' <s class="old">' + MB.money(MB.minPrice(x, true)) + "</s>" : ""); };
    const ajoute = (x, e, ou) => { MB.cartAdd(x.id, x.formats[0].id, 1); MB.flyToCart(e); MB.toast(x.name + " ajouté au panier"); const s = document.createElement("div"); s.className = "scn-tamp"; s.textContent = "Ajouté"; s.setAttribute("aria-hidden", "true"); ou.append(s); setTimeout(() => s.remove(), 1500); };
    const lire = (q, el, fin) => {
      const im = $(":scope > img", el); if (!im) return;
      const vu = () => { try { const r = analyse(im); el.classList.toggle("cadre", !r.nu); if (!q.p.color && r.c && Math.max(...r.c) - Math.min(...r.c) > 45) teinte(q, r.c); } catch (e) { el.classList.add("cadre"); } fin(); };
      im.complete && im.naturalWidth ? vu() : im.addEventListener("load", vu, { once: true });
    };

    /* ---------- Mur de cartes : tous les produits, en cartes de couleurs ---------- */
    if (mode === "mur") {
      if (ton === "neutre" || ton === "profond") Q.forEach((q) => (q.k = q.v));
      list.innerHTML = '<div class="scn-m' + (calme ? " calme" : "") + '">' + Q.map((q, i) => {
        const x = q.p, ok = MB.isAvail(x);
        return '<div class="scn-mc" style="--i:' + (i % 8) + '"><a href="#/product/' + encodeURIComponent(x.id) + '"><span class="scn-mi">' + visuel(x) + "</span><b>" + esc(x.name) + '</b><span class="scn-p">' + (ok ? prixHtml(x) : "Rupture") + "</span></a>" + (ok ? '<button data-i="' + i + '" aria-label="' + (x.formats.length > 1 ? "Choisir " : "Ajouter ") + esc(x.name) + '">+</button>' : "") + "</div>";
      }).join("") + "</div>";
      const peint = () => { const c = Q[0].c; fond.style.setProperty("--pc", css(ton === "produit" ? lisible(accent) : c)); list.querySelectorAll(".scn-mc").forEach((e, i) => habille(Q[i], e)); };
      list.querySelectorAll(".scn-mi").forEach((e, i) => lire(Q[i], e, peint)); peint();
      list.querySelectorAll("button").forEach((b) => (b.onclick = () => { const x = Q[+b.dataset.i].p; x.formats.length > 1 ? MB.go("#/product/" + encodeURIComponent(x.id)) : ajoute(x, $("img, .scn-e", b.parentNode), b.parentNode); }));
      const veille = () => { if ($(".scn-m", list) && list.isConnected && !list.closest(".page-old")) return setTimeout(veille, 200); fond.classList.add("fin"); setTimeout(() => fond.remove(), 350); };
      return veille();
    }

    const cote = haut && pu === "points" && n > 1 && n < 13; // glisse vers le haut : repères sur le côté
    const puces = n > 1 && (n < 13 || pu === "mini") ? '<div class="scn-d pu-' + pu + '">' + items.map((p, i) => '<button data-i="' + i + '" aria-label="' + esc(p.name) + '">' + (pu === "mini" ? visuel(p) : "<i><u></u></i>") + "</button>").join("") + "</div>" : "";
    list.innerHTML = '<div class="scn-w"><div class="scn mv-' + mode + " ti-" + ti + " fi-" + fi + " pr-" + px + (calme ? " calme" : "") + (lu ? " reel" : "") + (brille ? " brille" : "") + (haut && mv.f ? " voile" : "") + (mv.cont || SOL.includes(de) ? " sol" : "") + (mode === "livre" && de === "points" ? " gazette" : "") + '" data-noswipe tabindex="0" role="group" aria-label="Produits">' + (cote ? puces : "") +
      '<div class="scn-lum lum-' + de + '"><i></i><i></i></div><div class="scn-s"></div><div class="scn-o"></div><div class="scn-r"></div>' +
      '<div class="scn-f"><button class="scn-t"></button><p></p><div class="scn-l"><span class="scn-p"></span><button class="btn scn-a"></button></div></div><div class="scn-b"><button class="scn-menu" aria-label="Menu" aria-expanded="false"><i></i></button>' + (cote || !puces ? '<span class="scn-x"></span>' : puces) + "</div></div></div>";
    const W = $(".scn-w", list), st = $(".scn", list), fic = $(".scn-f", list), om = $(".scn-o", list), an = $(".scn-r", list), sil = $(".scn-s", list), D = [...list.querySelectorAll(".scn-d button")];
    let p = 0, but = 0, vu = -1, g = null, av = 0, glisse = false, roue = 0, auto = pu === "barres" && n > 1 && n < 13 && !calme, tic = 0;
    const nomHtml = Q.map((q) => titreHtml(q.p.name, ti));
    Q.forEach((q, i) => {
      const a = '<div class="scn-n" aria-hidden="true">' + nomHtml[i] + '</div><div class="scn-i' + (mv.pan ? " pan pan" + mv.pan : "") + (mv.corde ? " corde" : "") + (mv.bloc ? " bloc" : "") + (mv.etage ? " etage" : "") + '" data-m="' + esc(MB.cfg.shop.name) + '">' + visuel(q.p) + "</div>";
      if (mv.plan) {
        q.L = (mv.coupe ? [-1, 1] : [0]).map((s) => { const e = document.createElement("div"); e.className = "scn-c"; e.innerHTML = (s ? '<div class="scn-dc" style="clip-path:' + coupe(s, 0.9) + '"></div>' : "") + '<div class="scn-ci dec dec-' + de + '"' + (s ? ' style="clip-path:' + coupe(s, 0) + '"' : "") + ">" + decorHtml(de) + a + "</div>"; st.prepend(e); return e; });
        q.n = q.L.map((e) => $(".scn-n", e)); q.i = q.L.map((e) => $(".scn-i", e));
      } else { const e = document.createElement("div"); e.className = "scn-g"; e.innerHTML = a; st.prepend(e); q.G = e; q.n = [$(".scn-n", e)]; q.i = [$(".scn-i", e)]; }
      const peint = () => { (q.L || [q.G]).forEach((e) => habille(q, e)); if (vu === i) couleurs(); };
      q.i.forEach((e) => lire(q, e, () => { peint(); if (vu === i) ombre(); q.pret = true; })); q.peint = peint; if (!$(":scope > img", q.i[0])) q.pret = true;
    });
    const couleurs = () => { habille(Q[vu], st); };
    // Ombre à la forme du produit, projetée au sol
    const ombre = () => { const e = Q[vu].i[0]; const plate = !SOL.includes(de) || e.classList.contains("cadre") || mv.pan || mv.plan || mv.corde || mv.bloc || mv.cont || mv.etage; sil.innerHTML = plate ? "" : visuel(Q[vu].p); sil.dataset.on = plate ? "" : "1"; };

    // Hauteur d'écran stable : window.innerHeight bouge avec la barre du navigateur et pendant les transitions
    const sonde = document.createElement("i"); sonde.className = "scn-h"; W.append(sonde);
    const S = { n, calme, y: haut, w: 0, h: 0, T: 0, cx: 0, cy: 0, ms: 0, fl: 0 };
    const mod = (x) => boucle ? ((x % n) + n) % n : cl(x, 0, n - 1);
    const place = () => {
      const vh = sonde.offsetHeight, tete = list.getBoundingClientRect().top + scrollY; W.style.marginTop = -tete + "px"; // la scène passe sous la recherche
      const h = S.h = Math.max(vh, tete + 380); st.style.height = h + "px";
      const w = S.w = st.clientWidth, y0 = tete + 6, libre = fic.offsetTop - y0; S.cx = w * (ti === "vertical" ? 0.57 : 0.5); S.T = Math.min(w * 0.74, libre * 0.68, 460) * (mv.k || 1); S.cy = y0 + libre * (mv.pan ? 0.6 : 0.62); S.cBas = fic.offsetTop - (fi === "ticket" ? 4 : libre * 0.02); S.lib = S.cBas - y0; S.y0 = y0;
      const T = S.T, base = T / (mv.k || 1);
      Q.forEach((q) => {
        q.n.forEach((e) => {
          e.style.transform = "none"; e.style.fontSize = "100px"; const B = e.offsetWidth || 1, nl = e.children.length;
          let fs, sy = 1, x, y; const zone = mv.pan ? Math.max(48, S.cy - T * (mv.pan === 2 ? 0.56 : 0.5) - 10 - y0) : S.cy - base * 0.24 - y0;
          if (ti === "bande") { fs = libre * 0.3; y = y0 + zone * 0.62 - fs * 0.5; x = 0; q.bw = B * fs / 100 / 4; }
          else if (ti === "vertical") { fs = Math.min(100 * libre * 0.94 / B, w * 0.27); x = -B * fs / 200 + fs * 0.52; y = y0 + libre * 0.5 - fs * 0.47; }
          else if (ti === "echo") { fs = Math.min(100 * w * 0.94 / B, libre * 0.9 / nl); sy = cl(libre * 0.92 / (fs * nl * 0.95), 1, 2.6); x = w / 2 - B * fs / 200; y = y0 + libre / 2 - fs * nl * 0.475; }
          else if (ti === "fin") { fs = Math.min(100 * w * 0.86 / B, libre * 0.24 / nl); x = w / 2 - B * fs / 200; y = y0 + libre * 0.02; }
          else { fs = Math.min(100 * w * 0.94 / B, zone * (ti === "bombe" ? 0.86 : 1) / nl / 0.95); const H = fs * nl * 0.95; sy = cl(zone * (ti === "bombe" ? 0.84 : 0.98) / H, 1, ti === "bombe" || ti === "bloc" ? 1.6 : 2.6); x = w / 2 - B * fs / 200; y = y0 + zone - H * sy / 2 - H / 2; }
          e.style.fontSize = fs + "px"; q.N = [x, y, sy];
        });
        q.i.forEach((e) => { const s = e.style; s.width = T + "px"; s.height = (mv.pan === 2 ? T * 1.12 : T) + "px"; s.fontSize = T * 0.62 + "px"; });
      });
      om.style.width = T * 0.86 + "px"; om.style.height = T * 0.15 + "px"; sil.style.width = sil.style.height = T + "px";
      const cote = mv.roue ? w * 1.96 : mv.anneau === 2 ? w * 0.84 : w * 0.86; an.style.width = cote + "px"; an.style.height = (mv.roue ? cote : T * 0.6) + "px";
      const sol = S.cy + T * (ti === "fin" ? 0.3 : 0.24) + "px"; [fond, st].forEach((e) => e.style.setProperty("--sol", sol)); st.style.setProperty("--cy", S.cy + "px"); st.style.setProperty("--T", T + "px"); fond.style.setProperty("--cy", S.cy + "px");
    };
    const pose = (e, x, y, tr, o, z) => { e.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) " + tr; e.style.opacity = o.toFixed(3); e.style.zIndex = z; e.style.visibility = o < 0.005 ? "hidden" : ""; };
    // Ce qui est derrière est un peu flou ; changé par paliers, le flou coûte cher à recalculer
    const net = (q, a) => { const f = !lu || lent || a < 0.4 ? 0 : a < 1.5 ? 1 : 2; if (q.f !== f) { q.f = f; q.i[0].style.filter = f ? "blur(" + (S.T * mv.f * f * 0.009).toFixed(1) + "px)" : ""; } };
    // Morceaux du produit (stores, carreaux) : fabriqués seulement quand il approche
    const morceaux = (q, a) => {
      const e = q.i[0], pres = a < 1.05;
      if (pres === !!q.m) return; if (!pres) { q.m.forEach((x) => x.remove()); q.m = null; return; }
      const src = e.firstElementChild; q.m = []; const [c, r] = mv.cases;
      for (let i = 0; i < c * r; i++) { const k = src.cloneNode(true), x = i % c, y = Math.floor(i / c); k.classList.add("mor"); k.setAttribute("aria-hidden", "true"); k.style.clipPath = "inset(" + y / r * 100 + "% " + (1 - (x + 1) / c) * 100 + "% " + (1 - (y + 1) / r) * 100 + "% " + x / c * 100 + "%)"; e.append(k); q.m.push(k); }
    };
    /* Volume : la photo détourée devient une forme pleine qui tourne. Fabriqué quand le produit approche, libéré quand il s'éloigne */
    const vo = val("volume", L.v), enVol = vo !== "non" && (vo === "oui" ? !mv.cases && !mv.pan && !mv.plan : mv.cont || mv.vol);
    const volume = (q, d, a) => {
      if (!enVol || !q.pret) return; const e = q.i[0];
      if (a > 1.6) { if (q.vol) { q.vol.libere(); q.vol = null; q.fait = false; q.cv.remove(); e.classList.remove("vol"); } return; }
      if (q.vol === undefined || q.vol === null) { if (gros) return; gros = 1; const im = $(":scope > img", e); q.vol = e.classList.contains("cadre") ? false : MB.volume(im || MB.dessinEmoji(q.p.emoji || "📦")) || false; if (q.vol) { q.cv = document.createElement("canvas"); q.cv.width = q.cv.height = 480; e.append(q.cv); e.classList.add("vol"); } }
      if (q.vol && a < 1.05 && !(lent && q.fait && (nb + Q.indexOf(q)) % 2)) q.fait = q.vol.dessine(q.cv, 0.8 * Math.tanh((mv.tour ? mv.tour(d, a, S) : Math.sin(d * 3.14) * 0.9) + (calme ? 0.3 : Math.sin(ms0 / 1300) * 0.4)), 0.1, lu, lu && !lent ? ((mv.tour ? mv.tour(d, a, S) - mv.tour(d - vit, Math.abs(d - vit), S) : vit * 2.6)) : 0);
    };
    let ms0 = 0, nb = 0, vit = 0, lent = 0, pp = 0, dernier = 0;
    let charge = 16, gros = 0; // un seul gros calcul par image, le produit affiché d'abord
    // Contenant : dos, produit, face et bouchon, empilés dans cet ordre
    const contenant = (q, d, a) => {
      if (a > 1.6) { if (q.b) { q.b.L.forEach((c) => c.remove()); q.b = null; } return; }
      if (!q.b && !q.att && q.pret) { q.att = true; MB.contenant(MB.emballageDe(q.p, { forme: (q.p.pack && q.p.pack.forme) || th.contenant })).then((b) => { q.att = false; if (!st.isConnected) return; b.L = [b.dos, b.face, b.cap, b.ferme].filter(Boolean); b.L.forEach((c) => { c.className = "scn-k"; c.style.visibility = "hidden"; st.append(c); }); q.b = b; }).catch(() => { q.att = "non"; }); }
      const b = q.b; if (!b) return; const g = b.g, boc = g === MB.GEO.bocal, K = Math.min(S.lib * (boc ? 0.74 : g === MB.GEO.coffret ? 0.33 : g === MB.GEO.sachet ? 0.66 : 0.58) / (g.bas - g.bord), S.w * 0.8 / (g.lw * 2)), petit = boc ? 0.7 : 0.84;
      if (b.K !== K || b.B !== S.cBas) { b.K = K; b.B = S.cBas; b.y0 = S.cBas - g.bas * K; b.haut = S.cBas - (g.bas - g.bord) * K * petit; b.L.forEach((c) => { c.style.width = c.style.height = K + "px"; }); st.style.setProperty("--rk", (2 * (1 - g.bas) * K).toFixed(1) + "px"); }
      if (a < 0.5) S.cBord = b.haut;
      if (boc && q.vol && !b.plein && !gros) { gros = 1; b.plein = 1; b.dos.getContext("2d").drawImage(MB.remplir(q.vol, g, lu), 0, 0); }
      // Fermé en grand, puis il s'ouvre et recule ; le bocal se penche en plus vers l'arrière
      const o = 1 - sm((a - 0.2) / 0.18), v = a < 0.95 ? 1 : 0, c = 1 - (1 - petit) * o, [gx, gy] = glisse2(d, a, S), x = S.cx - K / 2 + gx, y = S.cBas - 0.25 * K - (g.bas - 0.25) * K * c + gy, tr = (boc ? "perspective(900px) rotate(" + deg(-7 * o) + "rotateX(" + deg(20 * o) : "") + ech(c);
      if (b.ouvre) b.ouvre(o);
      pose(b.dos, x, y, tr, v, 15); pose(b.face, x, y, tr, b.ferme ? v * sm(o * 5) : v, 22); if (b.ferme) pose(b.ferme, x, y, tr, v * (1 - sm(o * 5 - 0.6)), 23);
      if (b.cap) pose(b.cap, x + o * K * 0.34, y - Math.sin(o * 1.9) * K * 0.3, "rotate(" + deg(o * 34) + ech(c), v * (1 - sm((o - 0.55) / 0.4)), 24);
    };
    let amb = calme ? null : MB.ambiance(val("ambiance", L.a), st, S, clair(), () => { const im = $(":scope > img", Q[vu].i[0]); return im && im.complete && im.naturalWidth && !Q[vu].i[0].classList.contains("cadre") ? im : null; },
      () => mv.cont ? [S.cx, (S.cBord || S.cy) + 10, 1 - sm((Math.abs(p - Math.round(p)) - 0.15) / 0.2)] : [S.cx, S.cy + S.T * 0.42, 1], lu);
    const dessine = (ms) => {
      ms0 = ms; nb++; gros = 0; vit = cl(pp - p, -0.2, 0.2); pp = p; if (Math.abs(vit) > 0.1) vit *= 0.6;
      // Téléphone lent : on lâche d'abord le flou, puis l'ambiance, jamais le reste
      const ec = ms - dernier; dernier = ms; if (ec < 200) charge = charge * 0.96 + ec * 0.04; lent = charge > 30 ? 1 : lent; if (charge > 48 && amb) { amb = null; st.querySelectorAll(".scn-am").forEach((c) => c.remove()); }
      if (amb) amb(ms);
      S.ms = ms; S.fl = calme || SOL.includes(de) ? 0 : Math.sin(ms / 900) * S.T * 0.014;
      const x0 = S.cx - S.T / 2, y0 = S.cy - S.T / 2;
      const ici = Q[Math.round(mod(p)) % n]; if (ici) { if (!ici.vol) volume(ici, 0, 0); }
      Q.forEach((q) => {
        const i = Q.indexOf(q); let d = i - p; if (boucle) d = ((d + n / 2) % n + n) % n - n / 2; const a = Math.abs(d), [x, y, sy] = q.N;
        const nom = (m) => { const dx = ti === "bande" ? -((ms / 38 * (calme ? 0 : 1)) % q.bw) : 0; q.n.forEach((e) => pose(e, x + m[0] + dx, y + m[1], (ti === "vertical" ? "rotate(-90deg)" : "") + "scaleY(" + (sy * m[2]).toFixed(3) + ")", m[3], ti === "vertical" ? 36 : 5)); };
        if (mv.plan) { if (a < 1.2 || q.L[0].style.visibility !== "hidden") { const e = mv.l(d, a, S, q); q.i.forEach((b) => pose(b, x0, y0 + S.fl, ech(e), 1, 20)); nom([0, 0, 1, 1]); } return; }
        volume(q, d, a); if (mv.cont) contenant(q, d, a);
        const r = mv.i(d, a, S, q); pose(q.i[0], x0 + r[0], y0 + r[1], r[2], mv.f && !mv.pan ? r[3] * (1 - 0.42 * sm(a)) : r[3], r[4]); if (mv.f) net(q, a); nom(NM[mv.n || "cote"](d, a, S));
        if (mv.cases) { morceaux(q, a); if (q.m) { const bouge = a > 0.004, [c] = mv.cases; q.i[0].classList.toggle("morcele", bouge); if (bouge) q.m.forEach((k, j) => (k.style.transform = mv.k1(d, a, j % c, Math.floor(j / c), S))); } }
      });
      const m = mod(p), i0 = Math.floor(m) % n, i1 = boucle ? (i0 + 1) % n : Math.min(n - 1, i0 + 1), k = sm((m - Math.floor(m)) * 3 - 1), dd = Math.abs(p - Math.round(p));
      fond.style.setProperty("--pc", css(mix(Q[i0].c, Q[i1].c, k)));
      if (th.bgImg) { const u = Math.sin(p * 1.4); fond.style.setProperty("--ph", calme ? "none" : "perspective(900px) translate3d(" + (haut ? "0," + (-u * 16).toFixed(1) + "px" : (-u * 18).toFixed(1) + "px,0") + ",0) rotate" + (haut ? "X(" : "Y(") + (u * 3).toFixed(2) + "deg) scale(" + (1.12 + dd * 0.08).toFixed(3) + ")"); }
      if (de === "nuages" || de === "etoiles" || de === "vagues") fond.style.setProperty("--px", (-p * 40).toFixed(1) + "px");
      fic.style.opacity = (1 - cl(dd * 2.2, 0, 0.85)).toFixed(2);
      const o = mv.plan || mv.corde || mv.bloc || mv.cont || mv.pan || mv.etage ? 0 : 1 - dd * 1.7;
      pose(om, S.cx - S.T * 0.43, S.cy + S.T * (mode === "carrousel" ? 0.44 : 0.4), ech(1 - dd * 0.9), sil.dataset.on ? o * 0.55 : o, 8);
      if (sil.dataset.on) pose(sil, x0, y0, "skewX(-42deg) scaleY(.4)", cl(1 - dd * 3.4) * 0.42, 7);
      if (mv.roue) pose(an, S.cx - S.w * 0.98, S.cy, "rotate(" + deg(-p * 54.4), 0.5, 7); else pose(an, S.cx - parseFloat(an.style.width) / 2, S.cy - S.T * (mv.anneau === 2 ? 0.3 : 0.2), "", mv.anneau ? 0.3 : 0, 7);
      if (auto) { if (document.hidden || g) tic = ms; const f = cl((ms - tic) / 4600); D[vu] && D[vu].style.setProperty("--f", f.toFixed(3)); if (f >= 1) { tic = ms; aller(boucle ? (vu + 1) % n : (vu + 1) % n); } }
      const v = Math.round(m) % n; if (v !== vu) { vu = v; fiche(); }
    };
    const stop = () => { if (auto) { auto = false; D.forEach((b) => b.style.removeProperty("--f")); } };
    const fiche = () => {
      const x = Q[vu].p, ok = MB.isAvail(x), b = $(".scn-a", fic);
      $(".scn-t", fic).textContent = x.name; $("p", fic).textContent = x.desc || x.quality || "";
      const pr = $(".scn-p", fic); pr.innerHTML = "<span>" + prixHtml(x) + "</span>";
      b.disabled = !ok; b.textContent = !ok ? "Rupture" : x.formats.length > 1 ? "Choisir" : "Ajouter";
      const cpt = $(".scn-x", st); if (cpt) cpt.textContent = n > 1 ? vu + 1 + " / " + n : ""; D.forEach((q, i) => { q.setAttribute("aria-current", i === vu); q.classList.toggle("fait", i < vu); q.style.removeProperty("--f"); }); tic = S.ms; MB.ui.scene = x.id;
      const bt = D[vu]; if (bt && pu === "mini") bt.parentNode.scrollTo({ left: bt.offsetLeft - bt.parentNode.clientWidth / 2 + 24, behavior: "smooth" });
      couleurs(); ombre();
    };
    const aller = (i) => {
      if (boucle) { const d = ((i - Math.round(but) + n / 2) % n + n) % n - n / 2; but = Math.round(but) + d; } else but = cl(i, 0, n - 1);
    };
    const ouvrir = () => { const r = Q[vu].i[0].getBoundingClientRect(); MB.ui.flip = { x: r.left, y: r.top, w: r.width, h: r.height, t: Date.now() }; MB.go("#/product/" + encodeURIComponent(Q[vu].p.id)); };
    $(".scn-t", fic).onclick = ouvrir;
    $(".scn-a", fic).onclick = () => { stop(); const x = Q[vu].p; x.formats.length > 1 ? ouvrir() : ajoute(x, $("img, .scn-e", Q[vu].i[0]), st); };
    D.forEach((b) => (b.onclick = () => { stop(); aller(+b.dataset.i); }));
    st.addEventListener("click", (e) => { if (glisse || e.target.closest("button")) return; const x = e.clientX - st.getBoundingClientRect().left, y = e.clientY - st.getBoundingClientRect().top; if (Math.abs(x - S.cx) < S.T / 2 && Math.abs(y - S.cy) < S.T / 2) ouvrir(); });
    st.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && e.target.tagName !== "INPUT") { e.preventDefault(); stop(); vers2(/Up|Down/.test(e.key)); aller(boucle ? (vu + d + n) % n : cl(vu + d, 0, n - 1)); } });
    st.addEventListener("focusin", stop);
    // Les deux sens marchent partout : le mouvement suit le doigt
    const vers2 = (y) => { if (Math.abs(p - Math.round(p)) < 0.03) S.y = y; };
    if (n > 1) {
      const suit = (e) => g.y ? (e.clientY - g.b) / (S.h * 0.55) : (e.clientX - g.a) / (S.w * 0.75);
      st.addEventListener("pointerdown", (e) => { stop(); glisse = false; if (!e.target.closest("button")) g = { a: e.clientX, b: e.clientY, p, t: performance.now() }; });
      st.addEventListener("pointermove", (e) => {
        if (!g) return; const X = Math.abs(e.clientX - g.a), Y = Math.abs(e.clientY - g.b);
        if (!glisse && Math.max(X, Y) > 7) { glisse = true; g.y = Y > X; vers2(g.y); finGeste(); try { st.setPointerCapture(e.pointerId); } catch (x) {} }
        if (glisse) { p = g.p - suit(e); if (!boucle) p = cl(p, -0.25, n - 0.75); but = p; }
      });
      const fin = (e) => { if (!g) return; if (glisse) { const d = suit(e), vite = e.type === "pointerup" && performance.now() - g.t < 350 && Math.abs(d) > 0.06; but = vite ? Math.round(g.p) - Math.sign(d) : Math.round(p); if (!boucle) but = cl(but, 0, n - 1); } g = null; };
      st.addEventListener("pointerup", fin); st.addEventListener("pointercancel", fin);
      st.addEventListener("wheel", (e) => { const y = Math.abs(e.deltaY) > Math.abs(e.deltaX), d = y ? e.deltaY : e.deltaX; if (Math.abs(d) > 12 && performance.now() - roue > 600) { stop(); finGeste(); roue = performance.now(); vers2(y); aller(boucle ? (vu + Math.sign(d) + n) % n : vu + Math.sign(d)); } }, { passive: true });
    }

    // Première visite : on montre le geste, jusqu'au premier glissement
    let geste = null; const cle = "mb_geste_" + mode; const finGeste = () => { if (!geste) return; const e = geste; geste = null; e.classList.add("fin"); setTimeout(() => e.remove(), 300); try { sessionStorage.setItem(cle, "1"); } catch (x) {} };
    let vuG = n < 2; try { vuG = vuG || !!sessionStorage.getItem(cle); } catch (x) {}
    if (!vuG) { geste = document.createElement("div"); geste.className = "scn-geste " + (haut ? "y" : "x"); geste.innerHTML = "<i></i><b>" + (haut ? "Glisse vers le haut" : "Glisse sur le côté") + "</b>"; st.append(geste); }

    // La barre de menu se range derrière un bouton
    const men = $(".scn-menu", st), menu = (on) => { document.body.classList.toggle("nav-ouv", on); men.setAttribute("aria-expanded", on); };
    men.onclick = (e) => { e.stopPropagation(); menu(true); const a = $("#nav a.on"); if (a) a.focus({ preventScroll: true }); }; menu(false);
    st.addEventListener("pointerdown", (e) => { if (!e.target.closest(".scn-menu")) menu(false); });

    // Tous les produits en grille, puis retour en grand sur celui qu'on touche
    const page = list.parentNode; let tout = $(":scope > .scn-tout", page); if (!tout) { tout = document.createElement("button"); tout.className = "scn-tout"; tout.setAttribute("aria-label", "Voir tous les produits"); tout.innerHTML = "<i></i>"; list.before(tout); }
    let gr = null; const fermeG = () => { if (!gr) return; const e = gr; gr = null; document.removeEventListener("keydown", ech2); e.classList.add("fin"); setTimeout(() => e.remove(), 220); }, ech2 = (e) => { if (e.key === "Escape") { fermeG(); tout.focus(); } };
    tout.onclick = () => {
      if (gr) return; stop(); gr = document.createElement("div"); gr.className = "scn-gr"; gr.setAttribute("role", "dialog"); gr.setAttribute("aria-modal", "true"); gr.setAttribute("aria-label", "Tous les produits");
      gr.innerHTML = '<div class="scn-gh"><b>' + n + (n > 1 ? " produits" : " produit") + '</b><button data-x aria-label="Fermer">×</button></div><div class="scn-gl">' + Q.map((q, i) => '<button data-i="' + i + '"' + (i === vu ? ' aria-current="true"' : "") + ">" + '<span class="scn-gi' + (q.i[0].classList.contains("cadre") ? " cadre" : "") + '">' + visuel(q.p) + "</span><b>" + esc(q.p.name) + '</b><span class="scn-p">' + (MB.isAvail(q.p) ? prixHtml(q.p) : "Rupture") + "</span></button>").join("") + "</div>";
      gr.querySelectorAll("[data-i]").forEach((e, i) => habille(Q[i], e));
      gr.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) { p = but = +b.dataset.i; finGeste(); } fermeG(); };
      document.addEventListener("keydown", ech2); document.body.append(gr); $("[data-x]", gr).focus({ preventScroll: true });
    };
    // Retour depuis une fiche : on retombe sur le même produit
    const deb = Math.max(0, items.findIndex((x) => x.id === MB.ui.scene)); p = but = deb; vu = deb;
    Q.forEach((q) => q.peint()); fiche();
    const ro = new ResizeObserver(place); ro.observe(st); ro.observe(fic); window.addEventListener("resize", place); place();
    // La police du nom peut arriver après : on remesure
    if (document.fonts) document.fonts.addEventListener("loadingdone", place);
    const tour = (ms) => {
      if (!st.isConnected || st.closest(".page-old")) { ro.disconnect(); window.removeEventListener("resize", place); if (document.fonts) document.fonts.removeEventListener("loadingdone", place); fond.classList.add("fin"); setTimeout(() => fond.remove(), 350); fermeG(); document.body.classList.remove("nav-ouv"); return; }
      const dt = Math.min(160, ms - av); av = ms; if (!tic) tic = ms;
      if (!g || !glisse) p = calme ? but : p + (but - p) * (1 - Math.exp(-dt / (mv.plan || mode === "livre" || mode === "rebond" ? 260 : mv.cont ? 420 : 150)));
      if (!g && Math.abs(but - p) < 0.0005) p = but;
      dessine(ms); requestAnimationFrame(tour);
    };
    requestAnimationFrame(tour);
  };
})();
