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
        # uma produção de verdade, de ontem, para a troca achar o lote
        await pg.evaluate(f"""(() => {{ const ontem = new Date(Date.now() - 864e5); Store.registrar({{ produtoId: '{pid}', cons: 'r', dias: 3, manipulacao: ontem.toISOString(), lote: 'L-ORIG', responsavel: 'Ana', qtdProd: 2, unidade: 'kg', porcoes: 10, porcoesPorEtq: 1 }}, 1, '60x40'); }})()""")
        n0 = await pg.evaluate("Store.lancs().length")
        await ir('#/nova?p=' + pid); await pg.wait_for_selector('[data-a=tipoEtq]')
        await pg.click('[data-a=tipoEtq][data-v=troca]'); await pg.wait_for_timeout(200)
        check(await pg.locator('#qtd').count() == 0 and await pg.locator('#porcoes').count() == 0, 'troca não pede peso nem porções')
        await pg.fill('#lote', 'L-ORIG'); await pg.wait_for_timeout(300)
        check('Lote encontrado' in await pg.inner_text('#lote-orig'), 'acha o lote da produção original')
        await pg.click('[data-a=usarOrig]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=conferir]'); await pg.wait_for_selector('[data-a=imprimir]')
        body = await pg.inner_text('body')
        check('Troca de etiqueta' in body and 'não lança produção' in body and 'ligada à produção original' in body, 'tela de impressão da troca')
        d = await pg.evaluate("(() => { const o = Store.lancs().find(l => l.lote === 'L-ORIG'); return o.id; })()")
        await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]'); await pg.wait_for_selector('[data-m=ok]')
        await pg.click('[data-m=ok]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("Store.lancs().length") == n0, 'troca não cria lançamento')
        check('Mais usados' in await pg.inner_text('body'), 'volta para o início')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
