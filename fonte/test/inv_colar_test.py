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
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: 'Frango desfiado', tipo: 'entrada', qtd: 10, unidade: 'UN' })")
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: 'Pudim', tipo: 'entrada', qtd: 7, unidade: 'UN' })")
        await pg.evaluate("Store.movimentarEstoque('Boa Viagem', { nome: 'GUARDANAPO', tipo: 'entrada', qtd: 40, unidade: 'UN' })")
        await pg.wait_for_timeout(300)
        await ir(pg, '#/inventario'); await pg.click('[data-a=invIniciar]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=invColar]'); await pg.fill('#ic-txt', '106 Frango desfiado porção\n21 Molho de tomate\n09 Arroz branco')
        await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='test/shots/inv-colar.png')
        await pg.click('.modal [data-m=criar]'); await pg.wait_for_timeout(400)
        contas = await pg.evaluate("Object.fromEntries(Object.entries(Store.estoqueRel('Boa Viagem').inventario.contas).map(([k, v]) => [Store.produto(k).nome, v.q]))")
        check(contas == {'Frango desfiado': 106, 'Molho de tomate': 21, 'Arroz branco': 9}, f'colar a contagem lança os produtos: {contas}')
        await ir(pg, '#/inventario?etapa=revisar'); await pg.click('[data-a=invFinalizar]'); await pg.wait_for_timeout(200)
        check(await pg.locator('#inv-zerar').count() == 1, 'opção de zerar o que não foi contado')
        await pg.check('#inv-zerar'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(500)
        e = {i['nome']: i['atual'] for i in (await pg.evaluate("Store.estoqueRel('Boa Viagem')"))['itens']}
        check(e.get('FRANGO DESFIADO') == 106 and e.get('PUDIM') == 0 and e.get('GUARDANAPO') == 0 and e.get('ARROZ BRANCO') == 9, f'contados viram a contagem, o resto vai a zero: {e}')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
