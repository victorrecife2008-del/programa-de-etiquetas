import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def entrar(pg, email, senha):
    await pg.goto(URL); await pg.wait_for_selector('#l-email')
    await pg.fill('#l-email', email); await pg.fill('#l-senha', senha); await pg.click('#f-login button[type=submit]')
    await pg.wait_for_timeout(2500)
async def sair(pg):
    await pg.evaluate("FirebaseSync.sair()"); await pg.wait_for_timeout(800)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("try { localStorage.setItem('fiscalAuto', 'v2'); } catch (e) {}")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        dono = 'victorrecife2008@gmail.com'
        await entrar(pg, dono, 'senha-teste'); await pg.wait_for_selector('.nav')
        await pg.evaluate("""() => { const em = new Date(2026, 10, 1, 9).toISOString(), L = 'Boa Viagem';
          const it = (n, g, q) => ({ em, nome: n, grupo: g, motivo: 'Ajuste', qtd: q, unidade: 'UN' });
          Store.importarMovimentos(L, [it('CALABRESA PORÇÃO', 'PORÇÕES', 50), it('BACON PORÇÃO', 'PORÇÕES', 40), it('FRANGO PORÇÃO', 'PORÇÕES', 30), it('CARNE DE SOL PORÇÃO', 'PORÇÕES', 20),
            it('COCA COLA LATA', 'BEBIDAS', 100), it('GUARANA 1L', 'BEBIDAS', 12), it('AGUA MINERAL', 'BEBIDAS', 24), it('TOMATE', 'HORTIFRUTI', 5)], {});
          const c = JSON.parse(localStorage.getItem('__mockusers') || '{"victorrecife2008@gmail.com":{"senha":"senha-teste","uid":"uid-dono"}}'); c['pedro@x.com'] = { senha: 'senha-p', uid: 'u-pedro' }; c['ana@x.com'] = { senha: 'senha-a', uid: 'u-ana' }; localStorage.setItem('__mockusers', JSON.stringify(c));
          return Promise.all([firebase.firestore().doc('usuarios/u-pedro').set({ nome: 'Pedro estoque', email: 'pedro@x.com', papel: 'responsavel', ativo: true, loja: 'Boa Viagem', lojas: ['Boa Viagem'] }),
            firebase.firestore().doc('usuarios/u-ana').set({ nome: 'Ana', email: 'ana@x.com', papel: 'responsavel', ativo: true, loja: 'Boa Viagem', lojas: ['Boa Viagem'] })]); }""")
        await pg.wait_for_timeout(500)
        itens = await pg.evaluate("Store.itensContagemDia('Boa Viagem').map(i => [i.id, i.grupo])")
        print(itens)
        check(len(itens) == 5 and sum(1 for i in itens if i[1] == 'Porções') == 3 and sum(1 for i in itens if i[1] == 'Bebidas') == 2, 'sorteia 3 porções e 2 bebidas')
        check(itens == await pg.evaluate("Store.itensContagemDia('Boa Viagem').map(i => [i.id, i.grupo])"), 'o sorteio do dia é sempre o mesmo')
        # admin pode fazer a contagem de outra loja pelo relatório
        await pg.evaluate("Store.importarMovimentos('Casa Forte', [{ em: new Date(2026, 10, 1, 9).toISOString(), nome: 'BACON PORÇÃO', grupo: 'PORÇÕES', motivo: 'Ajuste', qtd: 9, unidade: 'UN' }, { em: new Date(2026, 10, 1, 9).toISOString(), nome: 'COCA COLA LATA', grupo: 'BEBIDAS', motivo: 'Ajuste', qtd: 9, unidade: 'UN' }], {})")
        await pg.wait_for_timeout(300)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/contagens'; document.body.appendChild(a); a.click(); a.remove(); })()"); await pg.wait_for_timeout(300)
        await pg.click('[data-a=cdL][data-v="Casa Forte"]'); await pg.wait_for_timeout(200)
        await pg.click('a:has-text("Fazer a contagem de Casa Forte agora")'); await pg.wait_for_selector('[data-cd]')
        for el in await pg.query_selector_all('[data-cd]'): await el.fill('9')
        await pg.click('[data-a=cdSalvar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!!Store.contagemDoDia('Casa Forte')") and 'Casa Forte ✓' in await pg.inner_text('body'), 'admin faz a contagem pelo relatório')
        await sair(pg)
        # Ana (sem "estoque" no nome): travada
        await entrar(pg, 'ana@x.com', 'senha-a')
        t = await pg.inner_text('body')
        check('Aguardando a contagem do dia' in t and await pg.locator('.nav a').count() == 0, 'outros responsáveis ficam travados')
        await sair(pg)
        # Pedro estoque: conta
        await entrar(pg, 'pedro@x.com', 'senha-p')
        await pg.wait_for_selector('text=Contagem do dia')
        t = await pg.inner_text('body')
        check('saldo' not in t.lower() and '50' not in t, 'contagem às cegas (não mostra o saldo)')
        await pg.screenshot(path='test/shots/contagem-dia.png', full_page=True)
        await pg.click('[data-a=cdSalvar]'); await pg.wait_for_timeout(200)
        check(await pg.locator('.modal').count() == 0, 'não confirma sem contar todos')
        vals = {}
        for k, (iid, g) in enumerate(itens):
            v = 7 if k == 0 else None
            sist = await pg.evaluate(f"Store.estoqueRel('Boa Viagem').itens.find(i => i.id === '{iid}').atual")
            v = 7 if k == 0 else sist
            vals[iid] = v
            await pg.fill(f'[data-cd="{iid}"]', str(v))
        await pg.click('[data-a=cdSalvar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(800)
        check(await pg.locator('.nav a').count() > 0, 'depois de contar, o app libera')
        c = await pg.evaluate("Store.contagemDoDia('Boa Viagem')")
        check(c and c['por'] == 'Pedro estoque' and len(c['itens']) == 5 and sum(1 for x in c['itens'] if x['dif']) == 1, 'contagem registrada com a diferença')
        a0 = await pg.evaluate(f"Store.estoqueRel('Boa Viagem').itens.find(i => i.id === '{itens[0][0]}').atual")
        check(a0 == 7, 'saldo ajustado para o contado')
        await sair(pg)
        await entrar(pg, 'ana@x.com', 'senha-a')
        check(await pg.locator('.nav a').count() > 0, 'Ana liberada depois da contagem')
        await sair(pg)
        await entrar(pg, dono, 'senha-teste'); await pg.wait_for_selector('.nav')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/contagens'; document.body.appendChild(a); a.click(); a.remove(); })()"); await pg.wait_for_timeout(400)
        t = await pg.inner_text('body')
        check('Pedro estoque' in t and '1 item com diferença' in t, 'admin vê o relatório')
        await pg.screenshot(path='test/shots/contagens-admin.png', full_page=True)
        # contagem individual (vale a partir de 15/12; aqui ligamos para hoje)
        check(await pg.evaluate("!Store.contagemPessoalAtiva('2026-12-15') && !Store.contagemPessoalAtiva('2027-01-10')"), 'contagem individual desligada (só o responsável do estoque conta)')
        await pg.evaluate("(() => { Store.config().contagemDiaria = { pessoal: { desde: Store.diaKey(new Date()), n: 3 } }; return Store.salvarConfig(); })()"); await pg.wait_for_timeout(300)
        await sair(pg)
        await entrar(pg, 'ana@x.com', 'senha-a'); await pg.wait_for_timeout(600)
        t = await pg.inner_text('body')
        ia = await pg.evaluate("Store.itensContagemPessoa('Boa Viagem', 'u-ana').map(i => i.id)")
        check('Contagem do dia' in t and 'para você' in t and await pg.locator('.nav a').count() == 0 and len(ia) == 3, 'Ana travada até contar 3 itens dela')
        check(ia != await pg.evaluate("Store.itensContagemPessoa('Boa Viagem', 'u-pedro').map(i => i.id)"), 'cada pessoa tem o seu sorteio')
        for iid in ia: await pg.fill(f'[data-cd="{iid}"]', '2')
        await pg.click('[data-a=cdSalvar]'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(800)
        check(await pg.locator('.nav a').count() > 0 and await pg.evaluate("!!Store.contagemPessoa('Boa Viagem', 'u-ana')"), 'Ana liberada depois de contar os 3')
        await sair(pg)
        await entrar(pg, dono, 'senha-teste'); await pg.wait_for_selector('.nav')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/contagens'; document.body.appendChild(a); a.click(); a.remove(); })()"); await pg.wait_for_timeout(400)
        check('Ana · individual' in await pg.inner_text('body'), 'admin vê a contagem individual no relatório')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
