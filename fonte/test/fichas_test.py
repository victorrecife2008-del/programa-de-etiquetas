import asyncio, pathlib, sys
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
        ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
        fic = [[1, "CALABRESA", {"100:1": {"11": 2, "12": 1}, "200:2": {"11": 2, "12": 1}, "300:null": {"11": 1, "12": 1}}], [2, "CALABRESA MEDIA", {"101:3": {"11": 1, "13": 1}}], [3, "PORTUGUESA", {"100:4": {"12": 1, "14": 2}}], [4, "PORTUGUESA", {"101:5": {"13": 1, "14": 1}}]]
        ins = {"11": "CALABRESA PORÇÃO", "12": "MUSSARELA GRANDE PORÇÃO", "13": "MUSSARELA MEDIA PORÇÃO", "14": "PRESUNTO PORÇÃO"}
        menu = {"menu": [[9, "GRANDE(MASSA ALIMENTICIA)", "PIZZAS", [[100, 1, "Único", []]], [5]]], "ci": {}, "ch": {}}
        import json
        await pg.evaluate("a => firebase.firestore().doc('config/fichasSaipos').set({ atualizadoEm: '2026-12-14T21:00:00Z', fichas: a[0], insumos: a[1], menu: a[2] })", [json.dumps(fic), json.dumps(ins), json.dumps(menu)])
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: 'CALABRESA PORÇÃO', tipo: 'entrada', qtd: 5, unidade: 'UN' })")
        await pg.wait_for_timeout(400)
        await ir(pg, '#/estoque'); check(await pg.locator('a[href="#/fichas"]').count() == 1, 'Estoque tem Fichas técnicas')
        await ir(pg, '#/fichas')
        t = await pg.inner_text('body')
        check('CALABRESA' in t and 'Grande' in t and 'Média' in t and '2× calabresa' in t and '1× mussarela grande' in t, 'lista as fichas por sabor e tamanho')
        check('variação' in t, 'avisa que há variações (meia/combos)')
        tam = await pg.evaluate("Store.fichasTecnicas().lista.filter(f => f.sabor === 'PORTUGUESA').map(f => f.tamanho).sort().join()")
        check(tam == 'Grande,Média', f'ficha média sem MEDIA no nome vira Média pela mussarela: {tam}')
        await pg.screenshot(path='test/shots/fichas.png', full_page=True)
        await pg.click('[data-a=fichaVer][data-v="1"]'); await pg.wait_for_selector('.modal [data-fq]')
        await pg.fill('.modal [data-fq="11"]', '3'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
        f1 = await pg.evaluate("Store.fichasTecnicas().lista.find(f => f.id === '1').itens.find(i => i.insId === '11')")
        check(f1['q'] == 3 and f1['ajustado'], f'ajuste da ficha no app: {f1}')
        check('ajustada no app' in await pg.inner_text('body'), 'marca a ficha ajustada')
        await pg.fill('#ficha-busca', 'presunto'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('body')
        check('PORTUGUESA' in t and 'CALABRESA' not in t.split('Buscar')[-1], 'busca por recheio')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
