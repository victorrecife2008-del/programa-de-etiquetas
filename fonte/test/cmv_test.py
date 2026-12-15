import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); }})()"); await pg.wait_for_timeout(300)
SEED = """(() => { const db = firebase.firestore();
  const inv = (id, em, q) => ({ id, base: 'produtos', finalizadoEm: em, itens: [{ nome: 'QUEIJO', contado: q, sistema: 0, custo: 30 }] });
  db.doc('estoqueSaipos/rel-boa-viagem').set({ loja: 'rel-boa-viagem', lojaNome: 'Boa Viagem', origem: 'relatorio', itens: [{ id: 'queijo', nome: 'QUEIJO', unidade: 'KG', atual: 40, custo: 30 }],
    inventarios: [inv('i2', '2026-12-06T20:00:00.000Z', 40), inv('i1', '2026-11-30T20:00:00.000Z', 100)],
    diario: { '2026-12-02': { compra: 1500, venda: 600 } },
    manuais: [{ id: 'm1', em: '2026-12-03T12:00:00.000Z', tipo: 'saida', itemId: 'queijo', nome: 'QUEIJO', qtd: -30, motivo: 'Transferência T-1' }] });
  db.doc('estoqueSaipos/rel-casa-forte').set({ loja: 'rel-casa-forte', lojaNome: 'Casa Forte', origem: 'relatorio', itens: [{ id: 'queijo', nome: 'QUEIJO', unidade: 'KG', atual: 10, custo: 30 }],
    inventarios: [inv('c2', '2026-12-06T20:00:00.000Z', 10), inv('c1', '2026-11-30T20:00:00.000Z', 0)],
    diario: { '2026-12-04': { venda: 500 } },
    manuais: [{ id: 'm2', em: '2026-12-03T15:00:00.000Z', tipo: 'entrada', itemId: 'queijo', nome: 'QUEIJO', qtd: 30, motivo: 'Transferência T-1' }] }); })()"""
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
        await pg.wait_for_selector('.nav'); await pg.evaluate(SEED); await pg.wait_for_timeout(500)
        bv = await pg.evaluate("Store.cmvLoja('Boa Viagem', '2026-12-01', '2026-12-31')")
        cf = await pg.evaluate("Store.cmvLoja('Casa Forte', '2026-12-01', '2026-12-31')")
        check(bv['real']==2400 and bv['teorico']==600, f"matriz: real 3000+1500−900−1200=2400, teórico 600 ({bv.get('real')}, {bv.get('teorico')})")
        check(cf['real']==600 and cf['teorico']==500, f"loja: real 0+900−300=600, teórico 500 ({cf.get('real')}, {cf.get('teorico')})")
        await pg.click('.nav a:has-text("Estoque")'); await pg.wait_for_timeout(200); await pg.click('a[href="#/cmv"]'); await pg.wait_for_timeout(300)
        await pg.fill('#cmv-mes', '2026-12'); await pg.dispatch_event('#cmv-mes', 'change'); await pg.wait_for_timeout(200)
        await pg.click('[data-fatdet="Boa Viagem"] summary'); await pg.wait_for_timeout(100)
        n_sem = await pg.locator('[data-fs="Boa Viagem"]').count()
        check(n_sem == 5, f'dezembro/2026 com 5 semanas ({n_sem})')
        await pg.fill('[data-fs="Boa Viagem"][data-sem="2026-12-01"]', '6000'); await pg.press('[data-fs="Boa Viagem"][data-sem="2026-12-01"]', 'Tab'); await pg.wait_for_timeout(200)
        check('R$ 6.000,00' in await pg.inner_text('#fst-Boa\\ Viagem'), 'total do mês soma na hora')
        await pg.fill('[data-fs="Boa Viagem"][data-sem="2026-12-07"]', '4000'); await pg.locator('#cmv-mes').focus(); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check('R$ 2.400,00 (24,0%)' in body, 'mostra o CMV real com % do faturamento')
        check('30/11 → 06/12' in body and 'R$ 2.400,00 (40,0%)' in body, 'CMV por semana entre inventários, com o faturamento da semana (2.400 / 6.000 = 40%)')
        check('Total das lojas' in body and 'R$ 3.000,00' in body, 'total das lojas (2.400 + 600)')
        check('Sem estoque no sistema' in body, 'avisa a loja sem estoque')
        await pg.click('[data-fatdet="Boa Viagem"] summary') if not await pg.evaluate("document.querySelector('[data-fatdet=\"Boa Viagem\"]').open") else None
        await pg.screenshot(path='test/shots/cmv.png', full_page=True)
        check(await pg.evaluate("Store.config().cmvFatSem['2026-12']['Boa Viagem']") == {'2026-12-01': 6000, '2026-12-07': 4000}, 'faturamento guardado por semana')
        # inventário parcial (por grupo) não entra; o que zerou o resto vale 0 no que não foi contado; custo de hoje nos dois
        await pg.evaluate("""(() => { const d = JSON.parse(JSON.stringify(Store.estoqueRel('Boa Viagem'))); delete d.id;
          d.inventarios.unshift({ id: 'p1', base: 'produtos', alcance: 'Bebidas', finalizadoEm: '2026-12-10T20:00:00.000Z', itens: [{ nome: 'QUEIJO', contado: 1, sistema: 0, custo: 30 }] });
          return firebase.firestore().doc('estoqueSaipos/rel-boa-viagem').set(d); })()"""); await pg.wait_for_timeout(300)
        r = await pg.evaluate("Store.cmvLoja('Boa Viagem', '2026-12-01', '2026-12-31')")
        check(r['real'] == 2400 and r['invFim'].startswith('2026-12-06'), f"inventário parcial (só Bebidas) não vira estoque final ({r.get('real')} {r.get('invFim')})")
        await pg.evaluate("Store.marcarInventarioCmv('Boa Viagem', 'i2', true)"); await pg.wait_for_timeout(300)
        r = await pg.evaluate("Store.cmvLoja('Boa Viagem', '2026-12-01', '2026-12-31')")
        check(r.get('real') is None, f"inventário marcado 'não usar' sai do CMV ({r.get('real')} {r.get('faltaInventario')})")
        await pg.evaluate("Store.marcarInventarioCmv('Boa Viagem', 'i2', false)"); await pg.wait_for_timeout(300)
        z = await pg.evaluate("""(() => { const r = { id: 'z', base: 'produtos', zerados: 3, itens: [{ nome: 'QUEIJO', contado: 2, sistema: 5, custo: 30 }, { nome: 'PRESUNTO', contado: null, sistema: 9, custo: 10 }] };
          return [Store.inventarioCompleto(r), Store.inventarioCompleto({ itens: [{ nome: 'A', contado: 1 }, { nome: 'B' }, { nome: 'C' }] })]; })()""")
        check(z == [True, False], f'inventário que zerou o resto conta como completo; com pouca coisa contada é parcial ({z})')
        await ir(pg, '#/cmv'); await pg.click('[data-invcmv="Boa Viagem"] summary'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('[data-invcmv="Boa Viagem"]')
        check('parcial: Bebidas' in t and 'entra no CMV' in t and 'Não usar' in t, 'tela lista os inventários e quais entram no CMV')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
