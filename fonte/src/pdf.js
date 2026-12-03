// PDF mínimo: cada página é uma imagem JPEG do tamanho exato da página.
const Pdf = (() => {
  const enc = new TextEncoder();
  function jpegBytes(canvas, qualidade) {
    const b64 = canvas.toDataURL('image/jpeg', qualidade || 0.92).split(',')[1];
    const bin = atob(b64), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // paginas: [{ img: índice em imagens, wMm, hMm }], imagens: [canvas]
  function gerar(imagens, paginas, qualidade) {
    const partes = [];
    let tam = 0;
    const offsets = [];
    const add = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); tam += b.length; };
    const pt = (mm) => (mm * 72 / 25.4).toFixed(3);
    // objetos: 1 catálogo, 2 páginas, depois imagens, depois (conteúdo + página) por página
    const nImg = imagens.length;
    const idImg = (i) => 3 + i;
    const idCont = (p) => 3 + nImg + p * 2;
    const idPag = (p) => 4 + nImg + p * 2;
    const total = 2 + nImg + paginas.length * 2;
    const obj = (id, corpo) => { offsets[id] = tam; add(id + ' 0 obj\n'); corpo(); add('\nendobj\n'); };
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => add('<< /Type /Pages /Count ' + paginas.length + ' /Kids [' + paginas.map((_, p) => idPag(p) + ' 0 R').join(' ') + '] >>'));
    imagens.forEach((c, i) => {
      const jpg = jpegBytes(c, qualidade);
      obj(idImg(i), () => {
        add('<< /Type /XObject /Subtype /Image /Width ' + c.width + ' /Height ' + c.height +
          ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n');
        add(jpg); add('\nendstream');
      });
    });
    paginas.forEach((pg, p) => {
      const w = pt(pg.wMm), h = pt(pg.hMm);
      const cs = 'q ' + w + ' 0 0 ' + h + ' 0 0 cm /Im' + pg.img + ' Do Q';
      obj(idCont(p), () => add('<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream'));
      obj(idPag(p), () => add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] /Resources << /XObject << /Im' + pg.img + ' ' + idImg(pg.img) + ' 0 R >> >> /Contents ' + idCont(p) + ' 0 R >>'));
    });
    const xref = tam;
    let x = 'xref\n0 ' + (total + 1) + '\n0000000000 65535 f \n';
    for (let i = 1; i <= total; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    add(x + 'trailer\n<< /Size ' + (total + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
    const out = new Uint8Array(tam);
    let o = 0;
    partes.forEach((b) => { out.set(b, o); o += b.length; });
    return out;
  }
  return { gerar };
})();
