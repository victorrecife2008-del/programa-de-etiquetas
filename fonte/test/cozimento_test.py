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
        ctx=await b.new_context(viewport={'width':420,'height':900})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("window.print = () => {};")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        async def ir(h):
            await pg.evaluate("h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h)
            await pg.wait_for_timeout(300)
        pid = await pg.evaluate("Store.produtos().find(p => /feij/i.test(p.nome)).id")
        check(await pg.evaluate(f"Store.ehCozimento(Store.produto('{pid}'))"), 'feijão cozido reconhecido como cozimento')
        await ir('#/nova?p=' + pid); await pg.wait_for_selector('#pronto')
        await pg.fill('#qtd', '5'); await pg.fill('#pronto', '4'); await pg.wait_for_timeout(150)
        t = await pg.inner_text('#perda')
        check('1 kg (20%)' in t, f'mostra a perda: {t}')
        await pg.fill('#porcoes', '20'); await pg.fill('#por-etq', '1'); await pg.click('[data-a=conferir]'); await pg.wait_for_selector('[data-a=imprimir]')
        await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]'); await pg.wait_for_selector('[data-m=sim]'); await pg.click('[data-m=sim]'); await pg.wait_for_timeout(300)
        l = await pg.evaluate(f"Store.lancs().find(x => x.produtoId === '{pid}')")
        check(l['pesoPronto'] == 4 and l['perda']['qtd'] == 1 and l['perda']['pct'] == 20, f'perda gravada no lançamento: {l.get("perda")}')
        await pg.click('.nav a:has-text("Relatório")'); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check('Perda no cozimento' in body and '1 kg (20%)' in body and 'perda 1 kg (20%)' in body, 'relatório mostra a perda no dia e no lançamento')
        await pg.screenshot(path='test/shots/relatorio-perda.png', full_page=True)
        await pg.click('[data-a=modo][data-v=prod]'); await pg.wait_for_timeout(200)
        check('perda 1 kg (20%)' in await pg.inner_text('body'), 'total por produto mostra a perda')
        csv = await pg.evaluate("(() => { let t = ''; return t; })()")
        # produto sem cozimento não pede peso pronto; checkbox no cadastro liga
        outro = await pg.evaluate("Store.produtos().find(p => !Store.ehCozimento(p) && Store.fazEtiqueta(p)).id")
        await ir('#/nova?p=' + outro); await pg.wait_for_selector('#qtd')
        check(await pg.locator('#pronto').count() == 0, 'produto que não é cozimento não pede peso pronto')
        await ir('#/produto/' + outro); await pg.wait_for_selector('#p-coz')
        await pg.check('#p-coz'); await pg.click('[data-a=salvar]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate(f"Store.produto('{outro}').cozimento === true"), 'marcar "Produto de cozimento" no cadastro')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
