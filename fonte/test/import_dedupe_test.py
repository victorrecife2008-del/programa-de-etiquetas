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
        ctx=await b.new_context(viewport={'width':420,'height':900})
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        await ctx.route('**/fonts.g*/**', lambda r: r.abort())
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', await pg.evaluate('FirebaseSync.DONO')); await pg.fill('#l-senha','senha-teste'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav')
        r = await pg.evaluate("""(async () => {
          const L = 'Boa Viagem', d = (h) => new Date(2026, 11, 7, h, 0).toISOString();
          const vendas = [{ em: d(20), nome: 'QUEIJO X', motivo: 'Saída de venda', qtd: -2, unidade: 'UN', ident: 'P1' }, { em: d(22), nome: 'QUEIJO X', motivo: 'Saída de venda', qtd: -1, unidade: 'UN', ident: 'P2' }, { em: d(22), nome: 'QUEIJO X', motivo: 'Saída de venda', qtd: -1, unidade: 'UN', ident: 'P2' }];
          const nf = [{ em: d(10), nome: 'QUEIJO X', motivo: 'Entrada por NF', qtd: 10, unidade: 'UN', ident: 'NF9' }];
          const a = Store.importarMovimentos(L, vendas, { de: '07/12/2026', ate: '07/12/2026' });
          const b = Store.importarMovimentos(L, nf, { de: '07/12/2026', ate: '07/12/2026' });     // relatório só de NF, horário antes das vendas
          const c = Store.importarMovimentos(L, vendas.concat(nf), { de: '07/12/2026', ate: '07/12/2026' }); // tudo de novo
          await new Promise((ok) => setTimeout(ok, 600));
          const ls = await Store.movsSaipos(L, '2026-12-07', '2026-12-07');
          const it = Store.estoqueRel(L).itens.find((i) => i.nome === 'QUEIJO X');
          return { a: [a.novas, a.puladas], b: [b.novas, b.puladas], c: [c.novas, c.puladas], saldo: it.atual, linhas: ls.filter((m) => m.nome === 'QUEIJO X').length, hist: Store.estoqueRel(L).histDia['2026-12-07'].i['queijo-x'] };
        })()""")
        print(r)
        check(r['a'] == [3, 0], 'vendas entram (inclusive duas linhas iguais do mesmo pedido)')
        check(r['b'] == [1, 0], 'relatório de NF do mesmo dia, com horário anterior, também entra')
        check(r['c'] == [0, 4], 'importar tudo de novo não desconta duas vezes')
        check(r['saldo'] == 6 and r['linhas'] == 4 and r['hist'] == 6, f'saldo, linhas guardadas e histórico do dia certos')
        u = await pg.evaluate("""(async () => { const L = 'Boa Viagem', it = Store.estoqueRel(L).itens.find(i => i.nome === 'QUEIJO X'); const doc = JSON.parse(JSON.stringify(Store.estoqueRel(L))); 
          Store.padronizarUnidade(it.id, 'KG'); await new Promise((ok) => setTimeout(ok, 300));
          Store.importarMovimentos(L, [{ em: new Date(2026, 11, 8, 20).toISOString(), nome: 'QUEIJO X', grupo: 'OUTRO GRUPO', motivo: 'Saída de venda', qtd: -1, unidade: 'UN', ident: 'P77' }], {});
          await new Promise((ok) => setTimeout(ok, 300)); const j = Store.estoqueRel(L).itens.find(i => i.nome === 'QUEIJO X'); return [j.unidade, j.grupo !== 'OUTRO GRUPO', j.atual]; })()""")
        check(u[0] == 'KG' and u[2] == 5, f'a Saipos não troca a unidade nem o grupo do nosso sistema: {u}')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
