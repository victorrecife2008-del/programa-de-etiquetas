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
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v1'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_function("Store.produtos().length > 0")
        # zera os dados fiscais e põe nomes conhecidos
        ids = await pg.evaluate("""(() => { const ps = Store.produtos().slice(0, 3), nomes = ['Calabresa fatiada', 'Produto estranho xyz', 'Mussarela ralada'];
          ps.forEach((p, i) => { const c = Object.assign({}, p, { nome: nomes[i], fiscal: i === 2 ? { ncm: '04061090', custo: 9 } : {} }); delete c.id; firebase.firestore().doc('produtos/' + p.id).set(c); }); return ps.map(p => p.id); })()""")
        await pg.wait_for_timeout(400)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/custos'; document.body.appendChild(a); a.click(); a.remove(); })()"); await pg.wait_for_timeout(400)
        txt = await pg.inner_text('body')
        check('Dados fiscais e custo' in txt and 'NCM sugerido: 16010000' in txt, 'tela mostra o NCM sugerido')
        await pg.screenshot(path='test/shots/fiscal-produtos.png', full_page=False)
        await pg.click('[data-a=fiscalAuto]'); await pg.wait_for_timeout(400)
        fz = await pg.evaluate(f"{ids}.map(id => Store.produto(id).fiscal)")
        print(fz)
        check(fz[0].get('ncm') == '16010000' and fz[0].get('ncmFonte') == 'sugestão', 'calabresa recebe NCM sugerido')
        check(not fz[1].get('ncm'), 'nome desconhecido fica sem NCM (para digitar)')
        check(fz[2].get('ncm') == '04061090' and fz[2].get('custo') == 9, 'o que já estava preenchido não muda')
        await pg.click('[data-a=custoSo][data-v=ncm]'); await pg.wait_for_timeout(200)
        await pg.fill(f'[data-ncm="{ids[1]}"]', '2106.90.90'); await pg.dispatch_event(f'[data-ncm="{ids[1]}"]', 'change'); await pg.wait_for_timeout(300)
        check(await pg.evaluate(f"Store.produto('{ids[1]}').fiscal.ncm") == '21069090', 'NCM digitado na tela fica salvo')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
