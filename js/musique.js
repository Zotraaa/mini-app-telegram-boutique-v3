/* Musique de la boutique : un fichier son (vrai fond sonore) ou un lien YouTube, Spotify, Deezer, SoundCloud, Apple Music (petit lecteur officiel).
   Aucun navigateur ne laisse partir du son tout seul : le fichier démarre au premier appui du client. */
(() => {
  const MB = window.MB, esc = MB.esc, $ = (s, r) => (r || document).querySelector(s);
  const NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.2" cy="18" r="2.8"/><circle cx="17.2" cy="16" r="2.8"/></svg>';

  /* Lien collé → { n: service, src: lecteur officiel, h: hauteur } | { son: adresse directe d'un fichier } | { err: explication } */
  MB.musicLink = (v) => {
    let s = String(v || "").trim(), u; if (!s) return null;
    if (!/^https?:/i.test(s)) s = "https://" + s;
    try { u = new URL(s); } catch (e) { return { err: "Ce lien n'est pas bon." }; }
    const h = u.hostname.replace(/^(www|m)\./, ""), p = u.pathname, q = u.searchParams; let m;
    if (/^(music\.)?(youtube(-nocookie)?\.com|youtu\.be)$/.test(h)) {
      const id = h === "youtu.be" ? p.slice(1) : q.get("v") || (/^\/(?:shorts|embed|live)\/([\w-]+)/.exec(p) || [])[1], l = q.get("list");
      const base = "https://www.youtube-nocookie.com/embed/", fin = "playsinline=1&rel=0&autoplay=1";
      if (/^[\w-]{11}$/.test(id || "")) return { n: "YouTube", yt: true, h: 200, src: base + id + "?loop=1&playlist=" + id + "&" + fin };
      if (/^[\w-]{12,}$/.test(l || "")) return { n: "YouTube", yt: true, h: 200, src: base + "videoseries?list=" + l + "&" + fin };
      return { err: "Lien YouTube sans vidéo ni playlist : ouvre la vidéo, puis copie son lien." };
    }
    if (h === "open.spotify.com" && (m = /\/(track|album|playlist|artist|episode|show)\/(\w+)/.exec(p))) return { n: "Spotify", h: 152, src: "https://open.spotify.com/embed/" + m[1] + "/" + m[2] };
    if (h === "deezer.com" && (m = /\/(track|album|playlist)\/(\d+)/.exec(p))) return { n: "Deezer", h: m[1] === "track" ? 150 : 300, src: "https://widget.deezer.com/widget/dark/" + m[1] + "/" + m[2] };
    if (h === "soundcloud.com" && p.length > 2) return { n: "SoundCloud", h: 166, src: "https://w.soundcloud.com/player/?url=" + encodeURIComponent("https://soundcloud.com" + p) + "&auto_play=true&visual=false" };
    if (h === "music.apple.com" && p.length > 2) return { n: "Apple Music", h: /\/album\//.test(p) && !q.get("i") || /\/playlist\//.test(p) ? 300 : 175, src: "https://embed.music.apple.com" + p + (/^\d+$/.test(q.get("i") || "") ? "?i=" + q.get("i") : "") };
    if (/^(link\.deezer\.com|deezer\.page\.link|spotify\.link|spoti\.fi|on\.soundcloud\.com)$/.test(h)) return { err: "C'est un lien raccourci. Ouvre-le dans ton navigateur, puis copie l'adresse longue qui s'affiche." };
    if (u.protocol === "https:" && /\.(mp3|m4a|aac|ogg|wav)$/i.test(p)) return { n: "Fichier son en ligne", son: u.href };
    return { err: "Lien pas reconnu. Marche avec YouTube, Spotify, Deezer, SoundCloud, Apple Music, ou un fichier .mp3." };
  };
  MB.musicFrame = (l) => '<iframe src="' + esc(l.src) + '" height="' + l.h + '" title="Lecteur ' + l.n + '" allow="autoplay; encrypted-media; fullscreen; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  /* Ce qui sera joué, ou null */
  MB.musicSource = () => {
    const M = MB.cfg.music; if (!M || !M.on) return null;
    if (M.mode !== "link") { const u = M.src && MB.mediaUrl(M.src); return u ? { son: u } : null; }
    const l = MB.musicLink(M.url); return l && !l.err ? l : null;
  };

  MB.musicInit = () => {
    const S = MB.musicSource(); if (!S) return;
    const M = MB.cfg.music, KEY = "mb_musique";
    const b = document.createElement("button"); b.id = "musbtn"; b.type = "button";
    b.innerHTML = NOTE + "<i></i>" + (M.titre ? "<span>" + esc(M.titre) + "</span>" : "");
    document.body.appendChild(b);
    const etat = (on) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Couper" : "Mettre") + " la musique" + (M.titre ? " : " + M.titre : "")); };
    etat(false); setTimeout(() => b.classList.add("court"), 6000); // le titre se montre, puis le bouton se fait petit

    if (S.son) {
      const a = new Audio(); a.loop = true; a.preload = "none"; a.src = S.son;
      const vol = Math.max(0, Math.min(1, (M.vol == null ? 35 : M.vol) / 100));
      a.volume = vol;
      let voulu = true, ac = null, pause = false; try { voulu = localStorage.getItem(KEY) !== "non"; } catch (e) {}
      const memo = (v) => { voulu = v; try { localStorage.setItem(KEY, v ? "oui" : "non"); } catch (e) {} };
      const lire = () => {
        // iPhone : le volume d'un son ne se règle que par ce passage
        if (!ac && Math.abs(a.volume - vol) > 0.02 && /^(blob:|data:)|^(?!https?:)/.test(S.son)) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); const g = ac.createGain(); g.gain.value = vol; ac.createMediaElementSource(a).connect(g).connect(ac.destination); } catch (e) {} }
        if (ac) ac.resume().catch(() => {});
        return a.play();
      };
      a.onplay = () => etat(true); a.onpause = () => etat(false);
      a.onerror = () => { b.remove(); fini(); };
      b.onclick = () => { fini(); pause = false; if (a.paused) { memo(true); lire().catch(() => {}); } else { memo(false); a.pause(); } };
      const premier = (e) => { if (b.contains(e.target)) return; lire().then(fini).catch(() => {}); };
      const fini = () => ["click", "touchend"].forEach((t) => document.removeEventListener(t, premier, true));
      if (voulu && M.auto !== false) ["click", "touchend"].forEach((t) => document.addEventListener(t, premier, true));
      // Se tait quand l'appli passe derrière, ou quand une vidéo de produit joue avec le son
      const regle = () => {
        const stop = document.hidden || [...document.querySelectorAll("video")].some((v) => !v.paused && !v.muted);
        if (stop && !a.paused) { pause = true; a.pause(); } else if (!stop && pause) { pause = false; lire().catch(() => {}); }
      };
      document.addEventListener("visibilitychange", regle);
      ["play", "pause", "volumechange", "ended"].forEach((t) => document.addEventListener(t, (e) => { if (e.target.tagName === "VIDEO") regle(); }, true));
      window.addEventListener("hashchange", () => setTimeout(regle, 700));
      return;
    }
    /* Lien : le lecteur officiel, dans un petit panneau. Les autres continuent une fois réduits ; YouTube demande que sa vidéo reste visible. */
    let box = null;
    const voir = (v) => { box.classList.toggle("off", !v); box.inert = !v; };
    const couper = () => { box.remove(); box = null; etat(false); b.focus(); };
    b.onclick = () => {
      if (box) return voir(box.classList.contains("off"));
      box = document.createElement("div"); box.id = "musbox"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Musique de la boutique");
      box.innerHTML = '<div class="mus-h"><b>' + esc(M.titre || S.n) + "</b>" + (S.yt ? "" : '<button data-a="min">Réduire</button>') + '<button data-a="off">Couper</button></div>' + MB.musicFrame(S);
      box.onclick = (e) => { const x = e.target.closest("[data-a]"); if (x) x.dataset.a === "min" ? voir(false) : couper(); };
      document.body.appendChild(box); etat(true);
    };
  };
})();
