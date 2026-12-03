import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
COLADO = "Nome\tCódigo de barras\tCategoria\nÓleo de soja 900ml\t7891107101621\tMercearia\nFarinha de trigo 1kg\t7896005800027 7896005800034\nArroz branco\t7893500020110\n\t123456789\nRepetido\t7891107101621\n"
CSV = "nome;codigo;categoria;resfriado;congelado;ambiente\nLeite integral 1L;7891025101038;Laticínios;5;0;90\n"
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
        await pg.click('.nav a:has-text("Produtos")'); await pg.click('[data-a=importar]')
        await pg.fill('#imp-txt', COLADO); await pg.click('[data-m=ver]')
        await pg.get_by_text('Conferir importação').first.wait_for()
        txt = await pg.inner_text('.modal')
        check('2 produtos novos' in txt and '1 produto que já existe' in txt and '2 linhas ficaram de fora' in txt and 'falta o nome' in txt, f'prévia separa novos, existentes e problemas: {txt[:300]!r}')
        await pg.screenshot(path='test/shots/importar.png')
        await pg.click('[data-m=ok]'); await pg.get_by_text('3 produtos importados').first.wait_for()
        ps = await pg.evaluate("Store.produtos().map(p => [p.nome, p.categoria, p.codigos, p.dias])")
        d = {x[0]: x for x in ps}
        check(d['Óleo de soja 900ml'][1]=='Mercearia' and d['Óleo de soja 900ml'][2]==['7891107101621'], 'óleo com categoria e código')
        check(d['Farinha de trigo 1kg'][2]==['7896005800027','7896005800034'] and d['Farinha de trigo 1kg'][1]=='Insumos', 'dois códigos no mesmo produto; categoria padrão Insumos')
        check('7893500020110' in d['Arroz branco'][2], 'produto que já existia só ganhou o código')
        # arquivo csv
        await pg.click('[data-a=importar]')
        pathlib.Path('/tmp/imp.csv').write_text(CSV, encoding='utf-8')
        await pg.set_input_files('#imp-arq', '/tmp/imp.csv'); await pg.wait_for_timeout(400)
        check('Leite integral' in await pg.input_value('#imp-txt'), 'arquivo CSV carregado')
        await pg.click('[data-m=ver]'); await pg.click('[data-m=ok]'); await pg.get_by_text('1 produto importado').first.wait_for()
        leite = await pg.evaluate("Store.produtos().find(p => p.nome === 'Leite integral 1L')")
        check(leite['dias']=={'r':5,'c':0,'a':90} and leite['categoria']=='Laticínios', 'dias e categoria vindos da planilha')
        check(await pg.evaluate("Store.produtoPorCodigo('7891025101038').nome") == 'Leite integral 1L', 'código reconhecido na leitura')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
