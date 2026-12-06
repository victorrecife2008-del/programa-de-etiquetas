const fs = require('fs'), vm = require('vm');
const dir = '/home/claude/programa-de-etiquetas/apps-script/';
let docs = { 'transferencias/tx1': { nfe: { status: 'pedido', ambiente: 'homologacao', json: '{"natureza_operacao":"x","items":[]}', tentativa: 1 } } };
const chamadas = [];
let focusResp = [];
const ctx = {
  Logger: { log: () => {} }, console,
  ScriptApp: { getOAuthToken: () => 'oauth' },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === 'FOCUS_TOKEN_HOMOLOGACAO' ? 'TOK' : null), setProperty: () => {} }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  Utilities: { base64Encode: (s) => Buffer.from(s).toString('base64'), formatDate: () => '' },
  UrlFetchApp: { fetch: (url, op) => {
    chamadas.push({ url, op });
    if (url.startsWith('https://firestore')) {
      if (url.endsWith(':runQuery')) {
        const out = Object.entries(docs).filter(([k, d]) => ['pedido', 'processando'].includes(d.nfe.status)).map(([k, d]) => ({ document: { name: 'projects/x/databases/(default)/documents/' + k, fields: ctx.paraCampos_(d) } }));
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify(out) };
      }
      const m = url.match(/documents\/(transferencias\/[^?]+)\?updateMask/);
      const corpo = JSON.parse(op.payload);
      docs[m[1]].nfe = ctx.valor_(corpo.fields.nfe);
      return { getResponseCode: () => 200, getContentText: () => '{}' };
    }
    const r = focusResp.shift();
    return { getResponseCode: () => r[0], getContentText: () => JSON.stringify(r[1]) };
  } }
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir + 'Codigo.gs', 'utf8') + '\n' + fs.readFileSync(dir + 'NotaFiscal.gs', 'utf8') + '\nthis.paraCampos_=paraCampos_;this.valor_=valor_;this.processarNotas=processarNotas;', ctx);
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) process.exitCode = 1; };
// 1) pedido → POST, Focus responde 202 processando
focusResp = [[202, { status: 'processando_autorizacao' }]];
ctx.processarNotas();
let n = docs['transferencias/tx1'].nfe;
const post = chamadas.find((c) => c.url.includes('focusnfe'));
ok(post && post.url === 'https://homologacao.focusnfe.com.br/v2/nfe?ref=T-tx1-1' && post.op.method === 'post', 'POST na homologação com ref T-tx1-1');
ok(post.op.headers.Authorization === 'Basic ' + Buffer.from('TOK:').toString('base64'), 'autenticação Basic token:');
ok(n.status === 'processando' && n.ref === 'T-tx1-1', 'fica processando ' + n.status);
// 2) processando → GET → autorizado
focusResp = [[200, { status: 'autorizado', chave_nfe: 'NFe123', numero: 15, serie: 1, caminho_danfe: '/arquivos/danfe.pdf', caminho_xml_nota_fiscal: '/arquivos/nfe.xml', mensagem_sefaz: 'Autorizado o uso da NF-e' }]];
ctx.processarNotas();
n = docs['transferencias/tx1'].nfe;
const get = chamadas.filter((c) => c.url.includes('focusnfe')).pop();
ok(get.url === 'https://homologacao.focusnfe.com.br/v2/nfe/T-tx1-1' && get.op.method === 'get', 'consulta GET pela ref');
ok(n.status === 'autorizado' && n.numero === '15' && n.danfe === 'https://homologacao.focusnfe.com.br/arquivos/danfe.pdf' && n.json === '', 'autorizada com DANFE completo ' + JSON.stringify(n).slice(0, 160));
// 3) erro de validação
docs['transferencias/tx2'] = { nfe: { status: 'pedido', ambiente: 'homologacao', json: '{}', tentativa: 2 } };
focusResp = [[422, { codigo: 'requisicao_invalida', mensagem: 'Erro de validação', erros: [{ campo: 'items.codigo_ncm', mensagem: 'NCM inválido' }] }]];
ctx.processarNotas();
n = docs['transferencias/tx2'].nfe;
ok(n.status === 'erro' && /NCM inválido/.test(n.mensagem) && n.ref === 'T-tx2-2', 'erro mostra o campo: ' + n.mensagem);
// 4) sem token de produção
docs['transferencias/tx3'] = { nfe: { status: 'pedido', ambiente: 'producao', json: '{}' } };
ctx.processarNotas();
ok(docs['transferencias/tx3'].nfe.status === 'erro' && /token/.test(docs['transferencias/tx3'].nfe.mensagem), 'sem token avisa');
