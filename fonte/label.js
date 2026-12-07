// Etiqueta desenhada em canvas, em milímetros. A mesma função desenha a
// prévia e as páginas do PDF, então o que se vê é o que sai.
const Label = (() => {
  const SPEC = {
    '40x30': { pad: 1.6, titulo: 3.6, tag: 0, val: 4.0, corpo: 2.8, qr: 11, qrCurto: true, rodape: 0, lote: false, resp: false, hora: false },
    '50x30': { pad: 1.6, titulo: 3.6, tag: 2.2, val: 4.0, corpo: 2.7, qr: 12, qrCurto: true, rodape: 0, lote: true, resp: false, hora: false },
    '60x40': { pad: 2.0, titulo: 4.2, tag: 2.4, val: 3.6, corpo: 2.8, qr: 14, rodape: 1.9, lote: true, resp: true, hora: true },
    '100x50': { pad: 2.6, titulo: 5.6, tag: 3.2, val: 5.2, corpo: 3.5, qr: 21, rodape: 2.6, lote: true, resp: true, hora: true },
    '40x25': { pad: 1.3, titulo: 2.9, tag: 0, val: 3.0, corpo: 2.3, qr: 9, qrCurto: true, rodape: 0, lote: false, resp: false, hora: false },
    '50x25': { pad: 1.4, titulo: 3.2, tag: 2.0, val: 3.6, corpo: 2.5, qr: 11, qrCurto: true, rodape: 0, lote: true, resp: false, hora: false },
    '60x30': { pad: 1.6, titulo: 3.8, tag: 2.3, val: 4.0, corpo: 2.8, qr: 13, qrCurto: true, rodape: 0, lote: true, resp: false, hora: true },
    '80x40': { pad: 2.0, titulo: 4.6, tag: 2.6, val: 4.2, corpo: 3.0, qr: 17, rodape: 2.0, lote: true, resp: true, hora: true },
    '80x50': { pad: 2.2, titulo: 5.0, tag: 2.8, val: 4.6, corpo: 3.2, qr: 20, rodape: 2.2, lote: true, resp: true, hora: true },
    '100x74': { pad: 3.0, titulo: 6.6, tag: 3.6, val: 6.0, corpo: 4.1, qr: 30, rodape: 3.0, lote: true, resp: true, hora: true },
    '100x100': { pad: 3.4, titulo: 7.0, tag: 3.8, val: 6.0, corpo: 4.1, qr: 30, rodape: 3.2, lote: true, resp: true, hora: true },
    '100x150': { pad: 3.4, titulo: 7.4, tag: 4.0, val: 6.0, corpo: 4.1, qr: 30, rodape: 3.2, lote: true, resp: true, hora: true }
  };
  // Tamanho personalizado: usa o modelo mais parecido e aumenta/diminui as letras na proporção.
  function specDe(t) {
    if (SPEC[t.k]) return SPEC[t.k];
    let melhor = null, dist = Infinity;
    Object.keys(SPEC).forEach((k) => { const [bw, bh] = k.split('x').map(Number); const d = Math.abs(Math.log(t.w / bw)) + Math.abs(Math.log(t.h / bh)); if (d < dist) { dist = d; melhor = k; } });
    const [bw, bh] = melhor.split('x').map(Number), b = SPEC[melhor], f = Math.min(t.w / bw, t.h / bh);
    const out = Object.assign({}, b);
    ['pad', 'titulo', 'tag', 'val', 'corpo', 'rodape'].forEach((c) => { out[c] = b[c] * f; });
    out.qr = Math.min(b.qr * f, t.h - 2 * out.pad - out.titulo * 1.5, t.w * 0.4);
    return out;
  }
  const FONTE = '"DM Sans", Arial, Helvetica, sans-serif';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function qrTexto(d) {
    // Curto de propósito: módulos maiores leem melhor em impressora térmica de 203 dpi.
    const S = Store;
    const nome = d.produtoNome.length > 24 ? d.produtoNome.slice(0, 24) : d.produtoNome;
    return nome + '\nLote ' + d.lote + '\nVal ' + S.fmtData(d.validade, true) + ' ' + S.fmtHora(d.validade) + (d.id ? '\n#' + d.id + (d.porcoesQr ? '/' + d.porcoesQr : '') : '');
  }
  // Etiquetas pequenas: só o código do lançamento (QR pequeno, módulos grandes, lê fácil na transferência).
  const qrCurto = (d) => (d.id ? '#' + d.id + (d.porcoesQr ? '/' + d.porcoesQr : '') : 'Lote ' + d.lote);

  function cortar(ctx, txt, max) {
    if (ctx.measureText(txt).width <= max) return txt;
    let t = txt;
    while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t.trimEnd() + '…';
  }
  function quebrar(ctx, txt, max, linhas) {
    const pal = txt.split(/\s+/), out = [];
    let atual = '';
    for (let i = 0; i < pal.length; i++) {
      const tenta = atual ? atual + ' ' + pal[i] : pal[i];
      if (ctx.measureText(tenta).width <= max || !atual) atual = tenta;
      else {
        out.push(atual); atual = pal[i];
        if (out.length === linhas - 1) { atual = pal.slice(i).join(' '); break; }
      }
    }
    if (atual) out.push(atual);
    return out.slice(0, linhas).map((l, i, a) => (i === a.length - 1 ? cortar(ctx, l, max) : l));
  }

  // d: { produtoNome, cons, manipulacao: Date, validade: Date, lote, responsavel, alergenicos, qtdProd, unidade }
  // k: pixels por milímetro
  function desenhar(canvas, d, tamanhoK, ajustes, k) {
    const S = Store;
    const t = S.TAMANHOS.find((x) => x.k === tamanhoK) || S.TAMANHOS[2];
    const s = specDe(t);
    canvas.width = Math.round(t.w * k); canvas.height = Math.round(t.h * k);
    const ctx = canvas.getContext('2d');
    const mm = (v) => v * k;
    const fonte = (peso, tam) => { ctx.font = peso + ' ' + mm(tam).toFixed(2) + 'px ' + FONTE; };
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.textBaseline = 'alphabetic';
    const x0 = mm(s.pad), x1 = canvas.width - mm(s.pad);
    let y = mm(s.pad);

    // Cabeçalho: nome + selo de conservação
    let tagW = 0;
    if (s.tag) {
      fonte('700', s.tag);
      const tagTxt = S.CONS[d.cons].curto;
      tagW = ctx.measureText(tagTxt).width + mm(1.8);
      const th = mm(s.tag * 1.35);
      ctx.lineWidth = mm(0.35);
      ctx.strokeRect(x1 - tagW + mm(0.2), y + mm(0.2), tagW - mm(0.4), th);
      ctx.fillText(tagTxt, x1 - tagW + mm(0.9), y + mm(0.2) + th * 0.5 + mm(s.tag) * 0.36);
    }
    fonte('700', s.titulo);
    const linhasTit = quebrar(ctx, d.produtoNome.toUpperCase(), x1 - x0 - (tagW ? tagW + mm(1.5) : 0), t.h >= 100 ? 4 : t.h >= 70 ? 3 : 2);
    const lhT = mm(s.titulo * 1.12);
    linhasTit.forEach((l, i) => ctx.fillText(l, x0, y + lhT * (i + 1) - mm(s.titulo) * 0.2));
    y += Math.max(lhT * linhasTit.length, s.tag ? mm(s.tag * 1.35 + 0.4) : 0) + mm(s.pad * 0.45);
    ctx.fillRect(x0, y, x1 - x0, mm(0.35));
    y += mm(0.35);

    // Rodapé (estabelecimento)
    const est = [ajustes.nome, ajustes.cnpj ? 'CNPJ ' + ajustes.cnpj : ''].filter(Boolean).join(' · ');
    let yFim = canvas.height - mm(s.pad);
    if (s.rodape && est) {
      fonte('400', s.rodape);
      ctx.fillText(cortar(ctx, est, x1 - x0), x0, yFim - mm(s.rodape) * 0.18);
      yFim -= mm(s.rodape * 1.15);
      ctx.fillRect(x0, yFim - mm(0.25), x1 - x0, mm(0.25));
      yFim -= mm(0.8);
    }

    // Corpo
    const temp = (ajustes.temp || {})[d.cons] || '';
    const valTxt = 'VAL: ' + S.fmtData(d.validade, true) + (s.hora ? ' ' + S.fmtHora(d.validade) : '');
    const manTxt = S.fmtData(d.manipulacao, true) + ' ' + S.fmtHora(d.manipulacao);
    // por etiqueta: quantas porções vão nesta embalagem (sem isso, mostra o peso como antes)
    const qtd = d.porcoesPorEtq > 0 ? ' · ' + d.porcoesPorEtq + (d.porcoesPorEtq === 1 ? ' porção' : ' porções')
      : d.qtdProd > 0 && (d.unidade === 'kg' || d.unidade === 'L') ? ' · ' + S.fmtNum(d.qtdProd) + ' ' + d.unidade : '';
    const linhas = [['Manip.: ', manTxt]];
    if (s.lote) linhas.push(['Lote: ', d.lote, qtd]);
    if (s.resp) linhas.push(['Resp.: ', d.responsavel]);
    if (s.resp && temp) linhas.push(['', '', temp]);
    if (s.resp && (d.alergenicos || []).length) linhas.push(['', 'Contém: ' + d.alergenicos.join(', ')]);
    if (!s.tag) linhas.push(['', S.CONS[d.cons].nome]);
    const qrW = s.qr ? mm(s.qr) : 0;
    const larg = x1 - x0 - (qrW ? qrW + mm(2) : 0);
    const lhV = mm(s.val * 1.22), lhC = mm(s.corpo * 1.22);
    const espaco = yFim - y;
    let n = linhas.length;
    while (n > 0 && lhV + n * lhC + mm(0.6) > espaco) n--; // corta linhas de baixo, nunca a validade
    const altCorpo = lhV + n * lhC + mm(0.6);
    let yc = y + Math.max(mm(0.6), (espaco - altCorpo) / 2);

    fonte('700', s.val);
    const vt = cortar(ctx, valTxt, larg - mm(2));
    const vw = ctx.measureText(vt).width + mm(2);
    ctx.fillRect(x0, yc, vw, lhV);
    ctx.fillStyle = '#fff'; ctx.fillText(vt, x0 + mm(1), yc + lhV - mm(s.val) * 0.3); ctx.fillStyle = '#000';
    yc += lhV + mm(0.6);
    for (let i = 0; i < n; i++) {
      const [rot, val, resto] = linhas[i];
      let x = x0;
      const base = yc + lhC - mm(s.corpo) * 0.28;
      if (rot) { fonte('400', s.corpo); ctx.fillText(rot, x, base); x += ctx.measureText(rot).width; }
      if (val) { fonte('700', s.corpo); const v = cortar(ctx, val, x0 + larg - x); ctx.fillText(v, x, base); x += ctx.measureText(v).width; }
      if (resto) { fonte('400', s.corpo); ctx.fillText(cortar(ctx, resto, x0 + larg - x), x, base); }
      yc += lhC;
    }

    // QR code (módulos alinhados a pixels inteiros para ficar nítido)
    if (qrW) {
      const m = QR.encode(s.qrCurto ? qrCurto(d) : qrTexto(d)), nmod = m.length;
      const cel = Math.max(1, Math.floor(qrW / (nmod + 2)));
      const lado = cel * nmod;
      const qx = Math.round(x1 - lado), qy = Math.round(y + (yFim - y - lado) / 2);
      for (let r = 0; r < nmod; r++) for (let c = 0; c < nmod; c++) if (m[r][c]) ctx.fillRect(qx + c * cel, qy + r * cel, cel, cel);
    }
    return canvas;
  }

  return { desenhar, qrTexto, esc, SPEC, specDe };
})();
