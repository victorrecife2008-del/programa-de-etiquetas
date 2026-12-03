import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def entrar(ctx, email, senha):
    pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
    await pg.goto(URL); await pg.wait_for_selector('#l-email')
    if email is None: email = await pg.evaluate('FirebaseSync.DONO')
    await pg.fill('#l-email', email); await pg.fill('#l-senha', senha); await pg.click('#f-login button[type=submit]')
    await pg.wait_for_selector('.nav')
    return pg, erros
async def ler(pg, cod):
    await pg.evaluate(f'window.__ler({cod!r})')
    await pg.wait_for_function('window.__lerPendentes() === 0', timeout=10000); await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844}, user_agent='Mozilla/5.0 (Linux; Android 14) Mobile Chrome')
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script(path='test/leitor_mock.js')
        await ctx.add_init_script('window.print = () => window.dispatchEvent(new Event("afterprint"));')
        await ctx.add_init_script('window.__shares = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shares.push({ nome: d.files && d.files[0].name, texto: d.text }); };')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg, erros = await entrar(ctx, None, 'senha-teste')
        # cadastra unidade e código de barras
        await pg.click('.nav a:has-text("Ajustes")'); await pg.fill('#un-nova','Loja Centro'); await pg.click('[data-a=addUn]')
        await pg.get_by_text('Loja Centro ✕').first.wait_for(); check(True, 'unidade cadastrada em Ajustes')
        await pg.click('.nav a:has-text("Produtos")'); await pg.click('.lst-item:has-text("Arroz")')
        await pg.click('[data-a=lerCod]'); await pg.wait_for_selector('#lt-video'); await pg.evaluate("window.__ler('7891234567895')")
        await pg.get_by_text('7891234567895 ✕').first.wait_for(); check(True, 'código de barras lido pela câmera no cadastro do produto')
        await pg.click('[data-a=salvar]'); await pg.get_by_text('Produto salvo').first.wait_for()
        # duas produções (QR com o código do lançamento)
        ids = []
        outro = await pg.evaluate("Store.maisUsados().map(p=>p.nome).find(n => !['Frango desfiado','Arroz branco','Molho de tomate'].includes(n))")
        print('segundo produto:', outro)
        for nome, porc in [('Frango desfiado', '20'), (outro, '10')]:
            await pg.click('.nav a:has-text("Início")'); await pg.click(f'.lst-item:has-text("{nome}")')
            await pg.fill('#qtd','2'); await pg.fill('#porcoes', porc); await pg.fill('#por-etq','5'); await pg.fill('#etq-n','4')
            await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa')
            await pg.click('[data-a=tam][data-v="50x30"]')
            await pg.click('[data-a=imprimir]')
            await pg.wait_for_selector('[data-m=direto]'); await pg.click('[data-m=direto]')
            await pg.get_by_text('As etiquetas saíram certas?').first.wait_for(); await pg.click('[data-m=sim]')
            await pg.get_by_text('registrados no relatório').first.wait_for()
            l = await pg.evaluate(f"(() => {{ const ks = Array.from(window.__store.keys()).filter(k => k.startsWith('lancamentos/')); return ks.map(k => Object.assign({{id: k.split('/')[1]}}, window.__store.get(k))).find(x => x.produtoNome === {nome!r}); }})()")
            ids.append(l)
        check(all(ids), 'produções registradas')
        # QR da etiqueta 50x30 leva o código do lançamento
        qr = await pg.evaluate("(l) => Label.qrTexto(Object.assign({}, l, {validade: new Date(l.validade)}))", ids[0])
        check(qr.endswith('#' + ids[0]['id']), 'QR das etiquetas grandes termina com o código do lançamento')
        # separação
        await pg.click('.nav a:has-text("Transferir")'); await pg.click('[data-a=novaT]'); await pg.click('[data-m=pick]:has-text("Loja Centro")')
        await pg.wait_for_selector('[data-a=camera]')
        await pg.click('[data-a=camera]'); await pg.wait_for_selector('#lt-video')
        for c in ['#' + ids[0]['id'], '#' + ids[0]['id'], '#' + ids[0]['id'], '7891234567895', '7891234567895', 'Frango desfiado\nLote ' + ids[1]['lote'] + '\nVal 01/01/30 10:00']:
            await ler(pg, c)
        msg = await pg.inner_text('#lt-msg')
        check(outro in msg, f'leitor mostra o último item lido: {msg!r}')
        await pg.evaluate("window.__ler('000111222')")
        await pg.get_by_text('Código novo').first.wait_for(); check(True, 'código desconhecido pergunta a qual produto pertence (admin)')
        await pg.select_option('#cd-prod', label='Molho de tomate'); await pg.click('[data-m=vincular]')
        await pg.get_by_text('Código guardado em Molho de tomate').first.wait_for()
        check('000111222' in (await pg.evaluate("Store.produtos().find(p=>p.nome==='Molho de tomate').codigos")), 'código novo guardado no produto')
        # digitado / leitor USB
        await pg.fill('#t-cod', '7891234567895'); await pg.press('#t-cod', 'Enter'); await pg.wait_for_timeout(300)
        t = await pg.evaluate("Store.transferencias()[0]")
        q = {i['produtoNome']: i['qtd'] for i in t['itens']}
        check(q == {'Frango desfiado': 3, 'Arroz branco': 3, outro: 1, 'Molho de tomate': 1}, f'quantidades separadas: {q}')
        await pg.screenshot(path='test/shots/transf-separando.png', full_page=True)
        # planilha
        csvtxt = await pg.evaluate("(() => { const t = Store.transferencias()[0]; return null; })()")
        await pg.click('[data-a=enviar]'); await pg.click('[data-m=sim]'); await pg.get_by_text('A caminho').first.wait_for()
        check(await pg.evaluate("Store.transferencias()[0].status") == 'enviada', 'transferência enviada')
        # destino confere (outro usuário, responsável)
        await pg.evaluate("firebase.firestore().doc('usuarios/u-loja').set({nome:'Bia', email:'bia@loja.com', papel:'responsavel', ativo:true})")
        await pg.evaluate("window.__mockContas && window.__mockContas.add && window.__mockContas.add('bia@loja.com','senha-bia','u-loja')")
        pg2, erros2 = pg, erros
        await pg2.click('[aria-label=Voltar]'); await pg2.click('.lst-item:has-text("Loja Centro")')
        await pg2.click('[data-a=conferir]'); await pg2.wait_for_selector('#lt-video')
        for c in ['#' + ids[0]['id'], '#' + ids[0]['id'], '7891234567895', '7891234567895', '7891234567895', 'Frango desfiado\nLote ' + ids[1]['lote'], '000111222', '000111222', '5550001']:
            await ler(pg2, c)
        await pg2.click('[data-m=ok]')
        await pg2.screenshot(path='test/shots/transf-conferindo.png', full_page=True)
        await pg2.click('[data-a=concluir]'); await pg2.get_by_text('Recebimento com diferença').first.wait_for()
        txt = await pg2.inner_text('.modal')
        check('Frango desfiado (2 de 3)' in txt and 'Molho de tomate (2 de 1)' in txt and 'Arroz branco (3 de 3)' not in txt and 'Código 5550001 (1)' in txt, f'aponta falta, sobra e item fora da lista: {txt!r}')
        await pg2.click('[data-m=sim]'); await pg2.get_by_text('Recebida com diferença').first.wait_for()
        t = await pg2.evaluate("Store.transferencias()[0]")
        check(t['status']=='divergente' and t['recebidoPor'], 'recebimento concluído com diferença e quem recebeu')
        csv = await pg2.evaluate("(() => { let out=''; const orig = window.Blob; return null; })()")
        await pg2.click('[data-a=wpp]'); await pg2.wait_for_timeout(300)
        sh = await pg2.evaluate('window.__shares')
        check(len(sh)==1 and sh[0]['nome'].endswith('.csv') and 'Transferência' in sh[0]['texto'] and 'recebido 2' in sh[0]['texto'], f'Enviar pelo WhatsApp abre o compartilhar com planilha e resumo: {sh}')
        await pg2.click('[aria-label=Voltar]'); await pg2.wait_for_selector('.nav')
        await pg2.click('.nav a:has-text("Relatório")'); await pg2.click('[data-a=wpp]'); await pg2.wait_for_timeout(1500)
        sh = await pg2.evaluate('window.__shares')
        check(len(sh)==2 and sh[1]['nome'].endswith('.pdf') and 'Produção de' in sh[1]['texto'], 'relatório do dia vai pelo WhatsApp em PDF com resumo')
        await pg2.click('.nav a:has-text("Transferir")'); await pg2.get_by_text('Recebidas (últimos 60 dias)').first.wait_for(); check(True, 'fica no histórico')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
