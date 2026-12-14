import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h): await pg.evaluate(f"(() => {{ const a = document.createElement('a'); a.href = '{h}'; document.body.appendChild(a); a.click(); a.remove(); }})()"); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v2'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(300)
        bv = await pg.evaluate("Store.lojas().find(l => l.nome === 'Boa Viagem')")
        await pg.evaluate("(() => { const i = Store.lojas().findIndex(l => l.nome === 'Boa Viagem'); Store.salvarFiscalLoja(i, { razao: 'PIZZARIA MATUTA LTDA', ie: '123' }); })()")
        r = await pg.evaluate(f"Store.salvarLoja(-1, {{ nome: 'CD Boa Viagem', cnpj: '{bv['cnpj']}', deposito: true }})")
        check(r['ok'], f'cria o CD com o mesmo CNPJ: {r}')
        cd = await pg.evaluate("Store.lojas().find(l => l.nome === 'CD Boa Viagem')")
        check(cd['deposito'] and cd['cnpj'] == bv['cnpj'] and (cd.get('fiscal') or {}).get('razao') == 'PIZZARIA MATUTA LTDA', 'CD é depósito e herda os dados fiscais da loja')
        check(await pg.evaluate("Store.mesmoCnpj('CD Boa Viagem', 'Boa Viagem')") and not await pg.evaluate("Store.mesmoCnpj('CD Boa Viagem', 'Olinda')"), 'reconhece transferência interna')
        await pg.evaluate("""firebase.firestore().doc('transferencias/ti').set({ numero: 'T-I', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'CD Boa Viagem', destino: 'Boa Viagem', status: 'enviada', recebidos: {}, extras: [],
          itens: [{ chave: 'x', tipo: 'lista', produtoNome: 'Tomate', qtd: 2, unidade: 'kg' }] })""")
        await pg.evaluate("""firebase.firestore().doc('transferencias/te').set({ numero: 'T-E', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'CD Boa Viagem', destino: 'Olinda', status: 'enviada', recebidos: {}, extras: [],
          itens: [{ chave: 'x', tipo: 'lista', produtoNome: 'Tomate', qtd: 2, unidade: 'kg' }] })"""); await pg.wait_for_timeout(300)
        await ir(pg, '#/transf/ti'); body = await pg.inner_text('body')
        check('não precisa de nota fiscal' in body and await pg.locator('[data-a=nfe]').count() == 0, 'CD → Boa Viagem: sem nota')
        await ir(pg, '#/transf/te')
        check(await pg.locator('[data-a=nfe]').count() == 1, 'CD → Olinda: tem nota (CNPJ de Boa Viagem)')
        # ajustes: marcar/desmarcar depósito
        check(await pg.evaluate("Store.ehDeposito('CD Boa Viagem')") and not await pg.evaluate("Store.ehDeposito('Boa Viagem')"), 'só o CD é depósito')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
