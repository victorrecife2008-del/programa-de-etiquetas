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
        # cotação é só de Boa Viagem, mesmo vendo outra loja
        await pg.click('.nav a:has-text("Cotação")'); await pg.wait_for_timeout(200)
        check('Nova cotação · Boa Viagem' in await pg.inner_text('body'), 'cotação sempre de Boa Viagem mesmo vendo Olinda')
        await pg.click('[data-a=cotNova]'); await pg.wait_for_timeout(300)
        check(await pg.evaluate("Store.cotacoes().map(c => c.loja).join()") == 'Boa Viagem' and 'Boa Viagem' in await pg.inner_text('body'), 'nova cotação criada para Boa Viagem')
        await pg.click('.voltar'); await pg.wait_for_timeout(200)
        await pg.select_option('#loja-ativa', 'Boa Viagem'); await pg.wait_for_timeout(200)
        # equipe: dar a Bia acesso também a Olinda
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/equipe'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        check('Casa Forte' in await pg.inner_text('body'), 'equipe mostra as lojas de cada pessoa')
        await pg.click('[data-a=editarUsuario][data-id=uid-bia]'); await pg.wait_for_timeout(200)
        await pg.click('.modal [data-m=lojaAc][data-v="Olinda"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='test/shots/multiloja-equipe.png')
        await pg.click('.modal [data-m=lojaAc][data-v="Olinda"]'); await pg.click('.modal [data-m=lojaAc][data-v="Olinda"]'); await pg.wait_for_timeout(200)
        bia = await pg.evaluate("Store.usuarios().find(u => u.uid === 'uid-bia')")
        check(bia['lojas'] == ['Casa Forte', 'Olinda'] and bia['loja'] == 'Casa Forte', f'lojas da Bia salvas: {bia.get("lojas")}')
        await pg.click('.modal [data-m=lojaAc][data-v="Casa Forte"]'); await pg.click('.modal [data-m=lojaAc][data-v="Olinda"]'); await pg.wait_for_timeout(200)
        bia = await pg.evaluate("Store.usuarios().find(u => u.uid === 'uid-bia')")
        check(bia['lojas'] == ['Olinda'], 'não deixa ficar sem nenhuma loja')
        await pg.click('.modal [data-m=lojaAc][data-v="Casa Forte"]'); await pg.wait_for_timeout(200)
        await pg.click('.modal [data-m=fechar]')
        await pg.click('[data-a=novoUsuario]'); await pg.wait_for_timeout(200)
        check(await pg.locator('.modal [data-m=lojaAc]').count() == 5, 'cadastro novo tem as lojas para marcar')
        await pg.click('.modal [data-m=papel][data-v=admin]'); await pg.wait_for_timeout(100)
        check('todas as lojas' in await pg.inner_text('.modal'), 'administrador: todas as lojas')
        await pg.click('.modal [data-m=nao]')
        await pg.click('[aria-label=Voltar]'); await pg.wait_for_timeout(200)
        await pg.evaluate("(() => { const a = document.createElement('a'); a.href = '#/inicio'; document.body.appendChild(a); a.click(); })()"); await pg.wait_for_timeout(300)
        await pg.click('.nav a:has-text("Início")'); await pg.click('[data-a=sairTopo]'); await pg.click('.modal-fundo [data-m=sim]')
        await pg.wait_for_selector('#l-email')
        await pg.fill('#l-email', 'bia@loja.com'); await pg.fill('#l-senha','senha-bia'); await pg.click('#f-login button[type=submit]')
        await pg.wait_for_selector('.nav'); await pg.wait_for_timeout(400)
        check(await pg.locator('.nav a:has-text("Cotação")').count() == 0 and await pg.evaluate("Store.cotacoes().length") == 0, 'quem é só de Casa Forte não vê a cotação')
        opts = await pg.eval_on_selector_all('#loja-ativa option', 'os => os.map(o => o.value)')
        check(opts == ['Casa Forte', 'Olinda'], f'responsável troca só entre as lojas liberadas: {opts}')
        v = await vis(); print(v)
        check(v['p']=='Casa Forte' and v['l']=='Pudim Casa Forte' and v['t']=='T-CF' and v['r']=='R-CF', 'responsável começa na loja dele e vê só ela')
        check(await pg.evaluate("Store.escolherLoja('Piedade')") is False, 'não consegue entrar numa loja não liberada')
        await pg.select_option('#loja-ativa', 'Olinda'); await pg.wait_for_timeout(300)
        v = await vis(); print(v)
        check(v['p']=='Olinda' and v['l']=='Torta Olinda' and v['t']=='T-OL', 'responsável vê Olinda ao trocar')
        await pg.select_option('#loja-ativa', 'Casa Forte'); await pg.wait_for_timeout(200)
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
