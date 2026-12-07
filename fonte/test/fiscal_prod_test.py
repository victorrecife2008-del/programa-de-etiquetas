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
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(300)
        pid = await pg.evaluate("Store.produtos()[0].id")
        await pg.evaluate(f"Store.salvarFiscalProduto('{pid}', {{ ncm: '16010000', cfop: '5152', cfopExterno: '6152', unidade: 'UN', custo: 2.43, origem: '0', cest: '1700100', ibsCst: '000', ibsClass: '000001', atualizadoEmitte: new Date().toISOString(), emitteNome: 'TESTE' }})")
        await pg.evaluate(f"Store.salvarEstoqueProduto('{pid}', {{ insumo: 'MUSSARELA PEÇA' }})")
        await pg.wait_for_timeout(200)
        await ir(pg, f'#/produto/{pid}')
        t = await pg.inner_text('details.card summary')
        check('NCM 16010000' in t and 'CFOP 5152' in t, f'produto mostra os dados fiscais ({t})')
        await pg.click('details.card summary'); await pg.wait_for_timeout(100)
        check(await pg.input_value('#fz-cest') == '1700100' and await pg.input_value('#fz-custo') == '2,43', 'campos fiscais preenchidos')
        await pg.screenshot(path='test/shots/produto-fiscal.png', full_page=True)
        await pg.fill('#fz-custo', '3,10'); await pg.fill('#fz-ncm', '1601.00.00')
        await pg.click('[data-a=salvar]'); await pg.wait_for_timeout(300)
        fz = await pg.evaluate(f"Store.produto('{pid}').fiscal")
        check(fz['custo']==3.1 and fz['ncm']=='16010000' and fz['cest']=='1700100' and fz['emitteNome']=='TESTE', f'salva o que mudou e mantém o resto: {fz}')
        # editar só o nome não apaga os dados fiscais nem o insumo
        await ir(pg, f'#/produto/{pid}'); await pg.fill('#p-nome', 'Nome trocado'); await pg.click('[data-a=salvar]'); await pg.wait_for_timeout(300)
        pr = await pg.evaluate(f"Store.produto('{pid}')")
        check(pr['nome']=='Nome trocado' and pr['fiscal']['ncm']=='16010000' and pr['estoque']['insumo']=='MUSSARELA PEÇA', 'editar o produto não apaga os dados fiscais')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
