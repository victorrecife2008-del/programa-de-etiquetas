import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def entrar(pg):
    await pg.goto(URL)
    await pg.wait_for_function("document.getElementById('l-email') || document.body.innerText.includes('Mais usados')")
    if await pg.locator('#l-email').count():
        await pg.fill('#l-email','victorrecife2008@gmail.com'); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
    await pg.wait_for_selector('text=Mais usados')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        a=await ctx.new_page(); bb=await ctx.new_page()
        await entrar(a); await entrar(bb)
        await bb.click('.nav a:has-text("Relatório")'); await bb.wait_for_selector('text=Nenhuma produção neste dia')
        # celular A imprime
        await a.evaluate('(() => { window.print = () => {}; })()')
        await a.click('.lst-item:has-text("Molho de tomate")'); await a.fill('#qtd','5'); await a.fill('#porcoes', '20'); await a.fill('#por-etq', '1'); await a.click('[data-a=un][data-v="L"]'); await a.fill('#resp','Ana')
        await a.click('[data-a=conferir]'); await a.click('[data-a=imprimir]'); await a.click('[data-m=pc]'); await a.click('[data-m=sim]')
        await bb.wait_for_selector('.lst-item:has-text("Molho de tomate")', timeout=8000)
        check(True, 'celular B vê na hora a produção feita no celular A')
        tot = await bb.locator('.stat.ok b').inner_text()
        check(tot == '5 L', f'totais no celular B: {tot}')
        # celular B cadastra produto, A vê
        await bb.click('.nav a:has-text("Produtos")'); await bb.click('a:has-text("Novo")')
        await bb.fill('#p-nome','Lasanha'); await bb.click('[data-a=salvar]'); await bb.wait_for_selector('#busca')
        await a.click('.nav a:has-text("Produtos")')
        await a.wait_for_selector('.lst-item:has-text("Lasanha")', timeout=8000)
        check(True, 'produto cadastrado no B aparece no A')
        # lote não repete entre celulares
        await bb.click('.nav a:has-text("Início")'); await bb.click('.lst-item:has-text("Frango desfiado")')
        lote = await bb.input_value('#lote')
        check(lote.endswith('-02'), f'próximo lote no celular B continua a sequência: {lote}')
        # sair e entrar
        await a.click('.nav a:has-text("Ajustes")'); await a.click('[data-a=sair]'); await a.click('[data-m=sim]')
        await a.wait_for_selector('#l-email')
        check(True, 'sair volta para a tela de login')
        await a.screenshot(path='test/shots/login.png')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
