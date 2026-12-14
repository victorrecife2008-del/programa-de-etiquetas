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
        async def produzir(q, pronto, porc):
            await ir('#/nova?p=' + pid); await pg.wait_for_selector('#pronto')
            await pg.fill('#qtd', q); await pg.fill('#pronto', pronto); await pg.fill('#porcoes', porc); await pg.fill('#por-etq', '1')
            await pg.click('[data-a=conferir]'); await pg.wait_for_selector('[data-a=imprimir]')
            await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]'); await pg.wait_for_selector('[data-m=sim]'); await pg.click('[data-m=sim]'); await pg.wait_for_timeout(300)
        await produzir('5', '4', '20'); await pg.wait_for_timeout(1100); await produzir('3', '2,5', '12')
        ls = await pg.evaluate(f"Store.lancs().filter(x => x.produtoId === '{pid}').sort((a,b) => a.criadoEm.localeCompare(b.criadoEm)).map(x => ({{id: x.id, lote: x.lote, q: x.qtdProd}}))")
        check(len(ls) == 2, f'duas produções lançadas: {ls}')
        a, bb = ls[0], ls[1]
        await ir('#/relatorio')
        await pg.click(f'[data-a=lanc][data-id="{bb["id"]}"]'); await pg.wait_for_selector('.modal [data-m=corrigir]')
        await pg.click('.modal [data-m=corrigir]'); await pg.fill('#cr-qtd', '3,4'); await pg.fill('#cr-pronto', '2,8'); await pg.fill('#cr-porc', '14')
        await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
        l2 = await pg.evaluate(f"Store.lancamento('{bb['id']}')")
        check(l2['qtdProd'] == 3.4 and l2['porcoes'] == 14 and l2['pesoPronto'] == 2.8 and abs(l2['perda']['qtd'] - 0.6) < 1e-9 and l2['correcoes'][0]['antes']['qtdProd'] == 3, f'corrige peso bruto, pronto e porções e guarda o antes: {l2["qtdProd"]} {l2["porcoes"]}')
        await pg.click(f'[data-a=lanc][data-id="{a["id"]}"]'); await pg.wait_for_selector('.modal [data-m=juntar]')
        await pg.click('.modal [data-m=juntar]'); await pg.click(f'.modal [data-m=esc][data-id="{bb["id"]}"]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(300)
        la = await pg.evaluate(f"Store.lancamento('{a['id']}')"); lb = await pg.evaluate(f"Store.lancamento('{bb['id']}')")
        check(la['qtdProd'] == 8.4 and la['porcoes'] == 34 and abs(la['pesoPronto'] - 6.8) < 1e-9 and la['etiquetas'] == 2, f'junta somando peso, porções e etiquetas: {la["qtdProd"]} {la["porcoes"]} {la["etiquetas"]}')
        check(lb['status'] == 'cancelado' and lb['agrupadoEm'] == a['id'], 'a outra sai dos totais')
        tot = await pg.evaluate("Store.totais(Store.doDia(Store.diaKey(new Date())))")
        check(tot['producoes'] == 1 and tot['porcoes'] == 34, f'relatório conta uma produção só: {tot["producoes"]}')
        r = await pg.evaluate(f"Store.interpretarCodigo('#{bb['id']}')")
        check(r['tipo'] == 'etiqueta' and r['item']['lancId'] == a['id'], f'etiqueta da produção juntada continua valendo: {r.get("tipo")}')
        await pg.click(f'[data-a=lanc][data-id="{a["id"]}"]'); await pg.wait_for_selector('.modal')
        check('Juntou a produção do lote' in await pg.inner_text('.modal'), 'detalhe mostra o que foi juntado')
        await pg.screenshot(path='test/shots/producao-juntar.png')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
