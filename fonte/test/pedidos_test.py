import asyncio, pathlib, sys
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
        await pg.wait_for_timeout(300); _b = await pg.inner_text('body')
        check('Pedidos da semana' in _b, 'Início mostra Pedidos da semana')
        await pg.click('.nav a:has-text("Pedidos")'); await pg.wait_for_timeout(200)
        check('Nenhum pedido' in await pg.inner_text('body'), 'semana vazia')
        check(await pg.locator('.nav a[aria-current=page]:has-text("Pedidos")').count()==1, 'aba Pedidos no menu')
        await pg.screenshot(path='test/shots/pedidos-aba.png')
        await pg.select_option('#loja-ativa', 'Casa Forte'); await pg.wait_for_timeout(200)  # multiloja: o pedido é da loja em uso
        await pg.click('a[href="#/pedidos/novo"]'); await pg.wait_for_timeout(200)
        await pg.fill('#pd-forn', 'Ceasa Hortifrúti'); await pg.select_option('#pd-loja', 'Casa Forte'); await pg.fill('#pd-num', '4521'); await pg.fill('#pd-obs', 'Verduras'); await pg.fill('#pd-prazo', '28/35 dias'); await pg.wait_for_timeout(100)
        check('Vence ' in await pg.inner_text('#pd-venc'), 'prazo mostra os vencimentos no cadastro')
        await pg.set_input_files('#pd-arq', ['test/fix/romaneio.pdf', 'test/fix/foto.jpg']); await pg.wait_for_timeout(1500)
        body = await pg.inner_text('body')
        check('romaneio.pdf' in body and 'foto.jpg' in body and 'Ceasa' in await pg.input_value('#pd-forn'), 'anexos entram e campos ficam')
        await pg.click('[data-a=salvar]'); await pg.wait_for_timeout(800)
        peds = await pg.evaluate("Store.pedidos()")
        check(len(peds)==1 and peds[0]['loja']=='Casa Forte' and len(peds[0]['anexos'])==2, 'pedido salvo com 2 anexos')
        check(peds[0].get('prazo')=='28/35 dias' and 'Prazo 28/35 dias · vence' in await pg.inner_text('body'), 'prazo salvo e mostrado na lista')
        pdf = [a for a in peds[0]['anexos'] if a['tipo']=='application/pdf'][0]
        foto = [a for a in peds[0]['anexos'] if a['tipo']=='image/jpeg'][0]
        check(pdf['partes']>=2, f'PDF grande cortado em {pdf["partes"]} partes')
        n = await pg.evaluate("Array.from(__store.keys()).filter(k => k.includes('anexos/')).length")
        check(n == pdf['partes'] + foto['partes'], f'partes gravadas no banco ({n})')
        tam = await pg.evaluate(f"Store.lerAnexo({{id:'{pdf['id']}', partes:{pdf['partes']}, tipo:'application/pdf'}}).then(u => atob(u.split(',')[1]).length)")
        check(tam == pathlib.Path('test/fix/romaneio.pdf').stat().st_size, f'PDF volta inteiro ({tam} bytes)')
        body = await pg.inner_text('body')
        check('Ceasa Hortifrúti' in body and '1 a receber' in body, 'lista da semana mostra o pedido')
        await pg.screenshot(path='test/shots/pedidos-lista.png', full_page=True)
        check('1 pedido ainda não entregue' in await pg.inner_text('body'), 'aviso de pendentes na lista')
        await pg.click('[data-a=wppPend]'); ab = await pg.evaluate('window.__abertos')
        import urllib.parse
        check(ab and 'wa.me' in ab[-1] and 'Ceasa' in urllib.parse.unquote(ab[-1]) and 'entregues (1)' in urllib.parse.unquote(ab[-1]), 'WhatsApp com os não entregues')
        # conferir pela marca ✓
        await pg.click('[data-a=receber]'); await pg.wait_for_timeout(200)
        check(await pg.input_value('#rc-nome') != '', 'quem recebeu vem preenchido')
        await pg.fill('#rc-nome', 'Maria'); await pg.click('[data-m=ok]'); await pg.wait_for_timeout(300)
        p0 = await pg.evaluate("Store.pedidos()[0]")
        check(p0['status']=='recebido' and p0['recebidoPor']=='Maria' and p0['recebidoEm'], 'recebido por Maria com hora')
        body = await pg.inner_text('body')
        check(await pg.locator('[data-a=receber]').count()==0 and 'Conferidos · 1' in body, f'conferido sai da aba A receber')
        await pg.click('[data-a=pedAba][data-v=conf]'); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check('Pedidos conferidos' in body and 'Recebido por Maria' in body and 'Ceasa' in body, 'aba Conferidos mostra o pedido e quem recebeu')
        await pg.screenshot(path='test/shots/pedidos-recebido.png', full_page=True)
        # detalhe, abrir foto
        await pg.click('a.card[href^="#/pedidos/"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=abrir][data-i="1"]'); await pg.wait_for_timeout(1200)
        check(await pg.locator('.modal-fundo img').count()==1, 'foto do romaneio abre na tela')
        await pg.screenshot(path='test/shots/pedido-foto.png')
        await pg.click('[data-m=ok]')
        # desfazer
        await pg.click('[data-a=receber]'); await pg.click('[data-m=desfazer]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("Store.pedidos()[0].status")=='aguardando', 'desfazer conferência')
        # com problema exige observação
        await pg.click('[data-a=receber]'); await pg.click('[data-m=st][data-v=problema]'); await pg.click('[data-m=ok]'); await pg.wait_for_timeout(200)
        check(await pg.evaluate("Store.pedidos()[0].status")=='aguardando', 'problema sem observação não salva')
        await pg.fill('#rc-obs', 'Faltou 1 caixa'); await pg.click('[data-m=ok]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("Store.pedidos()[0].status")=='problema', 'recebido com problema')
        # editar: remover a foto
        await pg.click('a:has-text("Editar")'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=tirarAnx] >> nth=1'); await pg.click('[data-a=salvar]'); await pg.wait_for_timeout(400)
        n2 = await pg.evaluate("Array.from(__store.keys()).filter(k => k.includes('anexos/') && __store.get(k)).length")
        check(len(await pg.evaluate("Store.pedidos()[0].anexos"))==1 and n2 == pdf['partes'], f'remover anexo apaga as partes ({n2})')
        # semana seguinte vazia
        await pg.click('a[href="#/pedidos"]'); await pg.click('[data-a=pedAba][data-v=rec]'); await pg.click('[data-a=sem][data-v="1"]'); await pg.wait_for_timeout(200)
        check('Próxima semana' in await pg.inner_text('body') and 'Nenhum pedido' in await pg.inner_text('body'), 'navega entre semanas')
        # apagar
        await pg.click('[data-a=sem][data-v="-1"]'); await pg.click('[data-a=pedAba][data-v=conf]'); await pg.click('a.card[href^="#/pedidos/"]'); await pg.click('[data-a=apagar]'); await pg.click('[data-m=sim]'); await pg.wait_for_timeout(300)
        n3 = await pg.evaluate("Array.from(__store.keys()).filter(k => k.includes('anexos/') && __store.get(k)).length")
        check(await pg.evaluate("Store.pedidos().length")==0 and n3==0, 'apagar pedido apaga o romaneio')
        # Ajustes: aviso semanal
        await pg.click('.nav a:has-text("Ajustes")'); await pg.wait_for_timeout(200)
        check('Aviso de pedidos não entregues' in await pg.inner_text('body'), 'Ajustes mostra o aviso semanal')
        await pg.select_option('#av-hora', '18'); await pg.wait_for_timeout(200)
        check(await pg.evaluate("Store.config().avisoPedidos.hora")==18 and await pg.evaluate("Store.config().avisoPedidos.dia")==5, 'sexta às 18h salvo')
        await pg.click('[data-a=avPedAgora]'); await pg.wait_for_timeout(200)
        check(await pg.evaluate("!!Store.config().avisoPedidos.pedidoEnvio"), 'pedido de envio agora')
        await pg.locator('#av-hora').scroll_into_view_if_needed(); await pg.screenshot(path='test/shots/aviso-pedidos.png')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
