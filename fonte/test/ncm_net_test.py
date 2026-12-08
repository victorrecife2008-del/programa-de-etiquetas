import asyncio, pathlib, sys, json
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); a.remove(); }})()"); await pg.wait_for_timeout(300)
async def api(route):
    u = route.request.url
    if 'buscar?q=' in u:
        q = u.split('q=')[1]
        if 'gergelim' in q and 'xyz' not in q:
            body = {'q': q, 'page': 1, 'modo': 'texto', 'total': 2, 'resultados': [{'codigo': '1207.40', 'codigo_num': '120740', 'descricao': '- Sementes de gergelim (sésamo)', 'nivel': 6}, {'codigo': '1207.40.90', 'codigo_num': '12074090', 'descricao': 'Outras', 'nivel': 8}]}
        else: body = {'q': q, 'page': 1, 'modo': 'texto', 'total': 0, 'resultados': []}
    else:
        body = {'codigo': '1207.40.90', 'codigo_num': '12074090', 'descricao': 'Outras', 'pai': {'codigo': '1207.40', 'codigo_num': '120740', 'descricao': '- Sementes de gergelim (sésamo)', 'nivel': 6}, 'hierarquia': [], 'filhos': []}
    await route.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps(body))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v2'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        await ctx.route('https://tabelasfiscais.com.br/**', api)
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_function("Store.produtos().length > 0")
        pid = await pg.evaluate("(() => { const p = Store.produtos()[0]; const c = Object.assign({}, p, { nome: 'Gergelim xyz preto', fiscal: {} }); delete c.id; firebase.firestore().doc('produtos/' + p.id).set(c); return p.id; })()")
        await pg.wait_for_timeout(300)
        await ir(pg, '#/produto/' + pid); await pg.wait_for_selector('[data-a=ncmNet]')
        await pg.click('[data-a=ncmNet]'); await pg.wait_for_selector('.modal >> text=Resultados para')
        txt = await pg.inner_text('.modal'); print(txt)
        check('Resultados para "gergelim"' in txt and 'Sementes de gergelim (sésamo) › Outras' in txt, 'pesquisa pela palavra principal e explica o "Outras"')
        await pg.screenshot(path='test/shots/ncm-net.png')
        await pg.click('.modal [data-m=usar][data-v="12074090"]'); await pg.wait_for_timeout(200)
        check(await pg.input_value('#fz-ncm') == '12074090', 'NCM escolhido vai para o campo')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
