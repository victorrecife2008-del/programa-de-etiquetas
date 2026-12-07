import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
CH='26251212345678000199550010000045671000045678'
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
        async def ir(h):
            await pg.evaluate("h => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h)
            await pg.wait_for_timeout(300)
        loja = await pg.evaluate("Store.minhaLoja()")
        await pg.evaluate("""(() => {
          Store.entradaEstoque(Store.minhaLoja(), [{ nome: 'MUSSARELA PEÇA', qtd: 1, unidade: 'KG' }, { nome: 'GUARANA 1L', qtd: 1, unidade: 'UN' }], 'Teste', '');
          Store.salvarProduto({ nome: 'Mussarela peça', categoria: 'Insumos brutos', dias: { r: 5, c: 0, a: 0 }, alergenicos: [] });
        })()""")
        await pg.evaluate(f"""firebase.firestore().doc('nfesRecebidas/{CH}').set({{ chave: '{CH}', emitente: 'Laticínios Bom Leite', cnpjEmitente: '12345678000199', cnpjDest: '26135660000173', loja: '{loja}',
          valor: 410, emissao: new Date().toISOString(), dia: Store.diaKey(new Date()), situacao: 'autorizada', manifestacao: 'ciencia', completa: true, numero: '4567', serie: '1',
          itens: [{{ n: 1, codigo: 'M01', descricao: 'QUEIJO MUSSARELA PECA', ean: '', unidade: 'KG', qtd: 10, valorUnit: 35, valor: 350 }},
                  {{ n: 2, codigo: 'G12', descricao: 'GUARANA 1L FD 6', ean: '', unidade: 'FD', qtd: 2, valorUnit: 30, valor: 60 }}],
          duplicatas: [{{ numero: '001', vencimento: Store.diaKey(Store.addDias(new Date(), 5)), valor: 410 }}] }})""")
        await pg.wait_for_timeout(300)
        await pg.click('.nav a:has-text("Pedidos")'); await pg.wait_for_timeout(300)
        check('1 para lançar' in await pg.inner_text('body'), 'pedidos mostra notas de entrada para lançar')
        await ir('#/notas')
        body = await pg.inner_text('body')
        check('Laticínios Bom Leite' in body and 'R$ 410,00' in body and 'Vencimentos dos próximos 7 dias' in body, 'caixa de notas como DDA (valor e vencimento)')
        await pg.screenshot(path='test/shots/notas-entrada.png', full_page=True)
        await ir('#/notas/' + CH)
        v1 = await pg.input_value('[data-ne-item="1"]'); v2 = await pg.input_value('[data-ne-item="2"]')
        check(v1 == 'MUSSARELA PEÇA' and v2 == 'GUARANA 1L', f'sugere os itens do estoque pelo nome ({v1} / {v2})')
        await pg.fill('[data-ne-fator="2"]', '6'); await pg.dispatch_event('[data-ne-fator="2"]', 'change'); await pg.wait_for_timeout(200)
        check('Entra 12 un' in await pg.inner_text('body'), 'conversão: 2 fardos × 6 = 12 un')
        await pg.screenshot(path='test/shots/nota-entrada.png', full_page=True)
        await pg.click('[data-a=neLancar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(400)
        e = await pg.evaluate("(() => { const d = Store.estoqueRel(Store.minhaLoja()); const g = (n) => d.itens.find(i => i.nome === n).atual; return [g('MUSSARELA PEÇA'), g('GUARANA 1L')]; })()")
        check(e == [11, 13], f'itens entraram no estoque ({e})')
        c = await pg.evaluate("Store.produtos().find(p => p.nome === 'Mussarela peça').fiscal.custo")
        check(c == 35, f'custo do produto atualizado pela nota ({c})')
        n = await pg.evaluate(f"Store.notaEntrada('{CH}')")
        check(n['status'] == 'lancada' and len(n['lancada']['movs']) == 2, 'nota marcada como lançada')
        check(await pg.evaluate(f"Store.config().nfeMapa['12345678000199|G12'].fator") == 6, 'lembra a conversão para a próxima nota')
        await pg.click('[data-a=neDesfazer]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(400)
        e2 = await pg.evaluate("(() => { const d = Store.estoqueRel(Store.minhaLoja()); return d.itens.find(i => i.nome === 'GUARANA 1L').atual; })()")
        check(e2 == 1 and await pg.evaluate(f"Store.notaEntrada('{CH}').status") == 'nova', 'desfazer tira do estoque e volta a nota')
        await pg.click('[data-a=neIgnorar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate(f"Store.notaEntrada('{CH}').status") == 'ignorada', 'ignorar nota')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
