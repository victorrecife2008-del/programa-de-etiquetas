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
        await pg.evaluate("""(L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [{ em: d, nome: 'QUEIJO EP', motivo: 'Ajuste', qtd: 1, unidade: 'KG' }, { em: d, nome: 'PRESUNTO EP', motivo: 'Ajuste', qtd: 2, unidade: 'KG' }], {}); }""", L)
        await pg.wait_for_timeout(400)
        sal = lambda n: pg.evaluate("([L, n]) => Store.estoqueRel(L).itens.find((i) => i.nome === n).atual", [L, n])
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios EP', loja: L, dia: Store.diaKey(new Date()), seq: 11,
            itens: [{ nome: 'QUEIJO EP', qtd: 10, unidade: 'KG', preco: 30 }, { nome: 'PRESUNTO EP', qtd: 5, unidade: 'KG', preco: 18 }, { nome: 'MOLHO ESPECIAL', qtd: 3, unidade: 'UN', preco: 9 }], valor: 417 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]'); await pg.fill('#nf-num', '9001'); await pg.wait_for_timeout(700)
        await pg.click('[data-m="bolSem"]'); await pg.wait_for_timeout(100)
        await pg.click('[data-m="fim"]'); await pg.wait_for_selector('.modal >> text=Dar entrada no estoque')
        t = ' | '.join(await pg.locator('.modal label.lbl').all_inner_texts())
        check('MOLHO ESPECIAL' in t and 'QUEIJO EP' not in t, f'pergunta só o item que não está ligado ao estoque: {t}')
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('.modal >> text=Dar entrada no estoque').count() == 1, 'não deixa seguir sem escolher')
        await pg.select_option('[data-ep="2"]', '-'); await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(700)
        s1 = [await sal('QUEIJO EP'), await sal('PRESUNTO EP')]
        check(s1 == [11, 7], f'entrada no estoque com o que chegou: queijo 1+10, presunto 2+5 = {s1}')
        e = await pg.evaluate("(id) => Store.pedido(id).entradaEstoque", pid)
        check(e and len(e['movs']) == 2 and e['pulados'] == ['MOLHO ESPECIAL'], 'o pedido guarda a entrada e o item que ficou de fora')
        man = await pg.evaluate("(L) => (Store.estoqueRel(L).manuais || []).filter((m) => /EP$/.test(m.nome)).map((m) => [m.nome, m.qtd, m.motivo, m.obs])", L)
        check(any(m[2] == 'Entrada por NF' and 'NF 9001' in m[3] and 'Pedido nº 0011' in m[3] for m in man), f'movimentação "Entrada por NF" com o número da NF e do pedido')
        cq = await pg.evaluate("([L, n]) => Store.estoqueRel(L).itens.find((i) => i.nome === n).custo", [L, 'QUEIJO EP'])
        check(abs(cq - 30) < 0.01, f'custo do queijo vem do preço do pedido ({cq})')
        await pg.wait_for_timeout(300)
        t = await pg.inner_text('main')
        check('Entrada no estoque' in t and '+10 kg · QUEIJO EP' in t and 'Sem entrada: MOLHO ESPECIAL' in t, 'a tela do pedido mostra a entrada no estoque')
        # importar a NF pela Saipos depois: descarta
        r = await pg.evaluate("""(L) => { const d = new Date(); d.setHours(8, 0, 0, 0); const linhas = [{ em: d.toISOString(), nome: 'QUEIJO EP', motivo: 'Entrada por NF', qtd: 6, unidade: 'KG', ident: 'NF: 9001' }, { em: d.toISOString(), nome: 'QUEIJO EP', motivo: 'Entrada por NF', qtd: 4, unidade: 'KG', ident: 'NF: 9001' }, { em: d.toISOString(), nome: 'PRESUNTO EP', motivo: 'Entrada por NF', qtd: 5, unidade: 'KG', ident: 'NF: 9001' }];
          const pv = Store.previaImportacao(L, linhas, {}); const x = Store.importarMovimentos(L, linhas, {}); return [pv.nfJa, x.novas, x.nfJa]; }""", L)
        await pg.wait_for_timeout(400)
        s2 = [await sal('QUEIJO EP'), await sal('PRESUNTO EP')]
        check(r == [3, 0, 3] and s2 == [11, 7], f'a mesma NF importada da Saipos depois é descartada (até em linhas separadas): {r} {s2}')
        # desfazer a conferência devolve
        await pg.click('[data-a="receber"]'); await pg.click('.modal [data-m="desfazer"]'); await pg.wait_for_timeout(600)
        s3 = [await sal('QUEIJO EP'), await sal('PRESUNTO EP')]
        check(s3 == [1, 2], f'desfazer a conferência desfaz a entrada no estoque: {s3}')
        # Saipos primeiro, conferência depois: não entra de novo
        pid2 = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios EP2', loja: L, dia: Store.diaKey(new Date()), seq: 12, itens: [{ nome: 'QUEIJO EP', qtd: 4, unidade: 'KG', preco: 30 }, { nome: 'PRESUNTO EP', qtd: 1, unidade: 'KG', preco: 18 }], valor: 138 }); Store.salvarPedido(p);
          const d = new Date(); d.setHours(7, 0, 0, 0); Store.importarMovimentos(L, [{ em: d.toISOString(), nome: 'QUEIJO EP', motivo: 'Entrada por NF', qtd: 4, unidade: 'KG', ident: 'NF: 9002' }], {}); return p.id; }""", L)
        await pg.wait_for_timeout(400)
        await ir(pg, '#/pedidos/' + pid2)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]'); await pg.fill('#nf-num', '9002'); await pg.wait_for_timeout(700)
        await pg.click('[data-m="bolSem"]'); await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(800)
        s4 = [await sal('QUEIJO EP'), await sal('PRESUNTO EP')]
        check(s4 == [5, 3], f'NF que já entrou pela Saipos não entra de novo pela conferência (queijo 1+4 da Saipos, presunto 2+1): {s4}')
        t = await pg.inner_text('main')
        check('Já tinham entrado pela Saipos' in t, 'a tela avisa o que já tinha entrado pela Saipos')
        await pg.screenshot(path='test/shots/entrada-pedido.png', full_page=True)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
