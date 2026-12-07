const fs = require('fs'), vm = require('vm');
const dir = '/home/claude/programa-de-etiquetas/apps-script/';
let docs = {
  'config/app': { avisoPedidos: { ativo: true, dia: 5, hora: 16 }, relatorioEmail: { destinatarios: ['a@x.com', 'b@x.com'], configurado: true }, ajustes: { nome: 'Rest' } },
  'pedidos/1': { dia: '2026-12-07', fornecedor: 'Ceasa', loja: 'Casa Forte', status: 'aguardando', numero: '45' },
  'pedidos/2': { dia: '2026-12-09', fornecedor: 'Atacadão', loja: 'Olinda', status: 'recebido', recebidoPor: 'Ana' },
  'pedidos/3': { dia: '2026-12-10', fornecedor: 'Laticínios', loja: 'Piedade', status: 'problema', obsRecebimento: 'faltou queijo' },
  'pedidos/4': { dia: '2026-12-01', fornecedor: 'Antigo', loja: 'Olinda', status: 'aguardando' }
};
const mails = [];
let AGORA = new Date(2026, 11, 11, 17, 0); // sexta 11/12 17h
const pad = (n) => String(n).padStart(2, '0');
const ctx = {
  Logger: { log: (m) => console.log('LOG', m) }, console, FUSO_TESTE: 1,
  ScriptApp: { getOAuthToken: () => 'o', getProjectTriggers: () => [] },
  PropertiesService: { getScriptProperties: () => ({ getProperty: () => null }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  MailApp: { sendEmail: (o) => mails.push(o) },
  Utilities: {
    base64Encode: (s) => Buffer.from(s).toString('base64'),
    formatDate: (d, tz, f) => f === 'u' ? String(d.getDay() || 7) : f === 'H' ? String(d.getHours()) : f === 'yyyy-MM-dd' ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) : f === 'HH:mm' ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : 'x',
    newBlob: () => ({ getAs: () => ({ setName: () => ({}) }) })
  },
  UrlFetchApp: { fetch: (url, op) => {
    const ok = (o) => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify(o) });
    if (url.endsWith(':runQuery')) {
      const q = JSON.parse(op.payload).structuredQuery;
      const col = q.from[0].collectionId;
      let out = Object.entries(docs).filter(([k]) => k.startsWith(col + '/'));
      if (q.where && q.where.compositeFilter) { const [ge, le] = q.where.compositeFilter.filters.map((f) => f.fieldFilter.value.stringValue); out = out.filter(([k, d]) => d.dia >= ge && d.dia <= le); }
      return ok(out.map(([k, d]) => ({ document: { name: 'x/documents/' + k, fields: ctx.paraCampos_(d) } })));
    }
    const m = url.match(/documents\/([^?]+)/); const path = m ? m[1] : '';
    if ((op.method || 'get') === 'get') return docs[path] ? ok({ fields: ctx.paraCampos_(docs[path]) }) : { getResponseCode: () => 404, getContentText: () => '{}' };
    docs[path] = ctx.valor_({ mapValue: JSON.parse(op.payload) }); return ok({});
  } }
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir + 'Codigo.gs', 'utf8') + '\n' + fs.readFileSync(dir + 'Pedidos.gs', 'utf8') + '\nthis.paraCampos_=paraCampos_;this.valor_=valor_;this.verificarPedidos_=verificarPedidos_;this.lerDoc_=lerDoc_;', ctx);
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) process.exitCode = 1; };
const cfg = () => ctx.lerDoc_('config/app');
// quinta: não envia
ctx.verificarPedidos_(cfg(), new Date(2026, 11, 10, 17, 0));
ok(mails.length === 0, 'quinta não envia');
// sexta 15h: ainda não
ctx.verificarPedidos_(cfg(), new Date(2026, 11, 11, 15, 0));
ok(mails.length === 0, 'sexta antes da hora não envia');
// sexta 17h: envia para 2 pessoas
ctx.verificarPedidos_(cfg(), AGORA);
ok(mails.length === 2 && mails[0].to === 'a@x.com', 'sexta 17h envia 1 e-mail por pessoa (' + mails.length + ')');
ok(/1 pedido não entregue/.test(mails[0].subject), 'assunto: ' + mails[0].subject);
ok(/Ceasa/.test(mails[0].body) && /faltou queijo/.test(mails[0].body) && !/Antigo/.test(mails[0].body) && !/Atacadão/.test(mails[0].body), 'corpo só com pendentes e problemas desta semana');
const st = ctx.lerDoc_('config/pedidosAviso');
ok(st.ultimaSemana === '2026-12-07' && st.pendentes === 1 && st.problemas === 1, 'situação gravada ' + JSON.stringify(st));
// de novo na mesma sexta: não repete
ctx.verificarPedidos_(cfg(), new Date(2026, 11, 11, 17, 15));
ok(mails.length === 2, 'não repete na mesma semana');
// pedido de envio agora no sábado
const c = cfg(); c.avisoPedidos.pedidoEnvio = new Date(2026, 11, 12, 9, 0).toISOString(); docs['config/app'] = c;
ctx.verificarPedidos_(cfg(), new Date(2026, 11, 12, 9, 10));
ok(mails.length === 4, 'Enviar agora funciona em outro dia');
console.log('\n--- exemplo ---\n' + mails[0].subject + '\n' + mails[0].body);
