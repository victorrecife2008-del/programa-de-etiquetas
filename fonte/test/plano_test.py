import asyncio, pathlib, sys, datetime
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def entrar(pg, email, senha):
    await pg.goto(URL); await pg.wait_for_selector('#l-email')
    await pg.fill('#l-email', email); await pg.fill('#l-senha', senha); await pg.click('#f-login button[type=submit]')
    await pg.wait_for_timeout(2000)
async def sair(pg):
    await pg.evaluate("FirebaseSync.sair()"); await pg.wait_for_timeout(600)
hoje = datetime.date.today()
def d(n): return (hoje + datetime.timedelta(days=n)).isoformat()
async def plano(pg, venc):
    await pg.evaluate("v => firebase.firestore().doc('config/assinatura').set({ ativo: true, ambiente: 'sandbox', valor: 200, ciclo: 'mensal', carenciaDias: 5, pendente: v ? { valor: 200, vencimento: v, link: 'https://sandbox.asaas.com/i/teste', status: 'PENDING' } : null, ultimoPagamento: { valor: 200, vencimento: '2026-11-14', pagoEm: '2026-11-13' } })", venc)
    await pg.wait_for_timeout(300)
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
        check(await pg.evaluate("Store.situacaoPlano().nivel") == 'livre' and 'Plano do app' not in await pg.inner_text('body'), 'sem assinatura: nada muda')
        await pg.evaluate("""() => { const c = JSON.parse(localStorage.getItem('__mockusers') || '{"victorrecife2008@gmail.com":{"senha":"senha-teste","uid":"uid-dono"}}');
          c['adm@x.com'] = { senha: 'senha-adm', uid: 'u-adm' }; c['ana@x.com'] = { senha: 'senha-a', uid: 'u-ana' }; localStorage.setItem('__mockusers', JSON.stringify(c));
          return Promise.all([firebase.firestore().doc('usuarios/u-adm').set({ nome: 'Gerente', email: 'adm@x.com', papel: 'admin', ativo: true, loja: 'Boa Viagem' }),
            firebase.firestore().doc('usuarios/u-ana').set({ nome: 'Ana', email: 'ana@x.com', papel: 'responsavel', ativo: true, loja: 'Boa Viagem', lojas: ['Boa Viagem'] })]); }""")
        await plano(pg, d(3))
        t = await pg.inner_text('body')
        await pg.screenshot(path='test/shots/plano-aviso.png')
        check('Plano do app: R$ 200,00 vence' in t and await pg.locator('.aviso a:has-text("Pagar")').count() == 1, 'admin vê o aviso de vencimento com Pagar')
        await pg.click('.nav a:has-text("Ajustes")'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('body')
        check('R$ 200,00 por mês' in t and 'Fatura aberta' in t and 'TESTE' in t, 'Ajustes mostra o plano')
        await pg.screenshot(path='test/shots/plano-ajustes.png')
        await sair(pg)
        await entrar(pg, 'ana@x.com', 'senha-a')
        check('Plano do app' not in await pg.inner_text('body'), 'responsável não vê o aviso antes de vencer')
        await sair(pg)
        await entrar(pg, dono, 'senha-teste'); await plano(pg, d(-2)); await sair(pg)
        await entrar(pg, 'ana@x.com', 'senha-a')
        t = await pg.inner_text('body')
        await pg.screenshot(path='test/shots/plano-atraso.png')
        check('em atraso' in t and 'trava em 4 dias' in t and await pg.locator('.nav a').count() > 0, 'atrasado: todos veem o aviso, app ainda funciona')
        await sair(pg)
        await entrar(pg, dono, 'senha-teste'); await plano(pg, d(-6)); await sair(pg)
        await entrar(pg, 'ana@x.com', 'senha-a')
        t = await pg.inner_text('body')
        check('Plano do app em atraso' in t and await pg.locator('.nav a').count() == 0 and 'Avise um administrador' in t, 'depois da carência: responsável travado')
        await sair(pg)
        await entrar(pg, 'adm@x.com', 'senha-adm')
        t = await pg.inner_text('body')
        check('Plano do app em atraso' in t and await pg.locator('a:has-text("Pagar agora")').count() == 1, 'admin travado com o botão de pagar')
        await pg.screenshot(path='test/shots/plano-bloqueado.png')
        await sair(pg)
        await entrar(pg, dono, 'senha-teste')
        check(await pg.locator('.nav a').count() > 0, 'quem criou o app nunca trava')
        await plano(pg, None); await sair(pg)
        await entrar(pg, 'ana@x.com', 'senha-a')
        check(await pg.locator('.nav a').count() > 0 and 'atraso' not in await pg.inner_text('body'), 'pagou: libera sozinho')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
