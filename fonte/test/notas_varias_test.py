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
        envios=[]
        async def fin(route):
            req = route.request
            if req.method == 'OPTIONS': return await route.fulfill(status=200, body='ok')
            envios.append(json.loads(req.post_data))
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({'ok': True, 'id': 'est-x'}))
        await ctx.route('**/functions/v1/estoque', fin)
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("FirebaseSync.tokenLogin = async () => 'TOKEN-FB'")
        L = await pg.evaluate("Store.minhaLoja()")
        await pg.evaluate("""async (L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [{ em: d, nome: 'LOMBINHO DEFUMADO PEÇA', motivo: 'Ajuste', qtd: 2, unidade: 'KG' }, { em: d, nome: 'BANDEJAS DE OVOS', motivo: 'Ajuste', qtd: 3, unidade: 'UN' }], {}); await Store.ligarFinanceiro(true, { desde: '' }); }""", L)
        await pg.wait_for_timeout(400)
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'DUAS NOTAS', loja: L, dia: Store.diaKey(new Date()), seq: 71, itens: [{ nome: 'LOMBINHO DEFUMADO PEÇA', qtd: 10, unidade: 'KG', preco: 36 }, { nome: 'BANDEJAS DE OVOS', qtd: 20, unidade: 'UN', preco: 14.5 }], valor: 650 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]'); await pg.wait_for_timeout(150)
        await pg.fill('#nf-num', '1001'); await pg.wait_for_timeout(700)
        await pg.click('#nf-bloco [data-m="pgForma"][data-v="pix"]'); await pg.wait_for_timeout(150)
        await pg.click('[data-m="nfOutra"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('#nfx1-bloco').count() == 1 and 'Nota fiscal 2' in await pg.inner_text('#nfx1-bloco'), 'aparece o bloco da Nota fiscal 2')
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(300)
        check('Nota fiscal 2' in await pg.inner_text('.toast'), 'não deixa confirmar sem a nota 2')
        await pg.fill('#nfx1-num', '2002'); await pg.wait_for_timeout(700)
        await pg.click('#nfx1-bloco [data-m="x1nfDigitar"]'); await pg.wait_for_timeout(300)
        check('Produtos da entrega' in await pg.inner_text('.modal'), 'a nota 2 também deixa digitar/ler os produtos')
        await pg.evaluate("(() => { const b = [...document.querySelectorAll('.modal [data-m]')].find(x => /cancel|voltar|fechar/i.test(x.textContent)); if (b) b.click(); })()"); await pg.wait_for_timeout(300)
        if await pg.locator('#nfx1-bloco').count() == 0: print('INFO modal:', (await pg.inner_text('.modal'))[:300])
        await pg.click('#nfx1-bloco [data-m="x1pgForma"][data-v="cartao"]'); await pg.wait_for_timeout(150)
        await pg.fill('#nfx1-venc', '2027-01-10'); await pg.wait_for_timeout(100)
        # uma 3ª nota posta e tirada
        await pg.click('[data-m="nfOutra"]'); await pg.wait_for_timeout(150)
        await pg.click('#nfx2-bloco [data-m="nfOutraTirar"]'); await pg.wait_for_timeout(150)
        check(await pg.locator('#nfx2-bloco').count() == 0 and await pg.input_value('#nfx1-num') == '2002', 'tirar uma nota não mexe na outra')
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(2500)
        q = await pg.evaluate("(id) => { const p = Store.pedido(id); return { nf: p.nf.numero, pg: p.pagamento, x: (p.nfsExtra || []).map((x) => [x.nf.numero, x.pagamento]), st: p.status, f: p.financeiro }; }", pid)
        check(q['nf'] == '1001' and q['x'] == [['2002', {'forma': 'cartao', 'vencimento': '2027-01-10'}]], f'pedido guarda as 2 notas com seus pagamentos: {q}')
        ids = [(e['pedido']['id'], e['nf'].get('numero'), (e['pedido'].get('pagamento') or {}).get('forma')) for e in envios]
        check(ids == [(pid, '1001', 'pix'), (pid + '-n2', '2002', 'cartao')], f'financeiro recebe uma conta por nota: {ids}')
        await ir(pg, '#/pedidos/' + pid); await pg.wait_for_timeout(300)
        t = await pg.inner_text('main')
        check('Outras notas desta entrega' in t and 'Nota fiscal 2 · nº 2002' in t, 'o pedido mostra a outra nota')
        # refazer a conferência mantém a nota 2
        envios.clear()
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
