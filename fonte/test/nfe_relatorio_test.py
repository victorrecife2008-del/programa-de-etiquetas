import asyncio, pathlib, sys, urllib.parse
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("window.__abertos = []; window.open = (u) => { window.__abertos.push(u); return {}; };")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("""(() => { const agora = new Date().toISOString(), dia = Store.diaKey(new Date());
          const base = { dia, criadoEm: agora, origem: 'Boa Viagem', destino: 'Casa Forte', status: 'enviada', itens: [], recebidos: {}, extras: [] };
          const mk = (id, num, nfe) => firebase.firestore().doc('transferencias/' + id).set(Object.assign({}, base, { numero: num, nfe }));
          mk('a', 'T-1', { status: 'autorizado', ambiente: 'homologacao', numero: '15', serie: '1', chave: '26261226135660000173550010000000151000000150', danfe: 'https://x/danfe15.pdf', xml: 'https://x/15.xml', total: 125.5, autorizadoEm: agora });
          mk('b', 'T-2', { status: 'autorizado', ambiente: 'homologacao', numero: '16', serie: '1', chave: '2626', danfe: 'https://x/danfe16.pdf', xml: 'https://x/16.xml', total: 74.5, autorizadoEm: agora });
          mk('c', 'T-3', { status: 'erro', ambiente: 'homologacao', mensagem: 'Rejeição 778: NCM inexistente', total: 10, pedidoEm: agora });
          mk('d', 'T-4', { status: 'autorizado', ambiente: 'producao', numero: '1', serie: '1', chave: '99', danfe: 'https://x/prod.pdf', total: 999, autorizadoEm: agora });
          mk('e', 'T-5', null); })()""")
        await pg.wait_for_timeout(300)
        await pg.click('.nav a:has-text("Transferir")'); await pg.wait_for_timeout(200)
        check('Notas fiscais emitidas · 4 · 1 recusada(s)' in await pg.inner_text('body'), 'botão Notas fiscais no hub')
        await pg.click('a[href="#/transf/notas"]'); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check('NF-e nº 15' in body and 'NF-e nº 16' in body and 'Rejeição 778' in body and 'NF-e nº 1 ' not in body, 'lista notas de teste (sem as de produção)')
        check('R$ 200,00' in body, 'valor das autorizadas soma 125,50 + 74,50')
        check(await pg.locator('a:has-text("Reimprimir DANFE")').count()==2, 'botão Reimprimir DANFE em cada autorizada')
        href = await pg.get_attribute('a:has-text("Reimprimir DANFE") >> nth=0', 'href')
        check(href.startswith('https://x/danfe'), 'link da DANFE')
        await pg.screenshot(path='test/shots/nfe-relatorio.png', full_page=True)
        await pg.click('[data-a=nfSit][data-v=erro]'); await pg.wait_for_timeout(200)
        body = await pg.inner_text('body')
        check('Rejeição 778' in body and 'NF-e nº 15' not in body, 'filtro só recusadas')
        await pg.click('[data-a=nfSit][data-v=erro]'); await pg.click('[data-a=nfAmbV][data-v=producao]'); await pg.wait_for_timeout(200)
        body = await pg.inner_text('body')
        check('NF-e nº 1' in body and 'R$ 999,00' in body and 'NF-e nº 15' not in body, 'notas de verdade separadas')
        await pg.click('[data-a=nfWpp]'); ab = await pg.evaluate('window.__abertos')
        check(ab and 'prod.pdf' in urllib.parse.unquote(ab[-1]), 'DANFE pelo WhatsApp')
        async with pg.expect_download() as dl: await pg.click('[data-a=nfPlanilha]')
        d = await dl.value; txt = pathlib.Path(await d.path()).read_text(encoding='utf-8-sig')
        check('NF-e' in txt.splitlines()[0] and '999,00' in txt, f'planilha do relatório ({d.suggested_filename})')
        await pg.click('[data-a=nfLoja][data-v="Olinda"]'); await pg.wait_for_timeout(200)
        check('Nenhuma nota nesse filtro' in await pg.inner_text('body'), 'filtro por loja')
        # cancelar a nota 15
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/a'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        await pg.click('[data-a=nfeCancelar]'); await pg.fill('#nc-just', 'errado'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(200)
        check('pelo menos 15 letras' in await pg.inner_text('.modal'), 'exige motivo com 15 letras')
        await pg.fill('#nc-just', 'Nota emitida com quantidade errada'); await pg.click('.modal [data-m=sim]'); await pg.wait_for_timeout(400)
        n = await pg.evaluate("Store.transferencia('a').nfe")
        check(n['status']=='cancelando' and n['cancelar']['justificativa']=='Nota emitida com quantidade errada', 'pedido de cancelamento gravado para o robô')
        await pg.evaluate("(() => { const t = Store.transferencia('a'); const c = Object.assign({}, t, { nfe: Object.assign({}, t.nfe, { status: 'cancelado', canceladoEm: new Date().toISOString(), xmlCancelamento: 'https://x/canc.xml' }) }); delete c.id; firebase.firestore().doc('transferencias/a').set(c); })()"); await pg.wait_for_timeout(500)
        body = await pg.inner_text('body')
        check('Cancelada' in body and 'Motivo: Nota emitida' in body and await pg.locator('a:has-text("XML do cancelamento")').count()==1, 'mostra a nota cancelada')
        check(await pg.locator('[data-a=nfe]:has-text("Emitir nova nota")').count()==1, 'oferece emitir nova nota')
        await pg.screenshot(path='test/shots/nfe-cancelada.png', full_page=True)
        await pg.evaluate("(() => { const t = Store.transferencia('b'); const c = Object.assign({}, t, { nfe: Object.assign({}, t.nfe, { autorizadoEm: new Date(Date.now() - 25 * 3600e3).toISOString() }) }); delete c.id; firebase.firestore().doc('transferencias/b').set(c); })()"); await pg.wait_for_timeout(500)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/b'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(400)
        check(await pg.locator('[data-a=nfeCancelar]').count()==0 and 'prazo de 24 h' in await pg.inner_text('body'), 'depois de 24 h não oferece cancelar')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
