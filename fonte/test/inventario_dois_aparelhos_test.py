import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); }})()"); await pg.wait_for_timeout(300)
async def entrar(ctx, erros):
    pg=await ctx.new_page(); pg.on('pageerror', lambda e: erros.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("document.querySelector('#l-email') || (document.querySelector('.nav') && document.querySelector('.nav').children.length)")
    if not await pg.locator('#l-email').count(): await pg.wait_for_timeout(400); return pg
    await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
    await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
    return pg
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('if (!localStorage.getItem("__seedok")) { window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + '; localStorage.setItem("__seedok","1"); }')
        await ctx.add_init_script('window.__MOCK_TX = true;')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        erros=[]
        a = await entrar(ctx, erros)
        if not await a.evaluate("Store.modo === 'nuvem' || true"): pass
        prods = await a.evaluate("Store.produtos().map(p => p.id)")
        await ir(a, '#/inventario'); await a.click('[data-a=invIniciar]'); await a.wait_for_timeout(400)
        bb = await entrar(ctx, erros)
        await bb.wait_for_timeout(400)
        # aparelho B guarda uma cópia sem as contagens (tela desatualizada)
        await a.fill(f'[data-inv="{prods[0]}"]', '8'); await a.press(f'[data-inv="{prods[0]}"]', 'Tab'); await a.wait_for_timeout(100)
        await bb.evaluate("(() => { const d = Store.estoqueRel('Boa Viagem'); if (d.inventario) d.inventario.contas = {}; })()")
        await a.fill(f'[data-inv="{prods[1]}"]', '5'); await a.press(f'[data-inv="{prods[1]}"]', 'Tab'); await a.wait_for_timeout(100)
        # B grava o documento inteiro (como a baixa de vendas faz) com a cópia velha
        await bb.evaluate("Store.salvarVinculo('Boa Viagem','zz-x','x')"); await bb.wait_for_timeout(600)
        await a.reload(); await a.wait_for_function("document.querySelector('.nav') && document.querySelector('.nav').children.length"); await a.wait_for_timeout(600)
        c = await a.evaluate("Object.keys((Store.estoqueRel('Boa Viagem').inventario||{}).contas||{})")
        check(prods[0] in c and prods[1] in c, f'contagens não somem quando outro aparelho grava ({c})')
        # apagar uma contagem continua funcionando
        await ir(a, '#/inventario'); await a.wait_for_timeout(300)
        await a.fill(f'[data-inv="{prods[1]}"]', ''); await a.press(f'[data-inv="{prods[1]}"]', 'Tab'); await a.wait_for_timeout(300)
        await a.reload(); await a.wait_for_function("document.querySelector('.nav') && document.querySelector('.nav').children.length"); await a.wait_for_timeout(600)
        c = await a.evaluate("Object.keys((Store.estoqueRel('Boa Viagem').inventario||{}).contas||{})")
        check(c == [prods[0]], f'apagar a contagem fica apagado ({c})')
        # finalizar ainda funciona
        await ir(a, '#/inventario?etapa=revisar'); await a.click('[data-a=invFinalizar]'); await a.click('.modal [data-m=sim]'); await a.wait_for_timeout(800)
        await a.reload(); await a.wait_for_function("document.querySelector('.nav') && document.querySelector('.nav').children.length"); await a.wait_for_timeout(600)
        r = await a.evaluate("(() => { const d = Store.estoqueRel('Boa Viagem'); return { aberto: !!d.inventario, n: (d.inventarios||[]).length }; })()")
        check(not r['aberto'] and r['n'] >= 1, f'finalizar fecha o inventário ({r})')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
