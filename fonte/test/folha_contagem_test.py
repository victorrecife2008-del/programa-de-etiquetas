import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); a.remove(); }})()"); await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v2'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_function("Store.produtos().length > 0")
        await ir(pg, '#/inventario')
        t = await pg.inner_text('[data-a=invFolha]')
        check('todos' in t, f'botão de folha na tela inicial do inventário: {t}')
        async with pg.expect_download() as dl: await pg.click('[data-a=invFolha]')
        d = await dl.value; data = pathlib.Path(await d.path()).read_bytes(); pathlib.Path('test/shots/folha-contagem.pdf').write_bytes(data)
        check(data[:5] == b'%PDF-' and 'folha-contagem' in d.suggested_filename, f'PDF da folha: {d.suggested_filename}')
        c0 = (await pg.evaluate("Store.produtos().map(p => p.categoria || 'Sem categoria')"))[0]
        await pg.click(f'[data-a=invEscCat][data-v="{c0}"]'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('[data-a=invFolha]')
        check('todos' not in t, f'folha só da parte escolhida: {t}')
        await pg.click('[data-a=invIniciarParte]'); await pg.wait_for_timeout(300)
        async with pg.expect_download() as dl: await pg.click('[data-a=invFolha]')
        d = await dl.value
        check(d.suggested_filename.endswith('.pdf'), 'folha durante a contagem')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
