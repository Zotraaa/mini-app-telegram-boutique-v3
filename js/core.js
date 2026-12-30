/* Cœur : utilitaires, médias (IndexedDB), émojis Apple, config, panier, prix */
(function () {
  const MB = (window.MB = {});

  /* ---------- Utilitaires ---------- */
  MB.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  MB.safeUrl = (u) => {
    u = String(u || "").trim();
    if (/^(https:|mailto:|tel:)/i.test(u)) return u;
    if (/^([a-z0-9-]+\.)+[a-z]{2,}\/\S+$/i.test(u)) return "https://" + u; // « t.me/pseudo » sans https://
    return "";
  };
  MB.uid = (p) => (p || "") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  MB.cents = (eur) => Math.round((Number(eur) || 0) * 100);
  MB.money = (cents) => (cents / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  MB.num = (n) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: 2 });
  MB.clone = (o) => JSON.parse(JSON.stringify(o));
  MB.$ = (sel, root) => (root || document).querySelector(sel);
  MB.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  // Les animations jouent toujours, même si l'appareil demande de les réduire (choix de la boutique)
  MB.reducedMotion = () => {
    const t = MB.cfg && MB.cfg.theme;
    if (t && t.motion === "none") return true;
    return !!(t && t.respectReduced && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };
  // Réglages de mouvement selon le style choisi : durée de base et courbe
  MB.motion = () => {
    const m = (MB.cfg && MB.cfg.theme.motion) || "neon";
    if (m === "spring" || m === "studio") return { k: m, ease: MB.springEase || "cubic-bezier(.23,1,.32,1)", d: 1, blur: false };
    if (m === "pro") return { k: m, ease: "cubic-bezier(.23,1,.32,1)", d: 0.8, blur: false };
    if (m === "sober") return { k: m, ease: "ease", d: 0.55, blur: false };
    if (m === "none") return { k: m, ease: "linear", d: 0, blur: false };
    return { k: "neon", ease: "cubic-bezier(.3,.9,.3,1)", d: 1, blur: true };
  };
  // Vrai ressort (raideur / amortissement) échantillonné en courbe CSS linear()
  (function () {
    const k = 260, c = 24, m = 1, dt = 1 / 120; let x = 0, v = 0; const pts = [];
    for (let i = 0; i < 120; i++) { const a = (-k * (x - 1) - c * v) / m; v += a * dt; x += v * dt; if (i % 2 === 0) pts.push(+x.toFixed(4)); }
    pts.push(1);
    const css = "linear(0, " + pts.join(", ") + ")";
    try { if (CSS.supports("transition-timing-function", css)) MB.springEase = css; } catch (e) {}
    if (MB.springEase) document.documentElement.style.setProperty("--ease-spring", MB.springEase);
  })();

  let toastT;
  MB.toast = (msg) => {
    let t = document.getElementById("toast");
    t.innerHTML = MB.emo(MB.esc(msg));
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2600);
  };

  MB.copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e2) {}
      ta.remove(); return ok;
    }
  };

  /* ---------- Émojis Apple ---------- */
  const EMO_RE = /(?:\p{Regional_Indicator}{2})|(?:[#*0-9]\uFE0F?\u20E3)|(?:\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?)*)/gu;
  const CDN = "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/";
  const codeOf = (e) => Array.from(e).map((c) => c.codePointAt(0).toString(16)).join("-");
  // Remplace les émojis d'un texte DÉJÀ ÉCHAPPÉ par des images Apple
  MB.emo = (html) => String(html).replace(EMO_RE, (e) => {
    const code = codeOf(e);
    return '<img class="emo" alt="' + e + '" src="' + CDN + code + '.png" data-c="' + code + '" onerror="MB.emoFail(this)" draggable="false">';
  });
  MB.emoFail = (img) => {
    const c = img.dataset.c;
    if (!img.dataset.t) {
      img.dataset.t = "1";
      const alt = c.includes("-fe0f") ? c.replace(/-fe0f/g, "") : (c.split("-").length === 1 ? c + "-fe0f" : null);
      if (alt) { img.src = CDN + alt + ".png"; return; }
    }
    const s = document.createElement("span");
    s.className = "emo-txt"; s.textContent = img.alt;
    img.replaceWith(s);
  };
  MB.t = (s) => MB.emo(MB.esc(s)); // texte utilisateur → HTML sûr + émojis Apple
  // Émoji décoratif (titres, messages vides…) : masquable dans l'admin
  MB.deco = (e) => (MB.cfg && MB.cfg.theme.emojis === false ? "" : MB.emo(MB.esc(e)) + " ");

  /* ---------- Médias (IndexedDB) ---------- */
  const urls = new Map(); // id -> objectURL / dataURL
  const types = new Map(); // id -> mime
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open("mb_media", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("media");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then((d) => new Promise((res, rej) => {
      const t = d.transaction("media", mode);
      const st = t.objectStore("media");
      const out = fn(st);
      t.oncomplete = () => res(out instanceof IDBRequest ? out.result : out); // clé absente : undefined, jamais la requête elle-même
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error("abort"));
    }));
  }
  MB.mediaUrl = (ref) => {
    if (!ref) return "";
    if (typeof ref === "string" && ref.startsWith("media:")) return urls.get(ref.slice(6)) || "";
    return "";
  };
  MB.mediaType = (ref) => (ref && ref.startsWith("media:") ? types.get(ref.slice(6)) || "" : "");
  MB.putMedia = async (blob) => {
    const id = MB.uid("m");
    try {
      await tx("readwrite", (st) => st.put(blob, id));
    } catch (e) {
      throw new Error(e && e.name === "QuotaExceededError" ? "Stockage plein : supprime des médias ou allège tes fichiers." : "Impossible d'enregistrer ce fichier sur cet appareil.");
    }
    urls.set(id, URL.createObjectURL(blob)); types.set(id, blob.type);
    return "media:" + id;
  };
  MB.delMedia = async (ref) => {
    if (!ref || !ref.startsWith("media:")) return;
    const id = ref.slice(6);
    try { await tx("readwrite", (st) => st.delete(id)); } catch (e) {}
    const u = urls.get(id); if (u && u.startsWith("blob:")) URL.revokeObjectURL(u);
    urls.delete(id); types.delete(id);
  };
  MB.loadAllMedia = async () => {
    try {
      const d = await db();
      await new Promise((res) => {
        const t = d.transaction("media", "readonly");
        const req = t.objectStore("media").openCursor();
        req.onsuccess = () => {
          const cur = req.result;
          if (!cur) return res();
          const b = cur.value;
          if (!urls.has(cur.key)) { urls.set(cur.key, URL.createObjectURL(b)); types.set(cur.key, b.type); }
          cur.continue();
        };
        req.onerror = () => res();
      });
    } catch (e) { /* IndexedDB indisponible */ }
  };
  // Médias embarqués dans un reglages.json publié (dataURL)
  MB.useEmbedded = (map) => {
    Object.keys(map || {}).forEach((id) => {
      urls.set(id, map[id]);
      const m = /^data:([^;,]+)/.exec(map[id]), ext = /\.(\w+)$/.exec(map[id]);
      types.set(id, m ? m[1] : ext ? MB.EXT_TYPE[ext[1].toLowerCase()] || "" : "");
    });
  };
  MB.importEmbedded = async (map) => {
    for (const id of Object.keys(map || {})) {
      const blob = await (await fetch(map[id])).blob();
      await tx("readwrite", (st) => st.put(blob, id));
      urls.set(id, URL.createObjectURL(blob)); types.set(id, blob.type);
    }
  };
  MB.collectRefs = (obj, set) => {
    set = set || new Set();
    if (typeof obj === "string") { if (obj.startsWith("media:")) set.add(obj.slice(6)); }
    else if (Array.isArray(obj)) obj.forEach((v) => MB.collectRefs(v, set));
    else if (obj && typeof obj === "object") Object.values(obj).forEach((v) => MB.collectRefs(v, set));
    return set;
  };
  MB.EXT_TYPE = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", wav: "audio/wav" };
  const EXT = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/aac": "aac", "audio/ogg": "ogg", "audio/wav": "wav" };
  const toDataUrl = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  // files fourni (publication) : les vidéos et la musique deviennent des fichiers media/<id>.<ext>, chargés seulement quand on les regarde
  MB.exportMedia = async (cfg, files) => {
    const out = {};
    for (const id of MB.collectRefs(cfg)) {
      let blob = null;
      try { blob = await tx("readonly", (st) => st.get(id)); } catch (e) {}
      const u = urls.get(id);
      if (!blob && u && !u.startsWith("data:")) { try { const r = await fetch(u); if (r.ok) blob = await r.blob(); } catch (e) {} }
      if (blob && files && /^(video|audio)\//.test(blob.type || types.get(id) || "")) {
        const ty = blob.type || types.get(id), path = "media/" + id + "." + (EXT[ty] || "mp4");
        files[path] = blob; out[id] = path;
      } else if (blob) out[id] = await toDataUrl(blob);
      else if (u && u.startsWith("data:")) out[id] = u;
    }
    return out;
  };

  /* ---------- Vidéos : lecture des infos et compression en 1080p ---------- */
  MB.videoInfo = (file) => new Promise((res) => {
    const v = document.createElement("video"), u = URL.createObjectURL(file);
    const done = (r) => { URL.revokeObjectURL(u); res(r); };
    v.preload = "metadata"; v.muted = true; v.playsInline = true;
    v.onloadedmetadata = () => done({ w: v.videoWidth, h: v.videoHeight, dur: v.duration });
    v.onerror = () => done(null); setTimeout(() => done(null), 15000);
    v.src = u;
  });
  MB.VIDEO_BPS = 3000000; // 1080p ≈ 23 Mo par minute
  MB.needsCompress = (file, info) => file.size > 20 * 1048576 || (info && Math.max(info.w, info.h) > 1920) || !/mp4|webm/.test(file.type || "");
  MB.canCompress = () => typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream;
  // Rejoue la vidéo dans une toile 1080p et l'enregistre. Durée ≈ celle de la vidéo. À appeler depuis un appui (son autorisé).
  MB.compressVideo = (file, o) => new Promise((resolve, reject) => {
    o = o || {};
    const url = URL.createObjectURL(file), v = document.createElement("video");
    v.playsInline = true; v.preload = "auto"; v.muted = !o.audio; v.src = url;
    v.style.cssText = "position:fixed;left:-9999px;top:0;width:4px;height:4px;opacity:0;pointer-events:none";
    document.body.appendChild(v);
    let ac = null, rec = null, stopped = false, raf = 0;
    if (o.audio) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; } }
    const cleanup = () => { stopped = true; cancelAnimationFrame(raf); try { v.pause(); } catch (e) {} v.remove(); URL.revokeObjectURL(url); if (ac) ac.close().catch(() => {}); document.removeEventListener("visibilitychange", vis); };
    const fail = (msg) => { if (stopped) return; try { rec && rec.state !== "inactive" && rec.stop(); } catch (e) {} cleanup(); reject(new Error(msg)); };
    const vis = () => { if (!document.hidden && !stopped && v.paused && !v.ended && rec) v.play().catch(() => {}); };
    if (o.signal) o.signal.addEventListener("abort", () => fail("Compression annulée"));
    v.onerror = () => fail("Vidéo illisible sur cet appareil. Essaie depuis un iPhone ou un Chrome à jour.");
    const first = v.play();
    (first && first.then ? first : Promise.resolve()).then(async () => {
      v.pause(); v.currentTime = 0;
      await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); });
      const k = Math.min(1, 1920 / Math.max(v.videoWidth, v.videoHeight));
      const cw = Math.round(v.videoWidth * k / 2) * 2, ch = Math.round(v.videoHeight * k / 2) * 2;
      const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
      const c2 = cv.getContext("2d"); const draw = () => c2.drawImage(v, 0, 0, cw, ch); draw();
      const tracks = cv.captureStream(30).getVideoTracks();
      if (ac) { try { const src = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); src.connect(dst); tracks.push(...dst.stream.getAudioTracks()); } catch (e) {} }
      const mime = ['video/mp4;codecs="avc1.640028,mp4a.40.2"', "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const chunks = [];
      try { rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: MB.VIDEO_BPS, audioBitsPerSecond: 128000 }); }
      catch (e) { return fail("Ce navigateur ne sait pas compresser les vidéos. Utilise Safari (iPhone) ou Chrome à jour."); }
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => { if (stopped) return; cleanup(); const ty = /mp4/.test(rec.mimeType || mime) ? "video/mp4" : "video/webm"; const b = new Blob(chunks, { type: ty }); b.size ? resolve(b) : reject(new Error("La compression n'a rien produit. Réessaie.")); };
      const loop = () => { if (stopped) return; draw(); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(loop); else raf = requestAnimationFrame(loop); };
      v.ontimeupdate = () => { if (o.onProgress && v.duration) o.onProgress(Math.min(.99, v.currentTime / v.duration)); };
      v.onpause = () => { if (!v.ended && rec.state === "recording") rec.pause(); };
      v.onplay = () => { if (rec.state === "paused") rec.resume(); };
      v.onended = () => { draw(); if (o.onProgress) o.onProgress(1); setTimeout(() => rec.state !== "inactive" && rec.stop(), 150); };
      document.addEventListener("visibilitychange", vis);
      rec.start(1000); loop();
      v.play().catch(() => fail("Lecture de la vidéo impossible. Réessaie."));
    }).catch(() => fail("Lecture de la vidéo impossible sur cet appareil."));
  });

  /* ---------- Zip (sans compression) pour publier le site d'un bloc ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  MB.zip = async (files) => {
    const parts = [], cen = [], enc = new TextEncoder(), now = new Date();
    const tm = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), dt = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    let off = 0;
    for (const f of files) {
      const blob = f.blob instanceof Blob ? f.blob : new Blob([f.blob]);
      const crc = crc32(new Uint8Array(await blob.arrayBuffer())), nm = enc.encode(f.name), sz = blob.size;
      const lh = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, tm, 2], [12, dt, 2], [14, crc, 4], [18, sz, 4], [22, sz, 4], [26, nm.length, 2], [28, 0, 2]].forEach(([o, v, n]) => n === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
      const ch = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, tm, 2], [14, dt, 2], [16, crc, 4], [20, sz, 4], [24, sz, 4], [28, nm.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, n]) => n === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
      parts.push(lh.buffer, nm, blob); cen.push(ch.buffer, nm);
      off += 30 + nm.length + sz;
    }
    const cs = cen.reduce((a, b) => a + b.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, cs, 4], [16, off, 4], [20, 0, 2]].forEach(([o, v, n]) => n === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
    return new Blob(parts.concat(cen, [e.buffer]), { type: "application/zip" });
  };

  /* ---------- Traitement d'images ---------- */
  // opts : { maxW, maxH, square: "fit"|"fill"|null }
  MB.processFile = async (file, opts) => {
    opts = opts || {};
    const t = file.type || "";
    if (t.startsWith("video/")) {
      if (!/mp4|webm|quicktime/.test(t)) throw new Error("Format vidéo non pris en charge (MP4, MOV ou WebM).");
      const lim = opts.bigVideo ? 2048 : 20;
      if (file.size > lim * 1024 * 1024) throw new Error("Vidéo trop lourde : " + (opts.bigVideo ? "2 Go" : "20 Mo") + " maximum (celle-ci fait " + (file.size / 1048576).toFixed(1).replace(".", ",") + " Mo).");
      return file;
    }
    if (t === "image/gif") {
      if (file.size > 5 * 1024 * 1024) throw new Error("GIF trop lourd : 5 Mo maximum.");
      return file;
    }
    if (!/image\/(png|jpeg|webp)/.test(t)) throw new Error("Format non pris en charge. Utilise PNG, JPEG, WebP, GIF, MP4 ou WebM.");
    const img = await new Promise((res, rej) => {
      const i = new Image(); const u = URL.createObjectURL(file);
      i.onload = () => { URL.revokeObjectURL(u); res(i); };
      i.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Image illisible.")); };
      i.src = u;
    });
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0, cw, ch, dx = 0, dy = 0, dw, dh;
    if (opts.square) {
      const S = Math.min(opts.maxW || 400, Math.max(sw, sh));
      cw = ch = S;
      if (opts.square === "fill") {
        const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; dw = dh = S;
      } else {
        const k = S / Math.max(sw, sh); dw = sw * k; dh = sh * k; dx = (S - dw) / 2; dy = (S - dh) / 2;
      }
    } else {
      let k = 1;
      if (opts.maxW && sw > opts.maxW) k = Math.min(k, opts.maxW / sw);
      if (opts.maxH && sh > opts.maxH) k = Math.min(k, opts.maxH / sh);
      cw = dw = Math.round(sw * k); ch = dh = Math.round(sh * k);
    }
    const cv = document.createElement("canvas");
    cv.width = Math.round(cw); cv.height = Math.round(ch);
    const cx = cv.getContext("2d");
    // Pas de remplissage : le fond reste transparent
    cx.imageSmoothingQuality = "high";
    cx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    let alpha = opts.square === "fit" && (dw < cw - 1 || dh < ch - 1);
    if (!alpha && t !== "image/jpeg") {
      const d = cx.getImageData(0, 0, cv.width, cv.height).data;
      for (let i = 3; i < d.length; i += 16) if (d[i] < 250) { alpha = true; break; }
    }
    const type = alpha ? "image/png" : "image/jpeg";
    return await new Promise((res) => cv.toBlob((b) => res(b), type, 0.86));
  };

  /* ---------- Config ---------- */
  const KEY = "mb_shop_config", CART = "mb_cart", ADMIN = "mb_admin_device";
  MB.cfg = null; MB.published = null; MB.publishedHash = "";
  MB.isSeller = () => localStorage.getItem(ADMIN) === "1";
  MB.setSeller = (v) => (v ? localStorage.setItem(ADMIN, "1") : localStorage.removeItem(ADMIN));
  // Empreinte stable (ordre des clés ignoré) pour comparer brouillon et version en ligne
  const stable = (v) => Array.isArray(v) ? "[" + v.map(stable).join(",") + "]" :
    v && typeof v === "object" ? "{" + Object.keys(v).filter((k) => k !== "media" || !("version" in v)).sort().map((k) => JSON.stringify(k) + ":" + stable(v[k])).join(",") + "}" : JSON.stringify(v);
  MB.hash = (cfg) => stable(cfg);

  MB.load = async () => {
    let pub = null;
    try {
      const r = await fetch("reglages.json?t=" + Date.now(), { cache: "no-store" });
      if (r.ok) pub = await r.json();
    } catch (e) {}
    if (pub && pub.media) MB.useEmbedded(pub.media);
    const pubCfg = window.migrateConfig(pub || window.DEFAULT_SHOP);
    MB.published = pubCfg;
    MB.publishedHash = MB.hash(pubCfg);
    MB.hasPublishedFile = !!pub;
    MB.release = (pub && pub.release) || null; // version en ligne : { n, t }
    let cfg = MB.clone(pubCfg); // copie : sinon le brouillon et la version en ligne sont le même objet, et rien ne paraît changé
    await MB.loadAllMedia();
    if (MB.isSeller()) {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) cfg = window.migrateConfig(JSON.parse(raw));
      } catch (e) {}
    }
    MB.cfg = cfg;
  };
  let saveWarned = false;
  MB.save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(MB.cfg)); saveWarned = false; return true; }
    catch (e) { if (!saveWarned) { alert("Stockage plein : la dernière modification n'a pas pu être enregistrée."); saveWarned = true; } return false; }
  };
  MB.checkPw = (v) => "sha256:" + window.mbSha256(String(v)) === MB.cfg.adminPassword;
  MB.isDemoPw = () => MB.cfg.adminPassword === window.MB_DEMO_PW;
  MB.contactLinks = () => MB.cfg.contact.links.filter((l) => MB.safeUrl(l.url));
  MB.orderLink = () => { const L = MB.contactLinks(); return L.find((l) => l.id === MB.cfg.contact.orderId) || L[0] || null; };
  MB.dirty = () => MB.hash(MB.cfg) !== MB.publishedHash;
  MB.buildExport = async (files) => {
    const c = MB.clone(MB.cfg);
    c.version = window.MB_VER;
    c.media = await MB.exportMedia(c, files);
    return c;
  };

  /* ---------- Services & prix ---------- */
  MB.services = () => MB.cfg.services;
  MB.activeServices = () => MB.cfg.services.filter((s) => s.enabled);
  MB.service = (id) => MB.cfg.services.find((s) => s.id === id);
  // Groupes de prix ayant au moins un service actif
  MB.activeGroups = () => {
    const g = [];
    MB.activeServices().forEach((s) => { if (!g.includes(s.priceGroup)) g.push(s.priceGroup); });
    return g;
  };
  MB.allGroups = () => {
    const g = [];
    MB.cfg.services.forEach((s) => { if (!g.includes(s.priceGroup)) g.push(s.priceGroup); });
    return g;
  };
  MB.groupLabel = (g, activeOnly) => MB.cfg.services.filter((s) => s.priceGroup === g && (!activeOnly || s.enabled)).map((s) => s.label).join(" / ");
  MB.groupIcon = (g) => { const s = MB.activeServices().find((x) => x.priceGroup === g) || MB.cfg.services.find((x) => x.priceGroup === g); return s ? s.icon : ""; };
  // Promo : pourcentage de baisse du produit (0 = aucune)
  // Promotions de la boutique
  MB.promoActive = (pr, now) => !!pr && pr.on && (!pr.until || Date.parse(pr.until) > (now || Date.now()));
  MB.activePromos = (type) => (MB.cfg.promos || []).filter((pr) => (!type || pr.type === type) && MB.promoActive(pr) && (pr.type !== "first" || pr.service === "all" || MB.activeServices().some((s) => s.id === pr.service)));
  // Meilleure réduction pour un produit : la sienne ou celle de sa catégorie / de toute la boutique (pas de cumul)
  MB.promoInfo = (p) => {
    if (!p) return { pct: 0, label: "" };
    const own = p.promo || {};
    let best = { pct: Math.min(90, Math.max(0, Number(own.pct) || 0)), label: (own.label || "").trim() };
    MB.activePromos("pct").forEach((pr) => {
      if ((pr.target === "all" || pr.target === p.catId || pr.target === "p:" + p.id) && pr.pct > best.pct) best = { pct: pr.pct, label: (pr.label || "").trim() || best.label };
    });
    return best;
  };
  MB.promoPct = (p) => MB.promoInfo(p).pct;
  MB.applyPromo = (cents, p) => { const pct = MB.promoPct(p); return pct ? Math.round(cents * (100 - pct) / 100) : cents; };
  MB.promoLabel = (p) => { const b = MB.promoInfo(p); return b.pct ? "-" + b.pct + " %" + (b.label ? " · " + b.label : "") : b.label; };
  // Frais offerts pour un mode de réception (avec montant minimum éventuel)
  MB.freeShipFor = (sv, sub) => sv ? MB.activePromos("freeship").find((pr) => (pr.service === "all" || pr.service === sv.id) && (sub == null || sub >= MB.cents(pr.min))) || null : null;
  // Paliers cadeaux : le plus haut atteint + le prochain
  MB.giftsFor = (sub) => {
    const tiers = MB.activePromos("gift").filter((g) => (g.gift || "").trim()).sort((a, b) => a.min - b.min);
    let got = null, next = null;
    tiers.forEach((g) => { if (sub >= MB.cents(g.min)) got = g; else if (!next) next = g; });
    return { got, next, need: next ? MB.cents(next.min) - sub : 0 };
  };
  MB.timeLeft = (until) => {
    if (!until) return "";
    const ms = Date.parse(until) - Date.now(); if (ms <= 0) return "";
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h >= 48 ? "encore " + Math.round(h / 24) + " jours" : h >= 1 ? "encore " + h + " h" : "encore " + Math.max(1, m) + " min";
  };
  const euros = (v) => MB.money(MB.cents(v)).replace(/,00(?=\s*€)/, "");
  // Mode de réception visé par une promo : « (Envoi) », rien si tous
  // Promos à annoncer à CE client : plus de « première commande » s'il a déjà commandé
  MB.shownPromos = () => MB.activePromos().filter((pr) => pr.type !== "first" || !MB.isFirstOrder || MB.isFirstOrder());
  MB.promoVia = (pr) => { const s = pr.service !== "all" && MB.service(pr.service); return s ? " (" + s.label + ")" : ""; };
  // Texte court d'une promo (bannière, admin)
  MB.promoText = (pr) => {
    if (pr.type === "pct") {
      if (String(pr.target).startsWith("p:")) { const pp = MB.product(pr.target.slice(2)); return "-" + pr.pct + " % sur " + (pp ? pp.name : "un produit"); }
      const k = pr.target === "all" ? null : MB.category(pr.target); return "-" + pr.pct + " % " + (k ? "sur " + k.name : "sur toute la boutique");
    }
    if (pr.type === "freeship") { const s = pr.service === "all" ? null : MB.service(pr.service); return (s ? s.label + " : frais offerts" : "Frais de livraison offerts") + (pr.min > 0 ? " dès " + euros(pr.min) : ""); }
    if (pr.type === "first") return "Première commande : -" + pr.pct + " %" + MB.promoVia(pr) + (pr.min > 0 ? " dès " + euros(pr.min) : "");
    return euros(pr.min) + " d'achat = " + (pr.gift || "cadeau");
  };
  const ownerOf = (fmt) => MB.cfg.products.find((x) => x.formats.includes(fmt));
  // Prix sans promo (pour l'ancien prix barré)
  MB.fullPrice = (fmt, serviceId) => {
    const s = MB.service(serviceId) || MB.activeServices()[0];
    const g = s ? s.priceGroup : null;
    let v = g != null ? fmt.prices[g] : undefined;
    if (v == null) v = Object.values(fmt.prices)[0];
    return MB.cents(v);
  };
  MB.priceFor = (fmt, serviceId, p) => MB.applyPromo(MB.fullPrice(fmt, serviceId), p || ownerOf(fmt));
  MB.minPrice = (p, full) => {
    let min = Infinity;
    const gs = MB.activeGroups();
    p.formats.forEach((f) => gs.forEach((g) => { if (f.prices[g] != null) min = Math.min(min, MB.cents(f.prices[g])); }));
    min = min === Infinity ? 0 : min;
    return full ? min : MB.applyPromo(min, p);
  };
  MB.perGram = (cents, grams) => (grams ? MB.money(Math.round(cents / grams)) + "/g" : "");
  MB.product = (id) => MB.cfg.products.find((p) => p.id === id);
  MB.category = (id) => MB.cfg.categories.find((c) => c.id === id);

  /* ---------- Panier ---------- */
  MB.cart = () => {
    let c;
    try { c = JSON.parse(localStorage.getItem(CART)); } catch (e) {}
    if (!c || !Array.isArray(c.lines)) c = { serviceId: null, lines: [] };
    // Nettoie les lignes dont le produit ou le format n'existe plus
    c.lines = c.lines.filter((l) => { const p = MB.product(l.pid); const f = p && p.formats.find((x) => x.id === l.formatId); return f && MB.isAvail(p, f); });
    // Un format = une ligne ; quantité seulement si le produit l'autorise
    const seen = new Set();
    c.lines = c.lines.filter((l) => { const k = l.pid + "|" + l.formatId; if (seen.has(k)) return false; seen.add(k);
      l.qty = Math.max(1, Math.min(99, Math.round(Number(l.qty) || 1))); return true; });
    const sv = MB.service(c.serviceId);
    if (!sv || !sv.enabled) c.serviceId = (MB.activeServices()[0] || {}).id || null;
    return c;
  };
  MB.saveCart = (c) => { localStorage.setItem(CART, JSON.stringify(c)); MB.updateBadge && MB.updateBadge(); };
  MB.cartCount = () => MB.cart().lines.reduce((a, l) => a + l.qty, 0);
  MB.inCart = (pid, formatId) => MB.cart().lines.some((x) => x.pid === pid && x.formatId === formatId);
  // Ajoute un format au panier. Sans quantité autorisée : une seule fois (renvoie false s'il y est déjà)
  MB.cartAdd = (pid, formatId, qty) => {
    const c = MB.cart(), q = Math.max(1, qty || 1);
    const l = c.lines.find((x) => x.pid === pid && x.formatId === formatId);
    if (l) l.qty = Math.min(99, l.qty + q);
    else c.lines.push({ pid, formatId, qty: q });
    MB.saveCart(c);
    return true;
  };
  MB.setService = (id) => { const c = MB.cart(); c.serviceId = id; MB.saveCart(c); };
  MB.setZone = (id) => { const c = MB.cart(); c.zoneId = id; MB.saveCart(c); };
  MB.setCode = (code) => { const c = MB.cart(); c.code = code || ""; MB.saveCart(c); };
  // Badges produits prêts à l'emploi et effets proposés
  MB.BADGES = { new: ["Nouveau", "#22c55e"], best: ["Best-seller", "#f59e0b"], limited: ["Édition limitée", "#a855f7"], premium: ["Premium", "#eab308"],
    indoor: ["Indoor", "#06b6d4"], outdoor: ["Outdoor", "#84cc16"], greenhouse: ["Greenhouse", "#10b981"], bio: ["Bio", "#4ade80"] };
  MB.EFFECTS = ["Relaxant", "Énergisant", "Créatif", "Sommeil", "Focus", "Bonne humeur", "Anti-stress", "Appétit"];
  MB.badgesHtml = (p, max) => (p.badges || []).filter((b) => MB.BADGES[b]).slice(0, max || 9)
    .map((b) => '<span class="pbadge" style="--bc:' + MB.BADGES[b][1] + '">' + MB.esc(MB.BADGES[b][0]) + "</span>").join("");
  // Stock : produit ou format en rupture
  MB.isAvail = (p, f) => !!p && !p.out && !(f && f.out) && (f ? true : p.formats.some((x) => !x.out));
  // Code promo valide (actif, pas expiré)
  MB.codeFor = (str) => { const k = String(str || "").toUpperCase().replace(/\s+/g, ""); return k ? (MB.cfg.codes || []).find((c) => c.code === k && MB.promoActive(c)) || null : null; };
  // Fermeture exceptionnelle en cours ?
  MB.closedNow = () => {
    const c = MB.cfg.shop.closed; if (!c || !c.on) return false;
    if (c.until) { const today = new Date(); const d = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0"); if (d >= c.until) return false; }
    return true;
  };
  MB.closedText = () => {
    const c = MB.cfg.shop.closed;
    const date = c.until ? new Date(c.until + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : "";
    return (c.text || "").trim() || ("Fermeture exceptionnelle" + (date ? " : retour le " + date : ""));
  };
  MB.cartDetail = () => {
    const c = MB.cart();
    const lines = c.lines.map((l) => {
      const p = MB.product(l.pid); const f = p.formats.find((x) => x.id === l.formatId);
      const unit = MB.priceFor(f, c.serviceId, p), full = MB.fullPrice(f, c.serviceId);
      return { l, p, f, unit, full, sub: unit * l.qty, grams: f.grams ? f.grams * l.qty : null };
    });
    const raw = lines.reduce((a, x) => a + x.sub, 0);
    const sv = MB.service(c.serviceId);
    // Code promo : appliqué au sous-total
    const code = MB.codeFor(c.code);
    const codeOk = code && raw >= MB.cents(code.min);
    const codeDisc = codeOk ? Math.round(raw * code.pct / 100) : 0;
    // Première commande : une fois par compte Telegram (js/compte.js), sinon par appareil
    const firsts = !MB.isFirstOrder || MB.isFirstOrder() ? MB.activePromos("first") : [];
    const fpr = firsts.find((pr) => pr.service === "all" || pr.service === c.serviceId);
    const firstOk = !!fpr && lines.length > 0 && raw >= MB.cents(fpr.min || 0);
    const firstDisc = firstOk ? Math.round((raw - codeDisc) * fpr.pct / 100) : 0;
    const sub = raw - codeDisc - firstDisc;
    // Zones de livraison : le frais dépend de la zone choisie
    const zones = sv && sv.zones && sv.zones.length ? sv.zones : null;
    const zone = zones ? zones.find((z) => z.id === c.zoneId) || null : null;
    let fee = sv && lines.length ? MB.cents(zone ? zone.fee : zones ? 0 : sv.fee) : 0, feeOffered = 0;
    if (fee && MB.freeShipFor(sv, sub)) { feeOffered = fee; fee = 0; }
    const gifts = lines.length ? MB.giftsFor(sub) : { got: null, next: null, need: 0 };
    const minMissing = sv && sv.minOrder && raw < MB.cents(sv.minOrder) ? MB.cents(sv.minOrder) - raw : 0;
    return { cart: c, lines, raw, code: codeOk ? code : null, codeBad: !!c.code && !codeOk, codeMin: code && !codeOk ? code.min : 0, codeDisc, first: firstOk ? fpr : null, firstElse: !firstOk && lines.length ? fpr || firsts[0] || null : null, firstDisc, sub, fee, feeOffered, gifts,
      zones, zone, needZone: !!zones && !zone, minMissing, total: sub + fee, service: sv };
  };

  /* ---------- Horaires ---------- */
  MB.isOpen = (shop, now) => {
    now = now || new Date();
    const toM = (s) => { const [h, m] = String(s || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
    const o = toM(shop.open), c = toM(shop.close), m = now.getHours() * 60 + now.getMinutes();
    const d = now.getDay(), prev = (d + 6) % 7, days = shop.days || [];
    if (o === c) return days.includes(d);
    if (o < c) return days.includes(d) && m >= o && m < c;
    return (days.includes(d) && m >= o) || (days.includes(prev) && m < c);
  };

  /* ---------- Polices Google ---------- */
  const loadedFonts = new Set(["Unbounded", "Manrope"]);
  MB.fontUrl = (name, text) => "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(name).replace(/%20/g, "+") + ":wght@400;500;600;700;800" + (text ? "&text=" + encodeURIComponent(text) : "") + "&display=swap";
  MB.loadFont = (name) => {
    if (!name || loadedFonts.has(name)) return;
    loadedFonts.add(name);
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = MB.fontUrl(name); document.head.appendChild(l);
  };

  /* ---------- Thème ---------- */
  const hexRgb = (h) => { h = String(h || "#000").replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  MB.rgba = (h, a) => "rgba(" + hexRgb(h).join(",") + "," + a + ")";
  MB.gradCss = (t, opacity) => {
    const op = opacity == null ? t.gradOpacity : opacity;
    const a = MB.rgba(t.accent, op), b = MB.rgba(t.accent2, op);
    if (!t.gradOn) return "linear-gradient(" + MB.rgba(t.accent, Math.max(op, 0.92)) + "," + MB.rgba(t.accent, Math.max(op, 0.92)) + ")";
    if (t.gradType === "radial") {
      const pos = { center: "50% 50%", top: "50% 0%", corner: "0% 0%" }[t.gradPos] || "50% 50%";
      return "radial-gradient(circle at " + pos + "," + a + "," + b + ")";
    }
    if (t.gradType === "conic") return "conic-gradient(from " + (t.gradAngle || 0) + "deg," + a + "," + b + "," + a + ")";
    return "linear-gradient(" + (t.gradAngle || 0) + "deg," + a + "," + b + ")";
  };
  MB.applyTheme = () => {
    const t = MB.cfg.theme, r = document.documentElement.style;
    r.setProperty("--accent", t.accent);
    r.setProperty("--accent2", t.accent2);
    r.setProperty("--accent-a", MB.rgba(t.accent, 0.35));
    r.setProperty("--accent2-a", MB.rgba(t.accent2, 0.3));
    r.setProperty("--bg", t.bg || "#0d0d1f");
    r.setProperty("--card", MB.rgba(t.card, t.cardOpacity));
    r.setProperty("--card-solid", t.card);
    r.setProperty("--grad", MB.gradCss(t));
    r.setProperty("--grad-text", t.gradOn ? MB.gradCss(t, Math.max(0.85, t.gradOpacity)) : t.mode === "light" ? "linear-gradient(#1d1830,#1d1830)" : "linear-gradient(#fff,#fff)");
    // Couleur d'accent très claire (jaune, vert fluo, blanc) : texte foncé et fond plein, pour rester lisible
    const lin = (v) => (v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    const ah = String(t.accent || "#8b5cf6").replace("#", ""), ac = [0, 2, 4].map((k) => lin(parseInt(ah.substr(k, 2), 16) || 0));
    const accLight = 1.05 / (0.2126 * ac[0] + 0.7152 * ac[1] + 0.0722 * ac[2] + 0.05) < 1.45;
    document.documentElement.classList.toggle("acc-light", accLight);
    r.setProperty("--on-accent", accLight ? "#0b0b10" : "#fff");
    r.setProperty("--btn-base", MB.rgba(t.accent, accLight ? 1 : 0.55));
    r.setProperty("--blur", (t.blur || 0) + "px");
    MB.loadFont(t.fontDisplay); MB.loadFont(t.fontBody);
    r.setProperty("--f-display", '"' + (t.fontDisplay || "Unbounded") + '", "Manrope", system-ui, sans-serif');
    r.setProperty("--f-body", '"' + (t.fontBody || "Manrope") + '", system-ui, -apple-system, "Segoe UI", sans-serif');
    // Police à part pour le nom et le slogan (vide = comme les titres / les textes)
    if (t.fontName) MB.loadFont(t.fontName); if (t.fontTag) MB.loadFont(t.fontTag);
    r.setProperty("--f-name", t.fontName ? '"' + t.fontName + '", var(--f-display)' : "var(--f-display)");
    r.setProperty("--f-tag", t.fontTag ? '"' + t.fontTag + '", var(--f-body)' : "var(--f-body)");
    document.documentElement.classList.toggle("no-deco", t.emojis === false);
    document.documentElement.classList.toggle("light", t.mode === "light");
    // Style avancé : attributs lus par css/styles.css
    const h = document.documentElement;
    const A = { motion: t.motion, surface: t.surface, radius: t.radius, shadow: t.shadow, bg: t.bgStyle, title: t.title, density: t.density, icons: t.icons, cat: t.catLayout,
      nav: t.nav, ind: t.navInd, home: t.home, card: t.pcard, product: t.product,
      navlbl: t.navLabels, tsize: t.tagSize, logo: t.logoPos, npos: t.namePos, nsize: t.nameSize, svc: t.svcLayout, feat: t.featLayout, rel: t.relLayout, rev: t.revLayout };
    Object.keys(A).forEach((k) => h.setAttribute("data-" + k, A[k] || ""));
    h.classList.toggle("no-glow", t.glow === false);
    h.classList.toggle("grain", !!t.grain);
    const fx = t.fx || {};
    ["ticker", "words", "stack", "counters", "parallax", "italic", "type", "float", "socialsMq", "reviewsMq"].forEach((k) => h.classList.toggle("fx-" + k, !!fx[k]));
    if (fx.italic) MB.loadFont("Instrument Serif");
    h.classList.toggle("styled", !!t.style || t.surface !== "glass" || t.glow === false);
    const film = Array.isArray(t.film) && t.film.length > 1 ? t.film : null;
    r.setProperty("--film", film ? "linear-gradient(180deg, " + film.map((s) => s[0] + " " + s[1] + "%").join(", ") + ")" : "none");
    h.classList.toggle("has-film", t.bgStyle === "film" && !!film);
    // Dégradés clairs : petit texte plus contrasté, de jour comme de nuit
    const net = ["shirayuki", "silver", "toki", "kintsugi"].includes(t.style) && (t.mode === "light" ? ["#2b2440", "#4a4262"] : ["#e6e1f2", "#b9b3cc"]);
    h.classList.toggle("net", !!net);
    ["--muted", "--faint"].forEach((k, i) => (net ? r.setProperty(k, net[i]) : r.removeProperty(k)));
    const bg = document.getElementById("bgimg");
    const u = MB.mediaUrl(t.bgImg);
    r.setProperty("--photo", u ? "url(\"" + u + "\")" : "none"); // reprise dans le décor des styles swipe (js/scenes.js)
    if (bg) { bg.style.backgroundImage = u ? "url(\"" + u + "\")" : "none"; bg.classList.toggle("on", !!u); }
    const tg = window.Telegram && window.Telegram.WebApp;
    try { if (tg && tg.setHeaderColor) { tg.setHeaderColor(t.bg || "#0d0d1f"); tg.setBackgroundColor(t.bg || "#0d0d1f"); } } catch (e) {}
  };
})();
