import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL = 'http://localhost:8765/'
falhas = []
def check(c, m):
    print(('OK   ' if c else 'FALHA') + ' ' + m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        import tempfile
        ctx = await p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': 390, 'height': 844})
        b = ctx
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        await ctx.route('**/firebasejs/**', lambda r: r.abort())
        pg = await ctx.new_page()
        erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL)
        await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email','victorrecife2008@gmail.com'); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('text=Mais usados')
        await pg.wait_for_function('navigator.serviceWorker && navigator.serviceWorker.controller !== null', timeout=15000)
        check(True, 'service worker ativo e controlando a página')
        cdp = await ctx.new_cdp_session(pg)
        man = await cdp.send('Page.getAppManifest')
        check(not man.get('errors'), 'manifesto sem erros: ' + str(man.get('errors')))
        inst = await cdp.send('Page.getInstallabilityErrors')
        check(not inst.get('installabilityErrors'), 'app instalável: ' + str(inst.get('installabilityErrors')))
        # usa offline
        await pg.click('.lst-item:has-text("Frango desfiado")'); await pg.fill('#qtd', '2'); await pg.fill('#porcoes', '4'); await pg.fill('#por-etq', '1'); await pg.fill('#resp', 'Ana')
        await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa')
        await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]')
        await pg.evaluate('(() => { window.print = () => {}; })()')
        await pg.wait_for_selector('[data-m=sim]'); await pg.click('[data-m=sim]')
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_timeout(4000)
        print('TELA:', (await pg.evaluate("document.body.innerText"))[:200].replace('\n',' | '))
        await pg.wait_for_selector('text=Mais usados', timeout=10000)
        check(True, 'app abre sem internet')
        n = await pg.evaluate('Store.totalLancamentos')
        check(n >= 1, f'produção feita continua disponível offline ({n})')
        await pg.click('.nav a:has-text("Relatório")'); await pg.wait_for_selector('text=Frango desfiado')
        check(True, 'relatório funciona offline')
        await pg.screenshot(path='test/shots/pwa-offline.png')
        check(not erros, 'sem erros de página: ' + '; '.join(erros[:2]))
        await b.close()
asyncio.run(main()); print('FALHAS:', len(falhas)); sys.exit(1 if falhas else 0)
