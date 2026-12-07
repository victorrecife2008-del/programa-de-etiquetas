// Impressão direta em impressora térmica Bluetooth (só no app Android).
// A etiqueta é desenhada a 203 dpi (8 pontos/mm), vira imagem preto e branco
// e é enviada em TSPL (impressoras de etiqueta), ESC/POS (impressoras de recibo)
// ou no protocolo próprio da NIIMBOT (B1, B21, D110…).
const BtPrinter = (() => {
  const KEY = 'etiquetas-producao.impressora';
  const PONTOS_MM = 8;
  const nativo = () => {
    const C = window.Capacitor;
    if (!C) return false;
    return typeof C.isNativePlatform === 'function' ? C.isNativePlatform() : (C.platform && C.platform !== 'web');
  };
  const chamar = (metodo, opcoes) => {
    const C = window.Capacitor;
    if (C.nativePromise) return C.nativePromise('BluetoothPrinter', metodo, opcoes || {});
    return C.Plugins.BluetoothPrinter[metodo](opcoes || {});
  };

  function config() {
    let c = {};
    try { c = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { c = {}; }
    return Object.assign({ endereco: '', nome: '', linguagem: 'tspl', gap: 2, inverter: false, densidade: 8, densNiim: 3 }, c);
  }
  // girar: 0 | 90 | 270; se nunca foi escolhido, a Oasis (OIA-8380) puxa a etiqueta em pé
  function girarDe(c) {
    if (c.girar === undefined || c.girar === null || c.girar === '') return /OIA|8380|8381|OASIS/i.test(c.nome || '') ? 90 : 0;
    return Number(c.girar) || 0;
  }
  function salvar(parcial) {
    const c = Object.assign(config(), parcial);
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* ok */ }
    return c;
  }

  // Imagem 1 bit por ponto; bit 1 = preto. Largura arredondada para bytes inteiros.
  function rasterizar(canvas) {
    const w = canvas.width, h = canvas.height, bpr = Math.ceil(w / 8);
    const px = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    const out = new Uint8Array(bpr * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        if (px[i + 3] > 128 && lum < 140) out[y * bpr + (x >> 3)] |= 0x80 >> (x & 7);
      }
    }
    return { bpr, h, dados: out };
  }
  const ascii = (s) => new TextEncoder().encode(s);
  function juntar(partes) {
    const total = partes.reduce((s, p) => s + p.length, 0), out = new Uint8Array(total);
    let o = 0; partes.forEach((p) => { out.set(p, o); o += p.length; });
    return out;
  }

  // TSPL: no comando BITMAP, bit 0 imprime (preto) e bit 1 fica em branco.
  function tspl(img, wMm, hMm, n, c) {
    const bits = new Uint8Array(img.dados.length);
    for (let i = 0; i < bits.length; i++) bits[i] = c.inverter ? img.dados[i] : (~img.dados[i]) & 0xff;
    return juntar([
      ascii('SIZE ' + wMm + ' mm,' + hMm + ' mm\r\nGAP ' + c.gap + ' mm,0 mm\r\nDIRECTION 1,0\r\nREFERENCE 0,0\r\nDENSITY ' + c.densidade + '\r\nCLS\r\n' +
        'BITMAP 0,0,' + img.bpr + ',' + img.h + ',0,'),
      bits,
      ascii('\r\nPRINT ' + n + ',1\r\n')
    ]);
  }
  // ESC/POS: comando de imagem GS v 0, bit 1 imprime (preto).
  function escpos(img, n, c) {
    const bits = c.inverter ? img.dados.map((b) => (~b) & 0xff) : img.dados;
    const cab = new Uint8Array([0x1d, 0x76, 0x30, 0x00, img.bpr & 0xff, (img.bpr >> 8) & 0xff, img.h & 0xff, (img.h >> 8) & 0xff]);
    const partes = [new Uint8Array([0x1b, 0x40])];
    for (let i = 0; i < n; i++) partes.push(cab, bits, new Uint8Array([0x1b, 0x64, 0x03]));
    return juntar(partes);
  }
  function base64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  // Diagnóstico: guarda as últimas trocas com a impressora para eu conseguir analisar.
  let diag = [];
  const hex = (b) => Array.from(b.length > 24 ? b.subarray(0, 24) : b, (x) => x.toString(16).padStart(2, '0')).join(' ') + (b.length > 24 ? ' …(' + b.length + ' bytes)' : '');
  function registrar(t) {
    const linhas = t.startsWith('→ 55 55 8') ? null : t; // não guarda cada linha da imagem
    if (!linhas) return;
    diag.push(new Date().toISOString().slice(11, 23) + ' ' + t);
    if (diag.length > 80) diag = diag.slice(-80);
    try { localStorage.setItem(KEY + '.diag', JSON.stringify(diag)); } catch (e) { /* ok */ }
  }
  function diagnostico() {
    let d = diag;
    if (!d.length) { try { d = JSON.parse(localStorage.getItem(KEY + '.diag') || '[]'); } catch (e) { d = []; } }
    const c = config();
    return 'Impressora: ' + c.nome + ' ' + c.endereco + ' tipo ' + c.linguagem + ' intensidade ' + c.densNiim + '\n' + d.join('\n');
  }
  // ---------- NIIMBOT (B1 e modelos de 2024 em diante) ----------
  // Pacote: 55 55 | comando | tamanho | dados | xor(comando..dados) | AA AA. Números de 2 bytes em big-endian.
  const NIIM_LARG_MAX = 384; // cabeça de 48 mm a 203 dpi
  const ehNiimbot = (nome) => /^(B1|B18|B21|B3S|B203|D11|D110|D101|K3)\b/i.test(String(nome || '').replace(/[-_ ].*$/, ''));
  function pacoteNiim(cmd, dados) {
    const d = dados || [];
    let cs = cmd ^ d.length;
    d.forEach((b) => { cs ^= b; });
    return [0x55, 0x55, cmd, d.length].concat(d, [cs & 0xff, 0xaa, 0xaa]);
  }
  const u16 = (n) => [(n >> 8) & 0xff, n & 0xff];
  // Linhas da imagem: linhas iguais seguidas viram uma só com contador de repetição; linhas vazias usam o comando curto.
  function linhasNiim(img) {
    const out = [], bpr = img.bpr;
    const linha = (y) => img.dados.subarray(y * bpr, (y + 1) * bpr);
    const iguais = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
    const conta = (arr) => { let n = 0; arr.forEach((b) => { while (b) { n += b & 1; b >>= 1; } }); return n; };
    let y = 0;
    while (y < img.h) {
      const l = linha(y);
      let rep = 1;
      while (y + rep < img.h && rep < 255 && iguais(l, linha(y + rep))) rep++;
      const pretos = conta(l);
      if (!pretos) out.push(pacoteNiim(0x84, u16(y).concat([rep])));
      else {
        // contagem de pretos em 3 partes de 16 bytes (como a cabeça de 384 pontos)
        const partes = [0, 1, 2].map((k) => Math.min(255, conta(l.subarray(k * 16, (k + 1) * 16))));
        out.push(pacoteNiim(0x85, u16(y).concat(partes, [rep], Array.from(l))));
      }
      y += rep;
    }
    return out;
  }
  function deBase64(b64) {
    const bin = atob(b64 || ''), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // Conversa com a impressora: guarda o que chega e separa os pacotes de resposta.
  function canalNiim(enviarBytes, receberBytes) {
    let buf = [];
    function extrair() {
      const pac = [];
      for (;;) {
        let i = 0;
        while (i + 1 < buf.length && !(buf[i] === 0x55 && buf[i + 1] === 0x55)) i++;
        if (i) buf = buf.slice(i);
        if (buf.length < 7) break;
        const len = buf[3], tot = len + 7;
        if (buf.length < tot) break;
        if (buf[tot - 2] !== 0xaa || buf[tot - 1] !== 0xaa) { buf = buf.slice(2); continue; }
        pac.push({ cmd: buf[2], dados: buf.slice(4, 4 + len) });
        buf = buf.slice(tot);
      }
      return pac;
    }
    let fila = [];
    async function esperar(cmds, ms) {
      const fim = Date.now() + ms;
      for (;;) {
        const i = fila.findIndex((p) => cmds.includes(p.cmd) || p.cmd === 0xdb);
        if (i >= 0) {
          const p = fila.splice(i, 1)[0];
          if (p.cmd === 0xdb) throw new Error('NIIM_ERRO:' + (p.dados[0] || 0));
          return p;
        }
        const resta = fim - Date.now();
        if (resta <= 0) return null;
        const chegou = await receberBytes(Math.min(resta, 400));
        if (chegou.length) { buf = buf.concat(Array.from(chegou)); fila = fila.concat(extrair()); }
      }
    }
    async function pedir(cmd, dados, resp, ms) {
      await enviarBytes(new Uint8Array(pacoteNiim(cmd, dados)));
      const r = await esperar(resp, ms || 2500);
      if (!r) throw new Error('NIIM_SEM_RESPOSTA');
      return r;
    }
    return { pedir, esperar, enviar: enviarBytes };
  }
  // Sequência da B1: densidade, tipo de etiqueta, início, página (tamanho + linhas), fim da página,
  // acompanha o status até imprimir todas as cópias e encerra.
  async function trabalhoNiim(canal, img, n, c) {
    await canal.enviar(new Uint8Array([0x03, 0x55, 0x55, 0xc1, 0x01, 0x01, 0xc1, 0xaa, 0xaa]));
    await canal.esperar([0xc2], 1500);
    await canal.pedir(0x21, [Math.max(1, Math.min(5, c.densNiim || 3))], [0x31]);
    await canal.pedir(0x23, [1], [0x33]); // 1 = etiqueta com vão
    const ini = await canal.pedir(0x01, u16(n).concat([0, 0, 0, 0, 0]), [0x02]);
    if (ini.dados[0] === 0) throw new Error('NIIM_RECUSOU');
    await canal.pedir(0x03, [1], [0x04]);
    await canal.pedir(0x13, u16(img.h).concat(u16(img.bpr * 8), u16(n)), [0x14]);
    const linhas = linhasNiim(img);
    for (let i = 0; i < linhas.length; i += 40) {
      await canal.enviar(new Uint8Array([].concat.apply([], linhas.slice(i, i + 40))));
    }
    await canal.pedir(0xe3, [1], [0xe4], 4000);
    const fim = Date.now() + 20000 + n * 4000;
    let erroSeguido = 0;
    for (;;) {
      const st = await canal.pedir(0xa3, [1], [0xb3], 3000);
      const d = st.dados;
      if (((d[0] << 8) | d[1]) >= n) break;
      // erro no status: só desiste se ele se repetir (evita parar por engano)
      if (d.length >= 10 && d[6]) { erroSeguido++; if (erroSeguido >= 6) throw new Error('NIIM_ERRO:' + d[6]); } else erroSeguido = 0;
      if (Date.now() > fim) throw new Error('NIIM_DEMOROU');
      await new Promise((r) => setTimeout(r, 300));
    }
    for (let k = 0; k < 10; k++) {
      const r = await canal.pedir(0xf3, [1], [0xf4], 2000);
      if (r.dados[0]) break;
      await new Promise((ok) => setTimeout(ok, 300));
    }
  }
  // A B1 imprime no máximo 48 mm de largura: etiquetas mais largas são reduzidas para caber.
  function caberNaCabeca(canvas) {
    if (canvas.width <= NIIM_LARG_MAX) return canvas;
    const f = NIIM_LARG_MAX / canvas.width, c2 = document.createElement('canvas');
    c2.width = NIIM_LARG_MAX; c2.height = Math.round(canvas.height * f);
    const g = c2.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c2.width, c2.height);
    g.drawImage(canvas, 0, 0, c2.width, c2.height);
    return c2;
  }
  async function imprimirNiim(canvas, n, c) {
    const img = rasterizar(caberNaCabeca(canvas));
    const via = await chamar('abrir', { endereco: c.endereco, nome: c.nome, modo: 'auto' });
    registrar('conectou via ' + ((via && via.via) || '?') + ((via && via.log) ? ' (' + via.log + ')' : ''));
    const canal = canalNiim(
      (bytes) => { registrar('→ ' + hex(bytes)); return chamar('enviar', { dados: base64(bytes), pausa: 10 }); },
      async (ms) => { const b = deBase64(((await chamar('receber', { ms })) || {}).dados); if (b.length) registrar('← ' + hex(b)); return b; }
    );
    try { await trabalhoNiim(canal, img, n, c); registrar('ok: ' + n + ' etiqueta(s)'); }
    catch (e) { registrar('erro: ' + ((e && e.message) || e)); throw e; }
    finally { try { await chamar('fechar'); } catch (e) { /* ok */ } }
  }

  // ---------- NIIMBOT pelo Bluetooth do computador (Web Bluetooth do Chrome/Edge) ----------
  const NIIM_SVC = 'e7810a71-73ae-499d-8c15-faa9aef0c3f2';
  const NIIM_CH = 'bef8d6c9-9c21-4c9e-b632-bd58c1009f9f';
  const KEY_WEB = KEY + '.web';
  const Web = (() => {
    let dev = null, ch = null, chegou = [];
    const disponivel = () => !nativo() && !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
    function cfg() { let c = {}; try { c = JSON.parse(localStorage.getItem(KEY_WEB) || '{}') || {}; } catch (e) { c = {}; } return Object.assign({ id: '', nome: '', densNiim: 3 }, c); }
    function salvarCfg(p) { const c = Object.assign(cfg(), p); try { localStorage.setItem(KEY_WEB, JSON.stringify(c)); } catch (e) { /* ok */ } return c; }
    const aoChegar = (e) => { const v = e.target.value; chegou.push(new Uint8Array(v.buffer, v.byteOffset, v.byteLength).slice()); };
    async function ligarGatt() {
      if (!dev.gatt.connected) await dev.gatt.connect();
      const sv = await dev.gatt.getPrimaryService(NIIM_SVC);
      ch = await sv.getCharacteristic(NIIM_CH);
      ch.removeEventListener('characteristicvaluechanged', aoChegar);
      ch.addEventListener('characteristicvaluechanged', aoChegar);
      await ch.startNotifications();
      registrar('computador: conectado a ' + dev.name);
    }
    // escolher = true abre a lista do navegador (precisa ser logo depois de um clique)
    async function conectar(escolher) {
      if (!disponivel()) throw new Error('WEB_SEM_BT');
      if (!dev && !escolher && navigator.bluetooth.getDevices) {
        try { const ds = await navigator.bluetooth.getDevices(); dev = ds.find((d) => d.id === cfg().id) || null; } catch (e) { /* ok */ }
      }
      if (!dev || escolher) {
        try {
          dev = await navigator.bluetooth.requestDevice({
            filters: [{ services: [NIIM_SVC] }].concat(['B1', 'B18', 'B21', 'B3', 'B203', 'D11', 'D110', 'D101', 'K3'].map((p) => ({ namePrefix: p }))),
            optionalServices: [NIIM_SVC]
          });
        } catch (e) { if (/cancel|NotFound/i.test(String(e && (e.name + e.message)))) throw new Error('WEB_CANCELADO'); throw e; }
        dev.addEventListener('gattserverdisconnected', () => { ch = null; registrar('computador: desconectou'); });
        salvarCfg({ id: dev.id, nome: dev.name || 'NIIMBOT' });
      }
      if (!ch || !dev.gatt.connected) {
        let ultimo;
        for (let t = 0; t < 3; t++) {
          try { await ligarGatt(); return dev; } catch (e) { ultimo = e; registrar('computador: tentativa ' + (t + 1) + ' falhou: ' + (e && e.message)); await new Promise((r) => setTimeout(r, 500)); }
        }
        throw new Error('CONEXAO: ' + (ultimo && ultimo.message));
      }
      return dev;
    }
    const conectado = () => !!(dev && dev.gatt.connected && ch);
    async function escrever(bytes) {
      for (let i = 0; i < bytes.length; i += 180) {
        const parte = bytes.subarray(i, i + 180);
        if (ch.writeValueWithoutResponse) await ch.writeValueWithoutResponse(parte); else await ch.writeValue(parte);
      }
    }
    async function imprimir(desenhar, t, n) {
      await conectar(false);
      const canvas = document.createElement('canvas');
      desenhar(canvas, PONTOS_MM);
      const img = rasterizar(caberNaCabeca(canvas));
      chegou = [];
      // pacote a pacote (as linhas da imagem vêm juntas num envio; aqui separa de novo)
      const enviar = async (bytes) => {
        registrar('→ ' + hex(bytes));
        let i = 0, k = 0;
        while (i < bytes.length) {
          const tot = bytes[i + 3] + 7;
          await escrever(bytes.subarray(i, i + tot));
          i += tot; k++;
          if (k % 8 === 0) await new Promise((r) => setTimeout(r, 8));
        }
      };
      const receber = async (ms) => {
        const fim = Date.now() + ms;
        while (!chegou.length && Date.now() < fim) await new Promise((r) => setTimeout(r, 15));
        await new Promise((r) => setTimeout(r, 30));
        const partes = chegou; chegou = [];
        const out = new Uint8Array(partes.reduce((s, p) => s + p.length, 0));
        let o = 0; partes.forEach((p) => { out.set(p, o); o += p.length; });
        if (out.length) registrar('← ' + hex(out));
        if (!out.length && !conectado()) throw new Error('CONEXAO: a impressora desconectou');
        return out;
      };
      const canal = canalNiim(async (b) => {
        // o Connect (03 55 55 …) vai inteiro; o resto, pacote a pacote
        if (b[0] === 0x03) { registrar('→ ' + hex(b)); return escrever(b); }
        return enviar(b);
      }, receber);
      try { await trabalhoNiim(canal, img, n, { densNiim: cfg().densNiim }); registrar('ok (computador): ' + n + ' etiqueta(s)'); }
      catch (e) { registrar('erro (computador): ' + ((e && e.message) || e)); throw e; }
    }
    function desconectar() { try { if (dev && dev.gatt.connected) dev.gatt.disconnect(); } catch (e) { /* ok */ } ch = null; }
    return { disponivel, cfg, salvar: salvarCfg, conectar, conectado, imprimir, desconectar };
  })();

  function erroAmigavel(e) {
    const m = String((e && (e.message || e.code)) || e || '');
    if (/WEB_SEM_BT/.test(m)) return 'Este navegador não fala com Bluetooth. Use o Google Chrome ou o Microsoft Edge no computador, com o Bluetooth do computador ligado.';
    if (/WEB_CANCELADO/.test(m)) return 'Nenhuma impressora escolhida. Ligue a NIIMBOT, deixe perto do computador e escolha ela na lista.';
    if (/NetworkError|GATT|Bluetooth adapter/i.test(m)) return 'Não consegui conectar pelo Bluetooth do computador. Confira se o Bluetooth do computador está ligado, se a impressora está ligada e se o app oficial da NIIMBOT está fechado.';
    if (/PERMISSAO_BUSCA/.test(m)) return 'Para procurar a impressora, o app precisa da permissão "Dispositivos por perto" (ou Localização, nos celulares mais antigos). Toque em Permitir quando o celular perguntar.';
    if (/PAREAMENTO_RECUSADO/.test(m)) return 'O pareamento foi recusado. Se o celular pediu um código, tente 0000 ou 1234.';
    if (/PAREAMENTO_DEMOROU|PAREAMENTO_FALHOU/.test(m)) return 'Não consegui parear. Desligue e ligue a impressora, deixe perto do celular e tente de novo.';
    if (/DESLIGADO/.test(m)) return 'O Bluetooth do celular está desligado. Ligue e tente de novo.';
    if (/SEM_BLUETOOTH/.test(m)) return 'Este celular não tem Bluetooth.';
    if (/PERMISSAO/.test(m)) return 'O app precisa de permissão para usar o Bluetooth. Toque em Permitir quando o celular perguntar.';
    if (/NIIM_ERRO:(\d+)/.test(m)) {
      const cod = Number(m.match(/NIIM_ERRO:(\d+)/)[1]);
      const txt = { 1: 'a tampa está aberta', 2: 'acabaram as etiquetas', 3: 'a bateria está fraca', 4: 'problema na bateria', 5: 'a impressão foi cancelada na impressora', 6: 'os dados chegaram com erro', 7: 'a cabeça está quente demais, espere esfriar', 8: 'problema na saída da etiqueta', 9: 'a impressora está ocupada', 11: 'temperatura baixa', 16: 'o rolo de etiqueta não é o esperado', 17: 'não conseguiu ajustar o tipo de etiqueta', 19: 'não conseguiu ajustar a intensidade', 20: 'falha ao ler o chip do rolo de etiquetas (use o rolo original NIIMBOT ou recoloque o rolo)', 22: 'falha de comunicação', 23: 'desconectou' }[cod];
      return 'A impressora parou: ' + (txt || 'erro ' + cod) + '. Confira e tente de novo.';
    }
    if (/NIIM_SEM_RESPOSTA|NIIM_RECUSOU/.test(m)) return 'A NIIMBOT não respondeu. Desligue e ligue a impressora, confira se o app oficial NIIMBOT está fechado e tente de novo.';
    if (/NIIM_DEMOROU/.test(m)) return 'A impressora demorou demais para terminar. Confira se saiu a etiqueta.';
    if (/CONEXAO/.test(m)) return 'Não consegui conectar na impressora. Confira se ela está ligada e perto do celular.';
    return 'Falha ao imprimir: ' + m;
  }

  // O próprio app liga o Bluetooth, procura aparelhos por perto e pareia.
  const ligar = () => chamar('ligar');
  async function procurar(segundos) {
    const r = await chamar('procurar', { segundos: segundos || 12 });
    return ((r && r.dispositivos) || []).filter((d) => d.nome || d.pareado);
  }
  // Senha de pareamento: Oasis (OIA-8380/8381) usa 1234; a maioria das outras, 0000. Tenta a provável e depois a outra.
  const parear = async (endereco, nome) => {
    const pins = /OIA|8380|8381|oasis/i.test(nome || '') ? ['1234', '0000'] : ['0000', '1234'];
    let erro;
    for (const pin of pins) {
      try { return await chamar('parear', { endereco, pin }); }
      catch (e) { erro = e; if (!/RECUSADO|FALHOU/i.test(String(e && (e.message || e)))) break; }
    }
    throw erro;
  };
  // Parece impressora? (para mostrar primeiro na lista)
  const pareceImpressora = (nome) => ehNiimbot(nome) || /print|impress|label|etiq|thermal|term|pos|xp-|mht|zj|gprinter|munbyn|phomemo|^m\d{2}|^d\d{2}|^q\d|^p\d|tsc|zebra|elgin|bematech|knup|hprt|jk-/i.test(String(nome || ''));

  async function listar() {
    const r = await chamar('listar');
    return (r && r.dispositivos) || [];
  }
  // desenhar(canvas, pontosPorMm) desenha a etiqueta; t = { w, h } em mm
  async function imprimir(desenhar, t, n) {
    const c = config();
    if (!c.endereco) throw new Error('SEM_IMPRESSORA');
    const canvas = document.createElement('canvas');
    desenhar(canvas, PONTOS_MM);
    if (c.linguagem === 'niimbot') return imprimirNiim(canvas, n, c);
    // Etiqueta "em pé" (o lado menor passa pela cabeça): gira o desenho e inverte o tamanho
    const g = girarDe(c);
    let cv = canvas, w = t.w, h = t.h;
    if (g) {
      cv = document.createElement('canvas'); cv.width = canvas.height; cv.height = canvas.width;
      const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
      x.translate(cv.width / 2, cv.height / 2); x.rotate(g * Math.PI / 180); x.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
      w = t.h; h = t.w;
    }
    const img = rasterizar(cv);
    const bytes = c.linguagem === 'escpos' ? escpos(img, n, c) : tspl(img, w, h, n, c);
    await chamar('imprimir', { endereco: c.endereco, dados: base64(bytes) });
  }
  async function compartilhar(nome, dados, mime) {
    const bytes = typeof dados === 'string' ? new TextEncoder().encode(dados) : (dados instanceof Uint8Array ? dados : new Uint8Array(dados));
    await chamar('compartilhar', { nome, mime, dados: base64(bytes) });
  }
  return { disponivel: nativo, Web, config, salvar, girarDe, diagnostico, listar, ligar, procurar, parear, pareceImpressora, imprimir, compartilhar, erroAmigavel, ehNiimbot, _pacoteNiim: pacoteNiim, _linhasNiim: linhasNiim, _canalNiim: canalNiim, _trabalhoNiim: trabalhoNiim, _rasterizar: rasterizar, _tspl: tspl, _escpos: escpos };
})();
