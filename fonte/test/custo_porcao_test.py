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
        ids = await pg.evaluate("""(() => {
          const ins = Store.salvarProduto({ nome: 'Bacon em cubos', categoria: 'Insumos brutos', dias: { r: 3, c: 30, a: 0 }, alergenicos: [] });
          const por = Store.salvarProduto({ nome: 'Bacon porção', categoria: 'Porções', dias: { r: 3, c: 30, a: 0 }, alergenicos: [] });
          const i = Store.produtos().find(p => p.nome === 'Bacon em cubos'), q = Store.produtos().find(p => p.nome === 'Bacon porção');
          Store.salvarFiscalProduto(i.id, { custo: 20 });
          return [i.id, q.id];
        })()""")
        async def ir(h):
            await pg.evaluate("h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h)
            await pg.wait_for_timeout(300)
        await ir('#/nova?p=' + ids[1]); await pg.wait_for_selector('#qtd')
        check(await pg.input_value('#insumo') == ids[0], 'insumo bruto sugerido pelo nome')
        await pg.fill('#qtd', '10'); await pg.fill('#porcoes', '200'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('#custo-porc')
        check('R$ 200,00' in t and 'R$ 1,00 por porção' in t, f'mostra o custo da porção: {t}')
        await pg.fill('#por-etq', '1'); await pg.click('[data-a=conferir]'); await pg.wait_for_selector('[data-a=imprimir]')
        await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]'); await pg.wait_for_selector('[data-m=sim]'); await pg.click('[data-m=sim]')
        await pg.wait_for_timeout(400)
        r = await pg.evaluate(f"(() => {{ const q = Store.produto('{ids[1]}'), l = Store.lancs().find(x => x.produtoId === '{ids[1]}'); return {{ custo: q.fiscal.custo, hist: q.custoHist.length, rend: q.rendimento.qtdPorPorcao, lc: l.custo }}; }})()")
        check(r['custo'] == 1 and r['hist'] == 1 and abs(r['rend'] - 0.05) < 1e-9 and r['lc']['porcao'] == 1, f'produção grava custo, rendimento e histórico: {r}')
        await pg.evaluate(f"Store.salvarFiscalProduto('{ids[0]}', {{ custo: 30 }}, 'NF de entrada')")
        r2 = await pg.evaluate(f"(() => {{ const q = Store.produto('{ids[1]}'), l = Store.lancs().find(x => x.produtoId === '{ids[1]}'); return {{ custo: q.fiscal.custo, hist: q.custoHist.map(h => h.motivo), lc: l.custo.porcao }}; }})()")
        check(r2['custo'] == 1.5 and len(r2['hist']) == 2 and r2['lc'] == 1, f'insumo mudou: porção acompanha e a produção antiga fica com o custo dela: {r2}')
        await ir('#/custos')
        await pg.click(f'[data-a=custoHist][data-id="{ids[1]}"]'); await pg.wait_for_timeout(200)
        m = await pg.inner_text('.modal')
        check('R$ 1,50' in m and 'Custo do insumo Bacon em cubos mudou' in m and 'Lote' in m, 'histórico na tela de custos')
        await pg.screenshot(path='test/shots/custo-hist.png')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
