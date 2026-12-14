/**
 * TESTE da API de Dados da Saipos — só lê, não grava nada no app.
 *
 * 1) Em Configurações do projeto › Propriedades do script, crie:
 *      SAIPOS_TOKEN_TESTE = o token da aba "API DE DADOS" da Saipos
 *    (nome de TESTE de propósito: com SAIPOS_TOKEN o robô começaria a sincronizar sozinho de hora em hora)
 * 2) Selecione a função testarApiSaipos e clique em Executar.
 * 3) Copie o "Registro de execução" e mande no chat.
 *
 * O registro mostra só quantidades, nomes de campos e exemplos de
 * produto/quantidade. O token e dados de clientes NÃO aparecem.
 */
const SAIPOS_DATA = 'https://data.saipos.io/v1';
const CAMPOS_PESSOAIS = /cpf|cnpj|phone|fone|email|name_customer|customer|cliente|address|endereco|street|document/i;

function saiposGet_(caminho, params, modoAuth) {
  const token = String(PropertiesService.getScriptProperties().getProperty('SAIPOS_TOKEN_TESTE') || '').trim();
  if (!token) throw new Error('Falta a propriedade SAIPOS_TOKEN_TESTE (Configurações do projeto › Propriedades do script).');
  const qs = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
  const headers = modoAuth === 'bearer' ? { Authorization: 'Bearer ' + token } : { Authorization: token };
  const r = UrlFetchApp.fetch(SAIPOS_DATA + caminho + '?' + qs, { method: 'get', headers: headers, muteHttpExceptions: true });
  return { codigo: r.getResponseCode(), texto: r.getContentText() || '' };
}

function limpar_(obj) {
  const o = {};
  Object.keys(obj || {}).forEach(function (k) { if (!CAMPOS_PESSOAIS.test(k)) o[k] = obj[k]; });
  return o;
}

function testarEndpoint_(nome, caminho, colunaData) {
  const fim = new Date(), ini = new Date(fim.getTime() - 2 * 864e5);
  const fmt = function (d) { return Utilities.formatDate(d, 'America/Recife', 'yyyy-MM-dd HH:mm:ss'); };
  const params = { p_date_column_filter: colunaData, p_filter_date_start: fmt(ini), p_filter_date_end: fmt(fim), p_limit: 1000, p_offset: 0 };
  let r = saiposGet_(caminho, params, 'bearer'), modo = 'Bearer';
  if (r.codigo === 401 || r.codigo === 403) { r = saiposGet_(caminho, params, 'puro'); modo = 'sem Bearer'; }
  Logger.log('===== ' + nome + ' (' + caminho + ') =====');
  Logger.log('Resposta HTTP: ' + r.codigo + ' · autenticação: ' + modo + ' · período: ' + params.p_filter_date_start + ' a ' + params.p_filter_date_end);
  if (r.codigo >= 300) { Logger.log('Erro: ' + r.texto.slice(0, 400)); return; }
  let dados;
  try { dados = JSON.parse(r.texto); } catch (e) { Logger.log('Não veio JSON: ' + r.texto.slice(0, 300)); return; }
  const lista = Array.isArray(dados) ? dados : (dados.data || dados.items || dados.result || []);
  Logger.log('Registros: ' + (Array.isArray(lista) ? lista.length : 'formato inesperado: ' + Object.keys(dados).join(', ')));
  if (!Array.isArray(lista) || !lista.length) return;
  Logger.log('Campos: ' + Object.keys(lista[0]).filter(function (k) { return !CAMPOS_PESSOAIS.test(k); }).join(', '));
  lista.slice(0, 3).forEach(function (x, i) { Logger.log('Exemplo ' + (i + 1) + ': ' + JSON.stringify(limpar_(x)).slice(0, 900)); });
  // resumo por loja e por tipo, se existirem esses campos
  const chaveLoja = Object.keys(lista[0]).filter(function (k) { return /store/i.test(k) && !/ingredient/i.test(k); })[0];
  const chaveTipo = Object.keys(lista[0]).filter(function (k) { return /type|tipo|desc_movement|movement_type/i.test(k); })[0];
  [chaveLoja, chaveTipo].filter(Boolean).forEach(function (ch) {
    const cont = {}; lista.forEach(function (x) { const v = String(x[ch]); cont[v] = (cont[v] || 0) + 1; });
    Logger.log('Por ' + ch + ': ' + JSON.stringify(cont).slice(0, 900));
  });
}

function testarApiSaipos() {
  testarEndpoint_('Movimentação de estoque', '/search_ingredient_movement', 'date_movement');
  testarEndpoint_('Itens de venda', '/sales_items', 'shift_date');
}
