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
        await pg.evaluate("""(L) => { const d = new Date(2026, 11, 1, 10).toISOString(); Store.importarMovimentos(L, [['QUEIJO A', 'FRIOS', 10], ['PRESUNTO A', 'FRIOS', 5], ['SALAME A', 'FRIOS', 3], ['COCA A', 'BEBIDAS', 20]].map(([n, g, q]) => ({ em: d, nome: n, grupo: g, motivo: 'Ajuste', qtd: q, unidade: 'KG' })), {}); }""", L)
        await pg.wait_for_timeout(400)
        sal = lambda n: pg.evaluate("([L, n]) => Store.estoqueRel(L).itens.find((i) => i.nome === n).atual", [L, n])
        await ir(pg, '#/estoque'); await pg.click('a[href="#/ajuste-lote"]'); await pg.wait_for_selector('#aj-lista')
        await pg.click('[data-a="ajCat"][data-v="FRIOS"]'); await pg.wait_for_timeout(200)
        t = await pg.inner_text('#aj-lista')
        check('QUEIJO A' in t and 'COCA A' not in t, 'mostra só os itens da categoria')
        ids = await pg.evaluate("(L) => Object.fromEntries(Store.estoqueRel(L).itens.map((i) => [i.nome, i.id]))", L)
        await pg.fill(f'[data-aj="{ids["QUEIJO A"]}"]', '8'); await pg.fill(f'[data-aj="{ids["PRESUNTO A"]}"]', '5')
        await pg.wait_for_timeout(150)
        check('Revisar 1 ajuste' in await pg.inner_text('#aj-ok'), 'conta só o que mudou de verdade (presunto igual não conta)')
        await pg.click('[data-a="ajCat"][data-v="BEBIDAS"]'); await pg.wait_for_timeout(150)
        await pg.fill(f'[data-aj="{ids["COCA A"]}"]', '18'); await pg.wait_for_timeout(150)
        check('FRIOS · 1' in await pg.inner_text('.chips') and 'Revisar 2 ajustes' in await pg.inner_text('#aj-ok'), 'guarda o que foi digitado ao trocar de categoria')
        await pg.click('[data-a="ajMot"][data-v="Contagem"]'); await pg.fill('#aj-obs', 'acerto da câmara')
        await pg.click('#aj-ok'); await pg.wait_for_selector('.modal >> text=Confirmar 2 ajustes')
        md = await pg.inner_text('.modal')
        check('QUEIJO A' in md and '10 → 8' in md and '(-2)' in md, f'revisão mostra antes → depois')
        await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(500)
        s1 = [await sal('QUEIJO A'), await sal('COCA A'), await sal('PRESUNTO A')]
        check(s1 == [8, 18, 5], f'ajustes lançados: {s1}')
        mv = await pg.evaluate("(L) => (Store.estoqueRel(L).manuais || []).filter((m) => /ajuste em lote/.test(m.obs)).map((m) => [m.nome, m.tipo, m.motivo, m.obs])", L)
        check(len(mv) == 2 and all(m[2] == 'Contagem' and 'acerto da câmara' in m[3] for m in mv), f'movimentações com motivo e observação: {mv}')
        # somar/tirar
        await pg.click('[data-a="ajModo"][data-v="soma"]'); await pg.click('[data-a="ajCat"][data-v="FRIOS"]'); await pg.wait_for_timeout(150)
        await pg.fill(f'[data-aj="{ids["SALAME A"]}"]', '-1'); await pg.fill(f'[data-aj="{ids["PRESUNTO A"]}"]', '2,5'); await pg.wait_for_timeout(150)
        await pg.click('[data-a="ajMot"][data-v="Perda / quebra"]')
        await pg.click('#aj-ok'); await pg.wait_for_selector('.modal >> text=Confirmar 2 ajustes'); await pg.click('.modal [data-m="ok"]'); await pg.wait_for_timeout(500)
        s2 = [await sal('SALAME A'), await sal('PRESUNTO A')]
        check(s2 == [2, 7.5], f'somar ou tirar: salame 3-1, presunto 5+2,5 = {s2}')
        await pg.screenshot(path='test/shots/ajuste-lote.png', full_page=True)
        # outro administrador (não o principal) não tem acesso
        await pg.evaluate("Store.perfil.dono = false; Store.perfil.email = 'outro@adm.com'")
        await ir(pg, '#/estoque'); await pg.wait_for_timeout(200)
        check(await pg.locator('a[href="#/ajuste-lote"]').count() == 0, 'outro admin não vê o botão de ajustar vários itens')
        await ir(pg, '#/ajuste-lote'); await pg.wait_for_timeout(200)
        check('Só o administrador principal' in await pg.inner_text('main'), 'e não abre a tela pelo endereço')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
