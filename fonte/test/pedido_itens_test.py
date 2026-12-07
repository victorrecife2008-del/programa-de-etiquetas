import asyncio, pathlib, sys, base64
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':420,'height':900}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("(() => { const p = Store.produtos()[0]; Store.salvarFiscalProduto(p.id, { custo: 12.5, unidade: 'KG' }); })()")
        nome0 = await pg.evaluate("Store.produtos()[0].nome")
        await pg.click('.nav a:has-text("Pedidos")'); await pg.wait_for_timeout(200)
        await pg.click('a[href="#/pedidos/novo"]'); await pg.wait_for_timeout(200)
        await pg.fill('#pd-forn', 'Atacadão')
        await pg.click('[data-a=piAdd]'); await pg.wait_for_selector('.modal [data-m=pick]')
        await pg.click('.modal [data-m=pick] >> nth=0'); await pg.wait_for_timeout(200)
        check(await pg.input_value('[data-pi-preco="0"]') == '12,5' and await pg.input_value('[data-pi-un="0"]') == 'KG', 'produto entra com o último custo e a unidade')
        await pg.click('[data-a=piAdd]'); await pg.fill('#m-busca', ''); await pg.click('.modal [data-m=pick] >> nth=1'); await pg.wait_for_timeout(200)
        await pg.fill('[data-pi-qtd="0"]', '4'); await pg.fill('[data-pi-qtd="1"]', '10'); await pg.fill('[data-pi-preco="1"]', '3,20'); await pg.wait_for_timeout(150)
        t = await pg.inner_text('#pi-total')
        check(t == 'R$ 82,00' and await pg.input_value('#pd-valor') == '82,00', f'total do pedido = 4×12,50 + 10×3,20 ({t})')
        await pg.click('[data-a=pdPrazo][data-v="28 dias"]'); await pg.wait_for_timeout(150)
        check(await pg.input_value('[data-pi-qtd="0"]') == '4', 'itens não se perdem ao tocar no prazo')
        await pg.click('[data-a=salvar]'); await pg.wait_for_timeout(500)
        pd = await pg.evaluate("Store.pedidos().find(x => x.fornecedor === 'Atacadão')")
        check(pd and len(pd['itens']) == 2 and pd['valor'] == 82 and pd['prazo'] == '28 dias', 'pedido salvo com itens, total e prazo')
        body = await pg.inner_text('body')
        check('Itens do pedido' in body and nome0 in body and 'PDF do pedido' in body, 'detalhe mostra os itens e o botão do PDF')
        await pg.screenshot(path='test/shots/pedido-itens.png', full_page=True)
        async with pg.expect_download() as info:
            await pg.click('[data-a=pedPdf]')
        d = await info.value
        await d.save_as('test/pedido.pdf')
        check(d.suggested_filename.startswith('pedido-atacadao') and pathlib.Path('test/pedido.pdf').read_bytes()[:4] == b'%PDF', 'gera o PDF do pedido: ' + d.suggested_filename)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
