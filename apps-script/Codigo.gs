/**
 * Etiquetas de Produção — relatório diário por e-mail.
 *
 * Roda na conta Google do dono do projeto Firebase. A cada 15 minutos confere
 * os ajustes gravados pelo app (config/app → relatorioEmail) e, no horário
 * escolhido, envia o relatório do dia com o PDF em anexo.
 *
 * Instalação: execute a função "instalar" uma vez e autorize.
 */
const PROJETO = 'progra-de-etiquetas';
const DONO = 'victorrecife2008@gmail.com';
const FUSO = 'America/Fortaleza';
const BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJETO + '/databases/(default)/documents';
const CONS = { r: 'Resfriado', c: 'Congelado', a: 'Ambiente' };

/** Execute esta função uma vez para ligar o envio automático. */
function instalar() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'verificar'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('verificar').timeBased().everyMinutes(15).create();
  verificar();
  Logger.log('Envio automático instalado. Ele confere os ajustes a cada 15 minutos.');
}

/** Envia agora o relatório de hoje (para testar). */
function testarEnvio() {
  const hoje = Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd');
  const cfg = lerDoc_('config/app') || {};
  try { verificarPedidos_(cfg, agora); } catch (e) { Logger.log('Pedidos: ' + e); }
  const r = ajustesEmail_(cfg);
  const enviados = enviar_(hoje, cfg, r);
  Logger.log('Relatório enviado para: ' + (enviados.join(', ') || 'ninguém (nenhum destinatário marcado)'));
}

/** Chamado a cada 15 minutos pelo gatilho. */
function verificar() {
  try { estoqueSeVencido_(); } catch (e) { Logger.log('Saipos: ' + e); }
  const agora = new Date();
  const hoje = Utilities.formatDate(agora, FUSO, 'yyyy-MM-dd');
  const hora = Number(Utilities.formatDate(agora, FUSO, 'H'));
  const cfg = lerDoc_('config/app') || {};
  const r = ajustesEmail_(cfg);
  const st = lerDoc_('config/emailStatus') || {};
  let motivo = null;
  if (r.pedidoEnvio && (!st.ultimoEnvio || st.ultimoEnvio < r.pedidoEnvio)) motivo = 'pedido';
  else if (r.ativo && hora >= r.hora && st.ultimoDiaEnviado !== hoje) motivo = 'diario';
  const novo = {
    verificadoEm: agora.toISOString(),
    ultimoEnvio: st.ultimoEnvio || null,
    ultimoDiaEnviado: st.ultimoDiaEnviado || null,
    ultimosDestinos: st.ultimosDestinos || 0,
    erro: st.erro || null
  };
  if (motivo) {
    try {
      const enviados = enviar_(hoje, cfg, r);
      novo.ultimoEnvio = new Date().toISOString();
      novo.ultimosDestinos = enviados.length;
      if (motivo === 'diario') novo.ultimoDiaEnviado = hoje;
      novo.erro = null;
    } catch (e) {
      novo.erro = String((e && e.message) || e).slice(0, 200);
    }
  }
  gravarDoc_('config/emailStatus', novo);
}

// ---------------------------------------------------------------- relatório

function ajustesEmail_(cfg) {
  const r = cfg.relatorioEmail || {};
  return {
    ativo: r.ativo !== false,
    hora: typeof r.hora === 'number' ? r.hora : 22,
    destinatarios: Array.isArray(r.destinatarios) ? r.destinatarios : [],
    configurado: !!r.configurado,
    pedidoEnvio: r.pedidoEnvio || null
  };
}
/** Lista final: os marcados no app, sem quem teve o acesso desativado. Devolve [{email, nome}]. */
function destinatarios_(r) {
  const base = (r.configurado || r.destinatarios.length) ? r.destinatarios : [DONO];
  const equipe = {};
  usuarios_().forEach(function (u) { if (u.email) equipe[String(u.email).toLowerCase()] = u; });
  const vistos = {};
  return base.map(function (e) { return String(e).trim().toLowerCase(); })
    .filter(function (e) {
      if (!e || vistos[e]) return false;
      vistos[e] = true;
      const u = equipe[e];
      return !(u && u.ativo === false);
    })
    .map(function (e) { return { email: e, nome: equipe[e] && equipe[e].nome ? String(equipe[e].nome).split(' ')[0] : '' }; });
}

function enviar_(dia, cfg, r) {
  const lancs = lancamentosDoDia_(dia).sort(function (a, b) { return String(a.manipulacao).localeCompare(String(b.manipulacao)); });
  const nomeEst = (cfg.ajustes && cfg.ajustes.nome) || '';
  const dataBr = dia.split('-').reverse().join('/');
  const rel = montarRelatorio_(lancs, dataBr, nomeEst, (cfg.ajustes && cfg.ajustes.cnpj) || '');
  const pdf = Utilities.newBlob(rel.htmlPdf, 'text/html', 'relatorio.html').getAs('application/pdf').setName('relatorio-producao-' + dia + '.pdf');
  const lista = destinatarios_(r);
  // um e-mail separado para cada pessoa
  lista.forEach(function (d) {
    const ola = d.nome ? 'Olá, ' + d.nome + '!' : 'Olá!';
    MailApp.sendEmail({
      to: d.email,
      subject: 'Produção de ' + dataBr + (nomeEst ? ' — ' + nomeEst : '') + ': ' + rel.resumo,
      body: ola + '\n\n' + rel.texto,
      htmlBody: '<p style="font-family:Arial,Helvetica,sans-serif;margin:0 0 12px">' + esc_(ola) + '</p>' + rel.htmlEmail,
      attachments: [pdf],
      name: 'Etiquetas de Produção'
    });
  });
  return lista.map(function (d) { return d.email; });
}

function fmtNum_(n) {
  const r = Math.round(n * 1000) / 1000;
  const p = String(r).split('.');
  return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '');
}
function plural_(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
function rend_(qtd, un, por) {
  if (!(qtd > 0) || !(por > 0) || (un !== 'kg' && un !== 'L')) return '—';
  return Math.round(qtd * 1000 / por) + (un === 'kg' ? ' g' : ' ml');
}
function hora_(iso) { return iso ? Utilities.formatDate(new Date(iso), FUSO, 'HH:mm') : ''; }
function dataCurta_(iso) { return iso ? Utilities.formatDate(new Date(iso), FUSO, 'dd/MM/yy') : ''; }
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

function montarRelatorio_(lancs, dataBr, nomeEst, cnpj) {
  const ok = lancs.filter(function (l) { return l.status !== 'cancelado'; });
  const canc = lancs.filter(function (l) { return l.status === 'cancelado'; });
  const porUn = {}; let porcoes = 0, etiquetas = 0;
  const grupos = {};
  ok.forEach(function (l) {
    const q = Number(l.qtdProd) || 0, p = Number(l.porcoes) || 0;
    porUn[l.unidade] = (porUn[l.unidade] || 0) + q;
    porcoes += p;
    etiquetas += (Number(l.etiquetas) || 0) + (l.reimpressoes || []).reduce(function (s, x) { return s + (Number(x.n) || 0); }, 0);
    const k = l.produtoNome + '|' + l.unidade;
    if (!grupos[k]) grupos[k] = { produto: l.produtoNome, unidade: l.unidade, qtd: 0, producoes: 0, porcoes: 0, qtdPorc: 0, etiquetas: 0 };
    const g = grupos[k];
    g.qtd += q; g.producoes++; g.etiquetas += Number(l.etiquetas) || 0;
    if (p > 0) { g.porcoes += p; g.qtdPorc += q; }
  });
  const totUn = ['kg', 'L', 'un', 'porç.'].filter(function (u) { return porUn[u]; }).map(function (u) { return fmtNum_(porUn[u]) + ' ' + u; }).join(' · ') || '0';
  const resumo = ok.length ? totUn + ' → ' + plural_(porcoes, 'porção', 'porções') : 'sem produção registrada';
  const listaG = Object.keys(grupos).map(function (k) { return grupos[k]; }).sort(function (a, b) { return a.produto.localeCompare(b.produto); });

  const th = 'style="text-align:left;padding:6px 8px;background:#EFEEE9;font-size:13px;border-bottom:1px solid #ccc"';
  const thn = 'style="text-align:right;padding:6px 8px;background:#EFEEE9;font-size:13px;border-bottom:1px solid #ccc"';
  const td = 'style="padding:6px 8px;border-bottom:1px solid #e3e1da;font-size:13px"';
  const tdn = 'style="padding:6px 8px;border-bottom:1px solid #e3e1da;font-size:13px;text-align:right;white-space:nowrap"';

  let h = '<div style="font-family:Arial,Helvetica,sans-serif;color:#1C1C1A;max-width:760px">' +
    '<h2 style="margin:0 0 4px">Produção de ' + esc_(dataBr) + '</h2>' +
    '<div style="color:#5C5B55;margin-bottom:14px">' + esc_(nomeEst || 'Estabelecimento') + (cnpj ? ' · CNPJ ' + esc_(cnpj) : '') + '</div>';
  if (!ok.length) {
    h += '<p>Nenhuma produção registrada neste dia.</p>';
  } else {
    h += '<table role="presentation" style="margin-bottom:16px"><tr>' +
      ['<b style="font-size:20px">' + ok.length + '</b><br>' + (ok.length === 1 ? 'produção' : 'produções'),
        '<b style="font-size:20px">' + esc_(totUn) + '</b><br>transformados',
        '<b style="font-size:20px">' + porcoes + '</b><br>porções',
        '<b style="font-size:20px">' + etiquetas + '</b><br>etiquetas']
        .map(function (c) { return '<td style="padding:10px 14px;background:#E3F0E8;border-radius:8px;color:#164F35;font-size:13px">' + c + '</td><td style="width:8px"></td>'; }).join('') +
      '</tr></table>';
    h += '<h3 style="margin:10px 0 6px">Total por produto</h3><table cellspacing="0" style="border-collapse:collapse;width:100%"><tr>' +
      '<th ' + th + '>Produto</th><th ' + thn + '>Produções</th><th ' + thn + '>Peso</th><th ' + thn + '>Porções</th><th ' + thn + '>Por porção</th></tr>' +
      listaG.map(function (g) {
        return '<tr><td ' + td + '>' + esc_(g.produto) + '</td><td ' + tdn + '>' + g.producoes + '</td><td ' + tdn + '>' + fmtNum_(g.qtd) + ' ' + esc_(g.unidade) +
          '</td><td ' + tdn + '>' + (g.porcoes || '—') + '</td><td ' + tdn + '>' + rend_(g.qtdPorc, g.unidade, g.porcoes) + '</td></tr>';
      }).join('') + '</table>';
    h += '<h3 style="margin:18px 0 6px">Lançamentos</h3><table cellspacing="0" style="border-collapse:collapse;width:100%"><tr>' +
      '<th ' + th + '>Hora</th><th ' + th + '>Produto</th><th ' + th + '>Conservação</th><th ' + th + '>Lote</th><th ' + th + '>Responsável</th><th ' + th + '>Validade</th>' +
      '<th ' + thn + '>Peso</th><th ' + thn + '>Porções</th><th ' + thn + '>Por porção</th><th ' + thn + '>Etiq.</th></tr>' +
      ok.map(function (l) {
        return '<tr><td ' + td + '>' + hora_(l.manipulacao) + '</td><td ' + td + '>' + esc_(l.produtoNome) + '</td><td ' + td + '>' + (CONS[l.cons] || '') +
          '</td><td ' + td + '>' + esc_(l.lote) + '</td><td ' + td + '>' + esc_(l.responsavel) + '</td><td ' + td + '>' + dataCurta_(l.validade) +
          '</td><td ' + tdn + '>' + fmtNum_(Number(l.qtdProd) || 0) + ' ' + esc_(l.unidade) + '</td><td ' + tdn + '>' + (l.porcoes || '—') +
          '</td><td ' + tdn + '>' + rend_(Number(l.qtdProd), l.unidade, Number(l.porcoes)) + '</td><td ' + tdn + '>' + (l.etiquetas || 0) + '</td></tr>';
      }).join('') + '</table>';
  }
  if (canc.length) {
    h += '<h3 style="margin:18px 0 6px">Cancelados (fora dos totais)</h3><ul style="padding-left:18px;font-size:13px">' +
      canc.map(function (l) { return '<li>' + hora_(l.manipulacao) + ' · ' + esc_(l.produtoNome) + ' · lote ' + esc_(l.lote) + ' — ' + esc_(l.motivo || '') + (l.canceladoPor ? ' (' + esc_(l.canceladoPor) + ')' : '') + '</li>'; }).join('') + '</ul>';
  }
  h += '<p style="color:#5C5B55;font-size:12px;margin-top:18px">Enviado automaticamente pelo app Etiquetas de Produção. Para mudar horário ou destinatários: Ajustes › Relatório diário por e-mail.</p></div>';

  let t = 'Produção de ' + dataBr + (nomeEst ? ' — ' + nomeEst : '') + '\n';
  t += ok.length ? plural_(ok.length, 'produção', 'produções') + ' · ' + totUn + ' transformados · ' + plural_(porcoes, 'porção', 'porções') + '\n\n' : 'Nenhuma produção registrada.\n';
  listaG.forEach(function (g) { t += '• ' + g.produto + ': ' + fmtNum_(g.qtd) + ' ' + g.unidade + (g.porcoes ? ' → ' + plural_(g.porcoes, 'porção', 'porções') + ' (' + rend_(g.qtdPorc, g.unidade, g.porcoes) + ' por porção)' : '') + '\n'; });
  if (canc.length) t += '\n' + plural_(canc.length, 'lançamento cancelado', 'lançamentos cancelados') + ' (fora dos totais).\n';

  const htmlPdf = '<html><head><meta charset="utf-8"><style>body{margin:24px}</style></head><body>' + h + '</body></html>';
  return { htmlEmail: h, htmlPdf: htmlPdf, texto: t, resumo: resumo };
}

// ---------------------------------------------------------------- Firestore

function api_(metodo, caminho, corpo) {
  const opcoes = {
    method: metodo,
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJETO },
    muteHttpExceptions: true
  };
  if (corpo) opcoes.payload = JSON.stringify(corpo);
  const r = UrlFetchApp.fetch(BASE + caminho, opcoes);
  const codigo = r.getResponseCode();
  if (codigo === 404) return null;
  if (codigo >= 300) throw new Error('Firestore ' + codigo + ': ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText() || '{}');
}
function valor_(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor_);
  if ('mapValue' in v) return campos_(v.mapValue.fields || {});
  return null;
}
function campos_(f) {
  const o = {};
  Object.keys(f || {}).forEach(function (k) { o[k] = valor_(f[k]); });
  return o;
}
function paraValor_(x) {
  if (x === null || x === undefined) return { nullValue: null };
  if (typeof x === 'boolean') return { booleanValue: x };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (Array.isArray(x)) return { arrayValue: { values: x.map(paraValor_) } };
  if (typeof x === 'object') return { mapValue: { fields: paraCampos_(x) } };
  return { stringValue: String(x) };
}
function paraCampos_(o) {
  const f = {};
  Object.keys(o).forEach(function (k) { f[k] = paraValor_(o[k]); });
  return f;
}
function lerDoc_(caminho) {
  const d = api_('get', '/' + caminho);
  return d && d.fields ? campos_(d.fields) : null;
}
function gravarDoc_(caminho, obj) {
  api_('patch', '/' + caminho, { fields: paraCampos_(obj) });
}
function usuarios_() {
  const r = api_('post', ':runQuery', { structuredQuery: { from: [{ collectionId: 'usuarios' }] } }) || [];
  return r.filter(function (x) { return x.document; }).map(function (x) { return campos_(x.document.fields); });
}
function lancamentosDoDia_(dia) {
  const r = api_('post', ':runQuery', {
    structuredQuery: {
      from: [{ collectionId: 'lancamentos' }],
      where: { fieldFilter: { field: { fieldPath: 'dia' }, op: 'EQUAL', value: { stringValue: dia } } }
    }
  }) || [];
  return r.filter(function (x) { return x.document; }).map(function (x) { return campos_(x.document.fields); });
}


// ---------------------------------------------------------------- Saipos (estoque das lojas)
// Lê a posição de estoque e o estoque mínimo de cada loja pela API de Dados da Saipos e grava em
// estoqueSaipos/<id_store> (um documento por loja) e estoqueSaipos/_status.
// O token fica em Propriedades do script › SAIPOS_TOKEN (nunca no app).
const SAIPOS_API = 'https://data.saipos.io/v1';

/** Para testar: lê o estoque agora. */
function sincronizarEstoque() {
  const r = lerEstoqueSaipos_();
  Logger.log('Saipos: ' + r.lojas + ' loja(s), ' + r.itens + ' item(ns).');
}

/** Guarda o token (opcional: dá para colocar direto em Propriedades do script). */
function configurarSaipos(token) {
  PropertiesService.getScriptProperties().setProperty('SAIPOS_TOKEN', String(token || '').trim());
}

function estoqueSeVencido_() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SAIPOS_TOKEN')) return;
  const ultimo = Number(props.getProperty('SAIPOS_ULTIMA') || 0);
  if (Date.now() - ultimo < 55 * 60 * 1000) return; // de hora em hora
  props.setProperty('SAIPOS_ULTIMA', String(Date.now()));
  lerEstoqueSaipos_();
}

function lerEstoqueSaipos_() {
  const token = PropertiesService.getScriptProperties().getProperty('SAIPOS_TOKEN');
  if (!token) throw new Error('Falta o SAIPOS_TOKEN nas Propriedades do script.');
  const agora = new Date();
  let erro = null;
  const ingred = {}; // chave loja|ingrediente -> {dados mais recentes}
  try {
    // a API aceita no máximo 15 dias por consulta: lê 6 janelas (90 dias), da mais recente para a mais antiga
    for (let j = 0; j < 6; j++) {
      const fim = new Date(agora.getTime() - j * 15 * 864e5);
      const ini = new Date(fim.getTime() - 15 * 864e5 + 1000);
      let offset = 0;
      for (let pag = 0; pag < 50; pag++) {
        const url = SAIPOS_API + '/search_ingredient_movement?p_date_column_filter=date_movement' +
          '&p_filter_date_start=' + encodeURIComponent(dataSaipos_(ini)) + '&p_filter_date_end=' + encodeURIComponent(dataSaipos_(fim)) +
          '&p_limit=1000&p_offset=' + offset;
        const r = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true });
        const cod = r.getResponseCode();
        if (cod === 429) { Utilities.sleep(20000); pag--; continue; }
        if (cod >= 300) throw new Error('Saipos ' + cod + ': ' + r.getContentText().slice(0, 200));
        const lista = JSON.parse(r.getContentText() || '[]');
        const regs = Array.isArray(lista) ? lista : (lista.data || lista.items || []);
        regs.forEach(function (m) {
          const ing = m.ingredient || {};
          if (ing.id_store == null || ing.id_store_ingredient == null) return;
          const k = ing.id_store + '|' + ing.id_store_ingredient;
          const quando = String(m.date_movement || m.created_at || '');
          if (ingred[k] && ingred[k].quando >= quando) return;
          ingred[k] = {
            quando: quando, loja: String(ing.id_store), id: String(ing.id_store_ingredient),
            nome: ing.desc_store_ingredient || '', grupo: (m.group && m.group.desc_store_group_ingredient) || '',
            unidade: ing.short_desc_unit_measure || '', atual: Number(ing.current_inventory) || 0,
            minimo: Number(ing.minimium_stock != null ? ing.minimium_stock : ing.minimum_stock) || 0,
            custo: Number(ing.average_cost) || 0, controla: ing.control_inventory !== false
          };
        });
        if (regs.length < 1000) break;
        offset += 1000;
      }
    }
  } catch (e) { erro = String((e && e.message) || e).slice(0, 200); }
  const porLoja = {};
  Object.keys(ingred).forEach(function (k) {
    const i = ingred[k];
    (porLoja[i.loja] = porLoja[i.loja] || []).push({ id: i.id, nome: i.nome, grupo: i.grupo, unidade: i.unidade, atual: i.atual, minimo: i.minimo, custo: i.custo, controla: i.controla });
  });
  let total = 0;
  Object.keys(porLoja).forEach(function (loja) {
    total += porLoja[loja].length;
    gravarDoc_('estoqueSaipos/' + loja, { loja: loja, atualizadoEm: agora.toISOString(), itens: porLoja[loja] });
  });
  gravarDoc_('estoqueSaipos/_status', { atualizadoEm: agora.toISOString(), erro: erro, lojas: Object.keys(porLoja), itens: total });
  if (erro && !total) throw new Error(erro);
  return { lojas: Object.keys(porLoja).length, itens: total };
}

function dataSaipos_(d) { return Utilities.formatDate(d, FUSO, 'yyyy-MM-dd HH:mm:ss'); }
