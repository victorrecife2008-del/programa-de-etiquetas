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
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v1'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(300)
        await pg.evaluate("firebase.firestore().doc('estoqueSaipos/rel-boa-viagem').set({ loja: 'rel-boa-viagem', lojaNome: 'Boa Viagem', origem: 'relatorio', itens: [{ id: 'arroz-branco', nome: 'ARROZ BRANCO', unidade: 'KG', atual: 3, custo: 5.5 }] })")
        await pg.wait_for_timeout(300)
        await pg.click('.nav a:has-text("Produtos")'); await pg.wait_for_timeout(200)
        check('incompleto' in await pg.inner_text('a[href="#/custos"]'), 'botão Dados fiscais e custo com quantos estão incompletos')
        await pg.click('a[href="#/custos"]'); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check('Saipos: R$ 5,50' in body, 'sugere o custo da Saipos')
        await pg.screenshot(path='test/shots/custos.png')
        await pg.click('[data-a=fiscalAuto]'); await pg.wait_for_timeout(300)
        pid = await pg.evaluate("Store.produtos().find(p => p.nome === 'Arroz branco').id")
        check(await pg.evaluate(f"Store.produto('{pid}').fiscal.custo") == 5.5, 'preenche com a sugestão')
        outro = await pg.evaluate("Store.produtos().find(p => p.nome !== 'Arroz branco').id")
        await pg.fill(f'[data-custo="{outro}"]', '12,90'); await pg.press(f'[data-custo="{outro}"]', 'Tab'); await pg.wait_for_timeout(200)
        check(await pg.evaluate(f"Store.produto('{outro}').fiscal.custo") == 12.9, 'custo digitado fica salvo no produto')
        # importar o relatório da Saipos atualiza o custo pela última NF de entrada
        await pg.evaluate("Store.salvarProduto({ nome: 'Mussarela peça', categoria: Store.categorias()[0], dias: { r: 3, c: 0, a: 0 }, alergenicos: [], maisUsados: false, codigos: [], fiscal: { custo: 29.85 } })"); await pg.wait_for_timeout(200)
        await ir(pg, '#/estoque'); await pg.set_input_files('#est-arq', 'test/fix/saipos_mov.xlsx'); await pg.wait_for_selector('.modal'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(800)
        t = await pg.inner_text('.modal')
        check('Custo atualizado pelas NF de entrada' in t and 'Mussarela peça' in t and 'R$ 24,95' in t, 'mostra o custo novo pela última NF (04/12: R$ 24,95)')
        await pg.screenshot(path='test/shots/custo-nf.png')
        check(await pg.evaluate("Store.produtos().find(p => p.nome === 'Mussarela peça').fiscal.custo") == 24.95, 'custo do produto atualizado')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
