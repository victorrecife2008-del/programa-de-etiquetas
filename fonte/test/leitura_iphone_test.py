# iPhone (sem BarcodeDetector): o app lê a chave da DANFE e o boleto com o leitor próprio; se as barras falharem, lê o texto no melhor formato
import asyncio, pathlib, sys, time
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h):
    await pg.evaluate("(h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h); await pg.wait_for_timeout(300)
CHAVE, BOL = pathlib.Path('test/barras_esperado.txt').read_text().split()
async def escanear(pg, botao, arquivo):
    async with pg.expect_file_chooser() as fc:
        await pg.click(f'[data-m="{botao}"]')
    await (await fc.value).set_files(arquivo)
    await pg.wait_for_selector('#sc-cv', timeout=30000); await pg.wait_for_timeout(300)
    t0 = time.time()
    await pg.click('[data-m="scOk"]'); await pg.wait_for_selector('[data-m="scPdf"]', timeout=30000)
    await pg.click('[data-m="scPdf"]')
    return t0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script('delete window.BarcodeDetector;')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        toasts=[]; pg.on('console', lambda m: None)
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("""() => { const t = document.createElement('div'); window.__toasts = []; new MutationObserver(() => { const x = document.querySelector('.toast'); if (x && x.textContent && window.__toasts[window.__toasts.length - 1] !== x.textContent) window.__toasts.push(x.textContent); }).observe(document.body, { childList: true, subtree: true, characterData: true }); }""")
        L = await pg.evaluate("Store.minhaLoja()")
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios iPhone', loja: L, dia: Store.diaKey(new Date()), seq: 41, itens: [{ nome: 'QUEIJO', qtd: 2, unidade: 'KG', preco: 10 }], valor: 20 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        check(await pg.evaluate("!('BarcodeDetector' in window) && typeof Barras !== 'undefined'"), 'simula o iPhone: sem leitor do aparelho, com o leitor do app')
        await pg.evaluate("() => { const o = Barras.lerCanvas; window.__dbg = []; Barras.lerCanvas = (c, q) => { const r = o(c, q); window.__dbg.push({ w: c.width, h: c.height, r: r.slice(0, 3) }); return r; }; }")
        t0 = await escanear(pg, 'nfFoto', 'test/nf_barras.jpg')
        await pg.wait_for_function("() => (window.__toasts || []).some((t) => /Chave da nota lida|Não consegui ler a chave/.test(t))", timeout=60000)
        print('   tempo da leitura: %.1fs' % (time.time() - t0))
        tt = await pg.evaluate("window.__toasts")
        check(any('Chave da nota lida pelo código de barras' in t for t in tt), f'leu a chave pelas barras no "iPhone": {tt[-3:]}')
        check(any('Formato escolhido' in t for t in tt), 'escolheu o formato sozinho (automático)')
        check(CHAVE[25:34].lstrip('0') in await pg.inner_text('#nf-bloco'), 'mostra o número da nota tirado da chave')
        t0 = await escanear(pg, 'bolEscanear', 'test/boleto_barras.jpg')
        await pg.wait_for_function("() => (window.__toasts || []).some((t) => /Boleto lido|Não consegui ler o código/.test(t))", timeout=60000)
        tt = await pg.evaluate("window.__toasts")
        check(any('Boleto lido: R$ 8.760,00' in t for t in tt), f'leu o boleto (ITF) no "iPhone": {tt[-2:]}')
        # barras ilegíveis: lê o texto, tenta outro formato e fica com o que leu melhor
        await pg.evaluate("""(ch) => { window.__barrasFake = () => []; window.__ocrModos = []; window.__ocrFake = (m) => { window.__ocrModos.push(m); return m === 'cor' ? [{ text: 'CHAVE DE ACESSO', conf: 90 }, { text: ch.replace(/(\\d{4})/g, '$1 ').trim(), conf: 88 }] : [{ text: 'CHAVE DE ACESSO', conf: 60 }, { text: '2612 1226 1356 ???? 0173', conf: 40 }]; }; window.__toasts = []; }""", CHAVE)
        t0 = await escanear(pg, 'nfFoto', 'test/nf_barras.jpg')
        await pg.wait_for_function("() => (window.__toasts || []).some((t) => /Chave da nota lida|Não consegui ler a chave/.test(t))", timeout=60000)
        tt = await pg.evaluate("window.__toasts"); modos = await pg.evaluate("window.__ocrModos")
        check(any('lida pelo texto da nota' in t for t in tt) and 'cor' in modos, f'sem barras, leu a chave pelo texto e tentou outro formato: {modos} {tt[-3:]}')
        check(any('Formato que leu melhor: Cor original' in t for t in tt), 'trocou o documento para o formato que leu melhor')
        check(not erros, f'sem erros: {erros}')
        await b.close()
    print('FALHAS:', len(falhas)); sys.exit(1 if falhas else 0)
asyncio.run(main())
