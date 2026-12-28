set -e; S=/home/user/demo-styles/site; rm -rf $S; mkdir $S; cd /home/user/lunari-commerces; cp -r css js img reglages.json index.html $S; cp gestion.html $S/gestion.html; cp /home/user/demo-styles/demo.js $S/js; cd $S
python3 - <<'P'
s=open('index.html').read()
s=s.replace('<title>Boutique</title>','<title>Snack Nino</title>\n<meta name="claude:search" content="Démo d\'une appli de commande pour un snack inventé, Snack Nino. On parcourt les produits en grand avec trois styles animés, Affiche, Carrousel et Vitrine, on remplit un panier et on voit la commande écrite. Une page de gestion permet de changer les produits, les prix, les photos et le style.">')
s=s.replace('<script src="https://telegram.org/js/telegram-web-app.js"></script>\n','').replace('<script src="js/icons.js"></script>','<script src="js/presets.js"></script>\n<script src="js/icons.js"></script>').replace('</body>','<script src="js/demo.js"></script>\n</body>'); open('index.html','w').write(s)
import glob
g=open("gestion.html").read().replace("</head>","<style>[data-tab=publish],#todo,.todo{display:none!important}</style>\n</head>").replace('<script src="https://telegram.org/js/telegram-web-app.js"></script>\n','').replace('</body>','<script>try{sessionStorage.setItem("mb_admin_ok","1");MB.setSeller(true)}catch(e){}</script>\n</body>'); open('gestion.html','w').write(g)
P
grep -c telegram.org index.html gestion.html || true
