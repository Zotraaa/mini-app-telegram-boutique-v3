/* Barre de démo : change de style en un appui et ouvre la gestion. Absente de la vraie boutique. */
{
  try { sessionStorage.setItem("mb_admin_ok", "1"); sessionStorage.setItem("mb_admin_url", new URL("gestion.html", location.href).href); sessionStorage.setItem("mb_intro_seen", "1"); MB.setSeller(true); } catch (e) {}
  const mettre = (id) => {
    const s = window.MB_STYLES.find((x) => x.id === id), th = MB.cfg.theme, jour = id === "vitrine", P = (jour ? s.light : s.dark) || s;
    Object.assign(th, JSON.parse(JSON.stringify(s.layout)), { accent: P.accent, accent2: P.accent2, bg: P.bg, card: P.card, cardOpacity: P.op, film: null, fontDisplay: s.fd, fontBody: s.fb, mode: jour ? "light" : "dark",
      motion: s.motion, surface: s.surface, radius: s.radius, shadow: s.shadow, glow: s.glow, bgStyle: s.bgStyle, grain: s.grain, title: s.title, icons: s.icons, gradOn: false, style: s.id, preset: null });
    MB.save(); MB.applyTheme(); if (MB.route().name === "catalog") { window.scrollTo(0, 0); MB.rerender(); } else { MB.rerender(); MB.go("#/catalog"); } peindre();
    setTimeout(() => { const nav = document.getElementById("nav"), on = nav && nav.querySelector("a.on"); if (on && MB.navMove) MB.navMove(nav, null, [...nav.querySelectorAll(":scope > a")].indexOf(on)); }, 450);
  };
  const b = document.createElement("div"); b.id = "demo"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "Essayer un style");
  b.innerHTML = [["affiche", "Affiche"], ["carrousel", "Carrousel"], ["vitrine", "Vitrine"]].map((x) => '<button data-s="' + x[0] + '">' + x[1] + "</button>").join("") + '<a href="gestion.html">Gérer</a>';
  const peindre = () => b.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", MB.cfg && MB.cfg.theme.style === x.dataset.s));
  b.onclick = (e) => { if (e.target.dataset.s && MB.cfg) mettre(e.target.dataset.s); };
  document.body.append(b);
  const css = document.createElement("style");
  css.textContent = "body{padding-top:calc(52px + env(safe-area-inset-top))}#app,#view{min-height:calc(100svh - 52px - env(safe-area-inset-top))!important}#demo{position:fixed;z-index:90;top:0;left:0;right:0;padding:calc(6px + env(safe-area-inset-top)) 10px 6px;display:flex;justify-content:center;gap:4px;background:#161313}#demo>*{flex:0 1 110px;min-height:40px;display:grid;place-items:center;border:0;border-radius:20px;background:none;color:#fff;font:600 14px system-ui,sans-serif;text-decoration:none;cursor:pointer}#demo [aria-pressed=true]{background:#fff;color:#161313}#demo a{text-decoration:underline;text-underline-offset:4px}#demo>:focus-visible{outline:2px solid #fff;outline-offset:1px}#backadm,#tunestart,#tunesave{display:none!important}";
  document.head.append(css);
  const att = setInterval(() => { if (MB.cfg) { clearInterval(att); peindre(); } }, 60);
}
