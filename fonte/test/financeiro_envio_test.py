import asyncio, pathlib, sys, json
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h):
    await pg.evaluate("(h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':420,'height':900})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        envios = []; estado = {'falhar': True}
        async def fin(route):
            req = route.request
            if req.method == 'OPTIONS': return await route.fulfill(status=200, body='ok')
            envios.append((req.headers.get('x-firebase-token'), json.loads(req.post_data)))
            if estado['falhar']: return await route.abort()
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({'ok': True, 'id': 'est-x'}))
        await ctx.route('**/functions/v1/estoque', fin)
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("FirebaseSync.tokenLogin = async () => 'TOKEN-FB'")
        L = await pg.evaluate("Store.minhaLoja()")
        await pg.evaluate("""(L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [{ em: d, nome: 'QUEIJO FN', motivo: 'Ajuste', qtd: 1, unidade: 'KG' }], {}); }""", L)
        await pg.wait_for_timeout(300)
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios Fin', loja: L, dia: Store.diaKey(new Date()), seq: 31, itens: [{ nome: 'QUEIJO FN', qtd: 4, unidade: 'KG', preco: 30 }], valor: 120 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]'); await pg.fill('#nf-num', '8800'); await pg.wait_for_timeout(700)
        # boleto pela linha digitável não existe na conferência: usa "sem boleto"? não: simula boleto já lido
        await pg.click('[data-m="bolSem"]'); await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(1500)
        f = await pg.evaluate("(id) => Store.pedido(id).financeiro", pid)
        check(len(envios) == 0 and f and f['status'] == 'aguardando', f'com o envio pausado, a conta fica segurada ({f})')
        check('Aguardando: envio ao financeiro começa' in await pg.inner_text('main'), 'o pedido mostra que está aguardando')
        await ir(pg, '#/pedidos')
        t = await pg.inner_text('main')
        check('Envio ao financeiro pausado' in t and '1 conta segurada' in t, f'a tela de pedidos mostra a chave e quantas estão seguradas')
        await pg.click('[data-a="finLigar"]'); await pg.wait_for_selector('.modal >> text=Ligar o envio ao financeiro?')
        check('Frios Fin · pedido nº 0031' in await pg.inner_text('.modal'), 'antes de ligar mostra o que vai sair')
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(1500)
        f = await pg.evaluate("(id) => Store.pedido(id).financeiro", pid)
        check(len(envios) == 1 and f and f['status'] == 'pendente', f'sem conexão com o financeiro: fica pendente ({f})')
        tk, corpo = envios[0]
        check(tk == 'TOKEN-FB' and corpo['acao'] == 'enviar' and corpo['pedido']['numero'] == '0031' and corpo['pedido']['fornecedor'] == 'Frios Fin' and corpo['nf']['numero'] == '8800' and corpo['boleto']['semBoleto'] is True, f'manda o login, o pedido, a nota e o boleto: {json.dumps(corpo)[:300]}')
        check('+4 kg QUEIJO FN' in corpo['pedido']['entrada'] and corpo['pedido']['lojaCnpj'] != None, f"manda o que entrou no estoque e o CNPJ da loja: {corpo['pedido']['entrada']!r}")
        await ir(pg, '#/pedidos/' + pid); await pg.wait_for_timeout(300)
        t = await pg.inner_text('main')
        check('Ainda não foi para o financeiro' in t, 'a tela do pedido avisa que não foi')
        estado['falhar'] = False
        await pg.click('[data-a="finReenviar"]'); await pg.wait_for_timeout(1200)
        f = await pg.evaluate("(id) => Store.pedido(id).financeiro", pid)
        check(f['status'] == 'enviado' and len(envios) == 2, f'tentar de novo envia ({f})')
        t = await pg.inner_text('main')
        check('Conta a pagar enviada ao financeiro' in t, 'mostra enviado')
        # anexar a nota depois: reenvia
        await pg.click('[data-a="receber"]'); await pg.click('.modal [data-m="desfazer"]'); await pg.wait_for_timeout(1200)
        check(envios[-1][1]['acao'] == 'desfazer' and (await pg.evaluate("(id) => Store.pedido(id).financeiro.status", pid)) == 'desfeito', 'desfazer a conferência avisa o financeiro')
        await pg.screenshot(path='test/shots/financeiro-envio.png', full_page=True)
        r = await pg.evaluate('''async () => { await Store.ligarFinanceiro(false, { ligaEm: '2027-01-01', desde: '2027-01-01' });
          const a = [Store.financeiroLigado(), Store.financeiroVale({ recebidoEm: '2026-12-21T15:00:00' }), Store.financeiroVale({ recebidoEm: '2027-01-01T09:00:00' })];
          await Store.ligarFinanceiro(false, { ligaEm: '2026-01-01', desde: '2027-01-01' }); a.push(Store.financeiroLigado());
          await Store.ligarFinanceiro(false, { ligaEm: '2027-01-01', desde: '2027-01-01' }); return a; }''')
        check(r == [False, False, True, True], f'liga sozinho no dia 1 e só manda o que foi conferido desde o dia 1 ({r})')
        await ir(pg, '#/pedidos')
        t = await pg.inner_text('main')
        check('Liga sozinho em 01/01/2027' in t, 'a chave mostra que liga sozinho no dia 1')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
