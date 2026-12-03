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
        ctx=await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        antes = await pg.evaluate("Store.produtos().length")
        # simula produto já cadastrado com o nome antigo
        await pg.evaluate("Store.salvarProduto({ nome: 'Bomebril', categoria: 'Limpeza', dias: {r:0,c:0,a:365}, alergenicos: [], codigos: [], grupoSaipos: 'MATERIAS DE LIMPEZA' })")
        await pg.click('.nav a:has-text("Produtos")')
        await pg.get_by_text('1 nome corrigido').first.wait_for(); check(True, 'corrige nome antigo já cadastrado')
        antes = await pg.evaluate("Store.produtos().length")
        await pg.get_by_text('107 ingredientes da Saipos').first.wait_for(); check(True, 'aviso dos 108 ingredientes')
        await pg.click('[data-a=cadSaipos]'); await pg.get_by_text('Classificar produtos').first.wait_for()
        depois = await pg.evaluate("Store.produtos().length")
        check(depois - antes == 107, f'cadastrou os que faltavam ({antes} → {depois})')
        pv = await pg.evaluate("Store.produtos().find(p => p.nome === 'Provolone porção')")
        check(pv and pv['categoria']=='A classificar' and pv['unidadeEstoque']=='un' and pv['dias']=={'r':3,'c':30,'a':0}, f'nome arrumado, a classificar, dias pelo grupo: {pv}')
        nomes = await pg.evaluate("Store.produtos().map(p => p.nome)")
        check(all(n in nomes for n in ['Coca-Cola 1L zero','Bombril','Detergente de prato','Ervilha congelada','Faca descartável','Garfo descartável','Água sanitária','Óleo composto']), 'nomes corrigidos')
        check(not any(n in nomes for n in ['Bomebril','Detetrgente de prato','Ervilha comgelada']), 'sem os erros de digitação')
        await pg.screenshot(path='test/shots/classificar.png')
        await pg.click('[data-a=cls][data-v="Porções"] >> nth=0'); await pg.wait_for_timeout(300)
        n1 = await pg.evaluate("Store.produtos().filter(p => p.aClassificar).length")
        check(n1 == 106, 'classificar um tira da lista')
        await pg.click('details:has-text("Classificar todos deste grupo") >> nth=0'); 
        await pg.click('[data-a=grupo] >> nth=0'); await pg.click('[data-m=sim]'); await pg.wait_for_timeout(400)
        n2 = await pg.evaluate("Store.produtos().filter(p => p.aClassificar).length")
        check(n2 < 106, f'classificar grupo inteiro ({n2} faltando)')
        await pg.click('[aria-label=Voltar]'); await pg.get_by_text('para classificar').first.wait_for()
        check(await pg.get_by_text('ingredientes da Saipos').count()==0, 'não oferece cadastrar de novo')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
