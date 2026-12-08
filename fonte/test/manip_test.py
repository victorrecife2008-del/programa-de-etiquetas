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
        await pg.wait_for_selector('.nav'); await pg.wait_for_function('Store.produtos().length > 1')
        pid = await pg.evaluate("Store.produtos().find(p => /feij/i.test(p.nome)).id")
        await pg.evaluate("h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", '#/nova?p=' + pid)
        await pg.wait_for_selector('#manip')
        lote0 = await pg.input_value('#lote')
        ontem = await pg.evaluate("(() => { const d = Store.addDias(new Date(), -1); d.setHours(10, 30, 0, 0); return { iso: d.toISOString(), loc: Store.diaKey(d) + 'T10:30', dia: Store.diaKey(d) }; })()")
        await pg.fill('#manip', ontem['loc']); await pg.dispatch_event('#manip', 'change'); await pg.wait_for_timeout(200)
        lote1 = await pg.input_value('#lote')
        check(lote1 != lote0 and lote1 == await pg.evaluate("Store.proximoLote(Store.addDias(new Date(), -1))"), f'lote acompanha o dia manipulado ({lote0} → {lote1})')
        await pg.fill('#qtd', '2'); await pg.fill('#porcoes', '10'); await pg.fill('#por-etq', '1')
        await pg.click('[data-a=conferir]'); await pg.wait_for_selector('[data-a=imprimir]')
        await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]'); await pg.wait_for_selector('[data-m=sim]'); await pg.click('[data-m=sim]'); await pg.wait_for_timeout(300)
        l = await pg.evaluate(f"Store.lancs().find(x => x.produtoId === '{pid}')")
        check(l['dia'] == ontem['dia'] and l['manipulacao'].startswith(ontem['iso'][:13]), f'produção registrada no dia manipulado ({l["dia"]})')
        # futuro não pode
        await pg.evaluate("h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", '#/nova?p=' + pid)
        await pg.wait_for_selector('#manip')
        amanha = await pg.evaluate("Store.diaKey(Store.addDias(new Date(), 1)) + 'T09:00'")
        await pg.evaluate(f"(() => {{ const el = document.getElementById('manip'); el.removeAttribute('max'); el.value = '{amanha}'; el.dispatchEvent(new Event('change', {{ bubbles: true }})); }})()"); await pg.wait_for_timeout(200)
        await pg.fill('#qtd', '2'); await pg.fill('#porcoes', '10'); await pg.fill('#por-etq', '1')
        await pg.click('[data-a=conferir]'); await pg.wait_for_timeout(300)
        check('não pode ser no futuro' in await pg.inner_text('body'), 'manipulação no futuro é recusada')
        await pg.screenshot(path='test/shots/manip.png')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
