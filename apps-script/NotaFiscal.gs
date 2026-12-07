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

