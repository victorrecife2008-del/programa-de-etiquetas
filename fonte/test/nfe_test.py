import asyncio, pathlib, sys, json
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script("window.__abertos = []; window.open = (u) => { window.__abertos.push(u); return null; };")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        prod = await pg.evaluate("Store.produtos()[0].id")
        nome = await pg.evaluate("Store.produtos()[0].nome")
        await pg.evaluate(f"""firebase.firestore().doc('transferencias/tx1').set({{ numero: 'T061226-01', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'Boa Viagem', destino: 'Casa Forte',
            origemCnpj: '26.135.660/0001-73', destinoCnpj: '26.135.660/0004-16', status: 'enviada', recebidos: {{}}, extras: [],
            itens: [ {{ chave: 'L:a', tipo: 'etiqueta', produtoId: '{prod}', produtoNome: '{nome}', lote: 'L1', validade: new Date().toISOString(), qtd: 3 }},
                     {{ chave: 'L:b', tipo: 'etiqueta', produtoId: '{prod}', produtoNome: '{nome}', lote: 'L2', validade: new Date().toISOString(), qtd: 2 }},
                     {{ chave: 'X', tipo: 'lista', produtoId: '', produtoNome: 'Óleo de soja', unidade: 'L', qtd: 4 }} ] }})""")
        await pg.wait_for_timeout(300)
        # Ajustes: seção de nota fiscal
        await pg.click('.nav a:has-text("Ajustes")')
        txt = await pg.inner_text('body')
        check('Nota fiscal (NF-e de transferência)' in txt, 'Ajustes mostra a seção de nota fiscal')
        # preencher dados fiscais das duas lojas
        for i, (razao, ie) in enumerate([('BOA VIAGEM REFEICOES LTDA', '123456789'), ('BOA VIAGEM REFEICOES LTDA', '987654321')]):
            await pg.click(f'[data-a=fiscalLoja][data-i="{i}"]')
            for k, v in [('razao', razao), ('ie', ie), ('logradouro', 'Rua A'), ('numero', '10'), ('bairro', 'Boa Viagem'), ('municipio', 'Recife'), ('uf', 'pe'), ('cep', '51020-000')]:
                await pg.fill('#fl-'+k, v)
            await pg.click('[data-m=ok]'); await pg.wait_for_timeout(200)
        f0 = await pg.evaluate("Store.lojas()[0].fiscal")
        check(f0 and f0['uf']=='PE' and f0['cep']=='51020000', f'loja salva com UF/CEP normalizados {f0}')
        await pg.click('summary:has-text("Códigos fiscais")'); await pg.fill('#nf-icmsCst', '400'); await pg.dispatch_event('#nf-icmsCst', 'change')
        check(await pg.evaluate("Store.config().nfe.icmsCst")=='400', 'ajuste fiscal salvo')
        # transferência: botão Emitir
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/tx1'; document.body.appendChild(a); a.click(); a.remove(); })()"); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('[data-a=nfe]').click()"); await pg.wait_for_timeout(300)
        body = await pg.inner_text('body')
        check('Modo teste' in body and 'Falta para emitir' in body, 'tela da nota em teste e aponta o que falta')
        check(await pg.locator('[data-a=emitir][disabled]').count()==1, 'botão desabilitado com faltas')
        n_cards = await pg.locator('[data-nf=ncm]').count()
        check(n_cards == 2, f'agrupa itens por produto (2 linhas, achou {n_cards})')
        for i in range(n_cards):
            await pg.fill(f'[data-nf=ncm][data-i="{i}"]', '1602.32.00'); await pg.dispatch_event(f'[data-nf=ncm][data-i="{i}"]', 'change'); await pg.wait_for_timeout(100)
            await pg.fill(f'[data-nf=valor][data-i="{i}"]', '12,50'); await pg.dispatch_event(f'[data-nf=valor][data-i="{i}"]', 'change'); await pg.wait_for_timeout(100)
        await pg.screenshot(path='test/shots/nfe-conferir.png', full_page=True)
        check(await pg.locator('[data-a=emitir]:not([disabled])').count()==1, 'tudo preenchido libera Emitir')
        await pg.click('[data-a=emitir]'); await pg.wait_for_timeout(500)
        t = await pg.evaluate("Store.transferencia('tx1')")
        n = t.get('nfe') or {}
        check(n.get('status')=='pedido' and n.get('ambiente')=='homologacao', f'grava pedido de emissão {n.get("status")}')
        nota = json.loads(n.get('json') or '{}')
        it = nota.get('items', [])
        check(len(it)==2 and it[0]['quantidade_comercial']==5 and it[0]['cfop']=='5151' and it[0]['codigo_ncm']=='16023200', f'itens: etiqueta soma 5, CFOP 5151, NCM limpo {it[:1]}')
        check(it[1]['cfop']=='5152' and it[1]['unidade_comercial']=='L', 'item da lista: CFOP 5152 e unidade L')
        check(nota['valor_total']==round(5*12.5+4*12.5,2) and nota['cnpj_emitente']=='26135660000173' and nota['cnpj_destinatario']=='26135660000416', 'totais e CNPJs')
        check('HOMOLOGACAO' in nota['nome_destinatario'] and nota['local_destino']==1 and nota['inscricao_estadual_destinatario']=='987654321', 'regras de homologação, destino interno, IE')
        check(nota.get('formas_pagamento')==[{'forma_pagamento':'90','valor_pagamento':0}], f"pagamento 90 sem pagamento {nota.get('formas_pagamento')}")
        check(it[0].get('ibs_cbs_situacao_tributaria')=='410' and it[0].get('ibs_cbs_classificacao_tributaria')=='410002', 'IBS/CBS 410/410002')
        pf = await pg.evaluate(f"Store.produto('{prod}').fiscal")
        check(pf and pf['ncm']=='16023200' and pf['custo']==12.5, f'produto aprende NCM e custo {pf}')
        body = await pg.inner_text('body')
        check('Enviando para a SEFAZ' in body, 'transferência mostra que está emitindo')
        # robô autoriza
        await pg.evaluate("""(() => { const t = Store.transferencia('tx1'); const n = Object.assign({}, t.nfe, { status: 'autorizado', numero: '15', serie: '1', chave: '26261226135660000173550010000000151000000150',
            danfe: 'https://homologacao.focusnfe.com.br/arquivos_development/x/danfe.pdf', xml: 'https://homologacao.focusnfe.com.br/arquivos_development/x/nfe.xml', json: '' });
            const c = Object.assign({}, t, { nfe: n }); delete c.id; firebase.firestore().doc('transferencias/tx1').set(c); })()""")
        await pg.wait_for_timeout(500)
        body = await pg.inner_text('body')
        check('Autorizada' in body and 'TESTE' in body and 'Abrir DANFE' in body, 'mostra autorizada com DANFE')
        href = await pg.get_attribute('a:has-text("Abrir DANFE")', 'href')
        check(href.endswith('danfe.pdf'), 'link da DANFE')
        await pg.click('[data-a=nfeWpp]'); ab = await pg.evaluate('window.__abertos')
        check(ab and 'wa.me' in ab[-1] and 'danfe.pdf' in ab[-1], 'DANFE pelo WhatsApp')
        await pg.screenshot(path='test/shots/nfe-autorizada.png', full_page=True)
        # erro → corrigir
        await pg.evaluate("""(() => { const t = Store.transferencia('tx1'); const c = Object.assign({}, t, { nfe: Object.assign({}, t.nfe, { status: 'erro', mensagem: 'Rejeição 778: NCM inexistente' }) }); delete c.id; firebase.firestore().doc('transferencias/tx1').set(c); })()""")
        await pg.wait_for_timeout(400)
        body = await pg.inner_text('body')
        check('NCM inexistente' in body and await pg.locator('[data-a=nfe]').count()==1, 'erro mostra o motivo e Corrigir')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
