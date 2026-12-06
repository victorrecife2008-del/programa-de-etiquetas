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
        await pg.click('.nav a:has-text("Ajustes")')
        sel = pg.locator('[data-tam=modeloImp]')
        check(await sel.count()==1, 'lista de modelos aparece')
        opts = await pg.eval_on_selector('[data-tam=modeloImp]', 'e => [...e.options].map(o => o.text)')
        check('Oasis OIA-8380-B' in opts and not any('cupom' in o for o in opts), f'tem a OIA-8380-B e nenhuma de cupom ({len(opts)} opções)')
        await pg.select_option('[data-tam=modeloImp]', 'oasis-8380b'); await pg.wait_for_timeout(300)
        cfg = await pg.evaluate("BtPrinter.config()")
        check(cfg.get('modelo')=='oasis-8380b' and cfg.get('linguagem')=='tspl', f'salva modelo e TSPL {cfg}')
        check(await pg.evaluate("Store.config().ajustes.tamanhoPadrao")=='100x74', 'tamanho padrão vira 100x74')
        txt = await pg.inner_text('body')
        check('imprime até 104 mm' in txt, 'mostra largura 104 mm')
        await pg.locator('[data-tam=modeloImp]').scroll_into_view_if_needed(); await pg.screenshot(path='test/shots/modelo-imp.png')
        # TSPL gerado para 100x74
        cmd = await pg.evaluate("""(() => { const c = document.createElement('canvas'); Label.desenhar(c, { produtoNome: 'Teste', cons: 'r', manipulacao: new Date(), validade: new Date(), lote: 'L1', responsavel: 'A', alergenicos: [] }, '100x74', Store.config().ajustes, 8);
          const b = BtPrinter._tspl(BtPrinter._rasterizar(c), 100, 74, 2, BtPrinter.config()); return new TextDecoder('latin1').decode(b.slice(0, 120)); })()""")
        check('SIZE 100 mm,74 mm' in cmd and 'GAP 3 mm' in cmd, f'TSPL 100x74: {cmd[:60]!r}')
        # NIIMBOT: avisa largura na tela de imprimir? escolher B1 baixa o padrão
        await pg.select_option('[data-tam=modeloImp]', 'niimbot-b1'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("Store.config().ajustes.tamanhoPadrao")=='50x30', 'B1 volta para 50x30')
        # computador: oferece baixar o driver da Oasis
        ctx2=await b.new_context(viewport={'width':1280,'height':900})
        await ctx2.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx2.add_init_script(path='test/firebase_mock.js')
        await ctx2.add_init_script("window.__abertos = []; window.open = (u) => { window.__abertos.push(u); return null; };")
        await ctx2.route('**/fonts.g*/**', lambda r: r.abort())
        q=await ctx2.new_page(); q.on('pageerror', lambda e: erros.append(str(e)))
        await q.goto(URL); await q.wait_for_selector('#l-email')
        await q.fill('#l-email', await q.evaluate('FirebaseSync.DONO')); await q.fill('#l-senha','senha-teste'); await q.click('#f-login button[type=submit]')
        await q.wait_for_selector('.nav'); await q.click('.nav a:has-text("Ajustes")')
        await q.select_option('[data-tam=modeloImp]', 'oasis-8380b'); await q.wait_for_timeout(800)
        check(await q.locator('[data-m=sim]').count()==1, 'pergunta se quer baixar o driver')
        await q.click('[data-m=sim]'); await q.wait_for_timeout(300)
        ab = await q.evaluate('window.__abertos')
        check(ab and 'oasismarket.com.br' in ab[-1], f'abre a página oficial da Oasis {ab}')
        check('Extrair tudo' in await q.inner_text('.modal-fundo'), 'mostra passo a passo')
        await q.screenshot(path='test/shots/driver-modal.png')
        await q.click('[data-m=ok]'); await q.wait_for_timeout(200)
        check(await q.locator('[data-a=baixarDriver]').count()==1, 'botão Baixar driver em Ajustes')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
