import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h):
    await pg.evaluate("(h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h); await pg.wait_for_timeout(300)
FAKE = [
  {'text': 'DADOS DOS PRODUTOS / SERVIÇOS', 'conf': 95},
  {'text': 'CÓDIGO DESCRIÇÃO DO PRODUTO NCM/SH CST CFOP UN QUANT VALOR UNIT VALOR TOTAL', 'conf': 90},
  {'text': '1020 MUSSARELA FATIADA KG BARRA 04069000 000 5102 KG 12,500 29,90 373,75 0,00', 'conf': 92},
  {'text': '2030 PRESUNTO COZIDO 16010000 060 5405 KG 6,830 17,22 117,61', 'conf': 90},
  {'text': '3040 BACON CUBOS DEF. 02101900 000 5102 KG 2,000 22,99 50,00', 'conf': 88},
  {'text': '4050 GUARDANAPO FOLHA DUPLA 48183000 000 5102 PCT 10 3,10 31,00', 'conf': 60},
  {'text': 'PACOTE C/50', 'conf': 80},
  {'text': '5060 AGUA SANITARIA CX C/12 28289011 000 5102 CX 1 30,00 30,00', 'conf': 91},
  {'text': 'DADOS ADICIONAIS', 'conf': 90},
  {'text': '9999 ITEM FORA DA TABELA 12345678 000 5102 UN 1 1,00 1,00', 'conf': 90},
]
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
        await pg.evaluate("""(L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, ['MUSSARELA FATIADA', 'PRESUNTO COZIDO', 'BACON EM CUBOS'].map((n) => ({ em: d, nome: n, motivo: 'Ajuste', qtd: 1, unidade: 'KG' })).concat([{ em: d, nome: 'AGUA SANITARIA', motivo: 'Ajuste', qtd: 2, unidade: 'UN' }]), {}); }""", L)
        await pg.wait_for_timeout(400)
        await pg.evaluate("(f) => { window.__ocrFake = f; }", FAKE)
        sal = lambda n: pg.evaluate("([L, n]) => Store.estoqueRel(L).itens.find((i) => i.nome === n).atual", [L, n])
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios Leitura', loja: L, dia: Store.diaKey(new Date()), seq: 21,
            itens: [{ nome: 'MUSSARELA FATIADA', qtd: 12.5, unidade: 'KG', preco: 29.9 }, { nome: 'PRESUNTO COZIDO', qtd: 7, unidade: 'KG', preco: 17.22 }], valor: 494 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        async with pg.expect_file_chooser() as fc:
            await pg.click('[data-m="nfFoto"]')
        await (await fc.value).set_files('test/doc_foto.jpg')
        await pg.wait_for_selector('#sc-cv'); await pg.wait_for_timeout(300)
        await pg.click('[data-m="scOk"]'); await pg.wait_for_selector('[data-m="scPdf"]', timeout=15000)
        await pg.click('[data-m="scPdf"]'); await pg.wait_for_selector('[data-m="nfLer"]'); await pg.wait_for_timeout(300)
        await pg.fill('#nf-num', '7777'); await pg.wait_for_timeout(700)
        await pg.click('[data-m="nfLer"]'); await pg.wait_for_selector('.modal >> text=Qual é este produto?')
        q = await pg.inner_text('.modal')
        check('GUARDANAPO FOLHA DUPLA' in q and '1 de 1' in q, f'pergunta o produto que não soube ligar: {q[:160]!r}')
        await pg.fill('#pp-busca', 'bacon'); await pg.wait_for_timeout(150)
        check('BACON EM CUBOS' in await pg.inner_text('#pp-lista'), 'dá para procurar no estoque')
        await pg.click('.modal [data-m="ppNao"]'); await pg.wait_for_selector('.modal >> text=Produtos da nota nº 7777')
        t = await pg.inner_text('.modal')
        check('5 produtos na nota' in t and '3 com dúvida' in t, f'leu os 4 produtos da tabela e marcou o que tem dúvida: {t[:120]!r}')
        check('ITEM FORA DA TABELA' not in t and 'GUARDANAPO FOLHA DUPLA PACOTE C/50' in t, 'junta a descrição que quebrou de linha e ignora o que está fora da tabela')
        check('a conta quantidade × valor não fecha' in t and 'confira se é este produto' in t and 'Não entra no estoque' in t, 'diz o motivo de cada dúvida')
        sel = await pg.evaluate("[...document.querySelectorAll('.modal select[data-c=item]')].map(s => s.options[s.selectedIndex].text)")
        check(any('PRESUNTO COZIDO' in x for x in sel) and any('BACON EM CUBOS' in x for x in sel) and any('MUSSARELA FATIADA' in x for x in sel), f'ligou os produtos da nota com os do sistema: {sel}')
        await pg.screenshot(path='test/shots/nf-produtos-revisar.png', full_page=True)
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('.modal >> text=Produtos da nota nº 7777').count() == 1, 'não confirma com produto sem ligação')
        # acerta: guardanapo não entra; bacon valor 25; confirma mussarela
        idx = await pg.evaluate("""(() => { const o = {}; document.querySelectorAll('.modal .card').forEach((c) => { const t = (c.querySelector('b') || c).innerText; const i = c.querySelector('[data-ri]').dataset.ri; if (/GUARDANAPO/.test(t)) o.g = i; if (/BACON/.test(t)) o.b = i; if (/MUSSARELA/.test(t)) o.m = i; if (/AGUA/.test(t)) o.a = i; }); return o; })()""")
        await pg.select_option(f'select[data-ri="{idx["g"]}"][data-c="item"]', '-'); await pg.wait_for_timeout(150)
        await pg.fill(f'input[data-ri="{idx["b"]}"][data-c="vUnit"]', '25'); await pg.wait_for_timeout(150)
        mid = await pg.evaluate("(i) => document.querySelector('select[data-c=item][data-ri=\"' + i + '\"]').value", idx['m'])
        await pg.select_option(f'select[data-ri="{idx["m"]}"][data-c="item"]', mid); await pg.wait_for_timeout(150)
        # água sanitária: veio 1 CX, o estoque é em UN; o app sugere 12 pela descrição (C/12) e pede para conferir
        aid = await pg.evaluate("(i) => document.querySelector('select[data-c=item][data-ri=\"' + i + '\"]').value", idx['a'])
        await pg.select_option(f'select[data-ri="{idx["a"]}"][data-c="item"]', aid); await pg.wait_for_timeout(150)
        fa = await pg.input_value(f'input[data-ri="{idx["a"]}"][data-c="fator"]')
        check(fa == '12' and 'confira a conversão' in await pg.inner_text('.modal'), f'sugere 1 CX = 12 UN pela descrição e pede para conferir ({fa})')
        await pg.fill(f'input[data-ri="{idx["a"]}"][data-c="fator"]', '12'); await pg.wait_for_timeout(150)
        await pg.fill(f'input[data-ri="{idx["a"]}"][data-c="qtd"]', '2'); await pg.wait_for_timeout(150)
        r = await pg.inner_text(f'[data-res="{idx["a"]}"]')
        check('24 un' in r and 'R$ 2,50/un' in r, f'mostra o que entra no estoque já convertido: {r!r}')
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('.modal >> text=Produtos da nota nº 7777').count() == 1, 'não confirma sem conferir as quantidades')
        # troca a unidade da mussarela para G e volta: recalcula a conversão
        await pg.select_option(f'select[data-ri="{idx["m"]}"][data-c="un"]', 'G'); await pg.wait_for_timeout(150)
        check(await pg.input_value(f'input[data-ri="{idx["m"]}"][data-c="fator"]') == '0,001', 'trocar unidade para G converte sozinho para KG')
        await pg.select_option(f'select[data-ri="{idx["m"]}"][data-c="un"]', 'KG'); await pg.wait_for_timeout(150)
        bid = await pg.evaluate("(i) => document.querySelector('select[data-c=item][data-ri=\"' + i + '\"]').value", idx['b'])
        await pg.select_option(f'select[data-ri="{idx["b"]}"][data-c="item"]', bid); await pg.wait_for_timeout(150)
        await pg.click('.modal [data-m="riTodos"]'); await pg.wait_for_timeout(150)
        check('5 de 5 conferidos' in await pg.inner_text('.modal'), 'marca de uma vez os que estão sem dúvida (o que não entra já conta)')
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_selector('#nf-bloco'); await pg.wait_for_timeout(300)
        bl = await pg.inner_text('#nf-bloco')
        check('4 produtos da nota ligados' in bl, f'volta à conferência com os produtos ligados: {bl[:200]!r}')
        md = await pg.inner_text('.modal')
        check('chegou 12,5' in md and 'chegou 6,83 de 7' in md, 'a conferência foi preenchida com o que veio na nota')
        await pg.click('[data-m="bolSem"]'); await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(900)
        s1 = [await sal('MUSSARELA FATIADA'), await sal('PRESUNTO COZIDO'), await sal('BACON EM CUBOS')]
        check(s1 == [13.5, 7.83, 3], f'entrada no estoque pelos produtos da nota (inclusive o bacon que não estava no pedido): {s1}')
        ag = await sal('AGUA SANITARIA')
        check(ag == 26, f'água sanitária: 2 CX × 12 = 24 UN entraram ({ag})')
        cu = await pg.evaluate("([L]) => { const r = Store.estoqueRel(L); const it = r.itens.find((i) => i.nome === 'AGUA SANITARIA'); return it.custo; }", [L])
        print('   custo água:', cu)
        lem = await pg.evaluate("([L]) => { const it = Store.estoqueRel(L).itens.find((i) => i.nome === 'AGUA SANITARIA'); return Store.convLembrada('Frios Leitura', { itemId: it.id, un: 'CX' }); }", [L])
        check(lem == 12, f'lembra a conversão do fornecedor para a próxima nota ({lem})')
        cb = await pg.evaluate("(id) => (Store.pedido(id).nfItens.find((x) => /BACON/.test(x.desc)) || {}).vUnit", pid)
        check(cb == 25, f'o valor acertado na revisão é o que fica ({cb})')
        # lembra: na próxima nota do mesmo fornecedor já vem ligado
        lig = await pg.evaluate("""(L) => Store.ligarItensNf(L, 'Frios Leitura', [{ desc: 'BACON CUBOS DEF.', codigo: '3040' }, { desc: 'GUARDANAPO FOLHA DUPLA PACOTE C/50', codigo: '4050' }]).map((x) => [x.certeza, x.itemId])""", L)
        check(lig[0][0] == 'lembrado' and lig[0][1] and lig[1][0] == 'lembrado' and lig[1][1] == '', f'lembra as escolhas por fornecedor: {lig}')
        ln = await pg.evaluate("""(L) => Store.ligarItensNf(L, 'Outro Fornecedor', [{ desc: 'QUEIJO PRATO XYZ', ncm: '04069000' }]).map((x) => [x.certeza, x.itemId])""", L)
        check(ln[0][0] == 'ncm' and ln[0][1] == 'mussarela-fatiada', f'produto desconhecido de outro fornecedor: sugere pelo NCM ({ln})')
        t = await pg.inner_text('main')
        check('Entrada no estoque' in t and 'BACON EM CUBOS' in t, 'pedido mostra a entrada feita pela nota')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
