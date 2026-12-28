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
        ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
        prods = await pg.evaluate("Store.produtos().map(p => ({ id: p.id, nome: p.nome, cat: p.categoria }))")
        n = len(prods)
        # estoque prévio: 2 produtos com saldo no sistema
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: Store.produtos()[0].nome, tipo: 'entrada', qtd: 10, unidade: 'KG' })")
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: Store.produtos()[1].nome, tipo: 'entrada', qtd: 5, unidade: 'UN' })")
        await pg.wait_for_timeout(200)
        check('Inventário' in await pg.inner_text('body'), 'card do inventário no Início')
        await pg.click('a[href="#/inventario"]'); await pg.wait_for_timeout(300)
        check(f'Inventário completo · {n} produtos' in await pg.inner_text('body'), 'tela própria do inventário')
        await pg.click('[data-a=invIniciar]'); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        cats = sorted(set(x['cat'] for x in prods))
        check(f'0 de {n} produtos contados' in body and all(c in body for c in cats), f'carrega todos os produtos por categoria ({", ".join(cats)})')
        await pg.click(f'[data-a=invCat][data-v="{prods[0]["cat"]}"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('[data-inv]').count() == sum(1 for x in prods if x['cat']==prods[0]['cat']), 'filtra por categoria')
        await pg.click('[data-a=invCat][data-v=""]'); await pg.wait_for_timeout(200)
        async def contar(pid, v):
            await pg.fill(f'[data-inv="{pid}"]', v); await pg.press(f'[data-inv="{pid}"]', 'Tab'); await pg.wait_for_timeout(200)
        await contar(prods[0]['id'], '8')      # faltou 2
        await contar(prods[1]['id'], '5')      # bateu
        await contar(prods[2]['id'], '3,5')    # sobrou (sistema 0)
        check('3 de' in await pg.inner_text('#inv-prog'), 'progresso sem perder o campo')
        # Enter grava e pula para o próximo; digitar sem sair do campo também grava sozinho
        await pg.fill(f'[data-inv="{prods[3]["id"]}"]', '2'); await pg.press(f'[data-inv="{prods[3]["id"]}"]', 'Enter'); await pg.wait_for_timeout(200)
        foco = await pg.evaluate("document.activeElement.dataset.inv")
        prox = await pg.evaluate(f"(() => {{ const a = [...document.querySelectorAll('[data-inv]')]; const i = a.findIndex(x => x.dataset.inv === '{prods[3]['id']}'); return a[i+1] && a[i+1].dataset.inv; }})()")
        check(foco == prox and '4 de' in await pg.inner_text('#inv-prog'), 'Enter grava e vai para o próximo item')
        await pg.type(f'[data-inv="{prods[4]["id"]}"]', '7'); await pg.wait_for_timeout(1100)
        q = await pg.evaluate(f"(Store.estoqueRel('Boa Viagem').inventario.contas['{prods[4]['id']}']||{{}}).q")
        check(q == 7, f'grava sozinho sem precisar de Tab ({q})')
        await pg.evaluate("document.activeElement.blur()")
        for pid in (prods[3]['id'], prods[4]['id']):
            await pg.fill(f'[data-inv="{pid}"]', ''); await pg.press(f'[data-inv="{pid}"]', 'Tab'); await pg.wait_for_timeout(150)
        check('3 de' in await pg.inner_text('#inv-prog'), 'apagar o campo tira a contagem')
        await pg.screenshot(path='test/shots/inv-contando.png')
        await ir(pg, '#/inventario?etapa=revisar')
        body = await pg.inner_text('body')
        check('1\nbateram' in body and '1\nfaltaram' in body and '1\nsobraram' in body and f'{n-3}\nnão contados' in body, 'revisão com bateu/faltou/sobrou/não contados')
        await pg.click('[data-a=invFinalizar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(600)
        e = {i['id']: i['atual'] for i in (await pg.evaluate("Store.estoqueRel('Boa Viagem')"))['itens']}
        ids = await pg.evaluate("Store.produtos().slice(0,3).map(p => p.nome)")
        check('Finalizado em' in await pg.inner_text('body'), 'abre o relatório do inventário')
        r = (await pg.evaluate("Store.estoqueRel('Boa Viagem').inventarios[0]"))
        check(r['faltou']==1 and r['bateu']==1 and r['sobrou']==1 and r['naoContados']==n-3, 'resumo salvo')
        check(sorted(e.values())[-1]==8 and 3.5 in e.values(), f'estoque ajustado sozinho: {e}')
        await pg.screenshot(path='test/shots/inv-relatorio.png')
        async with pg.expect_download() as dl: await pg.click('[data-a=invPdf]')
        d = await dl.value; data = pathlib.Path(await d.path()).read_bytes(); pathlib.Path('test/shots/inventario.pdf').write_bytes(data)
        check(data[:5]==b'%PDF-', f'PDF gerado ({d.suggested_filename})')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
