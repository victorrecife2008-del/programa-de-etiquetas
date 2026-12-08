import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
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
        await pg.wait_for_selector('.nav'); await pg.wait_for_function('Store.produtos().length > 1')
        nomes = await pg.evaluate("Store.produtos().slice(0, 2).map(p => p.nome)")
        await pg.click('.nav a:has-text("Requisição")'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=nova][data-v=requisicao]'); await pg.wait_for_selector('#rq-txt')
        await pg.fill('#rq-txt', f'10 {nomes[0].lower()}\n{nomes[1]} 2,5 kg\nCoisa que não existe 3')
        await pg.click('[data-a=escrito]'); await pg.wait_for_selector('.modal [data-m=criar]')
        sels = await pg.evaluate("Array.from(document.querySelectorAll('.modal select[data-vp]')).map(s => s.value)")
        pid = await pg.evaluate("Store.produtos().slice(0, 2).map(p => p.id)")
        check(sels[0] == pid[0] and sels[1] == pid[1] and sels[2] == '', f'acha os produtos pelo nome ({sels})')
        await pg.select_option('.modal select[data-vp="2"]', '_avulso'); await pg.wait_for_timeout(150)
        await pg.click('.modal [data-m=criar]'); await pg.wait_for_timeout(300)
        r = await pg.evaluate("Store.requisicoes()[0].itens.map(i => [i.produtoNome, i.qtd, i.unidade, i.tipo])")
        check(len(r) == 3 and r[0][:3] == [nomes[0], 10, 'un'] and r[1][:3] == [nomes[1], 2.5, 'kg'], f'itens entram na requisição: {r}')
        body = await pg.inner_text('body')
        check('Escrito à mão' in body and await pg.input_value('#rq-txt') == '', 'lista mostra os itens escritos e limpa a caixa')
        await pg.fill('#rq-txt', f'5 {nomes[0]}'); await pg.click('[data-a=escrito]'); await pg.wait_for_selector('.modal [data-m=criar]'); await pg.click('.modal [data-m=criar]'); await pg.wait_for_timeout(300)
        q = await pg.evaluate("Store.requisicoes()[0].itens.find(i => i.produtoNome === '" + nomes[0] + "').qtd")
        check(q == 15, f'mesmo produto de novo soma a quantidade ({q})')
        await pg.screenshot(path='test/shots/req-escrita.png', full_page=True)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
