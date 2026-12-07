import asyncio, pathlib, sys, base64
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
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        await pg.evaluate("""(() => { const ls = Store.lojas(); Store.salvarFiscalLoja(0, { razao: 'MATUTO DE ALIMENTOS LTDA', ie: '090378458', logradouro: 'Rua Coronel Anizio Rodrigues Coelho', numero: '110', bairro: 'Boa Viagem', municipio: 'Recife', uf: 'PE', cep: '51021130' });
          const agora = new Date().toISOString();
          firebase.firestore().doc('transferencias/r1').set({ numero: 'T071226-01', dia: Store.diaKey(new Date()), criadoEm: agora, enviadaEm: agora, criadoPor: 'Victor', origem: 'Boa Viagem', destino: 'Casa Forte', status: 'enviada', obs: 'Levar refrigerado',
            itens: [{ chave: 'k1', tipo: 'lista', produtoNome: 'Mussarela peça', unidade: 'kg', qtd: 12.5 }, { chave: 'k2', tipo: 'etiqueta', produtoNome: 'Frango desfiado porção', lote: 'L071226-03', validade: agora, porcoesPorEtq: 1, qtd: 40 }, { chave: 'k3', tipo: 'lista', produtoNome: 'Guaraná 1L', unidade: 'un', qtd: 24 }], recebidos: {}, extras: [] }); })()""")
        await pg.wait_for_timeout(400)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/transf/r1'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        check(await pg.locator('[data-a=romaneio]').count()==1, 'botão Romaneio na transferência a caminho')
        async with pg.expect_download() as dl: await pg.click('[data-a=romaneio]')
        d = await dl.value; data = pathlib.Path(await d.path()).read_bytes(); pathlib.Path('test/shots/romaneio.pdf').write_bytes(data)
        check(data[:5]==b'%PDF-' and d.suggested_filename.startswith('romaneio-'), f'PDF gerado ({d.suggested_filename}, {len(data)//1024} KB)')
        png = await pg.evaluate("(() => { const t = Store.transferencia('r1'); return null; })()")
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
