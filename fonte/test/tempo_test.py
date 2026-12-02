import asyncio, pathlib, sys, time, tempfile
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
async def medir(pg, cdp, rotulo):
    t0=time.time()
    await pg.goto(URL, wait_until='commit')
    await pg.wait_for_function("document.getElementById('l-email') || (document.body && document.body.innerText.includes('Mais usados'))", timeout=60000)
    print(f'{rotulo}: {time.time()-t0:.1f}s')
async def main():
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        # fontes do Google: simula rede lenta (2,5 s) em vez de falhar na hora
        async def lento(route):
            await asyncio.sleep(2.5); await route.abort()
        await ctx.route('**/fonts.g*/**', lento)
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        cdp = await ctx.new_cdp_session(pg)
        await cdp.send('Network.enable')
        await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 400, 'downloadThroughput': 400*1024/8, 'uploadThroughput': 200*1024/8})
        await medir(pg, cdp, 'primeira vez (3G lento)')
        if await pg.locator('#l-email').count():
            await pg.fill('#l-email','victorrecife2008@gmail.com'); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
            await pg.wait_for_selector('text=Mais usados')
        await pg.wait_for_timeout(3000)
        await medir(pg, cdp, 'abrindo de novo (3G lento)')
        await medir(pg, cdp, 'abrindo de novo outra vez')
        await ctx.close()
asyncio.run(main())
