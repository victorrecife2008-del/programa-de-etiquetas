/**
 * Plano do app — cobrança mensal pelo Asaas (Pix, boleto ou cartão).
 *
 * A chave do Asaas NUNCA fica no código: quem recebe o pagamento abre
 * Configurações do projeto › Propriedades do script e cria:
 *   ASAAS_API_KEY   = a chave de API da conta Asaas (começa com $aact_)
 *   ASAAS_AMBIENTE  = sandbox (para testar) ou producao
 *
 * Depois execute, uma vez, a função "criarPlano" e autorize.
 * Ela cadastra a Pizzaria Matuta no Asaas, cria a assinatura mensal
 * e liga a verificação automática (a cada hora) que avisa o app.
 *
 * O app lê o resultado em config/assinatura (só este robô grava lá).
 */
const PLANO = {
  valor: 200,                         // R$ por mês
  ciclo: 'MONTHLY',
  descricao: 'Plano mensal do app Inventory management',
  cliente: { name: 'Pizzaria Matuta', cpfCnpj: '26135660000173' },
  carenciaDias: 5                     // dias depois do vencimento até o app travar
};
const ASAAS_URL = { sandbox: 'https://api-sandbox.asaas.com/v3', producao: 'https://api.asaas.com/v3' };

function asaasProps_() {
  const p = PropertiesService.getScriptProperties();
  const chave = String(p.getProperty('ASAAS_API_KEY') || '').trim();
  const amb = String(p.getProperty('ASAAS_AMBIENTE') || 'sandbox').trim().toLowerCase() === 'producao' ? 'producao' : 'sandbox';
  if (!chave) throw new Error('Falta a propriedade ASAAS_API_KEY (Configurações do projeto › Propriedades do script).');
  return { p: p, chave: chave, amb: amb };
}

function asaas_(metodo, caminho, corpo) {
  const c = asaasProps_();
  const op = {
    method: metodo,
    contentType: 'application/json',
    headers: { access_token: c.chave, 'User-Agent': 'InventoryManagement-Matuta' },
    muteHttpExceptions: true
  };
  if (corpo) op.payload = JSON.stringify(corpo);
  const r = UrlFetchApp.fetch(ASAAS_URL[c.amb] + caminho, op);
  const codigo = r.getResponseCode(), txt = r.getContentText() || '{}';
  if (codigo >= 300) {
    let msg = txt.slice(0, 300);
    try { msg = (JSON.parse(txt).errors || []).map(function (e) { return e.description; }).join(' · ') || msg; } catch (e) { /* texto puro */ }
    throw new Error('Asaas ' + codigo + ': ' + msg);
  }
  return JSON.parse(txt);
}

/** Execute uma vez: cadastra a Matuta, cria a assinatura e liga a verificação a cada hora. */
function criarPlano() {
  const c = asaasProps_();
  let cliente = c.p.getProperty('ASAAS_CLIENTE');
  if (!cliente) {
    const achou = asaas_('get', '/customers?cpfCnpj=' + PLANO.cliente.cpfCnpj);
    cliente = achou.data && achou.data[0] ? achou.data[0].id : asaas_('post', '/customers', PLANO.cliente).id;
    c.p.setProperty('ASAAS_CLIENTE', cliente);
  }
  let assinatura = c.p.getProperty('ASAAS_ASSINATURA');
  if (!assinatura) {
    const primeiro = String(c.p.getProperty('ASAAS_PRIMEIRO_VENCIMENTO') || '').trim() ||
      Utilities.formatDate(new Date(Date.now() + 7 * 864e5), FUSO, 'yyyy-MM-dd');
    assinatura = asaas_('post', '/subscriptions', {
      customer: cliente, billingType: 'UNDEFINED', value: PLANO.valor, cycle: PLANO.ciclo,
      nextDueDate: primeiro, description: PLANO.descricao
    }).id;
    c.p.setProperty('ASAAS_ASSINATURA', assinatura);
  }
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'verificarPlano'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('verificarPlano').timeBased().everyHours(1).create();
  verificarPlano();
  Logger.log('Plano criado (' + c.amb + '). Cliente ' + cliente + ', assinatura ' + assinatura + '.');
}

const PAGO = { RECEIVED: 1, CONFIRMED: 1, RECEIVED_IN_CASH: 1 };
const ABERTO = { PENDING: 1, OVERDUE: 1 };

/** Roda a cada hora: lê as cobranças da assinatura e grava a situação em config/assinatura. */
function verificarPlano() {
  const c = asaasProps_();
  const id = c.p.getProperty('ASAAS_ASSINATURA'); if (!id) return;
  const lista = (asaas_('get', '/subscriptions/' + id + '/payments?limit=100').data || [])
    .sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
  const abertas = lista.filter(function (x) { return ABERTO[x.status]; });
  const pagas = lista.filter(function (x) { return PAGO[x.status]; });
  const ult = pagas[pagas.length - 1];
  const pend = abertas[0];
  const doc = {
    ativo: true,
    ambiente: c.amb,
    valor: PLANO.valor,
    ciclo: 'mensal',
    carenciaDias: PLANO.carenciaDias,
    pendente: pend ? { valor: pend.value, vencimento: pend.dueDate, link: pend.invoiceUrl || '', status: pend.status } : null,
    abertas: abertas.length,
    ultimoPagamento: ult ? { valor: ult.value, vencimento: ult.dueDate, pagoEm: ult.clientPaymentDate || ult.paymentDate || '' } : null,
    atualizadoEm: new Date().toISOString()
  };
  api_('patch', '/config/assinatura', { fields: paraCampos_(doc) });
}

/** Para parar de cobrar: cancela a assinatura no Asaas e libera o app. */
function encerrarPlano() {
  const c = asaasProps_();
  const id = c.p.getProperty('ASAAS_ASSINATURA');
  if (id) asaas_('delete', '/subscriptions/' + id);
  c.p.deleteProperty('ASAAS_ASSINATURA');
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'verificarPlano'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  api_('patch', '/config/assinatura', { fields: paraCampos_({ ativo: false, pendente: null, atualizadoEm: new Date().toISOString() }) });
}
