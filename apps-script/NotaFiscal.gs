/**
 * Etiquetas de Produção — emissão de NF-e de transferência pela Focus NFe.
 *
 * Como funciona:
 *  1. No app, o administrador confere a nota e toca em "Emitir NF-e". O app grava
 *     na transferência o campo  nfe = { status: 'pedido', ambiente, json, tentativa }.
 *  2. Este robô roda a cada minuto, acha as notas pedidas, manda para a Focus NFe
 *     e vai consultando até a SEFAZ responder.
 *  3. Quando autoriza, grava na transferência a chave, o número, o link da DANFE (PDF)
 *     e o do XML. Se a SEFAZ recusar, grava o motivo para o app mostrar.
 *  4. Cancelamento: o app muda a nota para status 'cancelando' com o motivo
 *     (nfe.cancelar.justificativa). O robô pede o cancelamento à Focus/SEFAZ
 *     (até 24 h depois da autorização) e grava 'cancelado' ou o erro.
 *
 * O token da Focus NUNCA vai para o celular: fica nas Propriedades do script.
 *   FOCUS_TOKEN_HOMOLOGACAO  → notas de teste (sem valor fiscal)
 *   FOCUS_TOKEN_PRODUCAO     → notas de verdade
 *
 * Instalação: rode "configurarFocus" (uma vez para cada token) e depois "instalarNotas".
 */
const FOCUS_URL = { homologacao: 'https://homologacao.focusnfe.com.br', producao: 'https://api.focusnfe.com.br' };

/** Guarda o token da Focus. Ex.: configurarFocus('homologacao', 'SEU_TOKEN') */
function configurarFocus(ambiente, token) {
  if (!FOCUS_URL[ambiente]) throw new Error('Use "homologacao" ou "producao".');
  PropertiesService.getScriptProperties().setProperty('FOCUS_TOKEN_' + ambiente.toUpperCase(), String(token || '').trim());
  Logger.log('Token da Focus (' + ambiente + ') guardado.');
}

/** Liga a conferência das notas a cada minuto. Rode uma vez. */
function instalarNotas() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'processarNotas'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('processarNotas').timeBased().everyMinutes(1).create();
  processarNotas();
  Logger.log('Emissão de NF-e ligada. O robô confere as notas a cada minuto.');
}

/** Chamado a cada minuto pelo gatilho. */
function processarNotas() {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(5000)) return;
  try {
    notasPendentes_().forEach(function (d) {
      try { tratarNota_(d.id, d.nfe); }
      catch (e) { gravarNfe_(d.id, Object.assign({}, d.nfe, { status: 'erro', mensagem: 'Robô: ' + String(e).slice(0, 300), atualizadoEm: new Date().toISOString() })); }
    });
    try { buscarNotasEntrada_(); } catch (e) { Logger.log('Notas de entrada: ' + e); }
  } finally { trava.releaseLock(); }
}

function notasPendentes_() {
  const r = api_('post', ':runQuery', {
    structuredQuery: {
      from: [{ collectionId: 'transferencias' }],
      where: { fieldFilter: { field: { fieldPath: 'nfe.status' }, op: 'IN', value: { arrayValue: { values: [{ stringValue: 'pedido' }, { stringValue: 'processando' }, { stringValue: 'cancelando' }] } } } },
      limit: 20
    }
  }) || [];
  return r.filter(function (x) { return x.document; }).map(function (x) {
    const f = campos_(x.document.fields);
    return { id: x.document.name.split('/').pop(), nfe: f.nfe || {} };
  });
}

function tratarNota_(id, nfe) {
  const amb = nfe.ambiente === 'producao' ? 'producao' : 'homologacao';
  const token = PropertiesService.getScriptProperties().getProperty('FOCUS_TOKEN_' + amb.toUpperCase());
  if (!token) {
    gravarNfe_(id, Object.assign({}, nfe, { status: 'erro', mensagem: 'Falta o token da Focus NFe (' + (amb === 'producao' ? 'produção' : 'teste') + ') no robô.', atualizadoEm: new Date().toISOString() }));
    return;
  }
  const ref = nfe.ref || ('T-' + id + '-' + (nfe.tentativa || 1));
  if (nfe.status === 'cancelando') { gravarNfe_(id, cancelamento_(amb, token, ref, nfe)); return; }
  let resp;
  if (nfe.status === 'pedido') {
    gravarNfe_(id, Object.assign({}, nfe, { status: 'processando', ref: ref, enviadoEm: new Date().toISOString() }));
    resp = focus_(amb, token, 'post', '/v2/nfe?ref=' + encodeURIComponent(ref), nfe.json);
  } else {
    resp = focus_(amb, token, 'get', '/v2/nfe/' + encodeURIComponent(ref));
  }
  gravarNfe_(id, resultado_(amb, Object.assign({}, nfe, { ref: ref }), resp));
}

function focus_(amb, token, metodo, caminho, corpoJson) {
  const op = {
    method: metodo,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(token + ':') },
    muteHttpExceptions: true
  };
  if (corpoJson) { op.contentType = 'application/json'; op.payload = corpoJson; }
  const r = UrlFetchApp.fetch(FOCUS_URL[amb] + caminho, op);
  let corpo = {};
  try { corpo = JSON.parse(r.getContentText() || '{}'); } catch (e) { corpo = { mensagem: r.getContentText().slice(0, 300) }; }
  return { codigo: r.getResponseCode(), corpo: corpo };
}

// Pede o cancelamento à Focus (DELETE com a justificativa) e traduz a resposta.
function cancelamento_(amb, token, ref, nfe) {
  const agora = new Date().toISOString();
  const just = String((nfe.cancelar && nfe.cancelar.justificativa) || '').trim();
  const resp = focus_(amb, token, 'delete', '/v2/nfe/' + encodeURIComponent(ref), JSON.stringify({ justificativa: just }));
  const c = resp.corpo || {}, st = String(c.status || '');
  if (st === 'cancelado') {
    return Object.assign({}, nfe, { status: 'cancelado', canceladoEm: agora, atualizadoEm: agora, erroCancelamento: '',
      xmlCancelamento: c.caminho_xml_cancelamento ? FOCUS_URL[amb] + c.caminho_xml_cancelamento : '', mensagem: c.mensagem_sefaz || 'Cancelamento homologado' });
  }
  if (resp.codigo >= 500) return Object.assign({}, nfe, { atualizadoEm: agora, mensagem: 'Focus NFe fora do ar, tentando cancelar de novo…' }); // continua 'cancelando'
  const erros = (c.erros || []).map(function (e) { return e.mensagem || ''; }).join(' · ');
  return Object.assign({}, nfe, { status: 'autorizado', atualizadoEm: agora,
    erroCancelamento: String(c.mensagem_sefaz || erros || c.mensagem || ('Resposta ' + resp.codigo + ' da Focus NFe')).slice(0, 400) });
}

// Traduz a resposta da Focus para o que o app mostra.
function resultado_(amb, nfe, resp) {
  const c = resp.corpo || {}, agora = new Date().toISOString();
  const base = Object.assign({}, nfe, { atualizadoEm: agora, codigoHttp: resp.codigo });
  const st = String(c.status || '');
  if (st === 'autorizado') {
    return Object.assign(base, {
      status: 'autorizado', chave: c.chave_nfe || '', numero: String(c.numero || ''), serie: String(c.serie || ''),
      danfe: c.caminho_danfe ? FOCUS_URL[amb] + c.caminho_danfe : '', xml: c.caminho_xml_nota_fiscal ? FOCUS_URL[amb] + c.caminho_xml_nota_fiscal : '',
      mensagem: c.mensagem_sefaz || 'Autorizada', autorizadoEm: agora, json: ''
    });
  }
  if (st === 'processando_autorizacao' || (resp.codigo === 202 && !st)) return Object.assign(base, { status: 'processando', mensagem: 'Aguardando a SEFAZ…' });
  if (st === 'cancelado') return Object.assign(base, { status: 'cancelado', mensagem: c.mensagem_sefaz || 'Nota cancelada' });
  // erro de validação da Focus (4xx) ou recusa da SEFAZ (erro_autorizacao / denegado)
  const erros = (c.erros || []).map(function (e) { return (e.campo ? e.campo + ': ' : '') + (e.mensagem || ''); }).join(' · ');
  const msg = c.mensagem_sefaz || erros || c.mensagem || ('Resposta ' + resp.codigo + ' da Focus NFe');
  if (resp.codigo >= 500) return Object.assign(base, { status: 'processando', mensagem: 'Focus NFe fora do ar, tentando de novo…' });
  return Object.assign(base, { status: 'erro', mensagem: String(msg).slice(0, 500), statusFocus: st });
}

function gravarNfe_(id, nfe) {
  api_('patch', '/transferencias/' + id + '?updateMask.fieldPaths=nfe', { fields: { nfe: paraValor_(nfe) } });
}


// ======================================================================================
// Notas fiscais de ENTRADA (compras dos fornecedores), como um "DDA" de notas:
// a cada 30 minutos (ou quando alguém toca em "Buscar agora" no app) o robô pergunta à
// Focus NFe quais NF-e foram emitidas contra o CNPJ de cada loja e grava em "nfesRecebidas".
// Para a SEFAZ liberar o XML completo (itens e vencimentos), o robô registra a
// "Ciência da operação" (evento neutro: só diz que a empresa viu a nota) — SÓ se a
// opção estiver ligada no app (config.app → nfeEntrada.ciencia = true).
// O lançamento no estoque e o custo são feitos no app, por quem confere a nota.
// ======================================================================================
const NFE_ENT_MIN = 30;
function soDig_(x) { return String(x || '').replace(/\D/g, ''); }
function focusGet_(token, caminho) {
  const r = UrlFetchApp.fetch(FOCUS_URL.producao + caminho, { method: 'get', headers: { Authorization: 'Basic ' + Utilities.base64Encode(token + ':') }, muteHttpExceptions: true });
  const h = r.getAllHeaders(), cab = {};
  Object.keys(h).forEach(function (k) { cab[k.toLowerCase()] = h[k]; });
  let corpo = null; try { corpo = JSON.parse(r.getContentText() || 'null'); } catch (e) { corpo = { mensagem: r.getContentText().slice(0, 300) }; }
  return { codigo: r.getResponseCode(), corpo: corpo, cab: cab };
}

/** Busca agora as notas de entrada (pode rodar no editor para testar). */
function buscarNotasEntradaAgora() { PropertiesService.getScriptProperties().deleteProperty('NFE_ENT_ULTIMA'); buscarNotasEntrada_(); }

function buscarNotasEntrada_() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('FOCUS_TOKEN_PRODUCAO'); if (!token) return;
  const st = lerDoc_('config/nfeEntrada') || {};
  const pedido = st.pedidoEm && String(st.pedidoEm) > String(st.ultimaBusca || '');
  const ultima = Number(props.getProperty('NFE_ENT_ULTIMA') || 0);
  if (!pedido && Date.now() - ultima < NFE_ENT_MIN * 60000) { completarPendentes_(token); return; }
  props.setProperty('NFE_ENT_ULTIMA', String(Date.now()));
  const cfg = lerDoc_('config/app') || {};
  const ciencia = !!(cfg.nfeEntrada && cfg.nfeEntrada.ciencia === true); // só com a opção ligada no app
  const porCnpj = {}; let novas = 0;
  (cfg.lojas || []).forEach(function (l) {
    const cnpj = soDig_(l.cnpj || (l.fiscal || {}).cnpj); if (cnpj.length !== 14) return;
    try {
      let versao = Number(props.getProperty('NFE_ENT_V_' + cnpj) || 0), voltas = 0, n = 0;
      while (voltas++ < 20) {
        const r = focusGet_(token, '/v2/nfes_recebidas?cnpj=' + cnpj + '&versao=' + versao);
        if (r.codigo >= 300) throw new Error((r.corpo && (r.corpo.mensagem || r.corpo.codigo)) || ('Resposta ' + r.codigo + ' da Focus NFe'));
        const lista = Array.isArray(r.corpo) ? r.corpo : [];
        lista.forEach(function (x) { salvarRecebida_(token, l.nome, x, ciencia); n++; });
        const mx = Number(r.cab['x-max-version'] || 0);
        if (!lista.length || !mx || mx <= versao) break;
        versao = mx; props.setProperty('NFE_ENT_V_' + cnpj, String(versao));
        if (lista.length < 100) break;
      }
      novas += n;
      porCnpj[cnpj] = { loja: l.nome, ok: true, msg: n ? n + ' nota(s) atualizada(s)' : 'Em dia', em: new Date().toISOString() };
    } catch (e) {
      porCnpj[cnpj] = { loja: l.nome, ok: false, msg: String(e.message || e).slice(0, 300), em: new Date().toISOString() };
    }
  });
  completarPendentes_(token);
  gravarDoc_('config/nfeEntrada', Object.assign({}, st, { ultimaBusca: new Date().toISOString(), porCnpj: porCnpj, novas: novas }));
}

function salvarRecebida_(token, loja, x, ciencia) {
  const chave = String(x.chave_nfe || ''); if (chave.length !== 44) return;
  const doc = {
    chave: chave, emitente: x.nome_emitente || '', cnpjEmitente: soDig_(x.documento_emitente), cnpjDest: soDig_(x.cnpj_destinatario), loja: loja,
    valor: Number(x.valor_total) || 0, emissao: String(x.data_emissao || ''), dia: String(x.data_emissao || '').slice(0, 10),
    situacao: x.situacao || '', manifestacao: x.manifestacao_destinatario || 'nulo', completa: !!x.nfe_completa,
    numero: chave.substr(25, 9).replace(/^0+/, ''), serie: chave.substr(22, 3).replace(/^0+/, '') || '0',
    cancelamento: x.data_cancelamento ? { em: x.data_cancelamento, motivo: x.justificativa_cancelamento || '' } : null,
    versao: Number(x.versao) || 0, robo: new Date().toISOString()
  };
  if (ciencia && doc.situacao === 'autorizada' && !doc.completa && (doc.manifestacao === 'nulo' || !doc.manifestacao)) {
    const op = { method: 'post', contentType: 'application/json', payload: JSON.stringify({ tipo: 'ciencia' }), headers: { Authorization: 'Basic ' + Utilities.base64Encode(token + ':') }, muteHttpExceptions: true };
    const r = UrlFetchApp.fetch(FOCUS_URL.producao + '/v2/nfes_recebidas/' + chave + '/manifesto', op);
    if (r.getResponseCode() < 300) doc.manifestacao = 'ciencia';
  }
  if (doc.completa) Object.assign(doc, detalheRecebida_(token, chave));
  gravarRecebida_(doc);
}

// itens e vencimentos (duplicatas) da nota completa
function detalheRecebida_(token, chave) {
  const r = focusGet_(token, '/v2/nfes_recebidas/' + chave + '.json?completa=1');
  const c = r.corpo || {};
  if (r.codigo >= 300 || !Array.isArray(c.itens)) return {};
  return {
    completa: true, numero: String(c.numero || '') || undefined, serie: String(c.serie || '') || undefined,
    itens: c.itens.map(function (i, k) { return { n: k + 1, codigo: String(i.codigo_produto || ''), descricao: String(i.descricao || ''), ncm: String(i.codigo_ncm || ''), cfop: String(i.cfop || ''),
      ean: String(i.codigo_barras_comercial || i.codigo_barras_tributavel || '').replace(/SEM GTIN/i, ''), unidade: String(i.unidade_comercial || ''), qtd: Number(i.quantidade_comercial) || 0,
      valorUnit: Number(i.valor_unitario_comercial) || 0, valor: Number(i.valor_bruto) || 0 }; }),
    duplicatas: (c.duplicatas || []).map(function (d) { return { numero: String(d.numero || d.numero_duplicata || ''), vencimento: String(d.data_vencimento || d.vencimento || '').slice(0, 10), valor: Number(d.valor || d.valor_duplicata) || 0 }; }),
    formasPagamento: (c.formas_pagamento || []).map(function (f) { return { forma: String(f.forma_pagamento || ''), valor: Number(f.valor_pagamento) || 0 }; })
  };
}

// grava só os campos do robô (o status de lançamento, feito no app, fica como está)
function gravarRecebida_(doc) {
  Object.keys(doc).forEach(function (k) { if (doc[k] === undefined) delete doc[k]; });
  const mask = Object.keys(doc).map(function (k) { return 'updateMask.fieldPaths=' + k; }).join('&');
  api_('patch', '/nfesRecebidas/' + doc.chave + '?' + mask, { fields: paraCampos_(doc) });
}

// notas que ainda não vieram completas: tenta de novo (a SEFAZ libera o XML um pouco depois da ciência)
function completarPendentes_(token) {
  const r = api_('post', ':runQuery', { structuredQuery: { from: [{ collectionId: 'nfesRecebidas' }], where: { fieldFilter: { field: { fieldPath: 'completa' }, op: 'EQUAL', value: { booleanValue: false } } }, limit: 15 } }) || [];
  r.filter(function (x) { return x.document; }).forEach(function (x) {
    const d = campos_(x.document.fields);
    if (d.situacao !== 'autorizada') return;
    const det = detalheRecebida_(token, d.chave);
    if (det.completa) gravarRecebida_(Object.assign({ chave: d.chave }, det, { robo: new Date().toISOString() }));
  });
}
