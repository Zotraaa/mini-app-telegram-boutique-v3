/* Contenants vierges (images rendues en 3D) : la marque, les textes et les couleurs sont posés ici, à partir des réglages.
   MB.contenant() fabrique le dos, la face et le bouchon ; MB.volume() donne du volume à une photo détourée. */
(function () {
  const GEO = {"pot":{"l":3.337,"h":1.05,"p":[[0.1434,0.3607,0.7357],[0.1328,0.3733,0.7532],[0.1299,0.3864,0.7713],[0.1348,0.3997,0.7895],[0.1479,0.4128,0.8075],[0.1693,0.4254,0.8249],[0.1986,0.4373,0.8412],[0.2355,0.4481,0.856],[0.2793,0.4574,0.8688],[0.329,0.4649,0.8792],[0.3833,0.4706,0.8869],[0.4408,0.474,0.8916],[0.5,0.4752,0.8932],[0.5592,0.474,0.8916],[0.6167,0.4706,0.8869],[0.671,0.4649,0.8792],[0.7207,0.4574,0.8688],[0.7645,0.4481,0.856],[0.8014,0.4373,0.8412],[0.8307,0.4254,0.8249],[0.8521,0.4128,0.8075],[0.8652,0.3997,0.7895],[0.8701,0.3864,0.7713],[0.8672,0.3733,0.7532],[0.8566,0.3607,0.7357]],"bas":0.9686,"bord":0.2013,"lr":0.2918,"lw":0.3618},"plat":{"l":3.686,"h":0.66,"p":[[0.0685,0.4096,0.667],[0.0552,0.4278,0.6887],[0.0511,0.4467,0.7112],[0.0566,0.4658,0.7339],[0.072,0.4848,0.7565],[0.0975,0.5032,0.7784],[0.1328,0.5204,0.7989],[0.1775,0.5361,0.8175],[0.2306,0.5497,0.8336],[0.2911,0.5607,0.8468],[0.3574,0.569,0.8565],[0.4276,0.574,0.8625],[0.5,0.5757,0.8645],[0.5724,0.574,0.8625],[0.6426,0.569,0.8565],[0.7089,0.5607,0.8468],[0.7694,0.5497,0.8336],[0.8225,0.5361,0.8175],[0.8672,0.5204,0.7989],[0.9025,0.5032,0.7784],[0.928,0.4848,0.7565],[0.9434,0.4658,0.7339],[0.9489,0.4467,0.7112],[0.9448,0.4278,0.6887],[0.9315,0.4096,0.667]],"bas":0.9187,"bord":0.2869,"lr":0.3562,"lw":0.4407},"metal":{"l":3.023,"h":1.42,"p":[[0.1807,0.283,0.7825],[0.1717,0.2931,0.7985],[0.1695,0.3036,0.815],[0.1743,0.3142,0.8316],[0.1864,0.3246,0.848],[0.2058,0.3346,0.8638],[0.2322,0.344,0.8785],[0.2652,0.3525,0.8918],[0.3043,0.3599,0.9033],[0.3484,0.3658,0.9126],[0.3966,0.3702,0.9195],[0.4476,0.373,0.9237],[0.5,0.3739,0.9252],[0.5524,0.373,0.9237],[0.6034,0.3702,0.9195],[0.6516,0.3658,0.9126],[0.6957,0.3599,0.9033],[0.7348,0.3525,0.8918],[0.7678,0.344,0.8785],[0.7942,0.3346,0.8638],[0.8136,0.3246,0.848],[0.8257,0.3142,0.8316],[0.8305,0.3036,0.815],[0.8283,0.2931,0.7985],[0.8193,0.283,0.7825]],"bas":0.9538,"bord":0.1832,"lr":0.2866,"lw":0.3213},"bocal":{"l":1.936,"h":0.64,"p":[[0.1945,0.5511,0.7781],[0.2096,0.5582,0.7867],[0.2271,0.565,0.7949],[0.2469,0.5714,0.8026],[0.2689,0.5773,0.8098],[0.2929,0.5827,0.8162],[0.3188,0.5875,0.822],[0.3464,0.5916,0.827],[0.3754,0.5951,0.8312],[0.4055,0.5978,0.8345],[0.4365,0.5998,0.8369],[0.4681,0.601,0.8383],[0.5,0.6014,0.8388],[0.5319,0.601,0.8383],[0.5635,0.5998,0.8369],[0.5945,0.5978,0.8345],[0.6246,0.5951,0.8312],[0.6536,0.5916,0.827],[0.6812,0.5875,0.822],[0.7071,0.5827,0.8162],[0.7311,0.5773,0.8098],[0.7531,0.5714,0.8026],[0.7729,0.565,0.7949],[0.7904,0.5582,0.7867],[0.8055,0.5511,0.7781]],"bas":0.9673,"bord":0.1782,"lr":0.2809,"lw":0.3389},"etui":{"l":1.24,"h":1.36,"p":[[0.2599,0.3997,0.8906],[0.2799,0.3997,0.8906],[0.2999,0.3997,0.8906],[0.3199,0.3997,0.8906],[0.3399,0.3997,0.8906],[0.3599,0.3997,0.8906],[0.3799,0.3997,0.8906],[0.4,0.3997,0.8906],[0.42,0.3997,0.8906],[0.44,0.3997,0.8906],[0.46,0.3997,0.8906],[0.48,0.3997,0.8906],[0.5,0.3997,0.8906],[0.52,0.3997,0.8906],[0.54,0.3997,0.8906],[0.56,0.3997,0.8906],[0.58,0.3997,0.8906],[0.6,0.3997,0.8906],[0.6201,0.3997,0.8906],[0.6401,0.3997,0.8906],[0.6601,0.3997,0.8906],[0.6801,0.3997,0.8906],[0.7001,0.3997,0.8906],[0.7201,0.3997,0.8906],[0.7401,0.3997,0.8906]],"bas":0.8863,"bord":0.3085,"lr":0.2026,"lw":0.2882},"sachet":{"l":1.2,"h":1.26,"p":[[0.3075,0.3762,0.783],[0.3231,0.3778,0.7872],[0.3389,0.3792,0.7907],[0.3547,0.3803,0.7932],[0.3707,0.3812,0.795],[0.3868,0.3817,0.796],[0.4029,0.3819,0.7962],[0.4191,0.3818,0.7961],[0.4353,0.3817,0.7962],[0.4515,0.3815,0.7963],[0.4677,0.3813,0.7964],[0.4838,0.3812,0.7965],[0.5,0.3811,0.7966],[0.5162,0.3812,0.7966],[0.5323,0.3813,0.7965],[0.5485,0.3815,0.7963],[0.5647,0.3816,0.7961],[0.5809,0.3818,0.796],[0.5971,0.3818,0.7959],[0.6132,0.3817,0.7956],[0.6293,0.3811,0.7946],[0.6453,0.3803,0.7929],[0.6611,0.3792,0.7905],[0.6769,0.3778,0.7874],[0.6925,0.3763,0.7835]],"bas":0.8928,"bord":0.1998,"lr":0.2437,"lw":0.279},"flacon":{"l":1.976,"h":1.13,"p":[[0.33,0.4705,0.7956],[0.326,0.4764,0.8041],[0.3256,0.4825,0.8128],[0.329,0.4885,0.8214],[0.3361,0.4945,0.8298],[0.3468,0.5001,0.8379],[0.3611,0.5054,0.8454],[0.3787,0.5101,0.8521],[0.3992,0.5142,0.8578],[0.4221,0.5174,0.8625],[0.447,0.5198,0.8659],[0.4732,0.5213,0.868],[0.5,0.5218,0.8687],[0.5268,0.5213,0.868],[0.553,0.5198,0.8659],[0.5779,0.5174,0.8625],[0.6008,0.5142,0.8578],[0.6213,0.5101,0.8521],[0.6389,0.5054,0.8454],[0.6532,0.5001,0.8379],[0.6639,0.4945,0.8298],[0.671,0.4885,0.8214],[0.6744,0.4825,0.8128],[0.674,0.4764,0.8041],[0.67,0.4705,0.7956]],"bas":0.9153,"bord":0.3321,"lr":0.053,"lw":0.1707}};
  const N = 560, B = 440;
  const LARG = { pot: 0.44, plat: 0.46, metal: 0.44, bocal: 0.8, etui: 0.84, sachet: 0.9, flacon: 0.42 }; // part de l'étiquette bien visible de face
  GEO.coffret = { bas: 0.838, bord: 0.55, lr: 0.3, lw: 0.337 };
  MB.GEO = GEO;
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }, hex = (h, d) => /^#[0-9a-f]{6}$/i.test(h || "") ? h : d;
  const clair = (h) => { const c = rgb(h); return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 140; };
  const toile = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; };
  const imgs = {}, img = (u) => imgs[u] || (imgs[u] = new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; non(new Error("Image introuvable")); }; i.src = u; }));
  const feuilles = {};
  const feuille = (f) => feuilles[f] || (feuilles[f] = img("scene/c-" + f + ".webp").then((im) => {
    const n = Math.round(im.naturalWidth / N), c = toile(im.naturalWidth, N), x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    return Array.from({ length: n }, (_, i) => x.getImageData(i * N, 0, N, N).data);
  }));

  /* Ce qui est écrit : réglages du produit, sinon ceux de la boutique, sinon une valeur logique. Champ vidé exprès = rien d'écrit */
  MB.emballageDe = (p, plus) => {
    const c = MB.cfg, th = c.theme, a = Object.assign({}, c.emballage, p && p.pack, plus), v = (k, d) => a[k] == null ? d : a[k], cat = p && MB.category(p.catId);
    const forme = a.forme && GEO[a.forme] ? a.forme : GEO[th.contenant] ? th.contenant : "coffret", noir = forme === "sachet" || forme === "etui";
    const ac = hex(th.accent, "#8b5cf6"), etiq = hex(a.etiq, noir ? "#121214" : forme === "coffret" ? ac : "#f4f1ea");
    return { forme, marque: v("marque", c.shop.name || ""), nom: v("nom", p ? p.name : "Nom du produit"), type: v("type", cat ? cat.name : ""), mention: v("mention", p && /cbd/i.test(p.name + (cat ? cat.name : "") + p.desc) ? "THC < 0,3 %" : ""), plus: v("plus", ""), logo: !!a.logo && MB.mediaUrl(c.shop.logoImg), lum: MB.lumiere(), police: a.police || th.fontDisplay, fond: a.fond ? MB.mediaUrl(a.fond) : "", texture: a.texture ? MB.mediaUrl(a.texture) : "", textes: a.textes !== false,
      etiq, encre: hex(a.encre, clair(etiq) ? "#17151c" : "#ffffff"), corps: hex(a.corps, forme === "metal" ? etiq : "#121214"), bouchon: hex(a.bouchon, forme === "metal" || forme === "bocal" ? "#dcdce0" : "#121214") };
  };

  // Image posée en remplissant la zone, sans la déformer
  const couvre = (x, im, X, Y, W, H) => { const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = W / k, h = H / k; x.drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) / 2, w, h, X, Y, W, H); };
  const PART = (f) => GEO[f].l / GEO[f].h > 2 && f !== "bocal" || f === "metal" || f === "flacon" ? 0.8 : 1; // l'étiquette fait le tour : on ne voit que l'avant
  // Étiquette à plat, aux vraies proportions : les lettres ne sont jamais écrasées
  const etiquette = async (o, g) => {
    const H = 620, W = Math.round(H * g.l / g.h), c = toile(W, H), x = c.getContext("2d"), L = W * LARG[o.forme], F = '"' + o.police + '", "Manrope", sans-serif';
    x.fillStyle = o.etiq; x.fillRect(0, 0, W, H); if (o.fond) try { const im = await img(o.fond), w = W * PART(o.forme); couvre(x, im, (W - w) / 2, 0, w, H); x.shadowColor = clair(o.encre) ? "rgba(0,0,0,.75)" : "rgba(255,255,255,.85)"; x.shadowBlur = 16; } catch (e) {} if (!o.textes) return c;
    x.fillStyle = x.strokeStyle = o.encre; x.textAlign = "center"; x.textBaseline = "middle";
    try { MB.loadFont(o.police); await Promise.race([document.fonts.load("800 80px " + F, o.nom || "A"), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
    const taille = (t, max, w, gr) => { x.font = gr + " 100px " + F; return Math.min(max, 100 * w / (x.measureText(t).width || 1)); };
    const ecrit = (t, y, max, gr, al, w) => { if (!t) return 0; const s = taille(t, max, w || L, gr); x.font = gr + " " + s + "px " + F; x.globalAlpha = al; x.fillText(t, W / 2, y); x.globalAlpha = 1; return s; };
    const large = L > H * 1.35, nom = o.nom.trim(); let li = [nom];
    const mots = nom.split(/\s+/); if (mots.length > 1) { // une ou deux lignes : ce qui donne les plus grandes lettres
      let best = taille(nom, large ? 230 : 190, L, 800);
      for (let i = 1; i < mots.length; i++) { const q = [mots.slice(0, i).join(" "), mots.slice(i).join(" ")], s = Math.min(150, ...q.map((l) => taille(l, 150, L, 800))); if (s > best * (large ? 1.25 : 1.05)) { best = s; li = q; } }
    }
    let haut = 0; if (o.logo) try { const im = await img(o.logo), k = Math.min(L * 0.7 / im.naturalWidth, 130 / im.naturalHeight); x.drawImage(im, W / 2 - im.naturalWidth * k / 2, 105 - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); haut = 1; } catch (e) {}
    if (!haut) ecrit(o.marque, 96, 78, 700, 1, L * 0.8);
    const s = Math.min(...li.map((l) => taille(l, li.length > 1 ? 150 : large ? 230 : 190, L, 800))), y0 = 300 - (li.length - 1) * s * 0.5; li.forEach((l, i) => ecrit(l, y0 + i * s * 1.02, s, 800, 1));
    const bas = [o.type, o.mention, o.plus].filter(Boolean), pas = bas.length > 2 ? 52 : 62; bas.forEach((l, i) => ecrit(l, 552 - (bas.length - 1 - i) * pas, i ? 50 : 60, i ? 500 : 600, i ? 0.88 : 1, L * 0.95));
    return c;
  };
  // Pose l'étiquette sur l'arrondi, colonne par colonne
  const pose = (x, e, g) => {
    const plat = toile(N), y = plat.getContext("2d"), n = g.p.length - 1, sous = 6;
    for (let i = 0; i < n; i++) for (let j = 0; j < sous; j++) {
      const m = (k, t) => g.p[i][k] + (g.p[i + 1][k] - g.p[i][k]) * t, a = j / sous, b = (j + 1) / sous, x0 = m(0, a) * N, x1 = m(0, b) * N; if (x1 - x0 < 0.05) continue; // l'arrière ne se voit pas
      y.drawImage(e, (i + a) / n * e.width, 0, e.width / n / sous, e.height, x0, m(1, a) * N, x1 - x0 + 0.8, (m(2, a) - m(1, a)) * N);
    }
    x.globalCompositeOperation = "multiply"; x.drawImage(plat, 0, 0); x.globalCompositeOperation = "source-over";
  };
  // couleur × lumière, puis les reflets par-dessus
  const teinte = (D, R, c, garde) => {
    const out = new ImageData(N, N), o = out.data;
    for (let i = 0; i < o.length; i += 4) { const k = garde ? garde(i) : [1, 1]; for (let j = 0; j < 3; j++) o[i + j] = D[i + j] * (1 + (c[j] / 255 - 1) * k[1]); o[i + 3] = D[i + 3] * k[0]; }
    return out;
  };
  const reflets = (cv, R, garde, fort) => { const x = cv.getContext("2d"), d = x.getImageData(0, 0, N, N), o = d.data; for (let i = 0; i < o.length; i += 4) { const s = R[i] * fort * garde(i); if (s < 1) continue; const a = o[i + 3] / 255, A = Math.max(a, s / 255); for (let j = 0; j < 3; j++) o[i + j] = Math.min(255, (o[i + j] * a + s) / A); o[i + 3] = A * 255; } x.putImageData(d, 0, 0); };
  const peint = (d) => { const c = toile(N); c.getContext("2d", { willReadFrequently: true }).putImageData(d, 0, 0); return c; };

  MB.contenant = async (o) => {
    if (o.forme === "coffret") return coffret(o);
    const g = GEO[o.forme], T = await feuille(o.forme), [D, R, C, I, BD, BR] = T, e = await etiquette(o, g), co = rgb(o.corps), bo = rgb(o.bouchon), un = () => 1;
    const face = (D, R, C, creux) => { const c = peint(teinte(D, R, co, (i) => [creux ? 1 - I[i] / 255 : 1, C[i] / 255])); pose(c.getContext("2d"), e, g); reflets(c, R, creux ? (i) => 1 - I[i] / 255 : un, 0.9); return c; };
    const r = { g, face: face(D, R, C, true), cap: peint(teinte(BD, BR, bo)) }; reflets(r.cap, BR, un, 0.9);
    r.dos = peint(teinte(D, R, co, (i) => [I[i] / 255, 0])); if (o.forme !== "bocal") reflets(r.dos, R, (i) => I[i] / 255, 0.8);
    if (T[6]) { // pochon fermé : la zone de l'étiquette vient de sa forme, pas du rendu
      const z = toile(N), q = z.getContext("2d"), haut = g.p.map((k) => [k[0] * N, k[1] * N]), bas = g.p.map((k) => [k[0] * N, k[2] * N]).reverse(); q.beginPath(); haut.concat(bas).forEach(([u, v]) => q.lineTo(u, v)); q.fill();
      const m = q.getImageData(0, 0, N, N).data, C6 = T[8].slice(); for (let i = 0; i < m.length; i += 4) C6[i] = 255 - m[i + 3]; r.ferme = face(T[6], T[7], C6, false);
    }
    if (o.forme === "bocal" && document.documentElement.classList.contains("light")) { // sur fond clair, le bord du verre fonce : sinon le bocal disparaît
      const x = r.face.getContext("2d"), d = x.getImageData(0, 0, N, N), q = d.data;
      for (let i = 0; i < q.length; i += 4) { if (R[i] < 14) continue; const h = q[i + 3] / 255, u = (0.1 + 0.5 * Math.min(1, Math.max(0, (R[i] - 44) / 46))) * (1 - h), A = h + u; [52, 66, 104].forEach((c, j) => { q[i + j] = (q[i + j] * h + c * u) / A; }); q[i + 3] = A * 255; }
      x.putImageData(d, 0, 0);
    }
    [r.dos, r.face, r.cap, r.ferme].forEach((c) => c && MB.eclaire(c, o.lum));
    r.entier = toile(N); const x = r.entier.getContext("2d"); if (!r.ferme) x.drawImage(r.dos, 0, 0); x.drawImage(r.ferme || r.face, 0, 0); x.drawImage(r.cap, 0, 0);
    return r;
  };

  /* Coffret : 16 images d'ouverture, teintées à la couleur choisie, avec la marque imprimée dessus */
  const coffret = async (o) => {
    const [te, fi, av] = await Promise.all(["teinte", "fixe", "avant"].map((k) => img("scene/coffret-" + k + ".webp"))), dos = toile(B), face = toile(B), x = dos.getContext("2d"), y = face.getContext("2d"), t = toile(B), z = t.getContext("2d");
    let tex = null; if (o.texture) try { tex = await img(o.texture); } catch (e) {} // texture du vendeur, sur tout le coffret
    const teint = (im, sx, sy, vers) => { z.globalCompositeOperation = "source-over"; z.clearRect(0, 0, B, B); z.drawImage(im, sx, sy, B, B, 0, 0, B, B); z.globalCompositeOperation = "multiply"; z.fillStyle = o.etiq; z.fillRect(0, 0, B, B); if (tex) { z.globalCompositeOperation = "source-over"; couvre(z, tex, 0, 0, B, B); z.globalCompositeOperation = "multiply"; z.drawImage(im, sx, sy, B, B, 0, 0, B, B); } z.globalCompositeOperation = "destination-in"; z.drawImage(im, sx, sy, B, B, 0, 0, B, B); vers.drawImage(t, 0, 0); };
    const marque = toile(B), m = marque.getContext("2d"), F = '"' + o.police + '", "Manrope", sans-serif', cx = B / 2, cy = B * 0.70;
    try { MB.loadFont(o.police); await Promise.race([document.fonts.load("800 40px " + F, o.marque || "A"), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
    let fait = o.textes ? 0 : 1; if (o.fond) try { const im = await img(o.fond); m.save(); m.beginPath(); m.rect(B * 0.2, B * 0.615, B * 0.6, B * 0.205); m.clip(); couvre(m, im, B * 0.2, B * 0.615, B * 0.6, B * 0.205); m.restore(); } catch (e) {} if (o.logo && !fait) try { const im = await img(o.logo), k = Math.min(200 / im.naturalWidth, 72 / im.naturalHeight); m.drawImage(im, cx - im.naturalWidth * k / 2, cy - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); fait = 1; } catch (e) {}
    if (!fait) { m.font = "800 100px " + F; const s = Math.min(46, 100 * 215 / (m.measureText(o.marque).width || 1)); m.font = "800 " + s + "px " + F; m.textAlign = "center"; m.textBaseline = "middle"; m.fillStyle = o.encre; m.shadowColor = clair(o.encre) ? "rgba(0,0,0,.4)" : "rgba(255,255,255,.35)"; m.shadowOffsetY = 1; m.shadowBlur = 1; m.globalAlpha = 0.94; m.fillText(o.marque, cx, cy); }
    let k0 = -1; const ouvre = (k) => { k = Math.round(k * 15); if (k === k0) return; k0 = k; const sx = k % 4 * B, sy = (k >> 2) * B; x.clearRect(0, 0, B, B); x.drawImage(fi, sx, sy, B, B, 0, 0, B, B); teint(te, sx, sy, x); y.clearRect(0, 0, B, B); if (k > 1) teint(av, 0, 0, y); y.drawImage(marque, 0, 0); MB.eclaire(dos, o.lum); MB.eclaire(face, o.lum); };
    ouvre(0); const entier = toile(B), q = entier.getContext("2d"); q.drawImage(dos, 0, 0); q.drawImage(face, 0, 0);
    return { g: GEO.coffret, dos, face, cap: null, ouvre, entier };
  };

  /* ---------- Volume : la photo détourée est gonflée en forme pleine, éclairée, et elle tourne ---------- */
  let gl = null, prog = null, loc = null, casse = false; const T = 480;
  const moteur = () => {
    if (gl || casse) return gl; const c = toile(T); gl = c.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) { casse = true; return null; }
    c.addEventListener("webglcontextlost", () => { casse = true; gl = null; });
    const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec3 p;attribute vec3 n;attribute vec2 u;uniform vec2 a;varying vec2 v;varying vec3 m,tx,ty,no;varying float ep;vec3 r(vec3 q){float c=cos(a.x),s=sin(a.x);q=vec3(c*q.x+s*q.z,q.y,c*q.z-s*q.x);c=cos(a.y);s=sin(a.y);return vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z);}void main(){v=u;no=n;ep=abs(p.z);m=r(n);tx=r(vec3(1.,0.,0.));ty=r(vec3(0.,1.,0.));vec3 q=r(p);float w=1.-q.z*.22;gl_Position=vec4(q.x*.94,q.y*.94,-q.z*.4*w,w);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec2 v;varying vec3 m,tx,ty,no;varying float ep;uniform sampler2D t,q;uniform vec3 L1,L2;uniform float R;" +
      "void main(){vec4 c=texture2D(t,v);if(c.a<.4)discard;vec3 b=c.rgb/c.a,n=normalize(m),g=normalize(no);" +
      // Sur les côtés, la photo vue de face s'étirerait : on y déplie la matière voisine, un peu floue et dans l'ombre
      "float cote=smoothstep(.3,.72,1.-abs(g.z));vec2 w=v+vec2(-g.x,g.y)*ep*.5;vec4 z=texture2D(t,w,.6);b=mix(b,z.a>.4?z.rgb/z.a:b,cote)*(1.-.22*cote);float bord=smoothstep(.4,.75,c.a);" +
      "if(R<.5){float d=max(dot(n,vec3(-.436,.567,.698)),0.),s=pow(max(dot(n,vec3(-.264,.396,.88)),0.),26.);gl_FragColor=vec4(b*(.5+.62*d)+s*.10,1.)*bord;return;}" +
      "vec4 k=mix(texture2D(q,v),texture2D(q,w),cote);float tr=(1.-abs(n.z))*max(n.x*.57+.4,0.);n=normalize(n+tx*(k.r*2.-1.)*1.3+ty*(k.g*2.-1.)*1.3);" + // relief lu sur la photo
      "float ao=k.b*1.2,ru=k.a,d1=max(dot(n,vec3(-.507,.571,.645)),0.),d2=max(dot(n,vec3(.958,.282,.056)),0.),s=pow(max(dot(n,vec3(-.28,.315,.907)),0.),70.-60.*ru)*(.42-.36*ru);" + // creux plus sombres ; clair = lisse, sombre = mat
      "float f=1.-max(n.z,0.);f*=f*f;vec3 ciel=mix(vec3(.11),mix(L1,L2,clamp(n.x+.5,0.,1.)),clamp(n.y+.5,0.,1.));" + // le décor se reflète sur les bords
      "vec3 o=b*ao*(.42+L1*d1*.85+L2*d2*.45)+b*L2*tr*.7+L1*s+ciel*f*.32;o=clamp(o,0.,1.);o=mix(o,o*o*(3.-2.*o),.32);gl_FragColor=vec4(o,1.)*bord;}"));
    gl.linkProgram(prog); gl.useProgram(prog); loc = { p: gl.getAttribLocation(prog, "p"), n: gl.getAttribLocation(prog, "n"), u: gl.getAttribLocation(prog, "u"), a: gl.getUniformLocation(prog, "a"), L1: gl.getUniformLocation(prog, "L1"), L2: gl.getUniformLocation(prog, "L2"), R: gl.getUniformLocation(prog, "R") }; gl.uniform1i(gl.getUniformLocation(prog, "t"), 0); gl.uniform1i(gl.getUniformLocation(prog, "q"), 1);
    gl.enable(gl.DEPTH_TEST); gl.viewport(0, 0, T, T); return gl;
  };
  MB.volume = (src) => {
    if (!moteur()) return null;
    const G = 84, k = G + 1, w0 = src.naturalWidth || src.width, h0 = src.naturalHeight || src.height, e = Math.min(512 / w0, 512 / h0), tx = toile(512), X = tx.getContext("2d", { willReadFrequently: true }); X.drawImage(src, 256 - w0 * e / 2, 256 - h0 * e / 2, w0 * e, h0 * e);
    const px = X.getImageData(0, 0, 512, 512).data, al = (i, j) => { const q = (Math.min(511, Math.round(j / G * 511)) * 512 + Math.min(511, Math.round(i / G * 511))) * 4; return px[q + 3] > 110 ? 1 : 0; };
    // Distance au bord → épaisseur ronde
    const d = new Float32Array(k * k), at = (i, j) => i < 0 || j < 0 || i > G || j > G ? 0 : d[j * k + i]; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) d[j * k + i] = al(i, j) ? 1e3 : 0;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) d[j * k + i] = Math.min(d[j * k + i], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.41, at(i + 1, j - 1) + 1.41);
    let mx = 0; for (let j = G; j >= 0; j--) for (let i = G; i >= 0; i--) { d[j * k + i] = Math.min(d[j * k + i], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + 1.41, at(i - 1, j + 1) + 1.41); mx = Math.max(mx, d[j * k + i]); }
    if (!mx) return null; let h = d.map((v) => { const u = Math.min(1, Math.max(0, v - 1.5) / (mx - 1.5 || 1)); return Math.sqrt(1 - (1 - u) ** 2) * mx / G * 1.35; }); // le contour reste à plat : les deux moitiés se touchent, pas de fente
    for (let t = 0; t < 3; t++) { const s = h.slice(); for (let j = 1; j < G; j++) for (let i = 1; i < G; i++) { const q = j * k + i; if (d[q] > 1.5) h[q] = (s[q] * 2 + s[q - 1] + s[q + 1] + s[q - k] + s[q + k]) / 6; } }
    const V = [], E = []; [1, -1].forEach((z) => { const o = V.length / 8; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const q = j * k + i, H = h[q], dx = ((h[q + (i < G ? 1 : 0)] - h[q - (i ? 1 : 0)]) * G) / 4, dy = ((h[q + (j < G ? k : 0)] - h[q - (j ? k : 0)]) * G) / 4; V.push(i / G * 2 - 1, 1 - j / G * 2, z * H, -dx, dy, z, i / G, j / G); if (i < G && j < G && (d[q] || d[q + 1] || d[q + k] || d[q + k + 1])) E.push(o + q, o + q + 1, o + q + k, o + q + 1, o + q + k + 1, o + q + k); } });
    const vb = gl.createBuffer(), ib = gl.createBuffer(), te = gl.createTexture(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(E), gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, te); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tx); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // Carte du relief, calculée une fois : pente (r, v), creux (b), rugosité (a)
    const M = 256, lu = new Float32Array(M * M), carte = new Uint8Array(M * M * 4); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const q = (j * 2 * 512 + i * 2) * 4; lu[j * M + i] = px[q + 3] > 110 ? (px[q] * 0.3 + px[q + 1] * 0.59 + px[q + 2] * 0.11) / 255 : -1; }
    const L0 = (i, j, v) => { const z = i < 0 || j < 0 || i >= M || j >= M ? -1 : lu[j * M + i]; return z < 0 ? v : z; }, oct = (v) => Math.max(0, Math.min(255, v * 255));
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const v = Math.max(0, lu[j * M + i]), q = (j * M + i) * 4, mo = (L0(i + 4, j, v) + L0(i - 4, j, v) + L0(i, j + 4, v) + L0(i, j - 4, v)) / 4; carte[q] = oct(0.5 - (L0(i + 1, j, v) - L0(i - 1, j, v)) * 0.75); carte[q + 1] = oct(0.5 + (L0(i, j + 1, v) - L0(i, j - 1, v)) * 0.75); carte[q + 2] = oct(Math.max(0.55, Math.min(1.12, 1 + (v - mo) * 1.7)) / 1.2); carte[q + 3] = oct(Math.max(0.2, Math.min(0.8, 0.72 - v * 0.5))); }
    const tn = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tn); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, M, M, 0, gl.RGBA, gl.UNSIGNED_BYTE, carte); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
    return {
      dessine: (cv, ry, rx, L, file) => {
        if (!gl) return false; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tn); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, te);
        [["p", 3, 0], ["n", 3, 12], ["u", 2, 24]].forEach(([q, n, o]) => { gl.enableVertexAttribArray(loc[q]); gl.vertexAttribPointer(loc[q], n, gl.FLOAT, false, 32, o); });
        gl.clearColor(0, 0, 0, 0); gl.uniform1f(loc.R, L ? 1 : 0); if (L) { gl.uniform3f(loc.L1, ...L.d.map((v) => v / 255)); gl.uniform3f(loc.L2, ...L.c.map((v) => v / 255)); }
        // Flou de mouvement : plusieurs positions fondues quand ça tourne vite
        const x = cv.getContext("2d"), P = file && Math.abs(file) > 0.03 ? 3 : 1; x.clearRect(0, 0, cv.width, cv.height);
        for (let i = 0; i < P; i++) { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(loc.a, ry - (P > 1 ? file * i / P : 0), rx || 0); gl.drawElements(gl.TRIANGLES, E.length, gl.UNSIGNED_SHORT, 0); x.globalAlpha = 1 / (i + 1); x.drawImage(gl.canvas, 0, 0, cv.width, cv.height); }
        x.globalAlpha = 1; return true;
      },
      libere: () => { if (gl) { gl.deleteBuffer(vb); gl.deleteBuffer(ib); gl.deleteTexture(te); gl.deleteTexture(tn); } }
    };
  };
  // Un émoji peut aussi prendre du volume
  MB.dessinEmoji = (t) => { const c = toile(320), x = c.getContext("2d"); x.font = "240px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 160, 172); return c; };
  // Bocal en verre : plusieurs exemplaires du produit, tassés dedans
  MB.remplir = (vol, g, L) => {
    const c = toile(N), x = c.getContext("2d"), lw = g.lw * N * 0.93, y0 = g.bord * N + N * 0.09, y1 = g.bas * N - N * 0.035, s = lw * 1.02; let a = 7; const r = () => (a = a * 16807 % 2147483647) / 2147483647;
    x.save(); x.beginPath(); x.moveTo(N / 2 - lw, y0); x.lineTo(N / 2 + lw, y0); x.lineTo(N / 2 + lw * 0.97, y1 - 34); x.quadraticCurveTo(N / 2 + lw * 0.9, y1 - 4, N / 2, y1); x.quadraticCurveTo(N / 2 - lw * 0.9, y1 - 4, N / 2 - lw * 0.97, y1 - 34); x.closePath(); x.clip();
    const poses = Array.from({ length: 6 }, () => { const t = toile(240); vol.dessine(t, r() * 1.6 - 0.8, r() - 0.5, L); return t; }); // six vues, réutilisées tournées
    for (let et = 0; et < 6; et++) for (let i = 0; i < 4; i++) { const t = poses[(et * 4 + i * 5 + et) % 6]; const px = N / 2 - lw + (i + 0.5 + (r() - 0.5) * 0.5 + (et % 2 ? 0.25 : -0.25)) / 4 * lw * 2, py = y1 - s * 0.3 - (y1 - y0 - s * 0.45) * et / 5; x.save(); x.translate(px, py); x.rotate(r() * 6.28); x.filter = "brightness(" + (0.72 + et * 0.05).toFixed(2) + ")"; x.drawImage(t, -s / 2, -s / 2, s, s); x.restore(); }
    x.restore(); return c;
  };

  const TAILLE = (f) => { if (f === "coffret") return "1200 × 410 px"; const r = GEO[f].l * PART(f) / GEO[f].h; return r > 1 ? "1200 × " + Math.round(120 / r) * 10 + " px" : Math.round(120 * r) * 10 + " × 1200 px"; };
  // Réduite et réenregistrée : légère, et sans les infos cachées de la photo
  const reduit = async (f) => { const u = URL.createObjectURL(f); try { const im = await new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => non(new Error("Cette image n'a pas pu être lue")); i.src = u; }), k = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight)), c = toile(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return await new Promise((r) => c.toBlob(r, "image/webp", 0.86)); } finally { URL.revokeObjectURL(u); } };

  /* ---------- Admin : écrire sur ses contenants ---------- */
  MB.reglerEmballage = (x) => new Promise((fini) => {
    const { esc, $ } = MB, c = MB.cfg, base = x ? Object.assign({}, x.pack) : Object.assign({}, c.emballage), ex = x || c.products.find((p) => !p.pack) || c.products[0], back = document.createElement("div"); back.className = "dlg-back";
    let br = Object.assign({}, base), tour = 0, der = null;
    const auto = () => MB.emballageDe(ex ? Object.assign({}, ex, { pack: null }) : null, x ? {} : Object.fromEntries(Object.keys(c.emballage || {}).map((k) => [k, null]))), cour = () => MB.emballageDe(ex ? Object.assign({}, ex, { pack: null }) : null, x ? br : Object.assign(Object.fromEntries(Object.keys(c.emballage || {}).map((k) => [k, null])), br));
    if (!x) br.forme = c.theme.contenant || "coffret";
    const T = [["marque", "Marque"]].concat(x ? [["nom", "Nom"]] : [], [["type", "Type (vide = rien)"], ["mention", "Mention"], ["plus", "Ligne en plus"]]), K = [["etiq", "Étiquette"], ["encre", "Texte"], ["corps", "Contenant"], ["bouchon", "Bouchon"]];
    const html = () => { const o = cour(); return T.map(([k, n]) => '<label class="field"><span>' + n + '</span><input class="inp" data-t="' + k + '" maxlength="40" value="' + esc(o[k]) + '"></label>').join("") + '<div class="emb-c">' + K.map(([k, n]) => '<label><input type="color" data-c="' + k + '" value="' + o[k] + '"><small>' + n + "</small></label>").join("") + "</div>" +
      '<label class="field"><span>Police</span><select class="inp" data-p><option value="">Celle de la boutique</option>' + (window.MB_FONTS || []).map((f) => "<option" + (br.police === f[0] ? " selected" : "") + ">" + esc(f[0]) + "</option>").join("") + "</select></label>" + (c.shop.logoImg ? '<label class="row emb-l"><input type="checkbox" data-l' + (br.logo ? " checked" : "") + "> Mon logo à la place de la marque</label>" : "") +
      '<div class="field"><span>Mon fond d\'étiquette</span><div class="row emb-l"><label class="btn sm ghost">' + (br.fond ? "Changer l'image" : "Importer une image") + '<input type="file" accept="image/png,image/jpeg,image/webp" data-fond hidden></label>' + (br.fond ? '<button class="btn sm danger" data-nofond>Enlever</button>' : "") + '</div><p class="help">Format conseillé : ' + TAILLE(o.forme) + '. Une image faite par IA marche aussi.</p></div>' +
      (o.fond ? '<label class="row emb-l"><input type="checkbox" data-textes' + (o.textes ? " checked" : "") + "> Écrire les textes par-dessus</label>" : "") +
      (o.forme === "coffret" ? '<div class="field"><span>Texture du coffret</span><div class="row emb-l"><label class="btn sm ghost">' + (br.texture ? "Changer la texture" : "Importer une texture") + '<input type="file" accept="image/png,image/jpeg,image/webp" data-texture hidden></label>' + (br.texture ? '<button class="btn sm danger" data-notex>Enlever</button>' : "") + '</div><p class="help">Bois, marbre, cuir, motif… Image carrée conseillée (1200 × 1200 px). Elle recouvre toute la boîte.</p></div>' : ""); };
    back.innerHTML = '<div class="dlg glass emb" role="dialog" aria-modal="true" aria-label="Contenant"><h3>' + (x ? "Contenant de ce produit" : "Mes contenants") + '</h3><div class="det-v emb-v"><canvas class="ap" width="560" height="560" aria-label="Aperçu"></canvas><span class="det-w" role="status"></span></div>' +
      '<div class="seg emb-f">' + (x ? [["", "Comme la boutique"]] : []).concat(MB_SCN.o).map((f) => '<button data-f="' + f[0] + '">' + f[1] + "</button>").join("") + '</div><p class="help">' + (x ? "Change seulement ce qui est différent pour ce produit." : "Le nom de chaque produit s'écrit tout seul.") + '</p><div class="emb-t"></div>' +
      '<div class="stack"><button class="btn block" data-ok>Garder</button>' + (x ? '<button class="btn block ghost" data-img>Garder et en faire la photo du produit</button>' : "") + '<button class="btn block ghost" data-zero>Remettre en automatique</button><button class="btn block ghost" data-no>Annuler</button></div></div>';
    document.body.append(back); const q = (s) => $(s, back);
    const vue = async () => { const moi = ++tour; back.querySelectorAll("[data-f]").forEach((b) => b.classList.toggle("on", (br.forme || "") === b.dataset.f)); try { const r = await MB.contenant(cour()); if (moi !== tour) return; der = r.entier; const X = q(".ap").getContext("2d"); X.clearRect(0, 0, 560, 560); X.drawImage(der, 0, 0, 560, 560); q(".det-w").textContent = ""; } catch (e) { if (moi === tour) q(".det-w").textContent = "Aperçu impossible, vérifie ta connexion"; } };
    const remplir = () => { q(".emb-t").innerHTML = html(); vue(); };
    const mets = (k, v) => { if (v === auto()[k]) delete br[k]; else br[k] = v; clearTimeout(back.t); back.t = setTimeout(vue, 220); };
    const mortes = []; // images à effacer si plus rien ne les utilise
    const fin = (img) => { if (img !== null) { if (base.fond) mortes.push(base.fond); if (base.texture) mortes.push(base.texture); if (x) x.pack = Object.keys(br).length ? br : null; else { c.theme.contenant = br.forme; delete br.forme; c.emballage = br; } } document.removeEventListener("keydown", ech); back.remove(); const vivantes = MB.collectRefs(c); mortes.forEach((r) => { if (!vivantes.has(r.slice(6))) MB.delMedia(r); }); fini(img); }, ech = (e) => { if (e.key === "Escape") fin(null); };
    document.addEventListener("keydown", ech);
    back.addEventListener("input", (e) => { const d = e.target.dataset; if (d.t) mets(d.t, e.target.value.trim()); else if (d.c) mets(d.c, e.target.value); else if ("p" in d) mets("police", e.target.value || auto().police); else if ("l" in d) mets("logo", e.target.checked); else if ("textes" in d) mets("textes", e.target.checked); });
    back.addEventListener("change", async (e) => { const quoi = "fond" in e.target.dataset ? "fond" : "texture" in e.target.dataset ? "texture" : ""; if (!quoi || !e.target.files[0]) return; const w = q(".det-w"); try { w.textContent = "Import en cours…"; const r = await MB.putMedia(await reduit(e.target.files[0])); mortes.push(r); br[quoi] = r; remplir(); } catch (z) { w.textContent = z.message || "Cette image n'a pas pu être lue"; } });
    back.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if ("f" in d) { if (d.f) br.forme = d.f; else delete br.forme; remplir(); } else if ("zero" in d) { br = x ? {} : { forme: br.forme }; remplir(); } else if ("nofond" in d) { delete br.fond; delete br.textes; remplir(); } else if ("notex" in d) { delete br.texture; remplir(); } else if ("no" in d) fin(null); else if ("ok" in d) fin(false); else if ("img" in d && der) der.toBlob((z) => fin(z), "image/webp", 0.9); });
    remplir(); q("[data-f]").focus();
  });
})();
