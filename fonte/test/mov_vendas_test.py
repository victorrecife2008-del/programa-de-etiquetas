import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); a.remove(); }})()"); await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v2'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(300)
        L = await pg.evaluate("Store.minhaLoja()")
        await pg.evaluate("""(L) => { const h = new Date(); const em = (H, M) => new Date(h.getFullYear(), h.getMonth(), h.getDate(), H, M).toISOString();
          const vs = []; for (let i = 0; i < 6; i++) vs.push({ em: em(10 + i, 5), nome: 'COCA COLA LATA', motivo: 'Saída de venda', qtd: -2, unidade: 'UN', ident: 'P' + i });
          vs.push({ em: em(12, 0), nome: 'MUSSARELA', motivo: 'Saída de venda', qtd: -0.25, unidade: 'KG', ident: 'P9' }, { em: em(12, 30), nome: 'MUSSARELA', motivo: 'Saída de venda', qtd: -0.3, unidade: 'KG', ident: 'P10' });
          vs.push({ em: em(9, 0), nome: 'COCA COLA LATA', motivo: 'Entrada por NF', qtd: 24, unidade: 'UN', ident: 'NF1' });
          Store.importarMovimentos(L, vs, {}); }""", L)
        await pg.wait_for_timeout(600)
        await ir(pg, '#/estoque/movs'); await pg.wait_for_timeout(800)
        txt = await pg.inner_text('body')
        check('Total do dia · 6 vendas' in txt and 'Total do dia · 2 vendas' in txt, 'vendas viram um total por item no dia')
        check(txt.count('COCA COLA LATA') == 2, 'coca: 1 linha de venda + 1 de NF')
        check('−12' in txt.replace(' ', '') or '−12 un' in txt, 'montante da coca = 12')
        await pg.screenshot(path='test/shots/mov-vendas.png', full_page=True)
        await pg.click('[data-a=movVendaUma]'); await pg.wait_for_timeout(300)
        txt = await pg.inner_text('body')
        check(txt.count('COCA COLA LATA') == 7 and 'Total do dia' not in txt, 'botão mostra uma a uma')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
