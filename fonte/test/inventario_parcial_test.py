import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); }})()"); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
        prods = await pg.evaluate("Store.produtos().map(p => ({ id: p.id, nome: p.nome, cat: p.categoria || 'Sem categoria' }))")
        cats = sorted(set(x['cat'] for x in prods))
        c0 = cats[0]; doGrupo = [x for x in prods if x['cat'] == c0]
        fora = next(x for x in prods if x['cat'] != c0)
        outro = next(x for x in prods if x['cat'] != c0 and x['id'] != fora['id'])
        for x, q in ((doGrupo[0], 10), (fora, 7), (outro, 4)):
            await pg.evaluate("([n, q]) => Store.movimentarEstoque('Boa Viagem', { nome: n, tipo: 'entrada', qtd: q, unidade: 'UN' })", [x['nome'], q])
        await ir(pg, '#/inventario')
        await pg.click(f'[data-a=invEscCat][data-v="{c0}"]'); await pg.wait_for_timeout(200)
        await pg.fill('#inv-esc-busca', outro['nome'][:6]); await pg.wait_for_timeout(300)
        await pg.click(f'[data-a=invEscItem][data-v="{outro["id"]}"]'); await pg.wait_for_timeout(200)
        total = len(doGrupo) + 1
        btxt = await pg.inner_text('[data-a=invIniciarParte]')
        check(f'{total} produto' in btxt, f'botão mostra quantos entram: {btxt}')
        await pg.screenshot(path='test/shots/inv-parcial-escolha.png', full_page=True)
        await pg.click('[data-a=invIniciarParte]'); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check(f'0 de {total} produtos contados' in body and 'Parcial:' in body and c0 in body, 'conta só o grupo + o item escolhido')
        check(await pg.locator(f'[data-inv="{fora["id"]}"]').count() == 0, 'produto fora do escopo não aparece')
        await pg.fill(f'[data-inv="{doGrupo[0]["id"]}"]', '8'); await pg.press(f'[data-inv="{doGrupo[0]["id"]}"]', 'Tab')
        await pg.fill(f'[data-inv="{outro["id"]}"]', '4'); await pg.press(f'[data-inv="{outro["id"]}"]', 'Tab'); await pg.wait_for_timeout(200)
        await ir(pg, '#/inventario?etapa=revisar')
        await pg.click('[data-a=invFinalizar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(600)
        r = await pg.evaluate("Store.estoqueRel('Boa Viagem').inventarios[0]")
        check(len(r['itens']) == total and r['faltou'] == 1 and r['bateu'] == 1 and r['alcance'].startswith(c0), f'resumo só do escopo: {r["alcance"]}')
        it = {i['nome'].upper(): i['atual'] for i in (await pg.evaluate("Store.estoqueRel('Boa Viagem')"))['itens']}
        check(it.get(fora['nome'].upper()) == 7, 'estoque fora do escopo não mudou')
        check(it.get(doGrupo[0]['nome'].upper()) == 8, 'item contado foi ajustado')
        check('Parcial:' in await pg.inner_text('body'), 'relatório mostra que foi parcial')
        async with pg.expect_download() as dl: await pg.click('[data-a=invPdf]')
        d = await dl.value; data = pathlib.Path(await d.path()).read_bytes(); pathlib.Path('test/shots/inventario-parcial.pdf').write_bytes(data)
        check(data[:5]==b'%PDF-', 'PDF gerado')
        await ir(pg, '#/inventario')
        check('Parcial: ' + c0 in await pg.inner_text('body'), 'histórico marca o parcial')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
