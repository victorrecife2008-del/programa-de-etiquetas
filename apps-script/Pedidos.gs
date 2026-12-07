/**
 * Etiquetas de Produção — aviso semanal dos pedidos de fornecedores não entregues.
 *
 * Roda junto com o robô do relatório (função "verificar", a cada 15 minutos).
 * Toda sexta-feira (ou o dia escolhido no app), a partir da hora marcada, manda um e-mail
 * para cada pessoa da lista do relatório com os pedidos da semana que ainda não foram
 * recebidos e os que chegaram com problema. Envia uma vez por semana.
 * No app também dá para pedir o envio na hora (Ajustes › Aviso de pedidos › Enviar agora).
 *
 * Configuração (gravada pelo app em config/app → avisoPedidos):
 *   { ativo: true, dia: 5 (0=domingo … 5=sexta), hora: 16, pedidoEnvio: ISO }
 * Situação (lida pelo app): config/pedidosAviso
 */
function verificarPedidos_(cfg, agora) {
  const a = Object.assign({ ativo: true, dia: 5, hora: 16 }, cfg.avisoPedidos || {});
  const st = lerDoc_('config/pedidosAviso') || {};
  const semana = segundaFeira_(agora);
  const diaSemana = Number(Utilities.formatDate(agora, FUSO, 'u')) % 7; // 1=seg … 7=dom → 0=dom
  const hora = Number(Utilities.formatDate(agora, FUSO, 'H'));
  let motivo = null;
  if (a.pedidoEnvio && (!st.ultimoEnvio || st.ultimoEnvio < a.pedidoEnvio)) motivo = 'pedido';
  else if (a.ativo && diaSemana === Number(a.dia) && hora >= Number(a.hora) && st.ultimaSemana !== semana) motivo = 'semanal';
  if (!motivo) return;
  const novo = { verificadoEm: agora.toISOString(), ultimaSemana: st.ultimaSemana || null, ultimoEnvio: st.ultimoEnvio || null, erro: null };
  try {
    const r = enviarAvisoPedidos_(cfg, semana, agora);
    novo.ultimoEnvio = new Date().toISOString();
    novo.ultimosDestinos = r.destinos;
    novo.pendentes = r.pendentes;
    novo.problemas = r.problemas;
    if (motivo === 'semanal') novo.ultimaSemana = semana;
  } catch (e) {
    novo.erro = String((e && e.message) || e).slice(0, 200);
  }
  gravarDoc_('config/pedidosAviso', novo);
}

function segundaFeira_(d) {
  const dia = Utilities.formatDate(d, FUSO, 'yyyy-MM-dd').split('-').map(Number);
  const x = new Date(dia[0], dia[1] - 1, dia[2]);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return Utilities.formatDate(x, FUSO, 'yyyy-MM-dd');
}

function pedidosDaSemana_(de, ate) {
  const r = api_('post', ':runQuery', {
    structuredQuery: {
      from: [{ collectionId: 'pedidos' }],
      where: { compositeFilter: { op: 'AND', filters: [
        { fieldFilter: { field: { fieldPath: 'dia' }, op: 'GREATER_THAN_OR_EQUAL', value: { stringValue: de } } },
        { fieldFilter: { field: { fieldPath: 'dia' }, op: 'LESS_THAN_OR_EQUAL', value: { stringValue: ate } } }
      ] } },
      limit: 500
    }
  }) || [];
  return r.filter(function (x) { return x.document; }).map(function (x) { return campos_(x.document.fields); });
}

function enviarAvisoPedidos_(cfg, semana, agora) {
  const hoje = Utilities.formatDate(agora, FUSO, 'yyyy-MM-dd');
  const todos = pedidosDaSemana_(semana, hoje).sort(function (a, b) { return String(a.dia).localeCompare(String(b.dia)) || String(a.loja).localeCompare(String(b.loja)); });
  const pend = todos.filter(function (p) { return !p.status || p.status === 'aguardando'; });
  const prob = todos.filter(function (p) { return p.status === 'problema'; });
  const nomeEst = (cfg.ajustes && cfg.ajustes.nome) || '';
  const br = function (k) { return k.split('-').reverse().slice(0, 2).join('/'); };
  const DS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const diaTxt = function (k) { const p = k.split('-').map(Number); return DS[new Date(p[0], p[1] - 1, p[2]).getDay()] + ' ' + br(k); };
  const linhaTxt = function (p) { return '• ' + p.fornecedor + ' → ' + (p.loja || '—') + ' (' + diaTxt(p.dia) + ')' + (p.numero ? ' nº ' + p.numero : '') + (p.obsRecebimento ? ' — ' + p.obsRecebimento : ''); };
  const tabela = function (lista, cor) {
    return '<table style="border-collapse:collapse;width:100%;font-family:Arial,Helvetica,sans-serif;font-size:14px">' +
      '<tr style="background:#F1EFE9"><th style="text-align:left;padding:6px 8px">Entrega</th><th style="text-align:left;padding:6px 8px">Empresa</th><th style="text-align:left;padding:6px 8px">Loja</th><th style="text-align:left;padding:6px 8px">Nº / obs.</th></tr>' +
      lista.map(function (p) {
        return '<tr style="border-top:1px solid #E5E2DA"><td style="padding:6px 8px;white-space:nowrap">' + esc_(diaTxt(p.dia)) + '</td><td style="padding:6px 8px;color:' + cor + ';font-weight:bold">' + esc_(p.fornecedor) + '</td><td style="padding:6px 8px">' + esc_(p.loja || '—') + '</td><td style="padding:6px 8px">' + esc_([p.numero ? 'nº ' + p.numero : '', p.obsRecebimento || ''].filter(String).join(' · ')) + '</td></tr>';
      }).join('') + '</table>';
  };
  const resumo = pend.length ? plural_(pend.length, 'pedido não entregue', 'pedidos não entregues') : 'todos os pedidos entregues';
  const texto = 'Pedidos da semana de ' + br(semana) + ' a ' + br(hoje) + (nomeEst ? ' — ' + nomeEst : '') + '\n\n' +
    (pend.length ? 'NÃO ENTREGUES (' + pend.length + '):\n' + pend.map(linhaTxt).join('\n') + '\n\n' : 'Todos os pedidos da semana foram entregues.\n\n') +
    (prob.length ? 'RECEBIDOS COM PROBLEMA (' + prob.length + '):\n' + prob.map(linhaTxt).join('\n') + '\n\n' : '') +
    'Total da semana: ' + plural_(todos.length, 'pedido', 'pedidos') + '.';
  const html = '<div style="font-family:Arial,Helvetica,sans-serif;color:#1F1F1F">' +
    '<h2 style="margin:0 0 4px">Pedidos da semana</h2><p style="margin:0 0 14px;color:#666">' + br(semana) + ' a ' + br(hoje) + (nomeEst ? ' · ' + esc_(nomeEst) : '') + ' · ' + plural_(todos.length, 'pedido', 'pedidos') + '</p>' +
    (pend.length ? '<h3 style="margin:14px 0 6px;color:#B3261E">Não entregues (' + pend.length + ')</h3>' + tabela(pend, '#B3261E') : '<p style="color:#1E6B45;font-weight:bold">Todos os pedidos da semana foram entregues. ✓</p>') +
    (prob.length ? '<h3 style="margin:18px 0 6px;color:#9A5B00">Recebidos com problema (' + prob.length + ')</h3>' + tabela(prob, '#9A5B00') : '') +
    '<p style="margin:16px 0 0;color:#666;font-size:12px">Para marcar como recebido, abra o app › Pedidos e toque no ✓ do pedido.</p></div>';
  const lista = destinatarios_(ajustesEmail_(cfg));
  lista.forEach(function (d) {
    const ola = d.nome ? 'Olá, ' + d.nome + '!' : 'Olá!';
    MailApp.sendEmail({
      to: d.email,
      subject: 'Pedidos da semana' + (nomeEst ? ' — ' + nomeEst : '') + ': ' + resumo,
      body: ola + '\n\n' + texto,
      htmlBody: '<p style="font-family:Arial,Helvetica,sans-serif;margin:0 0 12px">' + esc_(ola) + '</p>' + html,
      name: 'Etiquetas de Produção'
    });
  });
  return { destinos: lista.length, pendentes: pend.length, problemas: prob.length };
}
