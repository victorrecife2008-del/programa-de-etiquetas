import asyncio, pathlib, sys, base64, re
import numpy as np, cv2
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
def tspl_para_img(raw):
    m = re.search(rb'SIZE (\d+) mm,(\d+) mm.*?BITMAP 0,0,(\d+),(\d+),0,', raw, re.S)
    w, h, bpr, alt = map(int, m.groups())
    ini = m.end(); bits = raw[ini:ini+bpr*alt]
    a = np.unpackbits(np.frombuffer(bits, dtype=np.uint8)).reshape(alt, bpr*8)
    img = np.where(a == 0, 0, 255).astype(np.uint8)  # TSPL: bit 0 = preto
    return w, h, img, raw[ini+bpr*alt:]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script(path='test/capacitor_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL)
        await pg.fill('#l-email','victorrecife2008@gmail.com'); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('text=Mais usados')
        await pg.click('.nav a:has-text("Ajustes")')
        check(await pg.locator('text=Impressora Bluetooth').count()==1, 'Ajustes mostra a impressora Bluetooth no app')
        await pg.click('[data-a=escolherImp]'); await pg.click('[data-m=pick]:has-text("XP-P323B")'); await pg.click('[data-m=depois]')
        await pg.wait_for_selector('.card .t1:has-text("XP-P323B")')
        check(True, 'impressora pareada escolhida')
        await pg.screenshot(path='test/shots/bt-ajustes.png', full_page=True)
        await pg.click('[data-a=testeImp]'); await pg.wait_for_selector('text=Teste enviado')
        envio = await pg.evaluate("window.__bt.filter(x=>x.metodo==='imprimir').pop()")
        raw = base64.b64decode(envio['o']['dados'])
        w,h,img,resto = tspl_para_img(raw)
        check(envio['o']['endereco']=='AA:BB:CC:DD:EE:01', 'manda para o endereço certo')
        check((w,h)==(60,40) and img.shape==(320,480), f'TSPL 60x40 mm a 203 dpi ({img.shape})')
        check(b'PRINT 1,1' in resto, 'comando PRINT com 1 cópia')
        cv2.imwrite('test/bt-teste.png', img)
        v,_,_ = cv2.QRCodeDetector().detectAndDecode(cv2.cvtColor(cv2.resize(img,None,fx=3,fy=3,interpolation=cv2.INTER_NEAREST), cv2.COLOR_GRAY2BGR))
        check(v.startswith('Teste de impressão'), f'QR legível na imagem enviada: {v!r}')
        # etiqueta real com 5 cópias, 40x30
        await pg.click('.nav a:has-text("Início")'); await pg.click('.lst-item:has-text("Frango desfiado")')
        await pg.fill('#qtd','2'); await pg.fill('#porcoes', '4'); await pg.fill('#por-etq', '1'); await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa')
        check(await pg.locator('text=Imprime direto na impressora Bluetooth').count()==1, 'tela de impressão indica impressão direta')
        await pg.select_option('[data-tam=tam]', '40x30'); await pg.wait_for_timeout(250); await pg.click('[data-a=qset][data-v="5"]')
        await pg.click('[data-a=imprimir]'); await pg.wait_for_selector('text=As etiquetas saíram certas?')
        envio = await pg.evaluate("window.__bt.filter(x=>x.metodo==='imprimir').pop()")
        raw = base64.b64decode(envio['o']['dados']); w,h,img,resto = tspl_para_img(raw)
        check((w,h)==(40,30) and b'PRINT 5,1' in resto and b'GAP 2 mm' in raw, '40x30 com 5 cópias e GAP 2 mm')
        cv2.imwrite('test/bt-40x30.png', img)
        await pg.click('[data-m=sim]'); await pg.wait_for_selector('text=registrados no relatório')
        check(True, 'produção registrada depois da impressão Bluetooth')
        # falha de conexão oferece alternativas
        await pg.evaluate('window.__btFalha = true')
        await pg.click('.lst-item:has-text("Feijão cozido")'); await pg.fill('#qtd','1'); await pg.fill('#porcoes', '5'); await pg.fill('#por-etq', '1'); await pg.click('[data-a=conferir]')
        await pg.click('[data-a=imprimir]'); await pg.wait_for_selector('text=Não imprimiu')
        check(await pg.locator('text=Não consegui conectar').count()==1, 'erro de conexão explicado')
        await pg.click('[data-m=pdf]'); await pg.wait_for_selector('text=Como imprimir?')
        check(await pg.locator('[data-m=direto]').count()==0, 'no app, sem opção de janela de impressão')
        await pg.click('[data-m=pdf]'); await pg.wait_for_selector('text=PDF salvo')
        sh = await pg.evaluate("window.__bt.filter(x=>x.metodo==='compartilhar').pop()")
        check(sh and sh['o']['nome'].endswith('.pdf') and sh['o']['mime']=='application/pdf', 'PDF vai pelo compartilhar do Android')
        await pg.click('[data-m=nao]')
        # ESC/POS
        await pg.evaluate('window.__btFalha = false')
        await pg.click('[aria-label=Voltar]')
        await pg.click('[aria-label=Voltar]')
        await pg.click('.nav a:has-text("Ajustes")'); await pg.click('[data-a=lingua][data-v=escpos]'); await pg.click('[data-a=testeImp]'); await pg.wait_for_selector('text=Teste enviado')
        raw = base64.b64decode((await pg.evaluate("window.__bt.filter(x=>x.metodo==='imprimir').pop()"))['o']['dados'])
        check(raw[:2]==b'\x1b\x40' and raw[2:6]==b'\x1d\x76\x30\x00', 'ESC/POS: inicia e manda imagem GS v 0')
        bpr = raw[6] | raw[7]<<8; alt = raw[8] | raw[9]<<8
        check((bpr,alt)==(60,320), f'ESC/POS 60 bytes x 320 linhas ({bpr},{alt})')
        check(not erros, 'sem erros: '+'; '.join(erros[:2]))
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
