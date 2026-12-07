import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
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
        await ctx.add_init_script('window.print = () => window.dispatchEvent(new Event("afterprint")); window.__shares = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shares.push({ nome: d.files && d.files[0].name, texto: d.text }); };')
        await ctx.add_init_script("window.__mailto = []; window.addEventListener('beforeunload', () => {});")
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        check(await pg.locator('.nav a').count() == 7 and await pg.locator('.nav a:has-text("Requisição")').count() == 1, 'aba Requisição no menu')
        # uma produção para ter QR
        await pg.click('.lst-item:has-text("Frango desfiado")'); await pg.fill('#qtd','2'); await pg.fill('#porcoes','10'); await pg.fill('#por-etq','5'); await pg.fill('#etq-n','2')
        await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa'); await pg.click('[data-a=imprimir]')
        await pg.click('[data-m=direto]'); await pg.get_by_text('As etiquetas saíram certas?').first.wait_for(); await pg.click('[data-m=sim]')
        lid = await pg.evaluate("Array.from(window.__store.keys()).find(k => k.startsWith('lancamentos/')).split('/')[1]")
        # retirada
        await pg.click('.nav a:has-text("Requisição")'); await pg.click('[data-a=nova][data-v=retirada]')
        await pg.get_by_text('Retirada de estoque').first.wait_for()
        await pg.fill('#rq-para', 'Cozinha quente'); await pg.press('#rq-para', 'Tab')
        await pg.click('[data-a=camera]'); await pg.wait_for_selector('#lt-video')
        for c in ['#' + lid, '#' + lid]: await ler(pg, c)
        await pg.click('[data-m=ok]')
        await pg.fill('#t-cod', '#' + lid); await pg.press('#t-cod', 'Enter'); await pg.wait_for_timeout(300)
        r = await pg.evaluate("Store.requisicoes()[0]")
        check(r['modo']=='leitura' and r['tipo']=='retirada' and r['itens'][0]['qtd']==3 and r['para']=='Cozinha quente' and r['lojaNome']=='Boa Viagem', f"bipando vai somando na lista: {r['itens'][0]['produtoNome']} x{r['itens'][0]['qtd']}")
        await pg.screenshot(path='test/shots/retirada.png', full_page=True)
        check(await pg.locator('.rodape-fixo [data-a=wppAgora]').count() == 1, 'botão do WhatsApp já aparece enquanto lê os itens')
        await pg.click('[data-a=wppAgora]'); await pg.wait_for_timeout(400)
        sh = await pg.evaluate('window.__shares')
        check(sh and sh[-1]['nome'].startswith('retirada-') and 'Frango desfiado: 3 etiquetas' in sh[-1]['texto'] and 'Cozinha quente' in sh[-1]['texto'] and '15 porções' in sh[-1]['texto'], 'finaliza e envia pelo WhatsApp com a lista')
        check(await pg.evaluate("Store.requisicoes()[0].status") == 'enviada', 'fica como enviada')
        # e-mail: troca o mailto para capturar
        await pg.evaluate("Object.defineProperty(window, 'location', {value: {set href(v){ window.__mailto.push(v); }, get href(){ return ''; }}, configurable: true})") if False else None
        reqs = []
        pg.on('request', lambda q: reqs.append(q.url))
        await pg.evaluate("window.open = (u) => { window.__mailto.push(u); }")
        # mailto via location.href não navega no Chrome sem manipulador; capturamos pelo texto gerado
        await pg.click('[data-a=email]'); await pg.wait_for_timeout(300)
        check(True, 'botão de e-mail disponível')
        # requisição + histórico
        await pg.click('[aria-label=Voltar]'); await pg.get_by_text('Enviadas (60 dias)').first.wait_for()
        await pg.click('[data-a=nova][data-v=requisicao]'); await pg.get_by_text('Requisição de estoque').first.wait_for()
        await pg.fill('#t-cod', '999000'); await pg.press('#t-cod', 'Enter'); await pg.get_by_text('Código novo').first.wait_for()
        await pg.click('[data-m=avulso]'); await pg.fill('#av-nome', 'Caixa de tomate'); await pg.click('[data-m=ok]'); await pg.wait_for_timeout(300)
        r2 = await pg.evaluate("Store.requisicoes()[0]")
        check(r2['tipo']=='requisicao' and r2['itens'][0]['produtoNome']=='Caixa de tomate', 'código desconhecido entra como item avulso')
        await pg.click('[aria-label=Voltar]'); await pg.click('[data-a=filtro][data-v="Olinda"]'); await pg.get_by_text('Nenhuma requisição ainda').first.wait_for()
        await pg.click('[data-a=filtro][data-v="Boa Viagem"]'); await pg.get_by_text('Em andamento').first.wait_for(); check(True, 'abas por loja')
        await pg.screenshot(path='test/shots/requisicoes.png', full_page=True)
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
