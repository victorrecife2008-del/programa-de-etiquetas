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

/**
 * TESTE do consumo pelas vendas (só cálculo, NÃO mexe no estoque).
 * Puxa as vendas do dia pela API de Dados e grava um resumo em config/testeVendasApi.
 * O app (Estoque › Fichas técnicas › Teste com as vendas) aplica as fichas e mostra o que baixaria.
 * Olinda fica de fora. Para outro dia: testeConsumoVendas('2026-12-13').
 */
const LOJAS_TESTE = { '65858': 'Boa Viagem', '65857': 'Casa Forte', '65860': 'Caxangá', '65861': 'Piedade' };
function testeConsumoVendas(dia) {
  dia = typeof dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dia) ? dia : Utilities.formatDate(new Date(), 'America/Fortaleza', 'yyyy-MM-dd');
  const linhas = {}, cancel = {}, vendas = {};
  Object.keys(LOJAS_TESTE).forEach(function (id) { linhas[LOJAS_TESTE[id]] = {}; cancel[LOJAS_TESTE[id]] = 0; vendas[LOJAS_TESTE[id]] = 0; });
  for (let off = 0; off < 50000; off += 250) {
    let r = null;
    for (let t = 0; t < 6; t++) { r = saiposGet_('/sales_items', { p_date_column_filter: 'shift_date', p_filter_date_start: dia + ' 00:00:00', p_filter_date_end: dia + ' 23:59:59', p_limit: 250, p_offset: off }, 'bearer'); if (r.codigo < 300) break; Utilities.sleep(5000 * (t + 1)); }
    if (r.codigo >= 300) throw new Error('Saipos HTTP ' + r.codigo + ': ' + r.texto.slice(0, 200));
    const d = JSON.parse(r.texto), lista = Array.isArray(d) ? d : (d.data || d.items || []);
    lista.forEach(function (v) {
      const loja = LOJAS_TESTE[String(v.id_store)]; if (!loja) return; // Olinda e outras: fora
      vendas[loja]++;
      (v.items || []).forEach(function (i) {
        if (i.deleted !== 'N') { cancel[loja] += Number(i.quantity) || 0; return; }
        const esc = (i.choices || []).filter(function (c) { return c.deleted === 'N'; }).map(function (c) { return String(c.desc_store_choice_item || c.desc_sale_item_choice || '').trim(); }).sort();
        const k = String(i.desc_sale_item || '').trim() + '||' + esc.join('##');
        linhas[loja][k] = (linhas[loja][k] || 0) + (Number(i.quantity) || 0);
      });
    });
    if (lista.length < 250) break;
  }
  gravarDoc_('config/testeVendasApi', { dia: dia, geradoEm: new Date().toISOString(), linhas: JSON.stringify(linhas), cancelados: JSON.stringify(cancel), vendas: JSON.stringify(vendas) });
  Logger.log('Teste gravado (' + dia + '): ' + JSON.stringify(vendas) + ' vendas · nada foi baixado do estoque.');
}

/** TESTE: as vendas de ontem, dia completo (só cálculo, não baixa). */
function testeConsumoOntem() {
  testeConsumoVendas(Utilities.formatDate(new Date(Date.now() - 864e5), 'America/Fortaleza', 'yyyy-MM-dd'));
}

/** TESTE: aplica as fichas no resumo de vendas e mostra no registro o que baixaria (só leitura). */
function resumoConsumoTeste() {
  const N = function (t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); };
  const fs = lerDoc_('config/fichasSaipos'), aj = lerDoc_('config/fichasAjustes') || {}, T = lerDoc_('config/testeVendasApi');
  const porc = JSON.parse(fs.porcoes), insP = JSON.parse(fs.insumosPorcoes || '{}'), menu = JSON.parse(fs.menu);
  const ivN = {}; (menu.menu || []).forEach(function (m) { (m[3] || []).forEach(function (v) { ivN[v[0]] = m[1]; }); });
  const ci = menu.ci || {}, mapa = {};
  porc.forEach(function (f) { if (/POR[CÇ][AÃ]O/i.test(f[1])) return; (f[2] || []).forEach(function (p) { const ajF = aj[f[0] + ':' + String(p[0]).trim().toUpperCase()] || {}; const its = {}; Object.keys(p[1]).forEach(function (k) { its[insP[k] || k] = ajF[k] != null ? Number(ajF[k]) : Number(p[1][k]); }); (p[2] || []).forEach(function (v) { const k = N(ivN[v[0]] || '#') + '|' + (v[1] == null ? '' : N(ci[v[1]] || '#')); if (!mapa[k]) mapa[k] = its; }); }); });
  const ign = (aj._ignorar || []).map(N), L = JSON.parse(T.linhas), V = JSON.parse(T.vendas);
  Logger.log('Vendas de ' + T.dia + ' (puxadas ' + T.geradoEm + '). Só teste: nada foi baixado.');
  Object.keys(L).forEach(function (loja) {
    const itens = {}, sem = {}; let pizzas = 0;
    const somar = function (n, q) { itens[n] = Math.round(((itens[n] || 0) + q) * 1000) / 1000; };
    Object.keys(L[loja]).forEach(function (k) {
      const q = L[loja][k], pe = k.split('||'), prod = pe[0], chs = pe[1] ? pe[1].split('##') : [];
      if (ign.indexOf(N(prod)) >= 0) return;
      let usou = false;
      chs.forEach(function (c) { const its = mapa[N(prod) + '|' + N(c)]; if (its) { usou = true; pizzas += q; Object.keys(its).forEach(function (n) { somar(n, its[n] * q); }); return; } const nc = c.replace(/^P\d+\s*-\s*/i, ''); if (/massa/i.test(nc)) return; if (/guaran|coca|refri|lata|1l|h2o|agua|cerve|heineken/i.test(N(nc))) somar('(bebida) ' + nc.toUpperCase(), q); else sem['opção ' + nc] = (sem['opção ' + nc] || 0) + q; });
      if (!usou && mapa[N(prod) + '|']) { usou = true; pizzas += q; const its = mapa[N(prod) + '|']; Object.keys(its).forEach(function (n) { somar(n, its[n] * q); }); }
      if (!usou && !chs.length) somar('(direto) ' + prod.toUpperCase(), q);
      else if (!usou && !chs.some(function (c) { return mapa[N(prod) + '|' + N(c)]; })) sem[prod] = (sem[prod] || 0) + q;
    });
    const top = Object.keys(itens).filter(function (n) { return n.charAt(0) !== '('; }).sort(function (a, b) { return itens[b] - itens[a]; });
    const beb = Object.keys(itens).filter(function (n) { return n.charAt(0) === '('; }).sort(function (a, b) { return itens[b] - itens[a]; });
    Logger.log(loja + ': ' + V[loja] + ' vendas, ' + pizzas + ' sabores/pizzas com ficha. RECHEIOS: ' + top.map(function (n) { return n.replace(' PORÇÃO', '') + ' ' + itens[n]; }).join(', '));
    Logger.log(loja + ' · bebidas e itens diretos: ' + beb.map(function (n) { return n.replace(/^\((bebida|direto)\) /, '') + ' ' + itens[n]; }).join(', ') + ' · SEM FICHA: ' + JSON.stringify(sem));
  });
}
