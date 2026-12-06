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
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        # desenha todos os tamanhos
        r = await pg.evaluate("""(() => { const out = []; const d = { produtoNome: 'Frango desfiado ao molho de tomate com ervas', cons: 'r', manipulacao: new Date(), validade: new Date(), lote: 'L123', responsavel: 'Ana', alergenicos: ['Leite'], qtdProd: 2, unidade: 'kg', porcoesPorEtq: 4, id: 'abc' };
           Store.TAMANHOS.forEach((t) => { const c = document.createElement('canvas'); Label.desenhar(c, d, t.k, Store.config().ajustes, 8); out.push(t.k + ':' + c.width + 'x' + c.height); }); return out; })()""")
        check(any(x.startswith('100x74:800x592') for x in r), f'100x74 desenhada {r}')
        check(len(r) >= 12, 'pelo menos 12 tamanhos')
        # ajustes: personalizado
        await pg.click('.nav a:has-text("Ajustes")')
        await pg.fill('#tx-w','70'); await pg.fill('#tx-h','45'); await pg.click('[data-a=addTam]'); await pg.wait_for_timeout(300)
        check(await pg.locator('[data-tam=tamPad]').input_value()=='70x45', 'personalizado 70x45 adicionado e padrão')
        ok = await pg.evaluate("(() => { const c = document.createElement('canvas'); Label.desenhar(c, { produtoNome: 'Teste', cons: 'c', manipulacao: new Date(), validade: new Date(), lote: 'L1', responsavel: 'X', alergenicos: [] }, '70x45', Store.config().ajustes, 8); return c.width + 'x' + c.height; })()")
        check(ok=='560x360', f'personalizado desenha {ok}')
        await pg.select_option('[data-tam=tamPad]', '100x74'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("Store.config().ajustes.tamanhoPadrao")=='100x74', 'lista muda o padrão')
        await pg.locator('[data-tam=tamPad]').scroll_into_view_if_needed(); await pg.screenshot(path='test/shots/tam-lista.png')
        # tela de imprimir
        await pg.click('.nav a:has-text("Início")'); await pg.wait_for_timeout(200)
        await pg.locator('a.lst-item[href^="#/nova?p="]').first.click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path='test/shots/tam-nova.png')
        btn = pg.locator('.rodape-fixo .btn').first
        await btn.click(); await pg.wait_for_timeout(500)
        if not await pg.locator('#previa').count():
            # pode pedir peso/porções
            for sel in ['#n-qtd','#qtd']:
                if await pg.locator(sel).count(): await pg.fill(sel,'2')
            await btn.click(); await pg.wait_for_timeout(500)
        if await pg.locator('#previa').count():
            await pg.screenshot(path='test/shots/tam-imprimir.png', full_page=True)
            check('100×74' in await pg.inner_text('body'), 'tela de imprimir mostra 100×74')
        else:
            print('(não chegou na tela de imprimir)')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
