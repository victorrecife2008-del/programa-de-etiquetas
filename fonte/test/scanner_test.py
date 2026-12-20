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
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios Scan', loja: L, dia: Store.diaKey(new Date()), seq: 9, itens: [{ nome: 'QUEIJO', qtd: 2, unidade: 'KG', preco: 30 }], valor: 60 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]')
        async with pg.expect_file_chooser() as fc:
            await pg.click('[data-m="nfFoto"]')
        await (await fc.value).set_files('test/doc_foto.jpg')
        await pg.wait_for_selector('#sc-cv'); await pg.wait_for_timeout(400)
        hs = await pg.evaluate("[...document.querySelectorAll('.sc-h')].map(h => [parseFloat(h.style.left), parseFloat(h.style.top)])")
        cw = await pg.evaluate("document.querySelector('#sc-cv').getBoundingClientRect().width"); k = cw/1200
        esperado = [(220,180),(1010,240),(960,1420),(170,1350)]
        perto = all(abs(h[0]/k-e[0]) < 40 and abs(h[1]/k-e[1]) < 40 for h, e in zip(hs, esperado))
        check(perto, f'acha os 4 cantos do papel na foto: {[(round(h[0]/k), round(h[1]/k)) for h in hs]}')
        await pg.screenshot(path='test/shots/scanner-cantos.png')
        # arrasta um canto
        box = await pg.locator('#sc-area').bounding_box()
        await pg.mouse.move(box['x'] + hs[0][0], box['y'] + hs[0][1]); await pg.mouse.down(); await pg.mouse.move(box['x'] + hs[0][0] + 5, box['y'] + hs[0][1] + 5); await pg.mouse.up()
        await pg.click('[data-m="scModo"][data-v="pb"]')
        await pg.click('[data-m="scOk"]'); await pg.wait_for_selector('[data-m="scPdf"]', timeout=15000)
        check('1 página pronta' in await pg.inner_text('.modal'), 'página endireitada e pronta')
        await pg.screenshot(path='test/shots/scanner-pagina.png')
        await pg.click('[data-m="scPdf"]'); await pg.wait_for_selector('#nf-bloco'); await pg.wait_for_timeout(600)
        bl = await pg.inner_text('#nf-bloco')
        check('Nota escaneada em PDF' in bl, f'volta à conferência com a nota em PDF: {bl[:80]!r}')
        md = await pg.inner_text('.modal')
        check('chegou 2' in md, 'a conferência não perdeu o que já estava marcado')
        await pg.fill('#nf-num', '4455'); await pg.wait_for_timeout(700)
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(800)
        nf = await pg.evaluate("(id) => Store.pedido(id).nf", pid)
        check(nf and nf['numero'] == '4455' and nf['anexo'] and nf['anexo']['tipo'] == 'application/pdf', f'nota salva em PDF no pedido')
        pdfok = await pg.evaluate("async (id) => { const u = await Store.lerAnexo(Store.pedido(id).nf.anexo); const t = await (await fetch(u)).text(); return t.startsWith('%PDF') && t.includes('/Type /Page'); }", pid)
        check(pdfok, 'o arquivo é um PDF de verdade')
        # boleto: linha digitável
        bol = await pg.evaluate("""(() => { const cod = '3419' + '1' + '1500' + '0000012345' + '1090000012345678901234567'; return cod; })()""")
        await pg.wait_for_timeout(300)
        await pg.click('[data-a="bolAnexar"]'); await pg.wait_for_selector('#bol-linha')
        await pg.fill('#bol-linha', bol); await pg.wait_for_timeout(300)
        info = await pg.inner_text('#bol-info')
        check('R$ 123,45' in info and '07/07/26' in info, f'lê valor e vencimento do código do boleto: {info!r}')
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(500)
        bo = await pg.evaluate("(id) => Store.pedido(id).boleto", pid)
        check(bo and len(bo['linha']) == 47 and bo['valor'] == 123.45 and bo['vencimento'] == '2026-07-07', f'boleto salvo com a linha digitável: {bo and bo.get("linha")}')
        # linha digitável → volta o mesmo código
        rt = await pg.evaluate("(l) => document.querySelector('.modal') ? 0 : 1", bo['linha'])
        t = await pg.inner_text('main')
        check('Boleto' in t and 'R$ 123,45' in t and 'Copiar a linha' in t, 'a tela do pedido mostra o boleto')
        await pg.screenshot(path='test/shots/pedido-boleto.png', full_page=True)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
