/* Moteur d'animation « studio » : vrais ressorts (raideur, amortissement), changements d'écran
   façon iOS, éléments partagés, mises en page qui glissent (FLIP), chiffres qui roulent, appuis élastiques.
   Actif avec les mouvements « studio », « ressort » et « fluide pro ». */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // Mode actif ? null = animations classiques
  MB.studio = () => {
    if (!MB.cfg || MB.reducedMotion()) return null;
    const m = MB.cfg.theme.motion;
    if (m === "studio" || m === "spring") return { pro: false };
    if (m === "pro") return { pro: true };
    return null;
  };

  /* Ressort physique échantillonné : renvoie { easing, duration } pour WAAPI.
     k = raideur, c = amortissement, m = masse. Durée = temps réel jusqu'à l'arrêt. */
  const cache = {};
  const LIN = (() => { try { return CSS.supports("transition-timing-function", "linear(0, 1)"); } catch (e) { return false; } })();
  MB.spring = (k, c, m) => {
    k = k || 260; c = c || 24; m = m || 1;
    const key = k + "/" + c + "/" + m;
    if (cache[key]) return cache[key];
    const dt = 1 / 240; let x = 0, v = 0, t = 0; const pts = [0];
    while (t < 3) {
      const a = (-k * (x - 1) - c * v) / m; v += a * dt; x += v * dt; t += dt;
      pts.push(x);
      if (t > 0.05 && Math.abs(x - 1) < 0.0008 && Math.abs(v) < 0.01) break;
    }
    const n = 64, out = [];
    for (let i = 0; i <= n; i++) out.push(+pts[Math.round(i * (pts.length - 1) / n)].toFixed(4));
    out[out.length - 1] = 1;
    const r = { easing: LIN ? "linear(" + out.join(", ") + ")" : "cubic-bezier(.2,.9,.25,1)", duration: Math.round(t * 1000) };
    cache[key] = r; return r;
  };
  // Réglages de ressort par usage (mesurés sur les vidéos : 270–420 ms pour un écran, rebond léger)
  const SP = () => {
    const pro = (MB.studio() || {}).pro;
    return {
      page: pro ? MB.spring(300, 36) : MB.spring(220, 26),     // changement d'écran
      pop: pro ? MB.spring(380, 40) : MB.spring(320, 19),      // apparition, petit dépassement
      layout: pro ? MB.spring(340, 38) : MB.spring(280, 28),   // éléments qui se réorganisent
      press: pro ? MB.spring(600, 48) : MB.spring(520, 17)     // relâchement d'un appui
    };
  };
  MB.springs = SP;

  /* ---------- Changement d'écran façon iOS : l'ancien et le nouveau bougent ensemble ---------- */
  MB.pageSwap = (old, page, dir) => {
    // Fluidité : pendant le mouvement, pas de flou « verre » recalculé à chaque image (très coûteux sur téléphone)
    document.documentElement.classList.add("swapping");
    page.classList.add("page-anim");
    let ended = false;
    const done = () => { if (old && old.parentNode) old.remove(); MB.ui.swapping = false; };
    const end = () => { if (ended) return; ended = true; page.classList.remove("page-anim"); document.documentElement.classList.remove("swapping"); };
    setTimeout(end, SP().page.duration + 60);
    if (!old) return done();
    const sp = SP().page;
    if (!dir || MB.ui.noSlide) {
      MB.ui.noSlide = false;
      page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" }).onfinish = done;
      return;
    }
    const fwd = dir === "fwd";
    page.style.zIndex = fwd ? 2 : 1; old.style.zIndex = fwd ? 1 : 2;
    // Les écrans sont transparents (le fond de la boutique est derrière) : celui qui part s'efface vite
    // pendant qu'il glisse, pour qu'on ne le voie jamais à travers celui qui arrive.
    if (fwd) {
      page.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], sp);
      page.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
      old.animate([{ transform: "translateX(0)" }, { transform: "translateX(-30%)" }], sp);
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.round(sp.duration * 0.35), easing: "ease-out", fill: "forwards" }).onfinish = done;
    } else {
      page.animate([{ transform: "translateX(-30%)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], sp);
      old.animate([{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], sp);
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.round(sp.duration * 0.4), easing: "ease-out", fill: "forwards" }).onfinish = done;
    }
    setTimeout(done, sp.duration + 200);
  };
  // Fige l'ancien écran à sa place pendant que le nouveau arrive
  MB.pageHold = (old) => {
    const r = old.getBoundingClientRect();
    Object.assign(old.style, { position: "fixed", top: r.top + "px", left: r.left + "px", width: r.width + "px", pointerEvents: "none", margin: 0 });
    old.classList.add("page-old");
    old.setAttribute("aria-hidden", "true");
    // L'écran qui part ne doit plus répondre aux recherches par identifiant (#add, #gmain…)
    old.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
  };

  /* ---------- Apparitions en cascade avec ressort (pas de « glisse de 20 px ») ---------- */
  MB.studioReveal = (els) => {
    if (MB.ui.swapping) { els.forEach((e) => e.classList.add("in")); return; }
    const pop = SP().pop;
    els.forEach((e, i) => {
      e.classList.add("in");
      e.animate([{ opacity: 0, transform: "translateY(30px) scale(.98)" }, { opacity: 1, transform: "none" }],
        { duration: pop.duration, easing: pop.easing, delay: Math.min(i, 10) * 45, fill: "backwards" });
    });
  };

  /* ---------- FLIP : les éléments glissent vers leur nouvelle place ---------- */
  MB.flip = (root, sel, key, mutate) => {
    if (!MB.studio()) { mutate(); return; }
    const before = new Map();
    $$(sel, root).forEach((el) => before.set(key(el), el.getBoundingClientRect()));
    mutate();
    const sp = SP().layout, pop = SP().pop;
    let n = 0;
    $$(sel, root).forEach((el) => {
      const b = before.get(key(el)), a = el.getBoundingClientRect();
      if (b) {
        const dx = b.left - a.left, dy = b.top - a.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], sp);
        el.classList.add("in");
      } else {
        el.classList.add("in");
        el.animate([{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }], { duration: pop.duration, easing: pop.easing, delay: Math.min(n++, 8) * 35, fill: "backwards" });
      }
    });
  };

  /* ---------- Une ligne qui part : elle glisse, puis les autres remontent ---------- */
  MB.removeRow = (row, sel, after) => {
    if (!MB.studio()) { row.remove(); after(); return; }
    const root = row.parentNode.parentNode || document;
    row.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-40%) scale(.96)", opacity: 0 }], { duration: 200, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }).onfinish = () => {
      MB.flip(root, sel, (el) => el.dataset.k || el.id || el.className, () => { row.remove(); after(); });
    };
  };

  /* ---------- Chiffre qui roule (quantité) ---------- */
  MB.rollNum = (el, val) => {
    const prev = Number(el.textContent) || 0;
    if (String(val) === el.textContent) return;
    el.textContent = val;
    if (!MB.studio()) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); return; }
    const up = val > prev, pop = SP().pop;
    el.animate([{ transform: "translateY(" + (up ? 70 : -70) + "%)", opacity: 0 }, { transform: "none", opacity: 1 }], pop);
  };

  /* ---------- Photo qui revient de la fiche vers sa carte ---------- */
  MB.flipBackRun = () => {
    const fb = MB.ui.flipBack; MB.ui.flipBack = null;
    if (!fb || !MB.studio() || Date.now() - fb.t > 1500) return;
    const card = $('.pcard[data-pid="' + CSS.escape(fb.pid) + '"] .ph'); if (!card) return;
    const r = card.getBoundingClientRect(); if (!r.width) return;
    const sp = SP().page;
    card.style.position = "relative"; card.style.zIndex = 5;
    card.animate([{ transform: "translate(" + (fb.x - r.left) + "px," + (fb.y - r.top) + "px) scale(" + fb.w / r.width + "," + fb.h / r.height + ")", transformOrigin: "0 0" },
      { transform: "none", transformOrigin: "0 0" }], sp).onfinish = () => { card.style.zIndex = ""; };
  };

  /* ---------- Bouton d'envoi qui se transforme en coche ---------- */
  MB.morphSend = (btn) => {
    if (!MB.studio() || !btn) return 0;
    const w = btn.offsetWidth, h = btn.offsetHeight, sp = SP().page;
    btn.classList.add("morph");
    btn.animate([{ width: w + "px", borderRadius: "999px" }, { width: h + "px", borderRadius: "999px" }], { duration: sp.duration, easing: sp.easing, fill: "forwards" });
    return Math.min(520, sp.duration);
  };

  /* ---------- Écran de confirmation : l'anneau arrive, la coche se dessine ---------- */
  MB.studioConfirm = (root) => {
    if (!MB.studio()) return;
    const ring = $(".confirm-ok .ring", root); if (!ring) return;
    const pop = SP().pop;
    ring.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], pop);
    const path = $("path, polyline", ring);
    if (path && path.getTotalLength) {
      const L = path.getTotalLength();
      path.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 420, delay: 160, easing: "cubic-bezier(.65,0,.35,1)", fill: "backwards" });
    }
    const bub = $(".bubble", root);
    if (bub) bub.animate([{ transform: "translateY(16px) scale(.96)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: pop.duration, easing: pop.easing, delay: 120, fill: "backwards" });
  };

  /* ---------- Appui élastique : on enfonce vite, ça rebondit au relâchement ---------- */
  const PRESS = ".btn, .chip, .opt, .pcard, .svc, .soc, .iconbtn, .qty button, .back, #nav a, #cartpill, .sty, .mood, .pk, .thumb, .del, .star";
  let pressed = null;
  const release = () => {
    const el = pressed; pressed = null;
    if (!el) return;
    if (el._pa) el._pa.cancel();
    el.animate([{ scale: ".95" }, { scale: "1" }], SP().press);
  };
  document.addEventListener("pointerdown", (e) => {
    if (!MB.studio()) return;
    const el = e.target.closest && e.target.closest(PRESS);
    if (!el || el.disabled) return;
    pressed = el;
    el._pa = el.animate([{ scale: "1" }, { scale: ".95" }], { duration: 110, easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards" });
  }, { passive: true });
  ["pointerup", "pointercancel", "pointerleave", "dragstart"].forEach((ev) => document.addEventListener(ev, release, { passive: true, capture: true }));

  /* ---------- Case à cocher : petit pop ---------- */
  document.addEventListener("change", (e) => {
    if (!MB.studio()) return;
    const inp = e.target;
    if (!inp.matches || !inp.matches('.check input, .tgl input')) return;
    const box = inp.nextElementSibling; if (!box) return;
    box.animate([{ scale: ".8" }, { scale: "1" }], SP().pop);
  });
})();
