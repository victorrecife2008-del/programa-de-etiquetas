import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
NFE = """<?xml version="1.0" encoding="UTF-8"?><nfeProc xmlns="http://www.portalfiscal.inf.br/nfe"><NFe><infNFe Id="NFe26251226135660000173550010000012341000012345" versao="4.00">
<ide><serie>1</serie><nNF>1234</nNF><dhEmi>2026-12-03T10:00:00-03:00</dhEmi></ide>
<emit><CNPJ>26135660000173</CNPJ><xNome>EMPRESA LTDA</xNome><xFant>Boa Viagem</xFant></emit>
<dest><CNPJ>26135660000416</CNPJ><xNome>EMPRESA LTDA FILIAL</xNome></dest>
<det nItem="1"><prod><cProd>001</cProd><cEAN>7891107101621</cEAN><xProd>OLEO SOJA 900ML</xProd><uCom>UN</uCom><qCom>6.0000</qCom></prod></det>
<det nItem="2"><prod><cProd>002</cProd><cEAN>SEM GTIN</cEAN><xProd>FRANGO DESFIADO</xProd><uCom>KG</uCom><qCom>4.5000</qCom></prod></det>
<det nItem="3"><prod><cProd>003</cProd><cEAN>SEM GTIN</cEAN><xProd>BATATA PALHA PACOTE</xProd><uCom>PCT</uCom><qCom>2.0000</qCom></prod></det>
</infNFe></NFe></nfeProc>"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844}, user_agent='Mozilla/5.0 (Linux; Android 14) Mobile Chrome')
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("(() => { const p = Store.produtos().find(x => x.nome === 'Arroz branco'); Store.salvarProduto(Object.assign({}, p, { codigos: ['7891107101621'] })); })()")
        nomes = await pg.evaluate("Store.produtos().map(p=>p.nome)")
        # ---- lista colada
        await pg.click('.nav a:has-text("Transferir")'); await pg.click('[data-a=novaT]'); await pg.click('[data-m=lista]')
        await pg.fill('#ls-txt', "• Frango desfiado 3\n2 kg arroz branco\nMolho de tomate - 5 un\nbatata palha 4\n")
        await pg.click('[data-m=ok]'); await pg.click('[data-m=pick]:has-text("Casa Forte")')
        await pg.get_by_text('Conferir a lista').first.wait_for()
        vinc = await pg.evaluate("[...document.querySelectorAll('[data-vp]')].map(s => s.options[s.selectedIndex].text)")
        qts = await pg.evaluate("[...document.querySelectorAll('[data-vq]')].map(s => s.value)")
        check(vinc[:3] == ['Frango desfiado','Arroz branco','Molho de tomate'] and qts[:3] == ['3','2','5'], f'vincula pelo nome e lê a quantidade: {vinc} {qts}')
        await pg.screenshot(path='test/shots/lista-colada.png')
        await pg.click('[data-m=criar]'); await pg.locator('.toast', has_text='sem produto').wait_for(); check(True, 'não deixa criar com linha sem produto')
        alvo = [n for n in nomes if n not in ('Frango desfiado','Arroz branco','Molho de tomate')][0]
        await pg.select_option('[data-vp="3"]', label=alvo); await pg.wait_for_timeout(200)
        await pg.click('[data-m=criar]'); await pg.get_by_text('Lista colada (4 itens)').first.wait_for()
        t = await pg.evaluate("Store.transferencias()[0]")
        check(t['destino']=='Casa Forte' and len(t['pedido'])==4 and t['pedido'][1]['unidade']=='kg', 'transferência criada com a lista como pedido')
        check(await pg.evaluate("Store.config().apelidos['batata palha']") is not None, 'escolha manual fica guardada')
        await pg.click('[data-a=usarLista]'); await pg.click('[data-m=sim]'); await pg.wait_for_timeout(300)
        t = await pg.evaluate("Store.transferencias()[0]")
        check(len(t['itens'])==4 and t['itens'][0]['qtd']==3, 'lista usada como enviado, sem bipar')
        await pg.screenshot(path='test/shots/transf-lista.png', full_page=True)
        # ---- nota fiscal XML
        pathlib.Path('/tmp/nf.xml').write_text(NFE, encoding='utf-8')
        await pg.click('[aria-label=Voltar]'); await pg.click('[data-a=novaT]')
        await pg.set_input_files('#nf-arq', '/tmp/nf.xml')
        await pg.get_by_text('NF 1234 → Casa Forte').first.wait_for(); check(True, 'destino achado pelo CNPJ da nota')
        vinc = await pg.evaluate("[...document.querySelectorAll('[data-vp]')].map(s => s.options[s.selectedIndex].text)")
        como = await pg.inner_text('.modal')
        check(vinc[0]=='Arroz branco' and 'por código de barras' in como, f'item com GTIN vinculado pelo código de barras: {vinc}')
        check(vinc[1]=='Frango desfiado', 'item sem GTIN vinculado pelo nome')
        check(vinc[2]==alvo, 'nome aprendido na lista reaparece na nota (batata palha)')
        await pg.click('[data-m=criar]'); await pg.get_by_text('Nota fiscal 1234/1').first.wait_for()
        t = await pg.evaluate("Store.transferencias()[0]")
        check(t['nf']['numero']=='1234' and t['origem']=='Boa Viagem' and t['destinoCnpj']=='26.135.660/0004-16' and t['pedido'][1]['qtd']==4.5, 'transferência com número da nota, origem e destino')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
