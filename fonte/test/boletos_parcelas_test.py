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
        await pg.evaluate("""async (L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [{ em: d, nome: 'LOMBINHO DEFUMADO PEÇA', motivo: 'Ajuste', qtd: 2, unidade: 'KG' }], {}); await Store.ligarFinanceiro(true, { desde: '' }); }""", L)
        await pg.wait_for_timeout(400)
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'COMAL', loja: L, dia: Store.diaKey(new Date()), seq: 53, itens: [{ nome: 'LOMBINHO DEFUMADO PEÇA', qtd: 32, unidade: 'KG', preco: 36.81 }], valor: 1177.92 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.set_input_files('#nf-xml', 'test/nfe_comal_2parcelas.xml')
        await pg.wait_for_selector('.modal >> text=Produtos da nota nº 1485152', timeout=15000)
        v = await pg.evaluate("document.querySelector('.modal select[data-c=item]').value")
        await pg.select_option('.modal select[data-c="item"]', v); await pg.wait_for_timeout(150)
        await pg.click('.modal [data-m="riTodos"]'); await pg.click('.modal [data-m="ok"]'); await pg.wait_for_selector('#nf-bloco'); await pg.wait_for_timeout(300)
        check('A nota tem 2 parcelas' in await pg.inner_text('#nf-bloco'), 'avisa que a nota tem 2 parcelas')
        async def escBol(botao):
            async with pg.expect_file_chooser() as fc:
                await pg.click(f'[data-m="{botao}"]')
            await (await fc.value).set_files('test/doc_foto.jpg')
            await pg.wait_for_selector('#sc-cv', timeout=30000); await pg.wait_for_timeout(300)
            await pg.click('[data-m="scOk"]'); await pg.wait_for_selector('[data-m="scPdf"]', timeout=30000)
            await pg.click('[data-m="scPdf"]'); await pg.wait_for_selector('#nf-bloco', timeout=30000); await pg.wait_for_timeout(1500)
        await escBol('bolEscanear')
        check(await pg.locator('[data-m="bolMais"]').count() == 1, 'depois do 1º boleto aparece "+ Outro boleto"')
        await escBol('bolMais')
        bl = await pg.inner_text('#nf-bloco')
        check('Boleto 2' in bl and 'todos os boletos escaneados' in bl and '20/01' in bl, f'2º boleto com valor e vencimento da parcela 2: {bl[-300:]!r}')
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(2500)
        q = await pg.evaluate("(id) => { const p = Store.pedido(id); return { b: [p.boleto.valor, p.boleto.vencimento], x: (p.boletosExtra || []).map((b) => [b.valor, b.vencimento, !!b.anexo]), f: p.financeiro }; }", pid)
        check(q['b'] == [591.63, '2027-01-05'] and q['x'] == [[591.63, '2027-01-20', True]], f'pedido guarda os 2 boletos: {q}')
        ids = [(e['pedido']['id'], e.get('boleto', {}).get('valor'), e.get('boleto', {}).get('vencimento')) for e in envios]
        check(len(envios) == 2 and ids[0][0] == pid and ids[1][0] == pid + '-p2' and ids[1][2] == '2027-01-20', f'financeiro recebe 2 contas a pagar (uma por boleto): {ids}')
        check(q['f'] and q['f'].get('status') == 'enviado' and q['f'].get('extras') == 1, f'status enviado: {q["f"]}')
        await ir(pg, '#/pedidos/' + pid); await pg.wait_for_timeout(300)
        t = await pg.inner_text('main')
        check('Boleto 2' in t and '+ Outro boleto' in t, 'o pedido mostra o boleto 2 e deixa pôr mais')
        # relatório para agendar no DDA
        await ir(pg, '#/pedidos'); await pg.click('[data-a="pedAba"][data-v="bol"]'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('main')
        check('Vence 05/01/2027' in t and 'Vence 20/01/2027' in t and 'COMAL COMERCIO ATACADISTA' in t and 'parcela 1/2' in t and 'parcela 2/2' in t and 'emissão 22/12/2026' in t and 'R$ 1.183,26' in t, f'relatório DDA: fornecedor, valor, vencimento por parcela e emissão: {t[:400]!r}')
        await pg.fill('#dda-de', '2027-01-10'); await pg.dispatch_event('#dda-de', 'change'); await pg.wait_for_timeout(200)
        await pg.fill('#dda-ate', '2027-01-31'); await pg.dispatch_event('#dda-ate', 'change'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('main')
        check('Vence 20/01/2027' in t and 'Vence 05/01/2027' not in t and '1 boleto' in t, 'filtro por período (início e fim do vencimento)')
        await pg.click('[data-a="ddaLimpar"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="ddaOk"] >> nth=0'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('main')
        check('1 boleto' in t and 'R$ 591,63' in t, 'marcar "Agendei" tira da lista a agendar')
        await pg.click('[data-a="ddaVer"][data-v="feitos"]'); await pg.wait_for_timeout(200)
        check('✓ Agendado' in await pg.inner_text('main'), 'aparece em Agendados')
        async with pg.expect_download() as dl:
            await pg.click('[data-a="ddaVer"][data-v="todos"]'); await pg.wait_for_timeout(200); await pg.click('[data-a="ddaCsv"]')
        csv = open(await (await dl.value).path(), encoding='utf-8-sig').read()
        check('Fornecedor;' in csv.split('\n')[0].replace('"','') and '05/01/2027' in csv and '591,63' in csv and '22/12/2026' in csv, f'planilha com as colunas: {csv[:200]!r}')
        await ir(pg, '#/pedidos/' + pid); await pg.wait_for_timeout(300)
        envios.clear()
        await pg.click('[data-a="bolTirarX"]'); await pg.wait_for_timeout(1500)
        acs = [(e['acao'], e['pedido']['id']) for e in envios]
        check(('desfazer', pid + '-p2') in acs, f'tirar o boleto 2 avisa o financeiro: {acs}')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
