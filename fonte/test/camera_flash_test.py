import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def ir(pg, h):
    await pg.evaluate("(h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); a.remove(); }", h); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
        ctx=await b.new_context(viewport={'width':420,'height':900}, user_agent='Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', permissions=['camera'])
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        # câmera falsa com lanterna (o Chrome de teste não tem flash de verdade)
        await ctx.add_init_script('''(() => { window.__torch = []; const gc = MediaStreamTrack.prototype.getCapabilities; MediaStreamTrack.prototype.getCapabilities = function () { return Object.assign({}, gc ? gc.call(this) : {}, { torch: true }); };
          const ac = MediaStreamTrack.prototype.applyConstraints; MediaStreamTrack.prototype.applyConstraints = function (c) { if (c && c.advanced && c.advanced[0] && 'torch' in c.advanced[0]) { window.__torch.push(c.advanced[0].torch); return Promise.resolve(); } return ac.call(this, c); }; })();''')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        L = await pg.evaluate("Store.minhaLoja()")
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios Scan', loja: L, dia: Store.diaKey(new Date()), seq: 9, itens: [{ nome: 'QUEIJO', qtd: 2, unidade: 'KG', preco: 30 }], valor: 60 }); Store.salvarPedido(p); return p.id; }""", L)
        await ir(pg, '#/pedidos/' + pid)
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        await pg.click('[data-m="todos"]')
        await pg.click('[data-m="nfFoto"]'); await pg.wait_for_timeout(300)
        await pg.wait_for_selector('.cam-fundo video'); await pg.wait_for_timeout(1500)
        t = await pg.evaluate("window.__torch.slice()")
        check(t[:1] == [True], f'abre a câmera do app com o flash ligado ({t})')
        check(await pg.get_attribute('.cam-fundo [data-c=flash]', 'aria-pressed') == 'true' and 'Flash ligado' in await pg.inner_text('.cam-msg'), 'botão do flash aparece ligado')
        await pg.click('.cam-fundo [data-c=flash]'); await pg.wait_for_timeout(200)
        check((await pg.evaluate("window.__torch.slice(-1)[0]")) == False and await pg.evaluate("localStorage.getItem('camFlash')") == '0', 'desligar o flash funciona e fica lembrado')
        await pg.click('.cam-fundo [data-c=flash]'); await pg.wait_for_timeout(200)
        await pg.click('.cam-fundo [data-c=foto]')
        await pg.wait_for_selector('#sc-cv', timeout=15000)
        check(await pg.locator('.cam-fundo').count() == 0 and (await pg.evaluate("window.__torch.slice(-1)[0]")) == False, 'tira a foto, fecha a câmera e apaga o flash')
        # leitor de código de barras também liga o flash
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
