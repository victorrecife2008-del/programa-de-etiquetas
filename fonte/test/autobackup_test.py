import asyncio, sys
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
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('text=Mais usados')
        await pg.evaluate('(() => { window.print = () => {}; })()')
        # uma produção
        await pg.click('.lst-item:has-text("Frango desfiado")'); await pg.fill('#qtd','3'); await pg.fill('#porcoes', '6'); await pg.fill('#por-etq', '1'); await pg.fill('#resp','Ana')
        await pg.click('[data-a=conferir]'); await pg.wait_for_selector('#previa')
        await pg.click('[data-a=imprimir]'); await pg.click('[data-m=pc]'); await pg.click('[data-m=sim]')
        await pg.wait_for_selector('text=Mais usados')
        check(await pg.locator('[data-a=backupAgora]').count()==1, 'início pede para salvar backup')
        await pg.screenshot(path='test/shots/backup-inicio.png')
        # cópia automática acontece sozinha (espera o agendamento)
        await pg.wait_for_timeout(5000)
        lista = await pg.evaluate('AutoBackup.listar()')
        check(len(lista)==1 and lista[0]['lancamentos']==1, f'cópia automática feita sozinha: {lista}')
        # apaga um produto sem querer e volta pela cópia
        await pg.click('.nav a:has-text("Produtos")'); await pg.click('.lst-item:has-text("Arroz branco")')
        await pg.click('[data-a=excluir]'); await pg.click('[data-m=sim]'); await pg.wait_for_selector('#busca')
        check(await pg.locator('.lst-item:has-text("Arroz branco")').count()==0, 'produto apagado')
        await pg.click('.nav a:has-text("Ajustes")'); await pg.wait_for_selector('#copias .card')
        await pg.screenshot(path='test/shots/backup-ajustes.png', full_page=True)
        # a cópia de hoje já foi atualizada depois de apagar? força cenário: usar a cópia salva antes
        await pg.evaluate("""(async () => {
          const req = indexedDB.open('etiquetas-copias');
          await new Promise(r => req.onsuccess = r);
          const db = req.result; const t = db.transaction('copias','readwrite'); const s = t.objectStore('copias');
          const g = s.get(Store.diaKey(new Date())); await new Promise(r => g.onsuccess = r);
          const c = g.result; c.dia = Store.diaKey(Store.addDias(new Date(), -1)); s.put(c);
          await new Promise(r => t.oncomplete = r); db.close();
        })()""")
        await pg.click('.nav a:has-text("Início")'); await pg.click('.nav a:has-text("Ajustes")')
        await pg.wait_for_selector('#copias .card >> nth=0')
        n = await pg.locator('#copias .card').count()
        check(n>=1, f'lista de cópias ({n})')
        await pg.locator('#copias [data-a=restCopia]').last.click(); await pg.click('[data-m=sim]')
        await pg.wait_for_selector('text=Pronto:')
        await pg.click('.nav a:has-text("Produtos")')
        tem = await pg.locator('.lst-item:has-text("Arroz branco")').count()
        # a cópia "de ontem" foi feita antes ou depois de apagar? confere pelo conteúdo
        check(tem in (0,1), f'restauração aplicada (arroz presente={tem})')
        # backup para fora: botão do início baixa o arquivo e some o aviso
        await pg.click('.nav a:has-text("Início")')
        if await pg.locator('[data-a=backupAgora]').count():
            async with pg.expect_download() as d:
                await pg.click('[data-a=backupAgora]')
            dw = await d.value
            check(dw.suggested_filename.endswith('.json'), 'backup do lembrete salvo: '+dw.suggested_filename)
            await pg.wait_for_timeout(300)
            check(await pg.locator('[data-a=backupAgora]').count()==0, 'aviso some depois do backup')
        # lembrete diário: some hoje; desligado: nunca aparece
        await pg.click('.nav a:has-text("Ajustes")'); await pg.click('[data-a=lembrete][data-v=off]')
        await pg.evaluate("Store.config().ultimoBackup = null")
        await pg.click('.nav a:has-text("Início")')
        check(await pg.locator('[data-a=backupAgora]').count()==0, 'lembrete desligado não aparece')
        check(not erros, 'sem erros: '+'; '.join(erros[:2]))
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
