import pathlib
src = pathlib.Path('src')
css = (src/'app.css').read_text(encoding='utf-8')
js = '\n'.join((src/f).read_text(encoding='utf-8') for f in ['emblema.js','qr.js','store.js','label.js','pdf.js','barras.js','autobackup.js','app.js'])
js = js.replace("if (typeof module !== 'undefined') module.exports = QR;", '').replace("if (typeof module !== 'undefined') module.exports = Store;", '')
html = f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#EDD1B9">
<title>Inventory management</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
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
{js}
</script>
</body>
</html>
'''
pathlib.Path('dist').mkdir(exist_ok=True)
(pathlib.Path('dist')/'index.html').write_text(html, encoding='utf-8')
print('ok', len(html))
