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
        fic = [[1, "CALABRESA", {"100:1": {"11": 2, "12": 1}, "200:2": {"11": 2, "12": 1}, "300:null": {"11": 1, "12": 1}}], [2, "CALABRESA MEDIA", {"101:3": {"11": 1, "13": 1}}], [3, "PORTUGUESA", {"100:4": {"12": 1, "14": 2}}], [4, "PORTUGUESA", {"101:5": {"13": 1, "14": 1}}]]
        ins = {"11": "CALABRESA PORÇÃO", "12": "MUSSARELA GRANDE PORÇÃO", "13": "MUSSARELA MEDIA PORÇÃO", "14": "PRESUNTO PORÇÃO"}
        menu = {"menu": [[9, "GRANDE(MASSA ALIMENTICIA)", "PIZZAS", [[100, 1, "Único", []]], [5]]], "ci": {}, "ch": {}}
        import json
        await pg.evaluate("a => firebase.firestore().doc('config/fichasSaipos').set({ atualizadoEm: '2026-12-14T21:00:00Z', fichas: a[0], insumos: a[1], menu: a[2] })", [json.dumps(fic), json.dumps(ins), json.dumps(menu)])
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: 'CALABRESA PORÇÃO', tipo: 'entrada', qtd: 5, unidade: 'UN' })")
        await pg.wait_for_timeout(400)
        await ir(pg, '#/estoque'); check(await pg.locator('a[href="#/fichas"]').count() == 1, 'Estoque tem Fichas técnicas')
        await ir(pg, '#/fichas')
        t = await pg.inner_text('body')
        check('CALABRESA' in t and 'Grande' in t and 'Média' in t and '2× calabresa' in t and '1× mussarela grande' in t, 'lista as fichas por sabor e tamanho')
        check('variação' in t, 'avisa que há variações (meia/combos)')
        tam = await pg.evaluate("Store.fichasTecnicas().lista.filter(f => f.sabor === 'PORTUGUESA').map(f => f.tamanho).sort().join()")
        check(tam == 'Grande,Média', f'ficha média sem MEDIA no nome vira Média pela mussarela: {tam}')
        await pg.screenshot(path='test/shots/fichas.png', full_page=True)
        await pg.click('[data-a=fichaVer][data-v="1"]'); await pg.wait_for_selector('.modal [data-fq]')
        await pg.fill('.modal [data-fq="11"]', '3'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
        f1 = await pg.evaluate("Store.fichasTecnicas().lista.find(f => f.id === '1').itens.find(i => i.insId === '11')")
        check(f1['q'] == 3 and f1['ajustado'], f'ajuste da ficha no app: {f1}')
        check('ajustada no app' in await pg.inner_text('body'), 'marca a ficha ajustada')
        await pg.fill('#ficha-busca', 'presunto'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('body')
        check('PORTUGUESA' in t and 'CALABRESA' not in t.split('Buscar')[-1], 'busca por recheio')
        # formato novo (porções da Saipos): tamanho vem da porção, não do nome
        porc = [[50, 'BRIGADEIRO', [['MEDIA', {'61': 1, '62': 1}, [[900, 1]]]]], [51, 'BRIGADEIRO', [['GRANDE', {'61': 2, '63': 1}, [[901, 2], [903, 4]]], ['CIDADE', {'61': 2, '63': 1}, [[902, 3]]]]], [52, 'BACON PORÇÃO', [['UN', {'64': 1}, []]]], [53, 'ROMAEU E JULIETA', [['GRANDE', {'65': 2}, []]]]]
        insp = {'61': 'BRIGADEIRO PORÇÃO', '62': 'MUSSARELA MEDIA PORÇÃO', '63': 'MUSSARELA GRANDE PORÇÃO', '64': 'BACON', '65': 'DOCE DE GOIABA PORÇÃO'}
        await pg.evaluate("a => firebase.firestore().doc('config/fichasSaipos').set({ porcoes: a[0], insumosPorcoes: a[1] }, { merge: true })", [json.dumps(porc), json.dumps(insp)])
        await pg.wait_for_timeout(300); await pg.fill('#ficha-busca', ''); await pg.wait_for_timeout(200)
        L = await pg.evaluate("Store.fichasTecnicas().lista.map(f => f.sabor + '|' + f.tamanho + '|' + f.itens.map(i => i.q + i.nome).join('+'))")
        check(L == ['BRIGADEIRO|Grande|2BRIGADEIRO PORÇÃO+1MUSSARELA GRANDE PORÇÃO', 'BRIGADEIRO|Média|1BRIGADEIRO PORÇÃO+1MUSSARELA MEDIA PORÇÃO', 'BRIGADEIRO|Cidade|2BRIGADEIRO PORÇÃO+1MUSSARELA GRANDE PORÇÃO', 'ROMEU E JULIETA|Grande|2DOCE DE GOIABA PORÇÃO'], f'porções da Saipos, sem fichas de porção: {L}')
        pares = await pg.evaluate("Store.fichasTecnicas().lista[0].pares")
        check(pares == {'901:2': {'61': 2, '63': 1}, '903:4': {'61': 2, '63': 1}}, f'liga ao produto/opção que dá baixa: {pares}')
        t = await pg.inner_text('body'); check('Cidade das Pizzas (1)' in t and 'Grande (2)' in t and 'BACON PORÇÃO' not in t and 'Porções por' not in t, 'tela separa por tamanho e não mostra ficha de porção')
        check('ROMEU' in t and t.count('BRIGADEIRO') >= 1, 'começa em Grande')
        await pg.click('[data-a=fichaTam][data-v="Cidade"]'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('body'); check('ROMEU' not in t.split('Buscar')[-1] and 'BRIGADEIRO' in t and 'metade do recheio' in t, f'aba Cidade das Pizzas só com as fichas Cidade')
        # teste com as vendas da API: aplica a ficha certa por produto + sabor, bebida pelo nome, sem mexer no estoque
        menu2 = {"menu": [[9, "GRANDE(MASSA ALIMENTICIA)", "PIZZAS", [[901, 1, "Único", []]], []], [10, "RECIFE", "CIDADE DAS PIZZAS", [[902, 1, "Único", []]], []], [11, "2 PIZZAS + COCA", "COMBOS", [[903, 1, "Único", []]], []]], "ci": {"2": "BRIGADEIRO", "3": "BRIGADEIRO", "4": "P1-BRIGADEIRO"}, "ch": {}}
        vendas = {"Boa Viagem": {"GRANDE(MASSA ALIMENTICIA) ||BRIGADEIRO": 2, "RECIFE||BRIGADEIRO": 1, "2 PIZZAS + COCA||P1-BRIGADEIRO##P1-MASSA TRADICIONAL##Coca-Cola 1L##Borda de Catupiry": 1, "Coca-Cola 1L||": 3, "Heineken Long Neck||": 1}}
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: 'COCA-COLA 1L', tipo: 'entrada', qtd: 50, unidade: 'UN' })")
        await pg.evaluate("a => { firebase.firestore().doc('config/fichasSaipos').set({ atualizadoEm: '2026-12-14T21:00:00Z', menu: a[0], porcoes: a[2], insumosPorcoes: a[3] }); firebase.firestore().doc('config/testeVendasApi').set({ dia: '2026-12-14', geradoEm: '2026-12-14T23:00:00Z', linhas: a[1], cancelados: JSON.stringify({ 'Boa Viagem': 2 }), vendas: JSON.stringify({ 'Boa Viagem': 5 }) }); }", [json.dumps(menu2), json.dumps(vendas), json.dumps(porc), json.dumps(insp)])
        await pg.wait_for_timeout(400)
        cons = await pg.evaluate("(async () => Store.consumoPelasVendas(await Store.testeVendasApi()))()")
        bv = cons.get('Boa Viagem', {})
        check(bv.get('itens') == {'BRIGADEIRO PORÇÃO': 8, 'MUSSARELA GRANDE PORÇÃO': 4, 'COCA-COLA 1L': 4} and bv.get('semFicha') == {'Heineken Long Neck': 1, 'Opção: Borda de Catupiry': 1}, f'consumo pelas vendas: grande e Cidade com a ficha certa, bebida pelo nome: {bv}')
        est0 = await pg.evaluate("JSON.stringify(Store.estoqueRel('Boa Viagem').itens.map(i => [i.nome, i.atual]))")
        await ir(pg, '#/fichas'); await pg.click('a[href="#/fichas-teste"]'); await pg.wait_for_selector('text=O que baixaria')
        t = await pg.inner_text('body')
        check('Só teste: nada foi baixado' in t and '−8' in t and 'Heineken Long Neck' in t and 'ficaria 46' in t, 'tela de teste mostra o que baixaria e o que ficou sem ficha')
        await pg.screenshot(path='test/shots/fichas-teste.png', full_page=True)
        check(await pg.evaluate("JSON.stringify(Store.estoqueRel('Boa Viagem').itens.map(i => [i.nome, i.atual]))") == est0, 'o teste não mexe no estoque')
        await pg.click('[data-a=testeVinc][data-v="Borda de Catupiry"]'); await pg.wait_for_selector('.modal >> text=Ligar')
        await pg.fill('#vi-b', 'coca'); await pg.wait_for_timeout(200); await pg.click('.modal [data-m=vi][data-v="COCA-COLA 1L"]'); await pg.wait_for_timeout(300)
        cons2 = await pg.evaluate("(async () => Store.consumoPelasVendas(await Store.testeVendasApi()))()")
        check(cons2['Boa Viagem']['itens'].get('COCA-COLA 1L') == 5 and 'Opção: Borda de Catupiry' not in cons2['Boa Viagem']['semFicha'], f'ligar um nome vendido a um item do estoque: {cons2["Boa Viagem"]}')
        await pg.evaluate("Store.vincularVendaItem('Borda de Catupiry', '')"); await pg.wait_for_timeout(200)
        await pg.click('[data-a=testeIgn][data-v="Heineken Long Neck"]'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('.sec')
        check('Heineken Long Neck' not in t and '1 venda de produto ignorado' in t, 'ignorar tira o produto da conta')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
