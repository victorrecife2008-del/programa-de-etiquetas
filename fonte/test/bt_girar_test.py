import asyncio, pathlib, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(); await pg.goto('http://localhost:8765/')
        r=await pg.evaluate("""(async () => {
          let enviado = null;
          window.Capacitor = { isNativePlatform: () => true, Plugins: { BluetoothPrinter: { imprimir: async (o) => { enviado = o; return {}; } } } };
          localStorage.setItem('etiquetas-producao.impressora', JSON.stringify({ endereco: 'AA', nome: 'OIA-8380-B', linguagem: 'tspl' }));
          const d = (cv, k) => { cv.width = 88 * k; cv.height = 58 * k; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); };
          try { await BtPrinter.imprimir(d, { w: 88, h: 58 }, 1); } catch (e) { return 'erro ' + e.message; }
          const txt = atob(enviado.dados).slice(0, 40);
          return { g: BtPrinter.girarDe(BtPrinter.config()), txt };
        })()""")
        print(r); await b.close()
        ok = isinstance(r, dict) and r['g']==90 and 'SIZE 58 mm,88 mm' in r['txt']
        print('OK' if ok else 'FALHA'); sys.exit(0 if ok else 1)
asyncio.run(main())
