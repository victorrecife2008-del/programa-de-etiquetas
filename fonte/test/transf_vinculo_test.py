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
        await pg.evaluate("""() => { const em = new Date(2026, 10, 1, 9).toISOString();
          Store.importarMovimentos('Boa Viagem', [{ em, nome: 'CALABRESA', motivo: 'Ajuste', qtd: 10, unidade: 'KG' }, { em, nome: 'GUARANA 1L', motivo: 'Ajuste', qtd: 20, unidade: 'UN' }], {});
          Store.entradaEstoque('Olinda', [{ nome: 'CALABRESA FATIADA', qtd: 3, unidade: 'KG' }, { nome: 'GUARANA 1L', qtd: 1, unidade: 'UN' }], 'Teste', ''); }""")
        await pg.evaluate("""firebase.firestore().doc('transferencias/tv').set({ numero: 'T-V', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'Boa Viagem', destino: 'Olinda', status: 'separando', recebidos: {}, extras: [],
          itens: [{ chave: 'c', tipo: 'lista', produtoNome: 'Calabresa', unidade: 'kg', qtd: 2 }, { chave: 'g', tipo: 'lista', produtoNome: 'Guarana 1L', unidade: 'un', qtd: 6 }] })"""); await pg.wait_for_timeout(300)
        await ir(pg, '#/transf/tv')
        await pg.click('[data-a=enviar]'); await pg.wait_for_selector('.modal >> text=Conferir itens')
        txt = await pg.inner_text('.modal'); print(txt[:500])
        check('1 item precisa' in txt and 'Calabresa' in txt and 'Não achou' in txt and 'Guarana 1L' not in txt, 'mostra só o item que não achou no destino')
        sel = pg.locator('select[data-vt=dest]')
        opts = await sel.locator('optgroup[label="Parecidos"] option').all_inner_texts()
        check(any('CALABRESA FATIADA' in o for o in opts), f'sugere o parecido no destino: {opts}')
        await pg.screenshot(path='test/shots/transf-vinculo.png')
        await sel.select_option('calabresa-fatiada'); await pg.wait_for_timeout(300)
        txt = await pg.inner_text('.modal')
        check('Tudo certo' in txt or '→ CALABRESA FATIADA' in txt, 'depois de escolher, fica vinculado')
        await pg.click('[data-a=todos], .modal [data-m=filtro][data-v=todos]'); await pg.wait_for_timeout(200)
        check('→ CALABRESA FATIADA' in await pg.inner_text('.modal'), 'vínculo aparece na lista')
        await pg.click('.modal [data-m=ok]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(400)
        await pg.click('[data-a=conferir]'); await pg.wait_for_timeout(200); await pg.click('[data-a=todosOk]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=concluir]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(500)
        ol = await pg.evaluate("Object.fromEntries(Store.estoqueRel('Olinda').itens.map(i => [i.nome, i.atual]))")
        check(ol.get('CALABRESA FATIADA') == 5 and 'CALABRESA' not in ol and ol.get('GUARANA 1L') == 7, f'entrou no item vinculado, sem criar outro: {ol}')
        v = await pg.evaluate("Store.estoqueRel('Olinda').vinculos")
        check('calabresa-fatiada' in v.values(), f'vínculo guardado em Olinda: {v}')
        # próxima transferência já vem vinculada
        await pg.evaluate("""firebase.firestore().doc('transferencias/tv2').set({ numero: 'T-V2', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'Boa Viagem', destino: 'Olinda', status: 'separando', recebidos: {}, extras: [],
          itens: [{ chave: 'c', tipo: 'lista', produtoNome: 'Calabresa', unidade: 'kg', qtd: 1 }] })"""); await pg.wait_for_timeout(300)
        await ir(pg, '#/transf/tv2'); await pg.click('[data-a=enviar]'); await pg.wait_for_timeout(300)
        check(await pg.locator('.modal >> text=Finalizar e enviar').count() == 1, 'próxima vez não pergunta: já está vinculado')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
