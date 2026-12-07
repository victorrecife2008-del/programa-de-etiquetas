import pathlib, json, shutil, hashlib
from PIL import Image, ImageDraw

src = pathlib.Path('src'); out = pathlib.Path('pwa')
if out.exists(): shutil.rmtree(out)
(out / 'icons').mkdir(parents=True)

css = (src/'app.css').read_text(encoding='utf-8')
js = '\n'.join((src/f).read_text(encoding='utf-8') for f in ['qr.js','store.js','label.js','pdf.js','autobackup.js','firebase-sync.js','bt-printer.js','app.js'])
js = js.replace("if (typeof module !== 'undefined') module.exports = QR;", '').replace("if (typeof module !== 'undefined') module.exports = Store;", '')
pwa = (src/'pwa.js').read_text(encoding='utf-8')

# ---------- ícones ----------
VERDE = (31, 111, 74); CREME = (246, 245, 241); TINTA = (28, 28, 26)
def icone(tam, maskable=False):
    S = 1024
    im = Image.new('RGB', (S, S), VERDE)
    d = ImageDraw.Draw(im)
    esc = 0.78 if maskable else 1.0          # área segura do ícone adaptável
    def P(x, y): return (S/2 + (x - S/2) * esc, S/2 + (y - S/2) * esc)
    # etiqueta branca
    x0, y0, x1, y1 = 232, 300, 792, 724
    d.rounded_rectangle([*P(x0, y0), *P(x1, y1)], radius=int(44*esc), fill=CREME)
    # faixa preta da validade
    d.rounded_rectangle([*P(292, 470), *P(600, 540)], radius=int(10*esc), fill=TINTA)
    # linhas de texto
    d.rounded_rectangle([*P(292, 372), *P(560, 412)], radius=int(12*esc), fill=TINTA)
    d.rounded_rectangle([*P(292, 584), *P(520, 610)], radius=int(10*esc), fill=(120, 120, 112))
    d.rounded_rectangle([*P(292, 640), *P(460, 666)], radius=int(10*esc), fill=(120, 120, 112))
    # "QR"
    q0 = P(632, 560); q1 = P(732, 660)
    d.rectangle([*q0, *q1], fill=TINTA)
    m = (q1[0]-q0[0]) / 5
    for (cx, cy) in [(1,1),(3,1),(1,3),(2,2),(3,3)]:
        d.rectangle([q0[0]+cx*m, q0[1]+cy*m, q0[0]+(cx+1)*m-1, q0[1]+(cy+1)*m-1], fill=CREME)
    if not maskable:  # cantos arredondados no ícone comum
        mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, S-1, S-1], radius=220, fill=255)
        bg = Image.new('RGBA', (S, S), (0, 0, 0, 0)); bg.paste(im, (0, 0), mask); im = bg
    return im.resize((tam, tam), Image.LANCZOS)

icone(192).save(out/'icons/icon-192.png')
icone(512).save(out/'icons/icon-512.png')
icone(512, True).save(out/'icons/maskable-512.png')
icone(180, True).convert('RGB').save(out/'icons/apple-touch-icon.png')
icone(32).save(out/'icons/favicon-32.png')

manifest = {
  "name": "Inventory management", "short_name": "Inventory", "lang": "pt-BR",
  "description": "Etiquetas de validade para cozinha e relatório diário de produção.",
  "start_url": "./", "scope": "./", "id": "./", "display": "standalone", "orientation": "portrait",
  "background_color": "#F6F5F1", "theme_color": "#1F6F4A", "categories": ["food", "productivity", "business"],
  "icons": [
    {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}
(out/'manifest.webmanifest').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')

import datetime as _dt
vfonte = hashlib.sha256((css + pwa + js).encode()).hexdigest()[:10]
pwa = "window.__VERSAO = '" + vfonte + "'; window.__VERSAO_EM = '" + _dt.datetime.now(_dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') + "';\n" + pwa
html = f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1F6F4A">
<meta name="description" content="Etiquetas de validade para cozinha e relatório diário de produção.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Inventory">
<title>Inventory management</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="preconnect" href="https://www.gstatic.com" crossorigin>
<link rel="preload" as="script" href="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js">
<link rel="preload" as="script" href="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js">
<link rel="preload" as="script" href="https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<style>
{css}
</style>
</head>
<body>
<main id="app" class="app"></main>
<nav id="nav" class="nav" aria-label="Menu principal"></nav>
<div id="area-impressao" aria-hidden="true"></div>
<script>
{pwa}
</script>
<script>
{js}
</script>
</body>
</html>
'''
(out/'index.html').write_text(html, encoding='utf-8')

arquivos = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
            './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png']
versao = hashlib.sha256((html + json.dumps(manifest)).encode()).hexdigest()[:10]
sw = '''// Service worker: guarda o app para abrir sem internet.
const CACHE = 'etiquetas-%s';
const ARQUIVOS = %s;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('etiquetas-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Páginas: abre na hora com a cópia guardada; versões novas chegam pelo próprio service worker.
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then((hit) => hit || fetch(req)));
    return;
  }
  // Fontes do Google e SDK do Firebase: usa o guardado e atualiza por trás.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'))) {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => {
      const rede = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit || Response.error());
      return hit || rede;
    })));
    return;
  }
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
  }
});
''' % (versao, json.dumps(arquivos))
(out/'sw.js').write_text(sw, encoding='utf-8')
(out/'versao.json').write_text(json.dumps({'v': vfonte}), encoding='utf-8')

leia = '''ETIQUETAS DE PRODUÇÃO — app para celular (PWA)

COMO PUBLICAR (escolha um, todos gratuitos)
1) Netlify Drop: abra app.netlify.com/drop no computador e arraste esta pasta.
   Em segundos ele mostra um endereço https://... — esse é o link do app.
2) GitHub Pages: crie um repositório, envie estes arquivos e ative
   Settings > Pages. O endereço fica https://SEU-USUARIO.github.io/REPOSITORIO/
3) Qualquer hospedagem com HTTPS (o app precisa de https para instalar).

COMO INSTALAR NO CELULAR
- Android (Chrome): abra o link. Toque em "Instalar" na tela inicial do app
  ou no menu (⋮) > "Instalar app".
- iPhone (Safari): abra o link, toque em Compartilhar > "Adicionar à Tela de Início".

COMO IMPRIMIR
Toque em Imprimir e escolha:
- "Enviar PDF para o app da impressora": o PDF já sai com uma etiqueta por
  página no tamanho escolhido. Escolha o app da sua impressora térmica.
- "Imprimir direto": usa a janela de impressão do celular (a impressora
  precisa aparecer como impressora do sistema).
Depois confirme quantas etiquetas saíram: só então a produção entra no relatório.

DADOS
Os dados ficam online (Firebase) e são os mesmos em todos os celulares
que entrarem com o e-mail e a senha da cozinha. Sem internet o app continua
funcionando e sincroniza quando a conexão volta.
Os produtos que vêm no app são exemplos com prazos fictícios: use
"Começar do zero" na tela inicial e cadastre os seus.

ATUALIZAR O APP
Publique a pasta nova no mesmo endereço. Os celulares mostram
"Nova versão disponível" e atualizam com um toque.
'''
(out/'LEIA-ME.txt').write_text(leia, encoding='utf-8')
print('pwa ok', versao, len(html))
