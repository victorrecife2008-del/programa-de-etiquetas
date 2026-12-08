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
        ctx=await b.new_context(viewport={'width':390,'height':844}, user_agent='Mozilla/5.0 (Linux; Android 14; SM-A145M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.wait_for_function("Store.produtos().length > 0")
        prod = await pg.evaluate("Store.produtos()[0]")
        await pg.evaluate(f"""firebase.firestore().doc('transferencias/tz').set({{ numero: 'T-Z', dia: Store.diaKey(new Date()), criadoEm: new Date().toISOString(), origem: 'Boa Viagem', destino: 'Casa Forte', status: 'enviada', recebidos: {{}}, extras: [],
            itens: [ {{ chave: 'a', tipo: 'etiqueta', produtoId: '{prod['id']}', produtoNome: '{prod['nome']}', lote: 'L1', qtd: 3 }} ] }})""")
        await pg.wait_for_timeout(300)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/nfe/tz'; document.body.appendChild(a); a.click(); a.remove(); })()"); await pg.wait_for_timeout(400)
        check(await pg.input_value('[data-nf=ncm][data-i="0"]') == '', 'abriu antes dos dados fiscais: NCM vazio')
        # os dados fiscais do produto chegam depois (como no celular abrindo o app)
        await pg.evaluate(f"""(() => {{ const p = Store.produto('{prod['id']}'); const c = Object.assign({{}}, p, {{ fiscal: Object.assign({{}}, p.fiscal || {{}}, {{ ncm: '19022000', cfop: '5152', custo: 4.5 }}) }}); delete c.id; firebase.firestore().doc('produtos/{prod['id']}').set(c); }})()""")
        await pg.wait_for_timeout(600)
        print(await pg.evaluate(f"JSON.stringify(Store.produto('{prod['id']}').fiscal)"), await pg.evaluate("location.hash"))
        v = [await pg.input_value(f'[data-nf={c}][data-i="0"]') for c in ('ncm','cfop','valor')]
        check(v == ['19022000', '5152', '4,5'], f'códigos fiscais aparecem quando chegam: {v}')
        await pg.fill('[data-nf=ncm][data-i="0"]', '21069090'); await pg.dispatch_event('[data-nf=ncm][data-i="0"]', 'change'); await pg.wait_for_timeout(300)
        n2 = await pg.evaluate(f"Store.produto('{prod['id']}').fiscal.ncm")
        check(n2 == '21069090', f'NCM digitado na nota fica guardado no produto na hora: {n2}')
        await pg.evaluate("(() => { const p = Store.produtos()[1]; const c = Object.assign({}, p, { nome: 'Água sanitária', fiscal: {} }); delete c.id; firebase.firestore().doc('produtos/' + p.id).set(c); window.__pid = p.id; })()")
        await pg.wait_for_timeout(500); await pg.evaluate("window.__app.render && 0")
        await pg.reload(); await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(7500)
        n3 = await pg.evaluate("(Store.produtos().find(p => p.nome === 'Água sanitária').fiscal || {}).ncm")
        check(n3 == '28289011', f'NCM padrão preenchido: {n3}')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
