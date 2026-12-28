import json,re,pathlib
R=pathlib.Path('/home/user/lunari-commerces')
def ed(f,*prs):
    p=R/f; s=p.read_text()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    p.write_text(s)
if 'scenes.js' not in (R/'index.html').read_text():
    opts='["affiche", "Affiche (premium)"], ["carrousel", "Carrousel (premium)"], ["vitrine", "Vitrine (premium)"]'
    ed('index.html',('<script src="js/client.js"></script>','<script src="js/client.js"></script>\n<script src="js/scenes.js"></script>'),('<link rel="stylesheet" href="css/layouts.css">','<link rel="stylesheet" href="css/layouts.css">\n<link rel="stylesheet" href="css/scenes.css">'))
    ed('js/pages.js',("      const groups = () => c.categories.map(","      if (MB.SCENES && MB.SCENES.includes(mode)) { MB.scene(list, items, mode); painted = false; return; }\n      const groups = () => c.categories.map("),
       ("""      '<p class="foot">Réservé aux 18 ans et plus.</p>';""","      \"\";"))
    ed('js/tune.js',('["index", "Index numéroté"]], h: "Les rangées','["index", "Index numéroté"], '+opts+'], h: "Les rangées'))
    ed('js/admin2.js',('["float", "Vignettes qui flottent"]]]','["float", "Vignettes qui flottent"], '+opts+']]'),
       ('label: "1 g", grams: 1','label: "À l\'unité", grams: null'),('placeholder="Ex. 3 g"','placeholder="Ex. Menu"'),
       ('(100 € = 1 g offert, 200 € = 2 g offert…)','(30 € = une boisson offerte…)'),('placeholder="Ex. 1 g offert"','placeholder="Ex. Une boisson offerte"'),('"1 g offert" : ""','"Une boisson offerte" : ""'),
       ("Transparence conservée.</p></div>'","Transparence conservée.</p><div class=\"row\" style=\"justify-content:space-between;gap:10px\"><label for=\"pcol\">Couleur du fond <span class=\"muted small\">(styles premium)</span></label><span class=\"row\" style=\"gap:8px\"><input type=\"color\" id=\"pcol\" value=\"' + (x.color || \"#c8321f\") + '\"><button class=\"btn sm ghost\" id=\"pauto\">' + (x.color ? \"Remettre auto\" : \"Auto\") + '</button></span></div></div>'"),
       ("    promoPrev();\n    A.bind(p,","    promoPrev();\n    $(\"#pcol\", p).onchange = (e) => { x.color = e.target.value; A.commit({ panel: true }); };\n    $(\"#pauto\", p).onclick = () => { x.color = null; A.commit({ panel: true }); };\n    A.bind(p,"))
    p=R/'js/admin2.js'; s=p.read_text(); s,k=re.subn(r"'<label class=\"field\" style=\"margin:0;width:84px\"><span>Grammes</span>.*?</label>' \+\n","",s,flags=re.S); assert k==1; s=s.replace("Grammage vide = pas de prix au gramme (packs, accessoires).","Un seul format : le client ajoute direct au panier."); p.write_text(s)
    ed('js/data.js',("cbd: p.cbd == null","color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : null, cbd: p.cbd == null"))
    p=R/'js/presets.js'; s=p.read_text()
    for i in('cali','amsterdam'): s,k=re.subn(r'\n    S\(\{ id: "%s".*'%i,'',s); assert k==1
    s=s.replace('window.MB_STYLE_FAMILIES = [','window.MB_STYLE_FAMILIES = [\n  ["premium", "Premium"],',1)
    s=s.replace('  window.MB_STYLES = [','''  window.MB_STYLES = [
    /* ---------- Premium : un produit en grand, le fond suit sa couleur ---------- */
    S({ id: "affiche", n: "Affiche", fam: "premium", accent: "#d8391f", accent2: "#ffb81f", bg: "#1a0d09", card: "#2b1711", fd: "Unbounded", fb: "Inter", radius: "round", shadow: "none", motion: "studio", icons: "filled" }),
    S({ id: "carrousel", n: "Carrousel", fam: "premium", accent: "#1f6fc0", accent2: "#ffb81f", bg: "#0a1220", card: "#13213a", fd: "Archivo Black", fb: "Inter", radius: "pill", shadow: "none", motion: "studio", icons: "filled" }),
    S({ id: "vitrine", n: "Vitrine", fam: "premium", accent: "#1d5c4a", accent2: "#b4552d", bg: "#f3f1ee", card: "#ffffff", fd: "Anton", fb: "Inter", mode: "light", radius: "round", shadow: "soft", motion: "studio" }),''',1)
    s=s.replace('  const L = {','  const L = {\n    affiche: "bottom fill banner affiche overlay sheet -", carrousel: "bottom dot center carrousel top sheet -", vitrine: "bottom line editorial vitrine top top -",',1); p.write_text(s)
    p=R/'js/particles.js'; s=p.read_text(); a='["leaf", "Feuilles"], ["bud", "Têtes"], ["hash", "Shit"], ["paper", "Feuilles à rouler"], ["grinder", "Grinder"],\n    ["tray", "Plateau"], ["joint", "Pré-roulés"], ["smoke", "Fumée"], '; assert a in s; s=s.replace(a,'')
    s=re.sub(r'  const P = \[\n(.*?)\n  \];',lambda m:'  const P = [\n    '+',\n    '.join(x for x in re.findall(r'\["[^"]+", "\w+", \[[^\]]*\], "\w+", \d+\]',m[1]) if not re.search(r'"(leaf|bud|hash|paper|grinder|tray|joint|smoke)"',x))+'\n  ];',s,flags=re.S); p.write_text(s)
    p=R/'js/pages2.js'; s=p.read_text(); print([l.strip()[:260] for l in s.split('\n') if 'age18' in l or '18 ans' in l or '.box' in l or 'adult' in l]); 
c=json.loads((pathlib.Path('/home/user/lunari/reglages.json')).read_text())
fmt=lambda *a:[dict(id=f'f{i+1}',label=l,grams=None,prices=dict(livraison=p,retrait=p)) for i,(l,p) in enumerate(a)]
P=[('p1','Smash Double','🍔','c1','burger','#c8321f','Deux steaks smashés, double cheddar, salade et tomate.',fmt(('Seul',9.5),('En menu',12.5)),['best']),
('p2','Tacos','🌯','c1','tacos','#126854','Viande grillée, frites et sauce fromagère maison.',fmt(('M',8),('L',10),('XL',12.5)),[]),
('p3','Frites','🍟','c2','frites','#a8480f','Coupées sur place et cuites deux fois.',fmt(('Petite',2.5),('Grande',4)),[]),
('p4','Cola','🥤','c2','soda','#1d4f9e','Bien frais, avec des glaçons.',fmt(('33 cl',2.5)),[]),
('p5','Cookie','🍪','c3','cookie','#205494','Cœur fondant, gros morceaux de chocolat noir.',fmt(('À l\'unité',3)),['new']),
('p6','Donut','🍩','c3','donut','#a32a63','Glaçage fraise et pépites croquantes.',fmt(('À l\'unité',2.8)),[])]
c['products']=[dict(id=i,name=n,emoji=e,catId=k,img='media:'+m,color=col,desc=d,formats=f,badges=b,aromes=[],media=[],effects=[],origin='',quality='',featured=i in('p1','p2','p5','p6')) for i,n,e,k,m,col,d,f,b in P]
c['categories']=[dict(id='c1',name='Burgers & tacos',emoji='🍔'),dict(id='c2',name='À côté',emoji='🍟'),dict(id='c3',name='Desserts',emoji='🍪')]
c['shop'].update(name='Snack Nino',tagline='Burgers, tacos et desserts faits maison.',orderHello='Bonjour, je voudrais commander :',orderThanks='Merci !',tgOnly=False)
sv={s['id']:s for s in c['services']}; sv['livraison'].update(place='En ville et autour',minOrder=15); sv['meetup'].update(label='Sur place',icon='🥡',place='Au comptoir, tous les jours',note='Prêt en 15 min'); sv['envoi']['enabled']=False
c['promos']=[];c['codes']=[];c['reviews']=[];c['intro'].update(fx='none')
for s in c['socials']: s.update(url='',enabled=False)
c['contact'].update(links=[],orderId='',note='Une question ou une allergie ? Écris-nous avant de commander.')
c['media']={m:f'img/{m}.webp' for m in('burger','tacos','frites','soda','cookie','donut')}
c['theme'].update(accent='#d8391f',accent2='#ffb81f',bg='#1a0d09',card='#2b1711',cardOpacity=.92,fontDisplay='Unbounded',fontBody='Inter',surface='solid',radius='round',shadow='none',glow=False,bgStyle='plain',title='strong',icons='filled',style='affiche',preset=None,nav='bottom',navInd='fill',home='banner',catLayout='affiche',pcard='overlay',product='sheet',logoPos='left',namePos='left',nameSize='l',tagAnim='words',svcLayout='grid',featLayout='scroll',relLayout='scroll')
(R/'reglages.json').write_text(json.dumps(c,ensure_ascii=False,indent=1))
p=R/'js/data.js'; s=p.read_text(); s=re.sub(r'window\.DEFAULT_SHOP = \{.*?\n\};',lambda m:'window.DEFAULT_SHOP = '+json.dumps(c,ensure_ascii=False)+';\n/*fin*/',s,count=1,flags=re.S) if '/*fin*/' not in s else re.sub(r'window\.DEFAULT_SHOP = .*?;\n/\*fin\*/',lambda m:'window.DEFAULT_SHOP = '+json.dumps(c,ensure_ascii=False)+';\n/*fin*/',s,count=1,flags=re.S); p.write_text(s)
