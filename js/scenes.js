/* Styles premium du catalogue : Affiche, Carrousel, Vitrine.
   Un produit en grand, son nom derrière, et le fond qui prend la couleur du produit.
   Tout vient de la liste de produits : aucune image propre au style. */
(function () {
  const { esc, t, $ } = MB;
  MB.SCENES = ["affiche", "carrousel", "vitrine"];
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => (x = cl(x), x * x * (3 - 2 * x));
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const lum = (c) => { const k = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return k[0] * 0.2126 + k[1] * 0.7152 + k[2] * 0.0722; };
  // Le texte du thème doit rester lisible : fond foncé en mode sombre, fond clair en mode clair
  const lisible = (c) => { const light = MB.cfg.theme.mode === "light"; c = c.slice(); for (let i = 0; i < 60 && (light ? lum(c) < 0.5 : lum(c) > 0.15); i++) c = c.map((v) => light ? v + (255 - v) * 0.06 : v * 0.96); return c; };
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
    n = n.trim().toUpperCase(); if (n.length < 10 || !n.includes(" ")) return [n];
    const e = [...n].map((c, i) => c === " " ? i : -1).filter((i) => i > 0).sort((a, b) => Math.abs(a - n.length / 2) - Math.abs(b - n.length / 2))[0];
    return [n.slice(0, e), n.slice(e + 1)];
  };

  MB.scene = (list, items, mode) => {
    const n = items.length, V = mode === "vitrine", boucle = !V && n > 2, calme = MB.reducedMotion && MB.reducedMotion();
    list.innerHTML = '<div class="scn-w"><div class="scn" data-noswipe tabindex="0" role="group" aria-label="Produits">' +
      items.map((p, i) => { const u = MB.mediaUrl(MB.coverRef(p)); return '<div class="scn-n" aria-hidden="true">' + lignes(p.name).map((l) => "<span>" + esc(l) + "</span>").join("") + '</div><div class="scn-i" data-i="' + i + '">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(p.name) + '" draggable="false">' : '<b class="scn-e">' + t(p.emoji || "📦") + "</b>") + "</div>"; }).join("") +
      '<div class="scn-o"></div><div class="scn-r"></div><div class="scn-f"><button class="scn-t"></button><p></p><div class="scn-l"><span class="scn-p"></span><button class="btn scn-a"></button></div><div class="scn-d">' +
      (n > 1 ? items.map((p, i) => '<button data-i="' + i + '" aria-label="' + esc(p.name) + '"><i></i></button>').join("") : "") + "</div></div></div></div>";
    const W = $(".scn-w", list), st = $(".scn", list), fic = $(".scn-f", list), om = $(".scn-o", list), an = $(".scn-r", list);
    const fond = document.createElement("div"); fond.className = "scn-bg"; document.querySelectorAll(".scn-bg").forEach((x) => x.remove()); $("#bgshade").after(fond);
    const base = rgb(/^#[0-9a-f]{6}$/i.test(MB.cfg.theme.accent) ? MB.cfg.theme.accent : "#c8321f");
    const N = list.querySelectorAll(".scn-n"), I = list.querySelectorAll(".scn-i"), D = list.querySelectorAll(".scn-d button");
    const Q = items.map((p, i) => ({ p, n: N[i], i: I[i], c: lisible(p.color ? rgb(p.color) : base) }));
    Q.forEach((q) => {
      const im = $("img", q.i); if (!im) return;
      const vu = () => { try { const r = analyse(im); q.i.classList.toggle("cadre", !r.nu); if (!q.p.color && r.c) q.c = lisible(r.c); } catch (e) { q.i.classList.add("cadre"); } };
      im.complete && im.naturalWidth ? vu() : im.addEventListener("load", vu, { once: true });
    });

    // Hauteur d'écran stable : window.innerHeight bouge avec la barre du navigateur et pendant les transitions
    const sonde = document.createElement("i"); sonde.className = "scn-h"; W.append(sonde);
    let w = 0, h = 0, T = 0, cx = 0, cy = 0, pas = 1, haut = 0, p = 0, but = 0, vu = -1, g = null, av = 0, glisse = false, roue = 0;
    const mod = (x) => boucle ? ((x % n) + n) % n : cl(x, 0, n - 1);
    const place = () => {
      const vh = sonde.offsetHeight; const tete = list.getBoundingClientRect().top + scrollY; haut = V ? 0 : tete; W.style.marginTop = V ? -tete + "px" : ""; // Vitrine : la scène passe sous la recherche
      h = V ? vh : Math.max(430, vh - haut); st.style.height = h + "px"; pas = vh * 1.1; W.style.height = V && n > 1 ? h + (n - 1) * pas + "px" : "";
      w = st.clientWidth; const y0 = V ? tete + 6 : 6, libre = h - y0 - fic.offsetHeight; cx = w / 2; T = Math.min(w * 0.74, libre * 0.68, 460); cy = y0 + libre * 0.62;
      Q.forEach((q) => {
        q.n.style.transform = "none"; q.n.style.fontSize = "100px"; const L = q.n.offsetWidth || 1, nl = q.n.children.length;
        const fs = Math.min(100 * w * 0.94 / L, libre * 0.36 / nl); q.n.style.fontSize = fs + "px"; q.nw = L * fs / 100; q.nh = fs * nl * 0.95; q.sy = cl(libre * 0.56 / q.nh, 1, 2.4);
        q.i.style.width = q.i.style.height = T + "px"; q.i.style.fontSize = T * 0.62 + "px";
      });
      om.style.width = T * 0.86 + "px"; om.style.height = T * 0.15 + "px"; an.style.width = w * 0.86 + "px"; an.style.height = T * 0.6 + "px";
    };
    const pose = (e, x, y, tr, o, z) => { e.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) " + tr; e.style.opacity = o.toFixed(3); e.style.zIndex = z; e.style.visibility = o < 0.005 ? "hidden" : ""; };
    const dessine = (ms) => {
      const fl = calme ? 0 : Math.sin(ms / 900) * T * 0.014, x0 = cx - T / 2, y0 = cy - T / 2;
      Q.forEach((q, i) => {
        let d = i - p; if (boucle) d = ((d + n / 2) % n + n) % n - n / 2;
        const a = Math.abs(d), nx = cx - q.nw / 2, ny = cy - q.nh / 2 - T * 0.42;
        if (mode === "affiche") {
          pose(q.i, x0 + d * w * 1.05, y0 + fl + a * T * 0.1, "rotate(" + (d * 26).toFixed(2) + "deg) scale(" + (1 - cl(a) * 0.25).toFixed(3) + ")", a > 1 ? 0 : 1, 20);
          pose(q.n, nx + d * w * 0.55, ny, "scaleY(" + q.sy.toFixed(2) + ")", sm(1 - a * 1.5), 5);
        } else if (mode === "carrousel") {
          const r = d / Math.max(4, n) * Math.PI * 2, z = (Math.cos(r) + 1) / 2;
          pose(q.i, x0 + Math.sin(r) * w * 0.4, y0 + T * 0.12 - (1 - z) * T * 0.46 + fl * z, "scale(" + (0.28 + 0.64 * z ** 1.7).toFixed(3) + ") rotate(" + (-d * 14).toFixed(2) + "deg)", 1, 10 + Math.round(z * 30));
          pose(q.n, nx, ny + d * T * 0.7, "scaleY(" + (q.sy * 0.85 * (1 - cl(a) * 0.6)).toFixed(3) + ")", sm(1 - a * 1.8), 5);
        } else {
          const e = cl(d), s = cl(-d);
          pose(q.i, x0, y0 + fl + sm(e) * h * 0.5 - sm(s) * h * 0.62, "perspective(900px) rotateX(" + (e * 50).toFixed(1) + "deg) rotateZ(" + (e * -34 + s * 22).toFixed(1) + "deg) scale(" + (1 - 0.72 * sm(e) + 1.1 * sm(s)).toFixed(3) + ")", d < 0 ? sm(2.1 - a * 3.2) : sm(1.9 - a * 2), d < 0 ? 40 : 20);
          pose(q.n, nx, ny - sm(s) * T * 0.5, "scaleY(" + (q.sy * (1 - sm(a * 1.6) * 0.9)).toFixed(3) + ")", sm(1 - a * 2.2), 5);
        }
      });
      const m = mod(p), i0 = Math.floor(m) % n, i1 = boucle ? (i0 + 1) % n : Math.min(n - 1, i0 + 1), k = sm((m - Math.floor(m)) * 3 - 1), dd = Math.abs(p - Math.round(p));
      fond.style.backgroundColor = "rgb(" + Q[i0].c.map((v, j) => Math.round(v + (Q[i1].c[j] - v) * k)) + ")";
      pose(om, cx - T * 0.43, cy + T * (mode === "carrousel" ? 0.44 : 0.4), "scale(" + (1 - dd * 0.9).toFixed(3) + ")", 1 - dd * 1.7, 8);
      pose(an, cx - w * 0.43, cy - T * 0.2, "", mode === "carrousel" ? 0.3 : 0, 7);
      const v = Math.round(m) % n; if (v !== vu) { vu = v; fiche(); }
    };
    const fiche = () => {
      const x = Q[vu].p, ok = MB.isAvail(x), b = $(".scn-a", fic), pr = MB.promoPct(x);
      $(".scn-t", fic).textContent = x.name; $("p", fic).textContent = x.desc || x.quality || "";
      $(".scn-p", fic).innerHTML = (x.formats.length > 1 ? "<small>Dès</small> " : "") + MB.money(MB.minPrice(x)) + (pr ? ' <s class="old">' + MB.money(MB.minPrice(x, true)) + "</s>" : "");
      b.disabled = !ok; b.textContent = !ok ? "Rupture" : x.formats.length > 1 ? "Choisir" : "Ajouter";
      D.forEach((q, i) => q.setAttribute("aria-current", i === vu)); MB.ui.scene = x.id;
    };
    const aller = (i) => {
      if (V) { window.scrollTo({ top: haut + i * pas, behavior: calme ? "auto" : "smooth" }); return; }
      if (boucle) { const d = ((i - Math.round(but) + n / 2) % n + n) % n - n / 2; but = Math.round(but) + d; } else but = cl(i, 0, n - 1);
    };
    const ouvrir = () => { const r = Q[vu].i.getBoundingClientRect(); MB.ui.flip = { x: r.left, y: r.top, w: r.width, h: r.height, t: Date.now() }; MB.go("#/product/" + encodeURIComponent(Q[vu].p.id)); };
    $(".scn-t", fic).onclick = ouvrir;
    $(".scn-a", fic).onclick = () => {
      const x = Q[vu].p; if (x.formats.length > 1) { ouvrir(); return; }
      MB.cartAdd(x.id, x.formats[0].id, 1); MB.flyToCart($("img, .scn-e", Q[vu].i)); MB.toast(x.name + " ajouté au panier");
    };
    D.forEach((b) => (b.onclick = () => aller(+b.dataset.i)));
    st.addEventListener("click", (e) => { if (glisse || e.target.closest("button")) return; const x = e.clientX - st.getBoundingClientRect().left, y = e.clientY - st.getBoundingClientRect().top; if (Math.abs(x - cx) < T / 2 && Math.abs(y - cy) < T / 2) ouvrir(); });
    st.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); aller(boucle ? (vu + d + n) % n : cl(vu + d, 0, n - 1)); } });
    if (!V && n > 1) {
      st.addEventListener("pointerdown", (e) => { glisse = false; if (!e.target.closest("button")) { g = { x: e.clientX, p, t: performance.now() }; } });
      st.addEventListener("pointermove", (e) => { if (!g) return; const d = e.clientX - g.x; if (Math.abs(d) > 6 && !glisse) { glisse = true; try { st.setPointerCapture(e.pointerId); } catch (x) {} } if (glisse) { p = g.p - d / (w * 0.75); if (!boucle) p = cl(p, -0.25, n - 0.75); but = p; } });
      const fin = (e) => { if (!g) return; const d = (e.clientX - g.x) / w, vite = e.type === "pointerup" && performance.now() - g.t < 350 && Math.abs(d) > 0.06; but = vite ? Math.round(g.p) - Math.sign(d) : Math.round(p); if (!boucle) but = cl(but, 0, n - 1); g = null; };
      st.addEventListener("pointerup", fin); st.addEventListener("pointercancel", fin);
      st.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > 12 && performance.now() - roue > 500) { roue = performance.now(); aller(boucle ? (vu + Math.sign(e.deltaX) + n) % n : vu + Math.sign(e.deltaX)); } }, { passive: true });
    }
    // Retour depuis une fiche : on retombe sur le même produit
    const deb = Math.max(0, items.findIndex((x) => x.id === MB.ui.scene)); p = but = deb;
    const ro = new ResizeObserver(place); ro.observe(st); ro.observe(fic); window.addEventListener("resize", place); place();
    // La police du nom peut arriver après : on remesure
    if (document.fonts) document.fonts.addEventListener("loadingdone", place);
    if (V && deb && !MB.ui.restore) requestAnimationFrame(() => window.scrollTo(0, haut + deb * pas));
    const tour = (ms) => {
      if (!st.isConnected || st.closest(".page-old")) { ro.disconnect(); window.removeEventListener("resize", place); if (document.fonts) document.fonts.removeEventListener("loadingdone", place); fond.classList.add("fin"); setTimeout(() => fond.remove(), 350); return; }
      const dt = Math.min(50, ms - av); av = ms; if (V) but = cl((scrollY - haut) / pas, 0, n - 1);
      if (!g || !glisse) p = calme ? but : p + (but - p) * (1 - Math.exp(-dt / (V ? 70 : 130)));
      dessine(ms); requestAnimationFrame(tour);
    };
    requestAnimationFrame(tour);
  };
})();
