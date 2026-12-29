import asyncio, pathlib, sys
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
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        info = await pg.evaluate("({ lojas: Store.lojas().map(l => l.nome), est: Store.lojaEstoquePedido({ semPedido: true }), normal: Store.lojaEstoquePedido({ loja: 'Caxangá' }), minha: Store.minhaLoja() })")
        print(info)
        BV = info['est']; outra = [l for l in info['lojas'] if l != BV][0]
        check(BV == 'Boa Viagem' and info['normal'] == 'Caxangá', 'sem pedido entra em Boa Viagem; pedido normal na loja do pedido')
        await pg.evaluate("""(L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [{ em: d, nome: 'LOMBINHO DEFUMADO PEÇA', motivo: 'Ajuste', qtd: 2, unidade: 'KG' }], {}); }""", BV)
        await pg.wait_for_timeout(400)
        await ir(pg, '#/pedidos')
        await pg.click('[data-a="semPedido"]'); await pg.wait_for_selector('.modal >> text=Entrega com nota sem pedido')
        t = await pg.inner_text('.modal')
        check('para lançar no financeiro' in t and 'entram no estoque de Boa Viagem' in t, 'explica que a loja é só para o financeiro')
        await pg.select_option('#sp-loja', outra)
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="bolSem"]'); await pg.wait_for_timeout(100)
        await pg.set_input_files('#nf-xml', 'test/nfe_comal.xml')
        await pg.wait_for_selector('.modal >> text=Produtos da nota nº 1485152', timeout=15000)
        v = await pg.evaluate("document.querySelector('.modal select[data-c=item]').value")
        check(bool(v), f'liga o produto ao estoque de Boa Viagem: {v!r}')
        await pg.select_option('.modal select[data-c="item"]', v); await pg.wait_for_timeout(150)
        await pg.click('.modal [data-m="riTodos"]'); await pg.click('.modal [data-m="ok"]'); await pg.wait_for_selector('#nf-bloco'); await pg.wait_for_timeout(300)
        nome = await pg.query_selector('#rc-nome')
        if nome: await pg.fill('#rc-nome', 'Teste')
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""(BV) => { const p = Store.pedido(location.hash.split('/').pop()); const it = (Store.estoqueRel(BV).itens || []).find(i => /LOMBINHO/.test(i.nome)); return { loja: p && p.loja, est: p && p.entradaEstoque && p.entradaEstoque.loja, sal: it && it.saldo, st: p && p.status }; }""", BV)
        check(r['loja'] == outra and r['est'] == BV and r['st'] == 'recebido', f'pedido fica na loja escolhida ({outra}) e o estoque entra em Boa Viagem: {r}')
        check(not erros, f'sem erros: {erros}')
        await b.close()
    print('FALHAS:', len(falhas))
    sys.exit(1 if falhas else 0)
asyncio.run(main())
