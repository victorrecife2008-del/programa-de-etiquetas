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
        L = await pg.evaluate("Store.minhaLoja()")
        await pg.evaluate("""(L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [{ em: d, nome: 'QUEIJO CV', motivo: 'Ajuste', qtd: 2, unidade: 'KG' }, { em: d, nome: 'OVO CV', motivo: 'Ajuste', qtd: 10, unidade: 'UN' }], {}); }""", L)
        await pg.wait_for_timeout(400)
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios CV', loja: L, dia: Store.diaKey(new Date()), seq: 61, itens: [{ nome: 'QUEIJO CV', qtd: 5, unidade: 'KG', preco: 0 }, { nome: 'OVO CV', qtd: 30, unidade: 'UN', preco: 0.8 }], valor: 24 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('[data-rq="0"]').count() == 1 and await pg.locator('[data-rv="0"]').count() == 1, 'cada item que chegou tem campo de peso/quantidade e de valor')
        check(await pg.input_value('[data-rv="1"]') == '0,8', 'valor vem preenchido com o preço do pedido')
        await pg.fill('[data-rq="0"]', '4,5'); await pg.wait_for_timeout(100)
        await pg.click('[data-m="bolSem"]'); await pg.click('[data-m="nfSem"]'); await pg.wait_for_timeout(100)
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(300)
        check('Coloque o valor que chegou de: QUEIJO CV' in await pg.inner_text('.toast'), 'não confirma sem o valor')
        await pg.fill('[data-rv="0"]', '31,5'); await pg.wait_for_timeout(100)
        check('R$ 141,75' in await pg.inner_text('[data-rt="0"]'), 'mostra o total do item (4,5 × 31,50)')
        await pg.screenshot(path='test/shots/conf-valor.png', full_page=True)
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("""([L, id]) => { const it = (n) => Store.estoqueRel(L).itens.find((i) => i.nome === n); const p = Store.pedido(id); return { q: [it('QUEIJO CV').atual, it('QUEIJO CV').custo], o: [it('OVO CV').atual, it('OVO CV').custo], conf: p.conferencia.map((c) => [c.recebida, c.preco]), st: p.status }; }""", [L, pid])
        check(r['q'] == [6.5, 31.5] and r['conf'][0] == [4.5, 31.5], f'entrou 4,5 kg a R$ 31,50 (custo do queijo): {r}')
        check(r['o'][0] == 40 and abs(r['o'][1] - 0.8) < 0.001, f'ovo: 30 un a R$ 0,80: {r["o"]}')
        check(r['st'] == 'problema', 'chegou menos que o pedido: fica como entrega com diferença')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
