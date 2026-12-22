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
  {'text': 'IDENTIFICAÇÃO DO EMITENTE', 'conf': 90},
  {'text': '7777 LINHA QUE PARECE PRODUTO 12345678 000 5102 UN 1 1,00 1,00', 'conf': 90},
  {'text': 'DAD0S D0S', 'conf': 70},
  {'text': 'PR0DUT0S / SERVIÇ0S', 'conf': 70},
  {'text': 'CÓDIGO | DESCRIÇÃO DO PRODUTO | NCM/SH | CST | CFOP | UN | QUANT | VALOR UNIT | VALOR TOTAL', 'conf': 90},
  {'text': '1020 | MUSSARELA FATIADA | 04069000 | 000 | 5102 | KG | 12,500 | 29,90 | 373,75', 'conf': 92},
  {'text': '2030 | PRESUNTO COZIDO | 16010000 | 060 | 5405 | KG | 6,830 | 17,22 | 117,61', 'conf': 90},
  {'text': 'CÁLCULO DO ISSQN', 'conf': 90},
  {'text': '9999 OUTRA COISA 12345678 000 5102 UN 1 1,00 1,00', 'conf': 90},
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
        await pg.click('[data-m="nfLer"]'); await pg.wait_for_selector('.modal >> text=Produtos da nota', timeout=30000)
        t = await pg.inner_text('.modal')
        check('2 produtos na nota' in t and 'MUSSARELA FATIADA' in t and 'PRESUNTO COZIDO' in t, f'lê só o que está depois de "DADOS DOS PRODUTOS / SERVIÇOS", mesmo com o título quebrado e com erros: {t[:140]!r}')
        check('LINHA QUE PARECE PRODUTO' not in t and 'OUTRA COISA' not in t, 'ignora o que está antes do título e depois da tabela')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
