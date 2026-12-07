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
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(500)
        mapa = await pg.evaluate("Store.config().saipos.lojas")
        check(mapa.get('rel-boa-viagem')=='Boa Viagem' and mapa.get('rel-caxanga')=='Caxangá', f'mapa das lojas criado: {mapa}')
        await pg.click('.nav a:has-text("Requisição")'); await pg.click('a[href="#/estoque"]'); await pg.wait_for_timeout(300)
        check('Estoque · Boa Viagem' in await pg.inner_text('body'), 'tela de estoque da loja em uso')
        await pg.set_input_files('#est-arq', 'test/fix/saipos_mov_deflate.xlsx'); await pg.wait_for_selector('.modal')
        t = await pg.inner_text('.modal')
        check('03/12/2026' in t and '3871 movimentos' in t and '94 ingredientes' in t and 'outra loja' not in t, 'lê o .xlsx compactado e mostra o resumo')
        await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(500)
        d = await pg.evaluate("Store.estoqueRel('Boa Viagem')")
        it = {i['nome']: i for i in d['itens']}
        check(len(d['itens'])==94 and abs(it['MUSSARELA PEÇA']['atual']-1091)<1e-6 and it['CAIXA DA MATUTA']['atual']==-900 and it['GUARANA 1L']['atual']==-80, 'saldos somados certo (entradas +, saídas −)')
        check(it['MUSSARELA PEÇA']['unidade']=='KG' and it['MUSSARELA PEÇA']['grupo']=='INSUMOS BRUTOS', 'unidade e grupo')
        await pg.set_input_files('#est-arq', 'test/fix/saipos_mov.xlsx'); await pg.wait_for_selector('.modal'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(500)
        d2 = await pg.evaluate("Store.estoqueRel('Boa Viagem')")
        check(d2['importacoes'][0]['novas']==0 and d2['importacoes'][0]['puladas']==3871 and {i['nome']: i['atual'] for i in d2['itens']}['GUARANA 1L']==-80, 'importar de novo não soma duas vezes (arquivo sem compactação também)')
        await pg.screenshot(path='test/shots/estoque-loja.png', full_page=False)
        # contagem + mínimo
        await pg.fill('#est-busca', 'guarana'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=estItem]'); await pg.fill('#ei-cont', '30'); await pg.fill('#ei-min', '48'); await pg.click('.modal [data-m=ok]'); await pg.wait_for_timeout(300)
        g = await pg.evaluate("Store.estoqueRel('Boa Viagem').itens.find(i => i.nome === 'GUARANA 1L')")
        check(g['atual']==30 and g['minimo']==48 and g['contadoEm'], 'contagem e mínimo salvos')
        await ir(pg, '#/estoque/contagem')
        await pg.fill('[data-ct=agua-sem-gas]', '12'); await pg.fill('[data-ct=coca-cola-1l-zero]', '6')
        check('Salvar contagem (2)' in await pg.inner_text('[data-a=salvarCont]'), 'contagem geral conta os itens preenchidos')
        await pg.click('[data-a=salvarCont]'); await pg.wait_for_timeout(400)
        e = {i['id']: i for i in (await pg.evaluate("Store.estoqueRel('Boa Viagem')"))['itens']}
        check(e['agua-sem-gas']['atual']==12 and e['coca-cola-1l-zero']['atual']==6 and e['agua-sem-gas']['contadoEm'] and e['guarana-1l']['atual']==30, 'contagem geral salva só os preenchidos')
        await ir(pg, '#/req/saipos')
        body = await pg.inner_text('body')
        check('GUARANA 1L' in body and 'tem 30 un' in body and 'mínimo 48 un' in body, 'sugestão pela requisição usa o estoque importado')
        await pg.screenshot(path='test/shots/estoque-sugestao.png', full_page=False)
        # relatório de outra loja → aviso
        await ir(pg, '#/estoque'); await pg.select_option('#loja-ativa', 'Casa Forte'); await pg.wait_for_timeout(300)
        await pg.set_input_files('#est-arq', 'test/fix/saipos_mov.xlsx'); await pg.wait_for_selector('.modal')
        check('outra loja' in await pg.inner_text('.modal'), 'avisa quando o relatório parece ser de outra loja')
        await pg.click('.modal [data-m=nao]')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
