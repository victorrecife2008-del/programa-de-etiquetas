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
        mz = await pg.evaluate("Store.matriz().nome")
        await pg.evaluate(f"""() => {{ const em = new Date(2026, 10, 1, 9).toISOString();
          Store.importarMovimentos('{mz}', [{{ em, nome: 'BISNAGA CATUPIRY', motivo: 'Ajuste', qtd: 10, unidade: 'UN' }}, {{ em, nome: 'CALABRESA', motivo: 'Ajuste', qtd: 5, unidade: 'KG' }}], {{}});
          Store.entradaEstoque('Olinda', [{{ nome: 'BISNAGA CATUPIRY', qtd: 3, unidade: 'KG' }}, {{ nome: 'CALABRESA', qtd: 2, unidade: 'KG' }}], 'Teste', '');
          Store.entradaEstoque('Piedade', [{{ nome: 'BISNAGA CATUPIRY', qtd: 1.5, unidade: 'KG' }}], 'Teste', ''); }}""")
        await pg.wait_for_timeout(300)
        ds = await pg.evaluate("Store.diferencasUnidade().map(d => [d.id, d.padrao, d.unidades.sort()])")
        check(ds == [['bisnaga-catupiry', 'UN', ['KG', 'UN']]], f'acha só o item com unidade diferente, padrão da matriz: {ds}')
        await pg.click('.nav a:has-text("Estoque")'); await pg.wait_for_timeout(300)
        check('1 item com unidade diferente' in await pg.inner_text('body'), 'aviso na aba Estoque')
        await ir(pg, '#/unidades-lojas')
        await pg.screenshot(path='test/shots/unidades-lojas.png', full_page=True)
        await pg.click('[data-a=unConv][data-i="0"]'); await pg.fill('.modal [data-fat=KG]', '2'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(400)
        r = await pg.evaluate("['Olinda','Piedade'].map(l => { const i = Store.estoqueRel(l).itens.find(x => x.id === 'bisnaga-catupiry'); return [i.unidade, i.atual]; })")
        check(r == [['UN', 6], ['UN', 3]], f'converte e padroniza nas lojas diferentes: {r}')
        check('Tudo igual' in await pg.inner_text('body'), 'lista fica vazia')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
