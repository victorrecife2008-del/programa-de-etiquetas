import asyncio, pathlib, sys, json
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
        seed = json.loads(pathlib.Path('test/seed.json').read_text(encoding='utf-8'))
        # config gravada sem CNPJ (como pode estar no banco)
        cfg = None
        for k in seed:
            if k.endswith('config/app'): cfg = k
        if cfg is None: cfg = 'config/app'; seed[cfg] = {}
        seed[cfg]['lojas'] = [{'nome':'Boa Viagem','cnpj':'','matriz':True},{'nome':'Casa Forte','cnpj':''},{'nome':'Caxangá','cnpj':''},{'nome':'Olinda','cnpj':''},{'nome':'Piedade','cnpj':''}]
        await ctx.add_init_script('window.__SEED = ' + json.dumps(seed) + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(500)
        ls = await pg.evaluate("Store.lojas().map(l => l.nome + '=' + l.cnpj)")
        check(ls == ['Boa Viagem=26.135.660/0001-73','Casa Forte=26.135.660/0004-16','Caxangá=26.135.660/0003-35','Olinda=26.135.660/0005-05','Piedade=26.135.660/0002-54'], f'CNPJs preenchidos {ls}')
        gravado = await pg.evaluate("(() => { const k = Array.from(__store.keys()).find(k => k.endsWith('config/app')); return __store.get(k).lojas.map(l => l.cnpj); })()")
        check(all(gravado), f'gravado no banco {gravado}')
        await pg.click('.nav a:has-text("Ajustes")'); await pg.wait_for_timeout(200)
        v = await pg.input_value('#lj-c-1')
        check(v=='26.135.660/0004-16', 'Ajustes › Lojas mostra o CNPJ da Casa Forte')
        await pg.locator('#lj-c-1').scroll_into_view_if_needed(); await pg.screenshot(path='test/shots/lojas-cnpj.png')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
