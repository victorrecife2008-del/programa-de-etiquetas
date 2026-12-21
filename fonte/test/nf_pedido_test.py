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
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':420,'height':900})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        # chave: dígito verificador
        k = await pg.evaluate("""(() => { const base = '2612' + '1226135660000173' + '55' + '001' + '000555123' + '1' + '12345678'; let soma = 0, peso = 2; for (let i = base.length - 1; i >= 0; i--) { soma += Number(base[i]) * peso; peso = peso === 9 ? 2 : peso + 1; } const r = soma % 11, dv = r < 2 ? 0 : 11 - r;
          const a = Store.lerChaveNfe(base + dv), e = Store.lerChaveNfe(base + ((dv + 1) % 10)); return [a.valida, a.numero, a.serie, a.cnpj, e.valida, Store.lerChaveNfe('555123').numero, base + dv]; })()""")
        check(k[0] and k[1] == '555123' and k[2] == '1' and k[3] == '26135660000173' and not k[4] and k[5] == '555123', f'lê número, série e CNPJ da chave e confere o dígito: {k[:6]}')
        chave = k[6]
        L = await pg.evaluate("Store.minhaLoja()")
        pid = await pg.evaluate("""(L) => { const p = Store.novoPedido({ fornecedor: 'Frios Teste', loja: L, dia: Store.diaKey(new Date()), seq: 7,
            itens: [{ nome: 'QUEIJO NF', qtd: 10, unidade: 'KG', preco: 30 }, { nome: 'PRESUNTO NF', qtd: 5, unidade: 'KG', preco: 17 }], valor: 385 }); Store.salvarPedido(p);
          const d = (h) => { const x = new Date(); x.setHours(h, 0, 0, 0); return x.toISOString(); };
          Store.importarMovimentos(L, [{ em: d(8), nome: 'QUEIJO NF', motivo: 'Entrada por NF', qtd: 8, unidade: 'KG', custo: 30, ident: 'NF: 555123' }, { em: d(8), nome: 'PRESUNTO NF', motivo: 'Entrada por NF', qtd: 5, unidade: 'KG', custo: 20, ident: 'NF: 555123' }, { em: d(8), nome: 'BACON NF', motivo: 'Entrada por NF', qtd: 2, unidade: 'KG', custo: 25, ident: 'NF: 555123' }, { em: d(8), nome: 'QUEIJO NF', motivo: 'Entrada por NF', qtd: 99, unidade: 'KG', custo: 30, ident: 'NF: 777' }], {});
          return p.id; }""", L)
        await pg.wait_for_timeout(500)
        await ir(pg, '#/pedidos/' + pid)
        t = await pg.inner_text('main')
        check('A nota é pedida na hora de conferir' in t, 'antes da conferência: avisa que a nota é pedida na conferência')
        await pg.click('[data-a="receber"]'); await pg.wait_for_selector('#nf-bloco')
        check('Escanear a nota' in await pg.inner_text('#nf-bloco'), 'a conferência tem o bloco da nota fiscal')
        await pg.click('[data-m="todos"]'); await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(200)
        check(await pg.locator('#nf-bloco').count() == 1 and 'sem nota' in (await pg.inner_text('.toast')).lower(), 'não deixa confirmar sem a nota (ou marcar "Chegou sem nota")')
        # foto sem código de barras: avisa para digitar
        import base64
        png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
        pathlib.Path('test/nf.png').write_bytes(png)
        await pg.set_input_files('#nf-cam', 'test/nf.png'); await pg.wait_for_timeout(800)
        check('Foto da nota anexada' in await pg.inner_text('#nf-bloco'), 'a foto da nota fica anexada')
        await pg.click('[data-m="x1"][data-i="0"]'); await pg.click('[data-m="x1"][data-i="1"]')  # desmarca tudo (para o preencher valer)
        await pg.click('[data-m="x1"][data-i="0"]'); await pg.click('[data-m="x1"][data-i="1"]')
        await pg.fill('#nf-num', chave); await pg.wait_for_timeout(1200)
        bl = await pg.inner_text('#nf-bloco')
        check('Chave válida' in bl and 'NF nº 555123' in bl and 'Preencher com o que veio na nota (2 itens)' in bl, f'digitando a chave: mostra a NF e oferece preencher pela nota: {bl!r}')
        await pg.click('[data-m="nfPreencher"]'); await pg.wait_for_timeout(200)
        md = await pg.inner_text('.modal')
        check('chegou 8 de 10' in md and 'chegou 5' in md, f'preenche as quantidades pela nota')
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(300)
        check('boleto' in (await pg.inner_text('.toast')).lower() and await pg.locator('#nf-bloco').count() == 1, 'não confirma sem o boleto (ou "Sem boleto")')
        await pg.click('[data-m="bolSem"]'); await pg.wait_for_timeout(100)
        await pg.click('[data-m="fim"]'); await pg.wait_for_timeout(800)
        nf = await pg.evaluate("(id) => Store.pedido(id).nf", pid)
        check(nf and nf['numero'] == '555123' and nf['chave'] == chave and nf['anexo'] and nf['cnpj'] == '26135660000173', f'a nota fica guardada no pedido (com a foto): {nf and nf.get("numero")}')
        await pg.wait_for_timeout(800)
        t = await pg.inner_text('main')
        check('NF nº 555123' in t and 'Pedido × nota' in t, 'a tela do pedido mostra a nota e a conciliação')
        check('veio a menos: 8' in t and 'preço na nota R$ 20,00' in t and 'BACON NF' in t and 'fora do pedido' in t, f'concilia: queijo a menos, preço do presunto diferente, bacon fora do pedido')
        check('QUEIJO NF · 99' not in t, 'não mistura com outra NF')
        await pg.screenshot(path='test/shots/nf-pedido.png', full_page=True)
        lst = await pg.evaluate("(id) => { const p = Store.pedido(id); return !!p.nf.anexo && p.nf.anexo.partes >= 1; }", pid)
        check(lst, 'foto salva nos anexos')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
