import asyncio, pathlib, sys, datetime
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
        hoje = await pg.evaluate("Store.diaKey(new Date())")
        d10 = await pg.evaluate("Store.diaKey(Store.addDias(new Date(), -10))")
        d3 = await pg.evaluate("Store.diaKey(Store.addDias(new Date(), -3))")
        await pg.evaluate(f"""(() => {{ const mk = (id, dia, num) => firebase.firestore().doc('transferencias/' + id).set({{ numero: num, dia: '{hoje}'.length ? dia : dia, criadoEm: dia + 'T12:00:00Z', origem: 'Boa Viagem', destino: 'Casa Forte', status: 'recebida', itens: [], recebidos: {{}}, extras: [] }});
          mk('a', '{hoje}', 'T-HOJE'); mk('b', '{d3}', 'T-3D'); mk('c', '{d10}', 'T-10D');
          const rq = (id, dia, num) => firebase.firestore().doc('requisicoes/' + id).set({{ numero: num, dia, criadoEm: dia + 'T12:00:00Z', modo: 'leitura', tipo: 'retirada', loja: 'Boa Viagem', lojaNome: 'Boa Viagem', itens: [], status: 'enviada' }});
          rq('x', '{hoje}', 'R-HOJE'); rq('y', '{d10}', 'R-10D'); }})()""")
        await pg.click('.nav a:has-text("Transferir")'); await pg.click('[data-a=lojaT][data-v=""]'); await pg.wait_for_timeout(300)
        async def nums(): return await pg.evaluate("[...document.querySelectorAll('.lst-item')].map(e => e.innerText).join(' ')")
        t = await nums(); check(all(x in t for x in ['T-HOJE','T-3D','T-10D']), 'todas as datas')
        await pg.click('[data-a=dataT][data-v=hoje]'); t = await nums(); check('T-HOJE' in t and 'T-3D' not in t, 'hoje')
        await pg.click('[data-a=dataT][data-v="7"]'); t = await nums(); check('T-3D' in t and 'T-10D' not in t, '7 dias')
        await pg.fill('[data-dia=dataT]', d10); await pg.dispatch_event('[data-dia=dataT]', 'change'); await pg.wait_for_timeout(200)
        t = await nums(); check('T-10D' in t and 'T-HOJE' not in t, 'dia escolhido')
        await pg.screenshot(path='test/shots/filtro-data.png')
        await pg.click('.nav a:has-text("Requisição")'); await pg.click('[data-a=filtro][data-v=""]'); await pg.click('[data-a=dataR][data-v="30"]')
        t = await nums(); check('R-HOJE' in t and 'R-10D' in t, 'requisição 30 dias')
        await pg.click('[data-a=dataR][data-v=hoje]'); t = await nums(); check('R-HOJE' in t and 'R-10D' not in t, 'requisição hoje')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
