import asyncio, pathlib, sys, json, datetime
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
HOJE=datetime.date.today().isoformat(); ONTEM=(datetime.date.today()-datetime.timedelta(days=1)).isoformat()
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
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
        L = await pg.evaluate("Store.lojaCotacao()")
        porc = [[51, 'BRIGADEIRO', [['GRANDE', {'61': 2, '63': 1}, [[901, 2]]]]]]
        insp = {'61': 'BRIGADEIRO PORÇÃO', '63': 'MUSSARELA GRANDE PORÇÃO'}
        menu = {"menu": [[9, "GRANDE(MASSA ALIMENTICIA)", "PIZZAS", [[901, 1, "Único", []]], []]], "ci": {"2": "BRIGADEIRO"}, "ch": {}}
        await pg.evaluate("a => firebase.firestore().doc('config/fichasSaipos').set({ atualizadoEm: 'x', menu: a[0], porcoes: a[1], insumosPorcoes: a[2] })", [json.dumps(menu), json.dumps(porc), json.dumps(insp)])
        em = ONTEM + 'T09:00:00.000Z'
        await pg.evaluate(f"""() => Store.importarMovimentos('{L}', [{{ em: '{em}', nome: 'BRIGADEIRO PORÇÃO', motivo: 'Ajuste', qtd: 20, unidade: 'UN', custo: 3 }}, {{ em: '{em}', nome: 'MUSSARELA GRANDE PORÇÃO', motivo: 'Ajuste', qtd: 20, unidade: 'UN', custo: 5 }}, {{ em: '{em}', nome: 'COCA-COLA 1L', motivo: 'Ajuste', qtd: 50, unidade: 'UN', custo: 6 }}], {{}})""")
        await pg.wait_for_timeout(300)
        slug = await pg.evaluate(f"Store.norm('{L}').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]/g, '')")
        vendas = {'s1': {'em': HOJE + 'T12:00:00', 'v': 70, 'l': {'GRANDE(MASSA ALIMENTICIA)||BRIGADEIRO##Massa Tradicional': 1, 'Coca-Cola 1L||': 2}}, 's2': {'em': HOJE + 'T12:30:00', 'v': 100, 'l': {'GRANDE(MASSA ALIMENTICIA)||BRIGADEIRO': 2}}}
        await pg.evaluate("a => firebase.firestore().doc('config/vendasApi-' + a[0] + '-' + a[1]).set({ loja: a[2], dia: a[1], vendas: a[3] })", [slug, HOJE, L, json.dumps(vendas)])
        await pg.evaluate("a => firebase.firestore().doc('config/vendasApi').set({ ativo: true, desde: a[0], lojas: [a[1]] })", [ONTEM, L])
        await pg.wait_for_timeout(300)
        saldo = "(() => { const d = Store.estoqueRel('%s'); const g = n => (d.itens.find(i => Store.norm(i.nome) === Store.norm(n)) || {}).atual; return [g('BRIGADEIRO PORÇÃO'), g('MUSSARELA GRANDE PORÇÃO'), g('COCA-COLA 1L')]; })()" % L
        r = await pg.evaluate("Store.aplicarVendasApi()"); await pg.wait_for_timeout(500)
        s1 = await pg.evaluate(saldo)
        check(s1 == [14, 17, 48], f'baixa as vendas concluídas pela ficha (3 pizzas) e a bebida: {s1} {r}')
        await pg.evaluate("Store.aplicarVendasApi()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate(saldo) == [14, 17, 48], 'rodar de novo não baixa duas vezes')
        cmv = await pg.evaluate(f"Store.cmvTeorico('{L}', '{HOJE}', '{HOJE}')")
        # 3 pizzas × (2 brigadeiro × 3 + 1 mussarela × 5) = 33; 2 cocas × 6 = 12 → 45 de 170
        check(cmv['custo'] == 45 and cmv['fat'] == 170 and cmv['vendas'] == 2, f'CMV teórico: venda × ficha × custo, com o faturamento das vendas: {cmv["custo"]} de {cmv["fat"]}')
        movs = await pg.evaluate(f"Store.movsSaipos('{L}', '{HOJE}', '{HOJE}')")
        check(any(m['motivo'] == 'Venda' and m['ident'].startswith('api:s1:') for m in movs), 'aparece nas movimentações como venda da Saipos')
        # venda cancelada (sumiu da API): o estoque volta
        del vendas['s1']
        await pg.evaluate("a => firebase.firestore().doc('config/vendasApi-' + a[0] + '-' + a[1]).set({ loja: a[2], dia: a[1], vendas: a[3] })", [slug, HOJE, L, json.dumps(vendas)])
        await pg.evaluate("Store.aplicarVendasApi()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate(saldo) == [16, 18, 50], 'pedido cancelado depois de baixado devolve o estoque')
        await pg.evaluate("Store.aplicarVendasApi()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate(saldo) == [16, 18, 50], 'e não devolve duas vezes')
        # planilha da Saipos com venda do mesmo dia não baixa de novo
        await pg.evaluate(f"""() => Store.importarMovimentos('{L}', [{{ em: '{HOJE}T15:00:00.000Z', nome: 'BRIGADEIRO PORÇÃO', motivo: 'Venda', qtd: -4, unidade: 'UN' }}, {{ em: '{HOJE}T15:00:00.000Z', nome: 'BRIGADEIRO PORÇÃO', motivo: 'Perda', qtd: -1, unidade: 'UN' }}], {{}})""")
        await pg.wait_for_timeout(300)
        check(await pg.evaluate(saldo) == [15, 18, 50], 'planilha: venda do dia já vem pela API (pulada); perda entra normal')
        # item contado depois da venda não é mexido
        it = await pg.evaluate(f"Store.estoqueRel('{L}').itens.find(i => Store.norm(i.nome) === Store.norm('COCA-COLA 1L')).id")
        await pg.evaluate(f"Store.ajustarItemEstoque('{L}', '{it}', {{ contado: 30 }})"); await pg.wait_for_timeout(300)
        vendas['s3'] = {'em': HOJE + 'T00:30:00', 'l': {'Coca-Cola 1L||': 5}}
        await pg.evaluate("a => firebase.firestore().doc('config/vendasApi-' + a[0] + '-' + a[1]).set({ loja: a[2], dia: a[1], vendas: a[3] })", [slug, HOJE, L, json.dumps(vendas)])
        await pg.evaluate("Store.aplicarVendasApi()"); await pg.wait_for_timeout(500)
        check((await pg.evaluate(saldo))[2] == 30, 'venda antes da contagem não mexe no item contado')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/fichas-teste'; document.body.appendChild(a); a.click(); })()")
        await pg.wait_for_selector('text=Baixa das vendas pela API: ligada')
        check(True, 'tela mostra que a baixa está ligada')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/cmv'; document.body.appendChild(a); a.click(); a.remove(); })()")
        await pg.wait_for_selector('text=CMV teórico (pelas vendas)'); await pg.wait_for_timeout(1500)
        t = await pg.inner_text('body')
        check('CMV teórico (pelas vendas)' in t and 'faturamento das vendas' in t and 'calculando' not in t, 'tela de CMV mostra o teórico da loja')
        await pg.screenshot(path='test/shots/cmv-teorico.png', full_page=True)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/produtos'; document.body.appendChild(a); a.click(); a.remove(); })()")
        await pg.wait_for_selector('#valor-estoque'); t = await pg.inner_text('#valor-estoque')
        # 15 brigadeiro × 3 + 18 mussarela × 5 + 30 coca × 6 = 315
        check('Dinheiro em estoque' in t and 'R$ 315,00' in t, f'Produtos mostra o dinheiro em estoque: {t!r}')
        await pg.screenshot(path='test/shots/valor-estoque.png')
        await pg.click('#valor-estoque a[href="#/estoque-lojas"]'); await pg.wait_for_selector('#el-tab')
        t = await pg.inner_text('#el-tab'); v = await pg.inner_text('#el-valor')
        check('MUSSARELA GRANDE PORÇÃO' in t and '18' in t and 'R$ 315,00' in v, f'Estoque por loja: tabela com as quantidades e o valor: {v!r}')
        await pg.fill('#el-busca', 'coca'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('#el-tab'); v = await pg.inner_text('#el-valor')
        check('COCA' in t and 'BRIGADEIRO' not in t and 'R$ 180,00' in v, f'busca filtra os itens e o valor: {v!r}')
        await pg.screenshot(path='test/shots/estoque-lojas.png', full_page=True)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
