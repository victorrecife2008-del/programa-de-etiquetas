import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1200,'height':900})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("window.print = () => { window.__impresso = true; };")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("(() => { const a = Store.config().ajustes; a.tamanhosExtra.push({ w: 88, h: 58 }); Store.syncTamanhos(a.tamanhosExtra); a.tamanhoPadrao = '88x58'; Store.salvarConfig(); })()")
        await pg.click('.nav a:has-text("Ajustes")'); await pg.wait_for_timeout(300)
        check(await pg.locator('#pc-girar').count()==1, 'opção de girar na impressora do computador')
        await pg.select_option('#pc-girar', '90'); await pg.wait_for_timeout(300)
        check('58 × 88 mm' in await pg.inner_text('body'), 'mostra o papel em pé 58 × 88 para o Windows')
        await pg.click('[data-a=pcTeste]'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("(() => { const i = document.querySelector('#area-impressao img'); return { st: i.getAttribute('style'), pg: document.getElementById('estilo-pagina').textContent, w: i.naturalWidth, h: i.naturalHeight, imp: !!window.__impresso }; })()")
        check('width:58mm;height:88mm' in r['st'] and 'size:58mm 88mm' in r['pg'] and r['w'] < r['h'] and r['imp'], f'imprime girado, página 58×88 ({r})')
        src = await pg.evaluate("document.querySelector('#area-impressao img').src")
        await pg.goto(src); await pg.screenshot(path='test/shots/girada.png')
        check(not [e for e in erros if 'data:' not in e], f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
