// Leitor de código de barras em JavaScript puro (funciona no iPhone, que não tem BarcodeDetector).
// Lê Code 128 (chave de acesso da DANFE, 44 números) e ITF / intercalado 2 de 5 (boleto, 44 números).
const Barras = (() => {
  const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ').map((s) => s.split('').map(Number));

  // distância entre larguras medidas e um padrão: usa as somas barra+espaço vizinhos ("medidas e"), que não mudam com a tinta espalhada
  function dist(runs, i, pad, mod) {
    let tot = 0; for (let k = 0; k < pad.length; k++) tot += runs[i + k];
    const u = tot / mod; let e = 0, cru = 0;
    for (let k = 0; k + 1 < pad.length; k++) e += Math.abs((runs[i + k] + runs[i + k + 1]) / u - (pad[k] + pad[k + 1]));
    for (let k = 0; k < pad.length; k++) cru += Math.abs(runs[i + k] / u - pad[k]);
    return e * 0.7 + cru * 0.3;
  }
  function melhor(runs, i) {
    let b = -1, be = 9;
    for (let s = 0; s < 106; s++) { const e = dist(runs, i, C128[s], 11); if (e < be) { be = e; b = s; } }
    return be < 1.5 ? b : -1;
  }
  // runs: larguras alternadas começando por barra (índices pares = barras)
  function code128(runs) {
    const out = [];
    for (let i = 0; i + 6 <= runs.length; i += 2) {
      const st = melhor(runs, i); if (st < 103 || st > 105) continue;
      if (i > 0 && runs[i - 1] < (runs[i] + runs[i + 1] + runs[i + 2] + runs[i + 3] + runs[i + 4] + runs[i + 5]) / 11 * 4) continue; // precisa de margem branca antes
      let set = st === 105 ? 'C' : st === 104 ? 'B' : 'A', soma = st, pos = 1, j = i + 6, txt = '', ok = false; const vals = [];
      while (j + 6 <= runs.length) {
        if (j + 7 <= runs.length && dist(runs, j, C128[106], 13) < 1.7) { ok = true; break; }
        const v = melhor(runs, j); if (v < 0) break;
        vals.push(v); j += 6;
      }
      if (!ok || vals.length < 2) continue;
      const chk = vals.pop(); vals.forEach((v) => { soma += v * pos++; });
      if (soma % 103 !== chk) continue;
      for (const v of vals) {
        if (set === 'C') { if (v < 100) txt += String(v).padStart(2, '0'); else if (v === 100) set = 'B'; else if (v === 101) set = 'A'; }
        else { if (v === 99) set = 'C'; else if (v === 100) set = 'B'; else if (v === 101) set = 'A'; else if (v < 96) txt += String.fromCharCode(set === 'B' ? v + 32 : (v < 64 ? v + 32 : v - 64)); }
      }
      if (txt) out.push(txt);
    }
    return out;
  }
  const ITF = ['00110', '10001', '01001', '11000', '00101', '10100', '01100', '00011', '10010', '01010'];
  function itf(runs) {
    const out = [];
    for (let i = 0; i + 14 <= runs.length; i += 2) {
      const n = (runs[i] + runs[i + 1] + runs[i + 2] + runs[i + 3]) / 4;
      if (Math.max(runs[i], runs[i + 1], runs[i + 2], runs[i + 3]) > n * 1.7 || Math.min(runs[i], runs[i + 1], runs[i + 2], runs[i + 3]) < n * 0.45) continue;
      if (i > 0 && runs[i - 1] < n * 6) continue; // margem branca
      let j = i + 4, txt = '';
      while (j + 10 <= runs.length) {
        const g = runs.slice(j, j + 10), lim = (Math.min(...g) + Math.max(...g)) / 2;
        if (Math.max(...g) < Math.min(...g) * 1.6) break;
        let a = '', b = '';
        for (let k = 0; k < 5; k++) { a += g[2 * k] > lim ? '1' : '0'; b += g[2 * k + 1] > lim ? '1' : '0'; }
        const da = ITF.indexOf(a), db = ITF.indexOf(b); if (da < 0 || db < 0) break;
        txt += da + '' + db; j += 10;
      }
      // fim: barra larga, espaço estreito, barra estreita
      if (txt.length >= 6 && j + 3 <= runs.length && runs[j] > n * 1.6 && runs[j + 1] < n * 1.7 && runs[j + 2] < n * 1.7) out.push(txt);
    }
    return out;
  }
  // linha de cinza → larguras: corta no meio entre o claro e o escuro de perto (com fração de pixel, aguenta foto borrada)
  function larguras(linha, desl) {
    const n = linha.length, r = Math.max(10, n >> 6);
    let mn = 255, mx = 0; for (let i = 0; i < n; i++) { if (linha[i] < mn) mn = linha[i]; if (linha[i] > mx) mx = linha[i]; }
    if (mx - mn < 40) return null;
    const lo = new Float32Array(n), hi = new Float32Array(n);
    // mínimo e máximo de perto (janela deslizante simples em blocos)
    for (let i = 0; i < n; i += 4) {
      let a = 255, b = 0; const x1 = Math.max(0, i - r), x2 = Math.min(n, i + r + 1);
      for (let k = x1; k < x2; k++) { const v = linha[k]; if (v < a) a = v; if (v > b) b = v; }
      for (let k = i; k < Math.min(n, i + 4); k++) { lo[k] = a; hi[k] = b; }
    }
    const lim = new Float32Array(n);
    for (let i = 0; i < n; i++) lim[i] = hi[i] - lo[i] < (mx - mn) * 0.3 ? (mn + mx) / 2 : lo[i] + (hi[i] - lo[i]) * (0.5 + (desl || 0));
    const bordas = []; let preto = linha[0] < lim[0];
    for (let i = 1; i < n; i++) {
      const p = linha[i] < lim[i];
      if (p !== preto) { const a = linha[i - 1] - lim[i - 1], b = linha[i] - lim[i]; bordas.push(i - 1 + (a === b ? 0.5 : a / (a - b))); preto = p; }
    }
    if (bordas.length < 3) return null;
    const comecaPreto = linha[0] < lim[0];
    const runs = []; for (let k = 1; k < bordas.length; k++) runs.push(bordas[k] - bordas[k - 1]);
    // índice 0 deve ser barra: a 1ª borda é branco→preto se a linha começou clara
    const r0 = comecaPreto ? runs.slice(1) : runs;
    return r0;
  }
  // outra forma, melhor para foto borrada: bordas nos picos da derivada (aguenta barras finas que não ficam bem pretas)
  function bordasDerivada(linha) {
    const n = linha.length; let mn = 255, mx = 0; for (let i = 0; i < n; i++) { if (linha[i] < mn) mn = linha[i]; if (linha[i] > mx) mx = linha[i]; }
    if (mx - mn < 40) return null;
    const d = new Float32Array(n); for (let i = 1; i < n - 1; i++) d[i] = (linha[i + 1] - linha[i - 1]) / 2;
    const T = (mx - mn) * 0.06, ed = [];
    for (let i = 2; i < n - 2; i++) {
      const a = Math.abs(d[i]); if (a < T || a < Math.abs(d[i - 1]) || a <= Math.abs(d[i + 1])) continue;
      const y0 = Math.abs(d[i - 1]), y2 = Math.abs(d[i + 1]), den = y0 - 2 * a + y2, off = den ? 0.5 * (y0 - y2) / den : 0;
      const e = { x: i + off, s: d[i] < 0 ? -1 : 1, a };
      if (ed.length && ed[ed.length - 1].s === e.s) { if (e.a > ed[ed.length - 1].a) ed[ed.length - 1] = e; } else ed.push(e);
    }
    let k = ed.findIndex((e) => e.s < 0); if (k < 0) return null;
    const runs = []; for (let j = k + 1; j < ed.length; j++) runs.push(ed[j].x - ed[j - 1].x);
    return runs;
  }
  // lê uma imagem em cinza (w, h, Uint8 cinza); tenta deitado e em pé
  function lerCinza(w, h, g, quer) {
    const achados = new Map();
    const anota = (t, tipo) => { const k = tipo + ':' + t; achados.set(k, (achados.get(k) || 0) + 1); };
    const passa = (len, nLinhas, pega) => {
      const buf = new Uint8Array(len);
      for (let k = 1; k < nLinhas; k++) {
        pega(k, buf);
        for (const desl of [0, 'd', 0.12, -0.12]) {
          const runs = desl === 'd' ? bordasDerivada(buf) : larguras(buf, desl); if (!runs || runs.length < 30) continue;
          let a = []; if (!quer || quer.includes('code128')) { a = code128(runs); a.forEach((t) => anota(t, 'code128')); }
          let b = []; if (!quer || quer.includes('itf')) { b = itf(runs); b.forEach((t) => anota(t, 'itf')); }
          if (a.length || b.length) break;
        }
      }
    };
    const NL = 90;
    passa(w, NL, (k, buf) => { const y = Math.floor(h * k / NL), o = y * w; for (let x = 0; x < w; x++) buf[x] = g[o + x]; });
    passa(w, NL, (k, buf) => { const y = Math.floor(h * k / NL), o = y * w; for (let x = 0; x < w; x++) buf[x] = g[o + w - 1 - x]; }); // de cabeça para baixo
    passa(h, NL, (k, buf) => { const x = Math.floor(w * k / NL); for (let y = 0; y < h; y++) buf[y] = g[y * w + x]; });
    passa(h, NL, (k, buf) => { const x = Math.floor(w * k / NL); for (let y = 0; y < h; y++) buf[y] = g[(h - 1 - y) * w + x]; });
    return [...achados.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ tipo: k.slice(0, k.indexOf(':')), texto: k.slice(k.indexOf(':') + 1), vezes: n }));
  }
  function cinzaDoCanvas(cv, maxLado) {
    const k = Math.min(1, (maxLado || 3400) / Math.max(cv.width, cv.height)), w = Math.round(cv.width * k), h = Math.round(cv.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(cv, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
    return { w, h, g };
  }
  const lerCanvas = (cv, quer) => { const { w, h, g } = cinzaDoCanvas(cv); return lerCinza(w, h, g, quer); };
  return { lerCinza, lerCanvas, code128, itf, larguras, bordasDerivada };
})();
if (typeof module !== 'undefined') module.exports = Barras;
