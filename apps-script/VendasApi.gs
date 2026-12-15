/**
 * BAIXA DAS VENDAS PELA API DA SAIPOS.
 * De 30 em 30 minutos puxa as vendas de hoje e de ontem (só itens CONCLUÍDOS, sem cancelados) e guarda por loja e dia
 * em config/vendasApi-<loja>-<dia>. O app (aparelho de um admin aberto) aplica as fichas técnicas e baixa cada venda
 * uma vez só; se a venda sumir ou for cancelada, devolve o estoque. Olinda fica de fora.
 * Ligar: executar instalarVendasApi uma vez. Desligar: executar desligarVendasApi.
 */
const LOJAS_VENDAS_API = { '65858': 'Boa Viagem', '65857': 'Casa Forte', '65860': 'Caxangá', '65861': 'Piedade' };
const VENDAS_API_DESDE = '2026-12-14';

function slugLoja_(n) { return String(n).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

function instalarVendasApi() {
  ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'sincronizarVendasApi'; }).forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sincronizarVendasApi').timeBased().everyMinutes(30).create();
  gravarDoc_('config/vendasApi', { ativo: true, desde: VENDAS_API_DESDE, lojas: Object.keys(LOJAS_VENDAS_API).map(function (k) { return LOJAS_VENDAS_API[k]; }), ligadoEm: new Date().toISOString() });
  sincronizarVendasApi();
  Logger.log('Baixa das vendas ligada: de 30 em 30 minutos, desde ' + VENDAS_API_DESDE + '.');
}
function desligarVendasApi() {
  ScriptApp.getProjectTriggers().filter(function (t) { return t.getHandlerFunction() === 'sincronizarVendasApi'; }).forEach(function (t) { ScriptApp.deleteTrigger(t); });
  const c = lerDoc_('config/vendasApi') || {}; c.ativo = false; gravarDoc_('config/vendasApi', c);
  Logger.log('Baixa das vendas desligada.');
}

function sincronizarVendasApi() {
  const cfg = lerDoc_('config/vendasApi'); if (!cfg || !cfg.ativo) return;
  const hoje = Utilities.formatDate(new Date(), 'America/Fortaleza', 'yyyy-MM-dd'), ontem = Utilities.formatDate(new Date(Date.now() - 864e5), 'America/Fortaleza', 'yyyy-MM-dd');
  const resumo = {};
  [ontem, hoje].filter(function (d) { return d >= (cfg.desde || hoje); }).forEach(function (dia) {
    const porLoja = {};
    Object.keys(LOJAS_VENDAS_API).forEach(function (id) { porLoja[LOJAS_VENDAS_API[id]] = {}; });
    for (let off = 0; off < 50000; off += 250) {
      let r = null;
      for (let t = 0; t < 6; t++) { r = saiposGet_('/sales_items', { p_date_column_filter: 'shift_date', p_filter_date_start: dia + ' 00:00:00', p_filter_date_end: dia + ' 23:59:59', p_limit: 250, p_offset: off }, 'bearer'); if (r.codigo < 300) break; Utilities.sleep(5000 * (t + 1)); }
      if (r.codigo >= 300) { Logger.log('Saipos HTTP ' + r.codigo + ' em ' + dia + ': nada gravado deste dia (tenta de novo na próxima vez).'); return; } // não grava dia incompleto
      const d = JSON.parse(r.texto || 'null'), lista = Array.isArray(d) ? d : ((d && (d.data || d.items)) || []);
      lista.forEach(function (v) {
        const loja = LOJAS_VENDAS_API[String(v.id_store)]; if (!loja) return; // Olinda e outras: fora
        const l = {};
        (v.items || []).forEach(function (i) {
          if (i.deleted !== 'N' || Number(i.status) !== 1) return; // cancelado ou ainda não concluído: não baixa
          const esc = (i.choices || []).filter(function (c) { return c.deleted === 'N'; }).map(function (c) { return String(c.desc_store_choice_item || c.desc_sale_item_choice || '').trim(); }).sort();
          const k = String(i.desc_sale_item || '').trim() + '||' + esc.join('##');
          l[k] = (l[k] || 0) + (Number(i.quantity) || 0);
        });
        if (Object.keys(l).length) porLoja[loja][String(v.id_sale)] = { em: v.created_at, l: l };
      });
      if (lista.length < 250) break;
    }
    Object.keys(porLoja).forEach(function (loja) {
      gravarDoc_('config/vendasApi-' + slugLoja_(loja) + '-' + dia, { loja: loja, dia: dia, em: new Date().toISOString(), vendas: JSON.stringify(porLoja[loja]) });
      resumo[loja + ' ' + dia] = Object.keys(porLoja[loja]).length;
    });
  });
  gravarDoc_('config/vendasApiStatus', { em: new Date().toISOString(), resumo: JSON.stringify(resumo) });
  Logger.log('Vendas guardadas: ' + JSON.stringify(resumo));
}

/** Só lê: quantas vendas da API já foram baixadas no app, por loja e dia. */
function conferirBaixaVendas() {
  const ontem = Utilities.formatDate(new Date(Date.now() - 864e5), 'America/Fortaleza', 'yyyy-MM-dd'), hoje = Utilities.formatDate(new Date(), 'America/Fortaleza', 'yyyy-MM-dd');
  const st = lerDoc_('config/vendasApiTrava'); Logger.log('Ultima trava do app: ' + JSON.stringify(st));
  Object.keys(LOJAS_VENDAS_API).forEach(function (k) { const loja = LOJAS_VENDAS_API[k], id = String(loja).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    [ontem, hoje].forEach(function (dia) { const d = lerDoc_('movsSaipos/' + id + '_' + dia), movs = (d && d.movs) || [], api = movs.filter(function (m) { return /^api:/.test(m.ident || ''); }); const vendas = {}; api.forEach(function (m) { vendas[m.ident.split(':')[1]] = 1; }); const tot = {}; api.forEach(function (m) { tot[m.nome] = Math.round(((tot[m.nome] || 0) - m.qtd) * 100) / 100; }); const top = Object.keys(tot).sort(function (a, b) { return tot[b] - tot[a]; }).slice(0, 4).map(function (n) { return n.replace(' PORÇÃO', '') + ' ' + tot[n]; });
      Logger.log(loja + ' ' + dia + ': ' + Object.keys(vendas).length + ' vendas baixadas, ' + api.length + ' linhas · ' + top.join(', ')); });
  });
}
