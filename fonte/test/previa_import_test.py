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
        ctx=await b.new_context(viewport={'width':420,'height':900})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        L = await pg.evaluate("Store.minhaLoja()")
        # estoque com um item de nome parecido
        await pg.evaluate("""(L) => { Store.importarMovimentos(L, [{ em: new Date(2026, 10, 1, 10).toISOString(), nome: 'REFRI COCA COLA LATA 350ML', motivo: 'Ajuste', qtd: 5, unidade: 'UN' }], {}); }""", L)
        await pg.click('.nav a:has-text("Estoque")'); await pg.wait_for_selector('#est-arq', state='attached')
        await pg.set_input_files('#est-arq', 'test/mov14.xlsx')
        await pg.wait_for_selector('.modal >> text=Conferir antes de importar')
        txt = await pg.inner_text('.modal'); print(txt[:600])
        check('COCA COLA LATA' in txt and 'Item novo' in txt, 'mostra nome novo')
        sel = pg.locator('select[data-vinc="COCA COLA LATA"]')
        opts = await sel.locator('optgroup[label="Parecidos"] option').all_inner_texts()
        check(any('REFRI COCA COLA LATA 350ML' in o for o in opts), f'sugere item parecido: {opts}')
        await pg.screenshot(path='test/shots/previa-import.png')
        await sel.select_option('refri-coca-cola-lata-350ml')
        await pg.wait_for_timeout(300)
        txt = await pg.inner_text('.modal')
        check('→ REFRI COCA COLA LATA 350ML' in txt and 'Vinculado' in txt, 'depois de escolher, mostra o vínculo')
        await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(800)
        d = await pg.evaluate("(L) => { const d = Store.estoqueRel(L); return { v: d.vinculos, it: d.itens.filter(i => /coca/i.test(i.nome)).map(i => [i.nome, i.atual]) }; }", L)
        print(d)
        check('refri-coca-cola-lata-350ml' in d['v'].values(), 'vínculo guardado')
        check(['REFRI COCA COLA LATA 350ML', 245] in d['it'] and not any(n == 'COCA COLA LATA' for n, _ in d['it']), 'entrada foi para o item vinculado, sem criar duplicado')
        # segunda vez: já vem vinculado e tudo já importado
        await pg.set_input_files('#est-arq', 'test/mov14.xlsx')
        await pg.wait_for_selector('.modal >> text=Conferir antes de importar')
        txt = await pg.inner_text('.modal')
        check('0 vão entrar' in txt and 'Vinculado' in txt, 'reimportar: vínculo lembrado e nada novo')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
