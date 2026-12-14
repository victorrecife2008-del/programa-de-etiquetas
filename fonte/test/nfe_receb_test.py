import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
SEMEAR = """(() => { const agora = new Date().toISOString(), dia = Store.diaKey(new Date()), db = firebase.firestore();
  db.doc('transferencias/T-NF').set({ numero: 'T-NF', dia, criadoEm: agora, enviadaEm: agora, origem: 'Boa Viagem', destino: 'Casa Forte', status: 'enviada', recebidos: {}, extras: [],
    itens: [{ chave: 'k1', produtoId: '', produtoNome: 'Arroz branco', tipo: 'lista', unidade: 'kg', qtd: 2 }] });
  db.doc('usuarios/uid-bia').set({ nome: 'Bia', email: 'bia@loja.com', papel: 'responsavel', ativo: true, loja: 'Casa Forte' });
  const c = JSON.parse(localStorage.getItem('__mockusers') || '{"victorrecife2008@gmail.com":{"senha":"senha-teste","uid":"uid-dono"}}'); c['bia@loja.com'] = { senha: 'senha-bia', uid: 'uid-bia' }; localStorage.setItem('__mockusers', JSON.stringify(c)); })()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("localStorage.setItem('fiscalAuto','v2')")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.evaluate(SEMEAR); await pg.wait_for_timeout(400)
        await pg.evaluate("location.hash = '#/transf/T-NF'"); await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/T-NF'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(400)
        check(await pg.locator('[data-a=nfe]').count() == 1, 'admin pode emitir antes da conferência')
        # admin tira de Bia o acesso a Pedidos e à NF-e
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/equipe'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        await pg.click('[data-a=editarUsuario][data-id=uid-bia]'); await pg.wait_for_timeout(200)
        check(await pg.locator('.modal [data-m=acesso]').count() == 9, 'equipe mostra o que cada responsável pode acessar')
        await pg.click('.modal [data-m=acesso][data-v=pedidos]'); await pg.click('.modal [data-m=acesso][data-v=nfe]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='test/shots/acessos.png')
        await pg.click('.modal [data-m=fechar]'); await pg.wait_for_timeout(200)
        check('Sem acesso a: Pedidos, Emitir NF-e' in await pg.inner_text('body'), 'lista da equipe mostra o que está bloqueado')
        await pg.evaluate('FirebaseSync.sair()'); await pg.wait_for_timeout(300)
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', 'bia@loja.com'); await pg.fill('#l-senha','senha-bia'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(500)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/T-NF'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(400)
        check('T-NF' in await pg.inner_text('body') or 'Arroz' in await pg.inner_text('body'), 'responsável abre a transferência')
        check(await pg.locator('[data-a=nfe]').count() == 0, 'responsável NÃO emite antes de conferir')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/pedidos'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        check('Você não tem acesso a Pedidos' in await pg.inner_text('body'), 'abrir Pedidos direto mostra Sem acesso')
        check(await pg.locator('.nav a:has-text("Pedidos")').count() == 0 and await pg.locator('.nav a:has-text("Transferir")').count() == 1, 'Pedidos some do menu de Bia')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/T-NF'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/nfe/T-NF'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(400)
        check(await pg.locator('[data-a=emitir]').count() == 0, 'tela da NF-e bloqueada antes de conferir')
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/T-NF'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        await pg.click('[data-a=conferir]'); await pg.wait_for_timeout(400)
        check(bool(await pg.evaluate("Store.transferencia('T-NF').confIniciadaEm")), 'guarda que a conferência começou')
        check(await pg.locator('[data-a=nfe]').count() == 0, 'sem o acesso à NF-e, nem depois de conferir aparece')
        await pg.screenshot(path='test/shots/nfe-receb.png', full_page=True)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
