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
        await pg.evaluate("""() => { const em = new Date(2026, 10, 1, 9).toISOString();
          Store.importarMovimentos('Boa Viagem', [{ em, nome: 'CALABRESA', motivo: 'Ajuste', qtd: 10, unidade: 'KG' }, { em, nome: 'BACON PORÇÃO', motivo: 'Ajuste', qtd: 50, unidade: 'UN' }], {});
          Store.entradaEstoque('Olinda', [{ nome: 'CALABRESA', qtd: 3, unidade: 'UN' }, { nome: 'BACON PORCAO FATIADO', qtd: 5, unidade: 'UN' }], 'Teste', ''); }""")
        await pg.evaluate("""firebase.firestore().doc('transferencias/tp').set({ numero: 'T-P', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'Boa Viagem', destino: 'Olinda', status: 'separando', recebidos: {}, extras: [],
          itens: [{ chave: 'c', tipo: 'lista', produtoNome: 'Calabresa', unidade: 'kg', qtd: 2 }, { chave: 'b', tipo: 'lista', produtoNome: 'Bacon porção', unidade: 'un', qtd: 10 }] })"""); await pg.wait_for_timeout(300)
        await ir(pg, '#/transf/tp')
        await pg.click('[data-a=enviar]'); await pg.wait_for_timeout(300)
        if await pg.locator('.modal [data-m=ok]').count(): await pg.click('.modal [data-m=ok]')
        await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(400)
        await pg.click('[data-a=conferir]'); await pg.wait_for_timeout(200); await pg.click('[data-a=todosOk]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=concluir]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(500)
        e = await pg.evaluate("Store.transferencia('tp').estq.destino")
        print(e)
        await ir(pg, '#/transf')
        t = await pg.inner_text('body')
        check('2 itens não encontrados' in t, 'lista de transferências avisa dos itens não encontrados')
        await ir(pg, '#/transf/pendencias'); t = await pg.inner_text('body'); print(t[:900])
        check('existe com outra unidade' in t and 'Criado como item novo' in t, 'mostra o que não entrou e o que foi criado novo')
        await pg.screenshot(path='test/shots/pend-transf.png', full_page=True)
        # calabresa: escolher o item certo (CALABRESA UN) e lançar 2
        cards = pg.locator('.card')
        i_cal = 0 if 'Calabresa' in await cards.nth(0).inner_text() or 'CALABRESA' in await cards.nth(0).inner_text() else 1
        await pg.select_option(f'[data-pend="{i_cal}"]', 'calabresa'); await pg.click(f'[data-a=pendOk][data-i="{i_cal}"]'); await pg.wait_for_timeout(200)
        await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(400)
        ol = await pg.evaluate("Object.fromEntries(Store.estoqueRel('Olinda').itens.map(i => [i.id, [i.atual, i.controla]]))")
        check(ol['calabresa'][0] == 5, f'calabresa lançada no item certo: {ol.get("calabresa")}')
        # bacon criado: juntar com BACON PORCAO FATIADO
        await pg.select_option('[data-pend="0"]', 'bacon-porcao-fatiado'); await pg.click('[data-a=pendOk][data-i="0"]'); await pg.wait_for_timeout(400)
        ol = await pg.evaluate("Object.fromEntries(Store.estoqueRel('Olinda').itens.map(i => [i.id, [i.atual, i.controla]]))")
        check(ol['bacon-porcao-fatiado'][0] == 15 and ol['bacon-porcao'][0] == 0 and ol['bacon-porcao'][1] is False, f'item novo juntado com o certo: {ol}')
        check('Nada pendente' in await pg.inner_text('body'), 'pendências resolvidas')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
