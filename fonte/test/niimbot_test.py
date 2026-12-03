import asyncio, pathlib, sys
import numpy as np, cv2
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
def montar(pacotes):
    tam = next(p for p in pacotes if p['cmd']==0x13)['d']
    h = (tam[0]<<8)|tam[1]; w = (tam[2]<<8)|tam[3]; copias = (tam[4]<<8)|tam[5]
    img = np.full((h, w), 255, np.uint8)
    for p in pacotes:
        d = p['d']
        if p['cmd']==0x85:
            y=(d[0]<<8)|d[1]; rep=d[5]; bits=np.unpackbits(np.array(d[6:],dtype=np.uint8))
            for k in range(rep): img[y+k,:len(bits)] = np.where(bits==1,0,255)
    return img, copias
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.add_init_script(path='test/capacitor_mock.js')
        await ctx.add_init_script(path='test/niimbot_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email','victorrecife2008@gmail.com'); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.get_by_text('Olá, Victor').first.wait_for()
        await pg.click('.nav a:has-text("Ajustes")')
        await pg.click('[data-a=escolherImp]'); await pg.click('[data-m=pick]:has-text("B1-H629034712")')
        await pg.get_by_text('Impressora pronta').first.wait_for(); await pg.click('[data-m=depois]')
        await pg.get_by_text('Intensidade').first.wait_for()
        check(await pg.locator('[data-a=lingua][data-v=niimbot][aria-pressed=true]').count()==1, 'B1 reconhecida: tipo NIIMBOT escolhido sozinho')
        check(await pg.evaluate("window.__store.get('config/app').ajustes.tamanhoPadrao")=='50x30', 'tamanho padrão vira 50x30 (rolo da B1)')
        await pg.click('[data-a=densN][data-d="1"]')
        await pg.screenshot(path='test/shots/niimbot-ajustes.png', full_page=True)
        await pg.click('[data-a=testeImp]'); await pg.get_by_text('Teste enviado').first.wait_for()
        pac = await pg.evaluate('window.__niim.pacotes')
        cmds = [x['cmd'] for x in pac if x['cmd'] not in (0x84,0x85)]
        check(cmds[:8]==[0xc1,0x21,0x23,0x01,0x03,0x13,0xe3,0xa3], 'sequência da B1: ' + ' '.join('%02x'%c for c in cmds))
        check(next(x for x in pac if x['cmd']==0x21)['d']==[4], 'intensidade 4 enviada')
        img, cop = montar(pac)
        check(img.shape[1]<=384 and cop==1, f'imagem cabe na cabeça de 48 mm ({img.shape[1]}x{img.shape[0]}), 1 cópia')
        cv2.imwrite('test/niimbot-teste.png', img)
        preto = (img==0).mean()
        check(0.05 < preto < 0.4 and img[5:20, 5:20].mean() > 200, f'imagem com texto preto em fundo branco ({preto:.0%} de preto)')
        # etiqueta de verdade, 4 cópias
        await pg.evaluate('window.__niim.pacotes = []')
        await pg.click('.nav a:has-text("Início")'); await pg.click('.lst-item:has-text("Frango desfiado")')
        await pg.fill('#qtd','2'); await pg.fill('#porcoes', '10'); await pg.fill('#por-etq', '1'); await pg.fill('#etq-n','4'); await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa')
        await pg.click('[data-a=imprimir]'); await pg.get_by_text('As etiquetas saíram certas?').first.wait_for()
        pac = await pg.evaluate('window.__niim.pacotes')
        st = next(x for x in pac if x['cmd']==0x01)['d']; img, cop = montar(pac)
        check(((st[0]<<8)|st[1])==4 and cop==4, '4 cópias numa única tarefa')
        await pg.click('[data-m=sim]'); await pg.get_by_text('registrados no relatório').first.wait_for()
        # sem etiqueta
        await pg.evaluate('window.__niim.erro = 2')
        await pg.click('.lst-item:has-text("Frango desfiado")'); await pg.fill('#qtd','1'); await pg.fill('#porcoes', '5'); await pg.fill('#por-etq', '1'); await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa')
        await pg.click('[data-a=imprimir]'); await pg.get_by_text('acabaram as etiquetas').first.wait_for()
        check(True, 'falta de etiqueta explicada')
        check(await pg.evaluate('window.__niim.aberto')==False, 'conexão fechada depois do erro')
        # sem impressora pareada: o app procura e pareia sozinho
        await pg.evaluate('window.__semPareadas = true; window.__niim.erro = 0')
        await pg.click('[data-m=nao]')
        await pg.click('text=Trocar')  # na própria tela de imprimir
        await pg.get_by_text('Aparelhos encontrados').first.wait_for()
        await pg.screenshot(path='test/shots/bt-procurar.png')
        nomes = await pg.locator('[data-m=pick]').all_inner_texts()
        check('B1-H777000111' in nomes[0] and len(nomes)==2, f'impressora aparece primeiro, sem os aparelhos sem nome: {nomes}')
        await pg.click('[data-m=pick]:has-text("B1-H777000111")')
        await pg.get_by_text('Impressora pronta').first.wait_for()
        par = await pg.evaluate("window.__bt.filter(x=>x.metodo==='parear').pop()")
        check(par['o']['endereco']=='27:03:07:17:AA:01', 'o app pareia sozinho com a impressora escolhida')
        await pg.click('[data-m=teste]'); await pg.get_by_text('Teste enviado').first.wait_for()
        check(await pg.evaluate("JSON.parse(localStorage.getItem('etiquetas-producao.impressora')).endereco")=='27:03:07:17:AA:01', 'nova impressora em uso e teste impresso')
        check(await pg.evaluate("window.__bt.some(x=>x.metodo==='ligar')"), 'pede para ligar o Bluetooth antes')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
