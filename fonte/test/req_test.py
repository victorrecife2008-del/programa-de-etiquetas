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
        ctx=await b.new_context(viewport={'width':390,'height':844}, user_agent='Mozilla/5.0 (Linux; Android 14) Mobile Chrome')
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script('window.__shares = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shares.push({ nome: d.files && d.files[0].name, texto: d.text }); };')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        # sem Saipos ligada
        await pg.click('.nav a:has-text("Transferir")'); await pg.click('a:has-text("Requisição pelo estoque")')
        await pg.get_by_text('Ainda não há estoque').first.wait_for(); check(True, 'sem estoque: explica o que fazer')
        # robô gravou o estoque
        await pg.evaluate("""Promise.all([
          firebase.firestore().doc('estoqueSaipos/_status').set({atualizadoEm: new Date().toISOString(), erro: null, lojas: ['4887','5000'], itens: 4}),
          firebase.firestore().doc('estoqueSaipos/4887').set({loja:'4887', itens: [
            {id:'1', nome:'Cebola', grupo:'Hortifruti', unidade:'KG', atual:2, minimo:5, controla:true},
            {id:'2', nome:'Tomate', grupo:'Hortifruti', unidade:'KG', atual:8, minimo:4, controla:true},
            {id:'3', nome:'Óleo', grupo:'Mercearia', unidade:'UN', atual:1, minimo:6, controla:true},
            {id:'4', nome:'Sal', grupo:'Mercearia', unidade:'KG', atual:0, minimo:0, controla:true}]}),
          firebase.firestore().doc('estoqueSaipos/5000').set({loja:'5000', itens: [{id:'1', nome:'Cebola', grupo:'Hortifruti', unidade:'KG', atual:0.5, minimo:3, controla:true}]})])""")
        await pg.click('[aria-label=Voltar]'); await pg.click('.nav a:has-text("Ajustes")')
        await pg.get_by_text('Saipos (estoque das lojas)').first.wait_for()
        await pg.fill('#sp-4887', 'Loja Centro'); await pg.press('#sp-4887', 'Tab'); await pg.get_by_text('Salvo.').first.wait_for()
        await pg.fill('#sp-5000', 'Loja Shopping'); await pg.press('#sp-5000', 'Tab'); await pg.wait_for_timeout(300)
        cfg = await pg.evaluate("JSON.parse(JSON.stringify(window.__store.get('config/app')))")
        check({k: v for k, v in cfg['saipos']['lojas'].items() if not k.startswith('rel-')} == {'4887':'Loja Centro','5000':'Loja Shopping'} and 'Loja Shopping' in [l['nome'] for l in cfg['lojas']], f"lojas da Saipos com nome e viram unidades: {cfg['saipos']}")
        await pg.click('.nav a:has-text("Transferir")'); await pg.click('a:has-text("Requisição pelo estoque")')
        await pg.get_by_text('Estoque da Saipos atualizado').first.wait_for()
        txt = await pg.inner_text('#app')
        check('Cebola' in txt and 'Óleo' in txt and 'Tomate' not in txt and 'Sal' not in txt, 'mostra só o que está abaixo do mínimo')
        check(await pg.input_value('[data-q="1"]') == '3' and await pg.input_value('[data-q="3"]') == '5', 'sugere mínimo − atual (cebola 3 kg, óleo 5 un)')
        await pg.screenshot(path='test/shots/requisicao.png', full_page=True)
        await pg.fill('[data-q="1"]', '4,5'); await pg.click('[data-a=fora][data-v="3"]')
        await pg.get_by_text('Gerar requisição (1 item)').first.wait_for()
        await pg.click('[data-a=gerar][data-w="1"]'); await pg.get_by_text('Requisição R').first.wait_for(); await pg.wait_for_timeout(300)
        check(len(await pg.evaluate('window.__shares')) == 1, 'gerar e enviar pelo WhatsApp de uma vez')
        r = await pg.evaluate("Store.requisicoes()[0]")
        check(r['lojaNome']=='Loja Centro' and len(r['itens'])==1 and r['itens'][0]['qtd']==4.5, f"requisição salva com a quantidade ajustada: {r['itens']}")
        await pg.click('[data-a=wpp]'); await pg.wait_for_timeout(300)
        sh = await pg.evaluate('window.__shares')
        check(sh and 'Cebola: 4,5 kg' in sh[-1]['texto'], 'requisição vai pelo WhatsApp')
        await pg.click('[data-a=separar]'); await pg.get_by_text('Pedido da loja (1 item)').first.wait_for()
        t = await pg.evaluate("Store.transferencias()[0]")
        check(t['destino']=='Loja Centro' and t['requisicaoId']==r['id'], 'virou transferência para a loja, com o pedido à vista')
        await pg.fill('#t-cod', '7891234567895'); await pg.press('#t-cod', 'Enter'); await pg.wait_for_timeout(300)
        if await pg.locator('[data-m=avulso]').count(): await pg.click('[data-m=avulso]'); await pg.fill('#av-nome','Cebola 5kg'); await pg.click('[data-m=ok]')
        await pg.click('[data-a=enviar]'); await pg.click('[data-m=sim]'); await pg.get_by_text('A caminho').first.wait_for()
        check(await pg.evaluate(f"Store.requisicao({r['id']!r}).status") == 'atendida', 'ao enviar a transferência, a requisição fica atendida')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
