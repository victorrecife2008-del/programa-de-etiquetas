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
        ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v2'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        await ctx.route('https://wa.me/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_function("Store.produtos().length > 1")
        pr = await pg.evaluate("Store.produtos().slice(0, 2).map(p => ({ id: p.id, nome: p.nome }))")
        L = await pg.evaluate("Store.minhaLoja()")
        await pg.evaluate(f"""() => {{ const em = new Date(2026, 10, 1, 9).toISOString();
          Store.importarMovimentos('{L}', [{{ em, nome: '{pr[0]['nome']}'.toUpperCase(), motivo: 'Ajuste', qtd: 4, unidade: 'UN' }}, {{ em, nome: '{pr[1]['nome']}'.toUpperCase(), motivo: 'Ajuste', qtd: 50, unidade: 'UN' }}], {{}});
          const d = JSON.parse(JSON.stringify(Store.estoqueRel('{L}'))); }}""")
        await pg.wait_for_timeout(300)
        await pg.click('.nav a:has-text("Pedidos")'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=pedAba][data-v=cot]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=cotNova]'); await pg.wait_for_selector('text=1. Itens')
        await pg.click('[data-a=cotAdd]'); await pg.fill('#m-busca', pr[0]['nome'][:5]); await pg.wait_for_timeout(200)
        await pg.click(f'.modal [data-m=pick][data-id="{pr[0]["id"]}"]'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('body')
        check('Em estoque: 4' in t, 'mostra quanto tem em estoque')
        await pg.fill('[data-cq="0"]', '10'); await pg.dispatch_event('[data-cq="0"]', 'change'); await pg.wait_for_timeout(300)
        for forn, preco in (('Atacadão', '5,50'), ('Assaí', '4,90')):
            await pg.click('[data-a=cotAddF]'); await pg.fill('#cf-nome', forn); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
            inp = pg.locator('[data-cp]').first; await inp.fill(preco); await inp.dispatch_event('change'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('body')
        check('Assaí · R$ 4,90 ★' in t and 'Total escolhido' in t and 'R$ 49,00' in t, 'compara e escolhe o mais barato')
        # resposta colada do fornecedor
        await pg.click('[data-a=cotAddF]'); await pg.fill('#cf-nome', 'Makro'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=cotColar]')
        await pg.fill('#cr-txt', '*Cotação · loja*\n\n1) ' + pr[0]['nome'] + ' — 10 un — R$ 4,75\n\nPrazo: 21 dias')
        await pg.click('.modal [data-m=ler]'); await pg.wait_for_timeout(400)
        f = await pg.evaluate("Store.cotacoes()[0].fornecedores.find(x => x.nome === 'Makro')")
        check(list(f['precos'].values()) == [4.75] and f['prazo'] == '21 dias', f'lê o preço e o prazo da resposta: {f}')
        t = await pg.inner_text('body')
        check('Makro · R$ 4,75 ★' in t, 'resposta colada vira o mais barato')
        await pg.click('[data-a=cotEsc][data-v="Assaí"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='test/shots/cotacao.png', full_page=True)
        async with pg.expect_download() as dl: await pg.click('[data-a=cotPdf]')
        check((await dl.value).suggested_filename.endswith('.pdf'), 'PDF da cotação')
        await pg.click('[data-a=cotGerar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(800)
        ps = await pg.evaluate("Store.pedidos().filter(p => p.obs === 'Gerado da cotação').map(p => [p.fornecedor, p.valor, p.itens.length, !!p.seq])")
        check(ps == [['Assaí', 49, 1, True]], f'gera o pedido do fornecedor escolhido: {ps}')
        check('Pedidos gerados' in await pg.inner_text('body'), 'cotação fechada com os pedidos')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
