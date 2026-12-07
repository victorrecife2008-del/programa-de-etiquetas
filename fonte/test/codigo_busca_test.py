import asyncio, pathlib, sys, json
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); }})()"); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        async def off(route):
            u = route.request.url
            if '7891991015868' in u and 'openfoodfacts' in u: await route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'status': 1, 'product': {'product_name': 'Guaraná Antarctica 1L', 'brands': 'Antarctica', 'quantity': '1 L'}}))
            elif 'openfoodfacts' in u or 'openproductsfacts' in u: await route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'status': 0}))
            else: await route.continue_()
        await ctx.route('**/api/v2/product/**', off)
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(300)
        await pg.evaluate("Store.salvarProduto({ nome: 'Guaraná 1L', categoria: Store.categorias()[0], dias: { r: 3, c: 0, a: 0 }, alergenicos: [], maisUsados: false, codigos: [] })")
        await pg.evaluate("firebase.firestore().doc('transferencias/tc').set({ numero: 'T-C', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'Boa Viagem', destino: 'Casa Forte', status: 'separando', itens: [], recebidos: {}, extras: [] })")
        await pg.wait_for_timeout(300); await ir(pg, '#/transf/tc')
        await pg.fill('#t-cod', '7891991015868'); await pg.click('[data-a=digitado]'); await pg.wait_for_timeout(800)
        t = await pg.inner_text('.modal')
        check('Pelo código, é: Guaraná Antarctica 1L' in t and 'Sugestão pelo nome: Guaraná 1L' in t, f'acha o produto pelo código e sugere o do sistema')
        await pg.screenshot(path='test/shots/codigo-busca.png')
        await pg.click('.modal [data-m=vincular]'); await pg.wait_for_timeout(500)
        check(await pg.evaluate("Store.produtos().find(p => p.nome === 'Guaraná 1L').codigos") == ['7891991015868'], 'guarda o código no produto sugerido')
        check(await pg.evaluate("Store.transferencia('tc').itens.length") == 1, 'e já adiciona na transferência')
        # código que não existe nas bases
        await pg.fill('#t-cod', '7890000000017'); await pg.click('[data-a=digitado]'); await pg.wait_for_timeout(800)
        check('Não achei esse código' in await pg.inner_text('.modal'), 'avisa quando a base pública não conhece o código')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
