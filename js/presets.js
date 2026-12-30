/* Styles prédéfinis : chacun règle couleurs, polices, matière, arrondis, ombres, mouvement et fond.
   Champs : accent, accent2, bg, card, op (opacité des cartes), fd / fb (polices titres / texte), mode,
   motion, surface, radius, shadow, glow, bgStyle, film (dégradé de fond), grain, title, icons, grad (dégradé des boutons). */
window.MB_STYLE_FAMILIES = [
  ["swipe", "Swipe"],
  ["sobre", "Sobres"], ["caractere", "Caractère"], ["retro", "Rétro"], ["doux", "Doux & matière"],
  ["japon", "Japonais"], ["cinema", "Cinéma"], ["commerce", "Commerce"]
];
(function () {
  // Base « studio » : neutre, sans lueur, mouvement pro
  const B = { mode: "dark", op: 0.92, motion: "pro", surface: "solid", radius: "soft", shadow: "elevated", glow: false, bgStyle: "plain", film: null, grain: false, title: "strong", icons: "outline", grad: null };
  const S = (o) => Object.assign({}, B, o);
  // Dégradé de fond « film » : [[couleur, position %], …]
  /* Styles swipe. nom | mouvement décor titre ton fiche puces prix (contenant) (listes dans scenes-liste.js) | d = nuit, j = jour | police | couleurs | menu */
  const PREMIUM = `affiche|Affiche|affiche feuilles geant produit base barres simple|d|Unbounded|#8b5cf6 #ff4fa3|bottom
carrousel|Carrousel|carrousel cercles geant produit base points simple|d|Archivo Black|#8b5cf6 #ff4fa3|bottom
vitrine|Vitrine|vitrine studio geant produit base points simple|j|Anton|#6d3fe0 #e23a8c|bottom
s-galerie|Galerie 3D|galerie spots fin profond centre points simple|d|Syne|#b9a5ff #ff7ac0|bottom
s-cube|Cube|cube grille geant profond base barres simple|d|Orbitron|#38d6ff #8b5cf6|dock
s-cartes|Pile de cartes|cartes carrelage bloc accent base points simple|d|Alfa Slab One|#0c7a4b #f3b52f|bottom
s-eventail|Éventail|eventail rayons bombe produit centre points cercle|d|Lilita One|#e0541f #ffc44d|bottom
s-roue|Grande roue|roue nuages bombe produit centre points simple|j|Fredoka|#2f8fe0 #ff8a5c|pill
s-piece|Pièce d'or|piece rayons contour accent centre points simple|d|Cinzel|#8a6414 #ffd876|bottom
s-orbite|Orbite|orbite etoiles fin profond centre points simple|d|Michroma|#9db4ff #c08bff|dock
s-tunnel|Hyperespace|tunnel etoiles echo profond base barres simple|d|Audiowide|#7cf0d0 #7a5cff|bottom
s-pendule|Balancier|pendule fenetre vertical neutre base points etiquette|j|Bodoni Moda|#7a4b2a #c98a4b|bottom
s-podium|Podium|podium spots geant accent centre barres simple|d|Anton|#5a2bd0 #ffcf4a|bottom
s-saut|Dessin animé|saut points bombe produit base barres cercle|j|Luckiest Guy|#e2453a #ffb800|bottom
s-rebond|Rebond|rebond carrelage bloc produit base points simple|d|Bungee|#ff5a3c #ffd23f|bottom
s-livre|Carte du soir|livre fenetre fin neutre ticket points simple|d|Playfair Display|#c9a06a #e8d5b0|bottom
s-dechire|Affiche déchirée|dechire rayons bombe produit base barres cercle|d|Rubik Mono One|#e23b2e #ffc52e|bottom
s-stores|Stores|stores rayures geant produit base barres simple|d|Oswald|#1fa0c9 #ffd166|pill
s-carreaux|Mosaïque|carreaux cercles contour profond centre mini simple|d|Dela Gothic One|#ff7ab8 #8b5cf6|bottom
s-relief|Relief 3D|relief studio bloc produit base barres simple|d|Archivo Black|#8b5cf6 #ff4fa3|bottom
s-coffret|Coffret|coffret nuages fin accent centre points simple|d|DM Serif Display|#0f5a43 #d9b36a|bottom
s-panneaux|Panneaux|panneaux studio geant produit base points simple|j|Bebas Neue|#e2603a #2f55c9|bottom
s-travelling|Travelling|travelling vagues geant produit base points simple|j|Krona One|#1b8fb8 #ff8a5c|bottom
s-iris|Iris|iris cercles contour produit centre barres simple|d|Righteous|#d6337c #ffb84d|bottom
s-mur|Mur de cartes|mur feuilles geant neutre base points simple|d|Archivo Black|#8b5cf6 #ff4fa3|bottom
s-soleil|Soleil couchant|affiche vagues contour produit centre barres simple|j|Abril Fatface|#e8683a #c2358a|bottom
s-neon|Néon|carrousel grille contour profond centre points simple|d|Chakra Petch|#ff3df0 #22e0ff|dock
s-nuit|Nuit étoilée|pendule etoiles geant profond centre mini simple|d|Unbounded|#f2d16b #8b9cff|bottom
s-marche|Marché|mur carrelage geant produit base points simple|j|Lilita One|#2f9e5b #ffb52e|bottom
s-defile|Défilé|affiche spots bande profond ticket barres simple|d|Big Shoulders Display|#ffffff #ff4d5e|bottom
s-journal|Journal|livre points geant neutre base points etiquette|j|DM Serif Display|#1b1b1b #c0392b|bottom
s-magazine|Magazine|galerie studio vertical neutre base barres simple|j|Syne|#2b2bd6 #ff5a36|pill
s-jungle|Jungle|relief feuilles echo accent centre points simple|d|Staatliches|#14703f #c6e05a|bottom
s-flipper|Flipper|rebond grille bande profond centre points simple|d|Press Start 2P|#ffe14d #ff3d7f|bottom
s-bulle|Bulle|orbite nuages bombe produit centre mini simple|j|Fredoka|#8a6cf0 #ff86b6|pill
s-velours|Velours|coffret rayures fin accent centre points etiquette|d|Cormorant Garamond|#7a1230 #e2b872|bottom
s-ticket|Ticket|cartes rayures bande produit ticket barres etiquette|d|Staatliches|#d2432a #ffd27a|bottom
s-vinyle|Vinyle|piece cercles echo neutre base mini simple|d|Righteous|#ff9d3c #e2477a|bottom
s-aube|Au-dessus des nuages|tunnel nuages fin produit base points simple|j|Marcellus|#5d7fd6 #f0a37a|bottom
s-collage|Collage|dechire points bloc neutre ticket barres cercle|j|Permanent Marker|#e0342b #1f4fd8|bottom
s-bocal|Bocal en verre|coffret studio fin produit base barres simple bocal|d|Unbounded|#2f9e5b #f3b52f|bottom
s-pochon|Pochon street|coffret points geant neutre ticket mini etiquette sachet|j|Archivo Black|#121214 #e0342b|bottom
s-pot|Pot signature|coffret studio geant produit base points simple pot|d|Anton|#8b5cf6 #ff4fa3|bottom
s-metal|Boîte métal|coffret fenetre fin neutre centre mini simple metal|j|Playfair Display|#1f4d3a #c9a06a|pill
s-etui|Étui carton|coffret grille contour profond centre barres simple etui|d|Syne|#38d6ff #8b5cf6|dock
s-boutique|Boutique|etages niche fin neutre ligne points simple|j|Cormorant Garamond|#5b4636 #b98d5a|pill
s-galerie-art|Galerie d'art|fondu lisse fin neutre ligne points simple|j|Italiana|#1b1b1b #8a7b66|pill
s-marbre|Marbre blanc|levitation marbre fin neutre ligne points simple|j|Cinzel|#2c2c30 #b8935a|pill
s-marbre-noir|Marbre noir|coffret marbre fin neutre ligne points simple pot|d|Cinzel|#d8b46a #f3e3bd|pill
s-soie|Soie|spirale soie fin profond ligne points simple|d|Playfair Display|#c79a5b #f0d9b0|pill
s-disque|Grand soleil|levitation disque geant produit ligne points simple|j|Anton|#e0662f #f2b441|pill
s-lune|Pleine lune|coffret disque fin profond ligne points simple bocal|d|Marcellus|#c9d3ff #8f9be8|pill
s-arche|Arche|arche lisse geant produit ligne points simple|j|Bebas Neue|#b4552d #2f5d50|pill
s-diagonale|Diagonale|diagonale lisse geant produit ligne points simple|d|Oswald|#ff5a3c #ffd23f|pill
s-colonnes|Colonnes|colonnes lisse bloc produit ligne points simple|j|Archivo Black|#2b57d6 #ffb52e|pill
s-rouleau|Rouleau|roulette lisse geant produit ligne points simple|d|Bebas Neue|#7a5cff #39d0c8|pill
s-spirale|Spirale|spirale disque contour profond ligne points simple|d|Syne|#7cf0d0 #7a5cff|pill
s-escalier|Escalier|escalier rayures geant produit ligne points simple|j|Righteous|#d6337c #ffb84d|pill
s-coupe|Coupé net|coupure lisse geant accent ligne points simple|d|Anton|#14703f #c6e05a|pill
s-lames|Lames|lames studio contour profond ligne points simple|d|Chakra Petch|#22e0ff #ff3df0|dock
s-portefeuille|Cartes qui montent|paquet lisse fin produit ligne points simple|j|Manrope|#1f1f24 #6d3fe0|pill
s-apesanteur|Apesanteur|levitation etoiles fin profond ligne points simple|d|Michroma|#9db4ff #c08bff|dock
s-serre|Serre|levitation feuilles fin accent ligne points simple|d|Marcellus|#1c5a3c #c9dc8f|pill
s-herbier|Herbier|fondu feuilles fin neutre ligne points simple|j|DM Serif Display|#2f5d3a #b08d4c|pill
s-atelier|Atelier|etages fenetre geant neutre ligne points simple|j|Bodoni Moda|#7a4b2a #c98a4b|pill
s-parfum|Flacon signature|coffret niche fin neutre ligne points simple flacon|j|Italiana|#3a2f2a #b98d5a|pill
s-minuit|Minuit|fondu soie geant profond ligne points simple|d|Unbounded|#8b5cf6 #ff4fa3|pill
s-metal-brosse|Métal brossé|coffret lisse fin neutre ligne points simple metal|d|Syne|#c9ccd4 #8f96a8|pill
s-pochon-luxe|Pochon noir|coffret niche geant neutre ligne points simple sachet|d|Bebas Neue|#e8e2d4 #b98d5a|pill
s-etui-blanc|Étui moderne|coffret disque geant neutre ligne points simple etui|j|Anton|#e0342b #1b1b1b|pill
s-ascenseur|Ascenseur|etages spots contour profond ligne points simple|d|Big Shoulders Display|#ffcf4a #ff7a3c|pill
s-petitpot|Petit pot|coffret cercles bombe produit base mini cercle plat|j|Lilita One|#e0862b #6d3fe0|bottom`.split("\n").map((l) => {
    const [id, n, sc, jour, fd, col, nav] = l.split("|"), [accent, accent2] = col.split(" "), j = jour === "j";
    return S({ id, n, scene: sc.split(" "), nav, jour: j, fam: sc.startsWith("mur ") ? "commerce" : "swipe", accent, accent2, bg: j ? "#f6f3fb" : "#0d0d1f", card: j ? "#ffffff" : "#1a1a2e", fd, fb: "Manrope", mode: j ? "light" : "dark", radius: "round", shadow: j ? "soft" : "none", motion: "studio" });
  });
  window.MB_STYLES = [
    /* ---------- Premium : un produit en grand, le fond suit sa couleur ---------- */
    ...PREMIUM,
    /* ---------- Sobres ---------- */
    S({ id: "swiss", n: "Suisse minimal", fam: "sobre", accent: "#e3241b", accent2: "#111111", bg: "#f4f4f2", card: "#ffffff", fd: "Inter", fb: "Inter", mode: "light", radius: "square", shadow: "none", surface: "outline", motion: "sober" }),
    S({ id: "mono", n: "Monochrome", fam: "sobre", accent: "#111111", accent2: "#555555", bg: "#fafafa", card: "#ffffff", fd: "Space Grotesk", fb: "Inter", mode: "light", radius: "soft", shadow: "none", surface: "outline", motion: "sober" }),
    S({ id: "apple", n: "Natif Apple", fam: "sobre", accent: "#0a84ff", accent2: "#5e5ce6", bg: "#f2f2f7", card: "#ffffff", fd: "Inter", fb: "Inter", mode: "light", radius: "round", shadow: "soft", motion: "spring" }),
    S({ id: "apple-dark", n: "Natif Apple sombre", fam: "sobre", accent: "#0a84ff", accent2: "#ff375f", bg: "#000000", card: "#1c1c1e", fd: "Inter", fb: "Inter", radius: "round", shadow: "none", motion: "spring" }),
    S({ id: "material", n: "Material 3", fam: "sobre", accent: "#6750a4", accent2: "#7d5260", bg: "#fef7ff", card: "#f3edf7", fd: "Roboto", fb: "Roboto", mode: "light", radius: "pill", shadow: "none", surface: "solid", motion: "pro" }),
    S({ id: "fluent", n: "Fluent", fam: "sobre", accent: "#0f6cbd", accent2: "#5b5fc7", bg: "#f5f5f5", card: "#ffffff", fd: "Open Sans", fb: "Open Sans", mode: "light", radius: "soft", shadow: "soft", motion: "pro" }),
    S({ id: "eink", n: "Papier e-ink", fam: "sobre", accent: "#1a1a1a", accent2: "#6b6b6b", bg: "#fdfbf7", card: "#f7f3ea", fd: "Libre Baskerville", fb: "Lora", mode: "light", radius: "square", shadow: "none", surface: "paper", grain: true, motion: "sober", title: "editorial" }),
    S({ id: "editorial", n: "Éditorial magazine", fam: "sobre", accent: "#c8102e", accent2: "#1a1a1a", bg: "#f6f1ea", card: "#ffffff", fd: "Instrument Serif", fb: "Instrument Sans", mode: "light", radius: "square", shadow: "none", surface: "outline", title: "editorial", motion: "pro" }),
    S({ id: "cinema-dark", n: "Cinéma sombre", fam: "sobre", accent: "#5e6ad2", accent2: "#8b8fe8", bg: "#050506", card: "#0e0e11", fd: "Inter", fb: "Inter", radius: "soft", shadow: "none", surface: "outline", motion: "spring" }),
    S({ id: "oled", n: "OLED pur", fam: "sobre", accent: "#ffffff", accent2: "#9ca3af", bg: "#000000", card: "#0b0b0b", fd: "Schibsted Grotesk", fb: "Inter", radius: "soft", shadow: "none", surface: "outline", motion: "pro" }),
    S({ id: "luxe", n: "Luxe discret", fam: "sobre", accent: "#b89b6e", accent2: "#e8dcc6", bg: "#111110", card: "#1a1917", fd: "Cormorant Garamond", fb: "Hanken Grotesk", radius: "square", shadow: "none", surface: "outline", title: "editorial", motion: "pro" }),
    S({ id: "graphite", n: "Graphite", fam: "sobre", accent: "#14b8a6", accent2: "#a1a1aa", bg: "#18181b", card: "#27272a", fd: "Onest", fb: "Onest", radius: "soft", shadow: "soft", motion: "pro" }),

    /* ---------- Caractère ---------- */
    S({ id: "brutal", n: "Brutaliste", fam: "caractere", accent: "#0000ff", accent2: "#ff0000", bg: "#ffffff", card: "#ffffff", fd: "Archivo Black", fb: "Space Mono", mode: "light", radius: "square", shadow: "none", surface: "outline", motion: "none", title: "strong" }),
    S({ id: "neobrutal", n: "Néo-brutal", fam: "caractere", accent: "#ff6b6b", accent2: "#ffd93d", bg: "#fffdf5", card: "#ffffff", fd: "Lilita One", fb: "Space Grotesk", mode: "light", radius: "soft", shadow: "offset", surface: "solid", motion: "sober", icons: "filled" }),
    S({ id: "bauhaus", n: "Bauhaus", fam: "caractere", accent: "#d02020", accent2: "#1040c0", bg: "#f0ede5", card: "#ffffff", fd: "Josefin Sans", fb: "Jost", mode: "light", radius: "square", shadow: "offset", surface: "solid", motion: "sober", icons: "filled" }),
    S({ id: "memphis", n: "Memphis", fam: "caractere", accent: "#ff71ce", accent2: "#ffce5c", bg: "#fff8e7", card: "#ffffff", fd: "Rubik Mono One", fb: "Rubik", mode: "light", radius: "round", shadow: "offset", surface: "solid", motion: "spring" }),
    S({ id: "poster", n: "Typo poster", fam: "caractere", accent: "#dfe104", accent2: "#fafafa", bg: "#0a0a0a", card: "#141414", fd: "Anton", fb: "Inter", radius: "square", shadow: "none", surface: "outline", title: "strong", motion: "pro" }),
    S({ id: "sketch", n: "Croquis à la main", fam: "caractere", accent: "#ff4d4d", accent2: "#2d2d2d", bg: "#fdfbf6", card: "#ffffff", fd: "Permanent Marker", fb: "Caveat", mode: "light", radius: "soft", shadow: "offset", surface: "outline", grain: true, motion: "sober" }),
    S({ id: "raw", n: "Anti-polish", fam: "caractere", accent: "#1a1a1a", accent2: "#b5651d", bg: "#faf8f3", card: "#f3eee3", fd: "Space Mono", fb: "Space Mono", mode: "light", radius: "square", shadow: "none", surface: "paper", grain: true, motion: "none" }),
    S({ id: "pixel", n: "Pixel art", fam: "caractere", accent: "#e40058", accent2: "#00a800", bg: "#1d2b53", card: "#29366f", fd: "Press Start 2P", fb: "VT323", radius: "square", shadow: "offset", surface: "solid", motion: "none" }),
    S({ id: "terminal", n: "Terminal", fam: "caractere", accent: "#33ff00", accent2: "#00cc66", bg: "#050505", card: "#0b0f0b", fd: "JetBrains Mono", fb: "JetBrains Mono", radius: "square", shadow: "none", surface: "outline", motion: "none" }),
    S({ id: "swiss-red", n: "Grille rouge", fam: "caractere", accent: "#ff3b1f", accent2: "#111111", bg: "#ffffff", card: "#f5f5f5", fd: "Big Shoulders Display", fb: "Work Sans", mode: "light", radius: "square", shadow: "none", surface: "solid", title: "strong", motion: "pro" }),

    /* ---------- Rétro ---------- */
    S({ id: "y2k", n: "Y2K", fam: "retro", accent: "#ff69b4", accent2: "#00e5ff", bg: "#e9e4f0", card: "#ffffff", fd: "Syncopate", fb: "Poppins", mode: "light", radius: "pill", shadow: "soft", surface: "glass", glow: true, motion: "spring", grad: { type: "linear", angle: 120 } }),
    S({ id: "vaporwave", n: "Vaporwave", fam: "retro", accent: "#ff71ce", accent2: "#01cdfe", bg: "#1a0b2e", card: "#2a1446", fd: "Monoton", fb: "Kanit", radius: "soft", surface: "glass", glow: true, bgStyle: "film", film: [["#2b0f54", 0], ["#ab1f65", 55], ["#ff4f69", 100]], motion: "neon", grad: { type: "linear", angle: 90 } }),
    S({ id: "retrofutur", n: "Rétro-futur", fam: "retro", accent: "#ff006e", accent2: "#00ffff", bg: "#1a1a2e", card: "#22223b", fd: "Audiowide", fb: "Exo 2", radius: "soft", surface: "glass", glow: true, motion: "neon" }),
    S({ id: "film-vintage", n: "Film vintage", fam: "retro", accent: "#d4a574", accent2: "#4a7b7c", bg: "#f5e6c8", card: "#fbf3e2", fd: "Yeseva One", fb: "Karla", mode: "light", radius: "soft", shadow: "soft", surface: "paper", grain: true, motion: "pro" }),
    S({ id: "academia", n: "Académia", fam: "retro", accent: "#c9a227", accent2: "#8b5a2b", bg: "#1c1714", card: "#251e19", fd: "Cinzel", fb: "EB Garamond", radius: "soft", shadow: "soft", surface: "solid", grain: true, title: "editorial", motion: "pro" }),
    S({ id: "cyberpunk", n: "Cyberpunk", fam: "retro", accent: "#fcee0a", accent2: "#ff00ff", bg: "#0a0a0f", card: "#12121a", fd: "Orbitron", fb: "Rajdhani", radius: "square", shadow: "none", surface: "outline", glow: true, motion: "neon" }),
    S({ id: "seventies", n: "Années 70", fam: "retro", accent: "#e76f24", accent2: "#c9a227", bg: "#f4e1c1", card: "#fbefd9", fd: "Fraunces", fb: "Nunito", mode: "light", radius: "pill", shadow: "soft", surface: "solid", grain: true, motion: "spring" }),
    S({ id: "arcade", n: "Arcade", fam: "retro", accent: "#ff2a6d", accent2: "#05d9e8", bg: "#01012b", card: "#0b0b3b", fd: "Bungee", fb: "Chakra Petch", radius: "soft", surface: "solid", glow: true, motion: "neon", shadow: "offset" }),

    /* ---------- Doux & matière ---------- */
    S({ id: "clay", n: "Claymorphisme", fam: "doux", accent: "#7c3aed", accent2: "#db2777", bg: "#f2ecff", card: "#ffffff", fd: "Fredoka", fb: "Nunito", mode: "light", radius: "pill", shadow: "soft", surface: "relief", motion: "spring", icons: "duotone" }),
    S({ id: "neumorph", n: "Neumorphisme", fam: "doux", accent: "#6c63ff", accent2: "#3f3d56", bg: "#e0e5ec", card: "#e0e5ec", fd: "Comfortaa", fb: "Varela Round", mode: "light", radius: "round", shadow: "default", surface: "relief", motion: "pro" }),
    S({ id: "softui", n: "Soft UI", fam: "doux", accent: "#5b8def", accent2: "#f6a6c1", bg: "#f6f7fb", card: "#ffffff", fd: "Plus Jakarta Sans", fb: "Plus Jakarta Sans", mode: "light", radius: "round", shadow: "soft", surface: "solid", motion: "spring" }),
    S({ id: "liquid", n: "Liquid Glass", fam: "doux", accent: "#0a84ff", accent2: "#64d2ff", bg: "#dfe9f3", card: "#ffffff", op: 0.55, fd: "Inter", fb: "Inter", mode: "light", radius: "round", shadow: "soft", surface: "glass", bgStyle: "film", film: [["#cfe0f5", 0], ["#f3d9e8", 50], ["#fdf0d5", 100]], motion: "spring" }),
    S({ id: "aurora", n: "Aurora", fam: "doux", accent: "#22d3ee", accent2: "#a78bfa", bg: "#0b1120", card: "#111827", op: 0.7, fd: "Sora", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#0b1120", 0], ["#1e3a5f", 45], ["#3b2463", 100]], motion: "spring" }),
    S({ id: "nature", n: "Nature distillée", fam: "doux", accent: "#c67b5c", accent2: "#7a8b5a", bg: "#f3ece0", card: "#fbf7f0", fd: "Gloock", fb: "Figtree", mode: "light", radius: "round", shadow: "soft", surface: "paper", grain: true, motion: "pro", title: "editorial" }),
    S({ id: "biophilic", n: "Biophilique", fam: "doux", accent: "#2f7d4f", accent2: "#a3c585", bg: "#eef3ea", card: "#ffffff", fd: "Lora", fb: "DM Sans", mode: "light", radius: "round", shadow: "soft", surface: "solid", motion: "spring" }),
    S({ id: "leather", n: "Bois & cuir", fam: "doux", accent: "#c08552", accent2: "#5e3023", bg: "#2b1d14", card: "#3a281c", fd: "Marcellus", fb: "Cabin", radius: "soft", shadow: "elevated", surface: "solid", grain: true, motion: "pro" }),

    /* ---------- Japonais (dégradés du post) ---------- */
    S({ id: "shinonome", n: "Shinonome · aube", fam: "japon", accent: "#ff734c", accent2: "#837bc7", bg: "#151944", card: "#1f2358", op: 0.72, fd: "Instrument Serif", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#151944", 0], ["#837bc7", 39], ["#ff734c", 57], ["#ffe6ac", 100]], motion: "spring", title: "editorial" }),
    S({ id: "tokiwa", n: "Tokiwa · persistant", fam: "japon", accent: "#00735c", accent2: "#99c799", bg: "#ede7c9", card: "#ffffff", op: 0.8, fd: "Fraunces", fb: "Figtree", mode: "light", radius: "round", surface: "glass", bgStyle: "film", film: [["#ede7c9", 0], ["#99c799", 31], ["#00735c", 69], ["#062e2a", 100]], motion: "spring" }),
    S({ id: "botan", n: "Botan · pivoine", fam: "japon", accent: "#ff3972", accent2: "#ffd7c4", bg: "#300d26", card: "#42142f", op: 0.72, fd: "Prata", fb: "Manrope", radius: "round", surface: "glass", bgStyle: "film", film: [["#300d26", 0], ["#9d164b", 33], ["#ff3972", 54], ["#ffd7c4", 100]], motion: "spring" }),
    S({ id: "shirayuki", n: "Shirayuki · neige", fam: "japon", accent: "#322e39", accent2: "#89848b", bg: "#fff9ed", card: "#ffffff", op: 0.85, fd: "Cormorant Garamond", fb: "Inter", mode: "light", radius: "soft", surface: "glass", bgStyle: "film", film: [["#fff9ed", 0], ["#dad9d6", 45], ["#89848b", 76], ["#322e39", 100]], motion: "pro", title: "editorial" }),
    S({ id: "hotaru", n: "Hotaru · luciole", fam: "japon", accent: "#d6ef62", accent2: "#285346", bg: "#101d25", card: "#16303a", op: 0.72, fd: "Syne", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#101d25", 0], ["#285346", 42], ["#d6ef62", 60], ["#fff1c3", 100]], motion: "spring" }),
    S({ id: "sumire", n: "Sumire · violette", fam: "japon", accent: "#7848b1", accent2: "#cbaced", bg: "#f8deda", card: "#ffffff", op: 0.8, fd: "DM Serif Display", fb: "DM Sans", mode: "light", radius: "round", surface: "glass", bgStyle: "film", film: [["#f8deda", 0], ["#cbaced", 28], ["#7848b1", 63], ["#29183f", 100]], motion: "spring" }),
    S({ id: "momiji", n: "Momiji · érable", fam: "japon", accent: "#ff731f", accent2: "#ffd876", bg: "#481429", card: "#5a1a32", op: 0.72, fd: "Young Serif", fb: "Hanken Grotesk", radius: "round", surface: "glass", bgStyle: "film", film: [["#481429", 0], ["#c32619", 37], ["#ff731f", 66], ["#ffd876", 100]], motion: "spring" }),
    S({ id: "kuroshio", n: "Kuroshio · courant", fam: "japon", accent: "#34b9c9", accent2: "#c5efe0", bg: "#080f2b", card: "#0f1c47", op: 0.72, fd: "Space Grotesk", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#080f2b", 0], ["#104b91", 48], ["#34b9c9", 76], ["#c5efe0", 100]], motion: "spring" }),
    S({ id: "toki", n: "Toki · ibis", fam: "japon", accent: "#c86474", accent2: "#ffa897", bg: "#f6eddf", card: "#ffffff", op: 0.82, fd: "Gloock", fb: "Karla", mode: "light", radius: "round", surface: "glass", bgStyle: "film", film: [["#f6eddf", 0], ["#ffa897", 40], ["#c86474", 71], ["#622e46", 100]], motion: "spring" }),
    S({ id: "kintsugi", n: "Kintsugi · or", fam: "japon", accent: "#d7a046", accent2: "#f5e3bc", bg: "#191b1c", card: "#232526", op: 0.75, fd: "Bodoni Moda", fb: "Inter", radius: "soft", surface: "glass", bgStyle: "film", film: [["#191b1c", 0], ["#524637", 46], ["#d7a046", 64], ["#f5e3bc", 100]], motion: "pro", title: "editorial" }),

    /* ---------- Cinéma (dégradés film) ---------- */
    S({ id: "nordic", n: "Nordic Winter", fam: "cinema", accent: "#8aa4c8", accent2: "#e9d9e2", bg: "#1b2230", card: "#252e3f", op: 0.7, fd: "Instrument Serif", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#3a3346", 0], ["#5b6b8a", 50], ["#c9c4d6", 100]], grain: true, motion: "spring", title: "editorial" }),
    S({ id: "tokyo", n: "Tokyo Midnight", fam: "cinema", accent: "#e59654", accent2: "#1f6e6a", bg: "#0b1114", card: "#141c20", op: 0.72, fd: "Playfair Display", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#1f6e6a", 0], ["#3a2a1e", 55], ["#e59654", 100]], grain: true, motion: "spring", title: "editorial" }),
    S({ id: "hongkong", n: "Hong Kong 1962", fam: "cinema", accent: "#b23632", accent2: "#265962", bg: "#120a0a", card: "#1f1212", op: 0.72, fd: "Bodoni Moda", fb: "Work Sans", radius: "round", surface: "glass", bgStyle: "film", film: [["#3d0c10", 0], ["#b23632", 55], ["#265962", 100]], grain: true, motion: "spring", title: "editorial" }),
    S({ id: "ocean", n: "Ocean Solitude", fam: "cinema", accent: "#c9a46a", accent2: "#f4ead2", bg: "#1a140d", card: "#261d13", op: 0.72, fd: "Cormorant Garamond", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#3b2a16", 0], ["#8a6a3d", 55], ["#e8d7b0", 100]], grain: true, motion: "spring", title: "editorial" }),
    S({ id: "silver", n: "Silver Gelatin", fam: "cinema", accent: "#4a4a4a", accent2: "#9a9a9a", bg: "#ecebe7", card: "#ffffff", op: 0.8, fd: "Instrument Serif", fb: "Inter", mode: "light", radius: "round", surface: "glass", bgStyle: "film", film: [["#f4f3ee", 0], ["#babbb1", 55], ["#545558", 100]], grain: true, motion: "pro", title: "editorial" }),
    S({ id: "seoul", n: "Seoul Afterglow", fam: "cinema", accent: "#d4789e", accent2: "#3a569c", bg: "#16111f", card: "#221a2e", op: 0.72, fd: "Fraunces", fb: "Inter", radius: "round", surface: "glass", bgStyle: "film", film: [["#3a569c", 0], ["#8e5a9c", 50], ["#f2e2e6", 100]], grain: true, motion: "spring", title: "editorial" }),

    /* ---------- Commerce ---------- */
    S({ id: "pharma", n: "Pharmacie verte", fam: "commerce", accent: "#16a34a", accent2: "#0f766e", bg: "#f5faf6", card: "#ffffff", fd: "Figtree", fb: "Figtree", mode: "light", radius: "soft", shadow: "soft", surface: "solid", motion: "pro" }),
    S({ id: "bio", n: "Boutique bio", fam: "commerce", accent: "#6b8e23", accent2: "#c67b5c", bg: "#f7f3ea", card: "#ffffff", fd: "Young Serif", fb: "Nunito", mode: "light", radius: "round", shadow: "soft", surface: "paper", grain: true, motion: "spring" }),
    S({ id: "street", n: "Street", fam: "commerce", accent: "#ff3d00", accent2: "#ffea00", bg: "#0d0d0d", card: "#1a1a1a", fd: "Bebas Neue", fb: "Barlow", radius: "square", shadow: "offset", surface: "solid", title: "strong", motion: "pro", icons: "filled" }),
    S({ id: "premium", n: "Premium noir", fam: "commerce", accent: "#d4af37", accent2: "#f5f5f5", bg: "#0a0a0a", card: "#151515", fd: "Tenor Sans", fb: "Inter", radius: "soft", shadow: "none", surface: "outline", motion: "pro", title: "editorial" }),
    S({ id: "cali", n: "Dispensaire californien", fam: "commerce", accent: "#f97316", accent2: "#14b8a6", bg: "#fff7ed", card: "#ffffff", fd: "Gabarito", fb: "Outfit", mode: "light", radius: "round", shadow: "soft", surface: "solid", motion: "spring", icons: "duotone" }),
    S({ id: "amsterdam", n: "Coffee shop d'Amsterdam", fam: "commerce", accent: "#e4572e", accent2: "#29335c", bg: "#f3ead7", card: "#fffaf0", fd: "Alfa Slab One", fb: "Karla", mode: "light", radius: "soft", shadow: "offset", surface: "solid", grain: true, motion: "spring" }),
    S({ id: "mint", n: "Menthe fraîche", fam: "commerce", accent: "#10b981", accent2: "#0ea5e9", bg: "#0b1513", card: "#122420", fd: "Urbanist", fb: "Urbanist", radius: "round", shadow: "none", surface: "solid", motion: "spring" }),
    S({ id: "night-shop", n: "Épicerie de nuit", fam: "commerce", accent: "#a3e635", accent2: "#f472b6", bg: "#0c0a12", card: "#16131f", fd: "Krona One", fb: "Onest", radius: "soft", shadow: "none", surface: "solid", glow: true, motion: "neon" })
  ];

  /* ---------- Mode nuit par défaut + version jour pour chaque style ---------- */
  const hx = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); return [0, 2, 4].map((k) => parseInt(h.substr(k, 2), 16)); };
  const toHex = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, k) => v * (1 - t) + B[k] * t)); };
  const lum = (h) => { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const rev = (f) => f ? f.slice().reverse().map((x) => [x[0], 100 - x[1]]) : null;
  const DARK_FILM = { liquid: [["#0d1520", 0], ["#1d2a44", 50], ["#3b2b4a", 100]],
    shirayuki: [["#1e1c22", 0], ["#524f53", 24], ["#838280", 55], ["#99958e", 100]],
    silver: [["#363638", 0], ["#777871", 45], ["#9c9c98", 100]],
    toki: [["#472132", 0], ["#904854", 29], ["#b8796d", 60], ["#b1aba1", 100]],
    kintsugi: [["#131515", 0], ["#3e352a", 46], ["#a37a35", 64], ["#baad8f", 100]] };
  window.MB_STYLES.forEach((s) => {
    // Aucun style ne coupe les animations : « Aucune » reste un choix du vendeur, pas un défaut
    if (s.motion === "none") s.motion = "sober";
    const wasLight = s.mode === "light";
    const accD = lum(s.accent) < 0.22 ? (lum(s.accent2) > 0.45 ? s.accent2 : "#f2f2f2") : s.accent;
    const accL = lum(s.accent) > 0.85 ? "#111111" : s.accent;
    if (wasLight) {
      s.light = { accent: s.accent, accent2: s.accent2, bg: s.bg, card: s.card, op: s.op, film: s.film };
      s.dark = { accent: accD, accent2: s.accent2, bg: mix(accD, "#0a0a0f", 0.92), card: mix(accD, "#17171e", 0.86), op: Math.max(0.78, s.op), film: DARK_FILM[s.id] || rev(s.film) };
    } else {
      s.dark = { accent: s.accent, accent2: s.accent2, bg: s.bg, card: s.card, op: s.op, film: DARK_FILM[s.id] || s.film };
      s.light = { accent: accL, accent2: s.accent2, bg: mix(s.accent, "#ffffff", 0.93), card: "#ffffff", op: 0.86, film: rev(s.film) };
    }
    Object.assign(s, s.dark, { mode: "dark" });
  });

  /* ---------- Mise en page propre à chaque style : nav, indicateur, accueil, catalogue, carte, fiche, effets ----------
     Effets : t = bandeau qui défile, w = mots qui s'allument, s = cartes empilées, c = compteurs, p = parallaxe, i = italique */
  const L = {
    swiss: "top line editorial index text split -", mono: "text line editorial list side top -", apple: "bottom glass center grid top sheet c",
    "apple-dark": "pill fill center rows top sheet c", material: "bottom fill banner grid top top -", fluent: "left line editorial list side split -",
    eink: "menu none poster menu text top wi", editorial: "text line poster mosaic overlay split iw", "cinema-dark": "pill glass banner rows overlay sheet tp",
    oled: "dock dot center marquee overlay gallery p", luxe: "menu line poster menu text sheet i", graphite: "right ink editorial grid side top c",
    brutal: "top fill poster index text top t", neobrutal: "bottom fill banner grid ticket top ts", bauhaus: "left fill poster mosaic ticket split -",
    memphis: "dock dot showcase mosaic polaroid top t", poster: "text line poster index overlay sheet w", sketch: "bottom dot editorial grid polaroid top -",
    raw: "menu none index menu text top -", pixel: "top fill center grid ticket top t", terminal: "text line index index text top w",
    "swiss-red": "top line poster list side split i", y2k: "pill glass showcase marquee overlay sheet tp", vaporwave: "dock ink banner marquee overlay sheet tp",
    retrofutur: "right glass banner rows overlay gallery p", "film-vintage": "bottom dot editorial mosaic polaroid top i", academia: "menu line poster menu text split iw",
    cyberpunk: "left line index rows overlay sheet t", seventies: "bottom fill showcase grid polaroid top s", arcade: "top fill center marquee ticket top t",
    clay: "pill fill center grid top top s", neumorph: "bottom ink center grid top top -", softui: "bottom glass banner rows top sheet c",
    liquid: "pill glass center rows overlay sheet p", aurora: "dock glass banner marquee overlay sheet pw", nature: "text line editorial list side split iw",
    biophilic: "left ink editorial grid side top s", leather: "menu line poster menu text sheet i",
    shinonome: "pill glass banner rows overlay sheet wp", tokiwa: "right line editorial list side split i", botan: "dock ink poster mosaic overlay sheet p",
    shirayuki: "text line editorial index text top iw", hotaru: "bottom dot showcase marquee overlay sheet t", sumire: "left ink center grid polaroid top i",
    momiji: "pill fill banner rows overlay gallery p", kuroshio: "bottom glass showcase marquee overlay sheet tp", toki: "menu none poster menu text split iw",
    kintsugi: "text line poster index text sheet i",
    nordic: "text line banner mosaic overlay sheet wi", tokyo: "pill glass banner rows overlay sheet pi", hongkong: "menu line poster menu text split iw",
    ocean: "right line editorial list side top i", silver: "text dot poster index text top w", seoul: "dock ink banner marquee overlay sheet pi",
    pharma: "top line editorial list side top c", bio: "bottom fill showcase grid polaroid top s", street: "top fill poster marquee ticket top t",
    premium: "menu line poster menu text sheet i", cali: "bottom glass showcase rows top sheet ts", amsterdam: "left fill banner mosaic ticket split t",
    mint: "pill dot center grid top top c", "night-shop": "dock fill banner marquee overlay top t"
  };
  const EXTRA = { y: ["apple-dark", "cinema-dark", "terminal", "y2k", "aurora", "shinonome", "kuroshio", "tokyo", "seoul", "liquid", "oled", "retrofutur", "cyberpunk", "mint", "night-shop", "momiji"],
    f: ["cinema-dark", "aurora", "shinonome", "hotaru", "kuroshio", "tokyo", "seoul", "liquid", "y2k", "vaporwave", "botan", "kintsugi", "nordic", "momiji", "cali", "night-shop"],
    m: ["neobrutal", "memphis", "street", "arcade", "y2k", "vaporwave", "cali", "amsterdam", "hotaru", "kuroshio", "pixel", "seventies", "bio", "night-shop", "softui", "apple"],
    r: ["apple", "apple-dark", "softui", "cali", "bio", "pharma", "mint", "clay", "seventies", "neobrutal", "kuroshio", "hotaru", "aurora", "cinema-dark", "street", "momiji", "graphite", "material"] };
  // Tout est mis de base : le vendeur n'a rien à faire, et il coupe s'il n'en veut pas
  const AUTO = { lisse: ["rien", "studio"], niche: ["rien", "soleil"], marbre: ["rien", "studio"], soie: ["cristaux", "or"], disque: ["fumee", "soleil"], halo: ["minis", "studio"], studio: ["fumee", "studio"], feuilles: ["feuilles", "serre"], fenetre: ["feuilles", "soleil"], rayons: ["minis", "or"], nuages: ["feuilles", "soleil"], spots: ["fumee", "or"], grille: ["fumee", "neon"], points: ["minis", "studio"], rayures: ["cristaux", "or"], etoiles: ["cristaux", "froid"], cercles: ["minis", "studio"], vagues: ["feuilles", "soleil"], carrelage: ["minis", "froid"] };
  const LUM = { "s-soleil": "soleil", "s-bocal": "soleil", "s-pot": "neon", "s-relief": "soleil", "s-iris": "neon", "s-carreaux": "neon", "s-coffret": "or", "s-velours": "or", "s-vinyle": "soleil", "s-podium": "neon" };
  const AMB = { "s-neon": "pluie", "s-cube": "pluie", "s-iris": "fumee",  affiche: "feuilles", "s-coffret": "fumee", "s-velours": "cristaux", "s-bocal": "melange", "s-pochon": "fumee", "s-pot": "minis", "s-metal": "feuilles", "s-etui": "cristaux", "s-petitpot": "minis", "s-relief": "minis", "s-jungle": "feuilles", "s-defile": "fumee", "s-nuit": "cristaux", "s-podium": "fumee" };
  window.MB_STYLES.forEach((s) => {
    const v = (s.scene ? s.nav + " glass center " + s.scene[0] + " top top -" : L[s.id] || "bottom glass center grid top top -").split(" ");
    let f = v[6] || "";
    Object.keys(EXTRA).forEach((k) => { if (EXTRA[k].includes(s.id)) f += k; });
    // Détails de l'accueil et des listes, variés d'un style à l'autre
    const h = Array.from(s.id).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const pk = (arr, k) => arr[(h >>> k) % arr.length];
    const more = {
      navLabels: ["pill", "dock"].includes(v[0]) ? "hide" : pk(["show", "show", "hide"], 1),
      logoPos: ["poster"].includes(v[2]) ? "hide" : ["editorial", "banner", "index"].includes(v[2]) ? "left" : pk(["center", "center", "left", "hide"], 3),
      namePos: ["editorial", "banner", "poster", "index"].includes(v[2]) ? "left" : pk(["center", "center", "left"], 5),
      nameSize: ["poster"].includes(v[2]) ? "xl" : pk(["m", "l", "xl", "s"], 7),
      tagAnim: f.includes("y") ? pk(["type", "pen"], 9) : pk(["words", "words", "pen", "none"], 9),
      svcLayout: f.includes("s") ? "stack" : pk(["grid", "row", "scroll", "grid"], 11),
      featLayout: pk(["grid", "scroll", "marquee", "list"], 13),
      relLayout: pk(["grid", "scroll", "list"], 15),
      revLayout: pk(["list", "grid", "bubble"], 17)
    };
    s.layout = Object.assign(more, { nav: v[0], navInd: v[1], home: v[2], catLayout: v[3], pcard: v[4], product: v[5],
      fx: { ticker: f.includes("t"), words: f.includes("w"), stack: f.includes("s"), counters: f.includes("c"), parallax: f.includes("p"), italic: f.includes("i"),
        type: f.includes("y"), float: f.includes("f"), socialsMq: f.includes("m"), reviewsMq: f.includes("r") } });
    if (s.scene) ["catLayout", "decor", "titre", "ton", "fiche", "puces", "prix", "contenant"].forEach((k, i) => (s.layout[k] = s.scene[i] || "coffret"));
    if (s.scene) { const D = AUTO[s.scene[1]] || ["cristaux", "studio"]; s.layout.ambiance = AMB[s.id] || D[0]; s.layout.lumiere = LUM[s.id] || D[1]; }
  });
})();
