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
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(300)
        for n in ['Guaraná 1L', 'Coca cola 1L', 'Coca cola 1L zero', 'Detergente de prato', 'Bobina p', 'Bobina m', 'Caixa de leite', 'Doce de leite porção', 'Sal refinado']:
            await pg.evaluate(f"Store.salvarProduto({{ nome: '{n}', categoria: Store.categorias()[0], dias: {{ r: 3, c: 0, a: 0 }}, alergenicos: [], maisUsados: false, codigos: [] }})")
        await pg.wait_for_timeout(5500)
        g = lambda n: pg.evaluate(f"(() => {{ const p = Store.produtos().find(x => x.nome === '{n}'); return p ? [p.codigos, !!p.semEtiqueta] : null; }})()")
        check(await g('Coca cola 1L') == [['7894900027044'], True] and await g('Coca cola 1L zero') == [['7894900701715'], True], 'Coca 1L e Coca 1L zero não se confundem')
        check(await g('Detergente de prato') == [['7898031170327'], True] and await g('Bobina p') == [['7898415551636'], True], 'detergente e bobina p')
        check(await g('Caixa de leite') == [['7898945133203'], True] and await g('Doce de leite porção') == [[], False], 'leite vai para Caixa de leite, não para doce de leite')
        check(await pg.evaluate("Store.fazEtiqueta(Store.produtos().find(x => x.nome === 'Guaraná 1L'))") is False, 'produto com código não faz etiqueta')
        r = await pg.evaluate("Store.config().loteCodigos")
        check(await pg.evaluate("Store.config().lotes.includes('codigos-2026-12-07')"), f"lote marcado como feito ({r and r['feitos']} aplicados)")
        # ler o código numa requisição encontra o produto
        res = await pg.evaluate("Store.interpretarCodigo('7891991015868')")
        check(res['tipo'] == 'insumo' and res['item']['produtoNome'] == 'Guaraná 1L', 'leitura do código acha o Guaraná 1L')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
