import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL='http://localhost:8765/'
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
SEMEAR = """(() => { const agora = new Date().toISOString(), dia = Store.diaKey(new Date()), db = firebase.firestore();
  const t = (id, o, d) => db.doc('transferencias/' + id).set({ numero: id, dia, criadoEm: agora, origem: o, destino: d, status: 'enviada', itens: [], recebidos: {}, extras: [] });
  t('T-CF', 'Boa Viagem', 'Casa Forte'); t('T-OL', 'Boa Viagem', 'Olinda');
  const p = (id, loja) => db.doc('pedidos/' + id).set({ fornecedor: 'Forn ' + loja, loja, dia, criadoEm: agora, status: 'pendente' });
  p('p1', 'Casa Forte'); p('p2', 'Olinda'); p('p3', 'Boa Viagem');
  const l = (id, loja, nome) => db.doc('lancamentos/' + id).set(Object.assign({ criadoEm: agora, produtoId: 'x', produtoNome: nome, alergenicos: [], cons: 'refrig', dias: 3, padrao: true,
    manipulacao: agora, validade: agora, dia, validadeDia: dia, lote: 'L-' + id, responsavel: 'a', qtdProd: 1, unidade: 'kg', porcoes: 1, porcoesPorEtq: 1, etiquetas: 1, tamanho: '60x40', status: 'ok', reimpressoes: [] }, loja ? { loja } : {}));
  l('l1', 'Casa Forte', 'Pudim Casa Forte'); l('l2', null, 'Bolo antigo matriz'); l('l3', 'Olinda', 'Torta Olinda');
  const r = (id, loja) => db.doc('requisicoes/' + id).set({ numero: id, dia, criadoEm: agora, lojaNome: loja, modo: 'leitura', tipo: 'pedido', itens: [], status: 'aberta' });
  r('R-CF', 'Casa Forte'); r('R-OL', 'Olinda');
  db.doc('usuarios/uid-bia').set({ nome: 'Bia', email: 'bia@loja.com', papel: 'responsavel', ativo: true, loja: 'Casa Forte' });
  const c = JSON.parse(localStorage.getItem('__mockusers') || '{"victorrecife2008@gmail.com":{"senha":"senha-teste","uid":"uid-dono"}}'); c['bia@loja.com'] = { senha: 'senha-bia', uid: 'uid-bia' }; localStorage.setItem('__mockusers', JSON.stringify(c)); })()"""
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
        await pg.wait_for_selector('.nav'); await pg.evaluate(SEMEAR); await pg.wait_for_timeout(400)
        vis = lambda: pg.evaluate("""({ t: Store.transferencias().map(x => x.numero).sort().join(), p: Store.pedidos().map(x => x.loja).sort().join(), l: Store.doDia(Store.diaKey(new Date())).map(x => x.produtoNome).sort().join(), r: Store.requisicoes().map(x => x.numero).sort().join() })""")
        check(await pg.locator('#loja-ativa').count()==1, 'dono tem seletor de loja')
        v = await vis(); print(v)
        check(v['p']=='Boa Viagem' and v['l']=='Bolo antigo matriz' and v['t']=='T-CF,T-OL' and v['r']=='R-CF,R-OL', 'matriz vê os dela; transferências que saem; requisições de todas')
        await pg.select_option('#loja-ativa', 'Olinda'); await pg.wait_for_timeout(300)
        v = await vis(); print(v)
        check(v['p']=='Olinda' and v['l']=='Torta Olinda' and v['t']=='T-OL' and v['r']=='R-OL', 'dono trocando para Olinda vê só Olinda')
        await pg.click('.nav a:has-text("Pedidos")'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='test/shots/multiloja-dono.png')
        check('Forn Olinda' in await pg.inner_text('body') and 'Forn Casa Forte' not in await pg.inner_text('body'), 'tela de pedidos mostra só Olinda')
        await pg.select_option('#loja-ativa', 'Boa Viagem'); await pg.wait_for_timeout(200)
        await pg.click('.nav a:has-text("Início")'); await pg.click('[data-a=sairTopo]'); await pg.click('.modal-fundo [data-m=sim]')
        await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', 'bia@loja.com'); await pg.fill('#l-senha','senha-bia'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
        check(await pg.locator('#loja-ativa').count()==0 and 'Loja Casa Forte' in await pg.inner_text('.lojabar'), 'responsável vê só a faixa da loja dele, sem trocar')
        v = await vis(); print(v)
        check(v['p']=='Casa Forte' and v['l']=='Pudim Casa Forte' and v['t']=='T-CF' and v['r']=='R-CF', 'responsável de Casa Forte vê só Casa Forte')
        check(await pg.evaluate("Store.escolherLoja('Olinda')") is False, 'responsável não consegue trocar de loja')
        await pg.click('.nav a:has-text("Transferir")'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='test/shots/multiloja-resp.png')
        check('T-OL' not in await pg.inner_text('body'), 'tela de transferências sem as de Olinda')
        q = await pg.evaluate("Object.keys(localStorage).length")
        check(await pg.evaluate("Store.config().matrizNome") == 'Boa Viagem', 'nome da matriz gravado na configuração (usado pelas regras)')
        await pg.evaluate("Store.novoPedido && Store.salvarPedido(Store.novoPedido({ fornecedor: 'Bia forn' }))"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("Store.pedidos().filter(p => p.fornecedor === 'Bia forn').map(p => p.loja).join()") == 'Casa Forte', 'pedido novo do responsável sai com a loja dele')
        check(not erros, f'sem erros: {erros}')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
