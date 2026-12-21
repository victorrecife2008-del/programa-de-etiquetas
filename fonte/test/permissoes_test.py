import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h):
    await pg.evaluate("(h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h); await pg.wait_for_timeout(300)
IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
        ctx=await b.new_context(viewport={'width':390,'height':844}, user_agent=IOS)
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script('delete window.BarcodeDetector; try { delete Navigator.prototype.bluetooth } catch(e) {}')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await ir(pg, '#/'); await pg.wait_for_timeout(300)
        check('Primeira vez no iPhone' in await pg.inner_text('main'), 'no iPhone a tela inicial chama para as permissões')
        await ir(pg, '#/permissoes'); await pg.wait_for_selector('#perm-lista .card >> text=Câmera'); await pg.wait_for_timeout(300)
        t = await pg.inner_text('#perm-lista')
        check('Bluefy' in t and 'App NIIMBOT'.lower() in t.lower() or 'app NIIMBOT' in t, 'Bluetooth no iPhone: explica e dá o caminho')
        check('Adicionar à Tela de Início' in t, 'ensina a pôr na tela de início')
        check('digite o código' in t, 'leitor de código: explica a alternativa no iPhone')
        print('   câmera antes:', t.split('Câmera')[1][:120].replace('\n',' | '))
        if await pg.query_selector('[data-a="permPedir"][data-v="cam"]'): await pg.click('[data-a="permPedir"][data-v="cam"]'); await pg.wait_for_timeout(800)
        t = await pg.inner_text('#perm-lista')
        check(t.split('Câmera')[1].split('Ler código')[0].count('Liberado') == 1, 'câmera liberada pelo botão')
        await ir(pg, '#/'); await pg.wait_for_timeout(200)
        check('Primeira vez no iPhone' not in await pg.inner_text('main'), 'depois de ver, o aviso some')
        await ir(pg, '#/ajustes'); check('Permissões do aparelho' in await pg.inner_text('main'), 'link nos Ajustes')
        check(not erros, f'sem erros: {erros}')
        await b.close()
    print('FALHAS:', len(falhas)); sys.exit(1 if falhas else 0)
asyncio.run(main())
