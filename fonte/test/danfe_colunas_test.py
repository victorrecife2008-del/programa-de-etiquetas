# DANFE com produtos em colunas (modelo da Comal): quantidade e unidade numa coluna separada, código e NCM na linha de baixo.
# O texto vem de uma leitura real do Tesseract (1ª passada da página + 2ª passada só na tabela, como o app faz).
import asyncio, pathlib, json, sys
from playwright.async_api import async_playwright
falhas=[]
def check(c,m):
    print(('OK   ' if c else 'FALHA')+' '+m)
    if not c: falhas.append(m)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context()
        await ctx.add_init_script('window.__SEED = ' + pathlib.Path('test/seed.json').read_text(encoding='utf-8') + ';')
        await ctx.add_init_script(path='test/firebase_mock.js')
        pg=await ctx.new_page(); await pg.goto('http://localhost:8765/'); await pg.wait_for_function('window.__leitorNota')
        L=json.load(open('test/danfe_comal_ocr.json'))
        r=await pg.evaluate("(L) => ({ itens: window.__leitorNota.itensDaDanfe(L).map((x) => [x.desc, x.qtd, x.un, x.vUnit, x.vTot, x.codigo, x.ncm]), chave: window.__leitorNota.chaveDoTexto(L), num: window.__leitorNota.numeroDoTexto(L) })", L)
        it=r['itens']
        check(len(it)==2, f'achou os 2 produtos: {it}')
        check(it and it[0]==['LOMBO CANADENSE DEFUMADO FRIELLA',32.145,'KG',36.81,1183.26,'2387','16010000'], f'lombo: nome, 32,145 KG, 36,81, 1.183,26, código e NCM: {it[:1]}')
        check(len(it)>1 and it[1][:5]==['MUSSARELA BARRA TIROLEZ',12.5,'KG',29.9,373.75], 'segundo produto certo')
        check(r['chave']=='26261207534303000133550010014851521148951982', 'chave pelo texto, com dígito conferido')
        check(r['num']=='1485152', 'número da nota pelo texto')
        # palavras reais da nota da Comal escaneada pelo celular (2ª passada): "32" "145" (vírgula sumiu) e "118320"
        R=json.load(open('test/danfe_comal_real.json'))
        rr=await pg.evaluate("(L) => window.__leitorNota.itensDaDanfe(L).map((x) => [x.desc, x.qtd, x.un, x.vUnit, x.vTot, x.codigo, x.ncm])", R)
        check(len(rr)==1 and rr[0][0].startswith('LOMBO CANADENSE DEFUMADO FRIELLA') and rr[0][1]==32.145 and rr[0][3]==36.81 and rr[0][2]=='KG' and rr[0][6]=='16010000', f'nota real da Comal: {rr}')
        sem = [x for x in L if x.get('extra')]
        L2 = [x for x in L if not x.get('extra')]
        r2=await pg.evaluate("(L) => window.__leitorNota.itensDaDanfe(L).length", L2)
        print('   só com a 1ª passada:', r2, 'produto(s)')
        await b.close()
asyncio.run(main()); print('FALHAS:',len(falhas)); sys.exit(1 if falhas else 0)
