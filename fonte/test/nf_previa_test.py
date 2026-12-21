import asyncio, pathlib, sys, datetime, openpyxl
_h = datetime.date.today().strftime('%d/%m/%Y')
_wb = openpyxl.Workbook(); _ws = _wb.active
for r in [['Movimentação de estoque'], ['De','Até'], [_h, _h], [], ['Data','Ingrediente','Grupo','Motivo','Identificação','QTD / Unid. consumo','Custo','Observação'], [_h + ' 09:00','QUEIJO NF','FRIOS','Entrada por NF','NF: 555123','7 / KG','20',''], [_h + ' 09:00','QUEIJO NF','FRIOS','Entrada por NF','NF: 555123','3 / KG','20','']]: _ws.append(r)
_wb.save('test/mov_nf.xlsx')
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
        # item no estoque e a compra de 7 kg já lançada à mão no app
        await pg.evaluate("""async (L) => { Store.importarMovimentos(L, [{ em: new Date(2026, 11, 1, 10).toISOString(), nome: 'QUEIJO NF', motivo: 'Ajuste', qtd: 1, unidade: 'KG' }], {});
          await new Promise((ok) => setTimeout(ok, 300)); const id = Store.estoqueRel(L).itens.find((i) => i.nome === 'QUEIJO NF').id;
          Store.movimentarEstoque(L, { itemId: id, tipo: 'entrada', qtd: 7, motivo: 'Compra', obs: '', custo: 20 }); await new Promise((ok) => setTimeout(ok, 300)); }""", L)
        saldo = lambda: pg.evaluate("(L) => Store.estoqueRel(L).itens.find((i) => i.nome === 'QUEIJO NF').atual", L)
        check(await saldo() == 8, 'saldo antes: 1 + 7 da compra lançada à mão')
        await pg.click('.nav a:has-text("Estoque")'); await pg.wait_for_selector('#est-arq', state='attached')
        await pg.set_input_files('#est-arq', 'test/mov_nf.xlsx')
        await pg.wait_for_selector('.modal >> text=Conferir antes de importar')
        t = await pg.inner_text('#prev-nf')
        check('Entradas de NF que já entraram · 1' in t and 'NF 555123' in t and 'Já lançada no app' in t, f'a prévia mostra a NF que já entrou e por quê: {t!r}')
        txt = await pg.inner_text('.modal')
        check('Importar 1 movimento' in txt, 'só a linha nova (3 kg) vai entrar')
        await pg.screenshot(path='test/shots/previa-nf.png')
        # marcar para entrar mesmo assim, desmarcar de novo, e importar
        await pg.check('#prev-nf input[type=checkbox]'); await pg.wait_for_timeout(200)
        check('Importar 2 movimentos' in await pg.inner_text('.modal') and 'Vai entrar' in await pg.inner_text('#prev-nf'), 'marcando, a NF passa a entrar')
        await pg.uncheck('#prev-nf input[type=checkbox]'); await pg.wait_for_timeout(200)
        check('Importar 1 movimento' in await pg.inner_text('.modal'), 'desmarcando, volta a ser descartada')
        await pg.click('.modal button[data-m="ok"]'); await pg.wait_for_timeout(600)
        check(await saldo() == 11, f'depois de importar: 8 + 3 (a de 7 foi descartada) = {await saldo()}')
        # importar o mesmo arquivo de novo: nada entra
        await pg.set_input_files('#est-arq', 'test/mov_nf.xlsx')
        await pg.wait_for_selector('.modal >> text=Conferir antes de importar')
        check('0</b> vão entrar' in await pg.inner_html('.modal') or '0 vão entrar' in await pg.inner_text('.modal'), 'importar de novo: nada novo')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
