import asyncio, pathlib, sys, json
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        estado = {'v': None}
        async def ver(route):
            if estado['v']: await route.fulfill(status=200, content_type='application/json', body=json.dumps({'v': estado['v']}))
            else: await route.continue_()
        await ctx.route('**/versao.json*', ver)
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.click('.nav a:has-text("Ajustes")'); await pg.wait_for_timeout(300)
        v = await pg.evaluate('window.__VERSAO')
        check(v and ('Versão ' + v) in await pg.inner_text('body'), f'mostra a versão ({v})')
        await pg.click('[data-a=verAtualizacao]'); await pg.wait_for_timeout(600)
        check('versão mais nova' in await pg.inner_text('body'), 'mesma versão: avisa que está atualizado')
        estado['v'] = 'outra12345'
        async with pg.expect_navigation(timeout=10000): await pg.click('[data-a=verAtualizacao]')
        check(True, 'versão nova: recarrega o app para atualizar')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
