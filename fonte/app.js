// Interface: roteador, telas e ações.
(() => {
  const S = Store, esc = Label.esc;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const root = () => $('#app');

  // ---------- ícones ----------
  const I = {
    voltar: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    seta: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    mais: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    impressora: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>',
    busca: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    baixo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    sair: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>',
    ok: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    pdf: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    wpp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>',
    camera: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/></svg>',
    share: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
    nav: {
      estoque: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><rect x="8" y="3" width="8" height="8" rx="1"/></svg>',
      cotacoes: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6a1 1 0 0 1 1 1v2H8V4a1 1 0 0 1 1-1z"/><path d="M16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/><path d="M12 10v8"/><path d="M14.5 11.5h-3.25a1.25 1.25 0 0 0 0 2.5h1.5a1.25 1.25 0 0 1 0 2.5H9.5"/></svg>',
      pedidos: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13v10H1z"/><path d="M14 9h4l3 3v4h-7z"/><circle cx="5.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></svg>',
      inicio: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
      produtos: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
      relatorio: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/></svg>',
      req: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/></svg>',
      transf: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h13l-3-3M21 17H8l3 3"/></svg>',
      ajustes: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>'
    }
  };

  // ---------- utilidades de interface ----------
  let toastT;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200);
  }
  let modalAcoes = {};
  // Prévia da importação da Saipos: mostra a qual item do estoque cada nome do relatório vai, e deixa trocar o vínculo
  function abrirPreviaImportacao(loja, r, arquivo, suspeito) {
    const escolhas = {}, abertos = new Set(), forcarNf = new Set();
    let filtro = 'conferir';
    const doc = S.estoqueRel(loja), itens = ((doc && doc.itens) || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    const fmt = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
    const opcoes = (g) => {
      const sug = g.sugestoes || [], ids = new Set(sug.map((x) => x.id));
      return '<option value="">' + (itens.some((i) => i.id === g.idProprio) ? 'O próprio item (' + esc(g.nome) + ')' : '➕ Criar item novo: ' + esc(g.nome)) + '</option>' +
        (sug.length ? '<optgroup label="Parecidos">' + sug.map((x) => '<option value="' + esc(x.id) + '"' + (g.itemId === x.id ? ' selected' : '') + '>' + esc(x.nome) + (x.unidade ? ' · ' + esc(x.unidade) : '') + '</option>').join('') + '</optgroup>' : '') +
        '<optgroup label="Todos os itens">' + itens.filter((i) => !ids.has(i.id)).map((i) => '<option value="' + esc(i.id) + '"' + (g.itemId === i.id && g.itemId !== g.idProprio ? ' selected' : '') + '>' + esc(i.nome) + (i.unidade ? ' · ' + esc(i.unidade) : '') + '</option>').join('') + '</optgroup>';
    };
    const desenhar = (f) => {
      const p = S.previaImportacao(loja, r.movs, escolhas, forcarNf);
      const conferir = (g) => !g.itemId || g.unidadeDiferente || g.vinculoSalvo || g.itemId !== g.idProprio || escolhas[g.nome] != null;
      const nConf = p.grupos.filter(conferir).length;
      if (filtro === 'conferir' && !nConf) filtro = 'todos';
      const lista = filtro === 'conferir' ? p.grupos.filter(conferir) : p.grupos;
      const linha = (g) => {
        const status = !g.itemId ? '<span class="pill" style="background:#FDECC8;color:#7A4B00">Item novo</span>'
          : g.itemId !== g.idProprio ? '<span class="pill" style="background:#E3EEFF;color:#1D4E9E">Vinculado</span>'
          : '<span class="pill" style="background:#E2F3E5;color:#1E6B2F">✓ Mesmo nome</span>';
        const nums = (g.entra ? '<b style="color:#1E6B2F">+' + fmt(g.entra) + '</b> ' : '') + (g.sai ? '<b style="color:#A8361F">−' + fmt(g.sai) + '</b> ' : '') + esc(g.unidade || '') +
          (g.jaImportadas ? ' · <span style="color:var(--quiet)">' + g.jaImportadas + ' já importada' + (g.jaImportadas > 1 ? 's' : '') + '</span>' : '') +
          (g.nfJa ? ' · <span style="color:var(--quiet)">' + g.nfJa + ' NF já lançada' + (g.nfJa > 1 ? 's' : '') + ' (descartada' + (g.nfJa > 1 ? 's' : '') + ')</span>' : '') +
          (g.naContagem ? ' · <span style="color:var(--quiet)">' + g.naContagem + ' dentro da contagem</span>' : '');
        const trocar = !g.itemId || abertos.has(g.nome) || escolhas[g.nome] != null;
        return '<div style="border-top:1px solid var(--line,#eee);padding:8px 0">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div style="min-width:0"><div style="font-weight:600;font-size:13px">' + esc(g.nome) + '</div>' +
          '<div style="color:var(--quiet);font-size:12px">' + esc(Object.keys(g.motivos).join(', ')) + '</div></div>' + status + '</div>' +
          (g.itemId ? '<div style="font-size:13px;margin-top:3px">→ <b>' + esc(g.itemNome) + '</b>' + (g.itemUnidade ? ' · ' + esc(g.itemUnidade) : '') + '</div>' : '') +
          (g.unidadeDiferente ? '<div class="aviso warn" style="margin:4px 0;font-size:12px">Unidade diferente: na Saipos <b>' + esc(g.unidade) + '</b>, no estoque <b>' + esc(g.itemUnidade) + '</b>.</div>' : '') +
          '<div style="font-size:12px;margin-top:3px">' + (nums || '<span style="color:var(--quiet)">nada novo</span>') + '</div>' +
          (trocar ? '<select class="inp" data-vinc="' + esc(g.nome) + '" style="margin-top:6px;width:100%;font-size:13px">' + opcoes(g) + '</select>'
            : '<button class="btn sec2" data-m="trocar" data-v="' + esc(g.nome) + '" style="margin-top:6px;min-height:32px;padding:0 10px;font-size:12px;width:auto">Trocar vínculo</button>') +
          '</div>';
      };
      const html = '<h3>Conferir antes de importar · ' + esc(loja) + '</h3>' +
        '<p style="margin:4px 0">Relatório de <b>' + esc(r.de || '?') + '</b> a <b>' + esc(r.ate || '?') + '</b> · ' + plural(r.movs.length, 'linha', 'linhas') + ' · ' + plural(p.grupos.length, 'nome', 'nomes') + '</p>' +
        '<p style="margin:4px 0"><b>' + p.novas + '</b> vão entrar no saldo' + (p.jaImportadas ? ' · ' + p.jaImportadas + ' já importadas' : '') + (p.nfJa ? ' · ' + p.nfJa + ' entradas de NF que já tinham entrado (descartadas)' : '') + (p.naContagem ? ' · ' + p.naContagem + ' dentro da contagem' : '') + '</p>' +
        (p.nfLista.length ? '<details class="card" id="prev-nf" open style="padding:8px 12px;margin:6px 0"><summary style="cursor:pointer;font-weight:600">Entradas de NF que já entraram · ' + p.nfJa + '</summary>' +
          '<p class="dica" style="margin:4px 0">Estas linhas vão ser <b>descartadas</b> para não entrar duas vezes. Se alguma for uma compra nova de verdade, marque para entrar.</p>' +
          p.nfLista.map((x) => '<label style="display:flex;gap:8px;align-items:flex-start;border-top:1px solid var(--line,#eee);padding:6px 0;font-size:13px"><input type="checkbox" data-forcar="' + esc(x.ch) + '"' + (x.forcada ? ' checked' : '') + ' style="margin-top:3px">' +
            '<span><b>' + esc(x.item || x.nome) + '</b> +' + fmt(x.qtd) + ' ' + esc(x.unidade) + (x.nf ? ' · NF ' + esc(x.nf) : '') + ' · ' + S.fmtData(new Date(x.em), true).slice(0, 5) +
            '<br><span style="color:' + (x.forcada ? '#1E6B2F' : 'var(--quiet)') + '">' + (x.forcada ? 'Vai entrar (marcado por você)' : x.porque === 'lida' ? 'Essa NF já foi importada antes' : 'Já lançada no app em ' + S.fmtData(new Date(x.man.em), true) + (x.man.por ? ' por ' + esc(x.man.por) : '') + ' (' + esc(x.man.motivo) + ' +' + fmt(x.man.qtd) + ')') + '</span></span></label>').join('') + '</details>' : '') +
        (suspeito ? '<div class="aviso warn">Este relatório tem transferências <b>para</b> ' + esc(loja) + ' — ele parece ser de <b>outra loja</b>. Confira antes de importar.</div>' : '') +
        (p.semItem ? '<div class="aviso warn">' + plural(p.semItem, 'nome não existe', 'nomes não existem') + ' no estoque e ' + (p.semItem > 1 ? 'viram itens novos' : 'vira item novo') + '. Se for um item que já existe com outro nome, escolha ele na lista.</div>' : '') +
        '<div class="chips" style="margin:8px 0"><button class="chip" aria-pressed="' + (filtro === 'conferir') + '" data-m="filtro" data-v="conferir">A conferir · ' + nConf + '</button><button class="chip" aria-pressed="' + (filtro === 'todos') + '" data-m="filtro" data-v="todos">Todos · ' + p.grupos.length + '</button></div>' +
        '<div id="prev-lista" style="max-height:48vh;overflow:auto;margin-bottom:10px">' + (lista.length ? lista.map(linha).join('') : '<p style="color:var(--quiet)">Tudo vinculado pelo mesmo nome.</p>') + '</div>' +
        '<p class="dica" style="margin:0 0 8px">Os vínculos que você escolher ficam guardados para as próximas importações desta loja.</p>' +
        '<button class="btn" data-m="ok">' + (p.novas ? 'Importar ' + plural(p.novas, 'movimento', 'movimentos') : 'Importar') + '</button><button class="btn sec2" data-m="nao">Cancelar</button>';
      if (f) { const sc = f.querySelector('#prev-lista'), top = sc ? sc.scrollTop : 0; f.querySelector('.modal').innerHTML = html; const sc2 = f.querySelector('#prev-lista'); if (sc2) sc2.scrollTop = top; return f; }
      return modal(html, acoes);
    };
    const acoes = {
      nao: fecharModal,
      filtro: (b, f) => { filtro = b.dataset.v; desenhar(f); },
      trocar: (b, f) => { abertos.add(b.dataset.v); desenhar(f); },
      input: (el, f) => { if (el.dataset && el.dataset.vinc != null) { escolhas[el.dataset.vinc] = el.value; desenhar(f); } else if (el.dataset && el.dataset.forcar != null) { if (el.checked) forcarNf.add(el.dataset.forcar); else forcarNf.delete(el.dataset.forcar); desenhar(f); } },
      ok: async (bt) => {
        if (bt) { bt.disabled = true; bt.textContent = 'Importando…'; }
        const x = S.importarMovimentos(loja, r.movs, { de: r.de, ate: r.ate, arquivo, vinculos: escolhas, forcarNf }); fecharModal(); ui.movsS = null;
        const nfs = S.ehAdmin ? custosDaNf(r.movs) : []; if (nfs.length) setTimeout(() => mostrarCustosNf(nfs), 300);
        toast(x.novas ? plural(x.novas, 'movimento importado', 'movimentos importados') + (x.puladas ? ' (' + x.puladas + ' já estavam' + (x.nfJa ? ', ' + x.nfJa + ' de NF já lançada' : '') + ')' : '') + '.' : 'Nada novo: esses movimentos já tinham sido importados.'); atualizar();
      }
    };
    desenhar(null);
  }
  function modal(html, acoes) {
    fecharModal();
    modalAcoes = acoes || {};
    const f = document.createElement('div');
    f.className = 'modal-fundo';
    f.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    f.addEventListener('click', (e) => {
      if (e.target === f) { fecharModal(); return; }
      const b = e.target.closest('[data-m]');
      if (b && modalAcoes[b.dataset.m]) modalAcoes[b.dataset.m](b, f);
    });
    f.addEventListener('input', (e) => { if (modalAcoes.input) modalAcoes.input(e.target, f); });
    document.body.appendChild(f);
    const foco = f.querySelector('[autofocus]') || f.querySelector('button');
    if (foco) setTimeout(() => foco.focus(), 30);
    return f;
  }
  function fecharModal() { const f = $('.modal-fundo'); const fim = modalAcoes._aoFechar; if (f) f.remove(); modalAcoes = {}; if (fim) try { fim(); } catch (e) { /* ok */ } }
  const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
  const consPill = (k, dias) => dias > 0
    ? '<span class="pill ' + k + '">' + { r: 'Resfr.', c: 'Cong.', a: 'Amb.' }[k] + ' ' + dias + ' d</span>'
    : '<span class="pill off">' + { r: 'Resfr.', c: 'Cong.', a: 'Amb.' }[k] + ' —</span>';
  function ava(p) {
    const k = ['r', 'c', 'a'].find((x) => p.dias[x] > 0) || 'r';
    const cor = { r: ['var(--r-bg)', 'var(--r)', 'RF'], c: ['var(--c-bg)', 'var(--c)', 'CG'], a: ['var(--a-bg)', 'var(--a)', 'AM'] }[k];
    return '<span class="ava" style="background:' + cor[0] + ';color:' + cor[1] + '" aria-hidden="true">' + cor[2] + '</span>';
  }
  function totaisTxt(porUn) {
    const ordem = S.UNIDADES.filter((u) => porUn[u]);
    return ordem.length ? ordem.map((u) => S.fmtNum(porUn[u]) + ' ' + u).join(' · ') : '0';
  }
  function baixar(nome, conteudo, tipo) {
    try {
      const blob = new Blob([conteudo], { type: tipo });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return true;
    } catch (e) { return false; }
  }

  // ---------- estado de navegação ----------
  let rascunho = null;   // etiqueta em preenchimento
  let formProd = null;   // produto em edição
  let trabalho = null;   // impressão pendente
  const ui = { prodBusca: '', prodCat: '', relModo: 'lanc', tamanho: null };

  function novoRascunho(produtoId) {
    const d = S.config();
    const agora = new Date();
    const r = {
      produtoId: null, cons: 'r', dias: 1, manipulacao: agora.toISOString(),
      lote: S.proximoLote(agora), responsavel: (S.perfil && S.perfil.nome) || S.ultimoResp || d.ajustes.responsaveis[0] || '',
      qtdProd: '', unidade: 'kg', porcoes: '', porcoesPorEtq: '', etiquetas: 1, erros: {}
    };
    if (produtoId) escolherProduto(r, produtoId);
    return r;
  }
  function escolherProduto(r, id) {
    const p = S.produto(id); if (!p) return;
    r.produtoId = id; r.insumoId = undefined;
    r.cons = ['r', 'c', 'a'].find((k) => p.dias[k] > 0) || 'r';
    r.dias = p.dias[r.cons];
    delete r.erros.produto; delete r.erros.cons;
  }

  // ---------- roteador ----------
  let navAtual = '#/inicio';
  function rota() {
    const h = navAtual.replace(/^#\/?/, '');
    const [caminho, qs] = h.split('?');
    const partes = caminho.split('/').filter(Boolean);
    const q = new URLSearchParams(qs || '');
    return { nome: partes[0] || 'inicio', arg: partes[1], q };
  }
  const ir = (h) => { navAtual = h; render(); };

  const VIEWS = {};
  // cada tela pertence a uma área de acesso (Ajustes › Equipe diz o que cada responsável pode abrir)
  const AREA_TELA = { nova: 'etiquetas', imprimir: 'etiquetas', produtos: 'produtos', produto: 'produtos', classificar: 'produtos', custos: 'produtos', transf: 'transf', nfe: 'nfe', req: 'req',
    estoque: 'estoque', inventario: 'estoque', fichas: 'estoque', 'fichas-teste': 'estoque', 'estoque-lojas': 'estoque', 'ajuste-lote': 'estoque', cmv: 'estoque', 'unidades-lojas': 'estoque', pedidos: 'pedidos', cotacoes: 'cotacoes', cotacao: 'cotacoes', relatorio: 'relatorio' };
  const telaSemAcesso = (area) => () => ({ html: '<header class="hdr"><h1>Sem acesso</h1></header><div class="sec"><div class="aviso warn">Você não tem acesso a <b>' + esc(((S.ACESSOS.find((a) => a[0] === area) || [])[1]) || area) + '</b>. Fale com um administrador.</div><a class="btn" href="#/inicio">Voltar ao início</a></div>', aba: 'inicio' });
  let acoes = {};
  let carregado = false;
  const TELA_ABERTURA = '<div class="abertura" role="status">' + (window.EMBLEMA_MATUTA ? '<img class="emblema" alt="Pizzaria Matuta" src="' + window.EMBLEMA_MATUTA + '">' : '') + '<span>Inventory management</span></div>';
  function render() {
    fecharModal();
    if (!carregado) { root().innerHTML = TELA_ABERTURA; return; }
    const r = rota();
    if (r.nome === 'nova' && !r.q.get('manter')) rascunho = null;
    if (r.nome === 'produto') formProd = null;
    const area = AREA_TELA[r.nome];
    const v = travaContagem() || (area && !S.temAcesso(area) ? telaSemAcesso(area) : null) || VIEWS[r.nome] || VIEWS.inicio;
    const out = v(r);
    acoes = out.acoes || {};
    const comNav = !out.semNav;
    root().className = 'app' + (comNav ? '' : ' sem-nav');
    root().innerHTML = avisoHtml() + (comNav ? lojaBarHtml() : '') + out.html;
    $('#nav').innerHTML = comNav ? navHtml(out.aba || r.nome) : '';
    if (out.depois) out.depois();
    window.scrollTo(0, 0);
  }
  function atualizar() { // re-render sem rolar a página
    const y = window.scrollY;
    const ativo = document.activeElement && document.activeElement.id;
    const sel = ativo && document.activeElement.selectionStart;
    const r = rota();
    const trava = travaContagem(), out = (trava || VIEWS[r.nome] || VIEWS.inicio)(r);
    acoes = out.acoes || {};
    if (!!trava !== !!ui.travado) { ui.travado = !!trava; $('#nav').innerHTML = out.semNav ? '' : navHtml(out.aba || r.nome); root().className = 'app' + (out.semNav ? ' sem-nav' : ''); }
    root().innerHTML = avisoHtml() + (out.semNav ? '' : lojaBarHtml()) + out.html;
    if (out.depois) out.depois();
    window.scrollTo(0, y);
    if (ativo) { const el = document.getElementById(ativo); if (el) { el.focus(); try { if (sel != null) el.setSelectionRange(sel, sel); } catch (e) {} } }
  }
  // Multiloja: faixa no topo com a loja em uso. Dono/administrador troca de loja; responsável só vê a dele.
  // ===== Contagem diária às cegas: o responsável do estoque (nome com "estoque") conta 3 porções e 2 bebidas sorteadas;
  // até isso acontecer, o app fica travado para os outros responsáveis da loja. Administradores não travam. =====
  function travaContagem() {
    if (S.ehAdmin || S.modo !== 'nuvem' || !S.perfil) return null;
    if (!S.cfgContagem().ativo) return null;
    const loja = S.minhaLoja();
    if (!S.estoqueCarregado(loja)) return () => ({ html: TELA_ABERTURA, semNav: true });
    const doEstoque = /estoque/.test(S.norm(S.perfil.nome || ''));
    // a partir de 15/12: cada responsável conta os seus itens sorteados (o do estoque continua com 3 porções + 2 bebidas)
    if (S.contagemPessoalAtiva() && !doEstoque) {
      if (S.contagemPessoa(loja, S.perfil.uid) || !S.itensContagemPessoa(loja, S.perfil.uid).length) return null;
      return () => viewContagemDia(null, true);
    }
    if (S.contagemDoDia(loja)) return null;
    if (!S.itensContagemDia(loja).length) return null;
    return viewContagemDia; // qualquer responsável que entrar faz a contagem do dia e libera para todos
  }
  function viewContagemDia(lojaAdm, pessoal) {
    const loja = typeof lojaAdm === 'string' ? lojaAdm : S.minhaLoja(), adm = typeof lojaAdm === 'string';
    const itens = pessoal === true ? S.itensContagemPessoa(loja, S.perfil.uid) : S.itensContagemDia(loja);
    ui.cdVal = ui.cdVal || {};
    let html = (adm ? '<header class="hdr sub"><a class="voltar" href="#/contagens" aria-label="Voltar">' + I.voltar + '</a><h1>Contar ' + esc(loja) + '</h1></header>' : lojaBarHtml()) + '<div class="sec" style="padding-top:18px"><div style="text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center">' + (window.EMBLEMA_MATUTA ? '<img src="' + window.EMBLEMA_MATUTA + '" alt="" style="width:64px;height:64px">' : '') +
      '<h1 style="margin:0;font-size:22px">Contagem do dia</h1><p class="dica" style="margin:0">' + esc(loja) + ' · ' + S.fmtData(new Date()) + '</p></div>' +
      '<p style="margin:6px 0 0">Antes de começar, conte estes <b>' + itens.length + ' itens</b> e digite quanto tem de cada um. Depois disso o app libera ' + (pessoal === true ? 'para você' : 'para a equipe') + '.</p>';
    let g = null;
    itens.forEach((it) => {
      if (it.grupo !== g) { g = it.grupo; html += '<div class="dica" style="margin:10px 0 0;font-weight:700">' + esc(g) + '</div>'; }
      html += '<label class="card linha" style="padding:10px 10px 10px 14px"><span class="tx"><span class="t1">' + esc(it.nome) + '</span><span class="t2">em ' + esc(String(it.unidade || 'un').toLowerCase()) + '</span></span>' +
        '<input class="inp" data-cd="' + esc(it.id) + '" inputmode="decimal" autocomplete="off" placeholder="Qtd" value="' + esc(ui.cdVal[it.id] != null ? ui.cdVal[it.id] : '') + '" style="width:96px;height:46px;text-align:center;font-size:18px;font-weight:700" aria-label="Quantidade de ' + esc(it.nome) + '"></label>';
    });
    html += '<button class="btn" data-a="cdSalvar">Confirmar contagem</button>' + (adm ? '' : '<button class="lnk" data-a="sair" style="align-self:center">Sair da conta</button>') + '</div>';
    return { html, semNav: true, acoes: {
      input: (el) => { if (el.dataset.cd) ui.cdVal[el.dataset.cd] = el.value; },
      sair: () => modal('<h3>Sair da conta?</h3><button class="btn perigo" data-m="sim">Sair</button><button class="btn sec2" data-m="nao">Cancelar</button>', { sim: () => FirebaseSync.sair(), nao: fecharModal }),
      cdSalvar: () => {
        const vals = {}, falta = [];
        itens.forEach((it) => { const v = String(ui.cdVal[it.id] == null ? '' : ui.cdVal[it.id]).trim().replace(',', '.'); if (v === '' || isNaN(Number(v)) || Number(v) < 0) falta.push(it.nome); else vals[it.id] = Number(v); });
        if (falta.length) { toast('Falta contar: ' + falta.join(', ')); return; }
        modal('<h3>Confirmar a contagem?</h3><p>' + itens.map((it) => esc(it.nome) + ': <b>' + S.fmtNum(vals[it.id]) + ' ' + esc(String(it.unidade || 'un').toLowerCase()) + '</b>').join('<br>') + '</p><p class="dica">Depois de confirmar não dá para mudar.</p><button class="btn" data-m="sim">Confirmar</button><button class="btn sec2" data-m="nao">Voltar</button>', {
          nao: fecharModal,
          sim: () => { S.registrarContagemDiaria(loja, vals, pessoal === true); ui.cdVal = {}; fecharModal(); toast('Contagem registrada. Bom trabalho!'); if (adm) ir('#/contagens'); else render(); }
        });
      }
    } };
  }
  function viewTravadoContagem() {
    const loja = S.minhaLoja();
    return { html: lojaBarHtml() + '<div class="sec" style="padding-top:40px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center">' + (window.EMBLEMA_MATUTA ? '<img src="' + window.EMBLEMA_MATUTA + '" alt="" style="width:72px;height:72px">' : '') +
      '<h1 style="margin:0;font-size:22px">Aguardando a contagem do dia</h1><p style="margin:0">O app de <b>' + esc(loja) + '</b> libera depois que o <b>responsável do estoque</b> fizer a contagem de hoje.</p>' +
      '<p class="dica" style="margin:0">Assim que a contagem for feita, esta tela libera sozinha.</p><button class="btn sec2" data-a="cdRecarregar" style="max-width:280px">Verificar de novo</button><button class="lnk" data-a="sair">Sair da conta</button></div>', semNav: true, acoes: {
      cdRecarregar: () => render(),
      sair: () => modal('<h3>Sair da conta?</h3><button class="btn perigo" data-m="sim">Sair</button><button class="btn sec2" data-m="nao">Cancelar</button>', { sim: () => FirebaseSync.sair(), nao: fecharModal })
    } };
  }
  // relatório do admin: contagens diárias de cada loja (sistema × contado)
  // ===== Unidades iguais em todas as lojas =====
  // ===== Ajuste de vários itens de uma vez, por categoria (não é inventário: só corrige os itens que você mudar) =====
  // só o administrador principal (dono do app) ajusta vários itens de uma vez
  const ehDonoApp = () => !!(S.perfil && (S.perfil.dono || (typeof FirebaseSync !== 'undefined' && S.perfil.email && String(S.perfil.email).toLowerCase() === FirebaseSync.DONO)));
  VIEWS['ajuste-lote'] = () => {
    if (!ehDonoApp()) return { html: '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Ajustar vários itens</h1></header><div class="sec"><div class="aviso warn">Só o administrador principal pode ajustar vários itens de uma vez.</div><a class="btn" href="#/estoque">Voltar ao estoque</a></div>', aba: 'estoque' };
    const loja = S.minhaLoja(), doc = S.estoqueRel(loja), itens = ((doc && doc.itens) || []).filter((i) => i.controla !== false);
    const st = ui.aj = ui.aj && ui.aj.loja === loja ? ui.aj : { loja, cat: '', busca: '', modo: 'saldo', motivo: 'Correção', obs: '', v: {} };
    const hdr = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Ajustar vários itens<span class="sup">' + esc(loja) + '</span></h1></header>';
    if (!itens.length) return { html: hdr + '<div class="sec"><div class="vazio">Sem itens no estoque desta loja.</div></div>', semNav: true };
    const cats = Array.from(new Set(itens.map((i) => i.grupo || 'SEM CATEGORIA'))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    if (!st.cat || !cats.includes(st.cat)) st.cat = cats[0];
    const b = S.norm(st.busca), vis = itens.filter((i) => (b ? S.norm(i.nome).includes(b) : (i.grupo || 'SEM CATEGORIA') === st.cat)).sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'));
    const MOT = st.modo === 'saldo' ? ['Correção', 'Contagem', 'Outro'] : ['Correção', 'Perda / quebra', 'Vencido', 'Consumo interno', 'Outro'];
    if (!MOT.includes(st.motivo)) st.motivo = MOT[0];
    const mud = mudancas(), nCat = (c) => mud.filter((x) => (x.it.grupo || 'SEM CATEGORIA') === c).length;
    function mudancas() {
      return Object.entries(st.v).map(([id, txt]) => { const it = itens.find((i) => i.id === id); if (!it || String(txt).trim() === '') return null; const n = S.num(txt); if (!isFinite(n)) return null;
        const atual = Number(it.atual) || 0, novo = st.modo === 'saldo' ? n : Math.round((atual + n) * 10000) / 10000;
        if (st.modo === 'saldo' ? Math.abs(novo - atual) < 0.0001 : Math.abs(n) < 0.0001) return null;
        if (novo < 0 && st.modo === 'saldo') return null;
        return { it, atual, novo, dif: Math.round((novo - atual) * 10000) / 10000 }; }).filter(Boolean);
    }
    const un = (i) => esc(String(i.unidade || '').toLowerCase());
    let html = hdr + '<div class="sec">' +
      '<p class="dica" style="margin:0">Não é inventário: só mudam os itens em que você mexer. Cada mudança vira uma movimentação de ajuste, com o motivo.</p>' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Como ajustar"><button data-a="ajModo" data-v="saldo" aria-pressed="' + (st.modo === 'saldo') + '">Novo saldo</button><button data-a="ajModo" data-v="soma" aria-pressed="' + (st.modo === 'soma') + '">Somar ou tirar</button></div>' +
      '<label class="card" style="display:flex;align-items:center;gap:10px;padding:0 14px;height:46px"><span style="color:var(--quiet)">' + I.busca + '</span><input id="aj-busca" type="search" placeholder="Buscar item em todas as categorias" value="' + esc(st.busca) + '" style="border:none;outline:none;flex:1;font-size:16px;background:transparent;min-width:0"></label>' +
      (b ? '' : '<div class="chips" role="group" aria-label="Categorias">' + cats.map((c) => '<button class="chip" data-a="ajCat" data-v="' + esc(c) + '" aria-pressed="' + (st.cat === c) + '">' + esc(c) + (nCat(c) ? ' · ' + nCat(c) : '') + '</button>').join('') + '</div>') +
      '<div class="card" id="aj-lista" style="padding:0">' + (vis.length ? vis.map((i) => { const v = st.v[i.id] != null ? st.v[i.id] : '', m = mud.find((x) => x.it.id === i.id);
        return '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid var(--line)"><span style="flex:1;min-width:0"><span style="display:block;font-weight:600;font-size:14px">' + esc(i.nome) + '</span><span class="dica" style="margin:0">Agora: ' + S.fmtNum(Number(i.atual) || 0) + ' ' + un(i) +
          '<span data-ajr="' + esc(i.id) + '">' + (m ? ' → <b style="color:' + (m.dif < 0 ? '#9A3412' : '#1E6B2F') + '">' + S.fmtNum(m.novo) + ' (' + (m.dif > 0 ? '+' : '') + S.fmtNum(m.dif) + ')</b>' : '') + '</span></span></span>' +
          '<input class="inp" style="width:96px;height:42px;text-align:right" inputmode="' + (st.modo === 'saldo' ? 'decimal' : 'text') + '" data-aj="' + esc(i.id) + '" value="' + esc(v) + '" placeholder="' + (st.modo === 'saldo' ? S.fmtNum(Number(i.atual) || 0) : '+ ou −') + '" aria-label="' + (st.modo === 'saldo' ? 'Novo saldo de ' : 'Somar ou tirar de ') + esc(i.nome) + '"></div>'; }).join('') : '<div class="vazio" style="padding:16px">Nenhum item.</div>') + '</div>' +
      (st.modo === 'soma' ? '<p class="dica" style="margin:0">Digite <b>5</b> para somar 5 ou <b>-2</b> para tirar 2.</p>' : '') +
      '<div class="campo"><span class="lbl">Motivo</span><div class="chips">' + MOT.map((x) => '<button class="chip" data-a="ajMot" data-v="' + esc(x) + '" aria-pressed="' + (st.motivo === x) + '">' + esc(x) + '</button>').join('') + '</div></div>' +
      '<div class="campo"><label class="lbl" for="aj-obs">Observação</label><input id="aj-obs" class="inp" maxlength="120" value="' + esc(st.obs) + '" placeholder="Opcional (ex.: acerto depois da conferência da câmara fria)"></div>' +
      '<button class="btn" id="aj-ok" data-a="ajRevisar"' + (mud.length ? '' : ' disabled') + '>' + (mud.length ? 'Revisar ' + plural(mud.length, 'ajuste', 'ajustes') : 'Mude a quantidade de algum item') + '</button>' +
      (mud.length ? '<button class="lnk" data-a="ajLimpar" style="align-self:center">Limpar tudo</button>' : '') + '</div>';
    const atualizarLinha = (id) => {
      const m = mudancas(), x = m.find((y) => y.it.id === id), sp = $('[data-ajr="' + id + '"]');
      if (sp) sp.innerHTML = x ? ' → <b style="color:' + (x.dif < 0 ? '#9A3412' : '#1E6B2F') + '">' + S.fmtNum(x.novo) + ' (' + (x.dif > 0 ? '+' : '') + S.fmtNum(x.dif) + ')</b>' : '';
      const bt = $('#aj-ok'); if (bt) { bt.disabled = !m.length; bt.textContent = m.length ? 'Revisar ' + plural(m.length, 'ajuste', 'ajustes') : 'Mude a quantidade de algum item'; }
    };
    return {
      html, semNav: true,
      acoes: {
        ajModo: (bt) => { if (st.modo !== bt.dataset.v) { st.modo = bt.dataset.v; st.v = {}; } atualizar(); },
        ajCat: (bt) => { st.cat = bt.dataset.v; atualizar(); },
        ajMot: (bt) => { st.motivo = bt.dataset.v; atualizar(); },
        ajLimpar: () => { st.v = {}; atualizar(); },
        input: (el) => {
          if (el.dataset && el.dataset.aj) { st.v[el.dataset.aj] = el.value; atualizarLinha(el.dataset.aj); return; }
          if (el.id === 'aj-obs') { st.obs = el.value; return; }
          if (el.id === 'aj-busca') { st.busca = el.value; clearTimeout(st._t); st._t = setTimeout(() => { atualizar(); const x = $('#aj-busca'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 250); }
        },
        ajRevisar: () => {
          const m = mudancas(); if (!m.length) return;
          const neg = m.filter((x) => x.novo < 0);
          modal('<h3>Confirmar ' + plural(m.length, 'ajuste', 'ajustes') + '</h3><p class="dica" style="margin:0">' + esc(loja) + ' · motivo: <b>' + esc(st.motivo) + '</b>' + (st.obs ? ' · ' + esc(st.obs) : '') + '</p>' +
            '<div class="card" style="padding:0;max-height:52vh;overflow:auto">' + m.map((x) => '<div style="display:flex;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line);font-size:14px"><span>' + esc(x.it.nome) + '</span><span style="white-space:nowrap">' + S.fmtNum(x.atual) + ' → <b>' + S.fmtNum(x.novo) + '</b> <span style="color:' + (x.dif < 0 ? '#9A3412' : '#1E6B2F') + '">(' + (x.dif > 0 ? '+' : '') + S.fmtNum(x.dif) + ')</span></span></div>').join('') + '</div>' +
            (neg.length ? '<div class="aviso warn">' + plural(neg.length, 'item fica', 'itens ficam') + ' com saldo negativo.</div>' : '') +
            '<button class="btn" data-m="ok">✓ Lançar os ajustes</button><button class="btn sec2" data-m="nao">Voltar</button>', {
            nao: fecharModal,
            ok: () => {
              const obs = [st.obs.trim(), 'ajuste em lote'].filter(Boolean).join(' · ');
              const movs = m.map((x) => st.modo === 'saldo' ? { itemId: x.it.id, tipo: 'ajuste', qtd: x.novo, motivo: st.motivo, obs } : { itemId: x.it.id, tipo: x.dif > 0 ? 'entrada' : 'saida', qtd: Math.abs(x.dif), motivo: st.motivo, obs });
              const r = S.movimentarVarios(loja, movs), ok = r.filter((y) => y.ok).length;
              fecharModal(); st.v = {}; st.obs = '';
              toast(ok === m.length ? plural(ok, 'ajuste lançado', 'ajustes lançados') + '.' : ok + ' de ' + m.length + ' lançados. Confira os que faltaram.');
              atualizar();
            }
          });
        }
      }
    };
  };
  // ===== Estoque por loja: cada item numa linha, a quantidade de cada loja nas colunas e o total =====
  const SIGLA_LOJA = { 'boa viagem': 'BV', 'casa forte': 'CF', 'caxanga': 'CX', 'piedade': 'PD', 'olinda': 'OL' };
  const siglaLoja = (n) => SIGLA_LOJA[S.norm(n).normalize('NFD').replace(/[̀-ͯ]/g, '')] || String(n).slice(0, 3).toUpperCase();
  VIEWS['estoque-lojas'] = () => {
    if (ui.elBusca == null) ui.elBusca = '';
    if (ui.elCat == null) ui.elCat = '';
    const hojeK = S.diaKey(new Date()), R = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const nq = (v) => { const r = Math.round(v * 1000) / 1000; return String(r).replace('.', ','); };
    const lojas = S.lojas().map((l) => l.nome).map((n) => ({ n, r: S.estoqueRel(n) ? S.estoqueNoDia(n, hojeK, 'fechamento') : null })).filter((x) => x.r);
    const hdr = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Estoque por loja</h1></header>';
    if (!lojas.length) return { html: hdr + '<div class="sec"><div class="vazio">Nenhuma loja com estoque ainda.</div></div>', semNav: true };
    const por = new Map();
    lojas.forEach(({ n, r }) => r.itens.forEach((i) => {
      let x = por.get(i.id); if (!x) { x = { id: i.id, nome: i.nome, grupo: i.grupo, unidade: i.unidade, q: {}, tot: 0, valor: 0 }; por.set(i.id, x); }
      x.q[n] = i.qtd; x.tot += i.qtd; if (i.qtd > 0) x.valor += i.valor;
    }));
    const todos = Array.from(por.values()).sort((a, b) => String(a.grupo).localeCompare(String(b.grupo), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    const cats = Array.from(new Set(todos.map((i) => i.grupo))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    if (ui.elCat && !cats.includes(ui.elCat)) ui.elCat = '';
    const b = S.norm(ui.elBusca);
    const vis = todos.filter((i) => (!ui.elCat || i.grupo === ui.elCat) && (!b || S.norm(i.nome).includes(b)));
    const visIds = new Set(vis.map((i) => i.id));
    const valLoja = lojas.map(({ n, r }) => Math.round(r.itens.reduce((a, i) => a + (visIds.has(i.id) && i.qtd > 0 ? i.valor : 0), 0) * 100) / 100);
    const valTot = Math.round(valLoja.reduce((a, v) => a + v, 0) * 100) / 100;
    const th = 'style="padding:6px 4px;text-align:right;font-size:12px;color:var(--quiet);font-weight:600;white-space:nowrap"';
    const td = (v, neg) => '<td style="padding:6px 4px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums' + (neg ? ';color:var(--r,#B91C1C);font-weight:600' : '') + '">' + v + '</td>';
    let html = hdr + '<div class="sec">' +
      '<label class="card" style="display:flex;align-items:center;gap:10px;padding:0 14px;height:48px"><span style="color:var(--quiet)">' + I.busca + '</span><span class="sr">Buscar item</span>' +
      '<input id="el-busca" type="search" placeholder="Buscar item" value="' + esc(ui.elBusca) + '" style="border:none;outline:none;flex:1;font-size:16px;background:transparent;min-width:0"></label>' +
      '<div class="chips" role="group" aria-label="Categorias"><button class="chip" data-a="elCat" data-v="" aria-pressed="' + (!ui.elCat) + '">Todas</button>' +
      cats.map((c) => '<button class="chip" data-a="elCat" data-v="' + esc(c) + '" aria-pressed="' + (ui.elCat === c) + '">' + esc(c) + '</button>').join('') + '</div>' +
      '<div class="card" id="el-valor" style="padding:14px;display:flex;flex-direction:column;gap:6px"><span class="dica" style="margin:0">Dinheiro em estoque' + (ui.elCat || b ? ' (só os itens filtrados)' : '') + '</span><b style="font-size:22px">' + R(valTot) + '</b>' +
      lojas.map(({ n }, k) => '<span style="display:flex;justify-content:space-between;font-size:14px"><span>' + esc(n) + '</span><b>' + R(valLoja[k]) + '</b></span>').join('') + '</div>' +
      '<p class="dica" style="margin:0">' + lojas.map(({ n }) => '<b>' + siglaLoja(n) + '</b> ' + esc(n)).join(' · ') + '. Quantidade de agora; em vermelho, saldo negativo.</p>';
    if (!vis.length) html += '<div class="vazio">Nada encontrado.</div>';
    else {
      html += '<div class="card" style="padding:0;overflow-x:auto"><table id="el-tab" style="border-collapse:collapse;width:100%;font-size:13px"><thead><tr style="border-bottom:1px solid var(--line,#ddd)"><th style="padding:6px 8px;text-align:left;font-size:12px;color:var(--quiet);position:sticky;left:0;background:var(--card,#fff)">Item</th>' +
        lojas.map(({ n }) => '<th ' + th + ' title="' + esc(n) + '">' + siglaLoja(n) + '</th>').join('') + '<th ' + th + '>Total</th></tr></thead><tbody>';
      let g = null;
      vis.forEach((i) => {
        if (i.grupo !== g) { g = i.grupo; html += '<tr><td colspan="' + (lojas.length + 2) + '" style="padding:10px 8px 4px;font-size:12px;font-weight:700;color:var(--quiet)">' + esc(g) + '</td></tr>'; }
        html += '<tr style="border-top:1px solid var(--line,#eee)"><td style="padding:6px 8px;position:sticky;left:0;background:var(--card,#fff);min-width:120px">' + esc(i.nome) + ' <span class="dica">' + esc(i.unidade) + '</span></td>' +
          lojas.map(({ n }) => i.q[n] == null ? td('<span class="dica">—</span>') : td(nq(i.q[n]), i.q[n] < 0)).join('') + td('<b>' + nq(i.tot) + '</b>', i.tot < 0) + '</tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</div>';
    return {
      html, semNav: true,
      acoes: {
        elCat: (bt) => { ui.elCat = bt.dataset.v; atualizar(); },
        input: (el) => { if (el.id === 'el-busca') { ui.elBusca = el.value; atualizar(); setTimeout(() => { const x = $('#el-busca'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } }, 0); } }
      }
    };
  };

  VIEWS['unidades-lojas'] = () => {
    if (!S.ehAdmin) { setTimeout(() => ir('#/estoque'), 0); return { html: '', semNav: true }; }
    const ds = S.diferencasUnidade(), mz = (S.matriz() || {}).nome;
    ui.unEsc = ui.unEsc || {};
    let html = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Unidades entre as lojas</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Itens que estão com <b>unidade diferente</b> de uma loja para outra (ex.: KG numa, UN na outra). Assim a transferência não acha o item. Escolha a unidade certa e o app deixa igual em todas as lojas.</p>';
    if (!ds.length) html += '<div class="vazio">Tudo igual: todos os itens têm a mesma unidade em todas as lojas.</div>';
    else html += '<button class="btn" data-a="unTodos">Padronizar todos pela ' + (mz ? esc(mz) : 'unidade mais usada') + ' (' + ds.length + ')</button><p class="dica" style="margin:0">O saldo não muda, só a unidade. Se precisar converter (ex.: 1 KG = 10 UN), faça item por item.</p>';
    ds.forEach((d, i) => {
      const esc0 = ui.unEsc[d.id] || d.padrao;
      html += '<div class="card" style="padding:10px 14px;display:flex;flex-direction:column;gap:6px"><div><b>' + esc(d.nome) + '</b> <span class="dica">' + esc(d.grupo || '') + '</span></div>' +
        '<div style="font-size:13px">' + Object.entries(d.lojas).map(([l, v]) => esc(l) + ': <b style="color:' + (v.un === esc0 ? 'var(--green)' : '#B3261E') + '">' + esc(v.un || '—') + '</b> (' + S.fmtNum(v.atual) + ')').join(' · ') + '</div>' +
        '<div class="chips">' + d.unidades.map((u) => '<button class="chip" data-a="unEsc" data-id="' + esc(d.id) + '" data-v="' + esc(u) + '" aria-pressed="' + (u === esc0) + '">' + esc(u) + (u === d.padrao && mz && d.lojas[mz] && d.lojas[mz].un === u ? ' · matriz' : '') + '</button>').join('') + '</div>' +
        '<div class="grid2"><button class="btn peq" data-a="unAplicar" data-i="' + i + '">Deixar tudo em ' + esc(esc0) + '</button><button class="btn sec2 peq" data-a="unConv" data-i="' + i + '">Converter saldo…</button></div></div>';
    });
    html += '</div>';
    return { html, semNav: true, acoes: {
      unEsc: (b) => { ui.unEsc[b.dataset.id] = b.dataset.v; atualizar(); },
      unAplicar: (b) => { const d = ds[Number(b.dataset.i)], u = ui.unEsc[d.id] || d.padrao; const n = S.padronizarUnidade(d.id, u); toast(d.nome + ': ' + u + ' em ' + plural(n, 'loja ajustada', 'lojas ajustadas') + '.'); atualizar(); },
      unConv: (b) => {
        const d = ds[Number(b.dataset.i)], u = ui.unEsc[d.id] || d.padrao, outras = d.unidades.filter((x) => x !== u);
        modal('<h3>Converter ' + esc(d.nome) + '</h3><p class="dica" style="margin:0">Quanto vale 1 unidade antiga em ' + esc(u) + '? O saldo das lojas que estão diferentes é multiplicado por esse número.</p>' +
          outras.map((o) => '<div class="campo"><label class="lbl">1 ' + esc(o) + ' = quantos ' + esc(u) + '?</label><input class="inp" data-fat="' + esc(o) + '" inputmode="decimal" value="1"></div>').join('') +
          '<button class="btn" data-m="ok">Converter e padronizar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          ok: (bb, m) => { const f = {}; m.querySelectorAll('[data-fat]').forEach((el) => { f[el.dataset.fat] = Number(String(el.value).replace(',', '.')) || 1; }); fecharModal(); const n = S.padronizarUnidade(d.id, u, f); toast(d.nome + ': convertido em ' + plural(n, 'loja', 'lojas') + '.'); atualizar(); }
        });
      },
      unTodos: () => modal('<h3>Padronizar ' + plural(ds.length, 'item', 'itens') + '?</h3><p>Cada item fica com a unidade ' + (mz ? 'de ' + esc(mz) : 'mais usada') + ' em todas as lojas (ou a que você escolheu na lista). O saldo não muda.</p><button class="btn" data-m="sim">Padronizar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
        nao: fecharModal, sim: () => { fecharModal(); let n = 0; ds.forEach((d) => { n += S.padronizarUnidade(d.id, ui.unEsc[d.id] || d.padrao); }); toast('Pronto: ' + plural(n, 'ajuste', 'ajustes') + '.'); atualizar(); } })
    } };
  };
  VIEWS.contagens = (rt) => {
    if (!S.ehAdmin) { setTimeout(() => ir('#/estoque'), 0); return { html: '', semNav: true }; }
    if (rt && rt.arg === 'contar' && ui.cdLoja) { if (S.contagemDoDia(ui.cdLoja)) { setTimeout(() => ir('#/contagens'), 0); return { html: '', semNav: true }; } return viewContagemDia(ui.cdLoja); }
    const lojas = S.lojas().map((l) => l.nome).filter((n) => S.estoqueRel(n) && S.lojaFazContagem(n));
    if (!ui.cdLoja || !lojas.includes(ui.cdLoja)) ui.cdLoja = lojas.includes(S.minhaLoja()) ? S.minhaLoja() : lojas[0] || '';
    const doc = S.estoqueRel(ui.cdLoja), cs = Object.entries((doc && doc.contagensDia) || {})
      .concat([].concat(...Object.entries((doc && doc.contagensPessoa) || {}).map(([d, porUid]) => Object.values(porUid).map((c) => [d, Object.assign({ pessoal: true }, c)]))))
      .sort((a, b) => b[0].localeCompare(a[0]) || String(b[1].em || '').localeCompare(String(a[1].em || '')));
    const hoje = S.diaKey(new Date()), feitaHoje = !!S.contagemDoDia(ui.cdLoja), itensCd = feitaHoje ? [] : S.itensContagemDia(ui.cdLoja);
    ui.cdVal = ui.cdVal || {};
    let campos = '', gCd = null;
    itensCd.forEach((it) => {
      if (it.grupo !== gCd) { gCd = it.grupo; campos += '<div class="dica" style="margin:4px 0 0;font-weight:700">' + esc(gCd) + '</div>'; }
      campos += '<label class="card linha" style="padding:10px 10px 10px 14px"><span class="tx"><span class="t1">' + esc(it.nome) + '</span><span class="t2">em ' + esc(String(it.unidade || 'un').toLowerCase()) + '</span></span>' +
        '<input class="inp" data-cd="' + esc(it.id) + '" inputmode="decimal" autocomplete="off" placeholder="Qtd" value="' + esc(ui.cdVal[it.id] != null ? ui.cdVal[it.id] : '') + '" style="width:96px;height:46px;text-align:center;font-size:18px;font-weight:700" aria-label="Quantidade de ' + esc(it.nome) + '"></label>';
    });
    if (itensCd.length) campos += '<button class="btn" data-a="cdSalvarAdm">Confirmar contagem</button>';
    let html = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Contagem do dia</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Só em ' + esc((S.cfgContagem().lojas || []).join(', ') || 'todas as lojas') + '. Todo dia o primeiro responsável que entrar no app conta às cegas 3 porções e 2 bebidas sorteadas e libera o app para todos. ' + (S.contagemPessoalAtiva() ? 'Além disso, <b>cada responsável</b> conta 3 itens sorteados só para ele antes de usar o app. ' : '') + 'O saldo é ajustado para o contado.</p>' +
      '<div class="chips">' + lojas.map((n) => '<button class="chip" data-a="cdL" data-v="' + esc(n) + '" aria-pressed="' + (n === ui.cdLoja) + '">' + esc(n) + (S.contagemDoDia(n) ? ' ✓' : '') + '</button>').join('') + '</div>' +
      (!feitaHoje && ui.cdLoja ? '<div class="aviso warn">Hoje ainda não foi feita em ' + esc(ui.cdLoja) + '. Conte estes itens e digite quanto tem de cada um:</div>' + campos : '');
    cs.forEach(([dia, c]) => {
      const difs = c.itens.filter((x) => x.dif), val = c.itens.reduce((a, x) => a + (x.dif || 0) * (x.custo || 0), 0);
      html += '<div class="card" style="padding:10px 14px;display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + S.fmtData(S.deKey(dia)) + (dia === hoje ? ' · hoje' : '') + '</b><span class="dica" style="margin:0">' + esc(c.por || '') + (c.pessoal ? ' · individual' : '') + ' · ' + S.fmtHora(new Date(c.em)) + '</span></div>' +
        c.itens.map((x) => '<div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>' + esc(x.nome) + '</span><span style="white-space:nowrap">sistema ' + S.fmtNum(x.sistema) + ' · contou <b>' + S.fmtNum(x.contado) + '</b>' +
          (x.dif ? ' · <b style="color:' + (x.dif < 0 ? '#B3261E' : '#1D4ED8') + '">' + (x.dif > 0 ? '+' : '−') + S.fmtNum(Math.abs(x.dif)) + '</b>' : ' · <b style="color:var(--green)">✓</b>') + '</span></div>').join('') +
        '<span class="dica" style="margin:0">' + (difs.length ? plural(difs.length, 'item com diferença', 'itens com diferença') + (val ? ' · ' + (val < 0 ? '−' : '+') + 'R$ ' + Math.abs(val).toFixed(2).replace('.', ',') : '') : 'Tudo bateu') + '</span></div>';
    });
    if (!cs.length) html += '<div class="vazio">Nenhuma contagem ainda nesta loja.</div>';
    html += '</div>';
    return { html, semNav: true, acoes: { cdL: (b) => { ui.cdLoja = b.dataset.v; ui.cdVal = {}; atualizar(); },
      input: (el) => { if (el.dataset.cd) ui.cdVal[el.dataset.cd] = el.value; },
      cdSalvarAdm: () => {
        const loja = ui.cdLoja, vals = {}, falta = [];
        itensCd.forEach((it) => { const v = String(ui.cdVal[it.id] == null ? '' : ui.cdVal[it.id]).trim().replace(',', '.'); if (v === '' || isNaN(Number(v)) || Number(v) < 0) falta.push(it.nome); else vals[it.id] = Number(v); });
        if (falta.length) { toast('Falta contar: ' + falta.join(', ')); return; }
        modal('<h3>Confirmar a contagem?</h3><p>' + itensCd.map((it) => esc(it.nome) + ': <b>' + S.fmtNum(vals[it.id]) + ' ' + esc(String(it.unidade || 'un').toLowerCase()) + '</b>').join('<br>') + '</p><p class="dica">Depois de confirmar não dá para mudar.</p><button class="btn" data-m="sim">Confirmar</button><button class="btn sec2" data-m="nao">Voltar</button>', {
          nao: fecharModal,
          sim: () => { S.registrarContagemDiaria(loja, vals, false); ui.cdVal = {}; fecharModal(); toast('Contagem registrada. Bom trabalho!'); atualizar(); }
        });
      } } };
  };
  function lojaBarHtml() {
    const ls = S.lojas(); if (ls.length < 2) return '';
    const atual = S.minhaLoja();
    const ok = S.lojasPermitidas();
    return '<div class="lojabar">' + I.nav.inicio + (ok.length > 1
      ? '<label for="loja-ativa">Loja</label><select id="loja-ativa" class="inp" aria-label="Loja que você está vendo">' + ls.filter((l) => ok.some((n) => S.norm(n) === S.norm(l.nome))).map((l) => '<option' + (S.norm(l.nome) === S.norm(atual) ? ' selected' : '') + '>' + esc(l.nome) + '</option>').join('') + '</select>'
      : '<span>Loja <b>' + esc(atual) + '</b></span>') + '</div>';
  }
  function avisoHtml() {
    return S.aviso ? '<div class="sec" style="padding-top:12px"><div class="aviso warn" role="alert" style="display:flex;gap:8px;align-items:center"><span style="flex:1">' + esc(S.aviso) + '</span><button class="lnk" style="min-height:0;padding:0" data-a="fecharAviso">Fechar</button></div></div>' : '';
  }
  function navHtml(aba) {
    const it = [['inicio', 'Início'], ['produtos', 'Produtos'], ['transf', 'Transferir'], ['req', 'Requisição'], ['estoque', 'Estoque'], ['pedidos', 'Pedidos'], ['cotacoes', 'Cotação'], ['relatorio', 'Relatório'], ['ajustes', 'Ajustes']];
    for (let k = it.length - 1; k >= 0; k--) { const a = AREA_TELA[it[k][0]]; if ((a && !S.temAcesso(a)) || (it[k][0] === 'cotacoes' && !S.podeCotar())) it.splice(k, 1); }
    return '<div class="nav-in" style="grid-template-columns:repeat(' + it.length + ',1fr)">' + it.map(([k, t]) =>
      '<a href="#/' + k + '"' + (k === aba ? ' aria-current="page"' : '') + '>' + I.nav[k] + t + '</a>').join('') + '</div>';
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#/"]');
    if (link) { e.preventDefault(); fecharModal(); ir(link.getAttribute('href')); return; }
    if (e.target.closest('.modal-fundo')) return;
    const b = e.target.closest('[data-a]');
    if (b && b.dataset.a === 'fecharAviso') { S.limparAviso(); atualizar(); return; }
    if (b && acoes[b.dataset.a]) { e.preventDefault(); acoes[b.dataset.a](b, e); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.closest('.modal-fundo')) return;
    if (acoes.input) acoes.input(e.target, e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.closest('.modal-fundo') || !acoes.enter || e.target.tagName !== 'INPUT') return;
    e.preventDefault(); acoes.enter(e.target, e);
  });
  document.addEventListener('change', (e) => {
    if (e.target.closest('.modal-fundo')) { if (modalAcoes.change) modalAcoes.change(e.target, e); return; }
    if (e.target.id === 'loja-ativa') { if (S.escolherLoja(e.target.value)) { ui.transfLoja = null; ui.reqFiltro = ''; ui.nfLoja = ''; ui.pedLoja = ''; ui.reqLoja = null; toast('Vendo a loja ' + e.target.value + '.'); render(); } return; }
    if (e.target.dataset.tam && acoes[e.target.dataset.tam]) { acoes[e.target.dataset.tam]({ dataset: { v: e.target.value } }); return; }
    if (acoes.change) acoes.change(e.target, e);
  });

  // ================= INÍCIO =================
  VIEWS.inicio = () => {
    const cfg = S.config(), hoje = S.diaKey(new Date());
    const tot = S.totais(S.doDia(hoje));
    const vencem = S.vencemHoje();
    const mais = S.maisUsados();
    const agora = new Date();
    const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const dataTxt = dias[agora.getDay()] + ', ' + agora.getDate() + ' de ' + meses[agora.getMonth()];
    const semBackup = S.ehAdmin && backupVencido();
    const tam = cfg.ajustes.tamanhoPadrao.replace('x', '×');
    let html = '<header class="hdr">' + (window.EMBLEMA_MATUTA ? '<img class="emblema-mini" alt="Pizzaria Matuta" src="' + window.EMBLEMA_MATUTA + '">' : '') + '<h1><span class="sup">' + (S.perfil ? 'Olá, ' + esc(S.perfil.nome) + ' · ' : '') + esc(dataTxt) + '</span>Etiquetas</h1>' +
      (S.perfil ? '<button class="btn sec2 peq" style="width:auto;padding:0 14px;flex:none;gap:6px" data-a="sairTopo" aria-label="Sair da conta de ' + esc(S.perfil.nome) + '">' + I.sair + 'Sair</button>' : '') + '</header><div class="sec">';
    if (!S.podeSalvar) html += '<div class="aviso warn" role="alert">Este navegador não está deixando o app salvar os dados. O que você fizer agora some ao fechar. Abra o app pelo link em uma aba normal do navegador.</div>';
    const antigos = S.modo === 'nuvem' && S.ehAdmin && typeof FirebaseSync !== 'undefined' ? S.dadosLocaisAntigos() : null;
    if (antigos) html += '<div class="aviso info" style="display:flex;flex-direction:column;gap:10px"><span>Este celular tem dados guardados de antes da sincronização: <b>' + plural(antigos.produtos, 'produto', 'produtos') + '</b> e <b>' + plural(antigos.lancamentos, 'lançamento', 'lançamentos') + '</b>. Quer enviar para a nuvem da cozinha?</span><span style="display:flex;gap:8px"><button class="btn peq" style="width:auto;padding:0 14px" data-a="migrar">Enviar</button><button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="naoMigrar">Não, deixar para lá</button></span></div>';
    if (S.modo === 'nuvem' && !S.produtos().length && !antigos && !S.ehAdmin) html += '<div class="aviso info">Ainda não há produtos cadastrados. Peça a um administrador para cadastrar.</div>';
    if (S.modo === 'nuvem' && !S.produtos().length && !antigos && S.ehAdmin) html += '<div class="aviso info">Ainda não há produtos. <a href="#/produto/novo">Cadastrar o primeiro</a> ou <button class="lnk" style="min-height:0;padding:0 4px" data-a="exemplos">usar produtos de exemplo</button>.</div>';
    if (cfg.exemplo && S.ehAdmin) html += '<div class="aviso info">Estes são <b>produtos de exemplo</b>, com prazos fictícios. <button class="lnk" style="min-height:0;padding:0 4px" data-a="limpar">Começar do zero</button></div>';
    if (window.__pwa && window.__pwa.podeInstalar()) html += '<div class="aviso ok" style="display:flex;gap:10px;align-items:center"><span style="flex:1">Instale o app na tela inicial para abrir como um aplicativo, mesmo sem internet.</span><button class="btn peq" style="width:auto;padding:0 16px;flex:none" data-a="instalar">Instalar</button></div>';
    if (ehIphone() && !localStorage.getItem('permVista')) html += '<a class="aviso info" href="#/permissoes" style="display:block;text-decoration:none;color:inherit">🔐 <b>Primeira vez no iPhone?</b> Toque aqui para liberar câmera e ver como imprimir.</a>';
    else if (window.__pwa && window.__pwa.dicaIos()) html += '<div class="aviso info">Para instalar no iPhone: toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</div>';
    if (semBackup) html += '<div class="aviso warn" style="display:flex;gap:10px;align-items:center"><span style="flex:1">' + (cfg.ultimoBackup ? 'Hora do backup: o último foi em ' + S.fmtData(new Date(cfg.ultimoBackup)) + '.' : 'Você ainda não salvou um backup fora do celular.') + '</span><button class="btn peq" style="width:auto;padding:0 14px;flex:none" data-a="backupAgora">Salvar agora</button></div>';
    html += '<a class="card linha" href="#/ajustes" style="text-decoration:none;color:inherit;background:var(--green-bg);border-color:transparent"><span style="color:var(--green)">' + I.impressora + '</span><span class="tx"><span class="t1" style="color:var(--green-d)">' + esc(cfg.ajustes.impressora || 'Impressão por PDF') + '</span><span class="t2" style="color:var(--green-t)">Etiqueta padrão ' + tam + ' mm</span></span>' + I.seta + '</a>';
    { const ent = S.pedidos().filter((p) => p.dia === hoje), rec = ent.filter((p) => p.status === 'recebido' || p.status === 'problema').length;
      html += '<a class="card linha" href="#/pedidos" style="text-decoration:none;color:inherit"><span style="color:var(--green)">' + I.nav.pedidos + '</span><span class="tx"><span class="t1">Pedidos da semana</span><span class="t2">' +
        (ent.length ? 'Entregas de hoje: ' + rec + ' de ' + ent.length + ' recebidas' : 'Nenhuma entrega marcada para hoje') + '</span></span>' + I.seta + '</a>'; }
    { const de = S.estoqueRel(S.minhaLoja()), aberto = de && de.inventario && de.inventario.base === 'produtos';
      html += '<a class="card linha" href="#/inventario" style="text-decoration:none;color:inherit"><span style="color:var(--green)">' + I.nav.estoque + '</span><span class="tx"><span class="t1">Inventário</span><span class="t2">' +
        (aberto ? 'Em andamento · ' + Object.keys(de.inventario.contas || {}).length + ' de ' + S.produtos().length + ' produtos contados' : 'Completo, por grupo ou por item') + '</span></span>' + I.seta + '</a>'; }
    html += '<div class="grid3">' +
      '<div class="stat"><b>' + tot.etiquetas + '</b><span>impressas hoje</span></div>' +
      '<button class="stat' + (vencem.length ? ' alerta' : '') + '" style="text-align:left" data-a="vencem"><b>' + vencem.length + '</b><span>vencem hoje</span></button>' +
      '<a class="stat" href="#/produtos" style="text-decoration:none;color:inherit"><b>' + S.produtos().length + '</b><span>produtos</span></a></div></div>';
    html += '<div class="sec-t"><h2>Mais usados</h2><a href="#/produtos" style="font-size:14px;font-weight:600;text-decoration:none">Ver todos</a></div><div class="sec"><div class="lst">';
    if (!mais.length) html += '<div class="vazio">Cadastre produtos em <a href="#/produtos">Produtos</a> e marque os mais usados.</div>';
    mais.forEach((p) => {
      const k = ['r', 'c', 'a'].find((x) => p.dias[x] > 0);
      html += '<a class="lst-item" href="#/nova?p=' + p.id + '">' + ava(p) + '<span class="tx" style="flex:1;display:flex;flex-direction:column"><span style="font-size:15px;font-weight:600">' + esc(p.nome) + '</span><span class="dica">' + S.CONS[k].nome + ' · ' + plural(p.dias[k], 'dia', 'dias') + '</span></span>' + I.seta + '</a>';
    });
    html += '</div><a class="btn" href="#/nova" style="margin-top:6px">' + I.mais + 'Nova etiqueta</a></div>';
    return {
      html,
      acoes: {
        sairTopo: () => acoesConta.sair(),
        migrar: async (b) => {
          const a2 = S.dadosLocaisAntigos(); if (!a2) return;
          b.disabled = true; b.textContent = 'Enviando…';
          const r = await S.importar(a2.json, (f, t) => { if (f % 10 === 0) toast('Enviando… ' + Math.round(f / t * 100) + '%'); });
          if (r.ok) { S.marcarMigrado(); toast('Pronto: ' + r.produtos + ' produtos e ' + r.lancamentos + ' lançamentos enviados.'); } else toast(r.erro);
          atualizar();
        },
        naoMigrar: () => { S.marcarMigrado(); atualizar(); },
        exemplos: async () => { await S.carregarExemplos(); toast('Produtos de exemplo adicionados.'); atualizar(); },
        backupAgora: (b) => fazerBackup(b),
        instalar: async () => { const ok = await window.__pwa.instalar(); if (ok) toast('App instalado.'); atualizar(); },
        limpar: () => modal('<h3>Começar do zero?</h3><p>Os produtos e lançamentos de exemplo serão apagados. Seus ajustes ficam.</p><button class="btn perigo" data-m="sim">Apagar exemplos</button><button class="btn sec2" data-m="nao">Voltar</button>',
          { sim: async (b) => { b.disabled = true; b.textContent = 'Apagando…'; await S.limparExemplo(); fecharModal(); toast('Pronto. Cadastre seu primeiro produto.'); ir('#/produto/novo'); }, nao: fecharModal }),
        vencem: () => {
          const v = S.vencemHoje();
          modal('<h3>Vencem hoje</h3>' + (v.length ? '<div class="lst">' + v.map((l) =>
            '<div class="card linha"><span class="tx"><span class="t1">' + esc(l.produtoNome) + '</span><span class="t2">Lote ' + esc(l.lote) + ' · vence ' + S.fmtHora(new Date(l.validade)) + ' · ' + S.CONS[l.cons].nome + '</span></span><b>' + S.fmtNum(l.qtdProd) + ' ' + esc(l.unidade) + '</b></div>').join('') + '</div>'
            : '<p>Nenhuma etiqueta vence hoje.</p>') + '<button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal });
        }
      }
    };
  };


  // ================= TRANSFERÊNCIAS (leitura de códigos) =================
  // Leitor pela câmera (BarcodeDetector do Chrome/Android). Lê QR das etiquetas e códigos de barras de insumos.
  const Leitor = (() => {
    const FORMATOS = ['qr_code', 'ean_13', 'ean_8', 'code_128', 'upc_a', 'upc_e', 'code_39', 'itf', 'codabar', 'data_matrix'];
    let ctxAudio = null;
    function bip(ok) {
      try {
        ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
        const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
        o.frequency.value = ok ? 1250 : 300; g.gain.value = 0.15;
        o.connect(g); g.connect(ctxAudio.destination); o.start(); o.stop(ctxAudio.currentTime + (ok ? 0.09 : 0.25));
      } catch (e) { /* sem som */ }
      try { if (navigator.vibrate) navigator.vibrate(ok ? 60 : [80, 60, 80]); } catch (e) { /* ok */ }
    }
    const disponivel = () => 'BarcodeDetector' in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    // aoLer(texto) deve devolver uma mensagem curta (ou {erro}) para mostrar embaixo do vídeo.
    async function abrir(titulo, aoLer) {
      if (!disponivel()) {
        modal('<h3>Câmera</h3><p>Este navegador não lê códigos pela câmera. Use o <b>app Android</b> ou o <b>Chrome</b> no celular Android, ou digite o código / use um leitor de código de barras USB ou Bluetooth no campo da tela.</p><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal });
        return;
      }
      let stream = null, parar = false, ultimo = '', ultimoEm = 0, timer = null;
      const fim = () => { parar = true; clearTimeout(timer); if (stream) stream.getTracks().forEach((t) => t.stop()); };
      modal('<h3>' + esc(titulo) + '</h3><div class="leitor"><video id="lt-video" playsinline muted autoplay></video><div class="leitor-mira" aria-hidden="true"></div></div>' +
        '<p class="dica" id="lt-msg" role="status" style="min-height:40px;margin:8px 0 0">Aponte para o QR da etiqueta ou o código de barras.</p>' +
        '<button class="btn" data-m="ok">Concluir leitura</button>', { ok: fecharModal, _aoFechar: fim });
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (e) {
        const m = $('#lt-msg'); if (m) m.innerHTML = '<b style="color:#B3261E">Não consegui abrir a câmera.</b> Permita o uso da câmera para este app e tente de novo.';
        return;
      }
      if (parar) { fim(); return; }
      const video = $('#lt-video'); if (!video) { fim(); return; }
      video.srcObject = stream;
      try { await video.play(); } catch (e) { /* autoplay */ }
      { const tr = stream.getVideoTracks()[0]; if (flashPreferido() && await ligarFlash(tr, true)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec2 peq'; b.style.cssText = 'width:auto;padding:0 12px;margin-top:6px'; let on = true; b.textContent = '⚡ Flash ligado';
        b.onclick = async () => { on = !on; try { localStorage.setItem('camFlash', on ? '1' : '0'); } catch (e) { /* ok */ } await ligarFlash(tr, on); b.textContent = on ? '⚡ Flash ligado' : '⚡ Flash desligado'; }; const mm = $('#lt-msg'); if (mm) mm.after(b); } }
      let det;
      try { const sup = await BarcodeDetector.getSupportedFormats(); det = new BarcodeDetector({ formats: FORMATOS.filter((f) => sup.includes(f)) }); }
      catch (e) { det = new BarcodeDetector(); }
      const loop = async () => {
        if (parar) return;
        try {
          if (video.readyState >= 2) {
            const r = await det.detect(video);
            if (r.length) {
              const txt = r[0].rawValue;
              // o mesmo código parado na frente da câmera conta uma vez; se sair do quadro e voltar (outra embalagem igual), conta de novo
              const continuo = txt === ultimo && Date.now() - ultimoEm < 1200;
              ultimoEm = Date.now();
              if (txt && !continuo) {
                ultimo = txt;
                const res = await aoLer(txt);
                const erro = res && res.erro;
                bip(!erro);
                const m = $('#lt-msg'); if (m) m.innerHTML = erro ? '<b style="color:#B3261E">' + esc(res.erro) + '</b>' : '<b style="color:var(--green)">✓ ' + esc((res && res.ok) || txt) + '</b>';
              }
            }
          }
        } catch (e) { /* quadro ruim, segue */ }
        timer = setTimeout(loop, 180);
      };
      loop();
    }
    return { abrir, disponivel, bip };
  })();

  const STATUS_T = { separando: ['Em separação', 'warn'], enviada: ['A caminho', 'info'], recebida: ['Recebida', 'ok'], divergente: ['Recebida com diferença', 'warn'] };
  const qtdItem = (i) => i.qtd || 0;
  function descrItem(i) {
    if (i.tipo === 'etiqueta') return 'Lote ' + i.lote + ' · val. ' + S.fmtData(new Date(i.validade), true) + (i.porcoesPorEtq ? ' · ' + plural(i.porcoesPorEtq, 'porção', 'porções') + '/etiq.' : '');
    if (i.tipo === 'insumo') return 'Insumo · código ' + i.codigo;
    if (i.tipo === 'lista') return (i.escrito ? 'Escrito à mão' : 'Da lista') + (i.codigo ? ' · código ' + i.codigo : '') + ' · ' + S.fmtNum(i.qtd || 0) + ' ' + String(i.unidade || 'un').toLowerCase();
    return 'Item avulso' + (i.codigo ? ' · código ' + i.codigo : '');
  }
  const unItem = (i, n) => i.tipo === 'etiqueta' ? plural(n, 'etiqueta', 'etiquetas') : i.tipo === 'lista' ? S.fmtNum(n) + ' ' + String(i.unidade || 'un').toLowerCase() : n + ' un';
  // Soma uma leitura na transferência (separação). Devolve mensagem para o leitor.
  // A mesma leitura serve para transferências e para requisições/retiradas (modo 'leitura').
  const obterAlvo = (t) => (t.modo === 'leitura' ? S.requisicao(t.id) : S.transferencia(t.id)) || t;
  const salvarAlvo = (t) => (t.modo === 'leitura' ? S.salvarReq(t) : S.salvarTransf(t));
  // Separação sem bipar: a linha k da lista vira um item 'lista' com chave Q:<produto>:<k> (a mesma do "usar a lista")
  const chaveSep = (p, k) => 'Q:' + (p.produtoId || S.norm(p.nome)) + ':' + k;
  const bipOutros = (t, p, k) => p.produtoId ? t.itens.filter((i) => i.produtoId === p.produtoId && i.chave !== chaveSep(p, k) && !/^Q:/.test(i.chave)).reduce((a, i) => a + qtdItem(i) * (i.tipo === 'etiqueta' ? 1 : 1), 0) : 0;
  const sepQtd = (t, p, k) => { const it = t.itens.find((i) => i.chave === chaveSep(p, k)); return (it ? qtdItem(it) : 0) + bipOutros(t, p, k); };
  function setSepQ(t, p, k, q) {
    const ch = chaveSep(p, k), it = t.itens.find((i) => i.chave === ch);
    if (!(q > 0)) { t.itens = t.itens.filter((i) => i.chave !== ch); return; }
    if (it) it.qtd = q; else t.itens.push({ chave: ch, tipo: 'lista', produtoId: p.produtoId || '', produtoNome: p.nome, qtd: q, unidade: p.unidade || 'un', codigo: p.codigo || '', lidoEm: new Date().toISOString() });
  }
  function escolherProdutoSep(t) {
    const lista = (q) => { const b = S.norm(q); const ps = S.produtos().filter((x) => !b || S.norm(x.nome).includes(b) || S.norm(x.categoria).includes(b)).slice(0, 80);
      return ps.length ? ps.map((x) => '<button class="lst-item" data-m="pick" data-id="' + x.id + '"><span style="flex:1;display:flex;flex-direction:column;text-align:left"><span style="font-weight:600">' + esc(x.nome) + '</span><span class="dica">' + esc(x.categoria || '') + '</span></span></button>').join('') : '<div class="vazio">Nenhum produto.</div>'; };
    modal('<h3>Adicionar sem bipar</h3><input id="m-busca" class="inp" type="search" placeholder="Buscar produto ou categoria"><div class="picker-lista" id="m-lista">' + lista('') + '</div><button class="btn sec2" data-m="fechar">Fechar</button>', {
      input: (el, m) => { if (el.id === 'm-busca') $('#m-lista', m).innerHTML = lista(el.value); },
      pick: (b) => {
        const x = S.produto(b.dataset.id); if (!x) return;
        const un = unidadeDoProduto(x), ch = 'M:' + x.id + ':' + un, it = t.itens.find((i) => i.chave === ch);
        pedirQtd(x.nome, 'Quanto vai (' + esc(un) + ')?', it ? it.qtd : 1, /kg|^l$|lt/i.test(un) ? 0.5 : 1, (v) => {
          if (it) { if (v > 0) it.qtd = v; else t.itens = t.itens.filter((i) => i !== it); }
          else if (v > 0) t.itens.push({ chave: ch, tipo: 'lista', produtoId: x.id, produtoNome: x.nome, qtd: v, unidade: un, codigo: (x.codigos || [])[0] || '', lidoEm: new Date().toISOString() });
          S.salvarTransf(t); atualizar(); toast(x.nome + ': ' + S.fmtNum(v) + ' ' + un);
        });
      },
      fechar: fecharModal
    });
  }
  async function lerNaSeparacao(t, txt) {
    const r = await S.interpretarCodigo(txt);
    if (r.tipo === 'erro') return { erro: r.msg };
    if (r.tipo === 'desconhecido') { codigoDesconhecido(t, r.codigo); return { erro: 'Código ' + r.codigo + ' não cadastrado' }; }
    const t2 = obterAlvo(t);
    let it = t2.itens.find((x) => x.chave === r.chave);
    if (it) it.qtd += 1;
    else { it = Object.assign({ chave: r.chave, qtd: 1, lidoEm: new Date().toISOString() }, r.item); t2.itens.push(it); }
    salvarAlvo(t2); atualizar();
    return { ok: it.produtoNome + ' · ' + unItem(it, it.qtd) };
  }
  // Conferência no destino: compara com o que foi enviado.
  async function lerNaConferencia(t, txt) {
    const r = await S.interpretarCodigo(txt);
    const t2 = S.transferencia(t.id) || t;
    t2.recebidos = t2.recebidos || {}; t2.extras = t2.extras || [];
    if (r.tipo === 'erro') return { erro: r.msg };
    const chave = r.tipo === 'desconhecido' ? 'X:' + r.codigo : r.chave;
    const esperado = t2.itens.find((x) => x.chave === chave);
    if (esperado) {
      t2.recebidos[chave] = (t2.recebidos[chave] || 0) + 1;
      S.salvarTransf(t2); atualizar();
      const rec = t2.recebidos[chave], env = qtdItem(esperado);
      return rec > env ? { erro: esperado.produtoNome + ': ' + rec + ' de ' + env + ' (sobrando)' } : { ok: esperado.produtoNome + ': ' + rec + ' de ' + env };
    }
    let ex = t2.extras.find((x) => x.chave === chave);
    if (ex) ex.qtd += 1;
    else { ex = Object.assign({ chave, qtd: 1 }, r.item || { tipo: 'avulso', produtoNome: 'Código ' + r.codigo, codigo: r.codigo }); t2.extras.push(ex); }
    S.salvarTransf(t2); atualizar();
    return { erro: (ex.produtoNome || 'Item') + ' não estava na transferência' };
  }
  // Descobre o produto pelo código de barras em bases públicas (Open Food Facts / Open Products Facts)
  const cacheCod = {};
  async function consultarCodigo(codigo) {
    const c = String(codigo || '').replace(/\D/g, ''); if (c.length < 8) return null;
    if (cacheCod[c] !== undefined) return cacheCod[c];
    const bases = ['https://world.openfoodfacts.org', 'https://world.openproductsfacts.org'];
    for (const b of bases) {
      try {
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 5000);
        const r = await fetch(b + '/api/v2/product/' + c + '.json?fields=product_name,product_name_pt,generic_name,brands,quantity', { signal: ctl.signal }); clearTimeout(tm);
        if (!r.ok) continue;
        const j = await r.json(), p = j && j.product;
        const nome = p && (p.product_name_pt || p.product_name || p.generic_name);
        if (j.status === 1 && nome) { cacheCod[c] = { nome: String(nome).trim(), marca: String(p.brands || '').split(',')[0].trim(), qtd: String(p.quantity || '').trim() }; return cacheCod[c]; }
      } catch (e) { /* sem internet ou base fora do ar */ }
    }
    cacheCod[c] = null; return null;
  }
  // produto do sistema mais parecido com o nome encontrado
  function produtoParecido(nome) {
    const tk = (x) => S.norm(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((w) => w.length > 1);
    const alvo = tk(nome); if (!alvo.length) return null;
    let melhor = null, nota = 0;
    S.produtos().forEach((p) => { const t = tk(p.nome); const k = t.filter((w) => alvo.includes(w) || alvo.some((a) => a.startsWith(w) && w.length >= 4)).length / t.length; if (k > nota) { nota = k; melhor = p; } });
    return nota >= 0.5 ? melhor : null;
  }
  function codigoDesconhecido(t, codigo) {
    const prods = S.produtos().slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const tela = (achado, sugerido, buscando) => modal('<h3>Código novo</h3><p>O código <b>' + esc(codigo) + '</b> ainda não está em nenhum produto.</p>' +
      (buscando ? '<div class="aviso info" style="margin:0">Procurando o produto pelo código de barras…</div>'
        : achado ? '<div class="aviso ok" style="margin:0">Pelo código, é: <b>' + esc(achado.nome) + '</b>' + (achado.marca ? ' · ' + esc(achado.marca) : '') + (achado.qtd ? ' · ' + esc(achado.qtd) : '') + '</div>'
        : '<div class="dica" style="margin:0">Não achei esse código nas bases públicas. Escolha o produto abaixo.</div>') +
      '<label class="lbl" for="cd-prod" style="margin:0">A qual produto ele pertence?</label><select id="cd-prod" class="inp"><option value="">Escolha o produto…</option>' + prods.map((p) => '<option value="' + p.id + '"' + (sugerido && sugerido.id === p.id ? ' selected' : '') + '>' + esc(p.nome) + '</option>').join('') + '</select>' +
      (sugerido ? '<span class="dica" style="margin:0">Sugestão pelo nome: <b>' + esc(sugerido.nome) + '</b>. Confira antes de guardar.</span>' : '') +
      '<button class="btn" data-m="vincular">Guardar código e adicionar</button>' +
      (achado && S.ehAdmin ? '<button class="btn sec2" data-m="novo">Cadastrar como produto novo: ' + esc(achado.nome.slice(0, 40)) + '</button>' : '') +
      (t ? '<button class="btn sec2" data-m="avulso">Adicionar sem cadastrar</button>' : '') + '<button class="lnk" data-m="nao">' + (t ? 'Ignorar' : 'Fechar') + '</button>', {
      vincular: (b, m) => {
        const p = S.produto($('#cd-prod', m).value); if (!p) { toast('Escolha o produto.'); return; }
        const res = S.adicionarCodigo(p.id, codigo);
        if (!res.ok) { toast(res.erro); return; }
        fecharModal(); if (!t) { toast('Código guardado em ' + p.nome + '.'); atualizar(); return; } lerNaSeparacao(t, codigo).then(() => toast('Código guardado em ' + p.nome + '.'));
      },
      novo: () => {
        const nome = achado.nome.slice(0, 40);
        const cat = S.categorias().find((c) => S.norm(c) === S.norm('A classificar')) || S.categorias()[0];
        const res = S.salvarProduto({ nome, categoria: cat, dias: { r: 0, c: 0, a: 1 }, alergenicos: [], maisUsados: false, codigos: [String(codigo)], semEtiqueta: true });
        if (!res.ok) { toast(Object.values(res.erros)[0]); return; }
        fecharModal(); if (!t) { toast('Produto ' + nome + ' cadastrado com o código.'); atualizar(); return; } lerNaSeparacao(t, codigo).then(() => toast('Produto ' + nome + ' cadastrado com o código.'));
      },
      avulso: () => { fecharModal(); avulso(t, codigo); },
      nao: fecharModal
    });
    tela(null, null, true);
    consultarCodigo(codigo).then((achado) => { if (!document.querySelector('.modal [data-m=vincular]')) return; tela(achado, achado ? produtoParecido(achado.nome) : null, false); });
  }
  // "Qual é este produto?": lê o código e mostra o produto (ou procura nas bases públicas)
  async function identificarCodigo(codigo) {
    const r = await S.interpretarCodigo(codigo);
    if (r.tipo === 'desconhecido') { codigoDesconhecido(null, r.codigo); return { erro: 'Código novo' }; }
    if (r.tipo === 'erro') return { erro: r.msg };
    const p = r.item && r.item.produtoId ? S.produto(r.item.produtoId) : null;
    if (!p) { toast(r.item ? r.item.produtoNome : 'Etiqueta lida'); return { ok: r.item ? r.item.produtoNome : '' }; }
    const it = itemEstoqueDo(p.nome, S.estoqueRel(S.minhaLoja())), fz = p.fiscal || {};
    fecharModal();
    setTimeout(() => modal('<h3>' + esc(p.nome) + '</h3><p class="dica" style="margin:0">' + esc(p.categoria) + (p.semEtiqueta || !S.fazEtiqueta(p) ? ' · sem etiqueta' : '') + '</p>' +
      '<div class="card linha"><span class="tx"><span class="t1">Estoque em ' + esc(S.minhaLoja()) + '</span></span><b>' + (it ? fmtQ(it.atual, it.unidade) : '—') + '</b></div>' +
      (fz.custo ? '<div class="card linha"><span class="tx"><span class="t1">Custo</span></span><b>R$ ' + Number(fz.custo).toFixed(2).replace('.', ',') + '</b></div>' : '') +
      '<p class="dica" style="margin:0">Códigos: ' + (p.codigos || []).map(esc).join(', ') + '</p>' +
      (S.ehAdmin ? '<a class="btn sec2" href="#/produto/' + p.id + '">Abrir o produto</a>' : '') + '<button class="btn" data-m="ok">Fechar</button>', { ok: fecharModal }), 200);
    return { ok: p.nome };
  }
  function avulso(t, codigo) {
    modal('<h3>Item avulso</h3><div class="campo"><label class="lbl" for="av-nome">Nome do item</label><input id="av-nome" class="inp" maxlength="40" placeholder="Ex.: Caixa de tomate"></div>' +
      '<button class="btn" data-m="ok">Adicionar</button><button class="lnk" data-m="nao">Cancelar</button>', {
      ok: (b, m) => {
        const nome = $('#av-nome', m).value.trim(); if (!nome) { toast('Digite o nome.'); return; }
        const t2 = obterAlvo(t), chave = codigo ? 'X:' + codigo : 'A:' + S.norm(nome);
        const it = t2.itens.find((x) => x.chave === chave);
        if (it) it.qtd += 1; else t2.itens.push({ chave, tipo: 'avulso', produtoNome: nome, codigo: codigo || '', unidade: 'un', qtd: 1, lidoEm: new Date().toISOString() });
        salvarAlvo(t2); fecharModal(); atualizar(); toast(nome + ' adicionado.');
      },
      nao: fecharModal
    });
  }
  function planilhaTransf(t) {
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const conferida = t.status === 'recebida' || t.status === 'divergente' || Object.keys(t.recebidos || {}).length > 0;
    const cab = ['Transferência', 'Nota fiscal', 'Data', 'Origem', 'CNPJ origem', 'Destino', 'CNPJ destino', 'Separado por', 'Situação', 'Tipo', 'Produto', 'Lote', 'Validade', 'Conservação', 'Porções por etiqueta', 'Quantidade enviada', 'Unidade', 'Porções enviadas', 'Código']
      .concat(conferida ? ['Quantidade recebida', 'Diferença'] : []);
    const d = new Date(t.criadoEm);
    const linha = (i, env, rec) => {
      const base = [t.numero, t.nf ? t.nf.numero + (t.nf.serie ? '/' + t.nf.serie : '') : '', S.fmtData(d) + ' ' + S.fmtHora(d), t.origem, t.origemCnpj || '', t.destino, t.destinoCnpj || '', t.criadoPor, STATUS_T[t.status][0],
        { etiqueta: 'Etiqueta de produção', insumo: 'Insumo', avulso: 'Avulso', lista: 'Da lista/nota' }[i.tipo] || i.tipo, i.produtoNome, i.lote || '', i.validade ? S.fmtData(new Date(i.validade)) : '',
        i.cons ? S.CONS[i.cons].nome : '', i.porcoesPorEtq || '', env, i.tipo === 'etiqueta' ? 'etiqueta' : (i.unidade || 'un'), i.tipo === 'etiqueta' && i.porcoesPorEtq ? env * i.porcoesPorEtq : '', i.codigo || ''];
      return conferida ? base.concat([rec, rec - env]) : base;
    };
    const rows = t.itens.map((i) => linha(i, qtdItem(i), (t.recebidos || {})[i.chave] || 0))
      .concat((t.extras || []).map((i) => linha(i, 0, i.qtd)));
    return '﻿' + [cab].concat(rows).map((r) => r.map(q).join(';')).join('\r\n');
  }
  function textoTransf(t) {
    const d = new Date(t.criadoEm), rc = t.recebidos || {};
    const conf = t.status === 'recebida' || t.status === 'divergente';
    let x = 'Transferência ' + t.numero + ' — ' + (t.origem ? t.origem + ' → ' : '') + t.destino + '\n' +
      (t.origemCnpj || t.destinoCnpj ? 'CNPJ ' + (t.origemCnpj || '—') + ' → ' + (t.destinoCnpj || '—') + '\n' : '') +
      (t.nf ? 'Nota fiscal ' + t.nf.numero + (t.nf.serie ? '/' + t.nf.serie : '') + '\n' : '') + S.fmtData(d) + ' ' + S.fmtHora(d) + ' · ' + (STATUS_T[t.status] || [''])[0] +
      (t.criadoPor ? ' · separado por ' + t.criadoPor : '') + (t.recebidoPor ? ' · recebido por ' + t.recebidoPor : '') + '\n\n';
    t.itens.forEach((i) => {
      x += '• ' + i.produtoNome + ': ' + unItem(i, qtdItem(i)) + (i.tipo === 'etiqueta' ? ' (lote ' + i.lote + (i.porcoesPorEtq ? ', ' + qtdItem(i) * i.porcoesPorEtq + ' porções' : '') + ')' : '') +
        (conf ? ' — recebido ' + (rc[i.chave] || 0) : '') + '\n';
    });
    (t.extras || []).forEach((i) => { x += '• ' + i.produtoNome + ': ' + i.qtd + ' — fora da lista\n'; });
    return x;
  }
  async function baixarPlanilhaTransf(t) {
    const r = await salvarArquivo('transferencia-' + t.numero + '-' + nomeArquivo(t.destino) + '.csv', planilhaTransf(t));
    if (r === 'ok') toast('Planilha salva.'); else if (r !== 'recusado') toast('Não foi possível gerar a planilha.');
  }
  function escolherDestino(aoEscolher) {
    const daqui = S.minhaLoja(), ls = S.lojas().filter((l) => S.norm(l.nome) !== S.norm(daqui));
    modal('<h3>Para qual loja vai?</h3><p class="dica" style="margin:0">Saindo de <b>' + esc(daqui) + '</b>.</p>' + (ls.length ? '<div class="lst">' + ls.map((x, i) => '<button class="lst-item" data-m="pick" data-i="' + i + '"><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + esc(x.nome) + (x.matriz ? ' <span class="pill r">Matriz</span>' : '') + '</span>' + (x.cnpj ? '<span class="dica">CNPJ ' + esc(x.cnpj) + '</span>' : '') + '</span>' + I.seta + '</button>').join('') + '</div>'
      : '<p>Nenhuma outra loja cadastrada.</p>') +
      (S.ehAdmin ? '<div style="display:flex;gap:8px"><input id="nd-nome" class="inp" maxlength="40" placeholder="Nova loja"><button class="btn sec2 peq" style="width:auto;padding:0 14px;flex:none" data-m="nova">Adicionar</button></div>' : (ls.length ? '' : '<p class="dica">Peça a um administrador para cadastrar as lojas em Ajustes.</p>')) +
      '<button class="lnk" data-m="nao">Cancelar</button>', {
      pick: (b) => { fecharModal(); aoEscolher(ls[Number(b.dataset.i)].nome); },
      nova: (b, m) => {
        const v = $('#nd-nome', m).value.trim(); if (!v) return;
        if (!S.lojaPorNome(v)) { const r = S.salvarLoja(-1, { nome: v, cnpj: '' }); if (!r.ok) { toast(r.erro); return; } }
        fecharModal(); aoEscolher(S.lojaPorNome(v).nome);
      },
      nao: fecharModal
    });
  }

  // ===== Estoque na transferência: sai da origem ao enviar e entra no destino ao concluir a conferência =====
  const linhaEstq = (i, q) => i.tipo === 'etiqueta' ? { nome: i.produtoNome, qtd: q * (i.porcoesPorEtq || 1), unidade: 'UN' } : i.tipo === 'lista' ? { nome: i.produtoNome, qtd: q, unidade: i.unidade || '' } : { nome: i.produtoNome, qtd: q, unidade: 'UN' };
  const chaveEstq = (l) => S.norm(l.nome) + '|' + S.unEst(l.unidade);
  // item escolhido na conferência antes de enviar (t.vinculos[chave].orig / .dest)
  function comVinc(t, l, lado) { const v = t.vinculos && t.vinculos[chaveEstq(l)]; if (v && v[lado]) l.itemId = v[lado]; return l; }
  // Conferência antes de enviar: de qual item sai na origem e em qual entra no destino (e trocar o vínculo)
  function conferirItensTransf(t, depois) {
    let filtro = 'conferir'; const abertos = new Set();
    t.vinculos = t.vinculos || {};
    const linhas = () => { const m = new Map(); t.itens.forEach((i) => { const l = linhaEstq(i, qtdItem(i)), k = chaveEstq(l); if (m.has(k)) m.get(k).qtd += l.qtd; else m.set(k, Object.assign(l, { chave: k })); }); return Array.from(m.values()); };
    const dO = S.estoqueRel(t.origem), dD = S.estoqueRel(t.destino);
    const ord = (d) => ((d && d.itens) || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    const iO = ord(dO), iD = ord(dD), fmt = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
    // item que a loja ainda não tem é criado igual ao da origem (normal); só é problema se lá existe um parecido (pode ser o mesmo com outro nome)
    const problema = (p) => (!p.semOrigem && !p.orig) || (!p.semDestino && !p.dest && (p.sugDest || []).some((x) => x.forte)) || p.unidadeDiferente;
    const sel = (p, lado, itens, sug, atual) => '<select class="inp" data-vt="' + lado + '" data-k="' + esc(p.chave) + '" style="margin-top:4px;width:100%;font-size:13px">' +
      '<option value="">➕ Criar item novo: ' + esc(String(lado === 'dest' && p.orig ? p.orig.nome : p.nome).toUpperCase()) + '</option>' +
      (sug.length ? '<optgroup label="Parecidos">' + sug.map((x) => '<option value="' + esc(x.id) + '"' + (atual && atual.id === x.id ? ' selected' : '') + '>' + esc(x.nome) + (x.unidade ? ' · ' + esc(x.unidade) : '') + '</option>').join('') + '</optgroup>' : '') +
      '<optgroup label="Todos os itens">' + itens.filter((i) => !sug.some((x) => x.id === i.id)).map((i) => '<option value="' + esc(i.id) + '"' + (atual && atual.id === i.id ? ' selected' : '') + '>' + esc(i.nome) + (i.unidade ? ' · ' + esc(i.unidade) : '') + '</option>').join('') + '</optgroup></select>';
    const lado = (p, qual) => {
      const loja = qual === 'orig' ? t.origem : t.destino, it = p[qual], sem = qual === 'orig' ? p.semOrigem : p.semDestino;
      const rot = '<span style="color:var(--quiet);font-size:12px">' + (qual === 'orig' ? 'Sai de ' : 'Entra em ') + esc(loja) + '</span>';
      if (sem) return '<div style="margin-top:4px">' + rot + '<div style="font-size:13px;color:var(--quiet)">' + esc(loja) + ' ainda não tem estoque no sistema</div></div>';
      const k = qual + '|' + p.chave, aberto = !it || abertos.has(k) || (qual === 'orig' ? p.escolheuOrig : p.escolheuDest);
      const cab = it ? '<div style="font-size:13px">→ <b>' + esc(it.nome) + '</b>' + (it.unidade ? ' · ' + esc(it.unidade) : '') + ' <span style="color:var(--quiet)">(saldo ' + fmt(it.atual) + ')</span></div>'
        : qual === 'dest' && !(p.sugDest || []).some((x) => x.forte) ? '<div style="font-size:13px;color:var(--green)"><b>Primeira vez em ' + esc(loja) + '</b> — o item é criado igual ao da origem</div>'
        : '<div style="font-size:13px;color:#7A4B00"><b>Não achou</b> — vai criar um item novo (veja se não é um dos parecidos)</div>';
      return '<div style="margin-top:4px">' + rot + cab + (aberto ? sel(p, qual, qual === 'orig' ? iO : iD, qual === 'orig' ? p.sugOrig : p.sugDest, it)
        : '<button class="lnk" data-m="abrir" data-v="' + esc(k) + '" style="min-height:0;padding:2px 0;font-size:13px">Trocar</button>') + '</div>';
    };
    const desenhar = (f) => {
      const ps = S.previaTransfEstoque(t.origem, t.destino, linhas(), t.vinculos), nP = ps.filter(problema).length;
      if (filtro === 'conferir' && !nP) filtro = 'todos';
      const lista = filtro === 'conferir' ? ps.filter(problema) : ps;
      const html = '<h3>Conferir itens · ' + esc(t.origem) + ' → ' + esc(t.destino) + '</h3>' +
        '<p style="margin:4px 0">' + (nP ? '<b>' + plural(nP, 'item precisa', 'itens precisam') + ' de atenção.</b> Escolha o item certo em cada loja; a escolha fica guardada para as próximas.' : '<b>✓ Tudo certo:</b> todos os itens existem nas duas lojas com a mesma unidade.') + '</p>' +
        '<div class="chips" style="margin:8px 0"><button class="chip" aria-pressed="' + (filtro === 'conferir') + '" data-m="filtro" data-v="conferir">A conferir · ' + nP + '</button><button class="chip" aria-pressed="' + (filtro === 'todos') + '" data-m="filtro" data-v="todos">Todos · ' + ps.length + '</button></div>' +
        '<div id="vt-lista" style="max-height:52vh;overflow:auto;margin-bottom:10px">' + lista.map((p) => '<div style="border-top:1px solid var(--line);padding:8px 0">' +
          '<div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px">' + esc(p.nome) + '</b><b style="white-space:nowrap">' + fmt(p.qtd) + ' ' + esc(p.unidade || '') + '</b></div>' +
          (p.unidadeDiferente ? '<div class="aviso warn" style="margin:4px 0;font-size:12px">Unidade diferente entre as lojas' + (p.orig && p.dest ? ': ' + esc(p.orig.unidade) + ' × ' + esc(p.dest.unidade) : '') + '. Escolha o item certo ou ajuste a unidade no estoque.</div>' : '') +
          lado(p, 'orig') + lado(p, 'dest') + '</div>').join('') + '</div>' +
        (depois ? '<button class="btn" data-m="ok">' + (nP ? 'Continuar assim mesmo' : 'Continuar') + '</button>' : '<button class="btn" data-m="nao">Fechar</button>') +
        (depois ? '<button class="btn sec2" data-m="nao">Voltar</button>' : '');
      if (f) { const sc = f.querySelector('#vt-lista'), top = sc ? sc.scrollTop : 0; f.querySelector('.modal').innerHTML = html; const sc2 = f.querySelector('#vt-lista'); if (sc2) sc2.scrollTop = top; return f; }
      return modal(html, acoes);
    };
    const acoes = {
      nao: fecharModal,
      filtro: (b, f) => { filtro = b.dataset.v; desenhar(f); },
      abrir: (b, f) => { abertos.add(b.dataset.v); desenhar(f); },
      input: (el, f) => {
        if (!el.dataset || !el.dataset.vt) return;
        const k = el.dataset.k, q = el.dataset.vt, v = t.vinculos[k] = t.vinculos[k] || {}; v[q] = el.value;
        const l = linhas().find((x) => x.chave === k);
        if (l) { // guarda o vínculo na loja (vale para as próximas transferências e requisições)
          const loja = q === 'orig' ? t.origem : t.destino, o = q === 'dest' && S.previaTransfEstoque(t.origem, t.destino, [l], t.vinculos)[0].orig;
          try { S.salvarVinculo(loja, l.nome, el.value); if (o && S.norm(o.nome) !== S.norm(l.nome)) S.salvarVinculo(loja, o.nome, el.value); } catch (e) { /* sem permissão na outra loja: fica só nesta transferência */ }
        }
        S.salvarTransf(t); desenhar(f);
      },
      ok: () => { fecharModal(); depois(); }
    };
    desenhar(null);
  }
  function estqSaida(t) {
    t.estq = t.estq || {};
    if (t.estq.origem && t.estq.origem.movs && t.estq.origem.movs.length && !t.estq.origem.desfeita) return;
    const r = S.baixaEstoque(t.origem, t.itens.map((i) => comVinc(t, linhaEstq(i, qtdItem(i)), 'orig')), 'Transferência ' + t.numero, 'para ' + t.destino, true);
    t.estq.origem = { em: new Date().toISOString(), movs: r.movs, feitos: r.feitos.length, faltaram: r.faltaram, semEstoque: !!r.semEstoque, itens: r.itens || {}, criados: r.criados || [] };
  }
  function estqEntrada(t) {
    t.estq = t.estq || {};
    if (t.estq.destino && t.estq.destino.movs && t.estq.destino.movs.length && !t.estq.destino.desfeita) return;
    const rc = t.recebidos || {};
    const daOrigem = (t.estq.origem && !t.estq.origem.desfeita && t.estq.origem.itens) || {};
    const linhas = t.itens.map((i) => linhaEstq(i, rc[i.chave] || 0)).concat((t.extras || []).map((i) => linhaEstq(i, i.qtd || 0))).filter((l) => l.qtd > 0)
      .map((l) => Object.assign(comVinc(t, l, 'dest'), { modelo: daOrigem[S.norm(l.nome) + '|' + S.unEst(l.unidade)] || null }));
    const r = S.entradaEstoque(t.destino, linhas, 'Transferência ' + t.numero, 'de ' + t.origem);
    t.estq.destino = { em: new Date().toISOString(), movs: r.movs, feitos: r.feitos.length, faltaram: r.faltaram, criados: r.criados || [] };
  }
  function estqDesfazer(t, lado, mot) {
    const e = t.estq && t.estq[lado]; if (!e || !e.movs || !e.movs.length || e.desfeita) return;
    S.estornarLote(lado === 'origem' ? t.origem : t.destino, e.movs, mot + ' ' + t.numero); e.desfeita = true;
  }
  function estqHtml(t) {
    const e = t.estq || {}, o = e.origem, d = e.destino; if (!o && !d) return '';
    const parte = (x, loja, verbo) => !x ? '' : x.semEstoque ? '<br>' + esc(loja) + ': sem estoque no sistema (não baixou)' : '<br><b>' + verbo + ' ' + esc(loja) + ':</b> ' + plural(x.feitos || 0, 'item', 'itens') + (x.desfeita ? ' (desfeito)' : '') + (x.faltaram && x.faltaram.length ? ' · não achou: ' + x.faltaram.map(esc).join(', ') : '') + (x.criados && x.criados.length ? ' · cadastrado agora (estava sem cadastro, saldo ficou negativo): ' + x.criados.map(esc).join(', ') : '');
    const alerta = (o && (o.semEstoque || (o.faltaram || []).length)) || (d && (d.faltaram || []).length);
    return '<div class="aviso ' + (alerta ? 'warn' : 'ok') + '" style="font-size:14px"><b>Estoque</b>' + parte(o, t.origem, 'Saiu de') + parte(d, t.destino, 'Entrou em') + '</div>';
  }
  function reqAtendida(t) { const r = t.requisicaoId && S.requisicao(t.requisicaoId); if (r && r.status !== 'atendida') { r.status = 'atendida'; S.salvarReq(r); } }

  // ---------- montar transferência por lista colada ou nota fiscal (XML) ----------
  // Vincula cada linha a um produto: código de barras, apelido aprendido, nome igual ou parecido.
  const palavras = (t) => S.norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !/^\d+(g|kg|ml|l|un)?$/.test(w));
  function acharProduto(nome, codigo) {
    if (codigo) { const p = S.produtoPorCodigo(codigo); if (p) return { p, como: 'código de barras' }; }
    const aps = S.config().apelidos || {};
    const apel = aps[S.norm(nome)];
    if (apel && S.produto(apel)) return { p: S.produto(apel), como: 'nome guardado' };
    const wt = palavras(nome);
    const chave = Object.keys(aps).find((k) => { const wk = palavras(k); return wk.length && wk.every((w) => wt.includes(w)) && S.produto(aps[k]); });
    if (chave) return { p: S.produto(aps[chave]), como: 'nome guardado' };
    const ps = S.produtos();
    const igual = ps.find((p) => S.norm(p.nome) === S.norm(nome));
    if (igual) return { p: igual, como: 'nome' };
    const wn = palavras(nome); if (!wn.length) return null;
    let melhor = null, nota = 0;
    ps.forEach((p) => {
      const wp = palavras(p.nome); if (!wp.length) return;
      const comuns = wn.filter((w) => wp.some((x) => x === w || (w.length > 3 && (x.startsWith(w) || w.startsWith(x))))).length;
      const sc = comuns / Math.max(wp.length, Math.min(wn.length, wp.length + 1));
      if (sc > nota) { nota = sc; melhor = p; }
    });
    return nota >= 0.5 ? { p: melhor, como: 'nome parecido' } : null;
  }
  // "Frango desfiado 3", "3x Frango", "Arroz branco - 2 kg", "Molho;5;un"
  function lerLinhaLista(l) {
    let t = l.replace(/^[\s•*\-–]+/, '').trim();
    if (!t) return null;
    const UN = '(kg|g|l|lt|ml|un|und|unid|unidades?|cx|caixas?|baldes?|pct|pc|fd|bd|sacos?|sc|etiq|porç|porc|porções|porcoes)';
    let qtd = null, un = '';
    let m = t.match(new RegExp('^(\\d+(?:[.,]\\d+)?)\\s*' + UN + '?\\.?\\s*(?:x|de)?\\s+(.+)$', 'i'));
    if (m) { qtd = m[1]; un = m[2] || ''; t = m[3]; }
    else {
      m = t.match(new RegExp('^(.+?)[\\s;:\\t,=–-]+(\\d+(?:[.,]\\d+)?)\\s*' + UN + '?\\.?$', 'i'));
      if (m) { t = m[1]; qtd = m[2]; un = m[3] || ''; }
    }
    t = t.replace(/[;:\t,–-]+$/, '').trim();
    const n = qtd != null ? Number(String(qtd).replace(',', '.')) : 1;
    return { texto: t, qtd: n > 0 ? n : 1, unidade: (un || 'un').toLowerCase(), unTipada: !!un };
  }
  // unidade em que o produto é controlado no estoque: a do item na matriz (ou na loja), senão a do cadastro
  function unidadeDoProduto(p) {
    const mz = (S.matriz() || {}).nome, it = (mz && itemEstoqueDo(p.nome, S.estoqueRel(mz))) || itemEstoqueDo(p.nome, S.estoqueRel(S.minhaLoja()));
    return String((it && it.unidade) || p.unidadeEstoque || (p.fiscal || {}).unidade || 'un').toLowerCase();
  }
  // Tela de conferência comum (lista e nota): cada linha com o produto achado e a quantidade.
  function conferirVinculos(titulo, linhas, info, aoCriar, botao) {
    const ps = S.produtos();
    const html = () => '<h3>' + esc(titulo) + '</h3>' + (info ? '<p class="dica" style="margin:0">' + info + '</p>' : '') +
      '<div style="display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto">' + linhas.map((l, i) =>
        '<div class="card" style="padding:8px 10px;display:flex;flex-direction:column;gap:6px' + (l.produtoId ? '' : ';border-left:4px solid #B3261E') + '"><span style="font-size:13px"><b>' + esc(l.texto) + '</b>' + (l.codigo ? ' <span class="dica">· ' + esc(l.codigo) + '</span>' : '') + (l.como ? ' <span class="dica">· por ' + esc(l.como) + '</span>' : '') + '</span>' +
        '<div style="display:flex;gap:6px"><select class="inp" data-vp="' + i + '" style="flex:1;min-width:0;height:40px;font-size:14px"><option value="">' + (l.produtoId ? '—' : 'Escolha o produto…') + '</option><option value="_avulso"' + (l.produtoId === '_avulso' ? ' selected' : '') + '>Sem produto (usar o nome da lista)</option>' +
        ps.map((p) => '<option value="' + p.id + '"' + (l.produtoId === p.id ? ' selected' : '') + '>' + esc(p.nome) + '</option>').join('') + '</select>' +
        '<input class="inp" data-vq="' + i + '" inputmode="decimal" value="' + esc(String(l.qtd).replace('.', ',')) + '" style="width:70px;height:40px;text-align:right" aria-label="Quantidade"><span class="dica" style="align-self:center;min-width:22px">' + esc(l.unidade) + '</span></div></div>').join('') + '</div>' +
      '<p class="dica" style="margin:0">' + linhas.filter((l) => l.produtoId && l.produtoId !== '_avulso').length + ' de ' + linhas.length + ' vinculados. As escolhas feitas aqui ficam guardadas para as próximas listas.</p>' +
      '<button class="btn" data-m="criar">' + (botao || 'Criar transferência') + '</button><button class="lnk" data-m="nao">Cancelar</button>';
    const abrir = () => modal(html(), {
      nao: fecharModal,
      change: (el) => {
        if (el.dataset.vp != null) { const l = linhas[Number(el.dataset.vp)]; l.produtoId = el.value; l.como = el.value ? 'escolha' : ''; l.escolhido = !!el.value && el.value !== '_avulso'; abrir(); }
        if (el.dataset.vq != null) { const v = Number(el.value.replace(',', '.')); if (v > 0) linhas[Number(el.dataset.vq)].qtd = v; }
      },
      criar: () => {
        const falta = linhas.filter((l) => !l.produtoId).length;
        if (falta) { toast(plural(falta, 'linha está', 'linhas estão') + ' sem produto. Escolha um ou "Sem produto".'); return; }
        // aprende os nomes escolhidos à mão (só administrador grava os ajustes)
        if (S.ehAdmin) {
          const ap = S.config().apelidos = S.config().apelidos || {};
          let mudou = false;
          linhas.forEach((l) => { if (l.escolhido) { ap[S.norm(l.texto)] = l.produtoId; mudou = true; } });
          if (mudou) S.salvarConfig();
        }
        fecharModal();
        aoCriar(linhas.map((l) => {
          const p = l.produtoId && l.produtoId !== '_avulso' ? S.produto(l.produtoId) : null;
          // sem unidade escrita: usa a unidade do item no estoque (ex.: bisnaga em KG), para a baixa/transferência achar o item
          return { nome: p ? p.nome : l.texto, produtoId: p ? p.id : '', qtd: l.qtd, unidade: l.unTipada === false && p ? unidadeDoProduto(p) : l.unidade, codigo: l.codigo || '', textoOriginal: l.texto };
        }));
      }
    });
    abrir();
  }
  function colarLista(txt, erro) {
    modal('<h3>Colar uma lista</h3><p class="dica" style="margin:0">Uma linha por item, com a quantidade no começo ou no fim. Ex.: <i>Frango desfiado 3</i> · <i>2 kg Arroz branco</i>.</p>' +
      '<textarea id="ls-txt" class="inp" style="height:200px;padding:10px;font-size:14px" placeholder="Frango desfiado 3\nArroz branco 2 kg\nMolho de tomate 5">' + esc(txt || '') + '</textarea>' +
      (erro ? '<div class="msg-erro" role="alert">' + esc(erro) + '</div>' : '') +
      '<button class="btn" data-m="ok">Vincular aos produtos</button><button class="lnk" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      ok: (b, m) => {
        const bruto = $('#ls-txt', m).value;
        const linhas = bruto.split(/\r?\n/).map(lerLinhaLista).filter(Boolean);
        if (!linhas.length) { colarLista(bruto, 'Cole pelo menos uma linha.'); return; }
        linhas.forEach((l) => { const r = acharProduto(l.texto, ''); if (r) { l.produtoId = r.p.id; l.como = r.como; } });
        escolherDestino((destino) => conferirVinculos('Conferir a lista → ' + destino, linhas, '', (pedido) => {
          const t = S.novaTransf(destino);
          t.pedido = pedido; t.origemLista = true; S.salvarTransf(t);
          ir('#/transf/' + t.id); toast('Transferência criada com ' + plural(pedido.length, 'item', 'itens') + '.');
        }));
      }
    });
  }
  // NF-e: lê o XML (emitente, destinatário, número, itens com código de barras, nome, quantidade e unidade)
  function lerNfe(xml) {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) return null;
    const tag = (el, n) => { const x = el && el.getElementsByTagName(n)[0]; return x ? x.textContent.trim() : ''; };
    const inf = doc.getElementsByTagName('infNFe')[0];
    if (!inf) return null;
    const emit = inf.getElementsByTagName('emit')[0], dest = inf.getElementsByTagName('dest')[0], ide = inf.getElementsByTagName('ide')[0];
    const itens = Array.from(inf.getElementsByTagName('det')).map((d) => {
      const pr = d.getElementsByTagName('prod')[0];
      const ean = [tag(pr, 'cEAN'), tag(pr, 'cEANTrib')].find((c) => c && /^\d{8,14}$/.test(c)) || '';
      return { texto: tag(pr, 'xProd'), codigo: ean, cProd: tag(pr, 'cProd'), qtd: Number(tag(pr, 'qCom')) || 1, unidade: (tag(pr, 'uCom') || 'un').toLowerCase() };
    });
    return { numero: tag(ide, 'nNF'), serie: tag(ide, 'serie'), chave: (inf.getAttribute('Id') || '').replace(/^NFe/, ''),
      emitCnpj: tag(emit, 'CNPJ'), emitNome: tag(emit, 'xFant') || tag(emit, 'xNome'), destCnpj: tag(dest, 'CNPJ'), destNome: tag(dest, 'xFant') || tag(dest, 'xNome'),
      data: tag(ide, 'dhEmi') || tag(ide, 'dEmi'), itens };
  }
  function importarNfe(xml, nomeArq) {
    const nf = lerNfe(xml);
    if (!nf || !nf.itens.length) { modal('<h3>Nota fiscal</h3><p>Não consegui ler esse arquivo. Use o <b>XML da NF-e</b> (o arquivo .xml que o emissor gera ou que chega por e-mail), não o PDF.</p><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal }); return; }
    const dig = (c) => String(c || '').replace(/\D/g, '');
    const porCnpj = (c) => S.lojas().find((l) => dig(l.cnpj) && dig(l.cnpj) === dig(c)) || null;
    const orig = porCnpj(nf.emitCnpj), dest = porCnpj(nf.destCnpj);
    const linhas = nf.itens.map((i) => { const r = acharProduto(i.texto, i.codigo); return Object.assign({}, i, r ? { produtoId: r.p.id, como: r.como } : {}); });
    const seguir = (destino) => conferirVinculos('NF ' + nf.numero + ' → ' + destino, linhas,
      'Emitente: ' + esc(nf.emitNome || nf.emitCnpj) + (orig ? ' (' + esc(orig.nome) + ')' : '') + '<br>Destinatário: ' + esc(nf.destNome || nf.destCnpj) + (dest ? ' (' + esc(dest.nome) + ')' : ''),
      (pedido) => {
        const t = S.novaTransf(destino);
        if (orig) { t.origem = orig.nome; t.origemCnpj = orig.cnpj; }
        t.pedido = pedido;
        t.nf = { numero: nf.numero, serie: nf.serie, chave: nf.chave, emitCnpj: nf.emitCnpj, destCnpj: nf.destCnpj, data: nf.data, arquivo: nomeArq || '' };
        S.salvarTransf(t); ir('#/transf/' + t.id); toast('Transferência criada pela NF ' + nf.numero + '.');
      });
    if (dest) seguir(dest.nome);
    else escolherDestino(seguir);
  }

  // ================= PEDIDOS DE FORNECEDORES (entregas da semana) =================
  const DIAS_SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  function inicioSemana(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const w = (x.getDay() + 6) % 7; x.setDate(x.getDate() - w); return x; }
  const fmtDia = (k) => { const d = S.deKey(k); return DIAS_SEM[d.getDay()] + ', ' + S.fmtData(d, true).slice(0, 5); };
  const pedRecebido = (p) => p.status === 'recebido' || p.status === 'problema';
  function statusPedTxt(p) {
    if (!pedRecebido(p)) return '<span style="color:var(--quiet)">Aguardando entrega</span>';
    const d = new Date(p.recebidoEm);
    return '<span style="color:' + (p.status === 'problema' ? '#B3261E' : 'var(--green)') + ';font-weight:600">' + (p.status === 'problema' ? 'Recebido com problema' : 'Recebido') + ' por ' + esc(p.recebidoPor || '—') + ' · ' + S.fmtData(d, true).slice(0, 5) + ' ' + S.fmtHora(d) + '</span>';
  }
  // Prazo de pagamento: "À vista", "28 dias", "28/35/42" → datas de vencimento a partir do dia da entrega
  function vencimentosPed(p) {
    const t = String(p.prazo || '').trim();
    if (!t || /vista/i.test(t)) return [];
    const ns = (t.match(/\d+/g) || []).map(Number).filter((n) => n > 0 && n <= 365);
    const base = /^\d{4}-\d{2}-\d{2}$/.test(p.dia) ? S.deKey(p.dia) : new Date();
    return ns.map((n) => S.addDias(base, n));
  }
  const valorPedTxt = (p) => Number(p.valor) > 0 ? 'R$ ' + Number(p.valor).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  function prazoPedTxt(p) {
    const t = String(p.prazo || '').trim();
    if (!t) return '';
    if (/vista/i.test(t)) return 'À vista';
    const v = vencimentosPed(p), hoje = S.diaKey(new Date());
    const nums = (t.match(/\d+/g) || []).join('/');
    return 'Prazo ' + (nums ? nums + ' dias' : esc(t)) + (v.length ? ' · vence ' + v.map((d) => { const k = S.diaKey(d), f = S.fmtData(d, true).slice(0, 5); return k < hoje ? f : k === hoje ? '<b>hoje</b>' : f; }).join(', ') : '');
  }
  // pergunta uma quantidade (− / + / digitar)
  function pedirQtd(titulo, dica, valor, passo, aoSalvar) {
    let v = Number(valor) || 0;
    const tela = () => modal('<h3>' + esc(titulo) + '</h3>' + (dica ? '<p class="dica" style="margin:0">' + dica + '</p>' : '') +
      '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Quantidade</span></span><div class="step"><button data-m="menos" aria-label="Menos">−</button><input id="pq-v" class="v" inputmode="decimal" value="' + esc(String(v).replace('.', ',')) + '" style="width:72px;min-width:0;border:1.5px solid var(--line);border-radius:10px;height:40px;background:var(--card);color:inherit;font-family:inherit;text-align:center"><button data-m="mais" aria-label="Mais">+</button></div></div>' +
      '<button class="btn" data-m="ok">Salvar</button><button class="lnk" data-m="nao">Cancelar</button>', {
      menos: (b, m) => { v = Math.max(0, Math.round(((Number($('#pq-v', m).value.replace(',', '.')) || 0) - passo) * 1000) / 1000); tela(); },
      mais: (b, m) => { v = Math.round(((Number($('#pq-v', m).value.replace(',', '.')) || 0) + passo) * 1000) / 1000; tela(); },
      ok: (b, m) => { v = Math.max(0, Number($('#pq-v', m).value.replace(',', '.')) || 0); fecharModal(); aoSalvar(v); },
      nao: fecharModal
    });
    tela();
  }
  // ===== Ligação com o app FINANCEIRO (outro app, outro banco): a conta a pagar da entrega conferida vai para lá =====
  const FIN_URL = 'https://ipkhuccpwrbstofnnljx.supabase.co/functions/v1/estoque';
  const b64DeDataUrl = (u) => String(u || '').split(',')[1] || '';
  async function enviarFinanceiro(id, acao) {
    const p = S.pedido(id); if (!p) return false;
    const marcar = (f) => { const q = S.pedido(id); if (!q) return; q.financeiro = Object.assign({}, q.financeiro || {}, f, { em: new Date().toISOString() }); S.salvarPedido(q); { const r = rota(); if (r.nome === 'pedidos' && r.arg === id && !$('.modal-fundo')) atualizar(); } };
    if (acao !== 'desfazer' && !S.financeiroVale(p)) { marcar({ status: 'antes', erro: '' }); return false; }
    if (!S.financeiroLigado()) { marcar({ status: acao === 'desfazer' ? 'desfazerPendente' : 'aguardando', erro: '' }); return false; }
    try {
      if (window.__finFake) return window.__finFake(p, acao, marcar);
      const tok = typeof FirebaseSync !== 'undefined' && FirebaseSync.tokenLogin ? await FirebaseSync.tokenLogin() : '';
      if (!tok) throw new Error('sem login');
      const arq = async (a, nome) => { if (!a) return null; try { const u = await S.lerAnexo(a); return { nome: nome + (/pdf/.test(a.tipo) ? '.pdf' : '.jpg'), tipo: a.tipo, base64: b64DeDataUrl(u) }; } catch (e) { return null; } };
      const nomeArq = (t) => t + '-pedido-' + S.numPedido(p) + '-' + String(p.fornecedor || '').normalize('NFD').replace(/[^\w]+/g, '_').slice(0, 30);
      let corpo;
      if (acao === 'desfazer') corpo = { acao: 'desfazer', pedido: { id: p.id }, por: S.perfil ? S.perfil.nome : '' };
      else {
        const loja = S.lojaPorNome(p.loja) || {}, e = p.entradaEstoque && !p.entradaEstoque.desfeita ? p.entradaEstoque : null;
        const nfIt = (p.nfItens || []).filter((x) => !x.ignorar && !x.nfx), valorNota = Math.round(nfIt.reduce((a, x) => a + (Number(x.qtd) || 0) * (Number(x.vUnit) || 0), 0) * 100) / 100;
        corpo = {
          acao: 'enviar',
          pedido: { id: p.id, numero: S.numPedido(p), fornecedor: p.fornecedor, loja: p.loja, lojaCnpj: loja.cnpj || '', valor: Number(p.valor) || 0, resumo: (p.itens || []).slice(0, 3).map((i) => i.nome).join(', ') + ((p.itens || []).length > 3 ? '…' : ''),
            recebidoPor: p.recebidoPor || '', recebidoEm: p.recebidoEm || '', pagamento: p.pagamento || null, parcelas: 1 + (p.boletosExtra || []).length, entrada: e ? (e.movs || []).map((m) => '+' + S.fmtNum(m.qtd) + ' ' + String(m.unidade || '').toLowerCase() + ' ' + m.nome).join(', ').slice(0, 300) : '' },
          nf: p.nf ? { numero: p.nf.numero || '', chave: p.nf.chave || '', cnpj: p.nf.cnpj || '', emissao: /^\d{4}-\d{2}-\d{2}$/.test(p.nf.emissao || '') ? p.nf.emissao : '', semNota: !!p.nf.semNota, arquivo: await arq(p.nf.anexo, nomeArq('NF')) } : { semNota: false },
          boleto: p.boleto ? { valor: p.boleto.valor || (p.nf && p.nf.valor) || 0, vencimento: p.boleto.vencimento || (p.nf && p.nf.dups && p.nf.dups[0] ? p.nf.dups[0].venc : ''), linha: p.boleto.linha || '', semBoleto: !!p.boleto.semBoleto, arquivo: await arq(p.boleto.anexo, nomeArq('boleto')) } : {},
          valorNota
        };
      }
      const post = async (c) => { const r = await fetch(FIN_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-firebase-token': tok }, body: JSON.stringify(c) }); const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || ('erro ' + r.status)); return j; };
      const resumo0 = acao === 'desfazer' ? '' : corpo.pedido.resumo || '';
      if (acao !== 'desfazer' && (p.nfsExtra || []).length) { corpo.pedido.resumo += ' · NF 1 de ' + (1 + p.nfsExtra.length); corpo.pedido.valor = (p.nf && p.nf.valor) || corpo.valorNota || corpo.pedido.valor; }
      if (acao !== 'desfazer' && (p.boletosExtra || []).length) { corpo.pedido.resumo += ' · boleto 1 de ' + (1 + p.boletosExtra.length); if (p.boleto && p.boleto.valor) corpo.valorNota = p.boleto.valor; }
      const j = await post(corpo);
      // mais de um boleto (parcelas): cada um vira uma conta a pagar própria no financeiro
      const extras = acao === 'desfazer' ? [] : (p.boletosExtra || []), antes = (p.financeiro && p.financeiro.extras) || 0, total = 1 + extras.length;
      for (let k = 0; k < extras.length; k++) {
        const x = extras[k], arqB = x.anexo ? await (async () => { try { const u = await S.lerAnexo(x.anexo); return { nome: 'boleto-' + (k + 2) + (/pdf/.test(x.anexo.tipo) ? '.pdf' : '.jpg'), tipo: x.anexo.tipo, base64: b64DeDataUrl(u) }; } catch (e) { return null; } })() : null;
        await post(Object.assign({}, corpo, { pedido: Object.assign({}, corpo.pedido, { id: p.id + '-p' + (k + 2), resumo: (corpo.pedido.resumo || '') + ' · boleto ' + (k + 2) + ' de ' + total }), nf: Object.assign({}, corpo.nf, { arquivo: null }),
          boleto: { valor: x.valor || 0, vencimento: x.vencimento || '', linha: x.linha || '', semBoleto: false, arquivo: arqB }, valorNota: x.valor || 0 }));
      }
      // outras notas da mesma entrega: cada nota (e cada boleto dela) vira uma conta a pagar própria
      const idsNotas = [], notas = acao === 'desfazer' ? [] : (p.nfsExtra || []), totNotas = 1 + notas.length;
      for (let j = 0; j < notas.length; j++) {
        const x = notas[j], base = p.id + '-n' + (j + 2), nfx = x.nf || {}, bx = x.boleto || {}, bols = x.boletosExtra || [];
        const somaIt = Math.round((p.nfItens || []).filter((it) => it.nfx === j + 1 && !it.ignorar).reduce((a, it) => a + (Number(it.qtd) || 0) * (Number(it.vUnit) || 0), 0) * 100) / 100;
        const rotulo = resumo0 + ' · NF ' + (j + 2) + ' de ' + totNotas;
        const nfC = { numero: nfx.numero || '', chave: nfx.chave || '', cnpj: nfx.cnpj || '', emissao: /^\d{4}-\d{2}-\d{2}$/.test(nfx.emissao || '') ? nfx.emissao : '', semNota: false, arquivo: await arq(nfx.anexo, nomeArq('NF' + (j + 2))) };
        await post(Object.assign({}, corpo, { pedido: Object.assign({}, corpo.pedido, { id: base, resumo: rotulo + (bols.length ? ' · boleto 1 de ' + (1 + bols.length) : ''), pagamento: x.pagamento || null, parcelas: 1 + bols.length, valor: nfx.valor || somaIt || 0 }), nf: nfC,
          boleto: { valor: bx.valor || nfx.valor || 0, vencimento: bx.vencimento || (nfx.dups && nfx.dups[0] ? nfx.dups[0].venc : ''), linha: bx.linha || '', semBoleto: !!bx.semBoleto, arquivo: await arq(bx.anexo, nomeArq('boleto-NF' + (j + 2))) }, valorNota: bx.valor || nfx.valor || somaIt }));
        idsNotas.push(base);
        for (let k = 0; k < bols.length; k++) { const y = bols[k];
          await post(Object.assign({}, corpo, { pedido: Object.assign({}, corpo.pedido, { id: base + '-p' + (k + 2), resumo: rotulo + ' · boleto ' + (k + 2) + ' de ' + (1 + bols.length), pagamento: x.pagamento || null }), nf: Object.assign({}, nfC, { arquivo: null }),
            boleto: { valor: y.valor || 0, vencimento: y.vencimento || '', linha: y.linha || '', semBoleto: false, arquivo: await arq(y.anexo, 'boleto-' + (k + 2) + '-NF' + (j + 2)) }, valorNota: y.valor || 0 }));
          idsNotas.push(base + '-p' + (k + 2)); }
      }
      // notas que saíram (ou conferência desfeita): avisa o financeiro
      for (const idA of ((p.financeiro && p.financeiro.notasIds) || [])) if (!idsNotas.includes(idA)) { try { await post({ acao: 'desfazer', pedido: { id: idA }, por: S.perfil ? S.perfil.nome : '' }); } catch (e) { /* tenta de novo depois */ } }
      // boletos que saíram (ou conferência desfeita): avisa o financeiro de cada um
      for (let k = acao === 'desfazer' ? 0 : extras.length; k < antes; k++) { try { await post({ acao: 'desfazer', pedido: { id: p.id + '-p' + (k + 2) }, por: S.perfil ? S.perfil.nome : '' }); } catch (e) { /* tenta de novo depois */ } }
      marcar({ status: acao === 'desfazer' ? 'desfeito' : 'enviado', erro: '', id: j.id || '', extras: acao === 'desfazer' ? 0 : extras.length, notasIds: idsNotas });
      return true;
    } catch (e) {
      marcar({ status: acao === 'desfazer' ? 'desfazerPendente' : 'pendente', erro: String((e && e.message) || e).slice(0, 160), tentativas: ((S.pedido(id) || {}).financeiro || {}).tentativas + 1 || 1 });
      return false;
    }
  }
  // o que ficou pendente (sem internet, erro) vai de novo quando o app abre ou a cada 10 minutos
  let finTentando = false;
  async function reenviarFinanceiro() {
    if (finTentando || !navigator.onLine || !S.financeiroLigado()) return; finTentando = true;
    try {
      const pend = S.pedidos().filter((p) => p.financeiro && /pendente|aguardando/i.test(p.financeiro.status || '') && (p.financeiro.tentativas || 0) < 30);
      for (const p of pend) await enviarFinanceiro(p.id, p.financeiro.status === 'desfazerPendente' ? 'desfazer' : 'enviar');
    } finally { finTentando = false; }
  }
  setInterval(reenviarFinanceiro, 10 * 60 * 1000);
  window.addEventListener('online', () => reenviarFinanceiro());
  setTimeout(reenviarFinanceiro, 20000);
  function finPedidoHtml(p) {
    const f = p.financeiro; if (!f) return '';
    const ok = f.status === 'enviado', des = f.status === 'desfeito';
    return '<div class="card" style="padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;border-left:4px solid ' + (ok || des ? '#1E4E80' : '#B26A00') + '"><span style="font-size:14px">' +
      (ok ? '✓ Conta a pagar enviada ao <b>financeiro</b>' : des ? 'Financeiro avisado: conferência desfeita' : f.status === 'antes' ? 'Conferida antes de ' + fmtDiaCurto(S.financeiroDesde()) + ': não vai ao financeiro' : f.status === 'aguardando' ? '⏸ Aguardando: envio ao financeiro começa ' + (S.financeiroDesde() ? 'em ' + fmtDiaCurto(S.financeiroDesde()) : 'quando for ligado') : '⚠ Ainda não foi para o financeiro') +
      '<br><span class="dica" style="margin:0">' + (f.em ? S.fmtData(new Date(f.em), true) : '') + (!ok && !des && f.erro ? ' · ' + esc(f.erro) : '') + '</span></span>' +
      (!ok && !des && S.financeiroLigado() ? '<button class="btn sec2 peq" style="width:auto;padding:0 12px" data-a="finReenviar">Tentar de novo</button>' : '') + '</div>';
  }
  // entrega com nota fiscal que não tem pedido: cria o pedido na hora e abre a conferência pela nota
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a="semPedido"]'); if (!b) return;
    const lojas = S.lojasPermitidas ? S.lojasPermitidas() : S.lojas().map((l) => l.nome), minha = S.minhaLoja();
    modal('<h3>Entrega com nota sem pedido</h3><p class="dica" style="margin:0">Para mercadoria que chegou com nota fiscal e não está em Pedidos. Os produtos entram pela nota.</p>' +
      '<div class="campo"><label class="lbl" for="sp-forn">Fornecedor</label><input id="sp-forn" class="inp" list="sp-forns" placeholder="Pode deixar em branco: pego da nota" autocomplete="off"><datalist id="sp-forns">' + S.fornecedores().map((f) => '<option value="' + esc(f) + '">').join('') + '</datalist></div>' +
      '<div class="campo"><label class="lbl" for="sp-loja">Loja (para lançar no financeiro)</label><select id="sp-loja" class="inp">' + lojas.map((l) => { const n = typeof l === 'string' ? l : l.nome; return '<option' + (S.norm(n) === S.norm(minha) ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select><p class="dica" style="margin:4px 0 0">Os produtos entram no estoque de ' + esc(S.lojaEstoquePedido({ semPedido: true })) + '. A loja escolhida aqui é só para a conta a pagar no financeiro.</p></div>' +
      '<button class="btn" data-m="ok">Continuar: nota e produtos</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      ok: async (bb, m) => {
        const forn = ($('#sp-forn', m).value || '').trim(), loja = $('#sp-loja', m).value || minha;
        const p = S.novoPedido({ fornecedor: forn, loja, dia: S.diaKey(new Date()), itens: [], valor: 0, semPedido: true });
        try { p.seq = await S.proximoNumeroPedido(); } catch (e2) { /* numera depois */ }
        S.salvarPedido(p); fecharModal();
        receberPedidoItens(p, () => { location.hash = '#/pedidos/' + p.id; atualizar(); });
      }
    });
  });
  // chave do administrador: liga/pausa o envio das contas a pagar ao app Financeiro
  const fmtDiaCurto = (k) => k ? k.slice(8, 10) + '/' + k.slice(5, 7) + '/' + k.slice(0, 4) : '';
  function finChaveHtml() {
    if (!S.ehAdmin) return '';
    const cfgF = S.config().financeiro || {}, lig = S.financeiroLigado(), seg = S.pedidos().filter((p) => p.financeiro && /aguardando|pendente/i.test(p.financeiro.status || '')).length;
    return '<div class="card" style="padding:10px 14px;display:flex;align-items:center;gap:10px;border-left:4px solid ' + (lig ? '#1E4E80' : '#B26A00') + '"><span style="flex:1;font-size:14px">' +
      (lig ? '● Envio ao <b>financeiro</b> ligado' : '⏸ Envio ao <b>financeiro</b> pausado') + '<br><span class="dica" style="margin:0">' +
      (!lig && cfgF.ligaEm ? 'Liga sozinho em ' + fmtDiaCurto(cfgF.ligaEm) + ': vão as entregas conferidas desse dia em diante. ' : '') +
      (lig ? 'Cada entrega conferida' + (cfgF.desde ? ' desde ' + fmtDiaCurto(cfgF.desde) : '') + ' vira conta a pagar lá.' : cfgF.ligaEm ? '' : seg ? plural(seg, 'conta segurada', 'contas seguradas') + ' aqui: vão quando você ligar.' : 'As entregas conferidas ficam seguradas aqui.') + '</span></span>' +
      '<button class="btn ' + (lig ? 'sec2 ' : '') + 'peq" style="width:auto;padding:0 14px" data-a="finLigar" data-v="' + (lig ? '0' : '1') + '">' + (lig ? 'Pausar' : 'Ligar') + '</button></div>';
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a="finLigar"]'); if (!b) return;
    const ligar = b.dataset.v === '1';
    if (ligar) {
      const seg = S.pedidos().filter((p) => p.financeiro && /aguardando|pendente/i.test(p.financeiro.status || ''));
      modal('<h3>Ligar o envio ao financeiro?</h3><p style="margin:0">' + (seg.length ? plural(seg.length, 'conta segurada vai', 'contas seguradas vão') + ' agora para o app financeiro, e as próximas entregas conferidas também.' : 'As próximas entregas conferidas vão para o app financeiro.') + '</p>' +
        (seg.length ? '<div class="card" style="padding:0">' + seg.map((p) => '<div style="padding:7px 12px;border-bottom:1px solid var(--line);font-size:14px">' + esc(p.fornecedor) + ' · pedido nº ' + S.numPedido(p) + (p.boleto && p.boleto.valor ? ' · ' + valorPedTxt({ valor: p.boleto.valor }) : '') + '</div>').join('') + '</div>' : '') +
        '<button class="btn" data-m="ok">Ligar e enviar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
        nao: fecharModal,
        ok: async () => { fecharModal(); await S.ligarFinanceiro(true); toast('Envio ao financeiro ligado.'); atualizar(); await reenviarFinanceiro(); atualizar(); }
      });
    } else { S.ligarFinanceiro(false); toast('Envio ao financeiro pausado: as contas ficam seguradas aqui.'); atualizar(); }
  });
  // ===== Scanner de documento pela câmera: acha as bordas do papel, deixa ajustar os 4 cantos, endireita, realça e gera PDF =====
  const Scan = (() => {
    const carregar = (f) => new Promise((ok, erro) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => erro(new Error('Não consegui abrir a foto.')); im.src = u; });
    function paraCanvas(im, max) { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
    // acha o papel (mais claro que o fundo): limiar de Otsu numa versão pequena e os 4 pontos extremos
    // acha o papel: o que é claro E sem cor (mesa de madeira e piso ficam de fora), pega a maior mancha e os 4 cantos dela
    function cantos(c) {
      const k = 260 / Math.max(c.width, c.height), w = Math.max(2, Math.round(c.width * k)), h = Math.max(2, Math.round(c.height * k));
      const t = document.createElement('canvas'); t.width = w; t.height = h; const cx = t.getContext('2d'); cx.drawImage(c, 0, 0, w, h);
      const d = cx.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h), hist = new Array(256).fill(0);
      for (let i = 0; i < w * h; i++) { const r = d[i * 4], gg = d[i * 4 + 1], bb = d[i * 4 + 2], mn = Math.min(r, gg, bb), mx = Math.max(r, gg, bb); const v = Math.max(0, Math.min(255, Math.round(mn - (mx - mn) * 0.8))); g[i] = v; hist[v]++; }
      let soma = 0; for (let i = 0; i < 256; i++) soma += i * hist[i];
      let sB = 0, wB = 0, melhor = 0, lim = 128; for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = w * h - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (soma - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > melhor) { melhor = v; lim = i; } }
      // manchas claras: fica com a maior (prefere a que está mais no meio)
      const rot = new Int32Array(w * h).fill(-1), manchas = []; const fila = new Int32Array(w * h);
      for (let i0 = 0; i0 < w * h; i0++) {
        if (g[i0] <= lim || rot[i0] >= 0) continue;
        const id = manchas.length; let ini = 0, fim = 0, n = 0, sx = 0, sy = 0; fila[fim++] = i0; rot[i0] = id;
        while (ini < fim) { const i = fila[ini++], x = i % w, y = (i / w) | 0; n++; sx += x; sy += y;
          const viz = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
          for (const j of viz) if (j >= 0 && rot[j] < 0 && g[j] > lim) { rot[j] = id; fila[fim++] = j; } }
        manchas.push({ n, cx: sx / n, cy: sy / n });
      }
      let alvo = -1, nota = 0;
      manchas.forEach((m, id) => { const dc = Math.hypot(m.cx / w - 0.5, m.cy / h - 0.5); const v = m.n * (1 - Math.min(0.6, dc)); if (v > nota) { nota = v; alvo = id; } });
      let tl = null, tr = null, br = null, bl = null, n = 0;
      if (alvo >= 0) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (rot[y * w + x] !== alvo) continue; n++;
        if (!tl || x + y < tl[0] + tl[1]) tl = [x, y]; if (!br || x + y > br[0] + br[1]) br = [x, y];
        if (!tr || x - y > tr[0] - tr[1]) tr = [x, y]; if (!bl || y - x > bl[1] - bl[0]) bl = [x, y]; }
      const fr = n / (w * h);
      if (!tl || fr < 0.12 || fr > 0.97) { const m = 0.04; return [[c.width * m, c.height * m], [c.width * (1 - m), c.height * m], [c.width * (1 - m), c.height * (1 - m)], [c.width * m, c.height * (1 - m)]]; }
      return [tl, tr, br, bl].map((p) => [(p[0] + 0.5) / k, (p[1] + 0.5) / k]);
    }
    // homografia: leva o retângulo de saída (0..W, 0..H) para o quadrilátero da foto
    function homografia(W, H, q) {
      const src = [[0, 0], [W, 0], [W, H], [0, H]], A = [], b = [];
      for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
      for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
        for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
      return b.map((v, i) => v / A[i][i]);
    }
    function endireitar(c, q, max) {
      const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      let W = Math.max(d(q[0], q[1]), d(q[3], q[2])), H = Math.max(d(q[0], q[3]), d(q[1], q[2]));
      const k = Math.min(1, (max || 1700) / Math.max(W, H)); W = Math.max(10, Math.round(W * k)); H = Math.max(10, Math.round(H * k));
      const m = homografia(W, H, q), sd = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, sw = c.width, sh = c.height;
      const o = document.createElement('canvas'); o.width = W; o.height = H; const ox = o.getContext('2d'), od = ox.createImageData(W, H), dd = od.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const z = m[6] * x + m[7] * y + 1, u = (m[0] * x + m[1] * y + m[2]) / z, v = (m[3] * x + m[4] * y + m[5]) / z;
        const x0 = Math.max(0, Math.min(sw - 2, u | 0)), y0 = Math.max(0, Math.min(sh - 2, v | 0)), fx = Math.min(1, Math.max(0, u - x0)), fy = Math.min(1, Math.max(0, v - y0));
        const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4, j = (y * W + x) * 4;
        for (let ch = 0; ch < 3; ch++) dd[j + ch] = (sd[i00 + ch] * (1 - fx) + sd[i10 + ch] * fx) * (1 - fy) + (sd[i01 + ch] * (1 - fx) + sd[i11 + ch] * fx) * fy;
        dd[j + 3] = 255;
      }
      ox.putImageData(od, 0, 0); return o;
    }
    // modo: 'cor' (como está), 'realce' (cinza com contraste) ou 'pb' (preto e branco, bom para ler)
    function filtrar(c, modo) {
      if (modo === 'cor') return c;
      const W = c.width, H = c.height, o = document.createElement('canvas'); o.width = W; o.height = H; const ox = o.getContext('2d'); ox.drawImage(c, 0, 0);
      const im = ox.getImageData(0, 0, W, H), d = im.data, g = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
      // fundo local (média numa janela grande, pela imagem integral): tira sombra e deixa o papel branco
      const I = new Float64Array((W + 1) * (H + 1));
      for (let y = 0; y < H; y++) { let lin = 0; for (let x = 0; x < W; x++) { lin += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + lin; } }
      const r = Math.max(8, Math.round(Math.max(W, H) / 24));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const x1 = Math.max(0, x - r), y1 = Math.max(0, y - r), x2 = Math.min(W, x + r + 1), y2 = Math.min(H, y + r + 1);
        const media = (I[y2 * (W + 1) + x2] - I[y1 * (W + 1) + x2] - I[y2 * (W + 1) + x1] + I[y1 * (W + 1) + x1]) / ((x2 - x1) * (y2 - y1));
        const v = g[y * W + x]; let out;
        if (modo === 'pb') out = v < media * 0.86 ? 0 : 255;
        else { const n = Math.min(1, v / Math.max(1, media * 0.92)); out = 255 * Math.pow(n, 2.2); }
        const j = (y * W + x) * 4; d[j] = d[j + 1] = d[j + 2] = out;
      }
      ox.putImageData(im, 0, 0); return o;
    }
    function reduzir(c, max) { const k = Math.min(1, max / Math.max(c.width, c.height)); if (k >= 1) return c; const o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o; }
    // nota de quão legível ficou: separação entre tinta e papel (Otsu) e quantidade de tinta razoável
    function legibilidade(c) {
      const t = reduzir(c, 600), d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data, n = t.width * t.height, h = new Array(256).fill(0);
      for (let i = 0; i < n; i++) h[(d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8]++;
      let soma = 0, s2 = 0; for (let i = 0; i < 256; i++) { soma += i * h[i]; s2 += i * i * h[i]; }
      const media = soma / n, varT = s2 / n - media * media; let sB = 0, wB = 0, best = 0, lim = 128;
      for (let i = 0; i < 256; i++) { wB += h[i]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += i * h[i]; const mB = sB / wB, mF = (soma - sB) / wF, v = wB * wF * (mB - mF) ** 2 / (n * n); if (v > best) { best = v; lim = i; } }
      let tinta = 0; for (let i = 0; i <= lim; i++) tinta += h[i]; tinta /= n;
      return (varT > 0 ? best / varT : 0) - (tinta < 0.02 || tinta > 0.35 ? 0.3 : 0);
    }
    const MODOS = ['realce', 'pb', 'cor'];
    function melhorModo(c) { let m = 'realce', nota = -9; MODOS.forEach((x) => { const v = legibilidade(filtrar(reduzir(c, 900), x)) + (x === 'realce' ? 0.03 : 0); if (v > nota) { nota = v; m = x; } }); return m; }
    // página pronta: guarda a versão grande (para ler código de barras e texto) e mostra no formato escolhido
    function pagina(alta, modo) { const base = reduzir(alta, 1700), m = modo === 'auto' ? melhorModo(base) : modo, c = filtrar(base, m); c._alta = alta; c._modo = m; return c; }
    function trocarModo(c, m) { if (!c._alta) return c; const o = filtrar(reduzir(c._alta, 1700), m); o._alta = c._alta; o._modo = m; return o; }
    function girar(c) { const o = document.createElement('canvas'); o.width = c.height; o.height = c.width; const x = o.getContext('2d'); x.translate(o.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0); return o; }
    function pdf(paginas) { return new Blob([Pdf.gerar(paginas, paginas.map((c, i) => ({ img: i, wMm: 210, hMm: Math.round(210 * c.height / c.width) })), 0.75)], { type: 'application/pdf' }); }
    return { carregar, paraCanvas, cantos, endireitar, filtrar, girar, pdf, reduzir, pagina, trocarModo, melhorModo, MODOS };
  })();
  const NOME_MODO = { realce: 'Realçado', pb: 'Preto e branco', cor: 'Cor original' };
  const blobParaDataUrl = (b) => new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); });
  // ===== Câmera do app com o flash (lanterna) já ligado =====
  // No iPhone o navegador não deixa ligar o flash: lá abre a câmera do próprio celular (o flash fica no botão de raio dela).
  const ehIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const flashPreferido = () => { try { return localStorage.getItem('camFlash') !== '0'; } catch (e) { return true; } };
  async function ligarFlash(track, ligar) {
    try { const c = track.getCapabilities ? track.getCapabilities() : {}; if (!c.torch) return false; await track.applyConstraints({ advanced: [{ torch: !!ligar }] }); return true; } catch (e) { return false; }
  }
  function cameraNativa(multi) {
    return new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment'); if (multi) i.multiple = true;
      i.onchange = () => ok(i.files && i.files.length ? Array.from(i.files) : null); i.click(); });
  }
  // devolve [File] (a foto tirada) ou null se cancelar
  async function tirarFoto() {
    // câmera do app só no Android (celular): no iPhone e no computador continua a câmera/arquivo do próprio aparelho
    if (ehIos() || !/Android/i.test(navigator.userAgent) || !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return cameraNativa();
    return new Promise((fim) => {
      let stream = null, track = null, flash = flashPreferido(), temFlash = false, acabou = false;
      const fundo = document.createElement('div'); fundo.className = 'cam-fundo';
      fundo.innerHTML = '<video playsinline muted autoplay></video><div class="cam-barra"><button type="button" class="cam-bt" data-c="sair" aria-label="Cancelar">✕</button>' +
        '<button type="button" class="cam-disparo" data-c="foto" aria-label="Tirar foto"></button><button type="button" class="cam-bt" data-c="flash" aria-label="Flash" aria-pressed="false">⚡</button></div>' +
        '<p class="cam-msg" role="status">Abrindo a câmera…</p><button type="button" class="cam-nativa" data-c="nativa">Usar a câmera do celular</button>';
      document.body.appendChild(fundo);
      const video = fundo.querySelector('video'), msg = fundo.querySelector('.cam-msg'), btF = fundo.querySelector('[data-c=flash]');
      const sair = (r) => { if (acabou) return; acabou = true; if (track) ligarFlash(track, false); if (stream) stream.getTracks().forEach((t) => t.stop()); fundo.remove(); fim(r); };
      const pintarFlash = () => { btF.setAttribute('aria-pressed', String(temFlash && flash)); btF.style.opacity = temFlash ? '' : '.35'; msg.textContent = temFlash ? (flash ? 'Flash ligado' : 'Flash desligado') : 'Este aparelho não deixa ligar o flash por aqui.'; };
      fundo.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c;
        if (c === 'sair') sair(null);
        else if (c === 'nativa') { if (track) ligarFlash(track, false); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; fundo.style.display = 'none'; const r = await cameraNativa(); sair(r); }
        else if (c === 'flash') { if (!temFlash) return; flash = !flash; try { localStorage.setItem('camFlash', flash ? '1' : '0'); } catch (e2) { /* ok */ } await ligarFlash(track, flash); pintarFlash(); }
        else if (c === 'foto') {
          if (!track || video.readyState < 2) return; b.disabled = true; msg.textContent = 'Tirando a foto…';
          let blob = null;
          try { if ('ImageCapture' in window) { const ic = new ImageCapture(track); blob = await Promise.race([ic.takePhoto(), new Promise((_, n) => setTimeout(() => n(new Error('t')), 4000))]); } } catch (e2) { blob = null; }
          if (!blob) { const cv = document.createElement('canvas'); cv.width = video.videoWidth; cv.height = video.videoHeight; cv.getContext('2d').drawImage(video, 0, 0); blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.92)); }
          if (!blob) { b.disabled = false; msg.textContent = 'Não consegui tirar a foto. Tente de novo.'; return; }
          sair([new File([blob], 'foto-' + Date.now() + '.jpg', { type: blob.type || 'image/jpeg' })]);
        }
      });
      (async () => {
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 4096 }, height: { ideal: 3072 } }, audio: false }); }
        catch (e) { if (acabou) return; msg.textContent = 'Não consegui abrir a câmera por aqui.'; fundo.querySelector('[data-c=foto]').disabled = true; return; }
        if (acabou) { stream.getTracks().forEach((t) => t.stop()); return; }
        track = stream.getVideoTracks()[0]; video.srcObject = stream; try { await video.play(); } catch (e) { /* autoplay */ }
        temFlash = !!(track.getCapabilities && (track.getCapabilities() || {}).torch);
        if (temFlash && flash) await ligarFlash(track, true);
        pintarFlash();
      })();
    });
  }
  // abre o scanner: devolve { nome, tipo: 'application/pdf', dados (data URL), paginas: [canvas] } ou null se cancelar
  function escanearDocumento(titulo, nomeArq) {
    return new Promise((fim) => {
      const pags = []; let foto = null, q = null, modo = 'auto', fundo = null, pronto = false;
      const sair = (r) => { if (pronto) return; pronto = true; fecharModal(); fim(r); };
      const pedirFoto = async () => { const fs = await tirarFoto(); const f = fs && fs[0]; if (!f) return;
        try { toast('Procurando as bordas do documento…'); foto = Scan.paraCanvas(await Scan.carregar(f), 4096); q = Scan.cantos(foto); tela(); } catch (e) { toast(e.message); } };
      const corpo = () => {
        if (!foto) return '<h3>' + esc(titulo) + '</h3>' +
          (pags.length ? '<p style="margin:0">' + plural(pags.length, 'página pronta', 'páginas prontas') + '.</p><div style="display:flex;gap:6px;overflow-x:auto">' + pags.map((c, i) => '<img src="' + c.toDataURL('image/jpeg', 0.5) + '" alt="Página ' + (i + 1) + '" style="height:110px;border:1px solid var(--line);border-radius:6px">').join('') + '</div>' : '<p class="dica" style="margin:0">Coloque o documento numa superfície escura, com boa luz, e fotografe de cima. Depois você ajusta os cantos.</p>') +
          '<button class="btn" data-m="scFoto">' + I.camera + (pags.length ? 'Fotografar mais uma página' : 'Abrir a câmera') + '</button>' +
          (pags.length ? '<button class="btn" data-m="scPdf">' + I.pdf + 'Pronto: salvar em PDF</button>' : '') + '<button class="btn sec2" data-m="scNao">Cancelar</button>';
        return '<h3>Ajuste os cantos</h3><p class="dica" style="margin:0">Arraste as 4 bolinhas até os cantos do documento.</p>' +
          '<div id="sc-area" style="position:relative;touch-action:none;user-select:none;width:100%"><canvas id="sc-cv" style="width:100%;display:block;border-radius:8px"></canvas>' +
          [0, 1, 2, 3].map((k) => '<div class="sc-h" data-k="' + k + '" style="position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:rgba(14,95,61,.35);border:3px solid var(--green,#0E5F3D);touch-action:none"></div>').join('') + '</div>' +
          '<div class="chips" role="group" aria-label="Cor">' + [['auto', '✨ Automático'], ['realce', 'Realçado'], ['pb', 'Preto e branco'], ['cor', 'Cor original']].map(([v, t]) => '<button class="chip" data-m="scModo" data-v="' + v + '" aria-pressed="' + (modo === v) + '">' + t + '</button>').join('') + '</div>' +
          '<div class="grid2"><button class="btn sec2 peq" data-m="scGirar">Girar</button><button class="btn sec2 peq" data-m="scDeNovo">Tirar de novo</button></div>' +
          '<button class="btn" data-m="scOk">✓ Usar esta página</button>';
      };
      const desenhar = () => {
        const cv = fundo && fundo.querySelector('#sc-cv'); if (!cv || !foto) return;
        cv.width = foto.width; cv.height = foto.height; const x = cv.getContext('2d'); x.drawImage(foto, 0, 0);
        x.strokeStyle = '#0E5F3D'; x.lineWidth = Math.max(3, foto.width / 200); x.fillStyle = 'rgba(14,95,61,.12)'; x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); x.stroke();
        const r = cv.getBoundingClientRect(), k = r.width / foto.width;
        fundo.querySelectorAll('.sc-h').forEach((h) => { const p = q[Number(h.dataset.k)]; h.style.left = (p[0] * k) + 'px'; h.style.top = (p[1] * k) + 'px'; });
      };
      const ligarArraste = () => {
        const area = fundo && fundo.querySelector('#sc-area'); if (!area) return;
        let ativo = -1;
        const pos = (e) => { const r = area.getBoundingClientRect(), k = foto.width / r.width; return [Math.max(0, Math.min(foto.width, (e.clientX - r.left) * k)), Math.max(0, Math.min(foto.height, (e.clientY - r.top) * k))]; };
        area.addEventListener('pointerdown', (e) => { const p = pos(e); let m = 1e18; q.forEach((c, i) => { const d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2; if (d < m) { m = d; ativo = i; } }); area.setPointerCapture(e.pointerId); q[ativo] = p; desenhar(); e.preventDefault(); });
        area.addEventListener('pointermove', (e) => { if (ativo < 0) return; q[ativo] = pos(e); desenhar(); e.preventDefault(); });
        const solta = () => { ativo = -1; }; area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta);
      };
      const tela = () => { acoes._aoFechar = null; fundo = modal(corpo(), acoes); if (foto) { setTimeout(() => { desenhar(); ligarArraste(); }, 30); } modalAcoes._aoFechar = () => { if (!pronto) { pronto = true; fim(null); } }; };
      const acoes = {
        scFoto: () => pedirFoto(),
        scNao: () => sair(null),
        scModo: (b) => { modo = b.dataset.v; fundo.querySelectorAll('[data-m=scModo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); },
        scGirar: () => { const o = foto; foto = Scan.girar(o); q = q.map((p) => [o.height - p[1], p[0]]); q = [q[3], q[0], q[1], q[2]]; tela(); },
        scDeNovo: () => { foto = null; q = null; tela(); pedirFoto(); },
        scOk: (b) => { b.disabled = true; b.textContent = 'Ajustando…'; setTimeout(() => { try { const pg = Scan.pagina(Scan.endireitar(foto, q, 3400), modo); pags.push(pg); if (modo === 'auto') toast('Formato escolhido: ' + NOME_MODO[pg._modo] + '.'); } catch (e) { toast('Não consegui ajustar: ' + e.message); } foto = null; q = null; tela(); }, 30); },
        scPdf: async (b) => { b.disabled = true; b.textContent = 'Gerando o PDF…'; const blob = Scan.pdf(pags); if (blob.size > 5 * 1024 * 1024) { toast('O PDF ficou com mais de 5 MB. Use menos páginas.'); b.disabled = false; b.textContent = 'Pronto: salvar em PDF'; return; } sair({ nome: (nomeArq || 'documento') + '.pdf', tipo: 'application/pdf', dados: await blobParaDataUrl(blob), paginas: pags.slice() }); }
      };
      tela(); pedirFoto();
    });
  }
  // ===== Espelho do documento: mostra as páginas (foto ou PDF escaneado) dentro do app =====
  function paginasDoPdf(dataUrl) {
    const bin = atob(String(dataUrl).split(',')[1] || ''), n = bin.length, out = [];
    let i = 0;
    while ((i = bin.indexOf('stream', i)) >= 0) {
      let a = i + 6; if (bin[a] === '\r') a++; if (bin[a] === '\n') a++;
      const fim = bin.indexOf('endstream', a); if (fim < 0) break;
      if (bin.charCodeAt(a) === 0xFF && bin.charCodeAt(a + 1) === 0xD8) {
        let b = fim; while (b > a && !(bin.charCodeAt(b - 2) === 0xFF && bin.charCodeAt(b - 1) === 0xD9)) b--;
        const u8 = new Uint8Array(b - a); for (let k = 0; k < u8.length; k++) u8[k] = bin.charCodeAt(a + k);
        out.push(URL.createObjectURL(new Blob([u8], { type: 'image/jpeg' })));
      }
      i = fim + 9; if (i >= n) break;
    }
    return out;
  }
  async function paginasDoAnexo(a) {
    ui.espelhos = ui.espelhos || {};
    if (ui.espelhos[a.id]) return ui.espelhos[a.id];
    const url = await S.lerAnexo(a);
    const pags = /^image\//.test(a.tipo) ? [url] : /pdf/.test(a.tipo) ? paginasDoPdf(url) : [];
    ui.espelhos[a.id] = pags; return pags;
  }
  // tira miniaturas do espelho (carrega em segundo plano e redesenha a tela)
  function espelhoMini(a, acao) {
    if (!a) return '';
    ui.espelhos = ui.espelhos || {};
    const pags = ui.espelhos[a.id];
    if (!pags) { ui.espelhosCarregando = ui.espelhosCarregando || {}; if (!ui.espelhosCarregando[a.id]) { ui.espelhosCarregando[a.id] = true; paginasDoAnexo(a).then(() => atualizar()).catch(() => { ui.espelhos[a.id] = []; }); } return '<span class="dica" style="margin:0">Carregando o espelho…</span>'; }
    if (!pags.length) return '';
    return '<button data-a="' + acao + '" aria-label="Ver o documento" style="display:flex;gap:6px;overflow-x:auto;background:none;border:0;padding:0;cursor:pointer">' + pags.map((u, i) => '<img src="' + u + '" alt="Página ' + (i + 1) + '" style="height:150px;max-width:120px;object-fit:cover;object-position:top;border:1px solid var(--line);border-radius:6px;background:#fff">').join('') + '</button>';
  }
  async function verEspelho(a, titulo) {
    try {
      toast('Abrindo ' + (titulo || a.nome) + '…');
      const pags = await paginasDoAnexo(a);
      if (!pags.length) { abrirAnexo(a); return; }
      modal('<h3>' + esc(titulo || a.nome) + '</h3>' + pags.map((u, i) => '<img src="' + u + '" alt="Página ' + (i + 1) + '" style="width:100%;border-radius:8px;border:1px solid var(--line);background:#fff">').join('') +
        '<button class="btn sec2" data-m="baixar">' + I.pdf + 'Baixar o arquivo</button><button class="btn" data-m="ok">Fechar</button>', { ok: fecharModal, baixar: () => abrirAnexo(a) });
    } catch (e) { toast('Não foi possível abrir: ' + ((e && e.message) || e)); }
  }
  const miniDeCanvas = (pags) => (pags || []).map((c) => { const k = 240 / Math.max(c.width, c.height), t = document.createElement('canvas'); t.width = Math.round(c.width * k); t.height = Math.round(c.height * k); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', 0.6); });
  const miniHtml = (urls) => urls && urls.length ? '<div style="display:flex;gap:6px;overflow-x:auto">' + urls.map((u) => '<img src="' + u + '" alt="" style="height:90px;border:1px solid var(--line);border-radius:5px;background:#fff">').join('') + '</div>' : '';
  // ===== Boleto: lê o código de barras (44 números) ou a linha digitável (47/48) e tira valor e vencimento =====
  function lerBoleto(txt) {
    let d = String(txt || '').replace(/\D/g, ''), cod = '';
    if (d.length === 44) cod = d;
    else if (d.length === 47) cod = d.slice(0, 4) + d[32] + d.slice(33, 47) + d.slice(4, 9) + d.slice(10, 20) + d.slice(21, 31);
    else if (d.length === 48 && d[0] === '8') cod = d.slice(0, 11) + d.slice(12, 23) + d.slice(24, 35) + d.slice(36, 47);
    if (!cod) return null;
    if (cod[0] === '8') { const v = Number(cod.slice(4, 15)) / 100; return { codigo: cod, linha: d.length === 48 ? d : '', valor: v || 0, vencimento: '', banco: 'Concessionária' }; }
    const mod10 = (s) => { let t = 0, p = 2; for (let i = s.length - 1; i >= 0; i--) { let n = Number(s[i]) * p; if (n > 9) n = Math.floor(n / 10) + (n % 10); t += n; p = p === 2 ? 1 : 2; } return (10 - (t % 10)) % 10; };
    const livre = cod.slice(19), c1 = cod.slice(0, 4) + livre.slice(0, 5), c2 = livre.slice(5, 15), c3 = livre.slice(15, 25);
    const linha = c1 + mod10(c1) + c2 + mod10(c2) + c3 + mod10(c3) + cod[4] + cod.slice(5, 19);
    const fator = Number(cod.slice(5, 9)), valor = Number(cod.slice(9, 19)) / 100;
    let venc = '';
    if (fator) { const base = fator >= 1000 && new Date() >= new Date(2025, 1, 22) && fator < 5000 ? new Date(2025, 1, 22) : new Date(1997, 9, 7); const dt = new Date(base); dt.setDate(dt.getDate() + (base.getFullYear() === 2025 ? fator - 1000 : fator)); venc = S.diaKey(dt); }
    return { codigo: cod, linha, valor, vencimento: venc, banco: cod.slice(0, 3) };
  }
  // dígito verificador do código de barras do boleto (posição 5, módulo 11); contas de consumo (8…) usam módulo 10/11 no 4º
  function boletoValido(cod) {
    cod = String(cod || ''); if (!/^\d{44}$/.test(cod)) return false;
    if (cod[0] === '8') { const b = cod.slice(0, 3) + cod.slice(4), ref = cod[2]; if (ref === '6' || ref === '7') { let t = 0, p = 2; for (let i = b.length - 1; i >= 0; i--) { let n = Number(b[i]) * p; if (n > 9) n = Math.floor(n / 10) + (n % 10); t += n; p = p === 2 ? 1 : 2; } return (10 - (t % 10)) % 10 === Number(cod[3]); } let t = 0, p = 2; for (let i = b.length - 1; i >= 0; i--) { t += Number(b[i]) * p; p = p === 9 ? 2 : p + 1; } const r = t % 11; return (r === 0 || r === 1 ? 0 : 11 - r) === Number(cod[3]); }
    const b = cod.slice(0, 4) + cod.slice(5); let t = 0, p = 2; for (let i = b.length - 1; i >= 0; i--) { t += Number(b[i]) * p; p = p === 9 ? 2 : p + 1; }
    const r = 11 - (t % 11); return (r === 0 || r === 10 || r === 11 ? 1 : r) === Number(cod[4]);
  }
  // códigos de barras de uma página escaneada: leitor do aparelho (se tiver) e o leitor do próprio app (funciona no iPhone)
  async function codigosDaPagina(cv, quer) {
    const img = (cv && cv._alta) || cv, out = [];
    if (window.__barrasFake) return window.__barrasFake(quer);
    if ('BarcodeDetector' in window) {
      try { let det; try { const sup = await BarcodeDetector.getSupportedFormats(); det = new BarcodeDetector({ formats: ['code_128', 'itf', 'qr_code'].filter((f) => sup.includes(f)) }); } catch (e) { det = new BarcodeDetector(); }
        for (const c of await det.detect(img)) out.push(String(c.rawValue || '').replace(/\s/g, '')); } catch (e) { /* segue com o leitor do app */ }
    }
    if (typeof Barras !== 'undefined') { await new Promise((r) => setTimeout(r, 0)); try { Barras.lerCanvas(img, quer).forEach((x) => out.push(x.texto)); } catch (e) { /* ok */ } }
    return out;
  }
  async function lerCodigoBoletoDaImagem(canvas) {
    for (const t of await codigosDaPagina(canvas, ['itf', 'code128'])) { const m = String(t).replace(/\D/g, ''); if (m.length === 44 && boletoValido(m)) return m; }
    return '';
  }
  // linha digitável lida do texto da foto (47 números do boleto ou 48 das contas de consumo), conferindo os dígitos
  function linhaDoTexto(linhas) {
    const ts = linhas.map((l) => String(l.text || '').replace(/[Oo]/g, '0').replace(/[Il|]/g, '1').replace(/\D/g, ''));
    const cands = []; ts.forEach((t, i) => { cands.push(t); if (i + 1 < ts.length) cands.push(t + ts[i + 1]); });
    for (const t of cands) for (const n of [47, 48]) for (let k = 0; k + n <= t.length; k++) {
      const pedaco = t.slice(k, k + n), b = lerBoleto(pedaco); if (!b || !boletoValido(b.codigo)) continue;
      if (n === 47) { const mod10 = (x) => { let s = 0, p = 2; for (let i = x.length - 1; i >= 0; i--) { let v = Number(x[i]) * p; if (v > 9) v = Math.floor(v / 10) + (v % 10); s += v; p = p === 2 ? 1 : 2; } return (10 - (s % 10)) % 10; };
        if (mod10(pedaco.slice(0, 9)) !== Number(pedaco[9]) || mod10(pedaco.slice(10, 20)) !== Number(pedaco[20]) || mod10(pedaco.slice(21, 31)) !== Number(pedaco[31])) continue; }
      return pedaco;
    }
    return '';
  }
  const fmtLinha = (l) => String(l || '').replace(/^(\d{5})(\d{5})(\d{5})(\d{6})(\d{5})(\d{6})(\d)(\d{14})$/, '$1.$2 $3.$4 $5.$6 $7 $8');
  // ===== Leitura dos produtos da DANFE escaneada (texto da foto) =====
  const carregarScript = (src) => new Promise((ok, erro) => { if (document.querySelector('script[src="' + src + '"]')) return ok(); const t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = () => erro(new Error('Sem internet para carregar o leitor de texto.')); document.head.appendChild(t); });
  async function lerTextoDasPaginas(paginas, aviso, modo) {
    if (window.__ocrFake) return typeof window.__ocrFake === 'function' ? window.__ocrFake(modo) : window.__ocrFake;
    await carregarScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
    const w = await Tesseract.createWorker('por', 1, { logger: (m) => { if (aviso && m.status === 'recognizing text') aviso(Math.round((m.progress || 0) * 100)); } });
    const linhas = [];
    // guarda também a posição de cada palavra: serve para ler tabelas em que as colunas não saem na mesma linha
    try { let pg = 0; for (const c of paginas) { const { data } = await w.recognize(c); const dy = pg++ * 100000;
      const caixa = (b) => b ? { x0: b.x0, y0: b.y0 + dy, x1: b.x1, y1: b.y1 + dy } : null;
      const daPag = (data.lines || []).map((l) => ({ text: String(l.text || '').trim(), conf: l.confidence, bbox: caixa(l.bbox), words: (l.words || []).map((x) => ({ text: String(x.text || ''), conf: x.confidence, bbox: caixa(x.bbox) })) }));
      daPag.forEach((l) => linhas.push(l));
      // 2ª passada só na tabela de produtos, procurando palavras soltas (pega números de coluna que a 1ª leitura pula)
      try {
        const ini = daPag.find((l) => /dados d[oa]s? produto|produtos? ?\/? ?servi/i.test(S.norm(l.text).replace(/0/g, 'o')));
        const fim = ini && daPag.find((l) => l.bbox && l.bbox.y0 > ini.bbox.y1 && /dados adiciona|issqn|fim dos produtos/i.test(S.norm(l.text).replace(/0/g, 'o')));
        if (ini && ini.bbox) {
          const top = Math.max(0, ini.bbox.y1 - dy), alt = Math.max(40, (fim && fim.bbox ? fim.bbox.y0 - dy : c.height) - top);
          // letra da tabela é miúda: amplia a área para a letra ficar com uns 30 pixels de altura
          const hs = daPag.flatMap((l) => l.words).filter((x) => x.bbox).map((x) => x.bbox.y1 - x.bbox.y0).sort((a, b) => a - b), hMed = hs[hs.length >> 1] || 12;
          const K = Math.max(1, Math.min(3, 30 / hMed));
          const cr = document.createElement('canvas'); cr.width = Math.round(c.width * K); cr.height = Math.round(alt * K); const cx2 = cr.getContext('2d'); cx2.imageSmoothingEnabled = true; cx2.imageSmoothingQuality = 'high'; cx2.drawImage(c, 0, top, c.width, alt, 0, 0, cr.width, cr.height);
          await w.setParameters({ tessedit_pageseg_mode: '6' });
          const r2 = (await w.recognize(cr)).data; await w.setParameters({ tessedit_pageseg_mode: '3' });
          const ws = (r2.words || []).filter((x) => x.bbox).map((x) => ({ text: String(x.text || ''), conf: x.confidence, bbox: { x0: x.bbox.x0 / K, y0: x.bbox.y0 / K + top + dy, x1: x.bbox.x1 / K, y1: x.bbox.y1 / K + top + dy } }));
          if (ws.length) linhas.push({ text: '', conf: 0, extra: true, bbox: { x0: 0, y0: top + dy, x1: c.width, y1: top + alt + dy }, words: ws });
        }
      } catch (e) { /* segue com a 1ª leitura */ } } }
    finally { await w.terminate(); }
    return linhas;
  }
  const numBr = (t) => { let x = String(t || '').replace(/[Oo]/g, '0').replace(/[^\d.,]/g, ''); if (!x) return NaN; if (x.includes(',')) x = x.replace(/\./g, '').replace(',', '.'); else if ((x.match(/\./g) || []).length > 1) x = x.replace(/\./g, ''); return Number(x); };
  // chave de acesso escrita na DANFE (44 números em grupos de 4), conferindo o dígito
  function chaveDoTexto(linhas) {
    const ts = linhas.map((l) => String(l.text || '').replace(/[Oo]/g, '0').replace(/[Il|]/g, '1').replace(/\D/g, ''));
    const cands = []; ts.forEach((t, i) => { if (t.length >= 20) { cands.push(t); if (i + 1 < ts.length) cands.push(t + ts[i + 1]); } });
    const UF = new Set([11, 12, 13, 14, 15, 16, 17, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 35, 41, 42, 43, 50, 51, 52, 53]);
    const forma = (c) => UF.has(Number(c.slice(0, 2))) && Number(c.slice(2, 4)) >= 6 && Number(c.slice(4, 6)) >= 1 && Number(c.slice(4, 6)) <= 12 && /^(55|65|57|67)$/.test(c.slice(20, 22));
    for (const t of cands) for (let k = 0; k + 44 <= t.length; k++) { const c = t.slice(k, k + 44); if (!forma(c)) continue; const i = S.lerChaveNfe(c); if (i && i.valida) return c; }
    return '';
  }
  // lê o texto da nota tentando os formatos (realçado, preto e branco, cor) e fica com o que leu melhor
  async function lerNotaMelhor(paginas, aviso, soChave) {
    const prim = (paginas[0] && paginas[0]._modo) || 'realce', ordem = [prim].concat(Scan.MODOS.filter((m) => m !== prim));
    const temAlta = paginas.some((c) => c._alta); let best = null;
    for (let k = 0; k < ordem.length; k++) {
      const m = ordem[k];
      if (k) { if (!temAlta && !window.__ocrFake) break; const t = $('.toast'); if (t) t.textContent = 'Lendo de novo em ' + NOME_MODO[m] + '…'; }
      const pgs = paginas.map((c) => c._alta ? Scan.filtrar(Scan.reduzir(c._alta, 2400), m) : c);
      const linhas = await lerTextoDasPaginas(pgs, aviso, m);
      const itens = itensDaDanfe(linhas), confs = linhas.map((l) => Number(l.conf) || 0), conf = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : 0, chave = chaveDoTexto(linhas);
      const nota = (soChave ? 0 : itens.length * 10 - itens.reduce((a, it) => a + it.duvidas.length, 0) * 2) + conf / 10 + (chave ? 15 : 0);
      if (!best || nota > best.nota) best = { linhas, itens, conf, chave, modo: m, nota };
      if ((soChave ? chave : itens.length && !itens.some((it) => it.duvidas.length)) && conf >= 70) break;
    }
    return best;
  }
  // (para testes e conferência) peças da leitura da nota
  setTimeout(() => { window.__leitorNota = { lerXmlNfe, Scan, itensDaDanfe, chaveDoTexto, linhaDoTexto, codigosDaPagina, numeroDoTexto, lerTextoDasPaginas }; }, 0);
  // número da nota escrito no papel ("Nº 1.485.152"), quando a chave não dá para ler
  function numeroDoTexto(linhas) {
    const cont = {};
    linhas.forEach((l) => { const t = String(l.text || ''); const r = /N[º°o0]\s*[.,:]?\s*(\d{1,3}(?:\.?\d{3}){1,2})\b/gi; let m; while ((m = r.exec(t))) { const n = m[1].replace(/\./g, ''); if (n.length >= 4 && n.length <= 9) cont[n] = (cont[n] || 0) + 1 + (/NF|S[ÉE]RIE|DANF/i.test(t) ? 1 : 0); } });
    const L = Object.entries(cont).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length); return L.length ? L[0][0] : '';
  }
  // produtos pela posição das palavras: acha na mesma faixa da tabela quantidade × valor unitário = valor total
  const UNS_TXT = /^(UN|UND|UNID|KG|KGS|G|GR|L|LT|ML|CX|CXA|PCT|PC|FD|BD|DZ|GL|SC|BDJ|PT)\.?$/i;
  function itensPorPosicao(linhas0, ehInicio, ehFim) {
    const linhas = linhas0.filter((l) => l.bbox && l.words && l.words.length);
    if (!linhas.length) return [];
    let ini = linhas.findIndex((l, i) => l.text && ehInicio(l.text, (linhas[i + 1] || {}).text)); if (ini < 0) return [];
    const topo = linhas[ini].bbox.y1; let base = Infinity;
    for (let i = ini + 1; i < linhas.length; i++) if (linhas[i].text && linhas[i].bbox.y0 > topo && ehFim(linhas[i].text) && !/^fim dos produtos/.test(S.norm(linhas[i].text))) { base = linhas[i].bbox.y0; break; }
    const ws = []; linhas.forEach((l) => l.words.forEach((w) => { if (!w.bbox || !(w.bbox.y0 > topo && w.bbox.y1 < base) || !w.text.trim()) return;
      const n = Object.assign({}, w, { text: w.text.trim(), cx: (w.bbox.x0 + w.bbox.x1) / 2, cy: (w.bbox.y0 + w.bbox.y1) / 2, hh: w.bbox.y1 - w.bbox.y0 });
      if (ws.some((o) => o.text === n.text && Math.abs(o.cx - n.cx) < n.hh && Math.abs(o.cy - n.cy) < n.hh)) return; // a mesma palavra lida nas duas passadas
      ws.push(n); }));
    if (!ws.length) return [];
    const altura = ws.map((w) => w.hh).sort((a, b) => a - b)[ws.length >> 1] || 10;
    // números: lidos como estão e, quando a vírgula some na leitura ("118326", "32 145"), as formas prováveis
    const NUM = /^\d{1,3}(?:\.\d{3})*,\d{2,4}$|^\d+,\d{2,4}$/;
    const nums = [];
    const soDig = (t) => String(t).replace(/[Oo]/g, '0').replace(/[^\d.,]/g, '');
    // número logo depois de CFOP, CÓD, CST, NCM, VOL… é código, não quantidade nem valor
    const ROT = /^(CFOP|COD|CÓD|CST|NCM|VOL|CCLASSTRIB|CLASSTRIB|CEST|EAN)\b/i;
    ws.sort((a, b) => a.cy - b.cy || a.cx - b.cx).forEach((w, i, arr) => { const ant = arr.slice(0, i).reverse().find((o) => Math.abs(o.cy - w.cy) < w.hh * 0.6 && o.bbox.x1 <= w.bbox.x0 + 2); w.codigo = !!(ant && ROT.test(ant.text.replace(/[^A-Za-zÓó]/g, '')) && w.bbox.x0 - ant.bbox.x1 < w.hh * 2.5); });
    ws.forEach((w) => { const t = soDig(w.text); if (w.codigo || !/\d/.test(t) || t.replace(/\D/g, '').length > 9 || t.replace(/\D/g, '').length === 8) return;
      if (NUM.test(t)) nums.push(Object.assign({}, w, { v: numBr(t), certo: true }));
      else if (/^\d{3,7}$/.test(t)) { nums.push(Object.assign({}, w, { v: Number(t) / 100, certo: false })); nums.push(Object.assign({}, w, { v: Number(t) / 1000, certo: false })); } });
    // "32 145": dois pedaços de número colados (a vírgula virou espaço)
    const sd = ws.filter((w) => !w.codigo && /^\d{1,4}$/.test(soDig(w.text))).sort((a, b) => a.cy - b.cy || a.cx - b.cx);
    for (const a of sd) { const b = sd.filter((o) => o !== a && Math.abs(o.cy - a.cy) < a.hh * 0.6 && o.bbox.x0 > a.bbox.x1 - 2).sort((x, y) => x.bbox.x0 - y.bbox.x0)[0];
      if (!b || b.bbox.x0 - a.bbox.x1 >= a.hh * 2 || !/^\d{2,3}$/.test(soDig(b.text))) continue;
      nums.push({ text: soDig(a.text) + ',' + soDig(b.text), conf: Math.min(a.conf, b.conf), bbox: { x0: a.bbox.x0, y0: Math.min(a.bbox.y0, b.bbox.y0), x1: b.bbox.x1, y1: Math.max(a.bbox.y1, b.bbox.y1) }, cx: (a.bbox.x0 + b.bbox.x1) / 2, cy: (a.cy + b.cy) / 2, hh: a.hh, v: Number(soDig(a.text) + '.' + soDig(b.text)), certo: false }); }
    const itens = [], usados = new Set();
    // agrupa números da mesma faixa (mesma altura na página)
    nums.sort((a, b) => a.cy - b.cy);
    for (let i = 0; i < nums.length; i++) {
      if (usados.has(nums[i])) continue;
      const faixa = nums.filter((n) => Math.abs(n.cy - nums[i].cy) < altura * 2 && !usados.has(n)).sort((a, b) => a.cx - b.cx);
      let achou = null, melhorN = -1;
      const sobrepoe = (x, y) => x.bbox.x0 < y.bbox.x1 && y.bbox.x0 < x.bbox.x1;
      for (let a = 0; a < faixa.length; a++) for (let b = 0; b < faixa.length; b++) for (let c = 0; c < faixa.length; c++) {
        const A = faixa[a], B = faixa[b], C = faixa[c];
        if (!(A.cx < B.cx && B.cx < C.cx) || sobrepoe(A, B) || sobrepoe(B, C) || sobrepoe(A, C)) continue;
        const q = A.v, u = B.v, t = C.v; if (!(q >= 0.01 && u >= 0.05 && t >= 0.5)) continue;
        if (!B.certo && !C.certo) continue; // pelo menos um dos valores tem que ter sido lido com a vírgula
        if (Math.abs(q * u - t) > Math.max(0.02, t * 0.005)) continue;
        const n = (A.certo ? 1 : 0) + (B.certo ? 1 : 0) + (C.certo ? 1 : 0) - (C.cx - A.cx) / 1e5;
        if (n > melhorN) { melhorN = n; achou = [A, B, C]; }
      }
      if (!achou) continue;
      faixa.forEach((n) => { if (achou.some((x) => sobrepoe(x, n) && Math.abs(x.cy - n.cy) < altura)) usados.add(n); });
      const [nq, nu, nt] = achou, y = nq.cy;
      // descrição: palavras com letras à esquerda da quantidade, na mesma faixa (ou logo acima)
      const perto = ws.filter((w) => w.cx < nq.bbox.x0 - altura * 0.5 && w.cy > y - altura * 1.6 && w.cy < y + altura * 0.9).sort((a, b) => (Math.abs(a.cy - b.cy) < altura * 0.6 ? a.cx - b.cx : a.cy - b.cy));
      const desc = perto.filter((w) => /[A-Za-zÀ-ú]{2,}/.test(w.text) && !/^(CST|CFOP|COD|NCM|CLASS|CCLASSTRIB|VOL)\b/i.test(w.text.replace(/[^A-Za-z]/g, '')) && !UNS_TXT.test(w.text)).map((w) => w.text).join(' ').replace(/\s+/g, ' ').trim();
      const abaixo = ws.filter((w) => w.cy > y - altura * 1.2 && w.cy < y + altura * 3.5).sort((a, b) => (Math.abs(a.cy - b.cy) < altura * 0.6 ? a.cx - b.cx : a.cy - b.cy));
      const un = (abaixo.find((w) => UNS_TXT.test(w.text) && Math.abs(w.cx - nq.cx) < (nq.bbox.x1 - nq.bbox.x0) * 2.5) || abaixo.find((w) => UNS_TXT.test(w.text)) || { text: 'UN' }).text.replace('.', '').toUpperCase();
      const txtFaixa = abaixo.map((w) => w.text).join(' '), cod = (txtFaixa.match(/C[OÓ]D\.?\s*:?\s*(\d{2,})/i) || [])[1] || '', ncm = (txtFaixa.match(/\b(\d{8})\b/) || [])[1] || '';
      const conf = Math.min(...achou.map((n) => Number(n.conf) || 0), ...(perto.length ? perto.map((w) => Number(w.conf) || 0) : [100]));
      if (!desc && achou.some((n) => !n.certo)) { achou.forEach((n) => usados.delete(n)); continue; } // sem nome e com número adivinhado: não confia
      itens.push({ codigo: cod, desc: desc || 'Produto sem nome lido', ncm, un, qtd: nq.v, vUnit: nu.v, vTot: nt.certo ? nt.v : Math.round(nq.v * nu.v * 100) / 100, conf, porPosicao: true });
    }
    return itens;
  }
  // tira os itens da tabela "Dados dos produtos" da DANFE
  function itensDaDanfe(linhas0) {
    const RX = /^\s*(\S+)\s+(.+?)\s+(\d{8})\s+(?:[0-9OoA-Z]{2,4}\s+)?([1-7]\d{3})\s+([A-Za-zÇç]{1,6}\.?)\s+([\d.,Oo]+)\s+([\d.,Oo]+)\s+([\d.,Oo]+)/;
    // o texto da foto vem com erros comuns (0 no lugar de O, barras da tabela): limpa antes de procurar
    const limpa = (t) => String(t || '').replace(/[|¦]/g, ' ').replace(/\s+/g, ' ').trim();
    const simples = (t) => S.norm(t).replace(/0/g, 'o').replace(/[^a-z/ ]/g, ' ').replace(/\s+/g, ' ');
    // os produtos começam depois de "DADOS DOS PRODUTOS / SERVIÇOS" (às vezes o título quebra em duas linhas)
    const ehInicio = (t, prox) => { const a = simples(t), b = simples(t + ' ' + (prox || '')); return /dados d[oa]s? produto|produtos? ?\/? ?servi[cç]/.test(a) || (/^dados d[oa]s?$/.test(a.trim()) && /produto/.test(b)); };
    const ehFim = (t) => /dados adiciona|calculo do issqn|informa[cç][oõ]es complementares|reservado ao fisco|issqn|^fim dos produtos/.test(simples(t).trim());
    const linhas = linhas0.map((l) => ({ text: limpa(l.text), conf: l.conf }));
    let dentro = !linhas.some((l, i) => ehInicio(l.text, (linhas[i + 1] || {}).text));
    const itens = []; let ult = null;
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i], t = l.text;
      if (ehInicio(t, (linhas[i + 1] || {}).text)) { dentro = true; ult = null; continue; }
      if (!dentro) continue;
      if (ehFim(t)) { dentro = false; ult = null; continue; }
      const m = RX.exec(t);
      if (m) {
        const qtd = numBr(m[6]), vUnit = numBr(m[7]), vTot = numBr(m[8]);
        ult = { codigo: m[1], desc: m[2].replace(/\s+/g, ' ').trim(), ncm: m[3], un: m[5].replace('.', '').toUpperCase(), qtd, vUnit, vTot, conf: l.conf };
        itens.push(ult); continue;
      }
      if (ult && t.length < 60 && !/\d{6,}/.test(t) && !/^(C[ÓO]D|DESCRI|NCM|CST|CFOP|UN|QU|VALOR|V\.)/i.test(t) && /[A-Za-z]{3}/.test(t)) { ult.desc += ' ' + t.replace(/\s+/g, ' ').trim(); ult.conf = Math.min(ult.conf, l.conf); ult = null; }
    }
    // a mesma tabela lida pela posição das palavras: fica com o jeito que achou mais produtos com a conta fechando
    const fecha = (L) => L.filter((it) => it.qtd > 0 && it.vUnit > 0 && (!(it.vTot > 0) || Math.abs(it.qtd * it.vUnit - it.vTot) <= Math.max(0.05, it.vTot * 0.02))).length;
    const pos = itensPorPosicao(linhas0, ehInicio, ehFim);
    if (fecha(pos) > fecha(itens)) { itens.length = 0; pos.forEach((x) => itens.push(x)); }
    return itens.map((it) => {
      const duv = [];
      if (!(it.qtd > 0) || !(it.vUnit > 0)) duv.push('quantidade ou valor');
      else if (it.vTot > 0 && Math.abs(it.qtd * it.vUnit - it.vTot) > Math.max(0.05, it.vTot * 0.02)) duv.push('a conta quantidade × valor não fecha');
      if ((it.conf || 100) < 75) duv.push('texto pouco legível');
      return Object.assign(it, { duvidas: duv, fonte: 'foto' });
    });
  }
  // produto da nota que o app não sabe qual é: pergunta um por um para quem está lançando
  function perguntarProdutos(itens, loja) {
    const est = (S.estoqueRel(loja) || { itens: [] }).itens, faltam = itens.map((it, i) => i).filter((i) => !itens[i].itemId && !itens[i].ignorar && itens[i].fonte !== 'saipos');
    if (!faltam.length || !est.length) return Promise.resolve(itens);
    const palavras = (t) => new Set(S.norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^\d+$/.test(w)));
    return new Promise((fim) => {
      let k = 0, busca = '';
      const ncmIdx = S.ncmsDoEstoque(loja);
      const lista = (it) => {
        const A = palavras(it.desc), q = S.norm(busca), mesmo = ncmIdx[String(it.ncm || '').replace(/\D/g, '')] || {};
        const sc = est.map((e) => { const B = palavras(e.nome); let n = 0; A.forEach((w) => { if (B.has(w)) n++; else if (w.length >= 4 && [...B].some((x) => x.length >= 4 && x.slice(0, 4) === w.slice(0, 4))) n += 0.5; }); return { e, n: n + (mesmo[e.id] ? 2 : 0), ncm: !!mesmo[e.id] }; });
        const L = q ? sc.filter((x) => S.norm(x.e.nome).includes(q)) : sc.filter((x) => x.n > 0);
        return L.sort((a, b) => b.n - a.n || a.e.nome.localeCompare(b.e.nome, 'pt-BR')).slice(0, 12);
      };
      const corpo = () => {
        const it = itens[faltam[k]];
        return '<h3>Qual é este produto?</h3><p class="dica" style="margin:0">' + (k + 1) + ' de ' + faltam.length + ' · o app não soube ligar este produto da nota com o estoque.</p>' +
          '<div class="card" style="padding:10px 12px;background:var(--bg2,#f6f1e7)"><b>' + esc(it.desc || '—') + '</b><br><span class="dica" style="margin:0">' + (it.qtd > 0 ? S.fmtNum(it.qtd) + ' ' + esc(String(it.un || '').toLowerCase()) : '') + (it.vUnit > 0 ? ' · R$ ' + it.vUnit.toFixed(2).replace('.', ',') + ' cada' : '') + (it.codigo ? ' · cód. ' + esc(it.codigo) : '') + (it.ncm ? ' · NCM ' + esc(it.ncm) : '') + '</span></div>' +
          '<input class="inp" id="pp-busca" placeholder="Procurar no estoque…" value="' + esc(busca) + '" autocomplete="off">' +
          '<div id="pp-lista" style="display:flex;flex-direction:column;gap:6px">' + listaHtml(it) + '</div>' +
          '<button class="btn sec2 peq" data-m="ppNao">Não entra no estoque</button><button class="btn sec2 peq" data-m="ppPular">Decido depois</button>';
      };
      const listaHtml = (it) => { const L = lista(it); return L.length ? L.map((x) => '<button class="btn sec2" style="justify-content:flex-start;text-align:left" data-m="ppEsc" data-id="' + esc(x.e.id) + '">' + esc(x.e.nome) + (x.ncm ? ' <span style="font-size:11px;background:#E1ECF7;color:#1E4E80;border-radius:6px;padding:1px 6px">mesmo NCM</span>' : '') + ' <span class="dica" style="margin:0 0 0 auto">' + esc(String(x.e.unidade || '').toLowerCase()) + '</span></button>').join('') : '<p class="dica" style="margin:0">Digite parte do nome para procurar.</p>'; };
      let acabou = false; const terminar = () => { if (!acabou) { acabou = true; fim(itens); } };
      const prox = () => { k++; busca = ''; modalAcoes._aoFechar = null; if (k >= faltam.length) { fecharModal(); terminar(); } else abrir(); };
      const abrir = () => { modal(corpo(), {
        ppEsc: (b) => { Object.assign(itens[faltam[k]], { itemId: b.dataset.id, certeza: 'escolhido', ignorar: false }); prox(); },
        ppNao: () => { Object.assign(itens[faltam[k]], { itemId: '', ignorar: true }); prox(); },
        ppPular: () => prox(),
        input: (el, m) => { if (el.id !== 'pp-busca') return; busca = el.value; const d = m.querySelector('#pp-lista'); if (d) d.innerHTML = listaHtml(itens[faltam[k]]); },
        _aoFechar: terminar
      }); };
      abrir();
    });
  }
  // tela para conferir os produtos lidos da nota e acertar o que ficou em dúvida
  const UNS_NF = ['UN', 'CX', 'KG', 'G', 'L', 'ML', 'PCT', 'FD', 'BD', 'DZ', 'GL', 'SC', 'BDJ'];
  function revisarItensNf(itens0, loja, cnpj, titulo, fim) {
    const est = (S.estoqueRel(loja) || { itens: [] }).itens.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const porId = new Map(est.map((i) => [i.id, i])), unEst = (it) => { const e = porId.get(it.itemId); return e ? S.unNorm(e.unidade) : ''; };
    // conversão: lembrada para este fornecedor/produto/unidade, ou automática (KG→G, "C/12"…)
    const acharFator = (it) => {
      it.un = S.unNorm(it.un); if (!it.itemId) { it.fator = 0; it.fCerteza = ''; return; }
      const lem = S.convLembrada(cnpj, it);
      if (lem) { it.fator = lem; it.fCerteza = 'lembrado'; return; }
      const f = S.fatorUn(it.un, unEst(it), it.desc); it.fator = f.fator; it.fCerteza = f.certeza;
    };
    const itens = itens0.map((it) => { const x = Object.assign({ duvidas: [], conferido: false }, it); if (x.unEst !== undefined && x.fator > 0) { x.un = S.unNorm(x.un); x.fCerteza = 'digitado'; x.conferido = true; } else acharFator(x); return x; });
    const motivos = (it) => {
      if (it.ignorar) return []; const m = (it.duvidas || []).slice();
      if (!it.itemId) m.push('escolha o produto do sistema'); else if (it.certeza === 'parecido') m.push('confira se é este produto'); else if (it.certeza === 'ncm') m.push('sugerido pelo NCM: confira se é este produto');
      if (it.itemId && !(it.fator > 0)) m.push('diga quanto vale 1 ' + it.un + ' em ' + unEst(it));
      else if (it.itemId && it.fCerteza === 'parecido') m.push('confira a conversão');
      return m;
    };
    const ordem = itens.map((it, i) => i).sort((a, b) => (motivos(itens[b]).length > 0) - (motivos(itens[a]).length > 0) || a - b);
    const opts = (sel) => '<option value="">— escolha —</option>' + est.map((i) => '<option value="' + esc(i.id) + '"' + (i.id === sel ? ' selected' : '') + '>' + esc(i.nome) + ' (' + esc(String(i.unidade || '').toLowerCase()) + ')</option>').join('') + '<option value="-"' + (sel === '-' ? ' selected' : '') + '>Não entra no estoque</option>';
    const brl = (n) => 'R$ ' + (Math.round(n * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    // produtos do estoque que batem com o que está sendo digitado (todos, se não digitou nada)
    const sugEst = (it) => {
      const q = S.norm(it.busca || '').trim(), pals = q.split(/\s+/).filter(Boolean);
      const L = est.filter((e) => { const n = S.norm(e.nome); return pals.every((w) => n.includes(w)); });
      const i = itens.indexOf(it);
      return (L.length ? L.slice(0, q ? 8 : 40).map((e) => '<button class="btn sec2 peq" style="justify-content:flex-start;text-align:left;min-height:38px" data-m="riPick" data-i="' + i + '" data-id="' + esc(e.id) + '">' + esc(e.nome) + ' <span class="dica" style="margin:0 0 0 auto">' + esc(String(e.unidade || '').toLowerCase()) + (Number(e.atual) ? ' · tem ' + S.fmtNum(Number(e.atual)) : '') + (e.ultimaCompra && Number(e.ultimaCompra.valor) > 0 ? ' · ' + brl(Number(e.ultimaCompra.valor)) : Number(e.custo) > 0 ? ' · ' + brl(Number(e.custo)) : '') + '</span></button>').join('') + (!q && L.length > 40 ? '<span class="dica" style="margin:0">… digite para achar os outros ' + (L.length - 40) + '.</span>' : '')
        : '<span class="dica" style="margin:0">Nada com "' + esc(it.busca) + '" no estoque.</span>') + '<button class="lnk" data-m="riPick" data-i="' + i + '" data-id="-" style="align-self:flex-start">Não entra no estoque</button>';
    };
    const resTxt = (it) => {
      if (it.ignorar) return 'Não entra no estoque';
      if (!it.itemId || !(it.qtd > 0)) return '';
      if (!(it.fator > 0)) return 'Entra no estoque: falta a conversão';
      const u = unEst(it).toLowerCase(), q = it.qtd * it.fator;
      return 'Entra no estoque: <b>' + S.fmtNum(q) + ' ' + esc(u) + '</b>' + (it.vUnit > 0 ? ' · ' + brl(it.vUnit / it.fator) + '/' + esc(u) : '');
    };
    const corpo = () => {
      const nDuv = itens.filter((it) => motivos(it).length).length, nConf = itens.filter((it) => it.ignorar || it.conferido).length;
      return '<h3>' + esc(titulo) + '</h3><p class="dica" style="margin:0">' + plural(itens.length, 'produto', 'produtos') + ' na nota' + (nDuv ? ' · <b style="color:#B26A00">' + nDuv + ' com dúvida</b>' : '') + ' · <b>' + nConf + ' de ' + itens.length + ' conferidos</b>. ' + (itens[0] && itens[0].fonte === 'saipos' ? 'Itens da NF lançada na Saipos.' : itens[0] && itens[0].fonte === 'xml' ? 'Do XML da nota: quantidades e valores exatos.' : itens[0] && itens[0].fonte === 'manual' ? 'Digite cada produto: escolha o item do estoque, quantidade, unidade e valor.' : 'Lidos da foto da nota.') + ' Confira quantidade e unidade de cada um e toque em <b>✓ Conferi</b>.</p>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' + ordem.map((i) => { const it = itens[i], mv = motivos(it), ue = unEst(it);
          const difUn = it.itemId && !it.ignorar && (it.un !== ue || it.fator !== 1);
          return '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px;border-left:4px solid ' + (it.ignorar ? 'var(--line)' : mv.length ? '#B26A00' : it.conferido ? 'var(--green)' : '#1E4E80') + '">' +
            (it.fonte === 'manual' ? (it.itemId && !it.buscando ? '<div style="display:flex;align-items:center;gap:8px"><b style="font-size:15px;flex:1">' + esc((porId.get(it.itemId) || {}).nome || it.desc) + '</b><button class="lnk" data-m="riTrocar" data-i="' + i + '">Trocar</button></div>'
                : '<input class="inp" data-ri="' + i + '" data-c="busca" value="' + esc(it.busca || '') + '" placeholder="Digite o nome do produto…" autocomplete="off" enterkeyhint="done" onkeydown="if(event.key===\'Enter\'){event.preventDefault();var b=document.querySelector(\'#ri-sug-' + i + ' [data-m=riPick]\');if(b)b.click();}"><div id="ri-sug-' + i + '" style="display:flex;flex-direction:column;gap:4px">' + sugEst(it) + '</div>')
              : it.novo ? '<input class="inp" data-ri="' + i + '" data-c="desc" value="' + esc(it.desc) + '" placeholder="Nome do produto na nota">' : '<b style="font-size:14px">' + esc(it.desc) + '</b>') +
            (mv.length ? '<span style="font-size:13px;color:#B26A00">⚠ ' + esc(mv.join(' · ')) + '</span>' : '') +
            '<div style="display:grid;grid-template-columns:1fr 0.8fr 1fr;gap:6px">' +
            '<label style="font-size:12px;color:var(--quiet)">Quantidade<input class="inp" inputmode="decimal" data-ri="' + i + '" data-c="qtd" value="' + (it.qtd > 0 ? String(it.qtd).replace('.', ',') : '') + '"></label>' +
            '<label style="font-size:12px;color:var(--quiet)">Unidade<select class="inp" data-ri="' + i + '" data-c="un">' + UNS_NF.concat(UNS_NF.includes(it.un) ? [] : [it.un]).map((u) => '<option' + (u === it.un ? ' selected' : '') + '>' + esc(u) + '</option>').join('') + '</select></label>' +
            '<label style="font-size:12px;color:var(--quiet)">Valor por ' + esc(it.un.toLowerCase()) + '<input class="inp" inputmode="decimal" data-ri="' + i + '" data-c="vUnit" value="' + (it.vUnit > 0 ? String(it.vUnit).replace('.', ',') : '') + '"></label></div>' +
            (it.fonte === 'manual' ? '' : '<label style="font-size:12px;color:var(--quiet)">Produto no sistema<select class="inp" data-ri="' + i + '" data-c="item">' + opts(it.ignorar ? '-' : it.itemId) + '</select></label>') +
            (difUn ? '<div style="display:flex;align-items:center;gap:6px;font-size:14px;flex-wrap:wrap;background:var(--bg2,#f6f1e7);border-radius:8px;padding:6px 8px"><span>Conversão: 1 <b>' + esc(it.un) + '</b> =</span><input class="inp" style="width:80px;min-height:36px" inputmode="decimal" data-ri="' + i + '" data-c="fator" value="' + (it.fator > 0 ? String(it.fator).replace('.', ',') : '') + '" placeholder="?" aria-label="Quanto vale 1 ' + esc(it.un) + '"><b>' + esc(ue.toLowerCase()) + '</b>' + (it.fCerteza === 'lembrado' ? '<span class="dica" style="margin:0">(lembrado)</span>' : '') + '</div>' : '') +
            (it.precoDe ? '<span class="dica" style="margin:0">Valor puxado da ' + esc(it.precoDe) + ': confira com a nota.</span>' : '') +
            '<div style="display:flex;align-items:center;gap:8px"><span data-res="' + i + '" style="flex:1;font-size:13px">' + resTxt(it) + '</span>' +
            (it.ignorar ? '' : '<button class="btn ' + (it.conferido ? '' : 'sec2 ') + 'peq" style="width:auto;padding:0 12px" data-m="riConf" data-i="' + i + '" aria-pressed="' + !!it.conferido + '">' + (it.conferido ? '✓ Conferido' : '✓ Conferi') + '</button>') + '</div></div>'; }).join('') + '</div>' +
        '<button class="btn sec2 peq" data-m="riNovo">' + (itens.some((x) => x.fonte === 'manual') ? '+ Outro produto' : '+ Produto que o app não leu') + '</button>' +
        '<button class="btn sec2 peq" data-m="riTodos">Conferi todos que estão sem dúvida</button>' +
        '<button class="btn" data-m="ok">✓ Confirmar os produtos</button><button class="btn sec2" data-m="nao">Voltar</button>';
    };
    const desenhar = (m) => { const md = m.querySelector('.modal') || m, y = md.scrollTop; md.innerHTML = corpo(); md.scrollTop = y; };
    modal(corpo(), {
      nao: () => { fecharModal(); fim(null); },
      riPick: (b, m) => {
        const i = Number(b.dataset.i), it = itens[i], id = b.dataset.id; it.buscando = false; it.ignorar = id === '-'; it.itemId = id === '-' ? '' : id; it.certeza = it.itemId ? 'escolhido' : ''; it.conferido = false;
        if (it.itemId) {
          // puxa os dados do item: nome, unidade do estoque e o valor da última compra (ou o custo atual)
          const e = porId.get(it.itemId) || {}; it.desc = e.nome || it.desc; if (!it.unMexida) it.un = unEst(it) || 'UN';
          if (!(it.vUnit > 0)) { const uc = e.ultimaCompra && Number(e.ultimaCompra.valor) > 0 ? e.ultimaCompra : null; it.vUnit = uc ? Number(uc.valor) : (Number(e.custo) || 0); it.precoDe = uc ? 'última compra' + (uc.em ? ' (' + S.fmtData(new Date(uc.em), true).slice(0, 5) + ')' : '') : (it.vUnit > 0 ? 'custo atual' : ''); }
        }
        acharFator(it); desenhar(m);
        const q = m.querySelector('input[data-c="qtd"][data-ri="' + i + '"]'); if (q && it.itemId) { q.focus(); q.select && q.select(); }
      },
      riTrocar: (b, m) => { const it = itens[Number(b.dataset.i)]; it.buscando = true; it.busca = ''; desenhar(m); const x = m.querySelector('[data-c="busca"][data-ri="' + b.dataset.i + '"]'); if (x) x.focus(); },
      riNovo: (b, m) => { itens.push({ desc: '', un: 'UN', qtd: 0, vUnit: 0, itemId: '', certeza: '', duvidas: [], novo: true, fonte: 'manual', fator: 0 }); ordem.unshift(itens.length - 1); desenhar(m); },
      riConf: (b, m) => { const it = itens[Number(b.dataset.i)]; if (!it.conferido && motivos(it).length) { toast('Acerte antes: ' + motivos(it).join(', ') + '.'); return; } it.conferido = !it.conferido; desenhar(m); },
      riTodos: (b, m) => { let n = 0; itens.forEach((it) => { if (!it.ignorar && !it.conferido && !motivos(it).length && it.qtd > 0) { it.conferido = true; n++; } }); desenhar(m); toast(n ? plural(n, 'item marcado', 'itens marcados') + ' como conferido.' : 'Nenhum item sem dúvida para marcar.'); },
      input: (el, m) => {
        const i = el.dataset && el.dataset.ri; if (i == null) return; const it = itens[Number(i)], c = el.dataset.c;
        if (c === 'qtd' || c === 'vUnit' || c === 'fator') {
          it[c] = numBr(el.value) || 0; if (c === 'vUnit') it.precoDe = ''; if (c !== 'fator') it.duvidas = (it.duvidas || []).filter((d) => !/quantidade|conta/.test(d)); if (c === 'fator') it.fCerteza = 'digitado';
          const r = m.querySelector('[data-res="' + i + '"]'); if (r) r.innerHTML = resTxt(it);
        } else if (c === 'desc') it.desc = el.value;
        else if (c === 'busca') { it.busca = el.value; const d = m.querySelector('#ri-sug-' + i); if (d) d.innerHTML = sugEst(it); }
        else if (c === 'un') { it.un = el.value; it.unMexida = true; it.conferido = false; acharFator(it); desenhar(m); }
        else if (c === 'item') { it.ignorar = el.value === '-'; it.itemId = el.value === '-' ? '' : el.value; it.certeza = it.itemId ? 'escolhido' : ''; it.conferido = false; it.duvidas = (it.duvidas || []).filter((d) => !/legível/.test(d)); if (it.fonte === 'manual' && !it.unMexida && it.itemId) it.un = unEst(it) || 'UN'; acharFator(it); desenhar(m); }
      },
      ok: (b, m) => {
        const falta = itens.filter((it) => !it.ignorar && (!it.itemId || !(it.qtd > 0) || !(it.fator > 0)));
        if (falta.length) { toast('Acerte: ' + falta.map((it) => it.desc || 'produto novo').slice(0, 3).join(', ') + (falta.length > 3 ? '…' : '') + ' (produto, quantidade e conversão, ou "Não entra no estoque").'); return; }
        const semConf = itens.filter((it) => !it.ignorar && !it.conferido);
        if (semConf.length) { toast('Falta conferir ' + plural(semConf.length, 'item', 'itens') + ': ' + semConf.map((it) => it.desc).slice(0, 2).join(', ') + (semConf.length > 2 ? '…' : '') + '. Toque em ✓ Conferi.'); return; }
        S.lembrarItensNf(cnpj, itens.filter((it) => it.fonte !== 'saipos'));
        fecharModal(); fim(itens.map((it) => ({ desc: it.desc || ((porId.get(it.itemId) || {}).nome || ''), codigo: it.codigo || '', ncm: it.ncm || '', un: it.un || '', qtd: Number(it.qtd) || 0, vUnit: Number(it.vUnit) || 0, fator: Number(it.fator) || 1, unEst: unEst(it), itemId: it.ignorar ? '' : it.itemId, ignorar: !!it.ignorar, fonte: it.fonte || '' })));
      }
    });
  }
  // ===== Nota fiscal na conferência da entrega: foto da DANFE (lê a chave pelo código de barras) e/ou número; concilia com a Saipos =====
  async function lerChaveDaFoto(dataUrl) {
    try {
      const im = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = dataUrl; });
      return await lerChaveDoCanvas(Scan.paraCanvas(im, 4096));
    } catch (e) { return ''; }
  }
  async function lerChaveDoCanvas(cv) {
    for (const t of await codigosDaPagina(cv, ['code128', 'itf'])) { const m = String(t).replace(/\D/g, '').match(/\d{44}/); if (m) { const i = S.lerChaveNfe(m[0]); if (i && i.valida) return m[0]; } }
    return '';
  }
  // ===== XML da NF-e: o arquivo oficial da nota (baixado no FSist ou no portal com a chave) =====
  function lerXmlNfe(txt) {
    const d = new DOMParser().parseFromString(String(txt || ''), 'application/xml');
    if (d.querySelector('parsererror')) throw new Error('Este arquivo não é um XML válido.');
    const tags = (el, t) => el ? [...el.getElementsByTagNameNS('*', t)] : [], g = (el, t) => { const x = tags(el, t)[0]; return x ? x.textContent.trim() : ''; };
    const inf = tags(d, 'infNFe')[0]; if (!inf) throw new Error('Não achei uma NF-e neste XML.');
    const emit = tags(d, 'emit')[0], dest = tags(d, 'dest')[0], ide = tags(inf, 'ide')[0], tot = tags(d, 'ICMSTot')[0], transp = tags(d, 'transp')[0];
    const end = (el, t) => { const e = tags(el, t)[0]; return e ? [g(e, 'xLgr'), g(e, 'nro'), g(e, 'xBairro'), g(e, 'xMun'), g(e, 'UF')].filter(Boolean).join(', ') : ''; };
    const itens = tags(d, 'det').map((det) => { const p = tags(det, 'prod')[0];
      return { codigo: g(p, 'cProd'), desc: g(p, 'xProd'), ncm: g(p, 'NCM'), cfop: g(p, 'CFOP'), ean: /^\d{8,14}$/.test(g(p, 'cEAN')) ? g(p, 'cEAN') : '', un: g(p, 'uCom').toUpperCase(), qtd: Number(g(p, 'qCom')) || 0, vUnit: Number(g(p, 'vUnCom')) || 0, vTot: Number(g(p, 'vProd')) || 0, fonte: 'xml', duvidas: [], conf: 100 }; });
    return {
      chave: (inf.getAttribute('Id') || '').replace(/\D/g, '') || g(d, 'chNFe'), numero: g(ide, 'nNF'), serie: g(ide, 'serie'), emissao: (g(ide, 'dhEmi') || g(ide, 'dEmi')).slice(0, 10), natureza: g(ide, 'natOp'),
      fornecedor: g(emit, 'xNome'), fantasia: g(emit, 'xFant'), cnpj: g(emit, 'CNPJ') || g(emit, 'CPF'), ie: g(emit, 'IE'), endEmit: end(emit, 'enderEmit'),
      destNome: g(dest, 'xNome'), destCnpj: g(dest, 'CNPJ') || g(dest, 'CPF'), endDest: end(dest, 'enderDest'),
      itens, valor: Number(g(tot, 'vNF')) || 0, vProd: Number(g(tot, 'vProd')) || 0, vDesc: Number(g(tot, 'vDesc')) || 0, vFrete: Number(g(tot, 'vFrete')) || 0, vICMS: Number(g(tot, 'vICMS')) || 0, vIPI: Number(g(tot, 'vIPI')) || 0,
      dups: tags(d, 'dup').map((x) => ({ n: g(x, 'nDup'), venc: g(x, 'dVenc'), valor: Number(g(x, 'vDup')) || 0 })),
      transp: g(transp, 'xNome'), placa: g(transp, 'placa'), pesoL: Number(g(transp, 'pesoL')) || 0, pesoB: Number(g(transp, 'pesoB')) || 0,
      infAdic: g(d, 'infCpl'), protocolo: g(d, 'nProt'), autorizada: g(d, 'cStat') === '100'
    };
  }
  const fmtCnpj = (c) => String(c || '').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  const dataBr = (k) => k ? k.slice(8, 10) + '/' + k.slice(5, 7) + '/' + k.slice(0, 4) : '';
  // visualização da nota montada pelo XML (no formato da DANFE)
  function verNotaXml(n, xmlTexto, depois) {
    const brl = (v) => 'R$ ' + (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const cx = (t, v) => '<div style="border:1px solid #bbb;padding:3px 6px;min-width:0"><div style="font-size:9px;color:#666;text-transform:uppercase">' + t + '</div><div style="font-size:12px;word-break:break-word">' + (v || '&nbsp;') + '</div></div>';
    const html = '<h3>Nota fiscal (XML)</h3><div style="background:#fff;color:#111;border:1px solid #999;border-radius:6px;padding:8px;font-family:Arial,sans-serif;display:flex;flex-direction:column;gap:4px">' +
      '<div style="display:grid;grid-template-columns:2fr 1fr;gap:4px">' + cx('Emitente', '<b>' + esc(n.fornecedor) + '</b><br>' + esc(n.endEmit)) + cx('DANFE · NF-e', 'Nº <b>' + esc(n.numero) + '</b> · Série ' + esc(n.serie)) + '</div>' +
      cx('Chave de acesso', '<span style="font-family:monospace">' + esc(n.chave.replace(/(\d{4})/g, '$1 ')) + '</span>') +
      '<div style="display:grid;grid-template-columns:2fr 1fr;gap:4px">' + cx('Natureza da operação', esc(n.natureza)) + cx('Protocolo', esc(n.protocolo) + (n.autorizada ? ' ✓' : '')) + '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px">' + cx('CNPJ emitente', fmtCnpj(n.cnpj)) + cx('IE', esc(n.ie)) + cx('Emissão', dataBr(n.emissao)) + '</div>' +
      cx('Destinatário', '<b>' + esc(n.destNome) + '</b> · ' + fmtCnpj(n.destCnpj) + '<br>' + esc(n.endDest)) +
      (n.dups.length ? cx('Fatura', n.dups.map((x) => esc(x.n) + ' · vence ' + dataBr(x.venc) + ' · ' + brl(x.valor)).join('<br>')) : '') +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">' + cx('Valor dos produtos', brl(n.vProd)) + cx('ICMS', brl(n.vICMS)) + cx('<b>Valor da nota</b>', '<b>' + brl(n.valor) + '</b>') + '</div>' +
      (n.transp || n.placa ? cx('Transportador', esc(n.transp) + (n.placa ? ' · placa ' + esc(n.placa) : '') + (n.pesoL ? ' · peso líq. ' + S.fmtNum(n.pesoL) : '')) : '') +
      '<div style="font-size:9px;color:#666;text-transform:uppercase;margin-top:4px">Dados dos produtos / serviços</div>' +
      '<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;font-size:11px"><tr>' + ['Cód.', 'Descrição', 'NCM', 'CFOP', 'Un', 'Qtd', 'V. unit', 'V. total'].map((t) => '<th style="border:1px solid #bbb;padding:2px 4px;background:#f3f3f3;text-align:left">' + t + '</th>').join('') + '</tr>' +
      n.itens.map((it) => '<tr>' + [esc(it.codigo), esc(it.desc), esc(it.ncm), esc(it.cfop), esc(it.un), S.fmtNum(it.qtd), brl(it.vUnit), brl(it.vTot)].map((v, k) => '<td style="border:1px solid #bbb;padding:2px 4px' + (k >= 5 ? ';text-align:right;white-space:nowrap' : '') + '">' + v + '</td>').join('') + '</tr>').join('') + '</table></div>' +
      (n.infAdic ? cx('Informações complementares', esc(n.infAdic)) : '') + '</div>' +
      (xmlTexto ? '<button class="btn sec2" data-m="baixarXml">Baixar o XML</button>' : '') + '<button class="btn" data-m="ok">Fechar</button>';
    modal(html, { ok: () => { fecharModal(); if (depois) depois(); }, baixarXml: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xmlTexto], { type: 'application/xml' })); a.download = 'NFe' + n.chave + '.xml'; a.click(); } });
  }
  const nfVazia = () => ({ numero: '', chave: '', info: null, foto: null, semNota: false, lendo: false, sug: null, boleto: null, semBoleto: false, mini: null, paginas: null, nfItens: null, xml: null, pagto: 'boleto', vencPg: '' });
  const nfInfoHtml = (st) => { const i = st.info; return i ? (i.chave ? (i.valida ? '✓ Chave válida · ' : '⚠ Chave com dígito errado · ') : '') + 'NF nº <b>' + esc(i.numero) + '</b>' + (i.serie ? ' · série ' + esc(i.serie) : '') + (i.cnpj ? ' · CNPJ ' + esc(i.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')) : '') : ''; };
  // pf: prefixo das outras notas da mesma entrega ('x1', 'x2'…): muda os ids e as ações do bloco
  function nfBlocoHtml(st, pf, titulo) {
    if (pf) return nfBlocoHtml(st).replace(/(id|for)="(nf|bol)-/g, '$1="$2' + pf + '-').replace(/data-m="/g, 'data-m="' + pf).replace('<b>Nota fiscal</b>', '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>' + esc(titulo || 'Outra nota fiscal') + '</b><button class="lnk perigo" data-m="nfOutraTirar" data-n="' + pf + '">Tirar esta nota</button></div>');
    return '<div class="card" id="nf-bloco" style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;border-left:4px solid ' + (st.semNota ? '#B3261E' : (st.foto || st.info) ? 'var(--green)' : 'var(--line)') + '">' +
      '<b>Nota fiscal</b>' +
      (st.semNota ? '<span style="color:#B3261E;font-size:14px">Chegou sem nota.</span>' :
        (st.foto ? '<span style="font-size:13px">' + I.pdf.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + (/pdf/.test(st.foto.tipo) ? ' Nota escaneada em PDF' : ' Foto da nota anexada') + (st.lendo ? ' · lendo o código de barras…' : '') + '</span>' + miniHtml(st.mini) : '') +
        '<div class="grid2"><button class="btn sec2 peq" data-m="nfFoto">' + I.camera + (st.foto ? 'Escanear de novo' : 'Escanear a nota') + '</button><button class="btn sec2 peq" data-m="nfArq">' + I.pdf + 'Arquivo</button></div>' +
        '<input type="file" id="nf-cam" accept="image/*" capture="environment" hidden><input type="file" id="nf-arq" accept="application/pdf,image/*" hidden>' +
        '<div class="campo" style="margin:0"><label class="lbl" for="nf-num">Número ou chave de acesso da NF</label><input id="nf-num" class="inp" inputmode="numeric" value="' + esc(st.chave || st.numero) + '" placeholder="Ex.: 103070 ou os 44 números da chave" autocomplete="off"></div>' +
        '<span class="dica" id="nf-info" style="margin:0">' + nfInfoHtml(st) + '</span>' +
        (st.xml && st.xmlAviso ? '<div class="aviso warn" style="margin:0;font-size:13px">' + esc(st.xmlAviso) + '</div>' : '') +
        (st.xml ? '<span style="font-size:14px;color:var(--green)">✓ XML da nota anexado · ' + plural(st.xml.nota.itens.length, 'produto', 'produtos') + ' · ' + valorPedTxt({ valor: st.xml.nota.valor }) + '</span><button class="lnk" data-m="xmlVer" style="align-self:flex-start">Ver a nota (XML)</button>'
          : '<div class="grid2"><button class="btn sec2 peq" data-m="xmlFsist">🔎 Baixar XML no FSist</button><button class="btn sec2 peq" data-m="xmlArq">📎 Anexar XML</button></div>') +
        '<input type="file" id="nf-xml" accept=".xml,text/xml,application/xml" hidden>' +
        (st.nfItens ? '<span style="font-size:14px;color:var(--green)">✓ ' + plural(st.nfItens.filter((x) => !x.ignorar).length, 'produto da nota ligado', 'produtos da nota ligados') + ' ao sistema</span><button class="lnk" data-m="nfLer" style="align-self:flex-start">Revisar os produtos da nota</button>'
          : (st.paginas || st.numero ? '<button class="btn peq" data-m="nfLer">' + I.busca + 'Ler os produtos da nota</button>' : '') + (st.digitar ? '<button class="btn sec2 peq" data-m="nfDigitar">✍ Digitar os produtos</button>' : '')) +
        (!st.nfItens && st.sug ? '<button class="btn sec2 peq" data-m="nfPreencher">Preencher com o que veio na nota (' + plural(st.sug.n, 'item', 'itens') + ')</button>' : '')) +
      '<button class="lnk" data-m="nfSem" style="align-self:flex-start">' + (st.semNota ? 'Tem nota, sim' : 'Chegou sem nota') + '</button>' +
      '<div style="border-top:1px solid var(--line);padding-top:8px;display:flex;flex-direction:column;gap:6px"><b style="font-size:14px">Pagamento</b>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">' + [['boleto', 'Boleto', 'pgForma'], ['cartao', 'Cartão', 'pgForma'], ['pix', 'Pix', 'pgForma'], ['dinheiro', 'Dinheiro', 'bolSem']].map(([v, t, a]) => '<button class="btn ' + ((st.pagto || 'boleto') === v ? '' : 'sec2 ') + 'peq" style="padding:0 4px" data-m="' + a + '" data-v="' + v + '" aria-pressed="' + ((st.pagto || 'boleto') === v) + '">' + t + '</button>').join('') + '</div>' +
        ((st.pagto || 'boleto') !== 'boleto' ? '<div class="campo" style="margin:0"><label class="lbl" for="nf-venc">' + (st.pagto === 'cartao' ? 'Vencimento (fatura do cartão)' : st.pagto === 'pix' ? 'Data do pagamento (ou vencimento, se for pagar depois)' : 'Data do pagamento') + '</label><input id="nf-venc" type="date" class="inp" value="' + esc(st.vencPg || '') + '"' + (st.vencPg ? '' : ' style="border-color:#B26A00"') + '></div>' : '') +
      ((st.pagto || 'boleto') === 'boleto' ?       '<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:14px"><b>Boleto</b> <span class="dica" style="margin:0;color:' + (st.semBoleto ? '#B3261E' : st.boleto ? 'var(--green)' : 'var(--quiet)') + '">' + (st.semBoleto ? 'sem boleto (pago na hora)' : st.boleto ? '✓ escaneado' + (st.boleto.valor ? ' · ' + valorPedTxt({ valor: st.boleto.valor }) : '') + (st.boleto.vencimento ? ' · vence ' + S.fmtData(S.deKey(st.boleto.vencimento), true).slice(0, 5) : '') : 'obrigatório') + '</span></span>' +
        (st.semBoleto ? '' : '<button class="btn sec2 peq" style="width:auto;padding:0 12px" data-m="bolEscanear">' + I.camera + (st.boleto ? 'Trocar' : 'Escanear') + '</button>') + '</div>' +
        (st.boleto ? miniHtml(st.boleto.mini) : '') +
        (!st.semBoleto ? (st.boletosMais || []).map((b, k) => '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dashed var(--line);padding-top:6px"><span style="font-size:14px"><b>Boleto ' + (k + 2) + '</b> <span class="dica" style="margin:0;color:var(--green)">✓' + (b.valor ? ' ' + valorPedTxt({ valor: b.valor }) : '') + (b.vencimento ? ' · vence ' + S.fmtData(S.deKey(b.vencimento), true).slice(0, 5) : '') + '</span></span><button class="lnk" data-m="bolTirar" data-i="' + k + '">Tirar</button></div>' + miniHtml(b.mini)).join('') : '') +
        (st.boleto && !st.semBoleto ? '<button class="btn sec2 peq" data-m="bolMais">' + I.camera + '+ Outro boleto (parcela)</button>' : '') +
        (!st.semBoleto && st.xml && st.xml.nota.dups.length > 1 ? '<span class="dica" style="margin:0">A nota tem <b>' + st.xml.nota.dups.length + ' parcelas</b> (' + st.xml.nota.dups.map((d) => dataBr(d.venc).slice(0, 5)).join(', ') + ')' + ((st.boleto ? 1 : 0) + (st.boletosMais || []).length >= st.xml.nota.dups.length ? ': todos os boletos escaneados.' : ': escaneie um boleto para cada.') + '</span>' : '')  + '</div>' : '') + '</div></div>';
  }
  // ações do bloco da nota dentro de um modal (st = estado; redesenhar(m) = desenha o modal de novo; p = pedido)
  // escaneia um boleto e lê o código de barras (valor e vencimento)
  // troca o formato (realçado / P&B / cor) das páginas e refaz o PDF
  async function refazerNoModo(paginas, modo) {
    const pgs = paginas.map((c) => Scan.trocarModo(c, modo));
    return { paginas: pgs, dados: await blobParaDataUrl(Scan.pdf(pgs)) };
  }
  async function escanearBoleto(nome) {
    const r = await escanearDocumento('Escanear o boleto', nome || 'boleto'); if (!r) return null;
    toast('Lendo o código de barras do boleto…');
    let cod = r.paginas[0] ? await lerCodigoBoletoDaImagem(r.paginas[0]) : '';
    if (!cod && r.paginas[0]) {
      // não leu as barras: lê a linha digitável escrita no boleto, tentando os formatos
      try {
        toast('Lendo os números do boleto…');
        const prim = r.paginas[0]._modo || 'realce', ordem = [prim].concat(Scan.MODOS.filter((m) => m !== prim));
        for (const m of ordem) {
          const pg = r.paginas[0]._alta ? Scan.filtrar(Scan.reduzir(r.paginas[0]._alta, 2400), m) : r.paginas[0];
          const l = linhaDoTexto(await lerTextoDasPaginas([pg], null, m));
          if (l) { cod = lerBoleto(l).codigo; if (m !== prim && r.paginas[0]._alta) { const nv = await refazerNoModo(r.paginas, m); r.paginas = nv.paginas; r.dados = nv.dados; } break; }
          if (!r.paginas[0]._alta && !window.__ocrFake) break;
        }
      } catch (e) { /* sem internet para o leitor de texto: digita */ }
    }
    const b = cod ? lerBoleto(cod) : null;
    toast(b ? 'Boleto lido: ' + valorPedTxt({ valor: b.valor }) + (b.vencimento ? ', vence ' + S.fmtData(S.deKey(b.vencimento), true).slice(0, 5) : '') + '.' : 'Boleto guardado. Não consegui ler o código de barras: dá para digitar a linha depois, no pedido.');
    return Object.assign({ arquivo: { nome: r.nome, tipo: r.tipo, dados: r.dados }, mini: miniDeCanvas(r.paginas) }, b || {});
  }
  function nfAcoes(st, p, redesenhar, aoPreencher, reabrir, aoNf, pf) {
    pf = pf || ''; const idn = (x) => 'nf' + pf + '-' + x;
    // boleto sem valor ou vencimento lido: usa a parcela da nota (XML) na mesma ordem
    const completarPeloXml = (b, k) => { const d = st.xml && st.xml.nota.dups[k]; if (d) { if (!b.valor) b.valor = d.valor; if (!b.vencimento) b.vencimento = d.venc; } return b; };
    const buscar = async (m) => {
      st.sug = null; if (!st.numero || !(p.itens || []).length) return;
      const c = await S.conciliarNfPedido(Object.assign({}, p, { nf: { numero: st.numero } }));
      if (c && c.achou) { const ok = c.itens.filter((x) => x.nf); if (ok.length) { st.sug = { n: ok.length, c }; redesenhar(m); } }
    };
    const definir = (txt, m) => { const i = S.lerChaveNfe(txt); st.info = i; st.numero = i ? i.numero : ''; st.chave = i ? i.chave : ''; buscar(m); };
    const foto = async (f, m) => {
      try { st.foto = await lerArquivoRomaneio(f); } catch (e) { toast(e.message); return; }
      st.lendo = /^image/.test(st.foto.tipo); redesenhar(m);
      if (st.lendo) { const ch = await lerChaveDaFoto(st.foto.dados); st.lendo = false; if (ch) { definir(ch, m); toast('Chave da nota lida pelo código de barras.'); } else toast('Não consegui ler o código de barras: digite o número da nota.'); redesenhar(m); }
    };
    return {
      __aoNf: aoNf,
      nfFoto: async () => {
        const r = await escanearDocumento('Escanear a nota fiscal', 'NF'); if (reabrir) reabrir(); const m = $('.modal-fundo'); if (!r) return;
        st.foto = { nome: r.nome, tipo: r.tipo, dados: r.dados }; st.mini = miniDeCanvas(r.paginas); st.paginas = r.paginas; st.nfItens = null; st.lendo = true; if (m) redesenhar(m);
        toast('Lendo o código de barras da nota…');
        let ch = r.paginas[0] ? await lerChaveDoCanvas(r.paginas[0]) : '', comoLeu = 'pelo código de barras', trocou = '';
        if (!ch) {
          // não leu as barras: lê o texto da nota (chave e produtos) no formato que ficar melhor
          try {
            toast('Lendo a nota…');
            const best = await lerNotaMelhor(r.paginas, (pc) => { const t = $('.toast'); if (t) t.textContent = 'Lendo a nota… ' + pc + '%'; });
            if (best) {
              st.ocr = best; ch = best.chave; comoLeu = 'pelo texto da nota';
              if (best.modo !== r.paginas[0]._modo && r.paginas[0]._alta) { const nv = await refazerNoModo(r.paginas, best.modo); st.paginas = nv.paginas; st.foto = Object.assign({}, st.foto, { dados: nv.dados }); st.mini = miniDeCanvas(nv.paginas); trocou = ' Formato que leu melhor: ' + NOME_MODO[best.modo] + '.'; }
            }
          } catch (e) { /* sem internet para o leitor de texto */ }
        }
        st.lendo = false; const m2 = $('.modal-fundo');
        const numTxt = !ch && st.ocr ? numeroDoTexto(st.ocr.linhas) : '';
        if (ch) { definir(ch, m2); toast('Chave da nota lida ' + comoLeu + '.' + trocou); }
        else if (numTxt) { definir(numTxt, m2); toast('Não deu para ler a chave, mas li o número da nota: ' + numTxt + '. Confira.' + trocou); }
        else toast('Nota escaneada. Não consegui ler a chave: digite o número da nota.' + trocou);
        if (m2) redesenhar(m2);
      },
      bolEscanear: async () => { const b = await escanearBoleto('boleto'); if (reabrir) reabrir(); if (b) { st.boleto = completarPeloXml(b, 0); st.semBoleto = false; } const m = $('.modal-fundo'); if (m) redesenhar(m); },
      bolMais: async () => { const b = await escanearBoleto('boleto-' + ((st.boletosMais || []).length + 2)); if (reabrir) reabrir(); if (b) { st.boletosMais = (st.boletosMais || []).concat([completarPeloXml(b, (st.boletosMais || []).length + 1)]); } const m = $('.modal-fundo'); if (m) redesenhar(m); },
      bolTirar: (b, m) => { st.boletosMais.splice(Number(b.dataset.i), 1); redesenhar(m); },
      nfLer: async () => {
        const loja = S.lojaEstoquePedido(p), cnpj = (st.xml && st.xml.nota.cnpj) || (st.info && st.info.cnpj) || p.fornecedor || '';
        let itens = st.nfItens ? st.nfItens.map((x) => Object.assign({}, x, { certeza: 'escolhido' })) : [];
        if (!itens.length && st.xml) itens = S.ligarItensNf(loja, cnpj, st.xml.nota.itens.map((x) => Object.assign({}, x)));
        if (!itens.length && st.numero) itens = await S.itensNfSaipos(loja, st.numero, p.dia);
        if (!itens.length) {
          if (!st.paginas) { toast('Escaneie a nota para o app ler os produtos.'); return; }
          try {
            toast('Lendo os produtos da nota…');
            const best = st.ocr || await lerNotaMelhor(st.paginas, (pc) => { const t = $('.toast'); if (t) t.textContent = 'Lendo os produtos da nota… ' + pc + '%'; });
            st.ocr = best;
            if (best && best.modo !== (st.paginas[0] && st.paginas[0]._modo) && st.paginas[0] && st.paginas[0]._alta) { const nv = await refazerNoModo(st.paginas, best.modo); st.paginas = nv.paginas; st.foto = Object.assign({}, st.foto, { dados: nv.dados }); st.mini = miniDeCanvas(nv.paginas); }
            itens = S.ligarItensNf(loja, cnpj, best ? best.itens.map((x) => Object.assign({}, x)) : []);
            if (!st.info && best && best.chave) definir(best.chave, $('.modal-fundo'));
            else if (!st.numero && best) { const n = numeroDoTexto(best.linhas); if (n) definir(n, $('.modal-fundo')); }
          } catch (e) { toast('Não consegui ler: ' + e.message); return; }
          if (!itens.length) { toast('Não achei os produtos na foto. Escaneie de novo, bem reta e com luz, ou adicione os produtos à mão.'); }
        }
        itens = await perguntarProdutos(itens, loja);
        revisarItensNf(itens, loja, cnpj, 'Produtos da nota' + (st.numero ? ' nº ' + st.numero : ''), (r) => {
          if (r) { st.nfItens = r; if (aoNf) aoNf(r); }
          if (reabrir) reabrir();
        });
      },
      nfDigitar: () => {
        const loja = S.lojaEstoquePedido(p), cnpj = (st.info && st.info.cnpj) || p.fornecedor || '';
        const itens = (st.nfItens || []).map((x) => Object.assign({}, x, { certeza: 'escolhido' }));
        if (!itens.length) itens.push({ desc: '', un: 'UN', qtd: 0, vUnit: 0, itemId: '', certeza: '', duvidas: [], novo: true, fonte: 'manual', fator: 0 });
        revisarItensNf(itens, loja, cnpj, 'Produtos da entrega', (r) => { if (r) { st.nfItens = r; if (aoNf) aoNf(r); } if (reabrir) reabrir(); });
      },
      xmlFsist: async () => {
        const ch = st.chave || '';
        if (ch) { try { await navigator.clipboard.writeText(ch); toast('Chave copiada: cole no FSist, baixe o XML e volte para anexar.'); } catch (e) { toast('Chave: ' + ch); } }
        else toast('Escaneie a nota ou digite a chave antes, para colar no FSist.');
        window.open('https://www.fsist.com.br/', '_blank', 'noopener');
      },
      xmlArq: (b, m) => { const x = $('#' + idn('xml'), m); if (x) { x.value = ''; x.click(); } },
      xmlVer: () => { if (st.xml) verNotaXml(st.xml.nota, st.xml.texto, () => { if (reabrir) reabrir(); }); },
      bolSem: (b, m) => { if (st.pagto === 'dinheiro') { st.pagto = 'boleto'; st.semBoleto = false; } else { st.pagto = 'dinheiro'; st.semBoleto = true; st.boleto = null; st.boletosMais = []; if (!st.vencPg) st.vencPg = S.diaKey(new Date()); } redesenhar(m); },
      pgForma: (b, m) => { const v = b.dataset.v; st.pagto = v; st.semBoleto = v !== 'boleto'; if (v !== 'boleto') { st.boleto = null; st.boletosMais = []; if (!st.vencPg && v === 'pix') st.vencPg = S.diaKey(new Date()); if (v === 'cartao' && st.vencPg === S.diaKey(new Date())) st.vencPg = ''; } redesenhar(m); },
      nfArq: (b, m) => { const x = $('#' + idn('arq'), m); if (x) x.click(); },
      nfSem: (b, m) => { st.semNota = !st.semNota; redesenhar(m); },
      nfPreencher: (b, m) => { if (st.sug && aoPreencher) aoPreencher(st.sug.c); st.sug = null; redesenhar(m); },
      nfInput: (el, m) => {
        if (el.id === idn('num')) { clearTimeout(st._t); st._t = setTimeout(() => { const tinha = !!st.sug; definir(el.value, m); const d = $('#' + idn('info'), m); if (d) d.innerHTML = nfInfoHtml(st); if (tinha) redesenhar(m); }, 500); return true; }
        if ((el.id === idn('cam') || el.id === idn('arq')) && el.files && el.files[0]) { foto(el.files[0], m); return true; }
        if (el.id === idn('venc')) { st.vencPg = el.value; el.style.borderColor = el.value ? '' : '#B26A00'; return true; }
        if (el.id === idn('xml') && el.files && el.files[0]) {
          const f = el.files[0]; const fr = new FileReader();
          fr.onload = () => {
            let n; try { n = lerXmlNfe(String(fr.result)); } catch (e) { toast(e.message); return; }
            const lojaCnpj = String((S.lojaPorNome && S.lojaPorNome(p.loja || S.minhaLoja()) || {}).cnpj || '').replace(/\D/g, '');
            const avisos = [];
            if (st.chave && n.chave && st.chave !== n.chave) avisos.push('a chave deste XML é de outra nota (a escaneada é ' + (st.numero || '?') + ')');
            if (lojaCnpj && n.destCnpj && lojaCnpj !== n.destCnpj) avisos.push('o destinatário é o CNPJ ' + fmtCnpj(n.destCnpj) + ', não ' + (p.loja || 'esta loja'));
            const aplicar = () => {
              st.xml = { texto: String(fr.result), nota: n, nome: f.name }; st.nfItens = null; st.semNota = false;
              definir(n.chave || n.numero, m); toast('XML lido: NF ' + n.numero + ' · ' + plural(n.itens.length, 'produto', 'produtos') + '.');
              const mm = $('.modal-fundo'); if (mm) redesenhar(mm);
              setTimeout(() => { if (modalAcoes[pf + 'nfLer']) modalAcoes[pf + 'nfLer'](); }, 50); // já abre os produtos para ligar ao estoque
            };
            st.xmlAviso = avisos.length ? 'Atenção: ' + avisos.join(' e ') + '. Confira se é a nota desta entrega.' : '';
            aplicar();
          };
          fr.readAsText(f); return true;
        }
        return false;
      }
    };
  }
  // grava a nota no pedido (o arquivo vai para os anexos)
  function gravarBoletoNoPedido(q, b, sem) {
    if (sem) { if (q.boleto && q.boleto.anexo) S.excluirAnexo(q.boleto.anexo); q.boleto = { semBoleto: true, em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '' }; return; }
    if (!b) return;
    if (q.boleto && q.boleto.anexo && b.arquivo) S.excluirAnexo(q.boleto.anexo);
    const anexo = b.arquivo ? S.salvarAnexo(q.id, b.arquivo.nome, b.arquivo.tipo, b.arquivo.dados) : (q.boleto && q.boleto.anexo) || null;
    q.boleto = { anexo, codigo: b.codigo || '', linha: b.linha || '', valor: b.valor || 0, vencimento: b.vencimento || '', em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '' };
  }
  function gravarNfNoPedido(q, st) {
    gravarBoletoNoPedido(q, st.boleto, st.semBoleto);
    q.pagamento = { forma: st.pagto || (st.semBoleto ? 'dinheiro' : 'boleto'), vencimento: (st.pagto || 'boleto') === 'boleto' ? ((st.boleto && st.boleto.vencimento) || '') : (st.vencPg || '') };
    if (st.semBoleto) { (q.boletosExtra || []).forEach((b) => { if (b.anexo) S.excluirAnexo(b.anexo); }); delete q.boletosExtra; }
    else if (st.boletosMais) q.boletosExtra = st.boletosMais.map((b) => ({ anexo: b.anexo || (b.arquivo ? S.salvarAnexo(q.id, b.arquivo.nome, b.arquivo.tipo, b.arquivo.dados) : null), codigo: b.codigo || '', linha: b.linha || '', valor: b.valor || 0, vencimento: b.vencimento || '', em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '' }));
    if (st.nfItens) q.nfItens = st.nfItens;
    if (st.semNota) { q.nf = { semNota: true, em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '' }; return; }
    const anexo = st.foto ? S.salvarAnexo(q.id, 'NF ' + (st.numero || '') + ' ' + st.foto.nome, st.foto.tipo, st.foto.dados) : (q.nf && q.nf.anexo) || null;
    const i = st.info || {};
    let xml = (q.nf && q.nf.xml) || null;
    if (st.xml) { if (xml) S.excluirAnexo(xml); xml = S.salvarAnexo(q.id, 'NFe ' + (st.xml.nota.chave || st.numero) + '.xml', 'application/xml', 'data:application/xml;base64,' + btoa(unescape(encodeURIComponent(st.xml.texto)))); }
    const xn = st.xml ? st.xml.nota : null;
    q.nf = { numero: st.numero || (xn && xn.numero) || '', chave: st.chave || (xn && xn.chave) || '', cnpj: i.cnpj || (xn && xn.cnpj) || '', serie: i.serie || (xn && xn.serie) || '', emissao: (xn && xn.emissao) || i.emissao || '', anexo, xml,
      valor: xn ? xn.valor : ((q.nf && q.nf.valor) || 0), dups: xn ? xn.dups : ((q.nf && q.nf.dups) || []), fornecedorNome: xn ? xn.fornecedor : ((q.nf && q.nf.fornecedorNome) || ''), em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '' };
  }
  // outras notas da mesma entrega: cada uma com o seu arquivo, XML e boleto(s)
  function gravarOutrasNotas(q, outras) {
    const usadas = new Set(outras.map((o) => o.antigo).filter(Boolean));
    (q.nfsExtra || []).forEach((x) => { if (usadas.has(x)) return; [x.nf && x.nf.anexo, x.nf && x.nf.xml, x.boleto && x.boleto.anexo].concat((x.boletosExtra || []).map((b) => b.anexo)).filter(Boolean).forEach((a) => S.excluirAnexo(a)); });
    if (!outras.length) { delete q.nfsExtra; return; }
    q.nfsExtra = outras.map((o) => {
      const t = { id: q.id, nf: o.antigo ? o.antigo.nf : null, boleto: o.antigo ? o.antigo.boleto : null, boletosExtra: o.antigo ? o.antigo.boletosExtra : null };
      gravarNfNoPedido(t, Object.assign({}, o, { nfItens: null }));
      return { nf: t.nf, boleto: t.boleto || null, boletosExtra: t.boletosExtra || [], pagamento: t.pagamento || null };
    });
  }
  const nfFaltando = (st) => !st.semNota && !st.foto && !st.numero && !st.xml;
  const boletoFaltando = (st) => ((st.pagto || 'boleto') === 'boleto' && !st.semBoleto && !st.boleto) || ((st.pagto || 'boleto') !== 'boleto' && !st.vencPg);
  const MSG_BOLETO = 'Diga como foi o pagamento: escaneie o boleto, ou escolha Cartão, Pix ou Dinheiro com a data.';
  // conferência item a item da entrega do fornecedor (✓ chegou, ✗ não chegou, tocar no nome = quanto chegou)
  function receberPedidoItens(p, depois) {
    const itens = p.itens || [], rc = {}, mk = {}, vr = {}, uc = {}, fc = {};
    // unidade do item no estoque (para converter o que chegou: peça → kg, g → kg, cx → un…)
    const lojaR = S.lojaEstoquePedido(p), estR = (S.estoqueRel(lojaR) || { itens: [] }).itens;
    const unEstK = itens.map((i) => { const id = S.itemEstoqueDoPedido(lojaR, i), e = id && estR.find((x) => x.id === id); return String((e && e.unidade) || i.unidade || 'UN').toUpperCase(); });
    const UNS_REC = ['KG', 'G', 'UN', 'PÇ', 'L', 'ML', 'CX', 'PCT', 'FD', 'DZ', 'BD'];
    const unRec = (k) => uc[k] || unEstK[k];
    const fatorRec = (k) => { const u = unRec(k); if (S.unNorm(u) === S.unNorm(unEstK[k])) return 1; if (fc[k] > 0) return fc[k]; const f = S.fatorUn(u, unEstK[k], itens[k].nome); return f.certeza === 'igual' ? f.fator : 0; };
    const qEst = (k) => (Number(rc[k]) || 0) * (fatorRec(k) || 0);
    const marcaQ = (k) => { const q = Number(itens[k].qtd) || 0, v = unRec(k) === unEstK[k] ? (Number(rc[k]) || 0) : qEst(k); mk[k] = v >= q - 1e-9 ? 'ok' : v > 0 ? 'parte' : (Number(rc[k]) > 0 ? 'parte' : 'x'); };
    itens.forEach((i, k) => { if (Number(i.preco) > 0) vr[k] = Number(i.preco); });
    (p.conferencia || []).forEach((c, i) => { if (itens[i]) { if (Number(c.preco) > 0) vr[i] = Number(c.preco); if (c.unidadeRec) uc[i] = c.unidadeRec; if (Number(c.fator) > 0) fc[i] = Number(c.fator); rc[i] = c.recebida; mk[i] = c.recebida >= (Number(itens[i].qtd) || 0) ? 'ok' : c.recebida > 0 ? 'parte' : 'x'; } });
    let quem = S.perfil ? S.perfil.nome : '', obs = '';
    const nfSt = nfVazia(); if (!(p.itens || []).length) nfSt.digitar = true;
    if (p.nf) { if (p.nf.semNota) nfSt.semNota = true; else { nfSt.numero = p.nf.numero || ''; nfSt.chave = p.nf.chave || ''; nfSt.info = S.lerChaveNfe(p.nf.chave || p.nf.numero); } }
    // outras notas da mesma entrega (itens do pedido que vieram em notas separadas, cada uma com seu boleto)
    const outras = [];
    const novaOutra = (x) => { const o = nfVazia(); o.digitar = true; o.pf = 'x' + (++seqOutra);
      if (x) { if (x.nf) { o.numero = x.nf.numero || ''; o.chave = x.nf.chave || ''; o.info = S.lerChaveNfe(x.nf.chave || x.nf.numero); }
        if (x.boleto) { if (x.boleto.semBoleto) { o.semBoleto = true; o.pagto = 'dinheiro'; } else o.boleto = { codigo: x.boleto.codigo, linha: x.boleto.linha, valor: x.boleto.valor, vencimento: x.boleto.vencimento, anexo: x.boleto.anexo }; }
        if (x.pagamento) { o.pagto = x.pagamento.forma || o.pagto; if (o.pagto !== 'boleto') o.vencPg = x.pagamento.vencimento || ''; }
        o.boletosMais = (x.boletosExtra || []).map((b) => Object.assign({}, b)); o.antigo = x; }
      return o; };
    let seqOutra = 0;
    (p.nfsExtra || []).forEach((x, j) => { const o = novaOutra(x); const its = (p.nfItens || []).filter((it) => it.nfx === j + 1); if (its.length) o.nfItens = its; outras.push(o); });
    if (p.nfItens) nfSt.nfItens = outras.length ? p.nfItens.filter((it) => !it.nfx) : p.nfItens;
    // todos os produtos das notas juntos (cada um marcado com a nota de onde veio)
    const todosNfItens = () => { const r = (nfSt.nfItens || []).map((it) => { const c = Object.assign({}, it); delete c.nfx; if (nfSt.numero) c.nf = nfSt.numero; return c; });
      outras.forEach((o, j) => (o.nfItens || []).forEach((it) => r.push(Object.assign({}, it, { nfx: j + 1, nf: o.numero || '' })))); return r.length ? r : null; };
    if (p.boleto) { if (p.boleto.semBoleto) { nfSt.semBoleto = true; nfSt.pagto = 'dinheiro'; } else nfSt.boleto = { codigo: p.boleto.codigo, linha: p.boleto.linha, valor: p.boleto.valor, vencimento: p.boleto.vencimento }; }
    if (p.pagamento) { nfSt.pagto = p.pagamento.forma || nfSt.pagto; if (nfSt.pagto !== 'boleto') nfSt.vencPg = p.pagamento.vencimento || ''; }
    const un = (i) => String(i.unidade || 'UN').toLowerCase(), passo = (i) => /kg|^l$|lt/i.test(i.unidade || '') ? 0.5 : 1;
    const totalTxt = (k) => rc[k] > 0 && vr[k] > 0 ? '= <b>' + valorPedTxt({ valor: Math.round(rc[k] * vr[k] * 100) / 100 }) + '</b>' : '';
    const convTxt = (k) => fatorRec(k) > 0 && rc[k] > 0 ? '→ entra <b>' + S.fmtNum(Math.round(qEst(k) * 1000) / 1000) + ' ' + esc(unEstK[k].toLowerCase()) + '</b>' + (vr[k] > 0 ? ' a ' + valorPedTxt({ valor: Math.round(vr[k] / fatorRec(k) * 100) / 100 }) + '/' + esc(unEstK[k].toLowerCase()) : '') : '';
    const corpo = () => {
      const feitos = Object.keys(mk).length;
      if (!itens.length) return '<h3>Entrega sem pedido' + (p.fornecedor ? ' · ' + esc(p.fornecedor) : '') + '</h3><p class="dica" style="margin:0">Escaneie a nota (ou anexe o <b>XML</b>) e diga os produtos: <b>Ler os produtos da nota</b> ou <b>✍ Digitar os produtos</b>. No fim, diga como foi pago (boleto, cartão, Pix ou dinheiro) e o vencimento.</p>' +
        (todosNfItens() ? '<div class="card" style="padding:10px 12px;border-left:4px solid var(--green)"><b>' + plural(todosNfItens().filter((x) => !x.ignorar).length, 'produto vai', 'produtos vão') + ' entrar no estoque</b>' + todosNfItens().filter((x) => !x.ignorar).map((x) => '<div style="font-size:13px;display:flex;justify-content:space-between;gap:8px"><span>' + esc(x.desc) + '</span><b>' + S.fmtNum(x.qtd * (x.fator || 1)) + ' ' + esc(String(x.unEst || x.un || '').toLowerCase()) + '</b></div>').join('') + '</div>' : '') +
        nfBlocoHtml(nfSt) + outras.map((o, j) => nfBlocoHtml(o, o.pf, 'Nota fiscal ' + (j + 2))).join('') + '<button class="btn sec2 peq" data-m="nfOutra">+ Outra nota fiscal (itens que vieram em outra nota)</button>' +
        '<div class="campo"><label class="lbl" for="rc-nome">Quem recebeu</label><input id="rc-nome" class="inp" value="' + esc(quem) + '" autocomplete="name"></div>' +
        '<div class="campo"><label class="lbl" for="rc-obs">Observação (opcional)</label><input id="rc-obs" class="inp" value="' + esc(obs) + '"></div>' +
        '<button class="btn" data-m="fim">✓ Confirmar recebimento</button><button class="btn sec2" data-m="nao">Cancelar</button>';
      return '<h3>Conferir entrega · ' + esc(p.fornecedor) + '</h3><p class="dica" style="margin:0">Marque <b>✓</b> no que chegou e <b>✗</b> no que não chegou. Confira o <b>peso ou quantidade</b> e o <b>valor</b> de cada item. ' + feitos + ' de ' + itens.length + ' conferidos.</p>' +
        '<button class="btn sec2 peq" data-m="todos">✓ Chegou tudo</button>' +
        '<div style="max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:6px">' + itens.map((i, k) => {
          const q = Number(i.qtd) || 0, r = rc[k], m = mk[k];
          const cor = !m ? 'var(--line)' : m === 'ok' ? 'var(--green)' : '#B3261E';
          return '<div class="card" style="padding:8px 8px 8px 12px;border-left:4px solid ' + cor + ';display:flex;flex-direction:column;gap:2px"><div style="display:flex;align-items:center;gap:8px"><span class="tx" data-m="qtd" data-i="' + k + '" role="button" tabindex="0" style="cursor:pointer;display:flex;flex-direction:column;flex:1;min-width:0"><span class="t1">' + esc(i.nome) + '</span><span class="t2">Pedido: ' + S.fmtNum(q) + ' ' + esc(un(i)) +
            (m ? ' · <b style="color:' + cor + '">' + (m === 'x' ? 'não chegou' : 'chegou ' + S.fmtNum(r) + (unRec(k) !== unEstK[k] ? ' ' + esc(unRec(k).toLowerCase()) : '') + (m === 'parte' ? ' de ' + S.fmtNum(q) : '')) + '</b>' : '') + '</span></span>' +
            '<div class="marcas"><button class="marca ok" data-m="ok1" data-i="' + k + '" aria-pressed="' + (m === 'ok') + '" aria-label="Chegou: ' + esc(i.nome) + '">✓</button><button class="marca x" data-m="x1" data-i="' + k + '" aria-pressed="' + (m === 'x') + '" aria-label="Não chegou: ' + esc(i.nome) + '">✗</button></div></div>' +
            (m && m !== 'x' ? '<span style="display:flex;gap:6px;align-items:flex-end;margin-top:6px;flex-wrap:wrap" onclick="event.stopPropagation()"><label style="font-size:12px;color:var(--quiet);display:flex;flex-direction:column">Chegou<input class="inp" style="width:84px;min-height:38px" inputmode="decimal" data-rq="' + k + '" value="' + (r != null ? String(r).replace('.', ',') : '') + '"></label>' +
              '<label style="font-size:12px;color:var(--quiet);display:flex;flex-direction:column">Unidade<select class="inp" style="width:78px;min-height:38px;padding:0 4px" data-ru="' + k + '">' + UNS_REC.concat(UNS_REC.includes(unRec(k)) ? [] : [unRec(k)]).map((u) => '<option' + (u === unRec(k) ? ' selected' : '') + '>' + esc(u) + '</option>').join('') + '</select></label>' +
              '<label style="font-size:12px;color:var(--quiet);display:flex;flex-direction:column">Valor (R$/' + esc(unRec(k).toLowerCase()) + ')<input class="inp" style="width:96px;min-height:38px' + (vr[k] > 0 ? '' : ';border-color:#B26A00') + '" inputmode="decimal" data-rv="' + k + '" value="' + (vr[k] > 0 ? String(vr[k]).replace('.', ',') : '') + '" placeholder="?"></label>' +
              '<span data-rt="' + k + '" style="font-size:13px;padding-bottom:8px">' + totalTxt(k) + '</span></span>' +
              (S.unNorm(unRec(k)) !== S.unNorm(unEstK[k]) ? '<span style="display:flex;align-items:center;gap:6px;font-size:14px;flex-wrap:wrap;background:var(--bg2,#f6f1e7);border-radius:8px;padding:6px 8px;margin-top:4px" onclick="event.stopPropagation()">1 <b>' + esc(unRec(k)) + '</b> =<input class="inp" style="width:80px;min-height:36px' + (fatorRec(k) > 0 ? '' : ';border-color:#B26A00') + '" inputmode="decimal" data-rf="' + k + '" value="' + (fatorRec(k) > 0 ? String(fatorRec(k)).replace('.', ',') : '') + '" placeholder="?"><b>' + esc(unEstK[k].toLowerCase()) + '</b><span data-rc="' + k + '" class="dica" style="margin:0">' + convTxt(k) + '</span></span>' : '') : '') + '</div>';
        }).join('') + '</div>' +
        nfBlocoHtml(nfSt) + outras.map((o, j) => nfBlocoHtml(o, o.pf, 'Nota fiscal ' + (j + 2))).join('') + '<button class="btn sec2 peq" data-m="nfOutra">+ Outra nota fiscal (itens que vieram em outra nota)</button>' +
        '<div class="campo"><label class="lbl" for="rc-nome">Quem recebeu</label><input id="rc-nome" class="inp" value="' + esc(quem) + '" autocomplete="name"></div>' +
        '<div class="campo"><label class="lbl" for="rc-obs">Observação (opcional)</label><input id="rc-obs" class="inp" value="' + esc(obs) + '" placeholder="Ex.: tomate veio amassado"></div>' +
        '<button class="btn" data-m="fim">✓ Confirmar recebimento</button><button class="btn sec2" data-m="nao">Cancelar</button>';
    };
    const redesenhar = (m) => { const md = m.querySelector('.modal') || m, sc = md.querySelector('[style*="max-height"]'), top = sc ? sc.scrollTop : 0; md.innerHTML = corpo(); const sc2 = md.querySelector('[style*="max-height"]'); if (sc2) sc2.scrollTop = top; };
    const guardar = (m) => { const a = $('#rc-nome', m), b = $('#rc-obs', m); if (a) quem = a.value; if (b) obs = b.value; };
    const nfH = nfAcoes(nfSt, p, (m) => { guardar(m); redesenhar(m); }, (c) => {
      c.itens.forEach((x, k) => { if (!x.nf || mk[k]) return; rc[k] = x.nf.qtd; const q = Number(itens[k].qtd) || 0; mk[k] = x.nf.qtd >= q ? 'ok' : x.nf.qtd > 0 ? 'parte' : 'x'; });
      toast('Quantidades preenchidas pela nota. Confira o que chegou de verdade.');
    }, () => abrir(), (nfIt0) => {
      const nfIt = todosNfItens() || nfIt0 || [];
      const loja = S.lojaEstoquePedido(p), soma = {}; nfIt.forEach((x) => { if (x.itemId) soma[x.itemId] = (soma[x.itemId] || 0) + x.qtd; });
      const preco = {}; nfIt.forEach((x) => { if (x.itemId && x.vUnit > 0 && !preco[x.itemId]) preco[x.itemId] = Math.round(x.vUnit / (Number(x.fator) > 0 ? Number(x.fator) : 1) * 10000) / 10000; });
      const somaE = {}; nfIt.forEach((x) => { if (x.itemId) somaE[x.itemId] = (somaE[x.itemId] || 0) + x.qtd * (Number(x.fator) > 0 ? Number(x.fator) : 1); });
      itens.forEach((i, k) => { const id = S.itemEstoqueDoPedido(loja, i); if (!id) return; if (preco[id]) vr[k] = preco[id]; const v = somaE[id] || soma[id] || 0; rc[k] = Math.round(v * 1000) / 1000; const q2 = Number(i.qtd) || 0; mk[k] = v >= q2 ? 'ok' : v > 0 ? 'parte' : 'x'; });
      toast('Conferência preenchida com os produtos da nota.');
    });
    const preencherPelaNota = nfH.__aoNf;
    const ligarOutra = (o) => {
      const a = nfAcoes(o, p, (m) => { guardar(m); redesenhar(m); }, null, () => abrir(), () => { if (preencherPelaNota) preencherPelaNota(); }, o.pf);
      o.acoes = a;
      Object.keys(a).forEach((k) => { if (k === 'nfInput' || k === '__aoNf') return; h[o.pf + k] = (b, m) => { if (m) guardar(m); return a[k](b, m); }; });
    };
    const h = Object.assign({}, nfH, {
      nfOutra: (b, m) => { guardar(m); const o = novaOutra(); outras.push(o); ligarOutra(o); redesenhar(m); const x = m.querySelector('#nf' + o.pf + '-bloco'); if (x) x.scrollIntoView({ block: 'center' }); },
      nfOutraTirar: (b, m) => { guardar(m); const k = outras.findIndex((o) => o.pf === b.dataset.n); if (k < 0) return; const o = outras[k]; Object.keys(h).forEach((x) => { if (x.startsWith(o.pf) && /^x\d+[a-zA-Z]/.test(x)) delete h[x]; }); outras.splice(k, 1); redesenhar(m); },
      nfFoto: (b, m) => { guardar(m); nfH.nfFoto(b, m); },
      bolEscanear: (b, m) => { guardar(m); nfH.bolEscanear(b, m); },
      nfLer: (b, m) => { guardar(m); nfH.nfLer(b, m); },
      nao: () => { fecharModal(); if (p.semPedido) { const q = S.pedido(p.id); if (q && q.status === 'aguardando' && !(q.itens || []).length) S.excluirPedido(q.id); atualizar(); } },
      input: (el, m) => {
        if (nfH.nfInput(el, m)) return; for (const o of outras) if (o.acoes && o.acoes.nfInput(el, m)) return; if (el.id === 'rc-nome') quem = el.value; if (el.id === 'rc-obs') obs = el.value;
        const kq = el.dataset && el.dataset.rq, kv = el.dataset && el.dataset.rv;
        if (kq != null) { const k = Number(kq), v = numBr(el.value); rc[k] = v > 0 ? v : 0; marcaQ(k); }
        const ku = el.dataset && el.dataset.ru, kf = el.dataset && el.dataset.rf;
        if (ku != null) { const k = Number(ku); uc[k] = el.value; delete fc[k]; marcaQ(k); guardar(m); redesenhar(m); return; }
        if (kf != null) { const k = Number(kf), v = numBr(el.value); if (v > 0) fc[k] = v; else delete fc[k]; el.style.borderColor = v > 0 ? '' : '#B26A00'; marcaQ(k); const c = m.querySelector('[data-rc="' + k + '"]'); if (c) c.innerHTML = convTxt(k); return; }
        if (kv != null) { const k = Number(kv), v = numBr(el.value); if (v > 0) vr[k] = v; else delete vr[k]; el.style.borderColor = v > 0 ? '' : '#B26A00'; }
        const k2 = Number(kq != null ? kq : kv); if (kq != null || kv != null) { const t = m.querySelector('[data-rt="' + k2 + '"]'); if (t) t.innerHTML = totalTxt(k2); const c = m.querySelector('[data-rc="' + k2 + '"]'); if (c) c.innerHTML = convTxt(k2); }
      },
      todos: (b, m) => { guardar(m); itens.forEach((i, k) => { if (mk[k] !== 'x') { mk[k] = 'ok'; rc[k] = Number(i.qtd) || 0; delete uc[k]; delete fc[k]; } }); redesenhar(m); },
      ok1: (b, m) => { guardar(m); const k = Number(b.dataset.i); if (mk[k] === 'ok') { delete mk[k]; delete rc[k]; } else { mk[k] = 'ok'; rc[k] = Number(itens[k].qtd) || 0; delete uc[k]; delete fc[k]; } redesenhar(m); },
      x1: (b, m) => { guardar(m); const k = Number(b.dataset.i); if (mk[k] === 'x') { delete mk[k]; delete rc[k]; } else { mk[k] = 'x'; rc[k] = 0; } redesenhar(m); },
      qtd: (b, m) => { guardar(m); const k = Number(b.dataset.i), i = itens[k], q = Number(i.qtd) || 0;
        pedirQtd(i.nome, 'Pedido: ' + S.fmtNum(q) + ' ' + esc(un(i)) + '. Quanto chegou?', rc[k] != null ? rc[k] : q, passo(i), (v) => { rc[k] = v; marcaQ(k); abrir(); }); },
      fim: (b, m) => {
        guardar(m); quem = quem.trim(); obs = obs.trim();
        const falta = itens.map((i, k) => k).filter((k) => !mk[k]);
        if (falta.length) { toast('Falta conferir ' + plural(falta.length, 'item', 'itens') + ': marque ✓ ou ✗.'); return; }
        const semConv = itens.map((i, k) => k).filter((k) => rc[k] > 0 && !(fatorRec(k) > 0));
        if (semConv.length) { const k = semConv[0]; toast('Diga quanto vale 1 ' + unRec(k) + ' em ' + unEstK[k].toLowerCase() + ' (' + itens[k].nome + ').'); const x = m.querySelector('[data-rf="' + k + '"]'); if (x) { x.scrollIntoView({ block: 'center' }); x.focus(); } return; }
        const semValor = itens.map((i, k) => k).filter((k) => rc[k] > 0 && !(vr[k] > 0));
        if (semValor.length) { toast('Coloque o valor que chegou de: ' + semValor.map((k) => itens[k].nome).slice(0, 3).join(', ') + (semValor.length > 3 ? '…' : '') + '.'); const x = m.querySelector('[data-rv="' + semValor[0] + '"]'); if (x) { x.scrollIntoView({ block: 'center' }); x.focus(); } return; }
        if (!itens.length && !((todosNfItens() || []).some((x) => x.itemId && !x.ignorar))) { toast(nfSt.semNota ? 'Entrega sem pedido precisa da nota: os produtos entram por ela.' : 'Leia os produtos da nota (XML ou foto) e ligue ao estoque antes de confirmar.'); const b2 = m.querySelector('#nf-bloco'); if (b2) b2.scrollIntoView({ block: 'center' }); return; }
        if (!quem) { toast('Escreva quem recebeu.'); $('#rc-nome', m).focus(); return; }
        if (nfFaltando(nfSt)) { toast('Escaneie a nota fiscal ou digite o número. Se não veio nota, toque em "Chegou sem nota".'); const b2 = m.querySelector('#nf-bloco'); if (b2) b2.scrollIntoView({ block: 'center' }); return; }
        if (boletoFaltando(nfSt)) { toast(MSG_BOLETO); const b3 = m.querySelector('#nf-bloco'); if (b3) b3.scrollIntoView({ block: 'center' }); return; }
        for (let j = 0; j < outras.length; j++) { const o = outras[j], b4 = m.querySelector('#nf' + o.pf + '-bloco');
          if (o.semNota || nfFaltando(o)) { toast('Nota fiscal ' + (j + 2) + ': escaneie a nota ou digite o número (ou tire esta nota).'); if (b4) b4.scrollIntoView({ block: 'center' }); return; }
          if (boletoFaltando(o)) { toast('Nota fiscal ' + (j + 2) + ': ' + MSG_BOLETO); if (b4) b4.scrollIntoView({ block: 'center' }); return; } }
        const conf = itens.map((i, k) => ({ produtoId: i.produtoId || '', nome: i.nome, unidade: i.unidade || '', pedida: Number(i.qtd) || 0, recebida: Number(rc[k]) || 0, preco: Number(vr[k]) || 0, precoPedido: Number(i.preco) || 0,
          unidadeRec: unRec(k), unidadeEst: unEstK[k], fator: fatorRec(k) || 1, recebidaEst: Math.round(qEst(k) * 1000) / 1000, precoEst: vr[k] > 0 && fatorRec(k) > 0 ? Math.round(vr[k] / fatorRec(k) * 10000) / 10000 : 0 }));
        const naUn = (c) => c.unidadeRec && S.unNorm(c.unidadeRec) !== S.unNorm(c.unidadeEst) ? c.recebidaEst : c.recebida;
        const dif = conf.filter((c) => Math.abs(naUn(c) - c.pedida) > 1e-9 || (c.unidadeRec && S.unNorm(c.unidadeRec) !== S.unNorm(c.unidadeEst)));
        const resumo = dif.map((c) => c.nome + ': ' + (c.recebida === 0 ? 'não chegou' : 'chegou ' + S.fmtNum(c.recebida) + (c.unidadeRec && S.unNorm(c.unidadeRec) !== S.unNorm(c.unidadeEst) ? ' ' + String(c.unidadeRec).toLowerCase() + ' (= ' + S.fmtNum(c.recebidaEst) + ' ' + String(c.unidadeEst).toLowerCase() + ')' : '') + ' de ' + S.fmtNum(c.pedida) + ' ' + String(c.unidade || '').toLowerCase())).join('; ');
        const q = S.pedido(p.id);
        Object.assign(q, { status: dif.length ? 'problema' : 'recebido', recebidoPor: quem, recebidoEm: new Date().toISOString(), recebidoUid: S.perfil ? S.perfil.uid : '', obsRecebimento: [resumo, obs].filter(Boolean).join(' · '), conferencia: conf });
        gravarNfNoPedido(q, nfSt);
        gravarOutrasNotas(q, outras); if (outras.length) q.nfItens = todosNfItens() || undefined; if (!q.nfItens) delete q.nfItens;
        if (q.semPedido) {
          if (!q.fornecedor) q.fornecedor = (nfSt.xml && (nfSt.xml.nota.fantasia || nfSt.xml.nota.fornecedor)) || (q.nf && q.nf.cnpj ? 'CNPJ ' + fmtCnpj(q.nf.cnpj) : 'Fornecedor');
          q.status = 'recebido'; q.obsRecebimento = ['Entrega sem pedido', obs].filter(Boolean).join(' · ');
          const its = (todosNfItens() || []).filter((x) => !x.ignorar); q.valor = (q.nf && q.nf.valor && !outras.length) ? q.nf.valor : (q.nf && q.nf.valor && outras.every((o, j) => q.nfsExtra[j].nf.valor)) ? Math.round((q.nf.valor + q.nfsExtra.reduce((a, x) => a + x.nf.valor, 0)) * 100) / 100 : Math.round(its.reduce((a, x) => a + (x.vTot || x.qtd * x.vUnit || 0), 0) * 100) / 100;
        }
        S.salvarPedido(q); fecharModal();
        const fim2 = () => { if (depois) depois(); else atualizar(); };
        darEntradaPedido(q.id, (r) => { toast((dif.length ? 'Entrega conferida com ' + plural(dif.length, 'diferença', 'diferenças') : 'Entrega conferida') + (r && r.n ? ' · entrada de ' + plural(r.n, 'item', 'itens') + ' no estoque.' : '.')); enviarFinanceiro(q.id, 'enviar'); fim2(); });
      }
    });
    outras.forEach(ligarOutra);
    const abrir = () => modal(corpo(), h);
    abrir();
  }
  // dá entrada no estoque com o que chegou; se algum item do pedido não estiver ligado a um item do estoque, pergunta qual é
  function darEntradaPedido(id, fim) {
    const falta = S.itensSemEstoqueNoPedido(id), q = S.pedido(id);
    if (!falta.length) { fim(S.entradaPedido(id)); return; }
    const est = (S.estoqueRel(S.lojaEstoquePedido(q)) || { itens: [] }).itens.slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), esc2 = {};
    const opts = '<option value="">— escolha o item do estoque —</option>' + est.map((i) => '<option value="' + esc(i.id) + '">' + esc(i.nome) + ' (' + esc(String(i.unidade || '').toLowerCase()) + ')</option>').join('') + '<option value="-">Não dar entrada deste item</option>';
    modal('<h3>Dar entrada no estoque</h3><p class="dica" style="margin:0">' + plural(falta.length, 'item do pedido não está ligado', 'itens do pedido não estão ligados') + ' a um item do estoque de ' + esc(S.lojaEstoquePedido(q)) + '. Escolha qual é (o app lembra da próxima vez).</p>' +
      falta.map((f) => '<div class="campo"><label class="lbl" for="ep-' + f.k + '">' + esc(f.nome) + ' · chegou ' + S.fmtNum(f.recebida) + ' ' + esc(String(f.unidade || '').toLowerCase()) + '</label><select id="ep-' + f.k + '" class="inp" data-ep="' + f.k + '">' + opts + '</select></div>').join('') +
      '<button class="btn" data-m="ok">✓ Dar entrada</button><button class="btn sec2" data-m="nao">Agora não</button>', {
      input: (el) => { if (el.dataset && el.dataset.ep != null) esc2[el.dataset.ep] = el.value; },
      nao: () => { fecharModal(); const r = S.entradaPedido(id, Object.fromEntries(falta.map((f) => [f.k, '']))); fim(r); },
      ok: () => {
        const sem = falta.filter((f) => !esc2[f.k]); if (sem.length) { toast('Escolha o item de: ' + sem.map((f) => f.nome).join(', ') + ' (ou "Não dar entrada").'); return; }
        fecharModal(); fim(S.entradaPedido(id, Object.fromEntries(falta.map((f) => [f.k, esc2[f.k] === '-' ? '' : esc2[f.k]]))));
      }
    });
  }
  function receberPedido(p, depois) {
    if (pedRecebido(p)) {
      modal('<h3>' + esc(p.fornecedor) + '</h3><p>' + statusPedTxt(p) + (p.obsRecebimento ? '<br>' + esc(p.obsRecebimento) : '') + '</p>' +
        '<button class="btn sec2" data-m="desfazer">Desfazer conferência</button><button class="btn" data-m="ok">Fechar</button>', {
        ok: fecharModal,
        desfazer: () => { const n = S.desfazerEntradaPedido(p.id); if (n) toast('Entrada no estoque desfeita (' + plural(n, 'item', 'itens') + ').'); if (p.financeiro && p.financeiro.status === 'enviado') enviarFinanceiro(p.id, 'desfazer'); const q = S.pedido(p.id); Object.assign(q, { status: 'aguardando', recebidoPor: '', recebidoEm: '', recebidoUid: '', obsRecebimento: '' }); S.salvarPedido(q); fecharModal(); toast('Conferência desfeita.'); if (depois) depois(); else atualizar(); }
      });
      return;
    }
    if ((p.itens || []).length) { receberPedidoItens(p, depois); return; }
    let quem = S.perfil ? S.perfil.nome : '', obs = '', stv = 'recebido';
    const nfSt = nfVazia();
    if (p.nf) { if (p.nf.semNota) nfSt.semNota = true; else { nfSt.numero = p.nf.numero || ''; nfSt.chave = p.nf.chave || ''; nfSt.info = S.lerChaveNfe(p.nf.chave || p.nf.numero); } }
    if (p.nfItens) nfSt.nfItens = p.nfItens;
    if (p.boleto) { if (p.boleto.semBoleto) nfSt.semBoleto = true; else nfSt.boleto = { codigo: p.boleto.codigo, linha: p.boleto.linha, valor: p.boleto.valor, vencimento: p.boleto.vencimento }; }
    const corpo = () => '<h3>Conferir entrega</h3><p style="margin:0"><b>' + esc(p.fornecedor) + '</b> · ' + esc(p.loja) + (p.seq ? ' · pedido nº ' + S.numPedido(p) : '') + '</p>' +
      '<div class="campo"><label class="lbl" for="rc-nome">Quem recebeu</label><input id="rc-nome" class="inp" value="' + esc(quem) + '" autocomplete="name"></div>' +
      nfBlocoHtml(nfSt) +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Como chegou"><button data-m="st" data-v="recebido" aria-pressed="' + (stv === 'recebido') + '">✓ Tudo certo</button><button data-m="st" data-v="problema" aria-pressed="' + (stv === 'problema') + '">Com problema</button></div>' +
      '<div class="campo"><label class="lbl" for="rc-obs">Observação (opcional)</label><input id="rc-obs" class="inp" value="' + esc(obs) + '" placeholder="Ex.: faltou 1 caixa de tomate"></div>' +
      '<button class="btn" data-m="ok">✓ Confirmar recebimento</button><button class="btn sec2" data-m="nao">Cancelar</button>';
    const abrir = () => modal(corpo(), h);
    const nfH = nfAcoes(nfSt, p, (m) => { const b2 = m.querySelector('#nf-bloco'); if (b2) b2.outerHTML = nfBlocoHtml(nfSt); }, null, () => abrir());
    const h = Object.assign({}, nfH, {
      input: (el, m) => { if (nfH.nfInput(el, m)) return; if (el.id === 'rc-nome') quem = el.value; if (el.id === 'rc-obs') obs = el.value; },
      st: (b, m) => { stv = b.dataset.v; m.querySelectorAll('[data-m=st]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); },
      nao: fecharModal,
      ok: (b, m) => {
        quem = quem.trim(); obs = obs.trim();
        if (!quem) { toast('Escreva quem recebeu.'); $('#rc-nome', m).focus(); return; }
        if (stv === 'problema' && !obs) { toast('Conte qual foi o problema.'); $('#rc-obs', m).focus(); return; }
        if (nfFaltando(nfSt)) { toast('Escaneie a nota fiscal ou digite o número. Se não veio nota, toque em "Chegou sem nota".'); return; }
        if (boletoFaltando(nfSt)) { toast(MSG_BOLETO); const b3 = m.querySelector('#nf-bloco'); if (b3) b3.scrollIntoView({ block: 'center' }); return; }
        const q = S.pedido(p.id);
        Object.assign(q, { status: stv || 'recebido', recebidoPor: quem, recebidoEm: new Date().toISOString(), recebidoUid: S.perfil ? S.perfil.uid : '', obsRecebimento: obs });
        gravarNfNoPedido(q, nfSt);
        S.salvarPedido(q); fecharModal();
        const fim2 = () => { if (depois) depois(); else atualizar(); };
        if ((q.nfItens || []).length) darEntradaPedido(q.id, (r) => { toast('Entrega de ' + q.fornecedor + ' conferida' + (r && r.n ? ' · entrada de ' + plural(r.n, 'item', 'itens') + ' no estoque.' : '.')); enviarFinanceiro(q.id, 'enviar'); fim2(); });
        else { toast('Entrega de ' + q.fornecedor + ' conferida.'); enviarFinanceiro(q.id, 'enviar'); fim2(); }
      }
    });
    abrir();
  }
  // Romaneio: foto reduzida (JPEG) ou PDF até 5 MB
  function lerArquivoRomaneio(f) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = () => rej(new Error('Não foi possível ler ' + f.name));
      if (/^image\//.test(f.type)) {
        fr.onload = () => {
          const img = new Image();
          img.onload = () => {
            const max = 1800, k = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(img, 0, 0, c.width, c.height);
            res({ nome: f.name.replace(/\.[^.]+$/, '') + '.jpg', tipo: 'image/jpeg', dados: c.toDataURL('image/jpeg', 0.72) });
          };
          img.onerror = () => rej(new Error('Não foi possível abrir a foto ' + f.name));
          img.src = fr.result;
        };
      } else {
        if (f.size > 5 * 1024 * 1024) { rej(new Error(f.name + ' tem mais de 5 MB. Mande uma foto do romaneio ou um PDF menor.')); return; }
        fr.onload = () => res({ nome: f.name, tipo: f.type || 'application/pdf', dados: fr.result });
      }
      fr.readAsDataURL(f);
    });
  }
  async function abrirAnexo(a) {
    toast('Abrindo ' + a.nome + '…');
    try {
      const url = await S.lerAnexo(a);
      if (/^image\//.test(a.tipo)) {
        modal('<h3 style="word-break:break-all">' + esc(a.nome) + '</h3><img src="' + url + '" alt="Romaneio" style="width:100%;border-radius:10px;border:1px solid var(--line)"><button class="btn sec2" data-m="baixar">Baixar</button><button class="btn" data-m="ok">Fechar</button>', {
          ok: fecharModal, baixar: async () => { const b = await (await fetch(url)).blob(); salvarArquivo(a.nome, b); }
        });
        return;
      }
      const b = await (await fetch(url)).blob();
      if (!temBt() && !downloads) { const u = URL.createObjectURL(b); const w = window.open(u, '_blank', 'noopener'); if (w) { setTimeout(() => URL.revokeObjectURL(u), 60000); return; } }
      await salvarArquivo(a.nome, b);
    } catch (e) { toast('Não foi possível abrir o arquivo: ' + ((e && e.message) || e)); }
  }
  function viewListaPedidos() {
    if (ui.pedSem == null) ui.pedSem = 0;
    if (S.ehAdmin && !ui.pedNumerou) { ui.pedNumerou = true; setTimeout(() => S.numerarPedidosAntigos().then((n) => { if (n) { toast(plural(n, 'pedido antigo ganhou número', 'pedidos antigos ganharam número') + '.'); atualizar(); } }), 1500); }
    if (ui.pedAba === 'conf') return viewPedidosConferidos();
    if (ui.pedAba === 'bol') ui.pedAba = 'rec'; // o relatório de boletos para o DDA agora fica no app financeiro
    if (ui.pedAba === 'cot') ui.pedAba = 'rec';
    if (ui.pedLoja == null || S.lojas().length > 1) ui.pedLoja = ''; // multiloja: só os pedidos da loja em uso
    const ini = S.addDias(inicioSemana(new Date()), 7 * ui.pedSem), dias = Array.from({ length: 7 }, (_, i) => S.diaKey(S.addDias(ini, i)));
    const daLoja = (p) => !ui.pedLoja || S.norm(p.loja) === S.norm(ui.pedLoja);
    const daSemana = S.pedidos().filter((p) => p.dia >= dias[0] && p.dia <= dias[6]);
    const daSemLoja = daSemana.filter(daLoja), rec = daSemLoja.filter(pedRecebido).length, lista = daSemLoja.filter((p) => !pedRecebido(p));
    const fim = S.addDias(ini, 6), hoje = S.diaKey(new Date());
    const abas = S.lojas().length > 1 ? '' : '<div class="chips" role="tablist" aria-label="Loja" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' +
      [['', 'Todas']].concat(S.lojas().map((l) => [l.nome, l.nome])).map(([v, t]) => { const n = daSemana.filter((p) => (!v || S.norm(p.loja) === S.norm(v)) && !pedRecebido(p)).length;
        return '<button class="chip" role="tab" data-a="lojaP" data-v="' + esc(v) + '" aria-pressed="' + (S.norm(ui.pedLoja) === S.norm(v)) + '" style="white-space:nowrap">' + esc(t) + (n ? ' <b>' + n + '</b>' : '') + '</button>'; }).join('') + '</div>';
    let html = '<header class="hdr"><h1><span class="sup">Entregas de fornecedores</span>Pedidos da semana</h1></header><div class="sec">' +
      abasPedidos('rec') +
      '<a class="btn" href="#/pedidos/novo">' + I.mais + 'Novo pedido</a>' + '<button class="btn sec2" data-a="semPedido">📥 Entrega com nota que não está em Pedidos</button>' + finChaveHtml() +
      '<div class="card linha" style="padding:6px"><button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="sem" data-v="-1" aria-label="Semana anterior">‹</button>' +
      '<span class="tx" style="text-align:center"><span class="t1">' + (ui.pedSem === 0 ? 'Esta semana' : ui.pedSem === 1 ? 'Próxima semana' : ui.pedSem === -1 ? 'Semana passada' : 'Semana') + '</span><span class="t2">' + S.fmtData(ini, true).slice(0, 5) + ' a ' + S.fmtData(fim, true).slice(0, 5) + ' · ' + plural(lista.length, 'a receber', 'a receber') + (lista.some((p) => p.valor > 0) ? ' · ' + valorPedTxt({ valor: lista.reduce((a, p) => a + (Number(p.valor) || 0), 0) }) : '') + (rec ? ' · ' + rec + ' conferido' + (rec > 1 ? 's' : '') : '') + '</span></span>' +
      '<button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="sem" data-v="1" aria-label="Próxima semana">›</button></div>' + abas + '</div>';
    dias.forEach((k) => {
      const doDia = lista.filter((p) => p.dia === k);
      if (!doDia.length) return;
      html += '<div class="sec-t"><h2>' + fmtDia(k) + (k === hoje ? ' · hoje' : '') + '</h2><span class="dica">' + plural(doDia.length, 'pedido', 'pedidos') + '</span></div><div class="sec" style="padding-top:0">';
      doDia.forEach((p) => {
        const ok = pedRecebido(p);
        html += '<div class="card linha" style="gap:10px"><a href="#/pedidos/' + p.id + '" class="tx" style="color:inherit;text-decoration:none;min-width:0"><span class="t1">' + (p.seq ? '<span style="color:var(--quiet);font-weight:600">nº ' + S.numPedido(p) + '</span> ' : '') + esc(p.fornecedor || 'Sem empresa') + '</span>' + +
          '<span class="t2">' + esc(p.loja || '—') + ((p.anexos || []).length ? ' · ' + I.pdf.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + ' romaneio' : ' · sem romaneio') + '</span>' +
          (p.valor || p.prazo ? '<span class="t2">' + [valorPedTxt(p) ? '<b style="color:var(--ink,inherit)">' + valorPedTxt(p) + '</b>' : '', p.prazo ? prazoPedTxt(p) : ''].filter(Boolean).join(' · ') + '</span>' : '') +
          '<span class="t2">' + statusPedTxt(p) + '</span></a>' +
          '<button class="marca ' + (p.status === 'problema' ? 'x' : 'ok') + '" data-a="receber" data-id="' + p.id + '" aria-pressed="' + ok + '" aria-label="' + (ok ? 'Recebido' : 'Marcar como recebido') + ': ' + esc(p.fornecedor) + '">' + (ok ? (p.status === 'problema' ? '!' : '✓') : '') + '</button></div>';
      });
      html += '</div>';
    });
    const pend = lista, prob = daSemLoja.filter((p) => p.status === 'problema');
    if (pend.length || prob.length) {
      const diaAviso = Number(S.config().avisoPedidos.dia), ehDia = ui.pedSem === 0 && new Date().getDay() === diaAviso;
      html += '<div class="sec" style="padding-top:0"><div class="aviso ' + (ehDia && pend.length ? 'warn' : 'info') + '" style="display:flex;flex-direction:column;gap:8px"><span>' +
        (pend.length ? '<b>' + plural(pend.length, 'pedido ainda não entregue', 'pedidos ainda não entregues') + '</b>' : '') + (pend.length && prob.length ? ' e ' : '') + (prob.length ? '<b>' + plural(prob.length, 'com problema', 'com problema') + '</b>' : '') +
        (ehDia ? ' — hoje é dia do aviso semanal.' : ' nesta semana.') + '</span><button class="btn wpp peq" data-a="wppPend">' + I.wpp + 'Avisar no WhatsApp</button></div></div>';
    }
    if (!lista.length) html += '<div class="sec"><div class="vazio">' + (rec ? 'Todos os pedidos desta semana já foram conferidos. Veja na aba <b>Conferidos</b>.' : 'Nenhum pedido ' + (ui.pedLoja ? 'para ' + esc(ui.pedLoja) + ' ' : '') + 'nesta semana. Toque em <b>Novo pedido</b> para cadastrar uma entrega.') + '</div></div>';
    return { html, aba: 'pedidos', acoes: {
      pedAba: (b) => { ui.pedAba = b.dataset.v; atualizar(); },
      sem: (b) => { ui.pedSem += Number(b.dataset.v); atualizar(); },
      lojaP: (b) => { ui.pedLoja = b.dataset.v; atualizar(); },
      receber: (b) => { const p = S.pedido(b.dataset.id); if (p) receberPedido(p); },
      wppPend: () => {
        const li = (p) => '• ' + (p.seq ? 'nº ' + S.numPedido(p) + ' ' : '') + p.fornecedor + ' → ' + (p.loja || '—') + ' (' + fmtDia(p.dia) + ')' + (valorPedTxt(p) ? ' · ' + valorPedTxt(p) : '') + (p.obsRecebimento ? ' — ' + p.obsRecebimento : '');
        const txt = '*Pedidos da semana ' + S.fmtData(ini, true).slice(0, 5) + ' a ' + S.fmtData(fim, true).slice(0, 5) + (ui.pedLoja ? ' · ' + ui.pedLoja : '') + '*\n\n' +
          (pend.length ? '*Não entregues (' + pend.length + '):*\n' + pend.map(li).join('\n') + '\n\n' : 'Todos entregues ✓\n\n') +
          (prob.length ? '*Com problema (' + prob.length + '):*\n' + prob.map(li).join('\n') : '');
        window.open('https://wa.me/?text=' + encodeURIComponent(txt.trim()), '_blank', 'noopener');
      }
    } };
  }
  function abasPedidos(at) {
    const nConf = S.pedidos().filter(pedRecebido).length, nRec = S.pedidos().filter((p) => !pedRecebido(p)).length;
    return '<div class="seg" style="grid-template-columns:1fr 1fr" role="tablist" aria-label="Pedidos">' +
      '<button role="tab" data-a="pedAba" data-v="rec" aria-pressed="' + (at === 'rec') + '">A receber' + (nRec ? ' · ' + nRec : '') + '</button>' +
      '<button role="tab" data-a="pedAba" data-v="conf" aria-pressed="' + (at === 'conf') + '">Conferidos' + (nConf ? ' · ' + nConf : '') + '</button></div>';
  }
  // ===== Pedido da semana / cotação: itens com quanto tem em estoque e quanto pedir; preços de cada fornecedor; gera os pedidos =====
  // ===== Fichas técnicas (trazidas da Saipos): quanto de cada porção vai em cada pizza =====
  VIEWS.fichas = () => {
    ui.testeV = undefined; // o teste com as vendas é lido de novo ao abrir
    const F = S.fichasTecnicas(), b = S.norm(ui.fichaBusca || '');
    const doc = S.estoqueRel(S.lojaCotacao ? S.lojaCotacao() : S.minhaLoja());
    const temNoEstoque = (n) => !!(doc && (doc.itens || []).some((i) => S.norm(i.nome) === S.norm(n)));
    let html = '<header class="hdr"><a class="voltar" href="#/estoque" aria-label="Voltar">‹</a><h1><span class="sup">Estoque</span>Fichas técnicas</h1></header><div class="sec">';
    if (!F.lista.length) html += '<div class="vazio">Ainda não há fichas técnicas. Elas vêm da Saipos (Estoque › Ficha técnica).</div>';
    else {
      html += '<p class="dica" style="margin:0">Quantas porções de cada recheio vão em cada pizza, trazido da Saipos' + (F.atualizadoEm ? ' em ' + S.fmtData(new Date(F.atualizadoEm)) : '') + '. ' + plural(new Set(F.lista.map((f) => f.sabor)).size, 'sabor', 'sabores') + ', ' + plural(F.lista.length, 'tamanho', 'tamanhos') + '. Com isso o app vai calcular o que as vendas consomem.</p>' +
        (S.ehAdmin ? '<a class="btn sec2 peq" href="#/fichas-teste">Teste com as vendas de hoje (API)</a>' : '') +
        '<input class="inp" id="ficha-busca" placeholder="Buscar sabor ou recheio" value="' + esc(ui.fichaBusca || '') + '">';
      const tams = Array.from(new Set(F.lista.map((f) => f.tamanho))), tamSel = tams.includes(ui.fichaTam) ? ui.fichaTam : tams[0];
      const rot = (t) => t === 'Cidade' ? 'Cidade das Pizzas' : t;
      if (tams.length > 1) html += '<div class="chips" style="display:flex;gap:6px;flex-wrap:wrap">' + tams.map((t) => '<button type="button" class="chip' + (t === tamSel ? ' on' : '') + '" data-a="fichaTam" data-v="' + esc(t) + '" style="padding:8px 12px;border-radius:999px;border:1px solid #D8C9B4;font-weight:700;' + (t === tamSel ? 'background:#3B2A1A;color:#fff' : 'background:#fff') + '">' + esc(rot(t)) + ' (' + F.lista.filter((f) => f.tamanho === t).length + ')</button>').join('') + '</div>' +
        (tamSel === 'Cidade' ? '<p class="dica" style="margin:0">Porção usada nas pizzas da categoria Cidade das Pizzas (Recife, Olinda, Caruaru…) e no combo 2 pizzas + Coca: metade do recheio da grande.</p>' : '');
      const vis = F.lista.filter((f) => (tams.length < 2 || f.tamanho === tamSel) && (!b || S.norm(f.nome).includes(b) || f.itens.some((i) => S.norm(i.nome).includes(b))));
      let sab = null;
      vis.forEach((f) => {
        if (f.sabor !== sab) { sab = f.sabor; html += '<div class="sec-t" style="padding:8px 0 0"><h2 style="font-size:15px">' + esc(f.sabor) + '</h2></div>'; }
        html += '<button class="card" type="button" data-a="fichaVer" data-v="' + esc(f.id) + '" style="text-align:left;padding:10px 12px;display:flex;flex-direction:column;gap:4px;width:100%">' +
          '<span style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(f.tamanho) + '</b>' + (f.itens.some((i) => i.ajustado) ? '<span class="pill" style="background:#FDECC8;color:#7A4B00">ajustada no app</span>' : '') + '</span>' +
          '<span style="font-size:14px">' + (f.itens.length ? f.itens.map((i) => '<span style="white-space:nowrap">' + esc(S.fmtNum(i.q)) + '× ' + esc(i.nome.replace(/\s*PORÇÃO$/i, '').toLowerCase()) + (temNoEstoque(i.nome) ? '' : ' <b style="color:#B3261E" title="não está no estoque">!</b>') + '</span>').join(' · ') : '<span class="dica">sem recheio cadastrado</span>') + '</span>' +
          (f.variacoes.length ? '<span class="dica" style="margin:0">+ ' + plural(f.variacoes.length, 'variação', 'variações') + ' em combos/meia pizza</span>' : '') + '</button>';
      });
      if (!vis.length) html += '<div class="vazio">Nada com esse nome.</div>';
    }
    html += '</div>';
    return { html, aba: 'estoque', acoes: {
      fichaTam: (bt) => { ui.fichaTam = bt.dataset.v; atualizar(); },
      input: (el) => { if (el.id === 'ficha-busca') { ui.fichaBusca = el.value; atualizar(); setTimeout(() => { const i = $('#ficha-busca'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); } },
      fichaVer: (bt) => {
        const f = F.lista.find((x) => x.id === bt.dataset.v); if (!f) return;
        const edit = S.ehAdmin;
        modal('<h3>' + esc(f.nome) + '</h3><p class="dica" style="margin:0">Porções por pizza ' + esc(f.tamanho.toLowerCase()) + '.' + (f.produtos.length ? ' Usada em: ' + esc(f.produtos.slice(0, 6).join(', ')) + (f.produtos.length > 6 ? '…' : '') + '.' : '') + '</p>' +
          f.itens.map((i) => '<div style="display:flex;gap:8px;align-items:center"><span style="flex:1">' + esc(i.nome) + '</span>' + (edit ? '<input class="inp" data-fq="' + esc(i.insId) + '" inputmode="decimal" value="' + esc(String(i.q).replace('.', ',')) + '" style="width:80px;height:40px;text-align:center;font-weight:700">' : '<b>' + S.fmtNum(i.q) + '</b>') + '</div>').join('') +
          (f.variacoes.length ? '<p class="dica" style="margin:0"><b>Em combos ou meia pizza</b> a Saipos usa: ' + f.variacoes.map((v) => esc(v.itens.map((i) => S.fmtNum(i.q) + '× ' + i.nome.replace(/\s*PORÇÃO$/i, '').toLowerCase()).join(', '))).join(' · ') + '</p>' : '') +
          (edit ? '<p class="dica" style="margin:0">Coloque 0 para tirar o recheio. A mudança vale só no app (a Saipos não muda).</p><button class="btn" data-m="ok">Salvar</button>' + (f.itens.some((i) => i.ajustado) ? '<button class="btn sec2" data-m="volta">Voltar ao que está na Saipos</button>' : '') : '') +
          '<button class="lnk" data-m="nao">Fechar</button>', {
          nao: fecharModal,
          volta: () => { S.ajustarFicha(f.id, {}); fecharModal(); toast('Ficha voltou a ser a da Saipos.'); atualizar(); },
          ok: (b2, m) => { const it = {}; m.querySelectorAll('[data-fq]').forEach((el) => { const v = S.num(el.value); it[el.dataset.fq] = isFinite(v) && v >= 0 ? v : 0; }); S.ajustarFicha(f.id, it); fecharModal(); toast('Ficha salva.'); atualizar(); }
        });
      }
    } };
  };
  // TESTE: o que as vendas do dia (API da Saipos) baixariam pelas fichas técnicas. Não mexe no estoque.
  VIEWS['fichas-teste'] = () => {
    if (ui.testeV === undefined) { ui.testeV = null; S.testeVendasApi().then((t) => { ui.testeV = t || false; atualizar(); }); }
    let html = '<header class="hdr"><a class="voltar" href="#/fichas" aria-label="Voltar">‹</a><h1><span class="sup">Fichas técnicas</span>Teste com as vendas</h1></header><div class="sec">';
    const T = ui.testeV, VA = S.vendasApiInfo();
    if (VA.cfg && VA.cfg.ativo) {
      const u = VA.ultima, nv = u ? Object.values(u.lojas).reduce((a, r) => a + r.vendas, 0) : 0, nl = u ? Object.values(u.lojas).reduce((a, r) => a + r.linhas, 0) : 0;
      html += '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px;border-left:4px solid var(--green)"><b>Baixa das vendas pela API: ligada</b><span class="dica" style="margin:0">Desde ' + S.fmtData(S.deKey(VA.cfg.desde)) + ' · ' + esc((VA.cfg.lojas || []).join(', ')) + '. Só pedido concluído baixa; se for cancelado, o estoque volta.' + (u ? ' Última conferência às ' + S.fmtHora(new Date(u.em)) + ': ' + plural(nv, 'venda', 'vendas') + ', ' + plural(nl, 'movimentação nova', 'movimentações novas') + '.' : '') + '</span>' +
        (S.ehAdmin ? '<button class="btn sec2 peq" data-a="vendasApiAgora">Conferir agora</button>' : '') + '</div>';
    }
    if (T === null) html += '<div class="vazio">Carregando…</div>';
    else if (!T) html += '<div class="vazio">Ainda não tem teste. O robô do Google grava aqui as vendas do dia quando roda o teste.</div>';
    else {
      const R = S.consumoPelasVendas(T), lojas = Object.keys(R), sel = lojas.includes(ui.testeLoja) ? ui.testeLoja : lojas[0];
      html += '<div class="aviso info" style="margin:0"><b>Só teste: nada foi baixado do estoque.</b> Vendas de ' + S.fmtData(S.deKey(T.dia)) + ' pela API da Saipos (puxadas às ' + S.fmtHora(new Date(T.geradoEm)) + '), calculadas com as fichas técnicas. Olinda fica de fora.</div>' +
        '<div class="chips">' + lojas.map((l) => '<button class="chip" data-a="testeLoja" data-v="' + esc(l) + '" aria-pressed="' + (l === sel) + '">' + esc(l) + '</button>').join('') + '</div>';
      const r = R[sel], doc = S.estoqueRel(sel);
      if (r) {
        html += '<div class="card linha"><span class="tx"><span class="t1">' + plural(r.vendas, 'venda', 'vendas') + ' · ' + plural(r.pizzas, 'pizza/sabor com ficha', 'pizzas/sabores com ficha') + '</span><span class="t2">' + (r.cancelados ? plural(r.cancelados, 'item cancelado', 'itens cancelados') + ' (não contam)' : 'nenhum item cancelado') + '</span></span></div>';
        html += '<div class="sec-t" style="padding:4px 0 0"><h2>O que baixaria</h2></div>';
        const its = Object.entries(r.itens).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
        if (!its.length) html += '<div class="vazio">Nada.</div>';
        its.forEach(([n, q]) => { const it = doc && (doc.itens || []).find((i) => S.norm(i.nome) === S.norm(n));
          html += '<div class="card linha" style="padding:8px 14px"><span class="tx"><span class="t1">' + esc(n) + '</span><span class="t2">' + (it ? 'tem ' + S.fmtNum(it.atual) + ' ' + esc(String(it.unidade || '').toLowerCase()) + ' → ficaria ' + S.fmtNum(Math.round((Number(it.atual) - q) * 1000) / 1000) : '<b style="color:#B3261E">não está no estoque desta loja</b>') + '</span></span><b style="font-size:18px">−' + S.fmtNum(q) + '</b></div>'; });
        const sem = Object.entries(r.semFicha).sort((a, b) => b[1] - a[1]);
        if (sem.length) html += '<div class="sec-t" style="padding:8px 0 0"><h2>Sem ficha (não baixaria)</h2></div><p class="dica" style="margin:0">Produtos vendidos que não acharam ficha técnica nem item com o mesmo nome no estoque.</p>' +
          sem.map(([n, q]) => '<div class="card linha" style="padding:8px 14px"><span class="tx"><span class="t1">' + esc(n) + '</span></span><b>' + S.fmtNum(q) + '</b>' + '<button class="lnk" data-a="testeVinc" data-v="' + esc(n.replace(/^Opção: /, '')) + '" style="min-height:0;padding:4px 8px">Ligar a um item</button>' + (/^Opção: /.test(n) ? '' : '<button class="lnk" data-a="testeIgn" data-v="' + esc(n) + '" style="min-height:0;padding:4px 8px">Ignorar</button>') + '</div>').join('');
        if (r.ignorados) html += '<p class="dica" style="margin:0">' + plural(r.ignorados, 'venda de produto ignorado', 'vendas de produtos ignorados') + ' (não contam).</p>';
      }
    }
    html += '</div>';
    return { html, aba: 'estoque', acoes: { vendasApiAgora: async (b) => { b.disabled = true; b.textContent = 'Conferindo…'; const r = await S.aplicarVendasApi(true).catch(() => null); toast(r ? 'Vendas conferidas.' : 'Outro aparelho está conferindo agora. Tente em alguns minutos.'); atualizar(); }, testeLoja: (b) => { ui.testeLoja = b.dataset.v; atualizar(); }, testeVinc: (b) => {
        const nomeV = b.dataset.v, doc = S.estoqueRel(ui.testeLoja || (S.vendasApiInfo().cfg || {}).lojas?.[0] || S.lojaCotacao()) || { itens: [] };
        const itens = (doc.itens || []).slice().sort((x, y) => String(x.nome).localeCompare(String(y.nome), 'pt-BR'));
        const lista = (q) => itens.filter((i) => !q || S.norm(i.nome).includes(S.norm(q))).slice(0, 40).map((i) => '<button class="btn sec2 peq" data-m="vi" data-v="' + esc(i.nome) + '" style="justify-content:flex-start">' + esc(i.nome) + '</button>').join('');
        modal('<h2>Ligar “' + esc(nomeV) + '”</h2><p class="dica">Quando vender “' + esc(nomeV) + '”, baixa 1 de qual item do estoque? Vale para todas as lojas.</p><input class="inp" id="vi-b" placeholder="Buscar item" autofocus><div id="vi-l" style="display:flex;flex-direction:column;gap:4px;max-height:50vh;overflow:auto;margin-top:6px">' + lista('') + '</div><div class="acoes-modal"><button class="btn sec2" data-m="nao">Cancelar</button></div>', {
          input: (el, f) => { if (el.id === 'vi-b') $('#vi-l', f).innerHTML = lista(el.value); },
          vi: (x) => { S.vincularVendaItem(nomeV, x.dataset.v); fecharModal(); toast('“' + nomeV + '” agora baixa ' + x.dataset.v + '.'); atualizar(); },
          nao: () => fecharModal() });
      },
      testeIgn: (b) => { S.ignorarVendaProduto(b.dataset.v); toast(b.dataset.v + ' não entra mais na conta.'); atualizar(); } } };
  };
  VIEWS.cotacoes = () => { if (!S.podeCotar()) { setTimeout(() => ir('#/inicio'), 0); return { html: '', semNav: true }; } return viewListaCotacoes(); };
  function viewListaCotacoes() {
    const cs = S.cotacoes(), loja = S.lojaCotacao();
    let html = '<header class="hdr"><h1><span class="sup">Compras</span>Cotação</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Monte a lista de compras (ex.: da semana): o app mostra <b>quanto tem em estoque em ' + esc(loja) + '</b> de cada item e você diz <b>quanto vai pedir</b>. Mande para os fornecedores cotarem, anote os preços e o app mostra o mais barato e gera os pedidos.</p>' +
      '<button class="btn" data-a="cotNova">' + I.mais + 'Nova cotação · ' + esc(loja) + '</button>';
    if (!cs.length) html += '<div class="vazio">Nenhuma cotação ainda.</div>';
    cs.forEach((c) => {
      const its = c.itens.filter((i) => i.qtd > 0), tot = its.length;
      const porCat = CATS_COT.map((t) => [t, its.filter((i) => catCot(c, i) === t).length]).filter((x) => x[1]);
      html += '<a class="card linha" href="#/cotacao/' + c.id + '" style="text-decoration:none;color:inherit"><span class="tx"><span class="t1">' + (porCat.length ? esc(porCat.map((x) => x[0]).join(' · ')) + ' · ' : '') + 'semana de ' + S.fmtData(S.deKey(c.dia)) + '</span><span class="t2">' + (porCat.length > 1 ? esc(porCat.map((x) => x[0] + ' ' + x[1]).join(' · ')) : plural(tot, 'item', 'itens')) + ' · ' + plural((c.fornecedores || []).length, 'fornecedor', 'fornecedores') + (c.por ? ' · ' + esc(c.por) : '') + '</span></span>' +
        '<span class="pill" style="background:' + (c.status === 'fechada' ? '#E2F3E5;color:#1E6B2F' : '#FDECC8;color:#7A4B00') + '">' + (c.status === 'fechada' ? 'Pedidos gerados' : 'Em cotação') + '</span></a>';
    });
    html += '</div>';
    return { html, aba: 'cotacoes', acoes: {
      cotNova: () => { const c = S.novaCotacao(loja); c.modo = 'simples'; S.salvarCotacao(c); ir('#/cotacao/' + c.id); }
    } };
  }
  // pedidos gerados da cotação: cada um com o PDF no modelo da planilha para mandar ao fornecedor; vão para Pedidos › A receber (conferência na entrega)
  function cardsPedidosCot(c) {
    const ps = (c.pedidos || []).map((id) => S.pedido(id)).filter(Boolean);
    return '<div class="sec-t" style="padding:4px 0 0"><h2>Pedidos gerados</h2></div><p class="dica" style="margin:0">Mande cada pedido ao fornecedor. Eles já estão em <b>Pedidos › A receber</b> no dia da entrega, para conferir quando chegar.</p>' +
      ps.map((p) => '<div class="card" style="display:flex;flex-direction:column;gap:8px"><a href="#/pedidos/' + p.id + '" style="text-decoration:none;color:inherit;display:flex;justify-content:space-between;gap:8px"><span><b>nº ' + esc(S.numPedido(p)) + ' · ' + esc(p.fornecedor) + '</b><br><span class="dica">Entrega ' + S.fmtData(S.deKey(p.dia)) + ' · ' + plural((p.itens || []).length, 'item', 'itens') + (p.enviadoEm ? ' · <b style="color:var(--green)">enviado</b>' : '') + '</span></span><b>' + R2c(p.valor) + '</b></a>' +
        '<div class="grid2"><button class="btn sec2 peq" data-a="cotPedPdf" data-id="' + p.id + '">' + I.pdf + 'PDF</button><button class="btn wpp peq" data-a="cotPedWpp" data-id="' + p.id + '">' + I.wpp + 'Enviar ao fornecedor</button></div></div>').join('');
  }
  const UN_COT = ['un', 'cx', 'balde', 'kg'];
  // endereço público do app (o link do fornecedor tem que abrir no site, mesmo se a cotação for feita no APK ou em outra cópia)
  const URL_APP = 'https://victorrecife2008-del.github.io/programa-de-etiquetas/';
  const textoLink = (f, url) => '*Cotação · Pizzaria Matuta*\nOlá, ' + f.nome + '! Por favor, preencha os preços pelo link abaixo (não precisa de cadastro):\n' + url;
  function abrirWhatsTexto(txt) {
    const u = 'https://wa.me/?text=' + encodeURIComponent(txt);
    // com 'noopener' o navegador sempre devolve null: abre sem e corta o vínculo depois (senão o app saía da tela)
    const w = window.open(u, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* nada */ } } else { try { location.href = u; } catch (e) { /* nada */ } }
  }
  const nomeF = (i) => i.nomeCot || i.nome; // nome que o fornecedor vê (o produto continua o mesmo)
  const R2c = (v) => 'R$ ' + Number(v || 0).toFixed(2).replace('.', ',');
  const numBR = (v) => { const n = Number(String(v || '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  function estoqueDoItemCot(c, i) {
    const doc = S.estoqueRel(c.loja), p = i.produtoId && S.produto(i.produtoId), it = itemEstoqueDo(i.nome, doc) || (p && itemEstoqueDo(p.nome, doc));
    return it ? { atual: Number(it.atual) || 0, vendaDia: Number(it.vendaDia) || 0, minimo: Number(it.minimo) || 0, unidade: String(it.unidade || i.unidade || '').toLowerCase() } : null;
  }
  // categoria do item na cotação: Frios, Secos ou Bebidas (pelo grupo do estoque; dá para trocar no item)
  const CATS_COT = ['Frios', 'Secos', 'Bebidas'];
  function catCot(c, i) {
    if (CATS_COT.includes(i.cat)) return i.cat;
    const doc = S.estoqueRel(c.loja), p = i.produtoId && S.produto(i.produtoId), it = itemEstoqueDo(i.nome, doc) || (p && itemEstoqueDo(p.nome, doc));
    const g = S.norm(((it && it.grupo) || '') + ' ' + ((p && (p.categoria || p.grupo)) || '') + ' ' + i.nome);
    if (/bebida|refrigerante|cerveja|suco|agua mineral|água/.test(g)) return 'Bebidas';
    if (/bruto|frio|congel|porc|queijo|mussarela|presunto|carne|frango|bacon|calabresa|camar|lombo|peperon|catupiry|cream cheese|requeij|manteiga|leite|iogurte/.test(g)) return 'Frios';
    return 'Secos';
  }
  const ordCat = (c) => (a, b) => CATS_COT.indexOf(catCot(c, a)) - CATS_COT.indexOf(catCot(c, b));
  const cabCat = (t) => '<div class="sec-t" style="padding:4px 0 0"><h2 style="font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--green)">' + esc(t) + '</h2></div>';
  // sugere os itens que faltam (uso de 7 dias + mínimo − estoque); devolve quantos entraram
  function sugerirItensCot(c) {
    const doc = S.estoqueRel(c.loja); if (!doc) return -1;
    let n = 0;
    S.produtos().forEach((p) => {
      const it = itemEstoqueDo(p.nome, doc); if (!it || it.controla === false) return;
      const venda = Number(it.vendaDia) || 0, min = Number(it.minimo) || 0, atual = Number(it.atual) || 0;
      const precisa = Math.ceil(Math.max(0, venda * 7 + min - atual));
      if (!(precisa > 0)) return;
      const ex = c.itens.find((i) => i.produtoId === p.id);
      if (ex) { if (!ex.qtd) { ex.qtd = precisa; n++; } } else { c.itens.push({ chave: uidCot(), produtoId: p.id, nome: p.nome, unidade: String(it.unidade || unidadeDoProduto(p)).toLowerCase(), qtd: precisa }); n++; }
    });
    return n;
  }
  // mais barato por item entre os fornecedores com preço
  function melhoresCot(c) {
    const out = {};
    c.itens.forEach((i, k) => { let m = null; (c.fornecedores || []).forEach((f) => { const v = Number((f.precos || {})[i.chave]); if (v > 0 && (!m || v < m.v)) m = { f: f.nome, v }; }); out[i.chave] = m; });
    return out;
  }
  // respostas dos fornecedores pelo link: chegam e entram nos preços da cotação
  const ouvCot = new Map();
  // um fornecedor pode ter mais de um formulário (ex.: abriu o link em dois celulares): guarda todos, sem trocar um pelo outro
  const toksF = (f) => Array.from(new Set([f.token].concat(f.tokens || []).filter(Boolean)));
  function ouvirLinksCot(c) {
    if (c.linkGeral && !ouvCot.has('g:' + c.linkGeral)) {
      ouvCot.set('g:' + c.linkGeral, S.ouvirLinkGeral(c.linkGeral, (docs) => {
        const cc = S.cotacao(c.id); if (!cc || cc.status === 'fechada') return;
        cc.fornecedores = cc.fornecedores || []; let mudou = false;
        docs.filter((d) => d.autoCadastro && d.fornecedor).forEach((d) => {
          if (cc.fornecedores.some((f) => toksF(f).includes(d.token))) return;
          const mesmo = cc.fornecedores.find((f) => S.norm(f.nome) === S.norm(d.fornecedor));
          if (mesmo) { if (!mesmo.token) mesmo.token = d.token; else mesmo.tokens = toksF(mesmo).concat([d.token]).filter((t) => t !== mesmo.token); } else cc.fornecedores.push({ nome: String(d.fornecedor).slice(0, 60), precos: {}, prazo: '', token: d.token, autoCadastro: true, linkEm: d.criadoEm || '' });
          mudou = true; if (!mesmo) toast(d.fornecedor + ' entrou na cotação pelo link.');
        });
        if (mudou) { S.salvarCotacao(cc); ouvirLinksCot(cc); if (rota().nome === 'cotacao') atualizar(); }
      }));
    }
    (c.fornecedores || []).forEach((f) => toksF(f).filter((tk) => !ouvCot.has(tk)).forEach((tk) => {
      ouvCot.set(tk, S.ouvirLinkCotacao(tk, (d) => {
        if (!d || !d.respondidoEm) return;
        const cc = S.cotacao(c.id); if (!cc) return; const ff = (cc.fornecedores || []).find((x) => toksF(x).includes(tk)); if (!ff) return;
        ff.respLidas = ff.respLidas || {};
        if (ff.respLidas[tk] === d.respondidoEm || (!ff.respLidas[tk] && tk === ff.token && ff.respondidoEm === d.respondidoEm)) return; // já lida: não grava de novo
        ff.respLidas[tk] = d.respondidoEm;
        if (ff.respondidoEm && d.respondidoEm < ff.respondidoEm) { S.salvarCotacao(cc); return; } // resposta mais antiga de outro formulário não passa por cima da mais nova
        ff.respondidoEm = d.respondidoEm; ff.respPrecos = d.precos || {}; ff.marcas = Object.assign({}, ff.marcas || {}, d.marcas || {}); if (d.entrega) ff.entrega = d.entrega; ff.precos = Object.assign({}, ff.precos || {}, d.precos || {}); if (d.prazo) ff.prazo = d.prazo; ff.nomeContato = d.nomeContato || ''; ff.obsForn = d.obs || '';
        S.salvarCotacao(cc); toast(ff.nome + ' mandou os preços pelo link.'); if (rota().nome === 'cotacao') atualizar();
      }));
    }));
  }
  VIEWS.cotacao = (r) => {
    const c = S.cotacao(r.arg);
    if (c && c.status !== 'fechada') ouvirLinksCot(c);
    if (!c) { setTimeout(() => ir('#/cotacoes'), 0); return { html: '', semNav: true }; }
    const fechada = c.status === 'fechada', mel = melhoresCot(c), forns = c.fornecedores || [];
    const esc0 = (i) => (c.escolhas || {})[i.chave] || (mel[i.chave] && mel[i.chave].f) || '';
    const preco = (f, i) => Number((f.precos || {})[i.chave]) || 0;
    // rascunho do pedido de cada fornecedor (itens marcados, quantidade e preço editados antes de emitir)
    const rascF = (f) => {
      const cand = itensQ.filter((i) => !emitidoCot(i) && preco(f, i) > 0), aj = f.ajuste || {};
      const marc = new Set(Array.isArray(aj.marc) ? aj.marc.filter((k) => cand.some((i) => i.chave === k)) : cand.filter((i) => esc0(i) === f.nome).map((i) => i.chave));
      const q = {}, pr = {}; cand.forEach((i) => { q[i.chave] = (aj.q || {})[i.chave] != null ? aj.q[i.chave] : i.qtd; pr[i.chave] = (aj.p || {})[i.chave] != null ? aj.p[i.chave] : preco(f, i); });
      return { cand, marc, q, pr, editado: !!(f.ajuste && (Array.isArray(aj.marc) || Object.keys(aj.q || {}).length || Object.keys(aj.p || {}).length)) };
    };
    const emitidoCot = (i) => { const id = (c.emitidos || {})[i.chave]; const p = id && S.pedido(id); return p || null; };
    const itensQ = c.itens.filter((i) => i.qtd > 0).sort(ordCat(c));
    let html = '<header class="hdr sub"><a class="voltar" href="#/cotacoes" aria-label="Voltar">' + I.voltar + '</a><h1>Cotação</h1></header><div class="sec">' +
      '<div class="card linha"><span class="tx"><span class="t1">' + esc(CATS_COT.filter((t) => itensQ.some((i) => catCot(c, i) === t)).concat([c.loja]).join(' · ')) + ' · semana de ' + S.fmtData(S.deKey(c.dia)) + '</span><span class="t2">' + plural(itensQ.length, 'item para pedir', 'itens para pedir') + (c.por ? ' · ' + esc(c.por) : '') + (fechada ? ' · <b style="color:var(--green)">pedidos gerados</b>' : '') + '</span></span></div>';
    // 1. itens
    html += '<div class="sec-t" style="padding:6px 0 0"><h2>1. Itens</h2></div>';
    if (!c.itens.length) html += '<div class="vazio">Adicione os produtos ou use "Sugerir pelo estoque".</div>';
    let catAt1 = null;
    c.itens.map((i, k) => ({ i, k })).sort((a, b) => ordCat(c)(a.i, b.i)).forEach(({ i, k }) => {
      const ct = catCot(c, i); if (ct !== catAt1) { catAt1 = ct; html += cabCat(ct); }
      const e = estoqueDoItemCot(c, i), un = String(i.unidade || (e && e.unidade) || 'un').toLowerCase();
      html += '<div class="card" style="padding:8px 10px 8px 14px;display:flex;gap:8px;align-items:center"><span style="flex:1;min-width:0;display:flex;flex-direction:column"' + (fechada ? '' : ' data-a="cotNomear" data-i="' + k + '" role="button" tabindex="0" style="cursor:pointer"') + '><span style="font-weight:600">' + esc(nomeF(i)) + (fechada ? '' : ' <span aria-hidden="true" style="font-size:12px;color:var(--quiet)">✎</span>') + '</span>' + (i.nomeCot ? '<span class="dica" style="margin:0">Produto: ' + esc(i.nome) + '</span>' : '') +
        '<span class="dica" style="margin:0">' + (e ? 'Em estoque: <b style="color:' + (e.atual <= 0 ? '#B3261E' : 'inherit') + '">' + S.fmtNum(e.atual) + ' ' + esc(e.unidade || un) + '</b>' + (e.vendaDia ? ' · usa ~' + S.fmtNum(Math.round(e.vendaDia * 10) / 10) + '/dia' : '') : 'Sem estoque no sistema') + '</span></span>' +
        '<label style="display:flex;flex-direction:column;align-items:center;font-size:11px;color:var(--quiet)">Pedir<input class="inp" data-cq="' + k + '" inputmode="decimal" value="' + (i.qtd ? String(i.qtd).replace('.', ',') : '') + '" ' + (fechada ? 'disabled ' : '') + 'style="width:74px;height:42px;text-align:center;font-weight:700;font-size:16px"></label>' +
        (fechada ? '<span style="font-size:13px;width:30px">' + esc(un) + '</span>' : '<select class="inp" data-cu="' + k + '" aria-label="Unidade de ' + esc(nomeF(i)) + '" style="width:64px;height:42px;padding:0 4px;font-size:14px;font-weight:600">' +
          UN_COT.concat(UN_COT.includes(un) ? [] : [un]).map((u) => '<option value="' + esc(u) + '"' + (u === un ? ' selected' : '') + '>' + esc(u) + '</option>').join('') + '</select>') + (fechada ? '' : '<button class="lnk perigo" data-a="cotTirar" data-i="' + k + '" aria-label="Tirar ' + esc(i.nome) + '" style="min-height:0;padding:4px">✕</button>') + '</div>';
    });
    if (!fechada) html += '<div class="grid2"><button class="btn sec2 peq" data-a="cotAdd">' + I.mais + 'Adicionar produto</button><button class="btn sec2 peq" data-a="cotSugerir">Sugerir pelo estoque</button></div><button class="btn sec2 peq" data-a="cotColarLista">Colar uma lista (bloco de notas)</button>';
    // 2. fornecedores
    html += '<div class="sec-t" style="padding:10px 0 0"><h2>2. Cotação</h2></div>';
    if (itensQ.length) html += '<div class="grid2"><button class="btn sec2 peq" data-a="cotPdf">' + I.pdf + 'Lista em PDF</button><button class="btn sec2 peq" data-a="cotWpp">Mandar no WhatsApp</button></div>';
    forns.forEach((f, fi) => {
      const tot = itensQ.reduce((a, i) => a + preco(f, i) * i.qtd, 0), nP = itensQ.filter((i) => preco(f, i) > 0).length;
      const aberto = ui.cotForn === fi;
      html += '<div class="card" style="padding:10px 14px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><button class="lnk" data-a="cotAbrirF" data-i="' + fi + '" style="min-height:0;padding:0;font-weight:700;font-size:16px;text-align:left">' + (aberto ? '▾ ' : '▸ ') + esc(f.nome) + '</button><span style="white-space:nowrap;font-size:13px">' + nP + '/' + itensQ.length + ' preços · <b>' + R2c(tot) + '</b></span></div>' +
        (f.respondidoEm ? '<div><span class="pill" style="background:#E2F3E5;color:#1E6B2F">Respondeu pelo link</span>' + (f.entrega ? ' <span class="dica">Entrega ' + S.fmtData(S.deKey(f.entrega)) + (f.prazo ? ' · ' + esc(f.prazo) : '') + '</span>' : '') + '</div>' : !fechada && f.token ? '<div><span class="pill" style="background:#FDECC8;color:#7A4B00">Aguardando resposta</span></div>' : '') +
        (aberto ? itensQ.map((i) => { const m = mel[i.chave]; return '<label style="display:flex;align-items:center;gap:8px;font-size:14px"><span style="flex:1">' + esc(nomeF(i)) + ' <span class="dica">(' + S.fmtNum(i.qtd) + ' ' + esc(String(i.unidade || 'un').toLowerCase()) + ')</span>' + ((f.marcas || {})[i.chave] ? '<br><span class="dica">Marca: <b>' + esc(f.marcas[i.chave]) + '</b></span>' : '') + '</span>' +
            '<input class="inp" data-cp="' + fi + '|' + esc(i.chave) + '" inputmode="decimal" placeholder="R$ un." value="' + (preco(f, i) ? String(preco(f, i)).replace('.', ',') : '') + '" ' + (fechada ? 'disabled ' : '') + 'style="width:96px;height:40px;text-align:right' + (m && m.f === f.nome ? ';border-color:var(--green);font-weight:700' : '') + '"></label>'; }).join('') +
          '<label style="display:flex;align-items:center;gap:8px;font-size:14px"><span style="flex:1">Prazo de pagamento</span><input class="inp" data-cpz="' + fi + '" value="' + esc(f.prazo || '') + '" placeholder="Ex.: 14 dias" ' + (fechada ? 'disabled ' : '') + 'style="width:140px;height:40px"></label>' +
          (f.respondidoEm ? '<div class="aviso info" style="margin:0;font-size:13px">Respondeu pelo link em ' + S.fmtData(new Date(f.respondidoEm), true) + ' ' + S.fmtHora(new Date(f.respondidoEm)) + (f.nomeContato ? ' · ' + esc(f.nomeContato) : '') + (f.obsForn ? ' · ' + esc(f.obsForn) : '') + '</div>' : '') +
          (fechada ? '' : '<button class="btn sec2 peq" data-a="cotColar" data-i="' + fi + '">Colar a resposta do fornecedor</button><div class="grid2"><button class="btn sec2 peq" data-a="cotWppF" data-i="' + fi + '">Pedir cotação no WhatsApp</button><button class="btn sec2 peq perigo" data-a="cotTirarF" data-i="' + fi + '">Tirar fornecedor</button></div>') : '') + '</div>';
    });
    if (!fechada) html += '<button class="btn wpp" data-a="cotLinkGeral">' + I.wpp + 'Mandar link da cotação (lista de transmissão)</button>';
    if (!fechada) html += '<button class="btn sec2 peq" data-a="cotAddF">' + I.mais + 'Adicionar fornecedor</button>';
    // 3. comparação
    if (forns.length && itensQ.length) {
      html += '<div class="sec-t" style="padding:10px 0 0"><h2>3. Comparar e escolher</h2></div>';
      let totEsc = 0;
      let catAt3 = null;
      itensQ.forEach((i) => {
        const ct = catCot(c, i); if (ct !== catAt3) { catAt3 = ct; html += cabCat(ct); }
        const e = esc0(i), m = mel[i.chave], emi = emitidoCot(i);
        html += '<div class="card" style="padding:8px 12px;display:flex;flex-direction:column;gap:4px' + (emi ? ';opacity:.75' : '') + '"><span style="font-weight:600">' + esc(nomeF(i)) + ' <span class="dica">· ' + S.fmtNum(i.qtd) + ' ' + esc(String(i.unidade || 'un').toLowerCase()) + '</span>' + (emi ? ' <span class="pill" style="background:#E2F3E5;color:#1E6B2F">No pedido nº ' + esc(S.numPedido(emi)) + ' · ' + esc(emi.fornecedor) + '</span>' : '') + '</span><div class="chips">' +
          forns.map((f) => { const v = preco(f, i); if (!(v > 0)) return ''; if (f.nome === e) totEsc += v * i.qtd;
            return '<button class="chip" data-a="cotEsc" data-k="' + esc(i.chave) + '" data-v="' + esc(f.nome) + '" aria-pressed="' + (f.nome === e) + '"' + (fechada || emi ? ' disabled' : '') + '>' + esc(f.nome) + ' · ' + R2c(v) + ((f.marcas || {})[i.chave] ? ' · ' + esc(f.marcas[i.chave]) : '') + (m && m.f === f.nome ? ' ★' : '') + '</button>'; }).join('') +
          (forns.some((f) => preco(f, i) > 0) ? '' : '<span class="dica">Sem preço ainda</span>') + '</div></div>';
      });
      html += '<div class="card linha"><span class="tx"><span class="t1">Total escolhido</span><span class="t2">★ = mais barato</span></span><b style="font-size:18px">' + R2c(totEsc) + '</b></div>';
      // 4. emitir: um pedido por fornecedor, escolhendo os itens, e manda o PDF no WhatsApp
      if (!fechada) {
        const porF = forns.map((f, fi) => { const r = rascF(f); return { f, fi, r, itens: r.cand.filter((i) => r.marc.has(i.chave)) }; }).filter((x) => x.itens.length || forns.length <= 6 && x.r.cand.length);
        html += '<div class="sec-t" style="padding:10px 0 0"><h2>4. Emitir pedidos</h2></div><p class="dica" style="margin:0">Toque no fornecedor, confira os itens dele e o app gera o pedido e abre o WhatsApp com o PDF.</p>';
        if (!porF.length) html += '<div class="vazio">' + (itensQ.every((i) => emitidoCot(i)) ? 'Todos os itens já estão em pedidos.' : 'Escolha os fornecedores dos itens acima.') + '</div>';
        porF.forEach(({ f, fi, itens, r }) => {
          const tot = itens.reduce((a, i) => a + (r.pr[i.chave] || 0) * (r.q[i.chave] || 0), 0);
          html += '<div class="card linha" style="padding:10px 10px 10px 14px"><span class="tx"><span class="t1">' + esc(f.nome) + '</span><span class="t2">' + (itens.length ? plural(itens.length, 'item escolhido', 'itens escolhidos') + ' · ' + R2c(tot) : 'nenhum item escolhido') + (f.entrega ? ' · entrega ' + S.fmtData(S.deKey(f.entrega)) : '') + '</span></span>' +
            (r.editado ? '<span class="pill" style="background:#FDECC8;color:#7A4B00;margin-right:4px">editado</span>' : '') +
            '<div style="display:flex;flex-direction:column;gap:6px"><button class="btn sec2 peq" data-a="cotEmitir" data-i="' + fi + '" data-modo="editar" style="width:auto;padding:0 14px;min-height:38px">✎ Editar</button><button class="btn wpp peq" data-a="cotEmitir" data-i="' + fi + '" style="width:auto;padding:0 14px;min-height:38px">' + I.wpp + 'Emitir pedido</button></div></div>';
        });
        if (porF.filter((x) => x.itens.length).length > 1) html += '<button class="btn sec2 peq" data-a="cotGerar">Gerar todos os pedidos de uma vez</button>';
      }
      if ((c.pedidos || []).length) html += cardsPedidosCot(c);
    }
    if (!fechada && S.ehAdmin) html += '<button class="lnk perigo" data-a="cotExcluir" style="align-self:center">Apagar esta cotação</button>';
    if (!fechada) html += '<button class="btn sec2 peq" data-a="cotDigitar">Colar a resposta de um fornecedor (com o nome da empresa)</button>';
    if (forns.some((f) => itensQ.some((i) => preco(f, i) > 0))) html += '<button class="btn sec2 peq" data-a="cotTexto">Copiar as respostas (texto)</button>';
    if (c.modo === 'completo') html += '<button class="btn sec2 peq" data-a="cotModo" data-v="simples">Voltar ao modo simples</button>';
    html += '</div>';
    if (c.modo === 'simples') html = telaSimplesCot();
    function telaSimplesCot() {
      const respond = forns.filter((f) => f.respondidoEm || itensQ.some((i) => preco(f, i) > 0));
      const passo = fechada ? 4 : (ui.cotPasso || {})[c.id] || (respond.length ? 3 : c.linkGeral ? 2 : 1);
      const barra = '<div style="display:flex;gap:6px">' + ['O que comprar', 'Mandar', 'Pedidos'].map((t, k) => '<div style="flex:1;text-align:center;font-size:12px;' + (passo === k + 1 ? 'font-weight:700' : 'color:var(--quiet)') + '"><i style="display:block;height:6px;border-radius:6px;margin-bottom:4px;background:' + (passo >= k + 1 ? 'var(--green)' : 'var(--line)') + '"></i>' + (k + 1) + '. ' + t + '</div>').join('') + '</div>';
      const titulo = (t, sub) => '<h2 style="margin:4px 0 0;font-size:21px">' + t + '</h2>' + (sub ? '<p class="dica" style="margin:0">' + sub + '</p>' : '');
      const mais = (txt) => '<details class="card" style="padding:10px 14px;border:1px dashed var(--line);box-shadow:none"><summary style="font-weight:700;cursor:pointer">Mais opções</summary><p class="dica">' + txt + '</p><button class="btn sec2 peq" data-a="cotModo" data-v="completo">Abrir a tela completa</button></details>';
      let h = '<header class="hdr sub"><a class="voltar" href="#/cotacoes" aria-label="Voltar">' + I.voltar + '</a><h1>Cotação' + (c.tipoCot ? ' de ' + esc(c.tipoCot) : '') + ' · ' + esc(c.loja) + '</h1></header><div class="sec">' + barra;
      if (passo === 1) {
        h += titulo('O que vamos comprar?', 'Toque em "Adicionar item" para cada produto e coloque a quantidade no − e no +.');
        h += '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:8px"><b>Essa cotação é de quê?</b><div class="chips">' + CATS_COT.concat(['Tudo']).map((t) => '<button class="chip" data-a="cotSimTipo" data-v="' + t + '" aria-pressed="' + ((c.tipoCot || 'Tudo') === t) + '" style="font-size:15px;padding:8px 14px">' + t + '</button>').join('') + '</div></div>';
        if (!c.itens.length) h += '<div class="vazio">Nenhum item ainda.</div>';
        let cat = null;
        c.itens.slice().sort(ordCat(c)).filter((i) => !c.tipoCot || catCot(c, i) === c.tipoCot || i.qtd > 0).forEach((i) => {
          const ct = catCot(c, i); if (ct !== cat) { cat = ct; h += cabCat(ct); }
          const on = i.qtd > 0, e = estoqueDoItemCot(c, i), un = String(i.unidade || (e && e.unidade) || 'un').toLowerCase(), k = c.itens.indexOf(i);
          h += '<div class="card" style="padding:10px 10px 10px 12px;display:flex;gap:10px;align-items:center' + (on ? '' : ';opacity:.5') + '">' +
            '<button type="button" data-a="cotSimTog" data-k="' + esc(i.chave) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Tirar ' : 'Pôr ') + esc(nomeF(i)) + '" style="width:30px;height:30px;flex:none;border-radius:8px;border:2px solid var(--green);background:' + (on ? 'var(--green);color:#fff' : '#fff') + ';font-weight:800">' + (on ? '✓' : '') + '</button>' +
            '<span style="flex:1;min-width:0;cursor:pointer" data-a="cotNomear" data-i="' + k + '" role="button" tabindex="0" aria-label="Mudar o nome de ' + esc(nomeF(i)) + '"><b>' + esc(nomeF(i)) + '</b> <span aria-hidden="true" style="font-size:12px;color:var(--quiet)">✎</span>' + (i.nomeCot ? '<span class="dica" style="display:block;margin:0">Produto: ' + esc(i.nome) + '</span>' : '') + '<span class="dica" style="display:block;margin:0">' + (e ? 'tem ' + S.fmtNum(e.atual) + (e.minimo ? ' · mínimo ' + S.fmtNum(e.minimo) : '') : 'sem estoque no app') + '</span></span>' +
            (on ? '<span style="display:flex;align-items:center;gap:4px;flex:none"><button type="button" class="btn sec2 peq" data-a="cotSimMais" data-k="' + esc(i.chave) + '" data-d="-1" aria-label="Menos" style="width:38px;min-height:38px;padding:0;font-size:20px">−</button>' +
              '<span style="display:flex;flex-direction:column;align-items:center;gap:2px"><input class="inp" data-cq="' + k + '" inputmode="decimal" value="' + String(i.qtd).replace('.', ',') + '" aria-label="Quantidade de ' + esc(nomeF(i)) + '" style="width:58px;height:38px;text-align:center;font-weight:800;font-size:16px;padding:0">' +
              '<select data-cu="' + k + '" aria-label="Unidade de ' + esc(nomeF(i)) + '" style="width:58px;font-size:12px;font-weight:700;border:1px solid var(--line);border-radius:6px;background:#fff;padding:2px">' + UN_COT.concat(UN_COT.includes(un) ? [] : [un]).map((u) => '<option value="' + esc(u) + '"' + (u === un ? ' selected' : '') + '>' + esc(u) + '</option>').join('') + '</select></span>' +
              '<button type="button" class="btn sec2 peq" data-a="cotSimMais" data-k="' + esc(i.chave) + '" data-d="1" aria-label="Mais" style="width:38px;min-height:38px;padding:0;font-size:20px">+</button></span>' : '') + '</div>';
        });
        h += '<div class="grid2"><button class="btn ' + (c.itens.length ? 'sec2 peq' : '') + '" data-a="cotAdd">' + I.mais + 'Adicionar item</button><button class="btn sec2' + (c.itens.length ? ' peq' : '') + '" data-a="cotColarLista">Colar uma lista</button></div>';
        h += mais('Trocar a unidade (kg, un, cx), mudar o nome que o fornecedor vê, a categoria, adicionar fornecedor ou digitar preços.');
        h += '<button class="btn" data-a="cotSimPasso" data-v="2"' + (itensQ.length ? '' : ' disabled') + ' style="min-height:56px;font-size:17px">Continuar com ' + plural(itensQ.length, 'item', 'itens') + ' →</button>';
      } else if (passo === 2) {
        h += titulo('Mandar para os fornecedores', c.linkGeral ? 'Os preços aparecem aqui sozinhos. Pode sair do app e voltar depois.' : 'Um link só para todos. Cada fornecedor coloca o nome da empresa, os preços, a marca, o prazo e a entrega.');
        if (!c.linkGeral) h += '<div class="card" style="padding:12px 14px"><p class="dica" style="margin:0"><b>Mensagem que vai no WhatsApp:</b><br>Olá, parceiro! Você está participando da cotação da Pizzaria Matuta. Favor ver o menor preço para os itens descritos no link.</p></div>' +
          '<button class="btn wpp" data-a="cotSimZap" style="min-height:56px;font-size:17px">' + I.wpp + 'Mandar no WhatsApp</button><p class="dica" style="margin:0;text-align:center">Escolha a lista de transmissão dos fornecedores e envie.</p>';
        else {
          h += '<div class="card" style="padding:12px 14px"><div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px"><span>Responderam</span><span>' + respond.length + '</span></div></div>';
          if (!forns.length) h += '<div class="vazio">Ninguém respondeu ainda.</div>';
          forns.forEach((f) => { const ok = respond.includes(f); h += '<div class="card linha" style="padding:10px 14px"><span style="width:12px;height:12px;border-radius:50%;flex:none;background:' + (ok ? 'var(--green)' : 'var(--line)') + '"></span><span class="tx" style="margin-left:10px"><span class="t1">' + esc(f.nome) + '</span></span><span class="dica" style="margin:0">' + (ok ? 'respondeu' : 'esperando…') + '</span></div>'; });
          h += '<button class="btn" data-a="cotSimPasso" data-v="3"' + (respond.length ? '' : ' disabled') + ' style="min-height:56px;font-size:17px">Ver os preços (' + plural(respond.length, 'resposta', 'respostas') + ') →</button>' + (respond.length ? '<button class="btn sec2 peq" data-a="cotTexto">Copiar as respostas (texto)</button>' : '') + '<button class="lnk" data-a="cotSimZap">Mandar o link de novo</button>';
        }
        h += '<button class="btn sec2 peq" data-a="cotDigitar">Colar a resposta de um fornecedor</button><button class="lnk" data-a="cotSimPasso" data-v="1">← voltar para a lista</button>';
      } else if (passo === 3) {
        h += titulo('Montar os pedidos', 'Em verde, o mais barato de cada item, já escolhido. Para comprar de outro, toque no preço dele.');
        const { grupos, semPreco } = gruposPedidosCot();
        let cat = null;
        itensQ.filter((i) => !emitidoCot(i)).forEach((i) => {
          const ct = catCot(c, i); if (ct !== cat) { cat = ct; h += cabCat(ct); }
          const ps = forns.filter((f) => preco(f, i) > 0).sort((a, b) => preco(a, i) - preco(b, i)), e = esc0(i);
          h += '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:4px"><b>' + esc(nomeF(i)) + ' <span class="dica">· ' + S.fmtNum(i.qtd) + ' ' + esc(String(i.unidade || 'un').toLowerCase()) + '</span></b>' +
            (ps.length ? ps.slice(0, 4).map((f, k) => '<button type="button" data-a="cotEsc" data-k="' + esc(i.chave) + '" data-v="' + esc(f.nome) + '" aria-pressed="' + (f.nome === e) + '" style="display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:6px 8px;border-radius:8px;border:1px solid ' + (f.nome === e ? '#1E6B2F;background:#E2F3E5;color:#1E6B2F;font-weight:800' : 'transparent;background:none;color:inherit') + ';text-align:left;width:100%"><span>' + (f.nome === e ? '✓ ' : '') + esc(f.nome) + ((f.marcas || {})[i.chave] ? ' · ' + esc(f.marcas[i.chave]) : '') + (k === 0 ? ' <span class="pill" style="background:var(--green);color:#fff">mais barato</span>' : '') + '</span><span style="white-space:nowrap">' + R2c(preco(f, i)) + '</span></button>').join('') : '<span class="dica" style="color:#B3261E">Ninguém cotou: fica de fora</span>') + '</div>';
        });
        const nomesG = Object.keys(grupos), soma = (n) => grupos[n].reduce((a, x) => a + x.qtd * x.preco, 0);
        h += cabCat('Pedidos para mandar');
        if (!nomesG.length) h += '<div class="vazio">' + (itensQ.every((i) => emitidoCot(i)) ? 'Todos os itens já estão em pedidos.' : 'Nenhum item com preço ainda.') + '</div>';
        nomesG.forEach((n) => { const f = forns.find((x) => x.nome === n) || {}, fi = forns.indexOf(f);
          h += '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px"><span><b>' + esc(n) + '</b><br><span class="dica" style="margin:0">' + plural(grupos[n].length, 'item', 'itens') + (f.prazo ? ' · ' + esc(f.prazo) : '') + (f.entrega ? ' · entrega ' + S.fmtData(S.deKey(f.entrega)) : '') + '</span></span><b style="white-space:nowrap">' + R2c(soma(n)) + '</b></div>' +
            '<button class="btn wpp" data-a="cotEmitir" data-i="' + fi + '" style="min-height:50px">' + I.wpp + 'Montar o pedido e mandar</button></div>'; });
        if (semPreco.length) h += '<p class="dica" style="margin:0">Sem preço (fica de fora): ' + esc(semPreco.map((i) => nomeF(i)).join(', ')) + '</p>';
        if ((c.pedidos || []).length) h += cardsPedidosCot(c);
        h += '<div class="grid2"><button class="btn sec2 peq" data-a="cotDigitar">Colar resposta de fornecedor</button><button class="btn sec2 peq" data-a="cotTexto">Copiar as respostas</button></div>';
        h += mais('Trocar a data de entrega, digitar preços ou ver tudo lado a lado.');
        if (nomesG.length > 1) h += '<button class="lnk" data-a="cotSimFechar">Fazer todos os pedidos de uma vez (mando depois)</button>';
        h += '<button class="lnk" data-a="cotSimPasso" data-v="2">← esperar mais respostas</button>';
      } else {
        h += titulo('Pronto!', 'Os pedidos estão em Pedidos › A receber. Agora mande cada um no WhatsApp.') + cardsPedidosCot(c);
      }
      if (!fechada && S.ehAdmin) h += '<button class="lnk perigo" data-a="cotExcluir" style="align-self:center;margin-top:8px">Apagar esta cotação</button>';
      return h + '</div>';
    }
    const salvar = () => S.salvarCotacao(c);
    const linhaPdf = () => [].concat(...itensQ.map((i, k) => (k === 0 || catCot(c, itensQ[k - 1]) !== catCot(c, i) ? [['— ' + catCot(c, i).toUpperCase() + ' —', '', '']] : []).concat([[nomeF(i), String(i.unidade || 'un').toLowerCase(), S.fmtNum(i.qtd)]])));
    function fecharLinksCot() {
      if (c.linkGeral) S.salvarLinkCotacao(c.linkGeral, { tipo: 'geral', loja: c.loja, cotacaoId: c.id, status: 'fechada', criadoEm: '', empresas: [] }).catch(() => {});
      forns.forEach((x) => toksF(x).forEach((tk) => { S.salvarLinkCotacao(tk, { loja: c.loja, fornecedor: x.nome, cotacaoId: c.id, status: 'fechada', criadoEm: x.linkEm || '', itens: itensQ.map((i) => ({ chave: i.chave, nome: nomeF(i), unidade: String(i.unidade || 'un').toLowerCase(), qtd: i.qtd, cat: catCot(c, i) })), precos: x.respPrecos || {}, marcas: x.marcas || {}, entrega: x.entrega || '', prazo: x.prazo || '', obs: x.obsForn || '', nomeContato: x.nomeContato || '', respondidoEm: x.respondidoEm || '' }).catch(() => {}); }));
    }
    // texto com o que cada fornecedor respondeu (para copiar/mandar quando alguém não consegue abrir o link)
    function textoRespostasCot() {
      const R = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ','), un = (i) => String(i.unidade || 'un').toLowerCase();
      const comPreco = forns.filter((f) => itensQ.some((i) => preco(f, i) > 0));
      let t = '*Cotação · ' + c.loja + (c.tipoCot ? ' · ' + c.tipoCot : '') + ' · ' + S.fmtData(new Date(c.criadoEm || Date.now())) + '*\n';
      if (!comPreco.length) return t + '\nNenhum fornecedor mandou preço ainda.';
      comPreco.forEach((f) => {
        t += '\n*' + f.nome + '*' + [f.prazo ? 'prazo ' + f.prazo : '', f.entrega ? 'entrega ' + S.fmtData(S.deKey(f.entrega)) : ''].filter(Boolean).map((x) => ' · ' + x).join('') + '\n';
        itensQ.forEach((i) => { const p = preco(f, i), m = (f.marcas || {})[i.chave]; t += '- ' + nomeF(i) + ' (' + S.fmtNum(i.qtd) + ' ' + un(i) + '): ' + (p > 0 ? R(p) + (m ? ' · ' + m : '') : 'não tem') + '\n'; });
        if (f.obs) t += 'Obs.: ' + f.obs + '\n';
      });
      t += '\n*Mais barato de cada item*\n';
      itensQ.forEach((i) => { const ps = comPreco.filter((f) => preco(f, i) > 0).sort((a, b) => preco(a, i) - preco(b, i)); t += '- ' + nomeF(i) + ': ' + (ps.length ? ps[0].nome + ' ' + R(preco(ps[0], i)) : 'ninguém cotou') + '\n'; });
      return t.trim();
    }
    function mostrarRespostasCot() {
      const txt = textoRespostasCot();
      modal('<h3>Respostas da cotação</h3><p class="dica" style="margin:0">Produto, preço, marca, prazo e entrega de cada fornecedor. Copie e cole onde precisar.</p><textarea class="inp" readonly style="min-height:260px;font-size:13px;font-family:inherit;white-space:pre-wrap">' + esc(txt) + '</textarea>' +
        '<button class="btn" data-m="copiar">' + I.share + 'Copiar o texto</button><button class="btn wpp" data-m="wpp">' + I.wpp + 'Mandar no WhatsApp</button><button class="btn sec2" data-m="nao">Fechar</button>', {
        copiar: async (b, m) => { let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) { const ta = $('textarea', m); ta.removeAttribute('readonly'); ta.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } ta.setAttribute('readonly', ''); } toast(ok ? 'Texto copiado.' : 'Selecione o texto e copie.'); },
        wpp: () => { fecharModal(); abrirWhatsTexto(txt); },
        nao: fecharModal });
    }
    // link único (lista de transmissão): devolve o texto da mensagem, ou '' se não deu
    const novoTokenCot = () => Array.from(crypto.getRandomValues(new Uint8Array(15))).map((x) => 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 57]).join('') + uidCot().slice(-5);
    const textoLinkGeral = () => '*Cotação · Pizzaria Matuta*\nOlá, parceiro! Você está participando da cotação da Pizzaria Matuta. Favor ver o menor preço para os itens descritos no link.\n' + URL_APP + '#/responder/' + c.linkGeral;
    async function criarLinkGeral() {
      if (!c.linkGeral) c.linkGeral = novoTokenCot();
      try { await S.salvarLinkCotacao(c.linkGeral, { tipo: 'geral', loja: c.loja, cotacaoId: c.id, status: 'aberta', criadoEm: new Date().toISOString(), empresas: [], itens: itensQ.map((i) => ({ chave: i.chave, nome: nomeF(i), unidade: String(i.unidade || 'un').toLowerCase(), qtd: i.qtd, cat: catCot(c, i) })) }); }
      catch (e) { return ''; }
      salvar(); ouvirLinksCot(c);
      return textoLinkGeral();
    }
    // itens de cada fornecedor (o escolhido ou o mais barato), sem os já emitidos
    function gruposPedidosCot() {
      const grupos = {}, usados = new Set();
      forns.forEach((f) => { const r = rascF(f); r.cand.filter((i) => r.marc.has(i.chave) && !usados.has(i.chave) && r.q[i.chave] > 0).forEach((i) => { usados.add(i.chave); const mca = (f.marcas || {})[i.chave]; (grupos[f.nome] = grupos[f.nome] || []).push({ chave: i.chave, produtoId: i.produtoId || '', nome: nomeF(i) + (mca ? ' · ' + mca : ''), marca: mca || '', produtoNome: i.nome, unidade: String(i.unidade || 'un').toUpperCase(), qtd: r.q[i.chave], preco: r.pr[i.chave] || 0 }); }); });
      return { grupos, semPreco: itensQ.filter((i) => !usados.has(i.chave) && !emitidoCot(i)) };
    }
    async function gerarPedidosCot(diaPadrao) {
      const { grupos } = gruposPedidosCot(), nomes = Object.keys(grupos); if (!nomes.length) return 0;
      const ids = [];
      for (const n of nomes) {
        const f = forns.find((x) => x.nome === n) || {}, itens = grupos[n];
        const p = { id: uidCot(), fornecedor: n, loja: c.loja, dia: f.entrega || diaPadrao, criadoEm: new Date().toISOString(), criadoPor: S.perfil ? S.perfil.nome : '', status: 'aguardando', obs: 'Gerado da cotação', prazo: f.prazo || '', itens, valor: Math.round(itens.reduce((a, i) => a + i.qtd * i.preco, 0) * 100) / 100, anexos: [], cotacao: c.id };
        p.seq = await S.proximoNumeroPedido();
        S.salvarPedido(p); ids.push(p.id);
        c.emitidos = Object.assign({}, c.emitidos || {}); itens.forEach((i) => { c.emitidos[i.chave] = p.id; }); delete f.ajuste;
      }
      c.status = 'fechada'; c.pedidos = (c.pedidos || []).concat(ids); c.fechadaEm = new Date().toISOString(); salvar();
      fecharLinksCot();
      return ids.length;
    }
    async function criarLinkForn(f, semAviso) {
      if (!f.token) f.token = Array.from(crypto.getRandomValues(new Uint8Array(15))).map((x) => 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 57]).join('') + uidCot().slice(-5);
      const dados = { loja: c.loja, fornecedor: f.nome, cotacaoId: c.id, status: 'aberta', criadoEm: f.linkEm || new Date().toISOString(), itens: itensQ.map((i) => ({ chave: i.chave, nome: nomeF(i), unidade: String(i.unidade || 'un').toLowerCase(), qtd: i.qtd, cat: catCot(c, i) })), precos: f.respPrecos || {}, marcas: f.marcas || {}, prazo: f.prazo || '', obs: f.obsForn || '', nomeContato: f.nomeContato || '', respondidoEm: f.respondidoEm || '' };
      try { await S.salvarLinkCotacao(f.token, dados); }
      catch (e) { if (!semAviso) toast('Não foi possível criar o link agora' + (e && /permission/i.test(e.code || e.message || '') ? ' (sem permissão no banco de dados).' : '. Confira a internet.')); return ''; }
      f.linkEm = dados.criadoEm;
      return URL_APP + '#/responder/' + f.token;
    }
    const textoCot = (forn) => '*Cotação · ' + c.loja + ' · ' + S.fmtData(S.deKey(c.dia)) + '*' + (forn ? '\nPara: ' + forn : '') + '\n' + itensQ.map((i, k) => (k === 0 || catCot(c, itensQ[k - 1]) !== catCot(c, i) ? '\n*' + catCot(c, i).toUpperCase() + '*\n' : '') + (k + 1) + ') ' + nomeF(i) + ' — ' + S.fmtNum(i.qtd) + ' ' + String(i.unidade || 'un').toLowerCase() + ' — R$ ').join('\n') + '\n\nPrazo: \n\n_Por favor, copie esta mensagem, escreva o preço unitário depois de cada "R$" e o prazo de pagamento, e mande de volta._';
    return { html, semNav: true, acoes: {
      input: (el) => {
        if (el.dataset.cq != null) { const i = c.itens[Number(el.dataset.cq)]; if (i) { i.qtd = numBR(el.value); clearTimeout(ui.cotT); ui.cotT = setTimeout(salvar, 600); } }
        if (el.dataset.cp != null) { const [fi, ch] = el.dataset.cp.split('|'); const f = forns[Number(fi)]; if (f) { f.precos = f.precos || {}; f.precos[ch] = numBR(el.value); clearTimeout(ui.cotT); ui.cotT = setTimeout(salvar, 600); } }
        if (el.dataset.cpz != null) { const f = forns[Number(el.dataset.cpz)]; if (f) { f.prazo = el.value; clearTimeout(ui.cotT); ui.cotT = setTimeout(salvar, 600); } }
      },
      change: (el) => { if (el.dataset.cu != null) { const i = c.itens[Number(el.dataset.cu)]; if (i) i.unidade = el.value; } clearTimeout(ui.cotT); salvar(); atualizar(); },
      cotColarLista: () => {
        const ex = '30 kg mussarela\n10 kg calabresa\n4 balde requeijão\ncoca cola 1L - 84 un\n6 cx molho de tomate';
        modal('<h3>Colar uma lista</h3><p class="dica" style="margin:0">Um item por linha, com a quantidade e a unidade (kg, un, cx, balde). Pode ser do bloco de notas ou do WhatsApp. O app acha o produto pelo nome.</p><textarea id="cl-txt" class="inp" style="min-height:200px;font-size:15px" placeholder="' + esc(ex) + '"></textarea><button class="btn" data-m="ler">Ler a lista</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          ler: (b, m) => {
            const txt = $('#cl-txt', m).value, linhas = txt.split(/\r?\n/).map(lerLinhaLista).filter(Boolean);
            if (!linhas.length) { toast('Cole a lista primeiro.'); return; }
            fecharModal();
            linhas.forEach((l) => { const a = acharProduto(l.texto); if (a) { l.produtoId = a.p.id; l.como = a.como; } });
            const unC = (u) => { u = S.norm(u); if (/^(un|und|unid|unidades?)$/.test(u)) return 'un'; if (/^caixas?$/.test(u)) return 'cx'; if (/^baldes?$/.test(u)) return 'balde'; if (/^(sacos?|sc)$/.test(u)) return 'saco'; if (u === 'lt') return 'l'; return u; };
            linhas.forEach((l) => { l.unidade = unC(l.unidade); });
            conferirVinculos('Conferir a lista', linhas, 'Confira o produto de cada linha. Na cotação fica o nome que você escreveu; o produto escolhido fica ligado por trás.', (itens) => {
              let n = 0;
              itens.forEach((x) => {
                const un = x.textoOriginal && !x.produtoId ? unC(x.unidade) : unC(x.unidade);
                // o nome que vale na cotação é o da lista; o produto fica ligado por trás (estoque, pedido, conferência)
                const nomeLista = String(x.textoOriginal || x.nome).trim(), nomeCot = x.produtoId && S.norm(nomeLista) !== S.norm(x.nome) ? nomeLista : '';
                const ex2 = c.itens.find((i) => (x.produtoId && i.produtoId === x.produtoId) || (!x.produtoId && S.norm(i.nome) === S.norm(x.nome)));
                if (ex2) { ex2.qtd = x.qtd; ex2.unidade = un; delete ex2.qtdAnt; if (nomeCot) ex2.nomeCot = nomeCot; else delete ex2.nomeCot; }
                else c.itens.push(Object.assign({ chave: uidCot(), produtoId: x.produtoId || '', nome: x.nome, unidade: un, qtd: x.qtd }, nomeCot ? { nomeCot } : {}));
                n++;
              });
              salvar(); atualizar(); toast(plural(n, 'item entrou', 'itens entraram') + ' na cotação.');
            }, 'Pôr na cotação');
          } });
      },
      cotAdd: () => escolherProdutoPedido({ itens: [] }, (x) => {
        if (c.itens.some((i) => i.produtoId === x.id)) { toast(x.nome + ' já está na lista.'); return; }
        c.itens.push({ chave: uidCot(), produtoId: x.id, nome: x.nome, unidade: unidadeDoProduto(x), qtd: c.modo === 'simples' ? 1 : 0 }); salvar(); atualizar(); }),
      cotSugerir: () => {
        const n = sugerirItensCot(c); if (n < 0) { toast(c.loja + ' não tem estoque no sistema.'); return; }
        salvar(); atualizar(); toast(n ? plural(n, 'item sugerido', 'itens sugeridos') + ' (uso de 7 dias + mínimo − estoque). Ajuste as quantidades.' : 'Nada para sugerir: o estoque cobre a semana.');
      },
      cotTirar: (b) => { c.itens.splice(Number(b.dataset.i), 1); salvar(); atualizar(); },
      cotAddF: () => {
        // fornecedores já usados (pedidos e outras cotações), sem repetir e sem os que já estão nesta
        const vistos = new Map();
        S.pedidos().map((p) => p.fornecedor).concat(...S.cotacoes().filter((x) => x.id !== c.id).map((x) => (x.fornecedores || []).map((f) => f.nome)))
          .filter(Boolean).forEach((n) => { const k = S.norm(n); if (!vistos.has(k)) vistos.set(k, String(n).trim()); });
        const sug = Array.from(vistos.values()).filter((x) => !forns.some((f) => S.norm(f.nome) === S.norm(x))).sort((x, y) => x.localeCompare(y, 'pt-BR'));
        const marcados = new Set();
        const juntar = (nomes) => {
          const novos = []; nomes.forEach((n) => { n = String(n || '').trim(); if (n && !forns.concat(novos).some((f) => S.norm(f.nome) === S.norm(n))) novos.push({ nome: n, precos: {}, prazo: '' }); });
          if (!novos.length) { toast('Nenhum fornecedor novo.'); return; }
          c.fornecedores = forns.concat(novos); ui.cotForn = novos.length === 1 ? c.fornecedores.length - 1 : null;
          fecharModal(); salvar(); atualizar(); toast(novos.length === 1 ? novos[0].nome + ' adicionado.' : plural(novos.length, 'fornecedor adicionado', 'fornecedores adicionados') + '.');
        };
        modal('<h3>Adicionar fornecedores</h3>' +
          (sug.length ? '<button class="btn" data-m="todos">Adicionar todos (' + sug.length + ')</button><p class="dica" style="margin:0">Ou toque para marcar só alguns:</p><div class="chips">' + sug.map((x) => '<button class="chip" data-m="marcar" data-v="' + esc(x) + '" aria-pressed="false">' + esc(x) + '</button>').join('') + '</div>' : '') +
          '<div class="campo"><label class="lbl" for="cf-nome">' + (sug.length ? 'Outro fornecedor' : 'Nome do fornecedor') + '</label><input id="cf-nome" class="inp" placeholder="Nome do fornecedor" autocomplete="off"></div>' +
          '<button class="btn' + (sug.length ? ' sec2' : '') + '" data-m="ok">Adicionar</button><button class="lnk" data-m="nao">Cancelar</button>', {
          todos: () => juntar(sug),
          marcar: (bb, m) => { const v = bb.dataset.v, on = !marcados.has(v); if (on) marcados.add(v); else marcados.delete(v); bb.setAttribute('aria-pressed', on); const ok = $('[data-m=ok]', m); ok.textContent = 'Adicionar' + (marcados.size ? ' (' + (marcados.size + ($('#cf-nome', m).value.trim() ? 1 : 0)) + ')' : ''); },
          ok: (bb, m) => { const n = $('#cf-nome', m).value.trim(); if (!n && !marcados.size) { toast('Marque ou escreva um fornecedor.'); return; } if (n && forns.some((f) => S.norm(f.nome) === S.norm(n))) { toast(n + ' já está.'); return; } juntar(Array.from(marcados).concat(n ? [n] : [])); },
          nao: fecharModal });
      },
      cotAbrirF: (b) => { const i = Number(b.dataset.i); ui.cotForn = ui.cotForn === i ? null : i; atualizar(); },
      cotTirarF: (b) => { const f = forns[Number(b.dataset.i)]; modal('<h3>Tirar ' + esc(f.nome) + '?</h3><p>Os preços dele somem desta cotação.</p><button class="btn perigo" data-m="sim">Tirar</button><button class="btn sec2" data-m="nao">Cancelar</button>', { nao: fecharModal, sim: () => { c.fornecedores = forns.filter((x) => x !== f); Object.keys(c.escolhas || {}).forEach((k) => { if (c.escolhas[k] === f.nome) delete c.escolhas[k]; }); fecharModal(); salvar(); atualizar(); } }); },
      cotLink: async (b) => {
        const f = forns[Number(b.dataset.i)]; if (!f) return;
        if (!itensQ.length) { toast('Coloque a quantidade dos itens antes de mandar o link.'); return; }
        b.disabled = true; const url = await criarLinkForn(f); b.disabled = false; if (!url) return;
        salvar(); ouvirLinksCot(c);
        modal('<h3>Link para ' + esc(f.nome) + '</h3><p class="dica" style="margin:0">O fornecedor abre o link, digita os preços e envia. Eles aparecem aqui sozinhos.</p><input class="inp" readonly value="' + esc(url) + '" onclick="this.select()"><button class="btn wpp" data-m="wpp">' + I.wpp + 'Mandar no WhatsApp</button><button class="btn sec2" data-m="copiar">Copiar o link</button><button class="lnk" data-m="nao">Fechar</button>', {
          wpp: () => { fecharModal(); abrirWhatsTexto(textoLink(f, url)); },
          copiar: async () => { try { await navigator.clipboard.writeText(textoLink(f, url)); toast('Mensagem com o link copiada. Cole no WhatsApp do fornecedor.'); } catch (e) { toast('Selecione o link e copie.'); } },
          nao: fecharModal });
      },
      cotSimZap: async (b) => {
        if (!itensQ.length) { toast('Marque pelo menos um item.'); return; }
        // abre o WhatsApp na hora do toque (depois de esperar a internet o celular bloqueia a janela) e grava o link em seguida
        const tokenNovo = !c.linkGeral; if (tokenNovo) c.linkGeral = novoTokenCot();
        abrirWhatsTexto(textoLinkGeral());
        b.disabled = true;
        const txt = await criarLinkGeral(); if (!txt) { if (tokenNovo) delete c.linkGeral; b.disabled = false; atualizar(); toast('Não foi possível criar o link agora. Confira a internet e mande de novo.'); return; }
        c.enviadoEm = c.enviadoEm || new Date().toISOString(); salvar(); atualizar();
      },
      cotTexto: () => mostrarRespostasCot(),
      // resposta que o fornecedor mandou por WhatsApp/papel: a gente digita ou cola, com o nome da empresa
      cotDigitar: () => {
        const nomes = forns.map((f) => f.nome);
        modal('<h3>Colar a resposta de um fornecedor</h3><p class="dica" style="margin:0">Para quando o fornecedor não abriu o link e mandou os preços por mensagem. Um item por linha com o preço, por exemplo: <b>Mussarela 32,90</b> ou <b>2) Calabresa — R$ 24,50</b>.</p>' +
          '<div class="campo"><label class="lbl" for="cd-emp">Empresa</label><input id="cd-emp" class="inp" list="cd-emps" autocomplete="off" placeholder="Nome do fornecedor"><datalist id="cd-emps">' + nomes.map((n) => '<option value="' + esc(n) + '">').join('') + '</datalist></div>' +
          '<div class="campo"><label class="lbl" for="cd-txt">Preços</label><textarea id="cd-txt" class="inp" style="min-height:170px;font-size:15px" placeholder="Mussarela 32,90\nCalabresa 24,50\nPrazo: 28 dias"></textarea></div>' +
          '<div class="grid2"><div class="campo"><label class="lbl" for="cd-prazo">Prazo (opcional)</label><input id="cd-prazo" class="inp" placeholder="Ex.: 28 dias"></div><div class="campo"><label class="lbl" for="cd-ent">Entrega (opcional)</label><input id="cd-ent" class="inp" type="date"></div></div>' +
          '<button class="btn" data-m="ler">Ler e guardar os preços</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          ler: (bb, m) => {
            const emp = $('#cd-emp', m).value.trim().replace(/\s+/g, ' ').slice(0, 60);
            if (!emp) { toast('Escreva o nome da empresa.'); $('#cd-emp', m).focus(); return; }
            const r = lerRespostaCotacao($('#cd-txt', m).value, itensQ), n = Object.keys(r.precos).length;
            if (!n) { toast('Não achei preços desses itens no texto.'); return; }
            let f = forns.find((x) => S.norm(x.nome) === S.norm(emp));
            if (!f) { f = { nome: emp, precos: {}, prazo: '', manual: true }; c.fornecedores = (c.fornecedores || []).concat([f]); }
            f.precos = Object.assign({}, f.precos || {}, r.precos);
            const pz = $('#cd-prazo', m).value.trim() || r.prazo; if (pz) f.prazo = pz.slice(0, 80);
            const en = $('#cd-ent', m).value; if (en) f.entrega = en;
            f.respondidoEm = f.respondidoEm || new Date().toISOString(); f.digitadoEm = new Date().toISOString(); f.digitadoPor = S.perfil ? S.perfil.nome : '';
            fecharModal(); salvar(); atualizar();
            const faltam = itensQ.filter((i) => !(Number(f.precos[i.chave]) > 0)).map((i) => nomeF(i));
            toast(f.nome + ': ' + plural(n, 'preço guardado', 'preços guardados') + (faltam.length ? '. Sem preço: ' + faltam.slice(0, 3).join(', ') + (faltam.length > 3 ? '…' : '') : '.'));
          } });
        setTimeout(() => { const el = $('#cd-emp'); if (el) el.focus(); }, 50);
      },
      cotSimPasso: (b) => { ui.cotPasso = Object.assign({}, ui.cotPasso, { [c.id]: Number(b.dataset.v) }); atualizar(); window.scrollTo(0, 0); },
      cotModo: (b) => { c.modo = b.dataset.v; salvar(); atualizar(); window.scrollTo(0, 0); },
      cotSimTipo: (b) => {
        const t = b.dataset.v === 'Tudo' ? '' : b.dataset.v; c.tipoCot = t;
        // itens de outro tipo saem da cotação (guardam a quantidade para voltar se mudar de ideia)
        c.itens.forEach((i) => { const doTipo = !t || catCot(c, i) === t; if (!doTipo && i.qtd > 0) { i.qtdAnt = i.qtd; i.qtd = 0; i.tirouTipo = true; } else if (doTipo && !(i.qtd > 0) && i.tirouTipo) { i.qtd = i.qtdAnt || 1; delete i.tirouTipo; } });
        salvar(); atualizar();
      },
      cotSimTog: (b) => { const i = c.itens.find((x) => x.chave === b.dataset.k); if (!i) return; if (i.qtd > 0) { i.qtdAnt = i.qtd; i.qtd = 0; } else i.qtd = i.qtdAnt || 1; salvar(); atualizar(); },
      cotSimMais: (b) => { const i = c.itens.find((x) => x.chave === b.dataset.k); if (!i) return; i.qtd = Math.max(0, Math.round(((Number(i.qtd) || 0) + Number(b.dataset.d)) * 1000) / 1000); if (i.qtd <= 0) { i.qtdAnt = 1; i.qtd = 0; } salvar(); atualizar(); },
      cotSimFechar: async (b) => {
        b.disabled = true; b.textContent = 'Gerando os pedidos…';
        const n = await gerarPedidosCot(S.diaKey(S.addDias(new Date(), 1)));
        if (!n) { b.disabled = false; atualizar(); toast('Nenhum item tem preço ainda.'); return; }
        toast(plural(n, 'pedido gerado', 'pedidos gerados') + '. Agora mande cada um no WhatsApp.'); atualizar(); window.scrollTo(0, 0);
      },
      cotLinkGeral: async (b) => {
        if (!itensQ.length) { toast('Coloque a quantidade dos itens antes de mandar o link.'); return; }
        b.disabled = true; b.textContent = 'Criando o link…';
        const txt = await criarLinkGeral();
        if (!txt) { b.disabled = false; atualizar(); toast('Não foi possível criar o link agora. Confira a internet.'); return; }
        salvar(); atualizar();
        const url = URL_APP + '#/responder/' + c.linkGeral;
        modal('<h3>Um link para todos</h3><p class="dica" style="margin:0">Mande na <b>lista de transmissão</b> do WhatsApp. Cada fornecedor abre, escreve o nome da empresa dele (sem ver os outros) e preenche. Os preços chegam aqui separados por fornecedor.</p><input class="inp" readonly value="' + esc(url) + '" onclick="this.select()">' +
          '<button class="btn wpp" data-m="wpp">' + I.wpp + 'Abrir o WhatsApp</button><button class="btn sec2" data-m="copiar">Copiar a mensagem</button><p class="dica" style="margin:0">Quem responder entra sozinho na cotação. Se o nome for igual ao de um fornecedor que você já colocou, os preços vão para ele.</p><button class="lnk" data-m="nao">Fechar</button>', {
          wpp: () => { fecharModal(); abrirWhatsTexto(txt); },
          copiar: async () => { try { await navigator.clipboard.writeText(txt); toast('Mensagem copiada. Cole na lista de transmissão.'); } catch (e) { toast('Selecione o link e copie.'); } },
          nao: fecharModal });
      },
      cotLinkTodos: async (b) => {
        if (!itensQ.length) { toast('Coloque a quantidade dos itens antes de mandar o link.'); return; }
        b.disabled = true; b.textContent = 'Criando os links…';
        const urls = [];
        for (const f of forns) { const u = await criarLinkForn(f, true); if (!u) { b.disabled = false; atualizar(); toast('Não foi possível criar os links agora. Confira a internet.'); return; } urls.push(u); }
        salvar(); ouvirLinksCot(c); atualizar();
        const enviados = new Set();
        const corpo = () => '<h3>Mandar o link para cada fornecedor</h3><p class="dica" style="margin:0">Toque em cada um: abre o WhatsApp com a mensagem pronta. Escolha o contato do fornecedor e envie, depois volte aqui para o próximo.</p>' +
          forns.map((f, i) => '<div style="display:flex;gap:8px;align-items:center"><span style="flex:1;font-weight:600">' + esc(f.nome) + (f.respondidoEm ? ' <span class="dica">· já respondeu</span>' : '') + '</span><button class="btn ' + (enviados.has(i) ? 'sec2' : 'wpp') + ' peq" data-m="um" data-i="' + i + '" style="width:auto;padding:0 14px">' + (enviados.has(i) ? '✓ Enviado' : I.wpp + 'Enviar') + '</button></div>').join('') +
          '<button class="btn sec2" data-m="copiarTodos">Copiar todos os links</button><button class="lnk" data-m="nao">Fechar</button>';
        const acoesM = {
          um: (bb) => { const i = Number(bb.dataset.i); enviados.add(i); abrirWhatsTexto(textoLink(forns[i], urls[i])); modal(corpo(), acoesM); },
          copiarTodos: async () => { try { await navigator.clipboard.writeText(forns.map((f, i) => f.nome + ': ' + urls[i]).join('\n')); toast('Links copiados.'); } catch (e) { toast('Não foi possível copiar.'); } },
          nao: fecharModal };
        modal(corpo(), acoesM);
      },
      cotColar: (b) => {
        const f = forns[Number(b.dataset.i)];
        modal('<h3>Resposta de ' + esc(f.nome) + '</h3><p class="dica" style="margin:0">Copie a mensagem que o fornecedor mandou no WhatsApp e cole aqui. O app acha cada item e o preço.</p><textarea id="cr-txt" class="inp" rows="8" style="height:auto;padding:10px" placeholder="1) Tomate — 10 kg — R$ 5,50"></textarea><button class="btn" data-m="ler">Ler preços</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          ler: (bb, m) => {
            const r = lerRespostaCotacao($('#cr-txt', m).value, itensQ);
            const n = Object.keys(r.precos).length;
            if (!n && !r.prazo) { toast('Não achei preços nesse texto.'); return; }
            f.precos = Object.assign({}, f.precos || {}, r.precos); if (r.prazo) f.prazo = r.prazo;
            fecharModal(); salvar(); ui.cotForn = Number(b.dataset.i); atualizar();
            const faltam = itensQ.filter((i) => !(Number(f.precos[i.chave]) > 0)).map((i) => nomeF(i));
            toast(plural(n, 'preço lido', 'preços lidos') + (r.prazo ? ' e o prazo' : '') + (faltam.length ? '. Sem preço: ' + faltam.slice(0, 3).join(', ') + (faltam.length > 3 ? '…' : '') : '.'));
          }
        });
      },
      cotEsc: (b) => { c.escolhas = Object.assign({}, c.escolhas || {}, { [b.dataset.k]: b.dataset.v }); salvar(); atualizar(); },
      cotPdf: async (b) => { b.disabled = true; await tabelaPdf('COTAÇÃO', c.loja + ' · semana de ' + S.fmtData(S.deKey(c.dia)), [['Produto', 88], ['Unid.', 16], ['Quantidade', 26, true], ['Preço unit.', 28], ['Total', 28]], linhaPdf(), 'cotacao-' + nomeArquivo(c.loja) + '-' + c.dia + '.pdf'); atualizar(); },
      cotWpp: () => window.open('https://wa.me/?text=' + encodeURIComponent(textoCot('')), '_blank', 'noopener'),
      cotWppF: (b) => { const f = forns[Number(b.dataset.i)]; window.open('https://wa.me/?text=' + encodeURIComponent(textoCot(f.nome)), '_blank', 'noopener'); },
      cotExcluir: () => modal('<h3>Apagar esta cotação?</h3><button class="btn perigo" data-m="sim">Apagar</button><button class="btn sec2" data-m="nao">Cancelar</button>', { nao: fecharModal, sim: () => { fecharModal(); S.excluirCotacao(c.id); ir('#/cotacoes'); } }),
      cotPedPdf: async (b) => { const p = S.pedido(b.dataset.id); if (!p) return; b.disabled = true; const r = await salvarArquivo('pedido-' + (p.seq ? S.numPedido(p) + '-' : '') + nomeArquivo(p.fornecedor || 'fornecedor') + '-' + p.dia + '.pdf', await pdfPedido(p)); b.disabled = false; if (r === 'ok') toast('PDF do pedido salvo.'); else if (r !== 'recusado') toast('Não foi possível gerar o PDF.'); },
      cotPedWpp: async (b) => { const p = S.pedido(b.dataset.id); if (!p) return; b.disabled = true; await enviarWhatsApp('pedido-' + (p.seq ? S.numPedido(p) + '-' : '') + nomeArquivo(p.fornecedor || 'fornecedor') + '-' + p.dia + '.pdf', await pdfPedido(p), textoPedido(p)); if (!p.enviadoEm) { p.enviadoEm = new Date().toISOString(); S.salvarPedido(p); } atualizar(); },
      cotNomear: (b) => {
        const i = c.itens[Number(b.dataset.i)]; if (!i) return;
        let catSel = catCot(c, i);
        modal('<h3>Nome e tipo do item</h3><p class="dica" style="margin:0">Escreva como o fornecedor conhece o produto (marca, embalagem…). O produto no sistema continua <b>' + esc(i.nome) + '</b>.</p>' +
          '<div class="campo"><span class="lbl">Tipo</span><div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Tipo do item">' + CATS_COT.map((t) => '<button type="button" data-m="cat" data-v="' + t + '" aria-pressed="' + (t === catSel) + '">' + t + '</button>').join('') + '</div></div>' +
          '<div class="campo"><label class="lbl" for="cn-nome">Nome na cotação</label><input id="cn-nome" class="inp" maxlength="80" value="' + esc(nomeF(i)) + '" placeholder="' + esc(i.nome) + '"></div>' +
          '<button class="btn" data-m="ok">Salvar</button>' + (i.nomeCot ? '<button class="btn sec2" data-m="voltar">Voltar ao nome do produto</button>' : '') + '<button class="lnk" data-m="nao">Cancelar</button>', {
          cat: (bb, m) => { catSel = bb.dataset.v; m.querySelectorAll('[data-m=cat]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === catSel)); },
          ok: (bb, m) => { const v = $('#cn-nome', m).value.trim().replace(/\s+/g, ' '); if (!v || S.norm(v) === S.norm(i.nome)) delete i.nomeCot; else i.nomeCot = v; i.cat = catSel; salvar(); fecharModal(); atualizar(); },
          voltar: () => { delete i.nomeCot; salvar(); fecharModal(); atualizar(); },
          nao: fecharModal });
        setTimeout(() => { const el = $('#cn-nome'); if (el) { el.focus(); el.select(); } }, 50);
      },
      cotEmitir: (b) => {
        const f = forns[Number(b.dataset.i)]; if (!f) return;
        const r0 = rascF(f), cand = r0.cand, editar = b.dataset.modo === 'editar';
        if (!cand.length) { toast(f.nome + ' não tem preço nos itens que faltam.'); return; }
        const marc = r0.marc;
        const amanha = S.diaKey(S.addDias(new Date(), 1));
        // dá para ajustar quantidade e preço de cada item antes de emitir (fica guardado como rascunho do pedido)
        const qE = r0.q, pE = r0.pr;
        const guardar = () => {
          const aj = { marc: Array.from(marc), q: {}, p: {} };
          cand.forEach((i) => { if (qE[i.chave] !== i.qtd) aj.q[i.chave] = qE[i.chave]; if (pE[i.chave] !== preco(f, i)) aj.p[i.chave] = pE[i.chave]; });
          f.ajuste = aj; salvar();
        };
        const totM = () => cand.filter((i) => marc.has(i.chave)).reduce((a, i) => a + (pE[i.chave] || 0) * (qE[i.chave] || 0), 0);
        const n2v = (v) => String(Math.round((Number(v) || 0) * 10000) / 10000).replace('.', ',');
        const corpo = () => '<h3>' + (editar ? 'Editar o pedido de ' : 'Pedido para ') + esc(f.nome) + '</h3><p class="dica" style="margin:0">Confira os itens: dá para mudar a quantidade e o preço ou excluir o item antes de emitir.' + (f.prazo ? ' Prazo: <b>' + esc(f.prazo) + '</b>.' : '') + '</p>' +
          '<div style="display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow:auto">' + cand.map((i) => { const outro = esc0(i) && esc0(i) !== f.nome ? esc0(i) : '';
            const on = marc.has(i.chave), k = esc(i.chave);
            return '<div class="card" style="padding:8px 10px;display:flex;flex-direction:column;gap:6px;border-left:4px solid ' + (on ? 'var(--green)' : 'var(--line)') + (on ? '' : ';opacity:.6') + '">' +
              '<div style="display:flex;gap:8px;align-items:center"><button type="button" class="lnk" data-m="tog" data-k="' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Tirar do pedido: ' : 'Pôr no pedido: ') + esc(nomeF(i)) + '" style="min-height:0;padding:0;font-size:22px;width:28px">' + (on ? '☑' : '☐') + '</button>' +
              '<span style="flex:1;min-width:0;font-weight:600;font-size:14px">' + esc(nomeF(i)) + '<span class="dica" style="display:block;margin:0;font-weight:400">' + ((f.marcas || {})[i.chave] ? esc(f.marcas[i.chave]) : '') + (outro ? ((f.marcas || {})[i.chave] ? ' · ' : '') + '<b style="color:#B3261E">escolhido: ' + esc(outro) + '</b>' : '') + '</span></span>' +
              (on ? '<button type="button" class="lnk perigo" data-m="tog" data-k="' + k + '" style="min-height:0;padding:0 4px;font-size:13px">Excluir</button>' : '') + '</div>' +
              (on ? '<div style="display:flex;gap:6px;align-items:center;font-size:13px"><label style="display:flex;align-items:center;gap:4px">Qtd<input class="inp" data-eq="' + k + '" inputmode="decimal" value="' + n2v(qE[i.chave]) + '" style="width:70px;height:38px;text-align:center;font-weight:700"></label><span>' + esc(String(i.unidade || 'un').toLowerCase()) + ' ×</span>' +
                '<label style="display:flex;align-items:center;gap:4px">R$<input class="inp" data-ep="' + k + '" inputmode="decimal" value="' + n2v(pE[i.chave]) + '" style="width:82px;height:38px;text-align:right"></label><b data-es="' + k + '" style="margin-left:auto">' + R2c((pE[i.chave] || 0) * (qE[i.chave] || 0)) + '</b></div>' : '') + '</div>'; }).join('') + '</div>' +
          '<div class="campo"><label class="lbl" for="ce-dia">Dia da entrega</label><input id="ce-dia" class="inp" type="date" value="' + (f.entrega || amanha) + '"></div>' +
          '<button class="btn wpp" data-m="sim"' + (marc.size ? '' : ' disabled') + '>' + I.wpp + 'Emitir ' + plural(marc.size, 'item', 'itens') + ' · ' + R2c(totM()) + ' e mandar o PDF</button>' +
          '<button class="btn sec2" data-m="guardar">Salvar alterações (emitir depois)</button>' + (f.ajuste ? '<button class="lnk" data-m="desfazer">Voltar ao que veio da cotação</button>' : '') + '<button class="lnk" data-m="nao">Cancelar</button>';
        let diaSel = f.entrega || amanha;
        const acoesM = {
          change: (el) => {
            const k = el.dataset.eq || el.dataset.ep, m = el.closest('.modal-fundo'); if (!k) return;
            if (el.dataset.eq) qE[k] = numBR(el.value); else pE[k] = numBR(el.value);
            const sub = m && m.querySelector('[data-es="' + k + '"]'); if (sub) sub.textContent = R2c((pE[k] || 0) * (qE[k] || 0));
            const bt = m && m.querySelector('[data-m=sim]'); if (bt) bt.innerHTML = I.wpp + 'Emitir ' + plural(marc.size, 'item', 'itens') + ' · ' + R2c(totM()) + ' e mandar o PDF';
          },
          tog: (bb, m) => { const dd = $('#ce-dia', m); if (dd) diaSel = dd.value || diaSel; const k = bb.dataset.k; if (marc.has(k)) marc.delete(k); else marc.add(k); modal(corpo(), acoesM); const d2 = $('#ce-dia'); if (d2) d2.value = diaSel; },
          nao: fecharModal,
          guardar: (bb, m) => { m.querySelectorAll('[data-eq],[data-ep]').forEach((el) => { const k = el.dataset.eq || el.dataset.ep; if (el.dataset.eq) qE[k] = numBR(el.value); else pE[k] = numBR(el.value); }); guardar(); fecharModal(); toast('Pedido de ' + f.nome + ' salvo. Emita quando quiser.'); atualizar(); },
          desfazer: () => { delete f.ajuste; salvar(); fecharModal(); toast('Voltou ao que veio da cotação.'); atualizar(); },
          sim: async (bb, m) => {
            m.querySelectorAll('[data-eq],[data-ep]').forEach((el) => { const k = el.dataset.eq || el.dataset.ep; if (el.dataset.eq) qE[k] = numBR(el.value); else pE[k] = numBR(el.value); });
            const semQtd = cand.filter((i) => marc.has(i.chave) && !(qE[i.chave] > 0)).map((i) => nomeF(i));
            if (semQtd.length) { toast('Quantidade zerada: ' + semQtd.join(', ') + '. Coloque a quantidade ou exclua o item.'); return; }
            const dia = $('#ce-dia', m).value || diaSel; bb.disabled = true; bb.textContent = 'Gerando o pedido…';
            const itens = cand.filter((i) => marc.has(i.chave)).map((i) => { const mca = (f.marcas || {})[i.chave]; return { produtoId: i.produtoId || '', nome: nomeF(i) + (mca ? ' · ' + mca : ''), marca: mca || '', produtoNome: i.nome, unidade: String(i.unidade || 'un').toUpperCase(), qtd: qE[i.chave], preco: pE[i.chave] || 0 }; });
            const p = { id: uidCot(), fornecedor: f.nome, loja: c.loja, dia, criadoEm: new Date().toISOString(), criadoPor: S.perfil ? S.perfil.nome : '', status: 'aguardando', obs: 'Gerado da cotação', prazo: f.prazo || '', itens, valor: Math.round(itens.reduce((a, i) => a + i.qtd * i.preco, 0) * 100) / 100, anexos: [], cotacao: c.id };
            p.seq = await S.proximoNumeroPedido();
            S.salvarPedido(p); delete f.ajuste;
            c.emitidos = Object.assign({}, c.emitidos || {}); cand.filter((i) => marc.has(i.chave)).forEach((i) => { c.emitidos[i.chave] = p.id; c.escolhas = Object.assign({}, c.escolhas || {}, { [i.chave]: f.nome }); });
            c.pedidos = (c.pedidos || []).concat([p.id]);
            const todos = itensQ.every((i) => c.emitidos[i.chave]);
            if (todos) { c.status = 'fechada'; c.fechadaEm = new Date().toISOString(); fecharLinksCot(); }
            salvar(); fecharModal();
            toast('Pedido nº ' + S.numPedido(p) + ' gerado' + (todos ? '. Todos os itens já estão em pedidos.' : '.'));
            await enviarWhatsApp('pedido-' + S.numPedido(p) + '-' + nomeArquivo(p.fornecedor || 'fornecedor') + '-' + p.dia + '.pdf', await pdfPedido(p), textoPedido(p));
            p.enviadoEm = new Date().toISOString(); S.salvarPedido(p); atualizar();
          } };
        modal(corpo(), acoesM);
      },
      cotGerar: () => {
        const g0 = gruposPedidosCot(), grupos = g0.grupos, semPreco = g0.semPreco.map((i) => nomeF(i));
        const nomes = Object.keys(grupos); if (!nomes.length) { toast('Coloque os preços e escolha os fornecedores.'); return; }
        const amanha = S.diaKey(S.addDias(new Date(), 1));
        modal('<h3>Gerar ' + plural(nomes.length, 'pedido', 'pedidos') + '?</h3><p>' + nomes.map((n) => '<b>' + esc(n) + '</b>: ' + plural(grupos[n].length, 'item', 'itens') + ' · ' + R2c(grupos[n].reduce((a, i) => a + i.qtd * i.preco, 0))).join('<br>') + '</p>' +
          (semPreco.length ? '<div class="aviso warn">Sem fornecedor escolhido (ficam de fora): ' + esc(semPreco.join(', ')) + '</div>' : '') +
          '<div class="campo"><label class="lbl" for="cg-dia">' + (nomes.some((n) => (forns.find((x) => x.nome === n) || {}).entrega) ? 'Dia da entrega (para quem não informou; os outros usam a data que o fornecedor deu)' : 'Dia da entrega') + '</label><input id="cg-dia" class="inp" type="date" value="' + amanha + '"></div><button class="btn" data-m="sim">Gerar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          sim: async (b, m) => {
            const dia = $('#cg-dia', m).value || amanha; b.disabled = true; b.textContent = 'Gerando…';
            const n = await gerarPedidosCot(dia); fecharModal();
            toast(plural(n, 'pedido gerado', 'pedidos gerados') + '. Agora mande cada um ao fornecedor.'); atualizar();
          }
        });
      }
    } };
  };
  // lê a resposta do fornecedor (texto do WhatsApp): número da linha ou nome do item + preço; e o prazo
  function lerRespostaCotacao(txt, itens) {
    const precos = {}; let prazo = '';
    const pal = (t) => S.norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
    String(txt || '').split(/\r?\n/).forEach((linha) => {
      const L = linha.trim(); if (!L) return;
      const pz = L.match(/^\*?prazo\*?\s*[:\-]?\s*(.+)$/i); if (pz) { if (pz[1].trim()) prazo = pz[1].trim(); return; }
      // preço: o número depois de "R$" ou, sem isso, o último número com vírgula/ponto da linha
      let m = L.match(/R\$\s*([\d.]*\d(?:,\d+)?|\d+(?:\.\d+)?)/i);
      if (!m && /R\$/i.test(L)) return; // tem "R$" sem número: o fornecedor não pôs preço nesse item
      let v = m ? m[1] : (L.match(/(\d+[.,]\d{1,2})(?!.*\d[.,]\d)/) || [])[1];
      if (!v) return;
      v = /,/.test(v) ? Number(v.replace(/\./g, '').replace(',', '.')) : Number(v);
      if (!(v > 0)) return;
      let it = null;
      const num = L.match(/^\s*(\d{1,3})\s*[)\.\-–]/); if (num && itens[Number(num[1]) - 1]) { const cand = itens[Number(num[1]) - 1]; const ws = pal(cand.nome); if (!ws.length || ws.some((w) => S.norm(L).includes(w))) it = cand; }
      if (!it) { const lw = new Set(pal(L.split(/R\$/i)[0])); let best = 0; itens.forEach((i) => { const ws = pal(nomeF(i) + (i.nomeCot ? ' ' + i.nome : '')); const k = ws.filter((w) => lw.has(w)).length / Math.max(1, ws.length); if (k > best) { best = k; it = i; } }); if (best < 0.5) it = null; }
      if (it) precos[it.chave] = v;
    });
    return { precos, prazo };
  }
  const uidCot = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  // PDF simples em A4 com uma tabela (cotação etc.)
  async function tabelaPdf(titulo, sub, cols, linhas, arquivo) {
    const K = 5, W = 210, H = 297, M = 12, pags = [], LH = 8, hoje = new Date();
    let c, ctx, y;
    const mm = (v) => v * K, f = (peso, t) => { ctx.font = peso + ' ' + mm(t).toFixed(1) + 'px "DM Sans", Arial, sans-serif'; };
    const cortar = (t, max) => { t = String(t == null ? '' : t); if (ctx.measureText(t).width <= mm(max)) return t; while (t.length > 1 && ctx.measureText(t + '…').width > mm(max)) t = t.slice(0, -1); return t + '…'; };
    const nova = () => { c = document.createElement('canvas'); c.width = mm(W); c.height = mm(H); ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000'; pags.push(c); y = M; };
    const cab = () => { ctx.fillStyle = '#eee'; ctx.fillRect(mm(M), mm(y), mm(W - 2 * M), mm(6.5)); ctx.fillStyle = '#000'; f('700', 2.8); let x = M; cols.forEach((co) => { ctx.textAlign = co[2] ? 'right' : 'left'; ctx.fillText(co[0], mm(co[2] ? x + co[1] - 2 : x + 1.5), mm(y + 4.4)); x += co[1]; }); ctx.textAlign = 'left'; y += 6.5; };
    nova();
    f('700', 6); ctx.fillText(titulo, mm(M), mm(y + 6)); f('400', 3.2); ctx.fillText(sub, mm(M), mm(y + 11.5)); y += 18; cab();
    linhas.forEach((l) => {
      if (y + LH > H - M - 8) { nova(); cab(); }
      let x = M; f('400', 3.1);
      cols.forEach((co, j) => { const v = l[j] == null ? '' : l[j]; ctx.textAlign = co[2] ? 'right' : 'left'; ctx.fillText(cortar(v, co[1] - 3), mm(co[2] ? x + co[1] - 2 : x + 1.5), mm(y + 5.4)); if (j >= l.length) { ctx.strokeStyle = '#999'; ctx.lineWidth = mm(0.2); ctx.strokeRect(mm(x + 1), mm(y + 1), mm(co[1] - 3), mm(LH - 2)); } x += co[1]; });
      ctx.textAlign = 'left'; ctx.fillStyle = '#ccc'; ctx.fillRect(mm(M), mm(y + LH - 0.2), mm(W - 2 * M), 1); ctx.fillStyle = '#000'; y += LH;
    });
    y += 8; if (y + 20 > H - M) nova();
    f('400', 3); ctx.fillText('Fornecedor: _______________________________    Prazo de pagamento: ______________', mm(M), mm(y + 4));
    pags.forEach((pc, i) => { const cx = pc.getContext('2d'); cx.font = '400 ' + mm(2.4) + 'px "DM Sans", Arial, sans-serif'; cx.fillStyle = '#555'; cx.fillText(titulo + ' · ' + S.fmtData(hoje) + ' · página ' + (i + 1) + ' de ' + pags.length, mm(M), mm(H - 6)); });
    const bytes = Pdf.gerar(pags, pags.map((_, i) => ({ img: i, wMm: 210, hMm: 297 })), 0.9);
    const r = await salvarArquivo(arquivo, bytes);
    if (r === 'ok') toast('PDF salvo.');
  }
  // Aba dos pedidos já conferidos: por dia em que foram conferidos, com filtro de período
  function viewPedidosConferidos() {
    if (ui.pedConfData == null) ui.pedConfData = '30';
    const diaConf = (p) => p.recebidoEm ? S.diaKey(new Date(p.recebidoEm)) : p.dia;
    const porData = filtroData(ui.pedConfData);
    const todos = S.pedidos().filter(pedRecebido).map((p) => ({ p, dia: diaConf(p) })).filter(porData)
      .sort((a, b) => String(b.p.recebidoEm || b.dia).localeCompare(String(a.p.recebidoEm || a.dia)));
    const prob = todos.filter((x) => x.p.status === 'problema').length, hoje = S.diaKey(new Date());
    const venc = todos.map((x) => vencimentosPed(x.p).map((d) => S.diaKey(d))).reduce((a, v) => a.concat(v), []).filter((k) => k >= hoje && k <= S.diaKey(S.addDias(new Date(), 7))).length;
    let html = '<header class="hdr"><h1><span class="sup">Entregas de fornecedores</span>Pedidos conferidos</h1></header><div class="sec">' + abasPedidos('conf') +
      filtroDataHtml(ui.pedConfData, 'pedConfData') +
      '<div class="grid3"><div class="stat ok"><b>' + todos.length + '</b><span>conferidos</span></div><div class="stat"><b' + (prob ? ' style="color:#B3261E"' : '') + '>' + prob + '</b><span>com problema</span></div><div class="stat"><b>' + venc + '</b><span>vencem em 7 dias</span></div></div>' +
      (todos.some((x) => x.p.valor > 0) ? '<div class="card linha"><span class="tx"><span class="t1">Valor dos romaneios conferidos</span><span class="t2">no período escolhido</span></span><b>' + valorPedTxt({ valor: todos.reduce((a, x) => a + (Number(x.p.valor) || 0), 0) }) + '</b></div>' : '') + '</div>';
    let atual = '';
    todos.forEach(({ p, dia }) => {
      if (dia !== atual) { if (atual) html += '</div>'; atual = dia; html += '<div class="sec-t"><h2>' + fmtDia(dia) + (dia === hoje ? ' · hoje' : '') + '</h2></div><div class="sec" style="padding-top:0">'; }
      html += '<a class="card" href="#/pedidos/' + p.id + '" style="display:flex;flex-direction:column;gap:3px;padding:10px 14px;color:inherit;text-decoration:none;border-left:4px solid ' + (p.status === 'problema' ? '#B3261E' : 'var(--green)') + '">' +
        '<span style="display:flex;justify-content:space-between;gap:8px"><b>' + (p.seq ? '<span style="color:var(--quiet)">nº ' + S.numPedido(p) + '</span> ' : '') + esc(p.fornecedor || 'Sem empresa') + '</b>' + (valorPedTxt(p) ? '<b style="white-space:nowrap">' + valorPedTxt(p) + '</b>' : '') + '</span>' +
        '<span class="dica" style="margin:0">' + esc(p.loja || '—') + ' · entrega ' + fmtDia(p.dia) + ((p.anexos || []).length ? ' · romaneio' : '') + (p.nf ? (p.nf.semNota ? ' · <b style="color:#B3261E">sem nota</b>' : ' · NF ' + esc(p.nf.numero || '✓')) : '') + '</span>' +
        (p.prazo ? '<span class="dica" style="margin:0">' + prazoPedTxt(p) + '</span>' : '') +
        '<span style="font-size:13px">' + statusPedTxt(p) + '</span>' + (p.obsRecebimento ? '<span class="dica" style="margin:0">' + esc(p.obsRecebimento) + '</span>' : '') + '</a>';
    });
    if (atual) html += '</div>';
    if (!todos.length) html += '<div class="sec"><div class="vazio">Nenhum pedido conferido nesse período.</div></div>';
    return { html, aba: 'pedidos', acoes: {
      pedAba: (b) => { ui.pedAba = b.dataset.v; atualizar(); },
      pedConfData: (b) => { ui.pedConfData = b.dataset.v; atualizar(); },
      change: (el) => { if (el.dataset.dia === 'pedConfData') { ui.pedConfData = el.value || '30'; atualizar(); } }
    } };
  }
  // ----- Itens do pedido de compra (feitos com os produtos do app) -----
  function totalItensPed(p) { if ((p.itens || []).length) p.valor = Math.round(p.itens.reduce((a, i) => a + (Number(i.qtd) || 0) * (Number(i.preco) || 0), 0) * 100) / 100; }
  function lerItensPed(p) {
    if (!(p.itens || []).length) return;
    document.querySelectorAll('[data-pi-qtd]').forEach((el) => { const it = p.itens[Number(el.dataset.piQtd)]; if (it) it.qtd = S.num(el.value) || 0; });
    document.querySelectorAll('[data-pi-preco]').forEach((el) => { const it = p.itens[Number(el.dataset.piPreco)]; if (it) it.preco = S.num(el.value) || 0; });
    document.querySelectorAll('[data-pi-un]').forEach((el) => { const it = p.itens[Number(el.dataset.piUn)]; if (it) it.unidade = el.value.trim().toUpperCase() || 'UN'; });
    totalItensPed(p);
  }
  const n2 = (v) => (Number(v) || 0) ? String(Math.round(Number(v) * 10000) / 10000).replace('.', ',') : '';
  // Itens no mesmo formato da planilha: QUANT COMP. | PRODUTO | PREÇO UND/KG | PREÇO TOTAL
  function itensPedidoHtml(p) {
    const its = p.itens || [];
    const grade = 'display:grid;grid-template-columns:64px minmax(0,1fr) 84px 78px;gap:4px;align-items:center';
    const cab = (t, al) => '<span style="font-size:11px;font-weight:700;color:var(--quiet);text-align:' + (al || 'center') + ';line-height:1.1">' + t + '</span>';
    return '<div class="sec-t" style="padding:6px 0 0"><h2>Itens do pedido</h2><span class="dica">' + (its.length ? plural(its.length, 'item', 'itens') : 'opcional') + '</span></div>' +
      (its.length ? '<div class="card" style="padding:8px;display:flex;flex-direction:column;gap:6px">' +
        '<div style="' + grade + ';padding:0 2px 4px;border-bottom:1px solid var(--line)">' + cab('QUANT COMP.') + cab('PRODUTO', 'left') + cab('PREÇO UND/ KG') + cab('PREÇO TOTAL') + '</div>' +
        its.map((it, i) => '<div style="' + grade + ';padding:2px;border-bottom:1px solid var(--soft2, #eee)">' +
          '<div style="display:flex;flex-direction:column;gap:3px"><input class="inp" data-pi-qtd="' + i + '" inputmode="decimal" value="' + n2(it.qtd) + '" aria-label="Quantidade de ' + esc(it.nome) + '" style="height:40px;font-weight:700;text-align:center;padding:0 4px;color:#0070C0">' +
            '<input class="inp" data-pi-un="' + i + '" value="' + esc(it.unidade || 'UN') + '" maxlength="5" aria-label="Unidade" style="height:26px;font-size:12px;text-transform:uppercase;text-align:center;padding:0 2px"></div>' +
          '<div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span data-a="piNome" data-i="' + i + '" role="button" tabindex="0" style="font-size:13px;font-weight:600;line-height:1.2;word-break:break-word;cursor:pointer">' + esc(it.nome) + ' <span aria-hidden="true" style="font-size:11px;color:var(--quiet)">✎</span></span>' +
            (it.produtoNome && S.norm(it.produtoNome) !== S.norm(it.nome) ? '<span class="dica" style="margin:0;font-size:11px;line-height:1.2">Produto: ' + esc(it.produtoNome) + '</span>' : '') +
            '<button type="button" class="lnk perigo" data-a="piTirar" data-i="' + i + '" style="min-height:0;padding:0;font-size:12px;align-self:flex-start">Tirar</button></div>' +
          '<input class="inp" data-pi-preco="' + i + '" inputmode="decimal" value="' + n2(it.preco) + '" placeholder="0,00" aria-label="Preço por unidade ou kg de ' + esc(it.nome) + '" style="height:40px;text-align:right;padding:0 6px;color:#C00000;font-weight:600">' +
          '<b id="pi-sub-' + i + '" style="text-align:right;font-size:13px;color:#C00000">' + (valorPedTxt({ valor: it.qtd * it.preco }) || '—') + '</b></div>').join('') +
        '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 2px 0"><b style="color:#C00000">TOTAL DO PEDIDO</b><b id="pi-total" style="color:#C00000;font-size:17px">' + (valorPedTxt({ valor: p.valor }) || 'R$ 0,00') + '</b></div></div>' : '') +
      '<button type="button" class="btn sec2" data-a="piAdd">' + I.mais + 'Adicionar produto</button>';
  }
  function escolherProdutoPedido(p, aoEscolher) {
    const lista = (q) => { const b = S.norm(q); const ps = S.produtos().filter((x) => !b || S.norm(x.nome).includes(b) || S.norm(x.categoria).includes(b)).slice(0, 80);
      return ps.length ? ps.map((x) => '<button class="lst-item" data-m="pick" data-id="' + x.id + '"><span style="flex:1;display:flex;flex-direction:column;text-align:left"><span style="font-weight:600">' + esc(x.nome) + '</span><span class="dica">' + esc(x.categoria) + (Number((x.fiscal || {}).custo) > 0 ? ' · último custo R$ ' + Number(x.fiscal.custo).toFixed(2).replace('.', ',') : '') + ((p.itens || []).some((i) => i.produtoId === x.id) ? ' · já está no pedido' : '') + '</span></span></button>').join('') : '<div class="vazio">Nada encontrado.</div>'; };
    modal('<h3>Adicionar produto</h3><input id="m-busca" class="inp" type="search" placeholder="Buscar produto ou categoria" autofocus><div class="picker-lista" id="m-lista">' + lista('') + '</div><button class="btn sec2" data-m="fechar">Fechar</button>', {
      input: (el, m) => { if (el.id === 'm-busca') $('#m-lista', m).innerHTML = lista(el.value); },
      pick: (b) => {
        const x = S.produto(b.dataset.id); if (!x) return;
        if (aoEscolher) { fecharModal(); aoEscolher(x); return; }
        p.itens = p.itens || [];
        if (!p.itens.some((i) => i.produtoId === x.id)) p.itens.push({ produtoId: x.id, nome: x.nome, unidade: String((x.fiscal || {}).unidade || x.unidadeEstoque || 'UN').toUpperCase(), qtd: 1, preco: Number((x.fiscal || {}).custo) || 0 });
        totalItensPed(p); fecharModal(); atualizar(); toast(x.nome + ' no pedido.');
      },
      fechar: fecharModal
    });
  }
  // PDF do pedido de compra, no modelo da planilha da casa: logo, data, fornecedor em destaque, tabela de itens,
  // CNPJ e loja de entrega, prazo, total, horário de recebimento e o aviso para quem recebe.
  const LOGO_PEDIDO = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwMDAgQDAwMEBAQFBgoGBgUFBgwICQcKDgwPDg4MDQ0PERYTDxAVEQ0NExoTFRcYGRkZDxIbHRsYHRYYGRj/2wBDAQQEBAYFBgsGBgsYEA0QGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBj/wAARCAC8AYADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7mJKHGc0uB2PFIDjIoAxXj63OpIMc9aMe9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96Me9FFGoWDHvRj3ooo1CwY96DkDIooqoNpiewnc0tHc0VL3GgooooAKKKKNQCiiijUAoooo1AKKKKNQWoUUUDk9aNQCijGD1oIwM9j0o1AKKOR8pXPvQcDgHPvRqAUZpCVHLNik4blc4PfFK7GlcdkUUhBHRXP0U04I+eI3+m009SbiUUBXwG8tsd+DTtjjAwWB6HFGo2rDaKdscnbsOfXFIEb0Yn02mnZgJRQVcdUYfgaTnpg5+lLUELRRz6UZ3YHT3o1AKKU+ijPvRxvGT17UagJRQdwQ/L+NGQeRSuAUUUU9QQUUUUrsGFFFFPUAoooo1AKKKKNQCiiijUAoopRyQB+NVHcGJ3NFHc0VPUSCiiijqMKKKKACiiigAooo9+tAXsFFAwc4bJ9KMSHGI8D9KBczYUHGKytZ8S+HvDts1xresWtqi9QZBn8q8e8XftZ/C/w1mLT7n+1pxwVQYpmkacpbI92AP90/lTHkijVpZXVI16ljgCvjW9/bjuZtaghsfCvl2TMN8xboK+mfDviLw38WfhyLmyn329zHtdI2w0ZxSNHQcNZGvfeNvB+lQtLe+IrOJRwQJQSK4rWf2i/hBoUbCTxMk8i9VQZr41+P8A8FPEfw88RyajbXN/faTcMW3CViEzXiKwwswClnJ7sc4oOmhg41dbn31qX7aXw3tQ39n2cl2w9sVxup/t022WXSvB7M38LlutfHe1N+0QouO+0c05cAYAUY9BU3OpYGEWfTF/+234/mybHw9FCvbODWNcftk/FmZcw28cTem0V8/jYf4yWp2XbnGCvfNO7NI4Ol2Pa7n9rP4wytvXUEjU8bAnU0o/aC/aKfE0Qu2VuVAtyRXjmlWpvPEdhADuJnT+dfq54P0vTI/AWkx/2faORbLljCOeKEcuIUKOqR8CSftQ/G2xmEV7eNFN3R48GrUH7XfxghO0yxyAf7I5rC/aQlhPx01C3iRIlibhY1wBXk+B03Gi7N4UIVFex9FWf7afxKglAvdHSce3FdZp/wC3NfRxqNS8HeZJ/EQ2K+STuU+tNYjBLLzTUivqtNq1j7d079uDwpcSAan4ae1Hc7s12+i/tbfB/V5Fin1BrN2/vL0r87NibgGRSpHcVG0cXlDfGqgdGAANJXkZSwFOW2h+rOlfFX4b6woOneKrZ93QMwWumttT029iL6bfwXYXr5Thv5V+WHw4+Gniv4h+JobLw5DeCDdiSVXKqo7nNfoX4A8AeHfg14Ij8/UJZ7lUzLNNIW3HuOaJWjuziqYblahHVnpvYOpY56jFKSMcLxXzzrP7Qeo2/iZ4tJsxcWanBNb+g/tCaJczLBrVobUnq/WuN4+jF8rO2eRY2MPact0ezbsDpS5zzWFpfi/w7rUYfTtSikDdFLAGtsAsAUwR3I5rqjUjJXizy6lGUP4isOoI5o6nOMAUZVsYYj14rVX6Gfw6oKKXGecYX1pAQehzU3fULp6hRRRQAUUUUAFFFFABSgFmCqvPc5pKCMjBpx3AO5oo7mil1Egoooo6gFFFL0IzyG6Y7UDEpc0nIRg3Xs1Aw6HyzkjueM0XGmGTQOpJP4noKNqgbty4HbPJ/CvmX9pD4k/FvQbeTSfCPhye3smGDfRqWLD6UDhFyZ6N8Tfj54H+GNq0eoXUd/qH8NvEQefwr5W8b/th+PNd8y28OWv9j278Iw+YgV8+X93qF/q0tzrM1xJeMcyNc+vtmoI3UgmN+B7UM9ajhYJXZq634k8TeJb03Wv63dXrscn94QB+FZQigQ58vfju3NKSPvrnBp2CqtgbhU6nXGnCOyGkYQhsKG6KBXpPwe+L+vfCvxQk8Ujy6XKwE8BPCj1Febb4wvzttPYGlw8zCCKCS5kPSKIbsflTQpwhJWkfqlpep+Ffi/8ADXMQhu7W7ixIh+Yxkivg344/A3Wvhh4gmvrK2afQp2LJKv8ABXdfs0aN8bNE8SJd6TpU/wDYEpHnRTEjA+hr7V1/w5pXirw82meJ7SF7aVfnSVsYPtmq3PKU/Yy0eh+RYuY9pMYdx2CrmpEEkh2w210fcRE5r9I3+Ff7PXhTdNc2enRMnJLTBv0rlNY+K/7MXhFGW2trK6nj6RrECCfrSUTqWN/liz4VtNG8QX8ohsdCvp2PQ+QwrpbD4OfFTVgFs/CVwd3dgRmvpW6/bM8Dacxj0DwFauB91hGo/pWTeftx6oB/oXguGL0207IaqV5bROE8Dfs1/FoeNrDUL/w+bW0icM+TnpX6DaXbS2egWtq8bK0UQTAU8HFfCl/+2t8Q5/8Ajw0iOD61nj9sf4sZy0MfPbaKSaMJ0a1T4rHQfGX9nP4r+J/irqOv6Hpvn2s5yMnrXlV9+z18Y7LO7wxJJt6gZruk/bN+KCn5rRG/CrFv+2t8R45cTaRFMD2K9KehcPrEVZJHi998NfiNp2Tf+D7uLb1KoTWFLputW0jR3ekXsZHYwNX1JZ/tvamEEeqeC7a4/vEqK2Lb9sP4dagyJrPgC1BkYIR5S5yfwp8qfU1VatHWSPjh3mjjzLa3Sn3iNer/AAd+BviH4pa6k/lS2+kRkebNIu3ivvfSfBfw68VeG7LXB4StfIu0DqNgG3NdHZQ+HtBsxpelLaWKDgRoQpH1rPmUNzCeKdXSCOL0+x8EfBXwKljYCGEovzOAN8hrwbxv8Q9X8Xai4kuHt7DP7uMV6b8RvhV4j8R6i+p2eq/ak6iAHivF9V8MeIdCmePU9KljC9wpIr5/MalWT02Pq8hoYSPvzknIyQQkflj5c9+5pQULkhB9CKb5qbgTy3+1xin/ADFeMcd68GUpX1PuaTTjboOtri7tbj7Ra3MsLjptY4ru/Dnxk8X6FhJXN/bp0jbgiuBG08B+fpR6gnBrSnjKlN+6zjxGWYas3GcT6g8JfG3w9rqpBqJFjcscbG6V6dBcw3UXmW0ySxkZBU5r4OZBkEEqw6FeDXX+F/iR4m8KSoIbx5rZTzE3Nezhs3cWlUPksx4Us3LDs+xT80YIOPUGnEAcAYFeZ+DfjHoPiVFgvitlcH+Fj1NekxTRSxCWF1lQ9CpzX0FOvGqrpnxmJwlWhLlqRsx9FICWGSMClznkDHtVJ3OUKKKKYIKKKKACiiinHcA7mijuaKXUSCiigg9c0dRhR0UlRlqXIA6UmNwHJH0oBasTqwRDmQ9RXn/xS+L3hr4X+H5LrVLiKe+ZT5Vorck1zPx1+OulfC3w+1ragXGsXKlUjU8x+9fnv4o8Ta1408Qyaz4hu5biZ23KrNwv4UkdlDDOb1PRdX/aT+J+oeOpPEdhqzWtur5js8cAV7J4D/bOt7mJdP8AiLokXPym6K7gfwr5Abc0u4HnpSNGAMcE+pGcU07He8NG1rH6GXHg39nz44WRutOazW6cZ8xWEZB+leN+O/2LvEWns934I1UajEeRbkYwPrXy/YX2qaRcJNpN/PZOpyHSQgE/Svdfh9+1j8SPDN7b6dq4OuQswQRdCBTumc8qNWGsWeSeJvAPjXwRftb+I9AuIVHG5ELD86z9E8P6/wCI71bLQtHurmVzgfuyB+dfqZod1pvxA8EW2o674fhVLlATbyxgtz9aqajP8NfhRo0mo3VtYaRGgLAFQWalYFj3H3WtT5C+H/7HPi/XDFdeMbwaXankxdcivcrDwV8APgRarc6rJaS6goyZHYSEn6V4/wDFP9sLVNZSbTPh/EbO3OUa5PJYew7V8v6tqup63fNqGtajPdXLEt+8kyD+Bp6IapVavvSdkfYnjn9tLTrOF9N+HWhJOw4+0gbAv4V89+Kvj58VfF0rfbfEclrC33Y4xjFV/ht8ItT+KSyweH7xortOsWzAP41t+KP2aviv4RsnvrzTRc26AkyI2dopXNKVKjB2b1PMHuNc12/hs5NWu7m6nbaN0pAJr6p+HH7HNpfeEV1/xlegyyR747NTuzx618nJJNb3pCZiuIm+93UivoL4D/tD694b8RjT/G2tNJoiL8pb5ttFyqykl+7PIfiJ4an8JeP7nTE0Sayt1YqmYztI9c1zG0LwFyK+h/jz+0JofxEQ6FoHh6FoFJ/4me0BjXzsuQgAOfek2bUpTa1HkqRjGKMADG80nGMmgcjAPPYetK9jZpbsXcc8NRuyDl9x7D0pGbGMqEz79a9W+FnwA8afE+5Fwts+n6VkZuXGNwo8zOVTk957HmOm6bqGtanFpmkWslzeSHAVF3D86+qvhF+yJfXUtv4h+IbpAqEPDY7c+/NfQ/w5+C/gj4YaTGLCxhnvgv729lGefxqp8QfjJpugwyWGkkXl6o2lVPCVjWrRpxu2c0Y1cXU5aKNHxt420z4e+EYtNsUXzFTZFEp+7XzHqPiDWdV1eTU5b2YSyNnAcgCo9W1jUte1WTU9TmaZ3OQhPC1RI5BJ+Q/xV8zjcwlVfLA+9ynI6eGp81RJtnZaJ8VfGOgSIq37Twj/AJZtz+tel6N8btC1hFtfFOlxxkjDOVzmvDbTTdUv/k0+xkugehC1dvfB/iixhEt5o0gRhkMBnFKhi8RTVpRuicZl2Bm7tpS8tGe8XHw/+G/jiBrnRriKGduRtbH6VwHiH4GeJ9JaSXTZftkI5Velec2Go6pouoLJp91NazIc8k4P4V7H4P8AjzNbNFY+Ko94zt87tXTGdCt8aszzqmHx+BXtKM+ePZ7njN9Y3+k3JttSs3t5M4wRx+dVyNvGMH65r7A1TQfCHxA0UTrFFMJFysqYyK+dvHvw01PwbevLCrXFgxyJRzsFc+Jy9qPPDVHflufwrv2dZcsjiccZPWjDbclgB2ppIZQ0Zz7etL0PTmvMUnLSZ9KqnMlZAAC6urNFIvRlOK9K+HvxV1Xw5q0OnapO1xZSHarsc7a82BOSR1pCQFKMOPWt6GInSejODH4CliocrWp90WF/barp0dzazB42AbK1czkZr5Z+F3xMufDd/HpWpys9lIcJu7V9O2V/b3+nx3lqwkgYZ3A19bgsXGtGx+W5tlVTBVbS2LAPrS004BGGyD0PpTzjPHSu3yPJbEooooAKKKKcdwDuaKO5opdRIKCOnNB6UBehPejqMCcECuJ+KXxG0/4aeBbnXLoB5QhEcfqe1dsvMhVhnuCe1fCH7XHxIGueMk8M2cmYrQ4kUHINBth6bnI8I8ZeMNW8deMLnxDq8paR2JRWOQo7VgZLd8+9GwH5VGAetbXhPwxqfjPxXBoGkruuJjgEfwVJ7atCJj44ppO0jcPlPWvo29/Yw+IkNsktrqImcjJTFcjq37Lvxn0pS/8AYX2sJ93a33qdmZrFU31PH8FmSIK0jOcRoOua+vv2bf2corvyfGvjS0L4w9rbOMfnUXwB/Zj1GDV4/EvxFshD5Tbks255r6m8a+KtH8CfD+61W6nitI4IyII+meOMCg5sRiOb3YHLfFj4yeGvhN4cLSPFJqJTbBZJj5fSvz2+IfxG8UfErxFJqWvX8v2ctlIQ2Ao7DFVvHnjG+8eeO73X76V5k3kQox4ArnNu3g8ii5tQw6XxIRiiEMiiNegcDr+FfUPwO/Zi0fx1ocHiXX9WLW8hz9mA/rXy8chumVPavoX4P/tOj4ZeHRoOoaE1/b9pQ2MUi8Qp8vLA+1fD/hDwN8NdF2aTZ2+lwxr89wzAE++a85+IX7TXwu8Pabdacl8NckkVkeEcgH615h44/aO+GPxS8CyeHdQubjR7hlO2RMjB+tfI+qaZpumak0Wm6idSgLEpPIOR9aZxUMK5u8iXxJqNlq/im61bTLFra1nkLCFRkjJrKDwuCm4ox/hfjNdR4Avja+PbMQ6X/a6vIFltVXORmvvG6/Z0+FfjPwtbX0/hz+x724iB2qfuNii1zsqYiNL3WfnXsRVCxIAe6ijo23Fe7/FL9ljxb4Atp9X0i5/tPS1JYnoYhXg4IclT+7fOD/smixrSqRqK6A01iEjbcce/pSs2xlDggjqByWr3L4Jfs6678SNRh1jXY3sNGiYNhxgyiklcJzjBN3H/ALPXwLn+IviKHWNbiePQrdt2WH3zX3rLcaD4L8Npbw+VYWNumAo43YrLM/hX4XeBEs7OOK1tIEwEHVyK+avHnj/UfG2puiyOlip+SMHHFcGNxsaMbdR5fl1XManaJ0vjv4yan4gkmsNEY29kpKlx1YV5UzZfz3c7nPMjHJNKcbModuyu7+Hnw5uPHF40s+6C0X+PH3q+c56uKnZH3kKeHyqjzW2ODLoj5zvz6c00OrDAXax7E19YaT8FvBOnRDdZ+e46sxrM8W/AzQNUtvM0k/YJgMhhzmul5RVS50eYuKcNOfK07HC/DP4k+GfDtiun6xCkb9PMKZr03VPip4Hi0ppReQzKV5TZnNfNXibw3N4Y1dtOv5BIRwrY5NYoRVRmZSCOx70o5jVofu2kaVckoYup7dSeupt+KtVs9b8TS6lYxC2tGPCgdaxgq7cFPMDdFPaux8L/AAw8ReLLEXdiPKhPerniP4R+J/Ddib1gbiJRlyK5amHrSftbHo0MfhaMvq7krmf4K8f6r4Nv08qRp7Un54mPCivpXStb8O/EPwpsQpIsq4eI8lTXx7gNCQw2qDyneuj8FeKr/wAJeJ4by2lIt2YCRM8EV1YXHOL5JbHl5vk0Ki9vQfvLU3viN8NtU8Kag95aQl7JzlcfwivPgV6KcivtOJ9N8Z+EUaVFliuE5B5xXzF8SvAx8I66Xgb/AERzkCqx2E5PfgLI85dS9Cv8SOKJxSHBADd6X7/zJwvpRjI9q8aS1PrYO8dQZWZgD/D0Ir1f4UfEvUdI1SHRNSl3WEh2oWPSvKMcYzQrNFOk0bEOhyprrw9d0pKzPNzLARxdNxqI+7oJFuLdWhIMbDINS/UYrzj4SeKj4h8IxwSvmaAbSa9IY5NfZYeoqlNSPyPGUHQqum+glFFFbHKFFFByFyq7z/dpx3AO5oo7mil1EgPSkT7+QeRS0HBBG7aF6j1pdQZheM9Um0f4f6pqa8SQxNgj6V+VXibVZtb8aalqk0hdpJT1OT1r9a76wttT0mfTr+DzLWYbXXrkV8seOv2K7LXPEsup+FtdOmQTHc0O3NM7sLiI09z4o+6S5bpWr4b8S614S1ldV8PXAt70ciTGa+mz+wxrJjJ/4TDH+zs604/sL60Vz/wmYGOmE60WO2WMpvc8/wBM/a4+MVgohuLpL4DqSMV3fhD9srxtq3jHTdBvNDVnvHCbs9Oak/4YY1rjHjD6/Lit/wAE/sbaj4Y8fWHiC88SC8S0fcI9tO7OarPDuGi1PrG3kmmt4JLhAHMYkf0GRXwf+1x4+n1zxpH4Yt7w/ZYDgqh4P1r7zkUPCImiYxsgQke1fKXxi/ZNvvGHi1vEHhXVzDJOcyI3OKRz4ZwTvI+KYxgGJRt2jj3oPPU819NQ/sReOJMef4iVPoOlX0/YY8RmLM3jDD9zso5T0/rVLoz5VLGg/MjDOAOuRX05c/sQeNoWKW3idZh2bbWXN+xh8TEciK+RkHT3osP63T3ufOzIjRgtEgVRkPgZr1r4J/A6f4yXFyw1gWVtbkeYy85r0vQ/2I/FF0Qdf8S/ZkPBULmvo74OfBDSPg3ZXNvp+oSXkl1958dKLGFfGRS9xlL4Yfs5eCvhlMb+GNdRvx0lkHT8K9gBDEkBQF6cUjZBJwzMO+KGjYgoFJY846YoPMdXn1kzkPibqGkWPwt1V9cvIobd4iCsjgbuO2a/LPVHsW8RXz2RD2rSMYsHrzX6f/Ev4S6L8UdMisNau5oooRwsbEZ+vrXh4/Yh8P22uwXdn4kZrWNw5gK9cdqGdVGtGGh59+zT8AZvFd6PF3iy3P8AZ0Z3QRSD79fYHiXxPoHgXw0qRxxW6RLthtkwM1vaLo9poeg2ej6fb7baBQoCjHSuB+IvwofxveC6h1B7d16jsK58RKah7m5rRnTqVl7V6Hz54v8AGereMdVkvL12jtwfkt88YrnVCKflcKT2r20fs6XZIJ10kdxtqwv7OOGV31o5+lfN1cBia0rs++w+eZfhaajA8JxuiOwjI65712XhL4l674Q2RW4Se17wjjH416Uv7OEJwJNack9wtSL+zjZAhv7ZYgdVxVUsDiKUvdM8Vn2X4mPJUeho6V+0B4Zl08/b4DHOBny/U1m6h+0VYujrp+kbj0yW6VKP2c9KfJ/tQj6LUT/s4aaAQusMvttrvtjLWPCX9jqfNdni3iTX5/EfiB9SuVwWPC5zistt2BvIw38Ve7Sfs4gIRFrTYPT5aqyfs4akrDy9aJB/2a8ypgMRKV5I+io8QYCEVFPQ4vwf8Vdd8JR/Y4YftFqOg6VoeJPjVr/iCxewhtfIiYYZDzitmT9nTXg2f7Z3DsoWlH7OniEqUOsbSeh21t7DGcvKtjkqYzKZVVV0ueNlTI7MxwScmmlBIh2NtI7GvaF/Zx1s4B1k47nbUn/DOGsBwX1vIHVgtYf2fWvdrU9CXEWAjHkTNr4DeJnvdOm0idv+Pbhc963fjToUOoeEDdKuWi5NVfAHwh1LwhrovTq3nRd1xjNejeItGGu+HbjTGzG0q7dxHSvcVKTocklqfFYnF0o41VaT0PiLgJ8hxg4p2fevbH/ZxvNzFNeJBbPC0v8AwzlqG07taZR2O2vCeV1r7H2lPiXCKKTZ4gfrQMNnnBHT3r27/hnO+LDOtsP+A9aQ/s5X+cHWmJ9NvSk8srJ7Ff6x4PZyMH4K+IG0/wAX/YHkCxydRmvqNGDRhh0PNeQ+DfgbZ+HNWXUdQv3uJVOV4xXryLsUJ2AxX0OBpVKcbSR8HneKoYirz0h1FFFegeIFKMK6lhwehpKO+acdwDuaKO5opdRIKN3PqB1FFAJGcj5fWjqHU8++L3xCvfhr4IPiGw0/7WerR56V4Jov7YnjfWbZptP+GtxeID8zxZIH5V7X8f8ATlvvgbq0rgMIYySPwr5B/Z/1L40Q6NeWvw60mC8ti7bmmQED8TTO2nSg43Z7E/7aL2mox2Wq+BZ4L1yFEBYg/lXrnib4s32h/A8ePo9DeKQqGW2duRmvJPhz8APFHiH4mTePPi/FDHcRPuhtEUYJr0X9ptIrf4BzxW6KkaJhVHAAp3uRJQukkdH8HviTP8UfBA1qaz+zyHqgbpWB498f/F/w5rzx+GfAn9p6WnLXJkxkV53+xfrcF14G1iATDy7Plzn7o71h/Hz9pKTUb9vh78NdRVppW8me5HGOx57UhKCc/IrXP7ZXjCz8SLoreDM3ZkCGGJt/fnpX1ZoGvanrXgOLWhpzWt9LFv8AszHGDjpXzt8DPhV8PfA6ReJ/F/iGy1DX5/3n7yRW2E819JXfiPQ7PwvPr7XsY023Us0keMcUFVlBu0UeIeK/jD8a/C7XN9c/D0f2VCTi5abGRXHeBv2vPE3izx5beH/+ETkKSvslkQ7gnNcF8SfjJ4i+OXjkeCvDGpJpnh9JNks7NjeM8mvoP4PeCvhP8MtIiS31mxvtXkA8y4Z1YlvagpwhTh7y1Nf41/FvVPhZ4Qg1i005roygHbnpXiOmftkeN9WtJLqx8BXFzDEMu0eSB+Vek/tZ20dz8Evt0bB1/hKjOa8F+Ccnxc07wPc23g3wJDqNleqVe4lA7j3oClCDjdnpvgj9sa68WeO7bw7d+FmtjM4jJLcqc4rrPjt+0LrPwe8S6VplnoIvYr9dwcnpmvkrT9C1/wAG/tIaePElh/Z91cXIcjHAyeley/towC5tvDGpxg/JGvQZ3HtQX7KLduh1Nt+038UpNGOrP8MG/sxRu+0FsAip/Af7Vuv/ABB8ZxeG9M8CkOW2yyh8hB3rwC91n9oNPgvBZHT3/wCEaePhkiy23Fez/scSeDP7JuokXy9eBO4SrtbPfrSCpSpxjset/HP4yXnwf8MaZqUGli7e7IUqT9w96XUfi7qFt8AYviFZaf8AaLl4w7W/93ivKf25ZhF4I0FmIBMhOw1r+A5Y9d/Yvuo3xIsVuenOOKbIpUoWuzj9K/bQ8Y6tO1vp/gGS7lTO4RfNjH0rR8P/ALaOoav4ztfD954RNnJLIEkYtyOcV5D8BrX4naNrOp6j4J8IpqyyO6GWYcAHjvWJ4z8L+LvC3xmsde8U6ANHN1OHYLyMk1NjX2NPU/S22nF5ZQ3SD5ZEDbc+tSuWEcjEcqpKpWH4RukvPAem3W/h4l59eK3hlZQzDbxgjrVPTY4GrM+RvH37XfiXwR46udBbw4JooXxvzzivdPhJ8WtD+Knhhb+xZLfUcZmtd3KV8k/tH+DA37RVlZABP7SfBPrk1ymo2Pjj9m3xmL20MwtLqLImHKkEUaWO2OHpyhpufRXxe/axT4e+N28NaFo6X7RnEz7vumvVvhB8S2+KHgca3cWotpQCTCO1fDvgf4eXPxjs/Efiy6ZzMFaVmPc9a95/Y61k/YdW8PS5V7eQptbqcHFTYmdGCjpuWPib+1Vrnw+8eyaDD4Y+2IG2od3JrEvP2x/Gmi6dHfaz8Op7a0lGY5WyA1cF+0vpd0P2h7VdNtTPdtIDHBjhjmtn4g6Z8bvFvwog03WvAENrYWkQKTJjcBjrTuactN7o9t8G/tB6v44+GFz4m0bw4xv4h8loDnfXnmu/tXfEzwxKg8RfDprHzGwgZ+tRfsXXxS51LRJVXz7c4KMPu1iftlayn/CbaXp5eNAHzgACmm0YqMVPXY9e+H/xj+LnjPU7OR/AH2fSJz811v6D1p/xR+P2q/Dr4m6b4bXSPOt7tgrTFuma674BXLT/AAX0ttwxtA4r5v8A2wz/AGZ8QNM1LJXY6sRTv1D2cJT0R9WeKPGTaD8MJPFcVv5u2ESiPPfGcVwvwL+Od38XnvI7zTRYtASoX1xXm2t/GPwLq/7K39lL4gVtV8gKbY9c4rk/2MNVUeNr+1d1yxJUAiknrdhKnZM9d8cfGj4peHvGN9o/h/4dSX+nWuT9sLEBgK4nwx+1Z8S/Ger3Oh+G/h+Lu/gbbNH5n3K96+M/iX/hFPg1rGrDy43RCu7bzzXyL+xxqkcvxz1m6jYP9rYseelOTuwhGMldo9z8ffHbx38PPBMGta34U8mZh88W7ODXnemftm+MdXtZbiw8AzTxwjMrpkgD616Z+15pP234EXd2qb3jYYA56mvB/hBZ/F+0+Fc2n+Gfh9Dd2F7Hte8lwGfj3qXcqlGEndnrHwv/AGtZ/H/jxPDF34a+xZO3zC2cGvp7qobdnIzmvzX8C6FrvgP9pC0tvEVj9iuribcFPQZNfpNG2+1ifpujU/pRd9TPEwhGV4C0UDpRQcwUUUU47gHc0UdzRS6iQUEEjb0z0NFH8QPcUdR2uUNZ0jT9c0SfRtVi+0Wlwu2RenFZnhLwR4c8BaM2meGLIWsEjbmwec10Q4Bx3oxzQVzNaDizbgjHcQOGPNYfifwnoXjXQ20fxBAbi2PAUHFbQ4XA6Ufw47UE3a1OF8H/AAj8EfD+wvbLw1YNbJfArOobO4Vzf/DM3wfTV5b7+wmW4uGLO4fkk+9evfw7e1AOKC1UZ5dF+zz8KYmxFot1Kyn+K5PH611y+B/DaeDpvC0NqyaVINskTNk/nXRn5hg9Pag8nNAuZs8htP2ZPhFbMzW+iSKzEsXSUqTWnZfAX4W6fdJdWmj3PmRnOGuCea9LPIwaO49qAU3LRmJrHhXQNf8AD40PV7LzNNQALExzVnw/oWmeGdITSdDtls7VPuqO1aXr79aD82M9qLicn8KOQ8T/AA18F+MNattY17TllvLRg0Uw4Oam8SfDzwh4utrWDxHp4uo7THk5/hx0rqSARggYo7g+lA+aRTg0zTrTSI9MgsYTp6LsWJlBGPpXO2Pww8E6V4pfX9L0VbW8Y5dojtBP0Fdd/Fu70mBjHagXNI5Lxz8NfB/xJsre38W6ebyKD/VjdjbT/D/w58L+FfCE/hrSLIppsw2tGWzuFdWecZ7dKMc5oHztGR4f8N6H4T0v+ztCs1toWJYoo5z9aoeLPAPhfxysC+JbJbj7Ocxt3FdODtOVABNIOBigXOyppWn2mkaXHptlHi1iG1M9qtBmRR+8yWP3iKcTkY7UlBLu9TkPEfwz8IeK/E1pr+t2PnXtocxSZxg1b8VeAPC3jbRYtL8R6bHdW0QxGD1A+tdIOBij0oLVRo5Twp8N/CHg3SptL0DSxb28oxIueoqTw/8ADzwh4X1a41PQNLW0urk5lkB6mun70EAqAegoE6kmcvqfw88Ia14mi8Qalpqz6lAcpOexro5UhuLVrWRhJHIuxwRwR6YqYkltxxmjODkAUBzM4/w18M/B3g7XbrWfDemi1u7k5lYHqay/GnwR+H3j7WI9U8TaY1xcocqQ2K9DwAxI6mj+IHuKB8zMjw74a0jwpo0ek6MpgtIh8qdcVj+Mfhj4L8dukvinTBeNH93nFdeOFwOlFAczR4+/7L3wbfMg8PMjN1QSdq3vB3wT+HfgHUzqPhjTGtpm6HdmvQjywbuKXPzA9xQHPIwfFnhPRfG/h6XQNfUz2c3316Vy3gz4GfDv4f6s+q+F9JMFy33m39a9GwACMdaP4g3cUApNGZr/AIf0jxRpX9l61AJrR+WjNTaVpdloWmRaXpcIhtU4jjX+Gro4LEdW60DjOO/WgSb6nJa/8M/B3inxNba5rWliTUbUhopgcc11QJEapt27QFA9hTxwMCjFAm23qIvTmloo6UAFFFFOO4B3NFHc0UuokFFFFHUAooooGFFFFAwooooEFFFFABRRRQAUUUUAFFFFAahRRRQFwooooAKKKKBhRRRQLUKKKKACiiigAooooAKKKKACiiigAooooAKKKKBahRRRQNhRRRQAUUUUAFFFFOO4B3NFHc0UuokFFFFHUYUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUU47gHc0UJzcMp6YoByPxpJ3YutgoooqWxhRRRVLVXCOrsFFFFA7a2CiiiglPWwUUUUMpIKKKKFqDVgoooqebS4ltcKKKKcXzK4dLhRRRQ3rYGFFBoqmrAtQooopPR2AKKKKAWoUUUU7A9HYKKKKXS4LVXCiijvQNRurhRRRQSnrYKKKKCraXCiiik3Z2BK4UUCimIKKKKACiiigAooooAKKKB97FVBXYM//2Q==';
  let logoPedidoImg = null;
  function carregarLogoPedido() { if (logoPedidoImg) return Promise.resolve(logoPedidoImg); return new Promise((ok) => { const im = new Image(); im.onload = () => { logoPedidoImg = im; ok(im); }; im.onerror = () => ok(null); im.src = LOGO_PEDIDO; }); }
  function pedidoCanvas(p) {
    const cfg = S.config(), K = 5, W = 210, H = 297, M = 8, mm = (v) => v * K, paginas = [], X0 = M, LW = W - 2 * M;
    const COLS = [36, 96, 31, 31]; // quant | produto | preço und/kg | total
    const CX = [X0, X0 + COLS[0], X0 + COLS[0] + COLS[1], X0 + COLS[0] + COLS[1] + COLS[2]];
    const COR = { verde: '#A9D08E', verdeForte: '#92D050', verdeData: '#C6E0B4', amarelo: '#FFFF00', amareloLogo: '#FFD966', cinza: '#D9D9D9', azul: '#9BC2E6', vermelho: '#FF0000', fundoVerm: '#E00000', azulTxt: '#1F4E79', qtd: '#0070C0', creme: '#F7F0DC' };
    let c, ctx, y;
    const font = (peso, tam, fam) => { ctx.font = peso + ' ' + mm(tam).toFixed(1) + 'px ' + (fam || '"DM Sans", Arial, sans-serif'); };
    const caixa = (x, yy, w, h, fundo) => { if (fundo) { ctx.fillStyle = fundo; ctx.fillRect(mm(x), mm(yy), mm(w), mm(h)); } ctx.strokeStyle = '#000'; ctx.lineWidth = mm(0.25); ctx.strokeRect(mm(x), mm(yy), mm(w), mm(h)); };
    const txt = (t, x, yy, cor, alinha) => { ctx.fillStyle = cor || '#000'; ctx.textAlign = alinha || 'left'; ctx.fillText(t, mm(x), mm(yy)); ctx.textAlign = 'left'; };
    const caber = (t, max) => { t = String(t || ''); if (ctx.measureText(t).width <= mm(max)) return t; while (t.length > 1 && ctx.measureText(t + '…').width > mm(max)) t = t.slice(0, -1); return t + '…'; };
    const centro = (t, x, w, yy, cor, pesoTam, maxW) => { font(...pesoTam); let tt = String(t); while (ctx.measureText(tt).width > mm(maxW || w - 2) && pesoTam[1] > 2.2) { pesoTam = [pesoTam[0], pesoTam[1] - 0.2]; font(...pesoTam); } txt(tt, x + w / 2, yy, cor, 'center'); };
    const R = (v) => Number(v || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const nomeCasa = String(cfg.ajustes.nome || 'Pizzaria Matuta').toUpperCase();
    const lojaObj = S.lojaPorNome ? S.lojaPorNome(p.loja) : null, ehMatriz = lojaObj && lojaObj.matriz;
    const nova = () => { c = document.createElement('canvas'); c.width = mm(W); c.height = mm(H); ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); paginas.push(c); y = M; };
    const cabTabela = () => {
      caixa(X0, y, LW, 10, COR.verde); centro('PEDIDO DE COMPRA ' + nomeCasa, X0, LW, y + 7.6, '#000', ['800', 6.6]); y += 10;
      ['QUANT COMP.', 'PRODUTO', 'PREÇO UND/ KG', 'PREÇO TOTAL'].forEach((h, i) => { caixa(CX[i], y, COLS[i], 5.5, COR.cinza); centro(h, CX[i], COLS[i], y + 4, '#000', ['700', 2.9]); }); y += 5.5;
    };
    nova();
    // topo: logo | nº | DATA | data ; abaixo, o fornecedor em vermelho
    caixa(X0, y, 40, 19, COR.creme);
    if (logoPedidoImg) { const ih = 14, iw = Math.min(38, ih * logoPedidoImg.width / logoPedidoImg.height); ctx.drawImage(logoPedidoImg, mm(X0 + (40 - iw) / 2), mm(y + 0.3), mm(iw), mm(ih)); }
    caixa(X0, y + 15, 40, 4, COR.amareloLogo); font('700', 2.9); txt('FORNECEDOR', X0 + 2, y + 18, '#000');
    caixa(X0 + 40, y, 64, 7); font('600', 3.2); txt(p.seq ? 'PEDIDO Nº ' + S.numPedido(p) : '', X0 + 42, y + 5, '#555');
    caixa(X0 + 104, y, 47, 7, COR.verdeData); centro('DATA', X0 + 104, 47, y + 5.4, '#000', ['800', 4.6]);
    caixa(X0 + 151, y, LW - 151, 7, COR.verdeData); centro(S.fmtData(p.criadoEm ? new Date(p.criadoEm) : new Date()), X0 + 151, LW - 151, y + 5.4, '#000', ['800', 4.6]);
    caixa(X0 + 40, y + 7, LW - 40, 12); centro(String(p.fornecedor || '').toUpperCase(), X0 + 40, LW - 40, y + 16.2, COR.vermelho, ['900', 9.5], LW - 44);
    y += 19;
    cabTabela();
    const ROW = 6.6, itens = (p.itens || []).slice(), minLinhas = 11, rodapeAlt = 6.6 * 6 + 12 + 7 + 16 + 14;
    const linhaItem = (it) => {
      COLS.forEach((w, i) => caixa(CX[i], y, w, ROW));
      if (it) {
        font('600', 3.4); txt(S.fmtNum(it.qtd || 0) + (it.unidade && !/^UN/.test(it.unidade) ? ' ' + it.unidade : ''), CX[0] + COLS[0] / 2, y + 4.6, COR.qtd, 'center');
        font('400', 3); txt(caber(String(it.nome).toUpperCase(), COLS[1] - 3), CX[1] + 1.5, y + 4.6, '#000');
        font('600', 3.3); txt('R$', CX[2] + 1.5, y + 4.6, COR.vermelho); txt(R(it.preco), CX[2] + COLS[2] - 1.5, y + 4.6, COR.vermelho, 'right');
        txt('R$', CX[3] + 1.5, y + 4.6, COR.vermelho); txt(R((it.qtd || 0) * (it.preco || 0)), CX[3] + COLS[3] - 1.5, y + 4.6, COR.vermelho, 'right');
      }
      y += ROW;
    };
    const n = Math.max(minLinhas, itens.length);
    for (let k = 0; k < n; k++) {
      if (y + ROW > H - M - (k >= itens.length - 1 ? rodapeAlt : 6)) { nova(); cabTabela(); }
      linhaItem(itens[k]);
    }
    if (y + rodapeAlt > H - M) { nova(); }
    // CNPJ e loja de entrega
    COLS.forEach((w, i) => caixa(CX[i], y, w, ROW, i === 0 ? COR.amarelo : i === 1 ? COR.amarelo : null));
    font('800', 3.6); txt(ehMatriz ? 'MATRIZ' : 'FILIAL', CX[0] + 1.5, y + 4.8, '#000');
    txt('CNPJ:' + ((lojaObj && lojaObj.cnpj) || ''), CX[1] + 1.5, y + 4.8, '#000'); y += ROW;
    COLS.forEach((w, i) => caixa(CX[i], y, w, ROW, i === 1 ? COR.verdeForte : null));
    centro('ENTREGA EM ' + String(p.loja || '').toUpperCase(), CX[1], COLS[1], y + 5, COR.azulTxt, ['800', 4.4]); y += ROW;
    for (let k = 0; k < 2; k++) { COLS.forEach((w, i) => caixa(CX[i], y, w, ROW)); y += ROW; }
    // prazo e total
    const pz = String(p.prazo || '').trim(), nums = (pz.match(/\d+/g) || []).join('/');
    const prazoTxt = /vista/i.test(pz) ? 'À VISTA' : nums ? nums + ' DD' : (pz ? pz.toUpperCase() : '—');
    caixa(X0, y, COLS[0] + COLS[1], 12, COR.azul); font('800', 5); txt('PRAZO DE PAGAMENTO', CX[2] - 4, y + 8.4, '#000', 'right');
    caixa(CX[2], y, COLS[2], 12, COR.azul); centro(prazoTxt, CX[2], COLS[2], y + 9.6, COR.vermelho, ['900', 9]);
    caixa(CX[3], y, COLS[3], 12);
    const vs = vencimentosPed(p); if (vs.length) { font('600', 2.7); txt('Vence ' + vs.map((d) => S.fmtData(d, true).slice(0, 5)).join(', '), CX[3] + COLS[3] / 2, y + 7, '#333', 'center'); }
    y += 12;
    caixa(X0, y, COLS[0] + COLS[1] + COLS[2], 7, COR.amarelo); centro('TOTAL DO PEDIDO', X0, COLS[0] + COLS[1] + COLS[2], y + 5.2, '#C00000', ['800', 4.6]);
    caixa(CX[3], y, COLS[3], 7, COR.amarelo); font('800', 5); txt('R$', CX[3] + 2, y + 5.5, '#C00000'); txt(R(p.valor), CX[3] + COLS[3] - 2, y + 5.5, '#C00000', 'right'); y += 7;
    // horário de recebimento e aviso
    const hor = String(((cfg.pedidoCompra || {}).horario) || 'HORÁRIO DE RECEBIMENTO DE MERCADORIA A PARTIR DAS 11 HORAS').toUpperCase();
    caixa(X0, y, LW, 16, COR.verdeForte);
    font('900', 5.4, 'Georgia, "Times New Roman", serif'); const lin = quebrar(hor, LW - 8); lin.slice(0, 2).forEach((l, i) => txt(l, X0 + LW / 2, y + 6.8 + i * 6.4, '#000', 'center')); y += 16;
    const aviso = String(((cfg.pedidoCompra || {}).aviso) || 'RECEBIMENTO: ATENTAR EMPRESA, QUANTIDADE SOLICITADA, VALOR DA UNIDADE DE COMPRA (KG, CAIXA, UND), PRAZO DE PAGAMENTO E VALOR TOTAL DA NOTA FISCAL. CASO HAJA DIVERGÊNCIA NÃO RECEBER ANTES DA AUTORIZAÇÃO!!!!').toUpperCase();
    caixa(X0, y, LW, 14, COR.fundoVerm);
    font('800', 3.2); const la = quebrar(aviso, LW - 6); la.slice(0, 3).forEach((l, i) => txt(l, X0 + LW / 2, y + 4.4 + i * 4, '#fff', 'center')); y += 14;
    if (p.obs) { y += 3; font('400', 3); txt(caber('Obs.: ' + p.obs, LW), X0, y + 3, '#333'); }
    if (paginas.length > 1) paginas.forEach((pc, i) => { const cx = pc.getContext('2d'); cx.font = '400 ' + mm(2.4) + 'px Arial'; cx.fillStyle = '#666'; cx.textAlign = 'right'; cx.fillText('Página ' + (i + 1) + ' de ' + paginas.length, mm(W - M), mm(H - 3)); });
    else { // uma página só: corta no fim do conteúdo, como a planilha
      const alt = Math.min(H, Math.ceil(y + M + (p.obs ? 4 : 0))), cc = document.createElement('canvas'); cc.width = mm(W); cc.height = mm(alt);
      const x2 = cc.getContext('2d'); x2.drawImage(paginas[0], 0, 0); cc.alturaMm = alt; paginas[0] = cc;
    }
    return paginas;
    function quebrar(t, max) { const ws = t.split(/\s+/), out = []; let l = ''; ws.forEach((w) => { const tt = l ? l + ' ' + w : w; if (ctx.measureText(tt).width > mm(max) && l) { out.push(l); l = w; } else l = tt; }); if (l) out.push(l); return out; }
  }
  const pdfPedido = async (p) => { await carregarLogoPedido(); const pags = pedidoCanvas(p); return Pdf.gerar(pags, pags.map((c, i) => ({ img: i, wMm: 210, hMm: c.alturaMm || 297 })), 0.92); };
  const textoPedido = (p) => 'Pedido de compra' + (p.seq ? ' nº ' + S.numPedido(p) : '') + (S.config().ajustes.nome ? ' — ' + S.config().ajustes.nome : '') + '\nFornecedor: ' + (p.fornecedor || '') + '\nLoja: ' + (p.loja || '') + '\nEntrega: ' + (p.dia ? S.fmtData(S.deKey(p.dia)) : '') + '\n\n' +
    (p.itens || []).map((i) => '• ' + i.nome + ': ' + S.fmtNum(i.qtd || 0) + ' ' + (i.unidade || 'UN') + ' × ' + valorPedTxt({ valor: i.preco }) + ' = ' + valorPedTxt({ valor: i.qtd * i.preco })).join('\n') +
    '\n\nTotal: ' + (valorPedTxt({ valor: p.valor }) || 'R$ 0,00') + (p.prazo ? '\nPrazo: ' + p.prazo + (vencimentosPed(p).length ? ' (vence ' + vencimentosPed(p).map((d) => S.fmtData(d, true)).join(', ') + ')' : '') : '');
  function viewFormPedido(id) {
    const existente = id ? S.pedido(id) : null;
    if (!ui.pedRasc || ui.pedRasc.ref !== (id || 'novo')) {
      const base = existente ? JSON.parse(JSON.stringify(existente)) : S.novoPedido({ dia: ui.pedSem ? S.diaKey(S.addDias(inicioSemana(new Date()), 7 * ui.pedSem)) : S.diaKey(new Date()), loja: S.minhaLoja() });
      ui.pedRasc = { ref: id || 'novo', p: base, novos: [], tirar: [] };
    }
    const R = ui.pedRasc, p = R.p;
    const anexos = (p.anexos || []).filter((a) => !R.tirar.includes(a.id));
    const kb = (n) => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
    let html = '<header class="hdr sub"><a class="voltar" href="' + (id ? '#/pedidos/' + id : '#/pedidos') + '" aria-label="Voltar">' + I.voltar + '</a><h1>' + (id ? 'Editar pedido' + (p.seq ? ' nº ' + S.numPedido(p) : '') : 'Novo pedido') + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="campo"><label class="lbl" for="pd-forn">Empresa que vai entregar</label><input id="pd-forn" class="inp" list="pd-forns" value="' + esc(p.fornecedor) + '" placeholder="Ex.: Ceasa, Atacadão, Laticínios X" autocomplete="off"><datalist id="pd-forns">' + S.fornecedores().map((f) => '<option value="' + esc(f) + '">').join('') + '</datalist></div>' +
      '<div class="campo"><label class="lbl" for="pd-loja">Loja que recebe</label><select id="pd-loja" class="inp">' + S.lojas().filter((l) => S.lojas().length < 2 || S.norm(l.nome) === S.norm(p.loja || S.minhaLoja())).map((l) => '<option' + (S.norm(l.nome) === S.norm(p.loja) ? ' selected' : '') + '>' + esc(l.nome) + '</option>').join('') + '</select></div>' +
      '<div class="campo"><label class="lbl" for="pd-dia">Dia da entrega</label><input id="pd-dia" type="date" class="inp" value="' + esc(p.dia) + '"></div>' +
      '<div class="campo"><label class="lbl" for="pd-valor">Valor ' + ((p.itens || []).length ? 'do pedido (soma dos itens)' : 'do romaneio') + ' (R$)</label><input id="pd-valor" class="inp" inputmode="decimal"' + ((p.itens || []).length ? ' readonly' : '') + ' value="' + (Number(p.valor) > 0 ? Number(p.valor).toFixed(2).replace('.', ',') : '') + '" placeholder="Ex.: 1.250,90" autocomplete="off" style="font-weight:700"></div>' +
      '<div class="campo"><label class="lbl" for="pd-prazo">Prazo de pagamento</label><input id="pd-prazo" class="inp" value="' + esc(p.prazo || '') + '" placeholder="Toque numa opção ou escreva (ex.: 28/35/42)" autocomplete="off">' +
        '<div class="chips" style="margin-top:6px">' + ['À vista', '7 dias', '14 dias', '21 dias', '28 dias', '30 dias', '45 dias', '28/35 dias', '28/35/42 dias', '30/60/90 dias'].map((x) => '<button type="button" class="chip" data-a="pdPrazo" data-v="' + x + '" aria-pressed="' + (S.norm(p.prazo || '') === S.norm(x)) + '" style="white-space:nowrap">' + x + '</button>').join('') + '</div>' +
        '<span class="dica" style="margin-top:4px" id="pd-venc">' + (vencimentosPed(p).length ? 'Vence ' + vencimentosPed(p).map((d) => S.fmtData(d, true)).join(', ') : 'Os dias contam a partir do dia da entrega.') + '</span></div>' +
      '<div class="campo"><span class="lbl">Nº do pedido</span><div class="inp" style="display:flex;align-items:center;font-weight:700;background:var(--soft2,#f3f1ea)">' + (p.seq ? S.numPedido(p) : '<span style="font-weight:400;color:var(--quiet)">Gerado ao salvar (' + String((S.pedidos().reduce((a, x) => Math.max(a, Number(x.seq) || 0), 0)) + 1).padStart(4, '0') + ')</span>') + '</div></div>' +
      '<div class="campo"><label class="lbl" for="pd-obs">O que vem / observação (opcional)</label><input id="pd-obs" class="inp" value="' + esc(p.obs) + '" placeholder="Ex.: hortifrúti da semana"></div>' +
      itensPedidoHtml(p) +
      '<div class="sec-t" style="padding:6px 0 0"><h2>Romaneio de entrega' + ((p.itens || []).length ? ' (opcional)' : '') + '</h2></div>' +
      anexos.map((a) => '<div class="card linha"><span class="tx"><span class="t1" style="word-break:break-all">' + esc(a.nome) + '</span><span class="t2">' + (/^image/.test(a.tipo) ? 'Foto' : 'PDF') + ' · ' + kb(a.tamanho || 0) + '</span></span><button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="tirarAnx" data-id="' + a.id + '">Remover</button></div>').join('') +
      R.novos.map((a, i) => '<div class="card linha"><span class="tx"><span class="t1" style="word-break:break-all">' + esc(a.nome) + '</span><span class="t2">' + (/^image/.test(a.tipo) ? 'Foto' : 'PDF') + ' · ' + kb(Math.round((a.dados.length - a.dados.indexOf(',')) * 0.75)) + ' · novo</span></span><button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="tirarNovo" data-i="' + i + '">Remover</button></div>').join('') +
      '<div class="grid2"><button class="btn sec2" data-a="arq">' + I.pdf + 'PDF ou foto</button><button class="btn sec2" data-a="foto">' + I.camera + 'Tirar foto</button></div>' +
      '<input type="file" id="pd-arq" accept="application/pdf,image/*" multiple hidden><input type="file" id="pd-cam" accept="image/*" capture="environment" hidden>' +
      '</div><div class="rodape-fixo"><button class="btn" data-a="salvar">Salvar pedido</button></div>';
    const lerCampos = () => { p.fornecedor = $('#pd-forn').value.trim(); p.loja = $('#pd-loja').value; p.dia = $('#pd-dia').value || p.dia; p.obs = $('#pd-obs').value.trim(); p.prazo = $('#pd-prazo').value.trim(); p.valor = S.num($('#pd-valor').value) || 0; lerItensPed(p); };
    return { html, semNav: true, acoes: {
      arq: () => { lerCampos(); $('#pd-arq').click(); },
      foto: async () => { lerCampos(); const fs = await tirarFoto(); if (!fs) return; const x = $('#pd-cam'); if (!x) return;
        try { const dt = new DataTransfer(); fs.forEach((f) => dt.items.add(f)); x.files = dt.files; x.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { toast('Não consegui usar a foto. Tente pelo botão Arquivo.'); } },
      tirarAnx: (b) => { lerCampos(); R.tirar.push(b.dataset.id); atualizar(); },
      tirarNovo: (b) => { lerCampos(); R.novos.splice(Number(b.dataset.i), 1); atualizar(); },
      pdPrazo: (b) => { lerCampos(); p.prazo = b.dataset.v; atualizar(); },
      piAdd: () => { lerCampos(); escolherProdutoPedido(p); },
      piNome: (b) => {
        lerCampos(); const it = p.itens[Number(b.dataset.i)]; if (!it) return;
        const prod = it.produtoId ? S.produto(it.produtoId) : null;
        if (!it.produtoNome) it.produtoNome = (prod && prod.nome) || it.nome; // guarda o produto antes de trocar o nome
        modal('<h3>Nome no pedido</h3><p class="dica" style="margin:0">Escreva como o fornecedor conhece o produto. O produto no sistema continua <b>' + esc(it.produtoNome) + '</b>.</p>' +
          '<div class="campo"><label class="lbl" for="pn-nome">Nome no pedido</label><input id="pn-nome" class="inp" maxlength="100" value="' + esc(it.nome) + '"></div>' +
          '<button class="btn" data-m="ok">Salvar</button>' + (S.norm(it.nome) !== S.norm(it.produtoNome) ? '<button class="btn sec2" data-m="volta">Voltar ao nome do produto</button>' : '') + '<button class="lnk" data-m="nao">Cancelar</button>', {
          ok: (bb, m) => { const v = $('#pn-nome', m).value.trim().replace(/\s+/g, ' '); it.nome = v || it.produtoNome; fecharModal(); atualizar(); },
          volta: () => { it.nome = it.produtoNome; fecharModal(); atualizar(); },
          nao: fecharModal });
        setTimeout(() => { const el = $('#pn-nome'); if (el) { el.focus(); el.select(); } }, 50);
      },
      piTirar: (b) => { lerCampos(); p.itens.splice(Number(b.dataset.i), 1); totalItensPed(p); atualizar(); },
      input: (el) => {
        if (el.dataset.piQtd != null || el.dataset.piPreco != null) { lerItensPed(p); const t = $('#pi-total'); if (t) t.textContent = valorPedTxt({ valor: p.valor }) || 'R$ 0,00'; const v = $('#pd-valor'); if (v) v.value = p.valor ? p.valor.toFixed(2).replace('.', ',') : ''; const it = p.itens[Number(el.dataset.piQtd != null ? el.dataset.piQtd : el.dataset.piPreco)], st = $('#pi-sub-' + (el.dataset.piQtd != null ? el.dataset.piQtd : el.dataset.piPreco)); if (it && st) st.textContent = valorPedTxt({ valor: it.qtd * it.preco }) || '—'; return; }
        if (el.id !== 'pd-prazo' && el.id !== 'pd-dia') return;
        const v = vencimentosPed({ prazo: $('#pd-prazo').value, dia: $('#pd-dia').value });
        $('#pd-venc').textContent = /vista/i.test($('#pd-prazo').value) ? 'Pagamento na entrega.' : v.length ? 'Vence ' + v.map((d) => S.fmtData(d, true)).join(', ') : 'Os dias contam a partir do dia da entrega.';
      },
      change: async (el) => {
        if (el.id !== 'pd-arq' && el.id !== 'pd-cam') return;
        lerCampos();
        for (const f of Array.from(el.files || [])) {
          try { R.novos.push(await lerArquivoRomaneio(f)); } catch (e) { toast(e.message); }
        }
        el.value = ''; atualizar();
      },
      salvar: async (bt) => {
        lerCampos();
        if (!p.fornecedor) { toast('Escreva a empresa que vai entregar.'); $('#pd-forn').focus(); return; }
        if (!(existente ? S.pedido(id) : p).seq) { if (bt) { bt.disabled = true; bt.textContent = 'Numerando…'; } (existente ? S.pedido(id) : p).seq = await S.proximoNumeroPedido(); }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(p.dia)) { toast('Escolha o dia da entrega.'); return; }
        const q = existente ? S.pedido(id) : p;
        if (existente) Object.assign(q, { fornecedor: p.fornecedor, loja: p.loja, dia: p.dia, numero: p.numero, obs: p.obs, prazo: p.prazo, valor: p.valor, itens: (p.itens || []).slice() });
        const ficam = (q.anexos || []).filter((a) => !R.tirar.includes(a.id));
        (q.anexos || []).filter((a) => R.tirar.includes(a.id)).forEach((a) => S.excluirAnexo(a));
        q.anexos = ficam.concat(R.novos.map((a) => S.salvarAnexo(q.id, a.nome, a.tipo, a.dados)));
        S.salvarPedido(q); ui.pedRasc = null;
        toast(existente ? 'Pedido nº ' + S.numPedido(q) + ' atualizado.' : 'Pedido nº ' + S.numPedido(q) + ' de ' + q.fornecedor + ' cadastrado.');
        const dq = S.deKey(q.dia); ui.pedSem = Math.round((inicioSemana(dq) - inicioSemana(new Date())) / (7 * 864e5));
        ir(existente || (q.itens || []).length ? '#/pedidos/' + q.id : '#/pedidos');
      }
    } };
  }
  // seção "Nota fiscal" na tela do pedido: dados da nota, foto e a conciliação com as linhas da NF que vieram da Saipos
  function nfPedidoHtml(p) {
    const ok = pedRecebido(p), nf = p.nf;
    let h = '<div class="sec-t" style="padding:6px 0 0"><h2>Nota fiscal</h2></div>';
    if (!nf) return h + (ok ? '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span style="color:var(--quiet)">A conferência foi feita sem anexar a nota.</span><button class="btn sec2 peq" data-a="nfAnexar">' + I.camera + 'Anexar a nota fiscal</button></div>'
      : '<div class="vazio" style="padding:14px">A nota é pedida na hora de conferir a entrega.</div>');
    if (nf.semNota) return h + '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-left:4px solid #B3261E"><span>Chegou <b>sem nota</b> · ' + esc(nf.por || '') + '</span><button class="btn sec2 peq" data-a="nfAnexar">' + I.camera + 'Anexar a nota agora</button></div>';
    h += '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px;border-left:4px solid var(--green)">' +
      '<span><b>NF nº ' + esc(nf.numero || '—') + '</b>' + (nf.serie ? ' · série ' + esc(nf.serie) : '') + (nf.cnpj ? ' · CNPJ ' + esc(nf.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')) : '') + '</span>' +
      (nf.chave ? '<span class="dica" style="margin:0;word-break:break-all">Chave ' + esc(nf.chave.replace(/(\d{4})(?=\d)/g, '$1 ')) + '</span>' : '') +
      '<span class="dica" style="margin:0">Anexada por ' + esc(nf.por || '—') + (nf.em ? ' em ' + S.fmtData(new Date(nf.em), true) : '') + '</span>' +
      (nf.anexo ? espelhoMini(nf.anexo, 'nfAbrir') : '') +
      (nf.xml ? '<button class="btn sec2 peq" data-a="nfXml">📄 Ver a nota pelo XML' + (nf.valor ? ' · ' + valorPedTxt({ valor: nf.valor }) : '') + '</button>' : '') +
      '<div class="grid2">' + (nf.anexo ? '<button class="btn sec2 peq" data-a="nfAbrir">' + I.pdf + 'Ver a nota</button>' : '<span></span>') + '<button class="btn sec2 peq" data-a="nfAnexar">Trocar</button></div></div>';
    if (!nf.numero || !(p.itens || []).length) return h;
    ui.nfConc = ui.nfConc || {};
    const ver = S.versaoMovsSaipos, c = ui.nfConc[p.id];
    if (!c || c.ver !== ver || c.numero !== nf.numero) {
      ui.nfConc[p.id] = { ver, numero: nf.numero, r: c && c.numero === nf.numero ? c.r : undefined };
      S.conciliarNfPedido(p).then((r) => { ui.nfConc[p.id] = { ver: S.versaoMovsSaipos, numero: nf.numero, r }; atualizar(); }).catch(() => {});
    }
    const r = ui.nfConc[p.id].r;
    if (r === undefined) return h + '<p class="dica">Conferindo a nota com a Saipos…</p>';
    if (!r || !r.achou) return h + '<div class="aviso">A NF nº ' + esc(nf.numero) + ' ainda não entrou pela importação da Saipos. A conciliação com o pedido aparece aqui quando a movimentação com essa nota for importada.</div>';
    const un = (x) => esc(String(x || '').toLowerCase()), n = S.fmtNum;
    const cor = { ok: 'var(--green)', menos: '#B3261E', mais: '#B26A00', naoveio: '#B3261E' };
    const txt = (x) => x.sit === 'ok' ? '✓ veio ' + n(x.nf.qtd) + ' ' + un(x.nf.unidade || x.unidade) : x.sit === 'naoveio' ? 'não está na nota' : (x.sit === 'menos' ? 'veio a menos: ' : 'veio a mais: ') + n(x.nf.qtd) + ' ' + un(x.nf.unidade || x.unidade);
    h += '<div class="sec-t" style="padding:6px 0 0"><h2>Pedido × nota</h2><span class="dica">' + (r.problemas ? plural(r.problemas, 'diferença', 'diferenças') : 'tudo bate') + '</span></div>' +
      r.itens.map((x) => '<div class="card linha" style="padding:8px 14px;border-left:4px solid ' + cor[x.sit] + '"><span class="tx"><span class="t1">' + esc(x.nome) + '</span><span class="t2">Pedido ' + n(x.pedida) + ' ' + un(x.unidade) + ' · <b style="color:' + cor[x.sit] + '">' + txt(x) + '</b>' +
        (x.precoDif ? ' · <b style="color:#B26A00">preço na nota ' + valorPedTxt({ valor: x.nf.custo }) + ' (pedido ' + valorPedTxt({ valor: x.preco }) + ')</b>' : '') +
        (x.nf && S.norm(x.nf.nome) !== S.norm(x.nome) ? '<br><span style="color:var(--quiet)">na nota: ' + esc(x.nf.nome) + '</span>' : '') + '</span></span></div>').join('') +
      (r.fora.length ? '<div class="card" style="padding:8px 14px;border-left:4px solid #B26A00"><b style="font-size:14px">Na nota, mas fora do pedido</b>' + r.fora.map((x) => '<div style="font-size:13px">' + esc(x.nome) + ' · ' + n(x.qtd) + ' ' + un(x.unidade) + (x.custo ? ' × ' + valorPedTxt({ valor: x.custo }) : '') + '</div>').join('') + '</div>' : '') +
      (r.valorNf ? '<p class="dica">Valor das linhas da nota na Saipos: <b>' + valorPedTxt({ valor: r.valorNf }) + '</b>' + (p.valor ? ' · pedido: ' + valorPedTxt(p) : '') + '</p>' : '');
    return h;
  }
  // anexar ou trocar a nota de um pedido já conferido
  function anexarNfDepois(p) {
    const st = nfVazia(); if (p.nf && !p.nf.semNota) { st.numero = p.nf.numero || ''; st.chave = p.nf.chave || ''; st.info = S.lerChaveNfe(p.nf.chave || p.nf.numero); }
    const corpo = () => '<h3>Nota fiscal · ' + esc(p.fornecedor) + '</h3>' + nfBlocoHtml(st) + '<button class="btn" data-m="ok">Salvar a nota</button><button class="btn sec2" data-m="nao">Cancelar</button>';
    const redesenhar = (m) => { (m.querySelector('.modal') || m).innerHTML = corpo(); };
    const nfH = nfAcoes(st, p, redesenhar, null, () => modal(corpo(), hh));
    const hh = Object.assign({}, nfH, {
      nao: fecharModal,
      input: (el, m) => { nfH.nfInput(el, m); },
      ok: () => {
        if (nfFaltando(st)) { toast('Fotografe a nota ou digite o número.'); return; }
        const q = S.pedido(p.id); const velho = q.nf && q.nf.anexo; gravarNfNoPedido(q, st);
        if (velho && q.nf.anexo && velho.id !== q.nf.anexo.id) S.excluirAnexo(velho);
        S.salvarPedido(q); delete (ui.nfConc || {})[p.id]; fecharModal(); toast('Nota fiscal salva no pedido.'); if (q.financeiro) enviarFinanceiro(q.id, 'enviar'); atualizar();
      }
    });
    modal(corpo(), hh);
  }
  function entradaPedidoHtml(p) {
    const e = p.entradaEstoque; if (!e) return '';
    let h = '<div class="sec-t" style="padding:6px 0 0"><h2>Entrada no estoque</h2></div>';
    if (e.desfeita) return h + '<div class="card" style="padding:12px 14px;color:var(--quiet)">Desfeita por ' + esc(e.desfeita.por || '—') + ' em ' + S.fmtData(new Date(e.desfeita.em), true) + '.</div>';
    return h + '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:4px;border-left:4px solid var(--green)"><span class="dica" style="margin:0">' + esc(e.loja) + ' · por ' + esc(e.por || '—') + ' em ' + S.fmtData(new Date(e.em), true) + '</span>' +
      (e.movs || []).map((m) => '<span style="font-size:14px">+' + S.fmtNum(m.qtd) + ' ' + esc(String(m.unidade || '').toLowerCase()) + ' · ' + esc(m.nome) + '</span>').join('') +
      ((e.jaSaipos || []).length ? '<span class="dica" style="margin:0">Já tinham entrado pela Saipos (mesma NF): ' + esc(e.jaSaipos.join(', ')) + '</span>' : '') +
      ((e.pulados || []).length ? '<span class="dica" style="margin:0;color:#B26A00">Sem entrada: ' + esc(e.pulados.join(', ')) + '</span>' : '') + '</div>';
  }
  // seção "Boleto" na tela do pedido
  // outras notas da mesma entrega (itens que vieram em notas separadas)
  function outrasNotasHtml(p) {
    const ns = p.nfsExtra || []; if (!ns.length) return '';
    const hoje = S.deKey(S.diaKey(new Date()));
    return '<div class="sec-t" style="padding:6px 0 0"><h2>Outras notas desta entrega</h2></div>' + ns.map((x, j) => {
      const nf = x.nf || {}, bols = [x.boleto].concat(x.boletosExtra || []).filter((b) => b && !b.semBoleto), pg = x.pagamento || {};
      const its = (p.nfItens || []).filter((it) => it.nfx === j + 1 && !it.ignorar);
      return '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px;border-left:4px solid var(--green)">' +
        '<span><b>Nota fiscal ' + (j + 2) + (nf.numero ? ' · nº ' + esc(nf.numero) : '') + '</b>' + (nf.valor ? ' · ' + valorPedTxt({ valor: nf.valor }) : '') + '</span>' +
        (its.length ? '<span class="dica" style="margin:0">' + its.map((it) => esc(it.desc) + ' ' + S.fmtNum(Number(it.qtd) || 0) + ' ' + esc(String(it.un || '').toLowerCase())).join(' · ') + '</span>' : '') +
        (bols.length ? bols.map((b, k) => { const v = b.vencimento ? S.deKey(b.vencimento) : null, at = v && v < hoje;
          return '<span style="font-size:14px">Boleto' + (bols.length > 1 ? ' ' + (k + 1) : '') + ': ' + (b.valor ? '<b>' + valorPedTxt({ valor: b.valor }) + '</b>' : '') + (v ? ' · vence <b style="color:' + (at ? '#B3261E' : 'inherit') + '">' + S.fmtData(v, true).slice(0, 5) + '</b>' : '') + (b.anexo ? ' <button class="lnk" data-a="nfxBol" data-j="' + j + '" data-k="' + k + '">ver</button>' : '') + '</span>'; }).join('')
          : '<span style="font-size:14px">Pagamento: ' + esc({ cartao: 'Cartão', pix: 'Pix', dinheiro: 'Dinheiro' }[pg.forma] || 'sem boleto') + (pg.vencimento ? ' · ' + S.fmtData(S.deKey(pg.vencimento), true).slice(0, 5) : '') + '</span>') +
        (nf.anexo ? '<button class="btn sec2 peq" data-a="nfxVer" data-j="' + j + '">' + I.pdf + 'Ver a nota</button>' : '') + '</div>';
    }).join('');
  }
  function boletoPedidoHtml(p) {
    const b = p.boleto;
    let h = '<div class="sec-t" style="padding:6px 0 0"><h2>Boleto</h2></div>';
    if (!b) return h + '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span style="color:var(--quiet)">Nenhum boleto guardado.</span><button class="btn sec2 peq" data-a="bolAnexar">' + I.camera + 'Escanear ou anexar o boleto</button></div>';
    const pg = p.pagamento || {}, NPG = { cartao: 'Cartão', pix: 'Pix', dinheiro: 'Dinheiro' };
    if (b.semBoleto) return h.replace('<h2>Boleto</h2>', '<h2>Pagamento</h2>') + '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-left:4px solid ' + (pg.forma && pg.forma !== 'dinheiro' ? '#1E4E80' : '#B3261E') + '"><span><b>' + (NPG[pg.forma] || 'Sem boleto') + '</b>' + (pg.vencimento ? (pg.forma === 'cartao' ? ' · vence ' : ' · ') + S.fmtData(S.deKey(pg.vencimento), true) : ' (pago na hora)') + ' · ' + esc(b.por || '') + '</span><button class="btn sec2 peq" data-a="bolAnexar">' + I.camera + 'Anexar o boleto agora</button></div>';
    const vence = b.vencimento ? S.deKey(b.vencimento) : null, hoje = S.deKey(S.diaKey(new Date())), atrasado = vence && vence < hoje;
    return h + '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px;border-left:4px solid ' + (atrasado ? '#B3261E' : 'var(--green)') + '">' +
      '<span>' + (b.valor ? '<b>' + valorPedTxt({ valor: b.valor }) + '</b>' : '<b>Boleto</b>') + (vence ? ' · vence <b style="color:' + (atrasado ? '#B3261E' : 'inherit') + '">' + S.fmtData(vence, true) + '</b>' : '') + '</span>' +
      (b.linha ? '<span class="dica" style="margin:0;word-break:break-all">' + esc(fmtLinha(b.linha)) + '</span>' : '<span class="dica" style="margin:0">Sem a linha digitável: toque em Trocar para digitar.</span>') +
      '<span class="dica" style="margin:0">Guardado por ' + esc(b.por || '—') + (b.em ? ' em ' + S.fmtData(new Date(b.em), true) : '') + '</span>' +
      (b.anexo ? espelhoMini(b.anexo, 'bolAbrir') : '') +
      '<div class="grid2">' + (b.anexo ? '<button class="btn sec2 peq" data-a="bolAbrir">' + I.pdf + 'Ver o boleto</button>' : '<span></span>') + (b.linha ? '<button class="btn sec2 peq" data-a="bolCopiar">Copiar a linha</button>' : '<span></span>') + '</div>' +
      '<button class="lnk" data-a="bolAnexar" style="align-self:flex-start">Trocar o boleto</button></div>' +
      (p.boletosExtra || []).map((x, k) => { const v = x.vencimento ? S.deKey(x.vencimento) : null, at = v && v < hoje;
        return '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px;border-left:4px solid ' + (at ? '#B3261E' : 'var(--green)') + '"><span><b>Boleto ' + (k + 2) + '</b>' + (x.valor ? ' · <b>' + valorPedTxt({ valor: x.valor }) + '</b>' : '') + (v ? ' · vence <b style="color:' + (at ? '#B3261E' : 'inherit') + '">' + S.fmtData(v, true) + '</b>' : '') + '</span>' +
          (x.linha ? '<span class="dica" style="margin:0;word-break:break-all">' + esc(fmtLinha(x.linha)) + '</span>' : '') + (x.anexo ? espelhoMini(x.anexo, 'bolAbrirX" data-i="' + k) : '') +
          '<div class="grid2">' + (x.anexo ? '<button class="btn sec2 peq" data-a="bolAbrirX" data-i="' + k + '">' + I.pdf + 'Ver</button>' : '<span></span>') + '<button class="btn sec2 peq" data-a="bolTirarX" data-i="' + k + '">Tirar</button></div></div>'; }).join('') +
      '<button class="btn sec2 peq" data-a="bolMaisP">' + I.camera + '+ Outro boleto (parcela)</button>';
  }
  function anexarBoletoPedido(p) {
    let b = p.boleto && !p.boleto.semBoleto ? Object.assign({}, p.boleto) : null, arq = null;
    const corpo = () => '<h3>Boleto · ' + esc(p.fornecedor) + '</h3>' +
      (arq || (b && b.anexo) ? '<span style="font-size:13px">' + I.pdf.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + ' Boleto ' + (arq ? 'escaneado' : 'guardado') + '</span>' : '') +
      '<div class="grid2"><button class="btn sec2 peq" data-m="bolScan">' + I.camera + 'Escanear</button><button class="btn sec2 peq" data-m="bolArq">' + I.pdf + 'Arquivo</button></div><input type="file" id="bol-arq" accept="application/pdf,image/*" hidden>' +
      '<div class="campo"><label class="lbl" for="bol-linha">Linha digitável (os números do boleto)</label><input id="bol-linha" class="inp" inputmode="numeric" value="' + esc((b && (b.linha || b.codigo)) || '') + '" placeholder="Leio sozinho pelo código de barras, ou digite" autocomplete="off"></div>' +
      '<span class="dica" id="bol-info" style="margin:0">' + bolInfo() + '</span>' +
      '<button class="btn" data-m="ok">Salvar o boleto</button><button class="btn sec2" data-m="nao">Cancelar</button>';
    const bolInfo = () => b && (b.valor || b.vencimento) ? 'Valor <b>' + valorPedTxt({ valor: b.valor || 0 }) + '</b>' + (b.vencimento ? ' · vence <b>' + S.fmtData(S.deKey(b.vencimento), true) + '</b>' : '') : '';
    const abrir = () => modal(corpo(), h);
    const h = {
      nao: fecharModal,
      bolScan: async () => { const r = await escanearBoleto('boleto-' + nomeArquivo(p.fornecedor || 'fornecedor')); if (r) { arq = r.arquivo; if (r.codigo) b = Object.assign({}, b || {}, { codigo: r.codigo, linha: r.linha, valor: r.valor, vencimento: r.vencimento }); } abrir(); },
      bolArq: (bt, m) => { const x = $('#bol-arq', m); if (x) x.click(); },
      input: async (el, m) => {
        if (el.id === 'bol-arq' && el.files && el.files[0]) { try { arq = await lerArquivoRomaneio(el.files[0]); } catch (e) { toast(e.message); return; } (m.querySelector('.modal') || m).innerHTML = corpo(); return; }
        if (el.id === 'bol-linha') { const r = lerBoleto(el.value); if (r) b = Object.assign({}, b || {}, { codigo: r.codigo, linha: r.linha, valor: r.valor, vencimento: r.vencimento }); const i = $('#bol-info', m); if (i) i.innerHTML = r ? bolInfo() : (String(el.value).replace(/\D/g, '').length > 10 ? 'Confira os números: são 47 (ou 48 em conta de consumo).' : ''); }
      },
      ok: () => {
        if (!arq && !(b && (b.linha || b.codigo || b.anexo))) { toast('Escaneie o boleto ou digite a linha digitável.'); return; }
        const q = S.pedido(p.id); gravarBoletoNoPedido(q, Object.assign({}, b || {}, { arquivo: arq })); S.salvarPedido(q); fecharModal(); toast('Boleto guardado no pedido.'); if (q.financeiro) enviarFinanceiro(q.id, 'enviar'); atualizar();
      }
    };
    abrir();
  }
  function viewPedido(id) {
    const p = S.pedido(id);
    if (!p) { setTimeout(() => ir('#/pedidos'), 0); return { html: '', semNav: true }; }
    const ok = pedRecebido(p), criado = new Date(p.criadoEm);
    let html = '<header class="hdr sub"><a class="voltar" href="#/pedidos" aria-label="Voltar">' + I.voltar + '</a><h1>' + (p.seq ? '<span class="sup">Pedido nº ' + S.numPedido(p) + '</span>' : '') + esc(p.fornecedor) + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:4px"><span><b>Entrega:</b> ' + fmtDia(p.dia) + '</span><span><b>Loja:</b> ' + esc(p.loja || '—') + '</span>' +
      (valorPedTxt(p) ? '<span><b>' + ((p.itens || []).length ? 'Valor do pedido' : 'Valor do romaneio') + ':</b> ' + valorPedTxt(p) + '</span>' : '') +
      (p.prazo ? '<span><b>Pagamento:</b> ' + prazoPedTxt(p) + '</span>' : '') +
      (p.obs ? '<span><b>Obs.:</b> ' + esc(p.obs) + '</span>' : '') +
      '<span class="dica" style="margin:0">Cadastrado por ' + esc(p.criadoPor || '—') + ' em ' + S.fmtData(criado, true) + '</span></div>' +
      ((p.itens || []).length ? '<div class="sec-t" style="padding:6px 0 0"><h2>Itens do pedido</h2><span class="dica">' + plural(p.itens.length, 'item', 'itens') + '</span></div>' +
        p.itens.map((i, k) => '<div class="card linha" style="padding:8px 14px"><span class="tx"><span class="t1">' + esc(i.nome) + '</span><span class="t2">' + S.fmtNum(i.qtd || 0) + ' ' + esc(String(i.unidade || 'UN').toLowerCase()) + ' × ' + (valorPedTxt({ valor: i.preco }) || 'R$ 0,00') + (() => { const c = ok && (p.conferencia || [])[k]; return !c ? '' : c.recebida === c.pedida ? ' · <b style="color:var(--green)">✓ chegou</b>' : ' · <b style="color:#B3261E">' + (c.recebida ? 'chegou ' + S.fmtNum(c.recebida) : 'não chegou') + '</b>'; })() + '</span></span><b>' + (valorPedTxt({ valor: i.qtd * i.preco }) || '—') + '</b></div>').join('') +
        '<div class="grid2"><button class="btn peq" data-a="pedPdf">' + I.pdf + 'PDF do pedido</button><button class="btn wpp peq" data-a="pedWpp">' + I.wpp + 'Enviar ao fornecedor</button></div>' : '') +
      '<div class="sec-t" style="padding:6px 0 0"><h2>Romaneio</h2></div>' +
      ((p.anexos || []).length ? p.anexos.map((a, i) => '<button class="card linha" style="text-align:left;width:100%;cursor:pointer;font:inherit;color:inherit" data-a="abrir" data-i="' + i + '"><span style="color:var(--green)">' + (/^image/.test(a.tipo) ? I.camera : I.pdf) + '</span><span class="tx"><span class="t1" style="word-break:break-all">' + esc(a.nome) + '</span><span class="t2">Toque para abrir</span></span></button>').join('')
        : '<div class="vazio" style="padding:14px">Sem romaneio. Toque em Editar para anexar o PDF ou a foto.</div>') +
      finPedidoHtml(p) + nfPedidoHtml(p) + boletoPedidoHtml(p) + outrasNotasHtml(p) + entradaPedidoHtml(p) +
      '<div class="sec-t" style="padding:6px 0 0"><h2>Conferência</h2></div>' +
      '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-left:4px solid ' + (ok ? (p.status === 'problema' ? '#B3261E' : 'var(--green)') : 'var(--line)') + '">' + statusPedTxt(p) + (p.obsRecebimento ? '<span>' + esc(p.obsRecebimento) + '</span>' : '') + '</div>' +
      '</div><div class="rodape-fixo" style="display:flex;flex-direction:column;gap:8px">' +
      '<button class="btn' + (ok ? ' sec2' : '') + '" data-a="receber">' + (ok ? 'Ver ou desfazer conferência' : '✓ Conferir entrega') + '</button>' +
      '<div class="grid2"><a class="btn sec2" href="#/pedidos/' + p.id + '?editar=1">Editar</a>' + (S.ehAdmin ? '<button class="btn sec2" data-a="apagar">Apagar</button>' : '<button class="btn sec2" data-a="wpp">' + I.wpp + 'WhatsApp</button>') + '</div></div>';
    return { html, semNav: true, acoes: {
      abrir: (b) => abrirAnexo(p.anexos[Number(b.dataset.i)]),
      nfAbrir: () => { if (p.nf && p.nf.anexo) verEspelho(p.nf.anexo, 'NF nº ' + (p.nf.numero || '')); },
      nfXml: async () => { try { const u = await S.lerAnexo(p.nf.xml); const t = decodeURIComponent(escape(atob(String(u).split(',')[1] || ''))); verNotaXml(lerXmlNfe(t), t); } catch (e) { toast('Não foi possível abrir o XML: ' + ((e && e.message) || e)); } },
      nfAnexar: () => anexarNfDepois(p),
      bolAnexar: () => anexarBoletoPedido(p),
      finReenviar: async () => { toast('Enviando ao financeiro…'); const ok = await enviarFinanceiro(p.id, 'enviar'); toast(ok ? 'Conta enviada ao financeiro.' : 'Não foi: ' + ((S.pedido(p.id).financeiro || {}).erro || 'tente mais tarde')); atualizar(); },
      bolAbrir: () => { if (p.boleto && p.boleto.anexo) verEspelho(p.boleto.anexo, 'Boleto · ' + p.fornecedor); },
      nfxVer: (b) => { const x = (p.nfsExtra || [])[Number(b.dataset.j)]; if (x && x.nf && x.nf.anexo) verEspelho(x.nf.anexo, 'Nota fiscal ' + (Number(b.dataset.j) + 2) + ' · ' + p.fornecedor); },
      nfxBol: (b) => { const x = (p.nfsExtra || [])[Number(b.dataset.j)]; if (!x) return; const bols = [x.boleto].concat(x.boletosExtra || []).filter((y) => y && !y.semBoleto), y = bols[Number(b.dataset.k)]; if (y && y.anexo) verEspelho(y.anexo, 'Boleto da nota ' + (Number(b.dataset.j) + 2) + ' · ' + p.fornecedor); },
      bolAbrirX: (b) => { const x = (p.boletosExtra || [])[Number(b.dataset.i)]; if (x && x.anexo) verEspelho(x.anexo, 'Boleto ' + (Number(b.dataset.i) + 2) + ' · ' + p.fornecedor); },
      bolTirarX: (b) => { const q = S.pedido(p.id), k = Number(b.dataset.i), x = (q.boletosExtra || [])[k]; if (!x) return; if (x.anexo) S.excluirAnexo(x.anexo); q.boletosExtra.splice(k, 1); S.salvarPedido(q); if (q.financeiro && q.financeiro.status === 'enviado') enviarFinanceiro(q.id, 'enviar'); toast('Boleto tirado.'); atualizar(); },
      bolMaisP: async () => { const b = await escanearBoleto('boleto-' + ((p.boletosExtra || []).length + 2)); if (!b) { atualizar(); return; } const q = S.pedido(p.id), k = (q.boletosExtra || []).length + 1, d = q.nf && q.nf.dups && q.nf.dups[k];
        if (d) { if (!b.valor) b.valor = d.valor; if (!b.vencimento) b.vencimento = d.venc; }
        q.boletosExtra = (q.boletosExtra || []).concat([{ anexo: b.arquivo ? S.salvarAnexo(q.id, b.arquivo.nome, b.arquivo.tipo, b.arquivo.dados) : null, codigo: b.codigo || '', linha: b.linha || '', valor: b.valor || 0, vencimento: b.vencimento || '', em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '' }]);
        S.salvarPedido(q); if (q.financeiro && /enviado|pendente/.test(q.financeiro.status || '')) enviarFinanceiro(q.id, 'enviar'); toast('Boleto ' + (k + 1) + ' guardado.'); atualizar(); },
      bolCopiar: async () => { try { await navigator.clipboard.writeText(p.boleto.linha); toast('Linha digitável copiada.'); } catch (e) { toast(fmtLinha(p.boleto.linha)); } },
      nfRefazer: () => { delete (ui.nfConc || {})[p.id]; atualizar(); },
      receber: () => receberPedido(p),
      pedPdf: async (b) => { b.disabled = true; const r = await salvarArquivo('pedido-' + (p.seq ? S.numPedido(p) + '-' : '') + nomeArquivo(p.fornecedor || 'fornecedor') + '-' + p.dia + '.pdf', await pdfPedido(p)); atualizar(); if (r === 'ok') toast('PDF do pedido salvo.'); else if (r !== 'recusado') toast('Não foi possível gerar o PDF.'); },
      pedWpp: async (b) => { b.disabled = true; await enviarWhatsApp('pedido-' + (p.seq ? S.numPedido(p) + '-' : '') + nomeArquivo(p.fornecedor || 'fornecedor') + '-' + p.dia + '.pdf', await pdfPedido(p), textoPedido(p)); atualizar(); },
      wpp: () => window.open('https://wa.me/?text=' + encodeURIComponent('Entrega ' + p.fornecedor + ' · ' + p.loja + ' · ' + fmtDia(p.dia) + (p.seq ? ' · pedido nº ' + S.numPedido(p) : '') + '\n' + (ok ? (p.status === 'problema' ? 'Recebido com problema' : 'Recebido') + ' por ' + p.recebidoPor + (p.obsRecebimento ? ' — ' + p.obsRecebimento : '') : 'Aguardando entrega')), '_blank', 'noopener'),
      apagar: () => modal('<h3>Apagar o pedido de ' + esc(p.fornecedor) + '?</h3><p>O romaneio anexado também será apagado.</p><button class="btn" data-m="sim">Apagar</button><button class="btn sec2" data-m="nao">Cancelar</button>',
        { sim: () => { S.excluirPedido(p.id); fecharModal(); toast('Pedido apagado.'); ir('#/pedidos'); }, nao: fecharModal })
    } };
  }
  VIEWS.pedidos = (r) => (!r.arg ? viewListaPedidos() : r.arg === 'novo' ? viewFormPedido(null) : r.q.get('editar') ? viewFormPedido(r.arg) : viewPedido(r.arg));

  // ===== Itens de transferência que não acharam o item no estoque (não entraram ou não saíram) e itens criados novos =====
  function pendenciasTransf() {
    const out = [];
    S.transferencias().filter((t) => t.estq).forEach((t) => {
      const res = t.estq.resolvidos || {};
      [['origem', t.origem, 'saida'], ['destino', t.destino, 'entrada']].forEach(([lado, loja, tipo]) => {
        const e = t.estq[lado]; if (!e || e.desfeita || e.semEstoque) return;
        (e.faltaram || []).forEach((f) => {
          const nome = String(f).replace(/\s*\(aqui está com outra unidade\)$/, ''), k = lado + '|' + nome; if (res[k]) return;
          const linhas = t.itens.map((i) => linhaEstq(i, lado === 'origem' ? qtdItem(i) : ((t.recebidos || {})[i.chave] || 0))).concat(lado === 'destino' ? (t.extras || []).map((i) => linhaEstq(i, i.qtd || 0)) : []);
          const l = linhas.find((x) => x.nome === nome) || linhas.find((x) => S.norm(x.nome) === S.norm(nome)) || { nome, qtd: 0, unidade: '' };
          out.push({ t, lado, loja, tipo, k, nome, qtd: l.qtd, unidade: l.unidade, outraUn: /outra unidade/.test(f) });
        });
        (e.criados || []).forEach((c0) => { const c = typeof c0 === 'string' ? { id: S.idItemEst(c0), nome: c0, qtd: 0 } : c0; const k = 'novo|' + c.id; if (!c.id || res[k] || (typeof c0 === 'string' && res['novo|undefined'])) return;
          { const dd = S.estoqueRel(loja); if (!dd || !sugerirParecidos(dd.itens || [], c.nome, c.id).some((x) => x.forte)) return; } /* criado e sem parecido na loja: é item novo mesmo */ out.push({ t, lado, loja, tipo: 'novo', k, nome: c.nome, qtd: c.qtd, unidade: '', criado: c }); });
      });
    });
    return out.sort((a, b) => String(b.t.criadoEm).localeCompare(String(a.t.criadoEm)));
  }
  function viewPendenciasTransf() {
    if (!S.ehAdmin) { setTimeout(() => ir('#/transf'), 0); return { html: '', semNav: true }; }
    const ps = pendenciasTransf();
    let html = '<header class="hdr sub"><a class="voltar" href="#/transf" aria-label="Voltar">' + I.voltar + '</a><h1>Itens não encontrados</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Itens de transferência que <b>não acharam</b> o item no estoque da loja (por isso não entraram ou não saíram), e itens que foram <b>criados novos</b> na loja de destino. Escolha o item certo: o app lança a quantidade nele e guarda o vínculo para as próximas.</p>';
    if (!ps.length) html += '<div class="vazio">Nada pendente. Todos os itens das transferências acharam o item certo.</div>';
    ps.forEach((p, i) => {
      const doc = S.estoqueRel(p.loja), sug = doc ? sugerirParecidos(doc.itens || [], p.nome, p.criado && p.criado.id) : [];
      html += '<div class="card" style="padding:10px 14px;display:flex;flex-direction:column;gap:4px">' +
        '<div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(p.nome) + '</b><span style="white-space:nowrap">' + (p.qtd ? S.fmtNum(p.qtd) + ' ' + esc(String(p.unidade || '').toLowerCase()) : '') + '</span></div>' +
        '<span class="dica" style="margin:0"><a href="#/transf/' + p.t.id + '">' + esc(p.t.numero) + '</a> · ' + esc(p.t.origem) + ' → ' + esc(p.t.destino) + ' · ' + S.fmtData(new Date(p.t.criadoEm), true) + '</span>' +
        '<span style="font-size:13px;color:' + (p.tipo === 'novo' ? '#7A4B00' : '#B3261E') + '">' + (p.tipo === 'novo' ? 'Criado como item novo em ' + esc(p.loja) + ' (entrou ' + S.fmtNum(p.qtd) + ')' : p.outraUn ? 'Em ' + esc(p.loja) + ' o item existe com outra unidade: não ' + (p.tipo === 'saida' ? 'saiu' : 'entrou') : 'Não achou em ' + esc(p.loja) + ': não ' + (p.tipo === 'saida' ? 'saiu' : 'entrou')) + '</span>' +
        (doc ? '<select class="inp" data-pend="' + i + '" style="font-size:13px"><option value="">' + (p.tipo === 'novo' ? 'Está certo (manter o item novo)' : 'Escolha o item de ' + esc(p.loja)) + '</option>' +
          (sug.length ? '<optgroup label="Parecidos">' + sug.map((x) => '<option value="' + esc(x.id) + '">' + esc(x.nome) + (x.unidade ? ' · ' + esc(x.unidade) : '') + '</option>').join('') + '</optgroup>' : '') +
          '<optgroup label="Todos">' + (doc.itens || []).filter((x) => x.controla !== false && !(p.criado && x.id === p.criado.id)).sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR')).map((x) => '<option value="' + esc(x.id) + '">' + esc(x.nome) + (x.unidade ? ' · ' + esc(x.unidade) : '') + '</option>').join('') + '</optgroup></select>' : '<span class="dica">' + esc(p.loja) + ' não tem estoque no sistema.</span>') +
        '<div class="grid2">' + (p.tipo === 'novo' ? '<button class="btn peq" data-a="pendOk" data-i="' + i + '">Confirmar</button>' : '<button class="btn peq" data-a="pendOk" data-i="' + i + '">Lançar ' + (p.tipo === 'saida' ? 'saída' : 'entrada') + '</button>') +
        '<button class="btn sec2 peq" data-a="pendIgn" data-i="' + i + '">Ignorar</button></div></div>';
    });
    html += '</div>';
    const marcar = (p, v) => { const t = S.transferencia(p.t.id); if (!t) return; t.estq.resolvidos = Object.assign({}, t.estq.resolvidos || {}, { [p.k]: v }); S.salvarTransf(t); };
    return { html, semNav: true, acoes: {
      pendOk: (b) => {
        const p = ps[Number(b.dataset.i)], sel = document.querySelector('[data-pend="' + b.dataset.i + '"]'), id = sel ? sel.value : '';
        if (p.tipo === 'novo') {
          if (id) { S.juntarItens(p.loja, p.criado.id, id); toast(p.nome + ' juntado com o item certo.'); }
          marcar(p, { em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '', item: id || p.criado.id });
          atualizar(); return;
        }
        if (!id) { toast('Escolha o item de ' + p.loja + '.'); return; }
        pedirQtd(p.nome, 'Quanto ' + (p.tipo === 'saida' ? 'saiu de ' : 'entrou em ') + esc(p.loja) + '?', p.qtd || 0, 1, (v) => {
          if (!(v > 0)) { toast('Quantidade inválida.'); return; }
          S.lancarPendencia(p.loja, p.tipo, p.nome, id, v, 'Transferência ' + p.t.numero + ' (corrigida)', (p.tipo === 'saida' ? 'para ' + p.t.destino : 'de ' + p.t.origem));
          marcar(p, { em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '', item: id, qtd: v }); toast('Lançado.'); atualizar();
        });
      },
      pendIgn: (b) => { const p = ps[Number(b.dataset.i)]; marcar(p, { em: new Date().toISOString(), por: S.perfil ? S.perfil.nome : '', ignorado: true }); atualizar(); }
    } };
  }
  function sugerirParecidos(itens, nome, fora) {
    const pal = (t) => new Set(S.norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1));
    const a = pal(nome); if (!a.size) return [];
    return itens.filter((i) => i.id !== fora && i.controla !== false).map((i) => { const b = pal(i.nome); let c = 0; a.forEach((w) => { if (b.has(w)) c++; }); const sc = c / Math.max(a.size, b.size); return { id: i.id, nome: i.nome, unidade: i.unidade || '', s: sc, forte: sc >= 0.75 || (c > 0 && (c === a.size || c === b.size)) }; })
      .filter((x) => x.s >= 0.34).sort((x, y) => y.s - x.s).slice(0, 4);
  }
  VIEWS.transf = (r) => (r.arg === 'pendencias' ? viewPendenciasTransf() : r.arg === 'notas' ? viewNotasTransf() : r.arg ? viewTransf(r.arg) : viewListaTransf());
  // ===== Relatório das notas fiscais de transferência: lista, totais, reimpressão da DANFE, planilha =====
  const NFE_ROT = { autorizado: ['Autorizada', 'var(--green)'], erro: ['Recusada', '#B3261E'], pedido: ['Enviando', 'var(--quiet)'], processando: ['Aguardando SEFAZ', 'var(--quiet)'], cancelando: ['Cancelando', 'var(--quiet)'], cancelado: ['Cancelada', '#B3261E'] };
  const valorNota = (t) => { const n = t.nfe || {}; if (n.total != null) return Number(n.total) || 0; try { return Number(JSON.parse(n.json || '{}').valor_total) || 0; } catch (e) { return 0; } };
  const diaNota = (t) => { const n = t.nfe || {}; return String(n.autorizadoEm || n.pedidoEm || t.criadoEm || '').slice(0, 10) ? S.diaKey(new Date(n.autorizadoEm || n.pedidoEm || t.criadoEm)) : t.dia; };
  function viewNotasTransf() {
    if (ui.nfData == null) ui.nfData = '30';
    if (ui.nfLoja == null) ui.nfLoja = '';
    if (ui.nfSit == null) ui.nfSit = '';
    if (ui.nfAmb == null) ui.nfAmb = (S.config().nfe || {}).ambiente === 'producao' ? 'producao' : 'homologacao';
    const porData = filtroData(ui.nfData);
    const todas = [].concat(...S.transferencias().map((t) => (t.nfe && t.nfe.status ? [t.nfe] : []).concat(t.nfeCanceladas || []).map((n) => Object.assign({}, t, { nfe: n }))))
      .map((t) => Object.assign({}, t, { dia: diaNota(t) }))
      .filter((t) => (t.nfe.ambiente === 'producao' ? 'producao' : 'homologacao') === ui.nfAmb)
      .sort((a, b) => String((b.nfe.autorizadoEm || b.nfe.pedidoEm || b.criadoEm)).localeCompare(String(a.nfe.autorizadoEm || a.nfe.pedidoEm || a.criadoEm)));
    const daLoja = (t) => !ui.nfLoja || S.norm(t.origem) === S.norm(ui.nfLoja) || S.norm(t.destino) === S.norm(ui.nfLoja);
    const doPeriodo = todas.filter(porData).filter(daLoja);
    const lista = doPeriodo.filter((t) => !ui.nfSit || (ui.nfSit === 'pendente' ? ['pedido', 'processando', 'cancelando'].includes(t.nfe.status) : t.nfe.status === ui.nfSit));
    const aut = doPeriodo.filter((t) => t.nfe.status === 'autorizado'), rec = doPeriodo.filter((t) => t.nfe.status === 'erro'), pen = doPeriodo.filter((t) => ['pedido', 'processando', 'cancelando'].includes(t.nfe.status)), canc = doPeriodo.filter((t) => t.nfe.status === 'cancelado');
    const total = aut.reduce((a, t) => a + valorNota(t), 0);
    const reais = (v) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const chip = (a, v, t, on) => '<button class="chip" data-a="' + a + '" data-v="' + esc(v) + '" aria-pressed="' + on + '" style="white-space:nowrap">' + t + '</button>';
    let html = '<header class="hdr sub"><a class="voltar" href="#/transf" aria-label="Voltar">' + I.voltar + '</a><h1>Notas fiscais</h1></header><div class="sec">' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Ambiente"><button data-a="nfAmbV" data-v="producao" aria-pressed="' + (ui.nfAmb === 'producao') + '">Notas de verdade</button><button data-a="nfAmbV" data-v="homologacao" aria-pressed="' + (ui.nfAmb !== 'producao') + '">Notas de teste</button></div>' +
      filtroDataHtml(ui.nfData, 'nfData') +
      '<div class="chips" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' + chip('nfLoja', '', 'Todas as lojas', !ui.nfLoja) + S.lojas().map((l) => chip('nfLoja', l.nome, esc(l.nome), S.norm(ui.nfLoja) === S.norm(l.nome))).join('') + '</div>' +
      '<div class="grid3"><button class="stat" data-a="nfSit" data-v="autorizado" style="cursor:pointer;font:inherit;text-align:left;color:inherit' + (ui.nfSit === 'autorizado' ? ';border:2px solid var(--green)' : '') + '"><b>' + aut.length + '</b><span>autorizadas</span></button>' +
      '<button class="stat" data-a="nfSit" data-v="erro" style="cursor:pointer;font:inherit;text-align:left;color:inherit' + (ui.nfSit === 'erro' ? ';border:2px solid #B3261E' : '') + '"><b' + (rec.length ? ' style="color:#B3261E"' : '') + '>' + rec.length + '</b><span>recusadas</span></button>' +
      '<button class="stat" data-a="nfSit" data-v="pendente" style="cursor:pointer;font:inherit;text-align:left;color:inherit' + (ui.nfSit === 'pendente' ? ';border:2px solid var(--quiet)' : '') + '"><b>' + pen.length + '</b><span>em andamento</span></button></div>' +
      '<div class="card linha"><span class="tx"><span class="t1">Valor das notas autorizadas</span><span class="t2">' + (ui.nfSit ? 'Toque no número de novo para ver todas' : 'No período e lojas escolhidos') + '</span></span><b>' + reais(total) + '</b></div>' +
      (canc.length ? '<button class="lnk" data-a="nfSit" data-v="cancelado" style="align-self:flex-start;min-height:0;padding:0">' + (ui.nfSit === 'cancelado' ? 'Ver todas as notas' : plural(canc.length, 'nota cancelada', 'notas canceladas') + ' · ver') + '</button>' : '') +
      (lista.length ? '<button class="btn sec2 peq" data-a="nfPlanilha">' + I.pdf + 'Baixar relatório (planilha)</button>' : '') + '</div>';
    if (lista.length) {
      html += '<div class="sec" style="padding-top:0">';
      lista.forEach((t) => {
        const n = t.nfe, r = NFE_ROT[n.status] || [n.status, 'var(--quiet)'], d = new Date(n.autorizadoEm || n.pedidoEm || t.criadoEm);
        html += '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px">' +
          '<a href="#/transf/' + t.id + '" style="color:inherit;text-decoration:none;display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><span style="display:flex;flex-direction:column;gap:2px;min-width:0">' +
          '<b>' + (n.numero ? 'NF-e nº ' + esc(n.numero) + (n.serie ? ' · série ' + esc(n.serie) : '') : 'Transferência ' + esc(t.numero)) + '</b>' +
          '<span class="dica" style="margin:0">' + esc(t.origem || '—') + ' → ' + esc(t.destino || '—') + ' · ' + S.fmtData(d, true) + ' ' + S.fmtHora(d) + (n.numero ? ' · transf. ' + esc(t.numero) : '') + '</span>' +
          '<span style="font-size:13px;color:' + r[1] + ';font-weight:600">' + r[0] + (n.status === 'erro' && n.mensagem ? ': ' + esc(String(n.mensagem).slice(0, 90)) : '') + '</span></span>' +
          '<b style="white-space:nowrap">' + reais(valorNota(t)) + '</b></a>' +
          (n.status === 'autorizado' ? '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (n.danfe ? '<a class="btn peq" style="width:auto;padding:0 14px;flex:1" href="' + esc(n.danfe) + '" target="_blank" rel="noopener">' + I.pdf + 'Reimprimir DANFE</a>' : '') +
            (n.xml ? '<a class="btn sec2 peq" style="width:auto;padding:0 14px" href="' + esc(n.xml) + '" target="_blank" rel="noopener">XML</a>' : '') +
            '<button class="btn wpp peq" style="width:auto;padding:0 14px" data-a="nfWpp" data-id="' + t.id + '" aria-label="Enviar DANFE pelo WhatsApp">' + I.wpp + '</button></div>' : '') + '</div>';
      });
      html += '</div>';
    } else html += '<div class="sec"><div class="vazio">' + (todas.length ? 'Nenhuma nota nesse filtro.' : ui.nfAmb === 'producao' ? 'Nenhuma nota de verdade emitida ainda.' : 'Nenhuma nota de teste emitida ainda.') + '</div></div>';
    return { html, aba: 'transf', acoes: {
      nfAmbV: (b) => { ui.nfAmb = b.dataset.v; atualizar(); },
      nfData: (b) => { ui.nfData = b.dataset.v; atualizar(); },
      nfLoja: (b) => { ui.nfLoja = b.dataset.v; atualizar(); },
      nfSit: (b) => { ui.nfSit = ui.nfSit === b.dataset.v ? '' : b.dataset.v; atualizar(); },
      change: (el) => { if (el.dataset.dia === 'nfData') { ui.nfData = el.value || '30'; atualizar(); } },
      nfWpp: (b) => {
        const t = S.transferencia(b.dataset.id), n = (t && t.nfe) || {};
        window.open('https://wa.me/?text=' + encodeURIComponent('NF-e de transferência nº ' + n.numero + (n.serie ? ' série ' + n.serie : '') + ' (' + t.origem + ' → ' + t.destino + ')' + (n.ambiente !== 'producao' ? ' [TESTE]' : '') + '\nChave ' + n.chave + '\nDANFE: ' + n.danfe), '_blank', 'noopener');
      },
      nfPlanilha: async () => {
        const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
        const cab = ['Data', 'Hora', 'NF-e', 'Série', 'Chave de acesso', 'Situação', 'Origem', 'Destino', 'Transferência', 'Valor (R$)', 'Ambiente', 'Mensagem da SEFAZ', 'DANFE (PDF)', 'XML'];
        const rows = lista.map((t) => { const n = t.nfe, d = new Date(n.autorizadoEm || n.pedidoEm || t.criadoEm);
          return [S.fmtData(d), S.fmtHora(d), n.numero || '', n.serie || '', n.chave ? "'" + n.chave : '', (NFE_ROT[n.status] || [n.status])[0], t.origem, t.destino, t.numero, valorNota(t).toFixed(2).replace('.', ','), n.ambiente === 'producao' ? 'Produção' : 'Teste', n.mensagem || '', n.danfe || '', n.xml || '']; });
        const r = await salvarArquivo('notas-fiscais-' + S.diaKey(new Date()) + '.csv', '\ufeff' + [cab].concat(rows).map((x) => x.map(q).join(';')).join('\r\n'));
        if (r === 'ok') toast('Relatório salvo.'); else if (r !== 'recusado') toast('Não foi possível gerar a planilha.');
      }
    } };
  }
  // Filtro por data (transferências e requisições): hoje, 7 dias, 30 dias, todas ou um dia escolhido
  function filtroData(valor) {
    const hoje = S.diaKey(new Date());
    if (!valor || valor === 'todas') return () => true;
    if (valor === 'hoje') return (x) => x.dia === hoje;
    if (valor === '7' || valor === '30') { const desde = S.diaKey(S.addDias(new Date(), -(Number(valor) - 1))); return (x) => x.dia >= desde; }
    return (x) => x.dia === valor;
  }
  function filtroDataHtml(valor, acao) {
    const v = valor || 'todas', dia = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    return '<div class="chips" role="group" aria-label="Período" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' +
      [['todas', 'Todas as datas'], ['hoje', 'Hoje'], ['7', '7 dias'], ['30', '30 dias']].map(([k, t]) => '<button class="chip" data-a="' + acao + '" data-v="' + k + '" aria-pressed="' + (v === k) + '" style="white-space:nowrap">' + t + '</button>').join('') +
      (dia ? '<button class="chip" data-a="' + acao + '" data-v="' + dia + '" aria-pressed="true" style="white-space:nowrap">' + S.fmtData(S.deKey(dia), true) + '</button>' : '') + '</div>' +
      '<label style="display:flex;align-items:center;gap:10px;font-size:14px;color:var(--quiet)">Ou escolha o dia:<input type="date" class="inp" data-dia="' + acao + '" value="' + dia + '" max="' + S.diaKey(new Date()) + '" aria-label="Escolher o dia" style="flex:1;height:42px;max-width:200px"></label>';
  }
  function viewListaTransf() {
    const todas = S.transferencias();
    const minha = S.minhaLoja(), ls = S.lojas().filter((l) => S.norm(l.nome) !== S.norm(minha));
    if (ui.transfLoja == null || S.norm(ui.transfLoja) === S.norm(minha)) ui.transfLoja = '';
    const daLoja = (t, n) => S.norm(t.destino) === S.norm(n) || S.norm(t.origem) === S.norm(n);
    const porData = filtroData(ui.transfData);
    const lista = (ui.transfLoja ? todas.filter((t) => daLoja(t, ui.transfLoja)) : todas).filter(porData);
    const ativas = (n) => todas.filter((t) => (t.status === 'separando' || t.status === 'enviada') && (!n || daLoja(t, n))).length;
    const abas = '<div class="chips" role="tablist" aria-label="Loja" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' +
      [['', 'Todas']].concat(ls.map((l) => [l.nome, l.nome])).map(([v, t]) => { const n = ativas(v);
        return '<button class="chip" role="tab" data-a="lojaT" data-v="' + esc(v) + '" aria-pressed="' + (S.norm(ui.transfLoja) === S.norm(v)) + '" style="white-space:nowrap">' + esc(t) + (n ? ' <b>' + n + '</b>' : '') + '</button>'; }).join('') + '</div>';
    const grupo = (titulo, itens) => itens.length ? '<div class="sec-t"><h2>' + titulo + '</h2></div><div class="sec"><div class="lst">' + itens.map((t) => {
      const n = t.itens.reduce((s2, i) => s2 + qtdItem(i), 0), d = new Date(t.criadoEm), st = STATUS_T[t.status] || ['', ''];
      return '<a class="lst-item" href="#/transf/' + t.id + '"><span style="color:var(--green)">' + I.nav.transf + '</span><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + (t.origem ? esc(t.origem) + ' → ' : '') + esc(t.destino) + '</span><span class="dica" style="font-weight:600">' + esc(t.numero) + (ui.transfLoja ? (S.norm(t.destino) === S.norm(ui.transfLoja) ? ' · chegando' : ' · saindo') : '') + '</span>' +
        '<span class="dica">' + S.fmtData(d, true) + ' ' + S.fmtHora(d) + ' · ' + plural(t.itens.length, 'item', 'itens') + ' · ' + n + ' volumes · ' + esc(t.criadoPor || '') + '</span></span><span class="pill ' + (st[1] === 'ok' ? 'r' : st[1] === 'warn' ? 'a' : 'c') + '">' + st[0] + '</span></a>';
    }).join('') + '</div></div>' : '';
    const sep = lista.filter((t) => t.status === 'separando'), env = lista.filter((t) => t.status === 'enviada'), rec = lista.filter((t) => t.status === 'recebida' || t.status === 'divergente');
    let html = '<header class="hdr"><h1><span class="sup">Separação e recebimento</span>Transferências</h1></header><div class="sec">' +
      (S.transfBloqueada ? '<div class="aviso warn" role="alert">As transferências ainda não foram liberadas no banco de dados (Firebase). Até isso ser feito, elas não ficam salvas. Peça ao administrador para atualizar as regras.</div>' : '') +
      '<button class="btn" data-a="novaT">' + I.mais + 'Nova transferência</button>' +
      (S.ehAdmin ? (() => { const n = pendenciasTransf().length; return n ? '<a class="btn sec2" href="#/transf/pendencias" style="border-color:var(--warn)"><b style="color:var(--warn)">⚠ ' + plural(n, 'item não encontrado', 'itens não encontrados') + '</b>&nbsp;nas transferências</a>' : ''; })() : '') +
      '<a class="btn sec2" href="#/req/saipos">Requisição pelo estoque (Saipos)' + (S.requisicoes().filter((r) => r.status === 'aberta').length ? ' · ' + S.requisicoes().filter((r) => r.status === 'aberta').length + ' aberta(s)' : '') + '</a>' +
      ((() => { const comNota = S.transferencias().filter((t) => t.nfe && t.nfe.status); const rec = comNota.filter((t) => t.nfe.status === 'erro').length;
        return comNota.length || (S.ehAdmin && S.modo === 'nuvem') ? '<a class="btn sec2" href="#/transf/notas">' + I.pdf + 'Notas fiscais emitidas' + (comNota.length ? ' · ' + comNota.length : '') + (rec ? ' · ' + rec + ' recusada(s)' : '') + '</a>' : ''; })()) +
      '<p class="dica" style="margin:0">Leia o QR das etiquetas e o código de barras dos insumos. No destino, quem recebe confere lendo de novo.</p>' + abas + filtroDataHtml(ui.transfData, 'dataT') + '</div>';
    html += grupo('Em separação', sep) + grupo('A caminho (conferir no destino)', env) + grupo('Recebidas (últimos 60 dias)', rec.slice(0, 40));
    if (!lista.length) html += '<div class="sec"><div class="vazio">' + (ui.transfData && ui.transfData !== 'todas' ? 'Nenhuma transferência nesse período' + (ui.transfLoja ? ' para ' + esc(ui.transfLoja) : '') + '.' : ui.transfLoja ? 'Nenhuma transferência de ' + esc(ui.transfLoja) + '.' : 'Nenhuma transferência ainda.') + '</div></div>';
    return { html, aba: 'transf', acoes: {
      dataT: (b) => { ui.transfData = b.dataset.v; atualizar(); },
      change: (el) => { if (el.dataset.dia === 'dataT') { ui.transfData = el.value || 'todas'; atualizar(); } },
      lojaT: (b) => { ui.transfLoja = b.dataset.v; atualizar(); },
      novaT: () => modal('<h3>Nova transferência</h3><p class="dica" style="margin:0">Como você quer montar a lista do que vai?</p>' +
        '<button class="btn" data-m="bipar">' + I.camera + 'Bipar os itens</button>' +
        '<button class="btn sec2" data-m="lista">Colar uma lista (bloco de notas)</button>' +
        '<label class="btn sec2" style="cursor:pointer">Importar nota fiscal (XML)<input id="nf-arq" type="file" accept=".xml,text/xml,application/xml" style="display:none"></label>' +
        '<button class="lnk" data-m="nao">Cancelar</button>', {
        nao: fecharModal,
        bipar: () => escolherDestino((destino) => { const t = S.novaTransf(destino); ir('#/transf/' + t.id); }),
        lista: () => colarLista(''),
        change: async (el) => {
          if (el.id !== 'nf-arq' || !el.files || !el.files[0]) return;
          let txt = '';
          try { txt = await el.files[0].text(); } catch (e) { toast('Não consegui ler o arquivo.'); return; }
          importarNfe(txt, el.files[0].name);
        }
      })
    } };
  }
  let conferindo = null; // id da transferência em conferência neste aparelho
  // ================= NF-E DE TRANSFERÊNCIA (Focus NFe, pelo robô) =================
  const soDig = (v) => String(v || '').replace(/\D/g, '');
  const r2 = (n) => Math.round(n * 100) / 100, r4 = (n) => Math.round(n * 10000) / 10000;
  const CAMPOS_FISCAL_LOJA = [['razao', 'Razão social', 60], ['ie', 'Inscrição estadual', 20], ['logradouro', 'Rua / avenida', 60], ['numero', 'Número', 10], ['complemento', 'Complemento (opcional)', 40],
    ['bairro', 'Bairro', 40], ['municipio', 'Cidade', 40], ['uf', 'UF', 2], ['cep', 'CEP', 9]];
  function faltaFiscalLoja(l) {
    const f = (l && l.fiscal) || {}, falta = [];
    if (!l) return ['loja não cadastrada'];
    if (soDig(l.cnpj).length !== 14) falta.push('CNPJ');
    CAMPOS_FISCAL_LOJA.forEach(([k, t]) => { if (k !== 'complemento' && !String(f[k] || '').trim()) falta.push(t.toLowerCase()); });
    return falta;
  }
  function editarFiscalLoja(i, depois) {
    const l = S.lojas()[i]; if (!l) return;
    const f = l.fiscal || {};
    modal('<h3>Dados fiscais · ' + esc(l.nome) + '</h3><p class="dica" style="margin:0">CNPJ ' + esc(l.cnpj || '(cadastre em Lojas)') + '. Usados como emitente ou destinatário da nota.</p>' +
      CAMPOS_FISCAL_LOJA.map(([k, t, mx]) => '<div class="campo"><label class="lbl" for="fl-' + k + '">' + t + '</label><input id="fl-' + k + '" class="inp" maxlength="' + mx + '" value="' + esc(f[k] || (k === 'razao' ? '' : '')) + '"' + (k === 'cep' || k === 'ie' ? ' inputmode="numeric"' : '') + (k === 'uf' ? ' style="text-transform:uppercase" placeholder="PE"' : '') + '></div>').join('') +
      '<button class="btn" data-m="ok">Salvar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
      ok: (b, m) => {
        const novo = {}; CAMPOS_FISCAL_LOJA.forEach(([k]) => { novo[k] = $('#fl-' + k, m).value.trim(); });
        novo.uf = novo.uf.toUpperCase(); novo.cep = soDig(novo.cep); novo.ie = novo.ie.toUpperCase() === 'ISENTO' ? 'ISENTO' : soDig(novo.ie);
        S.salvarFiscalLoja(i, novo); fecharModal(); toast('Dados fiscais de ' + l.nome + ' salvos.'); if (depois) depois(); else atualizar();
      },
      nao: fecharModal
    });
  }
  // Itens da transferência agrupados por produto, com o que a nota precisa (NCM, unidade, valor, CFOP)
  // Valor unitário automático: custo do produto (Emitte) → custo da Saipos no estoque da loja que envia → de qualquer loja
  const nomeCusto = (x) => S.norm(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const unNorm = (u) => { u = String(u || '').toUpperCase().replace(/[^A-Z]/g, ''); return /^(UN|UND|UNID|UNIDADE|PC|PCA|PECA)$/.test(u) ? 'UN' : /^(KG|KILO|QUILO)$/.test(u) ? 'KG' : /^(L|LT|LITRO)$/.test(u) ? 'L' : u; };
  // só usa o custo se a unidade da Saipos for a mesma da nota (custo por kg não serve para quantidade em unidades)
  function custoSaipos(nome, loja, unidade) {
    const alvo = nomeCusto(nome); if (!alvo) return 0;
    const okUn = (i) => !unidade || !i.unidade || unNorm(i.unidade) === unNorm(unidade);
    const docs = S.estoqueLojas().filter((d) => Array.isArray(d.itens));
    docs.sort((a, b) => (S.norm(a.lojaNome) === S.norm(loja) ? -1 : 0) - (S.norm(b.lojaNome) === S.norm(loja) ? -1 : 0));
    for (const d of docs) { const it = d.itens.find((i) => Number(i.custo) > 0 && okUn(i) && nomeCusto(i.nome) === alvo); if (it) return Number(it.custo); }
    for (const d of docs) { const it = d.itens.find((i) => Number(i.custo) > 0 && okUn(i) && (nomeCusto(i.nome).startsWith(alvo) || alvo.startsWith(nomeCusto(i.nome)))); if (it) return Number(it.custo); }
    return 0;
  }
  function linhasNota(t) {
    const cfg = S.config().nfe, mapa = new Map();
    t.itens.forEach((i) => {
      const q = qtdItem(i); if (!(q > 0)) return;
      const p = i.produtoId ? S.produto(i.produtoId) : null, fz = (p && p.fiscal) || {};
      const k = (i.produtoId || S.norm(i.produtoNome)) + '|' + (i.tipo === 'lista' ? String(i.unidade || 'un').toLowerCase() : i.tipo === 'etiqueta' ? 'etq' : 'un');
      let l = mapa.get(k);
      if (!l) {
        l = { produtoId: i.produtoId || '', codigo: (p && (p.codigos || [])[0]) || i.codigo || (i.produtoId ? i.produtoId.slice(0, 10) : ''), descricao: i.produtoNome, qtd: 0,
          ncm: fz.ncm || '', unidade: fz.unidade || (i.tipo === 'lista' ? String(i.unidade || 'UN').toUpperCase() : 'UN'), valor: fz.custo || 0, fonteValor: fz.custo ? '' : '',
          cfop: fz.cfop || (i.tipo === 'etiqueta' ? cfg.cfopProducao : cfg.cfopInsumo) };
        if (!(l.valor > 0)) { const c = custoSaipos(i.produtoNome, t.origem, l.unidade); if (c > 0) { l.valor = Math.round(c * 10000) / 10000; l.fonteValor = 'saipos'; } }
        mapa.set(k, l);
      }
      l.qtd += q;
    });
    return Array.from(mapa.values());
  }
  function faltasNota(t, linhas) {
    const f = [], em = S.lojaPorNome(t.origem), de = S.lojaPorNome(t.destino);
    const fe = faltaFiscalLoja(em), fd = faltaFiscalLoja(de);
    if (fe.length) f.push('Emitente (' + (t.origem || '?') + '): falta ' + fe.join(', '));
    if (fd.length) f.push('Destinatário (' + (t.destino || '?') + '): falta ' + fd.join(', '));
    if (!linhas.length) f.push('A transferência não tem itens.');
    linhas.forEach((l) => {
      const o = [];
      if (soDig(l.ncm).length !== 8) o.push('NCM com 8 números');
      if (!(S.num(l.valor) > 0)) o.push('valor unitário');
      if (!(S.num(l.qtd) > 0)) o.push('quantidade');
      if (soDig(l.cfop).length !== 4) o.push('CFOP');
      if (o.length) f.push(l.descricao + ': falta ' + o.join(', '));
    });
    return f;
  }
  function dataNfe(d) {
    const p2 = (n) => String(n).padStart(2, '0'), off = -d.getTimezoneOffset(), sinal = off >= 0 ? '+' : '-', a = Math.abs(off);
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + 'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()) + sinal + p2(Math.floor(a / 60)) + ':' + p2(a % 60);
  }
  // Monta o JSON no formato da Focus NFe (POST /v2/nfe)
  function montarNota(t, linhas, ambiente) {
    const cfg = S.config().nfe, em = S.lojaPorNome(t.origem), de = S.lojaPorNome(t.destino);
    const fe = em.fiscal || {}, fd = de.fiscal || {};
    const itens = linhas.map((l, n) => {
      const q = r4(S.num(l.qtd)), v = r4(S.num(l.valor)), bruto = r2(q * v), un = String(l.unidade || 'UN').toUpperCase().slice(0, 6);
      const it = { numero_item: n + 1, codigo_produto: String(l.codigo || l.produtoId || n + 1).slice(0, 60), descricao: String(l.descricao).slice(0, 120), cfop: soDig(l.cfop), codigo_ncm: soDig(l.ncm),
        unidade_comercial: un, quantidade_comercial: q, valor_unitario_comercial: v, valor_bruto: bruto,
        unidade_tributavel: un, quantidade_tributavel: q, valor_unitario_tributavel: v,
        icms_origem: Number(cfg.icmsOrigem) || 0, icms_situacao_tributaria: String(cfg.icmsCst), pis_situacao_tributaria: String(cfg.pisCst), cofins_situacao_tributaria: String(cfg.cofinsCst) };
      if (cfg.ibsCst) { it.ibs_cbs_situacao_tributaria = String(cfg.ibsCst); if (cfg.ibsClass) it.ibs_cbs_classificacao_tributaria = String(cfg.ibsClass); }
      return it;
    });
    const total = r2(itens.reduce((a, i) => a + i.valor_bruto, 0));
    const nota = {
      natureza_operacao: cfg.natureza || 'Transferência de mercadoria', data_emissao: dataNfe(new Date()), tipo_documento: 1, finalidade_emissao: 1,
      local_destino: (fe.uf || '').toUpperCase() === (fd.uf || '').toUpperCase() ? 1 : 2, consumidor_final: 0, presenca_comprador: 9, modalidade_frete: 9,
      cnpj_emitente: soDig(em.cnpj), nome_emitente: fe.razao, logradouro_emitente: fe.logradouro, numero_emitente: fe.numero, bairro_emitente: fe.bairro,
      municipio_emitente: fe.municipio, uf_emitente: (fe.uf || '').toUpperCase(), cep_emitente: soDig(fe.cep), inscricao_estadual_emitente: fe.ie, regime_tributario_emitente: Number(cfg.regime) || 1,
      cnpj_destinatario: soDig(de.cnpj), nome_destinatario: ambiente === 'homologacao' ? 'NF-E EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL' : fd.razao,
      logradouro_destinatario: fd.logradouro, numero_destinatario: fd.numero, bairro_destinatario: fd.bairro, municipio_destinatario: fd.municipio,
      uf_destinatario: (fd.uf || '').toUpperCase(), cep_destinatario: soDig(fd.cep), pais_destinatario: 'Brasil',
      indicador_inscricao_estadual_destinatario: fd.ie && fd.ie !== 'ISENTO' ? 1 : fd.ie === 'ISENTO' ? 2 : 9,
      valor_produtos: total, valor_total: total, valor_frete: 0, valor_seguro: 0,
      // transferência entre lojas: sempre "90 - Sem pagamento", e com valor 0 (senão a SEFAZ recusa, rejeição 904)
      formas_pagamento: [{ forma_pagamento: '90', valor_pagamento: 0 }],
      informacoes_adicionais_contribuinte: [cfg.infoCompl, 'Transferencia ' + t.numero + ' (' + t.origem + ' > ' + t.destino + ')'].filter(Boolean).join(' - ').slice(0, 2000),
      items: itens
    };
    if (fe.complemento) nota.complemento_emitente = fe.complemento;
    if (fd.complemento) nota.complemento_destinatario = fd.complemento;
    if (fd.ie && fd.ie !== 'ISENTO') nota.inscricao_estadual_destinatario = fd.ie;
    if (cfg.serie) nota.serie = String(cfg.serie);
    return nota;
  }
  const NFE_ST = { pedido: ['Enviando para a SEFAZ…', 'info'], processando: ['Aguardando a SEFAZ…', 'info'], autorizado: ['Autorizada', 'ok'], erro: ['Não autorizada', 'warn'], cancelando: ['Cancelando na SEFAZ…', 'info'], cancelado: ['Cancelada', 'warn'] };
  // A SEFAZ só aceita cancelar a NF-e até 24 horas depois da autorização
  const prazoCancelar = (n) => { const a = new Date(n.autorizadoEm || 0).getTime(); return a ? a + 24 * 3600e3 - Date.now() : 0; };
  // NF-e da transferência: o admin emite quando quiser; os demais só depois de apertar "Conferir recebimento"
  const podeNfe = (t) => S.temAcesso('nfe') && S.temAcesso('transf') && (S.ehAdmin || !!t.confIniciadaEm || t.status === 'recebida' || t.status === 'divergente');
  function nfeBlocoHtml(t) {
    const n = t.nfe;
    if (!n) return podeNfe(t) && t.itens.length ? '<button class="btn sec2" data-a="nfe">' + I.pdf + 'Emitir NF-e e DANFE</button>' : '';
    const st = NFE_ST[n.status] || [n.status, 'info'], teste = n.ambiente !== 'producao';
    let h = '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-left:4px solid ' + (n.status === 'autorizado' ? 'var(--green)' : n.status === 'erro' ? '#B3261E' : 'var(--line)') + '">' +
      '<span style="font-weight:700">NF-e de transferência · ' + esc(st[0]) + (teste ? ' <span class="tag">TESTE · sem valor fiscal</span>' : '') + '</span>';
    if (n.status === 'autorizado') {
      h += '<span class="dica" style="margin:0">Nº ' + esc(n.numero) + (n.serie ? ' · série ' + esc(n.serie) : '') + '<br><span style="word-break:break-all">Chave ' + esc(n.chave) + '</span></span>' +
        (n.danfe ? '<a class="btn" href="' + esc(n.danfe) + '" target="_blank" rel="noopener">' + I.pdf + 'Abrir DANFE (PDF)</a>' : '') +
        '<div class="grid2">' + (n.xml ? '<a class="btn sec2 peq" href="' + esc(n.xml) + '" target="_blank" rel="noopener">Baixar XML</a>' : '') + '<button class="btn wpp peq" data-a="nfeWpp">' + I.wpp + 'DANFE no WhatsApp</button></div>' +
        (n.erroCancelamento ? '<span style="color:#B3261E;font-size:14px">Não foi possível cancelar: ' + esc(n.erroCancelamento) + '</span>' : '') +
        (S.ehAdmin ? (prazoCancelar(n) > 0 ? '<button class="lnk perigo" data-a="nfeCancelar" style="align-self:flex-start">Cancelar esta nota</button>'
          : '<span class="dica" style="margin:0">O prazo de 24 h para cancelar já passou.</span>') : '');
    } else if (n.status === 'cancelando') {
      h += '<span class="dica" style="margin:0">Nº ' + esc(n.numero) + ' · pedido de cancelamento enviado. Esta tela atualiza sozinha.</span>';
    } else if (n.status === 'cancelado') {
      h += '<span class="dica" style="margin:0">Nº ' + esc(n.numero) + (n.serie ? ' · série ' + esc(n.serie) : '') + (n.canceladoEm ? ' · cancelada em ' + S.fmtData(new Date(n.canceladoEm), true) + ' ' + S.fmtHora(new Date(n.canceladoEm)) : '') + (n.cancelar && n.cancelar.justificativa ? '<br>Motivo: ' + esc(n.cancelar.justificativa) : '') + '</span>' +
        '<div class="grid2">' + (n.danfe ? '<a class="btn sec2 peq" href="' + esc(n.danfe) + '" target="_blank" rel="noopener">DANFE</a>' : '') + (n.xmlCancelamento ? '<a class="btn sec2 peq" href="' + esc(n.xmlCancelamento) + '" target="_blank" rel="noopener">XML do cancelamento</a>' : '') + '</div>' +
        (S.ehAdmin ? '<button class="btn sec2 peq" data-a="nfe">Emitir nova nota</button>' : '');
    } else if (n.status === 'erro') {
      h += '<span style="color:#B3261E;font-size:14px">' + esc(n.mensagem || 'A nota foi recusada.') + '</span>' + (podeNfe(t) ? '<button class="btn sec2 peq" data-a="nfe">Corrigir e emitir de novo</button>' : '');
    } else if (n.status === 'pedido' || n.status === 'processando') {
      h += '<span class="dica" style="margin:0">' + esc(n.mensagem || 'O robô manda a nota em até 1 minuto, e a SEFAZ costuma responder logo depois. Esta tela atualiza sozinha.') + '</span>';
    } else h += '<span class="dica" style="margin:0">' + esc(n.mensagem || '') + '</span>';
    return h + '</div>';
  }
  const acoesNfe = (t) => ({
    nfe: () => ir('#/nfe/' + t.id),
    nfeCancelar: () => {
      const n = t.nfe || {};
      const tela = (erro, txt) => modal('<h3>Cancelar a NF-e nº ' + esc(n.numero) + '?</h3><p>' + (n.ambiente === 'producao' ? 'A nota será <b>cancelada na SEFAZ</b>. Isso não tem volta.' : 'Nota de teste (sem valor fiscal).') + ' Depois, se precisar, emita uma nova.</p>' +
        '<div class="campo"><label class="lbl" for="nc-just">Motivo do cancelamento (mínimo 15 letras)</label><textarea id="nc-just" class="inp" rows="3" maxlength="255" style="height:auto;padding:10px" placeholder="Ex.: Nota emitida com quantidade errada">' + esc(txt || '') + '</textarea></div>' +
        (erro ? '<div class="msg-erro" role="alert">' + esc(erro) + '</div>' : '') +
        '<button class="btn perigo" data-m="sim">Cancelar a nota</button><button class="btn sec2" data-m="nao">Voltar</button>', {
        nao: fecharModal,
        sim: (b, m) => {
          const j = $('#nc-just', m).value.replace(/\s+/g, ' ').trim();
          if (j.length < 15) { tela('Escreva o motivo com pelo menos 15 letras (exigência da SEFAZ).', j); return; }
          const t2 = S.transferencia(t.id); if (!t2 || !t2.nfe || t2.nfe.status !== 'autorizado') { fecharModal(); return; }
          t2.nfe = Object.assign({}, t2.nfe, { status: 'cancelando', erroCancelamento: '', cancelar: { justificativa: j, pedidoEm: new Date().toISOString(), pedidoPor: S.perfil ? S.perfil.nome : '' } });
          S.salvarTransf(t2); fecharModal(); toast('Pedido de cancelamento enviado.'); atualizar();
        }
      });
      tela('', '');
    },
    nfeWpp: () => {
      const n = t.nfe || {};
      const txt = 'NF-e de transferência ' + t.numero + ' (' + t.origem + ' → ' + t.destino + ')' + (n.ambiente !== 'producao' ? ' [TESTE]' : '') + '\nNº ' + n.numero + (n.serie ? ' série ' + n.serie : '') + '\nChave ' + n.chave + '\nDANFE: ' + n.danfe;
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    }
  });
  // Tela de conferência da nota antes de emitir
  VIEWS.nfe = (r) => {
    const t = S.transferencia(r.arg);
    if (!t || !podeNfe(t)) { setTimeout(() => ir(t ? '#/transf/' + t.id : '#/transf'), 0); return { html: '', semNav: true }; }
    const cfg = S.config().nfe;
    if (!ui.nfeRasc || ui.nfeRasc.id !== t.id) ui.nfeRasc = { id: t.id, linhas: linhasNota(t), mexidos: {} };
    else { // os dados fiscais (produtos, config) podem chegar depois de abrir a tela (celular abrindo o app): completa o que a pessoa não mexeu
      const novas = linhasNota(t), mx = ui.nfeRasc.mexidos = ui.nfeRasc.mexidos || {};
      if (novas.length !== ui.nfeRasc.linhas.length) ui.nfeRasc.linhas = novas.map((n, i) => { const v = ui.nfeRasc.linhas.find((x) => x.produtoId === n.produtoId && x.descricao === n.descricao); if (!v) return n; ['ncm', 'cfop', 'unidade', 'valor', 'qtd'].forEach((c) => { if (mx[v.descricao + '|' + c]) n[c] = v[c]; }); return n; });
      else ui.nfeRasc.linhas.forEach((l, i) => { const n = novas[i]; if (!n) return; ['ncm', 'cfop', 'unidade', 'valor', 'fonteValor', 'codigo'].forEach((c) => { if (!mx[l.descricao + '|' + c] && n[c] && n[c] !== l[c]) l[c] = n[c]; }); });
    }
    const linhas = ui.nfeRasc.linhas, faltas = faltasNota(t, linhas), teste = cfg.ambiente !== 'producao';
    const li = S.lojas(), iEm = li.findIndex((l) => S.norm(l.nome) === S.norm(t.origem)), iDe = li.findIndex((l) => S.norm(l.nome) === S.norm(t.destino));
    const lojaCard = (rot, l, i) => { const fl = faltaFiscalLoja(l), f = (l && l.fiscal) || {};
      return '<div class="card linha"><span class="tx"><span class="t1">' + rot + ': ' + esc(l ? l.nome : '?') + '</span><span class="t2">' + (fl.length ? '<span style="color:#B3261E">Falta: ' + esc(fl.join(', ')) + '</span>' : esc(f.razao + ' · IE ' + f.ie + ' · ' + f.municipio + '/' + f.uf)) + '</span></span>' + (i >= 0 ? '<button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="fiscalLoja" data-i="' + i + '">Editar</button>' : '') + '</div>'; };
    const total = linhas.reduce((a, l) => a + r2(S.num(l.qtd) * S.num(l.valor)), 0);
    let html = '<header class="hdr sub"><a class="voltar" href="#/transf/' + t.id + '" aria-label="Voltar">' + I.voltar + '</a><h1>NF-e · ' + esc(t.numero) + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      (teste ? '<div class="aviso info"><b>Modo teste (homologação).</b> A nota vai para a SEFAZ de teste e <b>não tem valor fiscal</b>. Para emitir de verdade, mude em Ajustes › Nota fiscal.</div>' : '<div class="aviso warn"><b>Nota de verdade (produção).</b> Confira tudo antes de emitir.</div>') +
      lojaCard('Emitente', li[iEm], iEm) + lojaCard('Destinatário', li[iDe], iDe) +
      '<p class="dica" style="margin:0">' + esc(cfg.natureza) + ' · ICMS ' + esc(cfg.icmsCst) + ' · PIS/COFINS ' + esc(cfg.pisCst) + '/' + esc(cfg.cofinsCst) + (cfg.ibsCst ? ' · IBS/CBS ' + esc(cfg.ibsCst) + ' (' + esc(cfg.ibsClass) + ')' : '') + ' · <a href="#/ajustes">mudar</a></p>' +
      '<div class="sec-t" style="padding:8px 0 0"><h2>Itens da nota</h2></div><p class="dica" style="margin:0">NCM, unidade, valor e CFOP ficam guardados no produto para as próximas notas.</p>';
    linhas.forEach((l, i) => {
      const inp = (c, v, rot, w, modo) => '<label style="display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--quiet);flex:' + w + ';min-width:0">' + rot + '<input class="inp" data-nf="' + c + '" data-i="' + i + '" value="' + esc(v) + '"' + (modo ? ' inputmode="' + modo + '"' : '') + ' style="height:40px;font-size:15px;padding:0 8px"></label>';
      html += '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px"><b style="font-size:15px">' + esc(l.descricao) + '</b>' +
        '<div style="display:flex;gap:6px">' + inp('ncm', l.ncm, 'NCM', 3, 'numeric') + inp('cfop', l.cfop, 'CFOP', 2, 'numeric') + inp('unidade', l.unidade, 'Unid.', 2) + '</div>' +
        (soDig(l.ncm).length !== 8 ? '<button class="lnk" data-a="ncmNetNf" data-i="' + i + '" style="align-self:flex-start;min-height:0;padding:2px 0;font-size:13px">🔎 Pesquisar NCM na internet</button>' : '') +
        '<div style="display:flex;gap:6px">' + inp('qtd', S.fmtNum(l.qtd), 'Quantidade', 3, 'decimal') + inp('valor', l.valor ? String(l.valor).replace('.', ',') : '', 'Valor unit. (R$)', 3, 'decimal') + '<span style="flex:3;display:flex;flex-direction:column;justify-content:flex-end;font-size:14px;padding-bottom:10px">= R$ ' + esc(r2(S.num(l.qtd) * S.num(l.valor)).toFixed(2).replace('.', ',')) + '</span></div>' +
          (l.fonteValor === 'saipos' ? '<span class="dica" style="margin:0">Valor puxado do custo da Saipos (estoque).</span>' : !(S.num(l.valor) > 0) ? '<span class="dica" style="margin:0;color:var(--warn)">Sem custo cadastrado: digite o valor uma vez e ele fica guardado.</span>' : '') + '</div>';
    });
    html += '<div class="card linha"><span class="tx"><span class="t1">Total da nota</span></span><b>R$ ' + total.toFixed(2).replace('.', ',') + '</b></div>' +
      (faltas.length ? '<div class="aviso warn"><b>Falta para emitir:</b><ul style="margin:6px 0 0;padding-left:18px">' + faltas.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') +
      '<p class="dica" style="margin:0">Os códigos fiscais (CFOP, CST, NCM) devem ser confirmados com o contador.</p>' +
      '</div><div class="rodape-fixo"><button class="btn" data-a="emitir"' + (faltas.length ? ' disabled' : '') + '>' + (teste ? 'Emitir nota de teste' : 'Emitir NF-e') + '</button></div>';
    return { html, semNav: true, acoes: {
      fiscalLoja: (b) => editarFiscalLoja(Number(b.dataset.i)),
      ncmNetNf: (b) => { const l = linhas[Number(b.dataset.i)]; if (!l) return; pesquisarNcm(l.descricao, (cod) => { l.ncm = cod; ui.nfeRasc.mexidos = ui.nfeRasc.mexidos || {}; ui.nfeRasc.mexidos[l.descricao + '|ncm'] = true; if (l.produtoId) S.salvarFiscalProduto(l.produtoId, { ncm: cod, ncmFonte: '' }); atualizar(); }); },
      change: (el) => {
        if (!el.dataset.nf) return;
        const l = linhas[Number(el.dataset.i)], c = el.dataset.nf; if (!l) return;
        ui.nfeRasc.mexidos = ui.nfeRasc.mexidos || {}; ui.nfeRasc.mexidos[l.descricao + '|' + c] = true;
        if (c === 'qtd' || c === 'valor') l[c] = S.num(el.value) || 0;
        else if (c === 'ncm' || c === 'cfop') l[c] = soDig(el.value);
        else l[c] = el.value.trim().toUpperCase();
        // guarda no produto na hora (vale em qualquer aparelho e nas próximas notas, mesmo sem emitir agora)
        if (l.produtoId && c !== 'qtd') { const f = c === 'valor' ? { custo: S.num(l.valor) || 0 } : { [c]: l[c] }; if (c !== 'ncm' || !l.ncm || l.ncm.length === 8) S.salvarFiscalProduto(l.produtoId, f); }
        atualizar();
      },
      emitir: () => {
        const f = faltasNota(t, linhas); if (f.length) { toast(f[0]); return; }
        const amb = S.config().nfe.ambiente === 'producao' ? 'producao' : 'homologacao';
        const nota = montarNota(t, linhas, amb);
        const fazer = () => {
          linhas.forEach((l) => { if (l.produtoId) S.salvarFiscalProduto(l.produtoId, { ncm: soDig(l.ncm), unidade: l.unidade, custo: S.num(l.valor), cfop: soDig(l.cfop) }); });
          const t2 = S.transferencia(t.id);
          if (t2.nfe && t2.nfe.status === 'cancelado') { const velha = Object.assign({}, t2.nfe); delete velha.json; t2.nfeCanceladas = (t2.nfeCanceladas || []).concat([velha]); }
          t2.nfe = { status: 'pedido', ambiente: amb, json: JSON.stringify(nota), tentativa: ((t2.nfe && t2.nfe.tentativa) || 0) + 1, pedidoEm: new Date().toISOString(), pedidoPor: S.perfil ? S.perfil.nome : '', total: nota.valor_total };
          S.salvarTransf(t2); ui.nfeRasc = null; fecharModal(); toast('Nota enviada para emissão.'); ir('#/transf/' + t.id);
        };
        if (amb === 'producao') modal('<h3>Emitir a NF-e de verdade?</h3><p>' + esc(t.origem) + ' → ' + esc(t.destino) + ' · ' + plural(linhas.length, 'item', 'itens') + ' · R$ ' + nota.valor_total.toFixed(2).replace('.', ',') + '. Depois de autorizada, só dá para cancelar pelo prazo da SEFAZ.</p><button class="btn" data-m="sim">Emitir</button><button class="btn sec2" data-m="nao">Voltar</button>', { sim: fazer, nao: fecharModal });
        else fazer();
      }
    } };
  };
  // Ajustes › Nota fiscal (só administrador)
  function nfeAjustesHtml() {
    if (!S.ehAdmin || S.modo !== 'nuvem') return '';
    const c = S.config().nfe, li = S.lojas();
    const campo = (k, rot, dica) => '<div class="campo"><label class="lbl" for="nf-' + k + '">' + rot + '</label><input id="nf-' + k + '" class="inp" data-nfc="' + k + '" value="' + esc(c[k]) + '">' + (dica ? '<span class="dica" style="margin-top:4px">' + dica + '</span>' : '') + '</div>';
    return '<h2 style="margin:14px 0 0;font-size:17px">Nota fiscal (NF-e de transferência)</h2>' +
      '<p class="dica" style="margin:0">Emite pela Focus NFe. O token da Focus fica guardado no robô do Google, não no celular. Confirme os códigos com o contador.</p>' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Ambiente da nota"><button data-a="nfAmb" data-v="homologacao" aria-pressed="' + (c.ambiente !== 'producao') + '">Teste (homologação)</button><button data-a="nfAmb" data-v="producao" aria-pressed="' + (c.ambiente === 'producao') + '">Produção</button></div>' +
      '<details class="card" style="padding:10px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">Códigos fiscais</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">' +
      campo('natureza', 'Natureza da operação') + campo('cfopProducao', 'CFOP · produção própria (etiquetas)', '5151 dentro do estado') + campo('cfopInsumo', 'CFOP · insumos comprados', '5152 dentro do estado') +
      '<div class="campo"><span class="lbl">Regime tributário</span><select class="inp" data-nfc="regime"><option value="1"' + (c.regime === '1' ? ' selected' : '') + '>Simples Nacional</option><option value="2"' + (c.regime === '2' ? ' selected' : '') + '>Simples (excesso de sublimite)</option><option value="3"' + (c.regime === '3' ? ' selected' : '') + '>Regime normal</option></select></div>' +
      campo('icmsCst', 'ICMS: CST ou CSOSN', 'Simples: CSOSN (ex.: 400). Regime normal: CST (ex.: 41).') + campo('icmsOrigem', 'Origem da mercadoria', '0 = nacional') +
      campo('pisCst', 'PIS: CST') + campo('cofinsCst', 'COFINS: CST') + campo('ibsCst', 'IBS/CBS: CST', 'Transferência entre lojas da mesma empresa: 410. Deixe vazio se o contador mandar não informar.') + campo('ibsClass', 'IBS/CBS: classificação (cClassTrib)') +
      campo('serie', 'Série da nota (opcional)') + campo('infoCompl', 'Informações complementares (opcional)') + '</div></details>' +
      '<div class="card" style="padding:4px 12px">' + li.map((l, i) => { const fl = faltaFiscalLoja(l);
        return '<div class="card linha" style="box-shadow:none;border:none;padding:8px 0"><span class="tx"><span class="t1">' + esc(l.nome) + '</span><span class="t2">' + (fl.length ? '<span style="color:#B3261E">Falta: ' + esc(fl.join(', ')) + '</span>' : 'Dados fiscais completos') + '</span></span><button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="fiscalLoja" data-i="' + i + '">Dados fiscais</button></div>'; }).join('') + '</div>' +
      '<details class="card" style="padding:10px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">Como ligar a emissão (uma vez)</summary><ol style="margin:8px 0 0;padding-left:20px;line-height:1.55;font-size:14px">' +
      '<li>Crie a conta na <b>Focus NFe</b>, cadastre a empresa emitente e envie o <b>certificado A1</b> no painel deles.</li>' +
      '<li>Copie o <b>token de homologação</b> (teste) e, quando for usar de verdade, o de <b>produção</b>.</li>' +
      '<li>No robô do Google (script.google.com › Etiquetas), rode <code>configurarFocus(\'homologacao\', \'TOKEN\')</code> e depois <code>instalarNotas</code>. Ou me mande o token que eu configuro.</li>' +
      '<li>Preencha os dados fiscais das lojas acima e emita uma nota de teste numa transferência.</li></ol></details>';
  }
  const acoesNfeAjustes = {
    nfAmb: (b) => {
      const c = S.config().nfe;
      if (b.dataset.v === 'producao' && c.ambiente !== 'producao') {
        modal('<h3>Emitir notas de verdade?</h3><p>As próximas notas vão para a SEFAZ de produção e têm valor fiscal. Faça isso depois de testar e de confirmar os códigos com o contador.</p><button class="btn" data-m="sim">Usar produção</button><button class="btn sec2" data-m="nao">Continuar em teste</button>',
          { sim: () => { c.ambiente = 'producao'; S.salvarConfig(); fecharModal(); atualizar(); }, nao: fecharModal });
        return;
      }
      c.ambiente = 'homologacao'; S.salvarConfig(); atualizar();
    },
    fiscalLoja: (b) => editarFiscalLoja(Number(b.dataset.i))
  };

  // ===== Romaneio de entrega da transferência (A4, para imprimir e levar junto com a mercadoria) =====
  function romaneioCanvas(t) {
    const K = 5, W = 210, H = 297, M = 12, paginas = [];
    let c, ctx, y;
    const mm = (v) => v * K;
    const f = (peso, tam) => { ctx.font = peso + ' ' + mm(tam).toFixed(1) + 'px "DM Sans", Arial, sans-serif'; };
    const cortar = (txt, max) => { txt = String(txt == null ? '' : txt); if (ctx.measureText(txt).width <= mm(max)) return txt; while (txt.length > 1 && ctx.measureText(txt + '…').width > mm(max)) txt = txt.slice(0, -1); return txt + '…'; };
    const caixa = (x, yy, w, h) => { ctx.strokeStyle = '#000'; ctx.lineWidth = mm(0.25); ctx.strokeRect(mm(x), mm(yy), mm(w), mm(h)); };
    const novaPagina = () => {
      c = document.createElement('canvas'); c.width = mm(W); c.height = mm(H);
      ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
      paginas.push(c); y = M;
      if (paginas.length > 1) { f('400', 2.8); ctx.fillStyle = '#555'; ctx.fillText('Romaneio ' + t.numero + ' · ' + t.origem + ' → ' + t.destino + ' (continuação)', mm(M), mm(y + 3)); ctx.fillStyle = '#000'; y += 8; }
    };
    const loja = (nome) => { const l = S.lojaPorNome(nome) || {}, fz = l.fiscal || {}; return { nome: nome || '—', razao: fz.razao || '', cnpj: l.cnpj || '', ie: fz.ie || '', end: [fz.logradouro && (fz.logradouro + (fz.numero ? ', ' + fz.numero : '') + (fz.complemento ? ' ' + fz.complemento : '')), fz.bairro, fz.municipio && (fz.municipio + (fz.uf ? '/' + fz.uf : ''))].filter(Boolean).join(' · ') }; };
    novaPagina();
    // cabeçalho
    f('700', 7); ctx.fillText('ROMANEIO DE ENTREGA', mm(M), mm(y + 7));
    ctx.textAlign = 'right'; f('700', 5); ctx.fillText(t.numero, mm(W - M), mm(y + 6));
    f('400', 2.8); ctx.fillText('Emitido em ' + S.fmtData(new Date()) + ' ' + S.fmtHora(new Date()), mm(W - M), mm(y + 11)); ctx.textAlign = 'left';
    f('400', 3); ctx.fillStyle = '#333'; ctx.fillText('Transferência entre lojas · documento interno, não substitui a nota fiscal', mm(M), mm(y + 12)); ctx.fillStyle = '#000'; y += 17;
    // remetente / destinatário
    const bw = (W - 2 * M - 4) / 2;
    [[loja(t.origem), 'REMETENTE (SAI DE)', M], [loja(t.destino), 'DESTINATÁRIO (VAI PARA)', M + bw + 4]].forEach(([l, rot, x]) => {
      caixa(x, y, bw, 27);
      f('700', 2.5); ctx.fillStyle = '#555'; ctx.fillText(rot, mm(x + 2.5), mm(y + 4.5)); ctx.fillStyle = '#000';
      f('700', 4.2); ctx.fillText(cortar(l.nome, bw - 5), mm(x + 2.5), mm(y + 10.5));
      f('400', 2.7);
      [l.razao, (l.cnpj ? 'CNPJ ' + l.cnpj : '') + (l.ie ? '   IE ' + l.ie : ''), l.end].filter(Boolean).slice(0, 3).forEach((tx, k) => ctx.fillText(cortar(tx, bw - 5), mm(x + 2.5), mm(y + 15.5 + k * 4)));
    });
    y += 31;
    // dados da transferência
    const d = new Date(t.criadoEm), n = t.nfe || {};
    const info = [['Separado em', S.fmtData(d) + ' ' + S.fmtHora(d)], ['Separado por', t.criadoPor || '—'], ['Saída', t.enviadaEm ? S.fmtData(new Date(t.enviadaEm)) + ' ' + S.fmtHora(new Date(t.enviadaEm)) : '—'],
      ['Nota fiscal', n.status === 'autorizado' ? 'NF-e nº ' + n.numero + (n.serie ? ' série ' + n.serie : '') : 'ainda não emitida']];
    const iw = (W - 2 * M) / 4;
    caixa(M, y, W - 2 * M, 11);
    info.forEach(([r, v], k) => { f('700', 2.4); ctx.fillStyle = '#555'; ctx.fillText(r.toUpperCase(), mm(M + 2.5 + k * iw), mm(y + 4.2)); ctx.fillStyle = '#000'; f('400', 3.1); ctx.fillText(cortar(v, iw - 4), mm(M + 2.5 + k * iw), mm(y + 8.8)); });
    y += 15;
    // itens
    const linhasV = linhasNota(t), valorDe = (i) => { const k = linhasV.find((l) => (l.produtoId && l.produtoId === i.produtoId) || S.norm(l.descricao) === S.norm(i.produtoNome)); return k ? S.num(k.valor) : 0; };
    const cols = [['#', 9, true], ['Produto', 62], ['Lote / validade / detalhe', 52], ['Quantidade', 26, true], ['Conferido', 37]];
    const cab = () => {
      ctx.fillStyle = '#eee'; ctx.fillRect(mm(M), mm(y), mm(W - 2 * M), mm(6.5)); ctx.fillStyle = '#000';
      f('700', 2.7); let x = M;
      cols.forEach((col) => { ctx.textAlign = col[2] ? 'right' : 'left'; ctx.fillText(col[0], mm(col[2] ? x + col[1] - 1.5 : x + 1.5), mm(y + 4.4)); x += col[1]; });
      ctx.textAlign = 'left'; y += 6.5;
    };
    cab();
    let valor = 0, etq = 0, porc = 0;
    t.itens.forEach((i, k) => {
      if (y + 7 > H - M - 50) { novaPagina(); cab(); }
      const q = qtdItem(i); if (i.tipo === 'etiqueta') { etq += q; porc += q * (i.porcoesPorEtq || 0); } valor += q * valorDe(i);
      let x = M; f('400', 2.9);
      const detRom = i.tipo === 'etiqueta' ? 'Lote ' + i.lote + ' · val. ' + S.fmtData(new Date(i.validade), true) : descrItem(i);
      const qtdRom = i.tipo === 'etiqueta' ? S.fmtNum(q) + ' un' : unItem(i, q);
      [String(k + 1), i.produtoNome, detRom, qtdRom, ''].forEach((tx, j) => { const col = cols[j]; ctx.textAlign = col[2] ? 'right' : 'left'; ctx.fillText(cortar(tx, col[1] - 3), mm(col[2] ? x + col[1] - 1.5 : x + 1.5), mm(y + 4.6)); x += col[1]; });
      ctx.textAlign = 'left';
      ctx.strokeStyle = '#000'; ctx.lineWidth = mm(0.2); ctx.strokeRect(mm(M + 9 + 62 + 52 + 26 + 3), mm(y + 1.2), mm(4.5), mm(4.5)); // quadradinho p/ marcar
      ctx.fillStyle = '#bbb'; ctx.fillRect(mm(M), mm(y + 6.8), mm(W - 2 * M), 1); ctx.fillStyle = '#000';
      y += 7;
    });
    y += 3;
    f('700', 3.4);
    ctx.fillText(plural(t.itens.length, 'item', 'itens') + (porc ? '   ·   ' + plural(porc, 'porção', 'porções') : '') + (valor > 0 ? '   ·   valor estimado R$ ' + valor.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''), mm(M), mm(y + 3));
    y += 8;
    // observação e assinaturas
    if (y > H - M - 48) novaPagina();
    caixa(M, y, W - 2 * M, 14); f('700', 2.4); ctx.fillStyle = '#555'; ctx.fillText('OBSERVAÇÕES', mm(M + 2.5), mm(y + 4.2)); ctx.fillStyle = '#000';
    if (t.obs) { f('400', 3); ctx.fillText(cortar(t.obs, W - 2 * M - 6), mm(M + 2.5), mm(y + 9.5)); }
    y += 20;
    const sw = (W - 2 * M - 8) / 3;
    [['Separado / conferido por', t.criadoPor || ''], ['Entregador / motorista', ''], ['Recebido por (nome, data e hora)', '']].forEach(([r, nome], k) => {
      const x = M + k * (sw + 4);
      ctx.fillStyle = '#000'; ctx.fillRect(mm(x), mm(y + 14), mm(sw), mm(0.25));
      f('400', 2.7); ctx.fillText(r, mm(x), mm(y + 18)); if (nome) { f('400', 3); ctx.fillText(cortar(nome, sw), mm(x), mm(y + 12)); }
    });
    paginas.forEach((pc, i) => {
      const cx = pc.getContext('2d'); cx.font = '400 ' + mm(2.4) + 'px "DM Sans", Arial, sans-serif'; cx.fillStyle = '#555';
      cx.fillText('Romaneio ' + t.numero + ' · gerado em ' + S.fmtData(new Date()) + ' ' + S.fmtHora(new Date()) + ' · página ' + (i + 1) + ' de ' + paginas.length, mm(M), mm(H - M + 2));
    });
    return paginas;
  }
  async function romaneioPdf(t, botao) {
    if (botao) { botao.disabled = true; botao.textContent = 'Gerando…'; }
    const pags = romaneioCanvas(t);
    const bytes = Pdf.gerar(pags, pags.map((_, i) => ({ img: i, wMm: 210, hMm: 297 })), 0.9);
    const r = await salvarArquivo('romaneio-' + nomeArquivo(t.numero + '-' + t.destino) + '.pdf', bytes);
    if (botao) atualizar();
    if (r === 'ok') toast('Romaneio salvo em PDF.'); else if (r === 'recusado') toast('PDF não salvo.');
  }
  function viewTransf(id) {
    const t = S.transferencia(id);
    if (!t) { setTimeout(() => ir('#/transf'), 0); return { html: '', semNav: true }; }
    const st = STATUS_T[t.status] || ['', ''];
    const d = new Date(t.criadoEm);
    const emConf = t.status === 'enviada' && conferindo === t.id;
    const total = t.itens.reduce((s2, i) => s2 + qtdItem(i), 0);
    const porcoes = t.itens.reduce((s2, i) => s2 + (i.tipo === 'etiqueta' ? qtdItem(i) * (i.porcoesPorEtq || 0) : 0), 0);
    let html = '<header class="hdr sub"><a class="voltar" href="#/transf" aria-label="Voltar">' + I.voltar + '</a><h1>' + esc(t.destino) + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="card linha"><span class="tx"><span class="t1">' + esc(t.numero) + ' · ' + st[0] + '</span><span class="t2">' + (t.origem ? '<b>' + esc(t.origem) + '</b>' + (t.origemCnpj ? ' (' + esc(t.origemCnpj) + ')' : '') + ' → <b>' + esc(t.destino) + '</b>' + (t.destinoCnpj ? ' (' + esc(t.destinoCnpj) + ')' : '') + '<br>' : '') + S.fmtData(d) + ' ' + S.fmtHora(d) + ' · separado por ' + esc(t.criadoPor || '—') +
      (t.enviadaEm ? ' · enviado ' + S.fmtHora(new Date(t.enviadaEm)) : '') + (t.recebidaEm ? ' · recebido por ' + esc(t.recebidoPor || '') + ' ' + S.fmtData(new Date(t.recebidaEm), true) : '') + '</span></span></div>' +
      '<div class="grid3"><div class="stat"><b>' + t.itens.length + '</b><span>itens</span></div><div class="stat"><b>' + total + '</b><span>volumes</span></div><div class="stat"><b>' + porcoes + '</b><span>porções</span></div></div>';
    const podeLer = t.status === 'separando' || emConf;
    if (t.pedido && t.pedido.length) {
      const bip = (p) => p.produtoId ? t.itens.filter((i) => i.produtoId === p.produtoId).reduce((s2, i) => s2 + qtdItem(i), 0) : null;
      const titulo = t.nf ? 'Nota fiscal ' + esc(t.nf.numero) + (t.nf.serie ? '/' + esc(t.nf.serie) : '') : t.origemLista ? 'Lista colada' : 'Pedido da loja';
      html += '<details class="card" style="padding:10px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">' + titulo + ' (' + plural(t.pedido.length, 'item', 'itens') + ')</summary><ul style="margin:8px 0 0;padding-left:18px;line-height:1.6">' +
        t.pedido.map((p) => { const b = bip(p); return '<li>' + esc(p.nome) + ': <b>' + fmtQ(p.qtd, p.unidade) + '</b>' + (t.status === 'separando' && b != null ? ' <span class="dica">· bipado ' + b + '</span>' + (b > 0 ? ' ✓' : '') : '') + (p.produtoId ? '' : ' <span class="dica">(sem produto vinculado)</span>') + '</li>'; }).join('') + '</ul>' +
        (t.status === 'separando' ? '<button class="btn sec2 peq" data-a="usarLista" style="margin-top:8px">Usar esta lista como enviado (sem bipar)</button>' : '') + '</details>';
      if (t.status === 'separando') { // separar item a item, sem bipar: ✓ separado, ✗ não vai, tocar no nome = quantidade
        const sx = t.sepX || {};
        html += '<div class="sec-t" style="padding:8px 0 0"><h2>Separar sem bipar</h2><span class="dica">' + t.pedido.filter((p, k) => sx[k] || sepQtd(t, p, k) >= (Number(p.qtd) || 0)).length + ' de ' + t.pedido.length + '</span></div><div class="lst">' +
          t.pedido.map((p, k) => { const q = Number(p.qtd) || 0, sq = sepQtd(t, p, k), x = !!sx[k], okk = !x && sq >= q && q > 0;
            const cor = x ? '#B3261E' : okk ? 'var(--green)' : sq > 0 ? 'var(--a)' : 'var(--line)';
            return '<div class="card linha" style="padding:8px 8px 8px 12px;border-left:4px solid ' + cor + '"><span class="tx" data-a="sepQtd" data-k="' + k + '" role="button" tabindex="0" style="cursor:pointer"><span class="t1">' + esc(p.nome) + '</span><span class="t2">Pedido: ' + fmtQ(p.qtd, p.unidade) +
              (x ? ' · <b style="color:#B3261E">não vai</b>' : sq > 0 ? ' · <b style="color:' + cor + '">separado ' + S.fmtNum(sq) + (okk ? '' : ' de ' + S.fmtNum(q)) + '</b>' : '') + '</span></span>' +
              '<div class="marcas"><button class="marca ok" data-a="sepOk" data-k="' + k + '" aria-pressed="' + okk + '" aria-label="Separado: ' + esc(p.nome) + '">✓</button><button class="marca x" data-a="sepX" data-k="' + k + '" aria-pressed="' + x + '" aria-label="Não vai: ' + esc(p.nome) + '">✗</button></div></div>'; }).join('') + '</div>';
      }
    }
    if (t.status === 'separando') html += '<button class="btn sec2" data-a="sepAdd">+ Adicionar produto sem bipar</button>';
    if (emConf) {
      const mc = t.marcas || {}, feitos = t.itens.filter((i) => mc[i.chave]).length;
      html += '<div class="aviso info"><b>Conferindo o recebimento.</b> Marque <b>✓</b> no que chegou e <b>✗</b> no que não chegou. Toque no nome para ajustar a quantidade. ' + feitos + ' de ' + t.itens.length + ' marcados.</div>' +
        '<button class="btn sec2" data-a="todosOk">✓ Marcar todos como recebidos</button>' +
        '<details class="card" style="padding:8px 12px"><summary style="cursor:pointer;font-size:14px;font-weight:600;min-height:28px">Prefere bipar? Ler com a câmera ou leitor</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">' +
        '<button class="btn sec2 peq" data-a="camera">' + I.camera + 'Ler com a câmera</button>' +
        '<div style="display:flex;gap:8px"><input id="t-cod" class="inp" autocomplete="off" placeholder="Código ou leitor USB/Bluetooth" aria-label="Código"><button class="btn sec2 peq" style="width:auto;padding:0 16px;flex:none" data-a="digitado">OK</button></div></div></details>';
    } else if (podeLer) {
      html += '<div class="aviso ok"><b>Separando.</b> Leia cada etiqueta e cada insumo que vai na transferência.</div>' +
        '<button class="btn" data-a="camera">' + I.camera + 'Ler com a câmera</button>' +
        '<div style="display:flex;gap:8px"><input id="t-cod" class="inp" autocomplete="off" inputmode="text" placeholder="Digite o código ou use o leitor USB/Bluetooth" aria-label="Código"><button class="btn sec2 peq" style="width:auto;padding:0 16px;flex:none" data-a="digitado">OK</button></div>';
    }
    // lista de itens
    const rec = t.recebidos || {};
    const mostraConf = emConf || t.status === 'recebida' || t.status === 'divergente';
    html += '<div class="sec-t" style="padding:8px 0 0"><h2>' + (mostraConf ? 'Enviado × recebido' : 'Itens') + '</h2></div><div class="lst">';
    if (!t.itens.length) html += '<div class="vazio">Nenhum item lido ainda.</div>';
    const mc = t.marcas || {};
    t.itens.slice().reverse().forEach((i) => {
      const n = qtdItem(i), rcv = rec[i.chave] || 0, mk = mc[i.chave];
      const marcado = mk || rcv > 0;
      const cor = !mostraConf ? '' : !marcado ? 'var(--line)' : rcv === n ? 'var(--green)' : rcv < n ? '#B3261E' : 'var(--a)';
      const qtxt = mostraConf ? (mk === 'x' ? 'não chegou' : marcado ? (rcv === n ? unItem(i, n) : S.fmtNum(rcv) + ' de ' + S.fmtNum(n)) : unItem(i, n)) : unItem(i, n);
      const nome = '<span class="tx"' + (emConf ? ' data-a="ajQtd" data-k="' + esc(i.chave) + '" role="button" tabindex="0" style="cursor:pointer"' : '') + '><span class="t1">' + esc(i.produtoNome) + '</span><span class="t2">' + esc(descrItem(i)) + (mostraConf ? ' · <b style="color:' + (cor === 'var(--line)' ? 'inherit' : cor) + '">' + esc(qtxt) + '</b>' : '') + '</span></span>';
      html += '<div class="card linha" style="padding:10px 10px 10px 14px' + (cor ? ';border-left:4px solid ' + cor : '') + '">' + nome +
        (t.status === 'separando'
          ? '<div class="step"><button data-a="qtd" data-k="' + esc(i.chave) + '" data-d="-1" aria-label="Menos um">−</button><span class="v" style="min-width:34px">' + n + '</span><button data-a="qtd" data-k="' + esc(i.chave) + '" data-d="1" aria-label="Mais um">+</button></div>'
          : emConf
            ? '<div class="marcas"><button class="marca ok" data-a="marca" data-k="' + esc(i.chave) + '" data-v="ok" aria-pressed="' + (marcado && rcv >= n && mk !== 'x') + '" aria-label="Chegou: ' + esc(i.produtoNome) + '">✓</button><button class="marca x" data-a="marca" data-k="' + esc(i.chave) + '" data-v="x" aria-pressed="' + (mk === 'x') + '" aria-label="Não chegou: ' + esc(i.produtoNome) + '">✗</button></div>'
            : mostraConf ? '<b style="font-size:20px;color:' + cor + '" aria-label="' + (mk === 'x' || rcv === 0 ? 'não chegou' : rcv === n ? 'chegou' : 'chegou em parte') + '">' + (mk === 'x' || rcv === 0 ? '✗' : rcv === n ? '✓' : '≈') + '</b>'
            : '<b style="white-space:nowrap">' + unItem(i, n) + '</b>') + '</div>';
    });
    html += '</div>';
    if (mostraConf && (t.extras || []).length) {
      html += '<div class="sec-t" style="padding:8px 0 0"><h2>Chegou sem estar na lista</h2></div><div class="lst">' + t.extras.map((i) =>
        '<div class="card linha" style="border-left:4px solid var(--a)"><span class="tx"><span class="t1">' + esc(i.produtoNome) + '</span><span class="t2">' + esc(descrItem(i)) + '</span></span><b>' + i.qtd + '</b></div>').join('') + '</div>';
    }
    if (t.status !== 'separando') html += estqHtml(t) + nfeBlocoHtml(t);
    // ações por situação
    if (t.status === 'separando') {
      html += '</div><div class="rodape-fixo"><button class="btn" data-a="enviar"' + (t.itens.length ? '' : ' disabled') + '>Finalizar separação e enviar</button>' +
        '<button class="lnk" data-a="conferirItens"' + (t.itens.length ? '' : ' disabled') + '>Conferir itens nas duas lojas</button><button class="lnk" data-a="planilha">Baixar planilha</button>' + (S.ehAdmin || !t.itens.length ? '<button class="lnk perigo" data-a="excluir">Excluir transferência</button>' : '') + '</div>';
    } else if (t.status === 'enviada' && !emConf) {
      html += '<button class="btn" data-a="conferir">✓ Conferir recebimento</button><button class="btn sec2" data-a="romaneio">' + I.pdf + 'Romaneio de entrega (PDF)</button><button class="btn wpp" data-a="wpp">' + I.wpp + 'Enviar pelo WhatsApp</button><button class="btn sec2" data-a="planilha">' + I.share + 'Baixar planilha</button>' +
        '<button class="btn sec2" data-a="reabrir">Editar itens enviados</button></div>';
    } else if (emConf) {
      html += '</div><div class="rodape-fixo"><button class="btn" data-a="concluir">Concluir recebimento</button><button class="lnk" data-a="pausar">Continuar depois</button></div>';
    } else {
      html += '<button class="btn sec2" data-a="romaneio">' + I.pdf + 'Romaneio de entrega (PDF)</button><button class="btn wpp" data-a="wpp">' + I.wpp + 'Enviar pelo WhatsApp</button><button class="btn sec2" data-a="planilha">' + I.share + 'Baixar planilha</button><button class="btn sec2" data-a="editarConf">Editar conferência</button></div>';
    }
    const ler = (txt) => (emConf ? lerNaConferencia(t, txt) : lerNaSeparacao(t, txt));
    return { html, semNav: true, acoes: {
      camera: () => Leitor.abrir(emConf ? 'Conferir recebimento' : 'Separar para ' + t.destino, ler),
      digitado: async () => {
        const el = $('#t-cod'), v = el.value.trim(); if (!v) return;
        el.value = '';
        const res = await ler(v);
        Leitor.bip(!(res && res.erro));
        toast(res && res.erro ? res.erro : '✓ ' + ((res && res.ok) || v));
        const el2 = $('#t-cod'); if (el2) el2.focus();
      },
      enter: (el) => { if (el.id === 't-cod') acoes.digitado(); },
      qtd: (b) => {
        const it = t.itens.find((x) => x.chave === b.dataset.k); if (!it) return;
        it.qtd = Math.max(0, it.qtd + Number(b.dataset.d));
        if (!it.qtd) t.itens = t.itens.filter((x) => x !== it);
        S.salvarTransf(t); atualizar();
      },
      conferirItens: () => conferirItensTransf(t, null),
      enviar: () => { const ps = S.previaTransfEstoque(t.origem, t.destino, t.itens.map((i) => Object.assign(linhaEstq(i, qtdItem(i)), {})), t.vinculos); if (ps.some((p) => (!p.semOrigem && !p.orig) || (!p.semDestino && !p.dest && (p.sugDest || []).some((x) => x.forte)) || p.unidadeDiferente)) conferirItensTransf(t, () => acoes.enviar2()); else acoes.enviar2(); },
      enviar2: () => modal('<h3>Finalizar e enviar?</h3><p>' + plural(t.itens.length, 'item', 'itens') + ', ' + total + ' volumes para <b>' + esc(t.destino) + '</b>. Depois disso, a lista só muda pela conferência no destino.</p>' +
        '<button class="btn" data-m="sim">Enviar</button><button class="btn wpp" data-m="wpp">' + I.wpp + 'Enviar e avisar no WhatsApp</button><button class="btn sec2" data-m="plan">Enviar e baixar planilha</button><button class="lnk" data-m="nao">Voltar</button>', {
        wpp: () => { t.status = 'enviada'; t.enviadaEm = new Date().toISOString(); t.enviadoPor = S.perfil ? S.perfil.nome : ''; estqSaida(t); S.salvarTransf(t); reqAtendida(t); fecharModal(); atualizar(); enviarWhatsApp('transferencia-' + t.numero + '-' + nomeArquivo(t.destino) + '.csv', planilhaTransf(t), textoTransf(t)); },
        sim: () => { t.status = 'enviada'; t.enviadaEm = new Date().toISOString(); t.enviadoPor = S.perfil ? S.perfil.nome : ''; estqSaida(t); S.salvarTransf(t); reqAtendida(t); fecharModal(); toast('Transferência enviada para ' + t.destino + '.'); atualizar(); },
        plan: () => { t.status = 'enviada'; t.enviadaEm = new Date().toISOString(); t.enviadoPor = S.perfil ? S.perfil.nome : ''; estqSaida(t); S.salvarTransf(t); reqAtendida(t); fecharModal(); baixarPlanilhaTransf(t); atualizar(); },
        nao: fecharModal }),
      planilha: () => baixarPlanilhaTransf(t),
      romaneio: (b) => romaneioPdf(t, b),
      ...acoesNfe(t),
      sepOk: (b) => { const k = Number(b.dataset.k), p = t.pedido[k], q = Number(p.qtd) || 0; t.sepX = t.sepX || {}; delete t.sepX[k];
        if (sepQtd(t, p, k) >= q && q > 0) setSepQ(t, p, k, 0); else setSepQ(t, p, k, Math.max(0, q - bipOutros(t, p, k)));
        S.salvarTransf(t); atualizar(); },
      sepX: (b) => { const k = Number(b.dataset.k); t.sepX = t.sepX || {}; if (t.sepX[k]) delete t.sepX[k]; else { t.sepX[k] = true; setSepQ(t, t.pedido[k], k, 0); } S.salvarTransf(t); atualizar(); },
      sepQtd: (el) => { const k = Number(el.dataset.k), p = t.pedido[k], bo = bipOutros(t, p, k);
        pedirQtd(p.nome, 'Pedido: ' + esc(fmtQ(p.qtd, p.unidade)) + (bo ? ' · já bipado ' + S.fmtNum(bo) : '') + '. Quanto vai?', sepQtd(t, p, k) || Number(p.qtd) || 0, /kg|^l$|lt/i.test(p.unidade || '') ? 0.5 : 1,
          (v) => { t.sepX = t.sepX || {}; if (v > 0) delete t.sepX[k]; else t.sepX[k] = true; setSepQ(t, p, k, Math.max(0, v - bo)); S.salvarTransf(t); atualizar(); }); },
      sepAdd: () => escolherProdutoSep(t),
      usarLista: () => modal('<h3>Usar a lista como enviado?</h3><p>Os ' + plural(t.pedido.length, 'item', 'itens') + ' da lista entram como enviados, com as quantidades dela. Itens já bipados continuam.</p><button class="btn" data-m="sim">Usar a lista</button><button class="lnk" data-m="nao">Cancelar</button>', {
        sim: () => {
          t.pedido.forEach((p, k) => {
            const chave = 'Q:' + (p.produtoId || S.norm(p.nome)) + ':' + k;
            if (t.itens.some((i) => i.chave === chave)) return;
            t.itens.push({ chave, tipo: 'lista', produtoId: p.produtoId || '', produtoNome: p.nome, qtd: Number(p.qtd) || 0, unidade: p.unidade || 'un', codigo: p.codigo || '', lidoEm: new Date().toISOString() });
          });
          S.salvarTransf(t); fecharModal(); atualizar(); toast('Lista usada como enviado.');
        }, nao: fecharModal }),
      wpp: () => enviarWhatsApp('transferencia-' + t.numero + '-' + nomeArquivo(t.destino) + '.csv', planilhaTransf(t), textoTransf(t)),
      excluir: () => modal('<h3>Excluir ' + esc(t.numero) + '?</h3><p>A lista de itens desta transferência será apagada.</p><button class="btn perigo" data-m="sim">Excluir</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
        sim: () => { estqDesfazer(t, 'destino', 'Excluída: transferência'); estqDesfazer(t, 'origem', 'Excluída: transferência'); S.excluirTransf(t.id); fecharModal(); toast('Transferência excluída.'); ir('#/transf'); }, nao: fecharModal }),
      reabrir: () => { estqDesfazer(t, 'origem', 'Reaberta: transferência'); t.status = 'separando'; delete t.enviadaEm; S.salvarTransf(t); atualizar(); },
      conferir: () => { conferindo = t.id; if (!t.confIniciadaEm) { t.confIniciadaEm = new Date().toISOString(); S.salvarTransf(t); } atualizar(); },
      marca: (b) => {
        const k = b.dataset.k, it = t.itens.find((x) => x.chave === k); if (!it) return;
        t.marcas = t.marcas || {}; t.recebidos = t.recebidos || {};
        const atual = t.marcas[k];
        if (b.dataset.v === 'ok') {
          if (atual === 'ok' && (t.recebidos[k] || 0) >= qtdItem(it)) { delete t.marcas[k]; t.recebidos[k] = 0; }
          else { t.marcas[k] = 'ok'; t.recebidos[k] = qtdItem(it); }
        } else {
          if (atual === 'x') delete t.marcas[k]; else t.marcas[k] = 'x';
          t.recebidos[k] = 0;
        }
        S.salvarTransf(t); atualizar();
      },
      todosOk: () => {
        t.marcas = t.marcas || {}; t.recebidos = t.recebidos || {};
        t.itens.forEach((i) => { if (t.marcas[i.chave] !== 'x') { t.marcas[i.chave] = 'ok'; t.recebidos[i.chave] = qtdItem(i); } });
        S.salvarTransf(t); atualizar(); toast('Todos marcados como recebidos. Desmarque o que não chegou.');
      },
      ajQtd: (el) => {
        const k = el.dataset.k, it = t.itens.find((x) => x.chave === k); if (!it) return;
        let v = (t.recebidos || {})[k] || 0;
        const passo = it.tipo === 'lista' && /kg|l$/i.test(it.unidade || '') ? 0.5 : 1;
        const tela = () => modal('<h3>' + esc(it.produtoNome) + '</h3><p class="dica" style="margin:0">Foram enviados ' + esc(unItem(it, qtdItem(it))) + '. Quanto chegou?</p>' +
          '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Chegou</span></span><div class="step"><button data-m="menos" aria-label="Menos">−</button><input id="aj-v" class="v" inputmode="decimal" value="' + esc(String(v).replace('.', ',')) + '" style="width:64px;border:1.5px solid var(--line);border-radius:10px;height:40px;background:var(--card);text-align:center;font:inherit;font-weight:700"><button data-m="mais" aria-label="Mais">+</button></div></div>' +
          '<button class="btn" data-m="ok">Salvar</button><button class="lnk" data-m="nao">Cancelar</button>', {
          menos: (b2, m) => { v = Math.max(0, (Number($('#aj-v', m).value.replace(',', '.')) || 0) - passo); tela(); },
          mais: (b2, m) => { v = (Number($('#aj-v', m).value.replace(',', '.')) || 0) + passo; tela(); },
          ok: (b2, m) => {
            v = Math.max(0, Number($('#aj-v', m).value.replace(',', '.')) || 0);
            t.marcas = t.marcas || {}; t.recebidos = t.recebidos || {};
            t.recebidos[k] = v; t.marcas[k] = v === 0 ? 'x' : 'ok';
            S.salvarTransf(t); fecharModal(); atualizar();
          },
          nao: fecharModal
        });
        tela();
      },
      editarConf: () => { estqDesfazer(t, 'destino', 'Conferência reaberta: transferência'); t.status = 'enviada'; delete t.recebidaEm; S.salvarTransf(t); conferindo = t.id; atualizar(); toast('Conferência aberta para editar.'); },
      pausar: () => { conferindo = null; atualizar(); },
      concluir: () => {
        const rc = t.recebidos || {}, mcs = t.marcas || {};
        const semMarca = t.itens.filter((i) => !mcs[i.chave] && !(rc[i.chave] > 0));
        if (semMarca.length && !t._avisouSemMarca) {
          t._avisouSemMarca = true;
          modal('<h3>' + plural(semMarca.length, 'item sem marcação', 'itens sem marcação') + '</h3><p>' + semMarca.slice(0, 8).map((i) => esc(i.produtoNome)).join(', ') + (semMarca.length > 8 ? '…' : '') + '</p><p>Eles vão contar como <b>não chegaram</b>.</p><button class="btn" data-m="sim">Concluir assim</button><button class="lnk" data-m="nao">Voltar e marcar</button>', {
            sim: () => { fecharModal(); acoes.concluir(); }, nao: () => { delete t._avisouSemMarca; fecharModal(); } });
          return;
        }
        delete t._avisouSemMarca;
        const faltam = t.itens.filter((i) => (rc[i.chave] || 0) < qtdItem(i)), sobram = t.itens.filter((i) => (rc[i.chave] || 0) > qtdItem(i));
        const extras = t.extras || [];
        const ok = !faltam.length && !sobram.length && !extras.length;
        modal('<h3>' + (ok ? 'Tudo conferido' : 'Recebimento com diferença') + '</h3>' +
          (ok ? '<p>Chegou tudo o que foi enviado.</p>' :
            (faltam.length ? '<p><b>Faltando:</b><br>' + faltam.map((i) => esc(i.produtoNome) + ' (' + (rc[i.chave] || 0) + ' de ' + qtdItem(i) + ')').join('<br>') + '</p>' : '') +
            (sobram.length ? '<p><b>A mais:</b><br>' + sobram.map((i) => esc(i.produtoNome) + ' (' + rc[i.chave] + ' de ' + qtdItem(i) + ')').join('<br>') + '</p>' : '') +
            (extras.length ? '<p><b>Fora da lista:</b><br>' + extras.map((i) => esc(i.produtoNome) + ' (' + i.qtd + ')').join('<br>') + '</p>' : '')) +
          '<button class="btn" data-m="sim">Concluir recebimento</button><button class="lnk" data-m="nao">Continuar conferindo</button>', {
          sim: () => { t.status = ok ? 'recebida' : 'divergente'; t.recebidaEm = new Date().toISOString(); t.recebidoPor = S.perfil ? S.perfil.nome : ''; estqEntrada(t); S.salvarTransf(t); conferindo = null; fecharModal(); toast(ok ? 'Recebimento conferido.' : 'Recebimento registrado com diferença.'); atualizar(); },
          nao: fecharModal });
      }
    }, depois: () => { const el = $('#t-cod'); if (el && !ehCelular()) el.focus(); } };
  }


  // ================= REQUISIÇÃO DE ESTOQUE (Saipos) =================
  // O robô do Google lê a posição de estoque e o estoque mínimo de cada loja na Saipos e grava no Firebase.
  const nomeLoja = (id) => (S.config().saipos.lojas || {})[id] || 'Loja ' + id;
  const unSaipos = (u) => String(u || '').toUpperCase();
  function arredondar(q, u) {
    const un = unSaipos(u);
    if (un === 'KG' || un === 'L' || un === 'LT') return Math.ceil(q * 10 - 1e-9) / 10;
    if (un === 'G' || un === 'ML') return Math.ceil(q - 1e-9);
    return Math.ceil(q - 1e-9);
  }
  // Itens abaixo do mínimo (alvo = mínimo × fator). Devolve [{id, nome, grupo, unidade, atual, minimo, sugerido}]
  function faltasDaLoja(doc) {
    const fator = Number(S.config().saipos.fator) || 1;
    return (doc.itens || []).filter((i) => i.controla !== false && Number(i.minimo) > 0 && Number(i.atual) < Number(i.minimo) * fator + 1e-9)
      .map((i) => Object.assign({}, i, { sugerido: Math.max(0, arredondar(Number(i.minimo) * fator - Math.max(0, Number(i.atual) || 0), i.unidade)) }))
      .filter((i) => i.sugerido > 0)
      .sort((a, b) => String(a.grupo || '').localeCompare(String(b.grupo || ''), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  }
  const fmtQ = (q, u) => S.fmtNum(Number(q) || 0) + ' ' + String(u || '').toLowerCase();
  const STATUS_R = { aberta: ['Aberta', 'a'], separando: ['Em separação', 'c'], atendida: ['Atendida', 'r'] };
  function textoReq(r) {
    let x = 'Requisição ' + r.numero + ' — ' + r.lojaNome + '\n' + S.fmtData(new Date(r.criadoEm)) + ' ' + S.fmtHora(new Date(r.criadoEm)) + (r.criadoPor ? ' · ' + r.criadoPor : '') + '\n\n';
    r.itens.forEach((i) => { x += '• ' + i.nome + ': ' + fmtQ(i.qtd, i.unidade) + ' (tem ' + fmtQ(i.atual, i.unidade) + ', mínimo ' + fmtQ(i.minimo, i.unidade) + ')\n'; });
    return x;
  }
  function planilhaReq(r) {
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const n = (v) => String(Number(v) || 0).replace('.', ',');
    const cab = ['Requisição', 'Data', 'Loja', 'Situação', 'Grupo', 'Item', 'Unidade', 'Estoque atual', 'Estoque mínimo', 'Quantidade pedida'];
    const d = new Date(r.criadoEm);
    const rows = r.itens.map((i) => [r.numero, S.fmtData(d) + ' ' + S.fmtHora(d), r.lojaNome, STATUS_R[r.status][0], i.grupo || '', i.nome, i.unidade, n(i.atual), n(i.minimo), n(i.qtd)]);
    return '﻿' + [cab].concat(rows).map((x) => x.map(q).join(';')).join('\r\n');
  }
  const rascReq = {}; // por loja: { idItem: {qtd, fora} }
  VIEWS.req = (rt) => {
    if (!rt.arg) return viewHubReq();
    if (rt.arg === 'saipos') return viewNovaReq();
    const r = S.requisicao(rt.arg);
    return r && r.modo === 'leitura' ? viewReqLeitura(rt.arg) : viewReq(rt.arg);
  };
  function statusEstoqueHtml() {
    const st = S.estoqueStatus();
    const rel = S.estoqueRel(S.minhaLoja());
    if (!st && rel) { const d = new Date((rel.importacoes && rel.importacoes[0] && rel.importacoes[0].em) || rel.atualizadoEm); return '<div class="aviso info">Estoque montado pelo <b>relatório de movimentações da Saipos</b> · última importação em ' + S.fmtData(d) + ' às ' + S.fmtHora(d) + '. <a href="#/estoque">Atualizar</a></div>'; }
    if (!st && !S.estoqueLojas().length) return '<div class="aviso warn">Ainda não há estoque. Em <a href="#/estoque">Estoque da loja</a>, importe o relatório de movimentações da Saipos.</div>';
    if (!st) return '';
    if (!st) return '<div class="aviso warn">A ligação com a Saipos ainda não foi feita. ' + (S.ehAdmin ? 'Falta colocar o <b>token da API de Dados da Saipos</b> no robô do Google (veja Ajustes › Saipos).' : 'Peça ao administrador para ligar a Saipos.') + '</div>';
    const d = st.atualizadoEm ? new Date(st.atualizadoEm) : null;
    const velho = !d || Date.now() - d.getTime() > 3 * 3600e3;
    return '<div class="aviso ' + (st.erro || velho ? 'warn' : 'ok') + '">' + (d ? 'Estoque da Saipos atualizado em ' + S.fmtData(d) + ' às ' + S.fmtHora(d) + '.' : 'Estoque da Saipos ainda não foi lido.') +
      (st.erro ? ' Último erro: ' + esc(st.erro) : '') + '</div>';
  }
  // ===== Leitura de planilha do Excel (.xlsx) sem biblioteca: descompacta o zip e lê o XML da 1ª aba =====
  async function lerXlsx(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf);
    let eocd = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Não parece um arquivo do Excel (.xlsx).');
    const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const arqs = {};
    for (let k = 0; k < n; k++) {
      const met = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + ln));
      arqs[nome] = { met, tam, off }; p += 46 + ln + le + lc;
    }
    const ler = async (nome) => {
      const a = arqs[nome]; if (!a) return '';
      const ini = a.off + 30 + dv.getUint16(a.off + 26, true) + dv.getUint16(a.off + 28, true);
      const dados = u8.subarray(ini, ini + a.tam);
      if (a.met === 0) return new TextDecoder().decode(dados);
      if (a.met !== 8 || typeof DecompressionStream === 'undefined') throw new Error('Este celular não consegue abrir o .xlsx. Salve como CSV e tente de novo.');
      const st = new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(st).text();
    };
    const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
    const ss = Array.from(xml(await ler('xl/sharedStrings.xml')).getElementsByTagName('si')).map((si) => Array.from(si.getElementsByTagName('t')).map((t) => t.textContent).join(''));
    const aba = Object.keys(arqs).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];
    if (!aba) throw new Error('A planilha está vazia.');
    const col = (ref) => { let c = 0; for (const ch of ref.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
    return Array.from(xml(await ler(aba)).getElementsByTagName('row')).map((r) => {
      const out = [];
      Array.from(r.getElementsByTagName('c')).forEach((c) => {
        const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
        out[col(c.getAttribute('r') || 'A')] = t === 's' ? ss[Number(v && v.textContent)] || '' : t === 'inlineStr' ? Array.from(c.getElementsByTagName('t')).map((x) => x.textContent).join('') : v ? v.textContent : '';
      });
      return Array.from(out, (x) => (x == null ? '' : String(x)));
    });
  }
  const lerCsv = (txt) => { const sep = (txt.split('\n')[0].match(/;/g) || []).length >= (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    return txt.replace(/^\ufeff/, '').split(/\r?\n/).map((l) => { const o = []; let c = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }); };
  // Relatório "Movimentação de estoque" da Saipos → movimentos com sinal
  function movimentosSaipos(linhas) {
    const h = linhas.findIndex((r) => r.some((c) => /^ingrediente$/i.test(String(c).trim())) && r.some((c) => /^motivo$/i.test(String(c).trim())) && r.some((c) => /consumo/i.test(c)));
    if (h < 0) throw new Error('Não achei as colunas do relatório de movimentação (Data, Ingrediente, Motivo, QTD / Unid. consumo).');
    const cab = linhas[h].map((c) => String(c).trim().toLowerCase()), ix = (re) => cab.findIndex((c) => re.test(c));
    const cD = ix(/^data/), cI = ix(/^ingrediente/), cG = ix(/^grupo/), cM = ix(/^motivo/), cId = ix(/identifica/), cQ = ix(/consumo/), cC = ix(/^custo$/), cO = ix(/observa/);
    let de = '', ate = '';
    for (let i = 0; i < h; i++) { const r = linhas[i]; if (/^de/i.test(r[0] || '') && linhas[i + 1]) { de = linhas[i + 1][0] || ''; ate = linhas[i + 1][1] || ''; } }
    const num = (t) => { const x = String(t || '').split('/')[0].trim(); return Number(x.includes(',') ? x.replace(/\./g, '').replace(',', '.') : x) || 0; };
    const data = (t) => { const m = /(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/.exec(String(t || '')); return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).toISOString() : ''; };
    const movs = [];
    linhas.slice(h + 1).forEach((r) => {
      const nome = String(r[cI] || '').trim(), em = data(r[cD]); if (!nome || !em) return;
      const motivo = String(r[cM] || '').trim(), q = num(r[cQ]), custo = Number(String(r[cC] || '').replace(',', '.')) || 0;
      const entra = /^(entrada|devolu)/i.test(motivo) ? true : /^sa[ií]da/i.test(motivo) ? false : custo >= 0;
      movs.push({ em, nome, grupo: String(r[cG] || '').trim(), motivo, qtd: entra ? Math.abs(q) : -Math.abs(q), unidade: (String(r[cQ] || '').split('/')[1] || '').trim().toUpperCase(),
        custo: Math.abs(custo), ident: String(r[cId] || ''), obs: String(r[cO] || '') });
    });
    return { movs, de, ate };
  }

  // ===== Custo pela entrada de NF: a última "Entrada por NF" de cada item atualiza o custo do produto =====
  function custosDaNf(movs) {
    const ult = new Map();
    movs.forEach((m) => { if (!(m.qtd > 0) || !(m.custo > 0) || !/(nf|nota)/i.test(m.motivo)) return; const k = nomeCusto(m.nome); const a = ult.get(k); if (!a || m.em > a.em) ult.set(k, m); });
    const mud = [];
    S.produtos().forEach((p) => {
      const m = ult.get(nomeCusto(p.nome)); if (!m) return;
      const fz = p.fiscal || {}; if (fz.custoNfEm && fz.custoNfEm >= m.em) return; // já tem custo de uma NF mais nova
      const novo = Math.round(m.custo * 10000) / 10000, antes = Number(fz.custo) || 0;
      S.salvarFiscalProduto(p.id, { custo: novo, custoFonte: 'NF de entrada (Saipos)', custoEm: new Date().toISOString(), custoNfEm: m.em, custoNfObs: (m.ident || '') + (m.obs ? ' · ' + m.obs : '') });
      if (Math.abs(novo - antes) > 0.004) mud.push({ nome: p.nome, antes, novo, em: m.em, un: m.unidade });
    });
    return mud;
  }
  function mostrarCustosNf(mud) {
    const R2 = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
    modal('<h3>Custo atualizado pelas NF de entrada</h3><p>' + plural(mud.length, 'produto teve', 'produtos tiveram') + ' o custo trocado pelo da última nota de entrada do relatório:</p><div class="lst" style="max-height:50vh;overflow:auto">' +
      mud.map((x) => '<div class="card linha" style="padding:8px 12px"><span class="tx"><span class="t1">' + esc(x.nome) + '</span><span class="t2">NF de ' + S.fmtData(new Date(x.em), true) + '</span></span><span style="white-space:nowrap;text-align:right"><span class="dica">' + (x.antes ? R2(x.antes) : '—') + ' →</span><br><b style="color:' + (x.novo > x.antes ? '#B3261E' : 'var(--green)') + '">' + R2(x.novo) + (x.un ? '/' + esc(x.un.toLowerCase()) : '') + '</b></span></div>').join('') +
      '</div><button class="btn" data-m="ok">Ok</button>', { ok: fecharModal });
  }
  // ===== Estoque da loja (relatório de movimentações da Saipos + contagem) =====
  VIEWS.estoque = (rt) => {
    if (rt && rt.arg === 'contagem') return viewContagem();
    if (rt && rt.arg === 'inventario') { setTimeout(() => ir('#/inventario'), 0); return { html: '', semNav: true }; }
    if (rt && rt.arg === 'movs') return viewMovsEstoque();
    if (rt && rt.arg === 'dia') return viewEstoqueDia();
    if (rt && rt.arg === 'producao') return viewProducao();
    const loja = S.minhaLoja(), doc = S.estoqueRel(loja);
    if (ui.estBusca == null) ui.estBusca = '';
    if (ui.estFiltro == null) ui.estFiltro = '';
    const itens = (doc && doc.itens) || [];
    const b = S.norm(ui.estBusca);
    const abaixo = (i) => i.controla !== false && Number(i.minimo) > 0 && Number(i.atual) < Number(i.minimo);
    const lista = itens.filter((i) => (!b || S.norm(i.nome).includes(b) || S.norm(i.grupo).includes(b)) &&
      (ui.estFiltro === 'abaixo' ? abaixo(i) : ui.estFiltro === 'semcont' ? !i.contadoEm : ui.estFiltro === 'neg' ? Number(i.atual) < 0 : true));
    const ult = doc && doc.importacoes && doc.importacoes[0];
    const manuais = ((doc && doc.manuais) || []).filter((m) => m.em.slice(0, 10) === new Date().toISOString().slice(0, 10)).length;
    let html = '<header class="hdr"><h1><span class="sup">Entradas, saídas e ajustes</span>Estoque · ' + esc(loja) + '</h1></header><div class="sec">' +
      '<div class="grid3"><button class="btn" data-a="mov" data-v="entrada" style="padding:0 6px">+ Entrada</button><button class="btn" data-a="mov" data-v="saida" style="padding:0 6px;background:#9A3412;border-color:#9A3412">− Saída</button><button class="btn sec2" data-a="mov" data-v="ajuste" style="padding:0 6px">Ajuste</button></div>' +
      (ehDonoApp() ? '<a class="btn sec2" href="#/ajuste-lote">Ajustar vários itens (por categoria)</a>' : '') +
      '<a class="btn sec2" href="#/estoque-lojas">Estoque por loja (todas lado a lado)</a>' +
      '<a class="btn sec2" href="#/cmv">CMV por loja</a>' +
      '<a class="btn sec2" href="#/fichas">Fichas técnicas das pizzas</a>' +
      '<a class="btn sec2" href="#/inventario">' + (doc && doc.inventario && doc.inventario.base === 'produtos' ? 'Continuar inventário · ' + Object.keys(doc.inventario.contas || {}).length + ' de ' + S.produtos().length + ' contados' : 'Inventário') + '</a>' +
      (() => { const n = prodPendentes().length; return '<a class="btn sec2" href="#/estoque/producao">Conferir produção' + (n ? ' · <b style="color:var(--warn)">' + n + ' pendente' + (n > 1 ? 's' : '') + '</b>' : '') + '</a>'; })() +
      '<a class="btn sec2" href="#/estoque/dia">' + I.pdf + 'Estoque de um dia (abertura ou fechamento)</a>' +
      (S.ehAdmin ? (() => { const n = S.diferencasUnidade().length; return n ? '<a class="btn sec2" href="#/unidades-lojas"><b style="color:var(--warn)">⚠ ' + plural(n, 'item com unidade diferente', 'itens com unidade diferente') + '</b>&nbsp;entre as lojas</a>' : ''; })() : '') +
      (S.ehAdmin && S.cfgContagem().ativo ? '<a class="btn sec2" href="#/contagens">Contagem do dia' + (S.contagemDoDia(loja) ? ' · <b style="color:var(--green)">feita ✓</b>' : ' · <b style="color:var(--warn)">pendente</b>') + '</a>' : '') +
      '<a class="btn sec2" href="#/estoque/movs">Movimentações feitas no app' + (manuais ? ' · ' + manuais + ' hoje' : '') + '</a>' +
      '<label class="btn sec2" style="cursor:pointer">' + I.share + 'Importar relatório da Saipos<input type="file" id="est-arq" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" hidden></label>' +
      '<p class="dica" style="margin:0">Na Saipos: <b>Estoque › Movimentação de estoque</b>, escolha o período, <b>Todos</b> os ingredientes e motivos, e exporte em Excel. Importe sempre de onde parou — movimentos já importados são ignorados.</p>' +
      (ult ? '<div class="card linha"><span class="tx"><span class="t1">Última importação</span><span class="t2">' + esc(ult.de) + ' a ' + esc(ult.ate) + ' · ' + plural(ult.novas, 'movimento novo', 'movimentos novos') + (ult.puladas ? ' · ' + ult.puladas + ' já importados' : '') + '<br>' + S.fmtData(new Date(ult.em)) + ' ' + S.fmtHora(new Date(ult.em)) + (ult.por ? ' · ' + esc(ult.por) : '') + '</span></span></div>' : '');
    if (doc) {
      const semCont = itens.filter((i) => !i.contadoEm).length, neg = itens.filter((i) => Number(i.atual) < 0).length, abx = itens.filter(abaixo).length;
      if (semCont) html += '<div class="aviso warn"><b>' + plural(semCont, 'item ainda sem contagem', 'itens ainda sem contagem') + '.</b> O relatório só traz entradas e saídas; para o saldo ficar certo, conte o item uma vez (toque nele) e daí em diante o app soma as movimentações.</div>';
      const chip = (v, t) => '<button class="chip" data-a="estF" data-v="' + v + '" aria-pressed="' + (ui.estFiltro === v) + '" style="white-space:nowrap">' + t + '</button>';
      html += '<input class="inp" id="est-busca" placeholder="Buscar ingrediente ou grupo" value="' + esc(ui.estBusca) + '">' +
        '<div class="chips" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' + chip('', 'Todos · ' + itens.length) + chip('abaixo', 'Abaixo do mínimo · ' + abx) + chip('semcont', 'Sem contagem · ' + semCont) + (neg ? chip('neg', 'Negativos · ' + neg) : '') + '</div></div>';
      html += '<div class="sec" style="padding-top:0"><div class="lst">' + (lista.length ? lista.map((i) => {
        const at = Number(i.atual) || 0, ab = abaixo(i);
        return '<button class="lst-item" data-a="estItem" data-v="' + esc(i.id) + '" style="align-items:center"><span style="flex:1;display:flex;flex-direction:column;min-width:0;text-align:left"><span style="font-weight:600;font-size:15px">' + esc(i.nome) + '</span>' +
          '<span class="dica" style="margin:0">' + esc(i.grupo || '') + (Number(i.minimo) > 0 ? ' · mín. ' + fmtQ(i.minimo, i.unidade) : '') + (i.vendaDia ? ' · vende ~' + fmtQ(i.vendaDia, i.unidade) + '/dia' : '') + (i.contadoEm ? '' : ' · <span style="color:var(--warn)">sem contagem</span>') + (i.controla === false ? ' · não controla' : '') + '</span></span>' +
          '<b style="white-space:nowrap;color:' + (at < 0 ? '#B3261E' : ab ? 'var(--warn)' : 'inherit') + '">' + fmtQ(at, i.unidade) + '</b></button>';
      }).join('') : '<div class="vazio">Nada nesse filtro.</div>') + '</div></div>';
    } else html += '<div class="vazio">Ainda não há estoque desta loja. Importe o relatório de movimentações da Saipos ou lance uma entrada.</div></div>';
    const abrirItem = (id) => {
      const i = itens.find((x) => x.id === id); if (!i) return;
      modal('<h3>' + esc(i.nome) + '</h3><p class="dica" style="margin:0">' + esc(loja) + ' · saldo no app: <b>' + fmtQ(i.atual, i.unidade) + '</b>' + (i.contadoEm ? '<br>Contado em ' + S.fmtData(new Date(i.contadoEm)) + ' ' + S.fmtHora(new Date(i.contadoEm)) + (i.contadoPor ? ' por ' + esc(i.contadoPor) : '') : '<br>Ainda sem contagem.') + '</p>' +
        '<div class="campo"><label class="lbl" for="ei-cont">Quantidade contada agora (' + esc(String(i.unidade || '').toLowerCase()) + ')</label><input id="ei-cont" class="inp" inputmode="decimal" placeholder="Deixe vazio para não mudar"></div>' +
        '<div class="campo"><label class="lbl" for="ei-min">Estoque mínimo (' + esc(String(i.unidade || '').toLowerCase()) + ')</label><input id="ei-min" class="inp" inputmode="decimal" value="' + (Number(i.minimo) ? String(i.minimo).replace('.', ',') : '') + '"></div>' +
        (i.vendaDia ? '<p class="dica" style="margin:0">Pelo último relatório, sai em média ' + fmtQ(i.vendaDia, i.unidade) + ' por dia em vendas.</p>' : '') +
        '<label style="display:flex;gap:10px;align-items:center;font-size:15px"><input type="checkbox" id="ei-ctl"' + (i.controla === false ? '' : ' checked') + ' style="width:22px;height:22px;accent-color:var(--green)">Entra na sugestão de requisição</label>' +
        '<button class="btn" data-m="ok">Salvar</button><div class="grid2"><button class="btn sec2" data-m="ent">+ Entrada</button><button class="btn sec2" data-m="sai">− Saída</button></div><button class="btn sec2" data-m="nao">Cancelar</button>', {
        nao: fecharModal,
        ent: () => movModal('entrada', i.id),
        sai: () => movModal('saida', i.id),
        ok: (bb, m) => {
          const c = $('#ei-cont', m).value.trim(), mi = $('#ei-min', m).value.trim();
          S.ajustarItemEstoque(loja, i.id, { contado: c === '' ? null : S.num(c), minimo: mi === '' ? 0 : S.num(mi), controla: $('#ei-ctl', m).checked });
          fecharModal(); toast(c === '' ? 'Salvo.' : 'Contagem salva: ' + fmtQ(S.num(c), i.unidade) + '.'); atualizar();
        }
      });
    };
    return { html, aba: 'estoque', acoes: {
      mov: (bt) => movModal(bt.dataset.v, ''),
      estF: (bt) => { ui.estFiltro = bt.dataset.v; atualizar(); },
      estItem: (bt) => abrirItem(bt.dataset.v),
      input: (el) => { if (el.id === 'est-busca') { ui.estBusca = el.value; atualizar(); } },
      change: async (el) => {
        if (el.id !== 'est-arq' || !el.files || !el.files[0]) return;
        const f = el.files[0]; el.value = '';
        let r;
        try {
          const linhas = /\.csv$/i.test(f.name) ? lerCsv(await f.text()) : await lerXlsx(await f.arrayBuffer());
          r = movimentosSaipos(linhas);
        } catch (e) { modal('<h3>Não consegui ler o arquivo</h3><p>' + esc(e.message || String(e)) + '</p><button class="btn" data-m="ok">Fechar</button>', { ok: fecharModal }); return; }
        if (!r.movs.length) { toast('O relatório não tem movimentos.'); return; }
        // transferência "para loja destino <esta loja>" indica que o relatório é de outra loja
        const suspeito = r.movs.some((m) => /destino/i.test(m.obs) && S.norm(m.obs).includes(S.norm(loja)));
        toast('Conferindo os itens…');
        const ds = r.movs.map((m) => S.diaKey(new Date(m.em))).sort(); if (ds.length) await S.movsSaipos(loja, ds[0], ds[ds.length - 1]);
        abrirPreviaImportacao(loja, r, f.name, suspeito);
      }
    } };
  };

  // ===== Entrada / saída / ajuste manual de estoque =====
  const MOTIVOS_MOV = { entrada: ['Compra', 'Produção', 'Recebido de outra loja', 'Devolução', 'Outro'], saida: ['Perda / quebra', 'Vencido', 'Consumo interno', 'Enviado para outra loja', 'Outro'], ajuste: ['Contagem', 'Correção', 'Outro'] };
  const TIT_MOV = { entrada: 'Entrada manual', saida: 'Saída manual', ajuste: 'Ajuste de estoque', estorno: 'Estorno' };
  function movModal(tipo, itemId, v) {
    const loja = S.minhaLoja(), doc = S.estoqueRel(loja), itens = (doc && doc.itens) || [];
    v = v || { busca: '', itemId, qtd: '', motivo: MOTIVOS_MOV[tipo][0], obs: '', unidade: 'UN', grupo: '', custo: '' };
    const it = itens.find((x) => x.id === v.itemId);
    const b = S.norm(v.busca), achados = !it && b ? itens.filter((x) => S.norm(x.nome).includes(b)).slice(0, 8) : [];
    const novo = tipo === 'entrada' && !it && v.busca.trim().length >= 2 && !itens.some((x) => S.norm(x.nome) === b);
    const un = it ? String(it.unidade || '').toLowerCase() : v.unidade.toLowerCase();
    const compra = tipo === 'entrada' && v.motivo === 'Compra';
    const ler = (m) => Object.assign(v, { custo: ($('#mv-custo', m) || {}).value != null ? $('#mv-custo', m).value : v.custo, busca: ($('#mv-busca', m) || {}).value != null ? $('#mv-busca', m).value : v.busca, qtd: $('#mv-qtd', m).value, obs: $('#mv-obs', m).value, unidade: ($('#mv-un', m) || {}).value || v.unidade, grupo: ($('#mv-grupo', m) || {}).value != null ? $('#mv-grupo', m).value : v.grupo });
    modal('<h3>' + TIT_MOV[tipo] + ' · ' + esc(loja) + '</h3>' +
      (it ? '<div class="card linha"><span class="tx"><span class="t1">' + esc(it.nome) + '</span><span class="t2">Saldo no app: ' + fmtQ(it.atual, it.unidade) + '</span></span>' + (itemId ? '' : '<button class="btn sec2 peq" style="width:auto;padding:0 12px" data-m="trocar">Trocar</button>') + '</div>'
        : '<div class="campo"><label class="lbl" for="mv-busca">Item</label><input id="mv-busca" class="inp" autocomplete="off" placeholder="Digite o nome do item" value="' + esc(v.busca) + '"></div>' +
          (achados.length ? '<div class="lst">' + achados.map((x) => '<button class="lst-item" data-m="escolher" data-v="' + esc(x.id) + '" style="padding:8px 12px"><span style="flex:1;text-align:left">' + esc(x.nome) + '</span><span class="dica">' + fmtQ(x.atual, x.unidade) + '</span></button>').join('') + '</div>' : '') +
          (novo ? '<div class="aviso info" style="margin:0">Item novo: <b>' + esc(v.busca.trim().toUpperCase()) + '</b></div><div class="grid2"><div class="campo"><label class="lbl" for="mv-un">Unidade</label><select id="mv-un" class="inp">' + ['UN', 'KG', 'L', 'CX', 'PCT'].map((u) => '<option' + (u === v.unidade ? ' selected' : '') + '>' + u + '</option>').join('') + '</select></div><div class="campo"><label class="lbl" for="mv-grupo">Grupo</label><input id="mv-grupo" class="inp" value="' + esc(v.grupo) + '" placeholder="Opcional"></div></div>' : '') +
          (!achados.length && !novo && b ? '<p class="dica" style="margin:0">Nenhum item com esse nome.' + (tipo === 'entrada' ? '' : ' Para item novo, use Entrada.') + '</p>' : '')) +
      '<div class="campo"><label class="lbl" for="mv-qtd">' + (tipo === 'ajuste' ? 'Quantidade que tem agora (contada)' : 'Quantidade') + (un ? ' (' + esc(un) + ')' : '') + '</label><input id="mv-qtd" class="inp" inputmode="decimal" value="' + esc(v.qtd) + '"' + (it ? ' autofocus' : '') + '></div>' +
      '<div class="campo"><span class="lbl">Motivo</span><div class="chips">' + MOTIVOS_MOV[tipo].map((x) => '<button class="chip" data-m="motivo" data-v="' + esc(x) + '" aria-pressed="' + (v.motivo === x) + '">' + esc(x) + '</button>').join('') + '</div></div>' +
      (compra ? '<div class="campo"><label class="lbl" for="mv-custo">Valor unitário pago (R$ por ' + esc(un || 'unidade') + ')</label><input id="mv-custo" class="inp" inputmode="decimal" placeholder="0,00" value="' + esc(v.custo) + '">' + (it && Number(it.custo) > 0 ? '<span class="dica">Custo atual no app: R$ ' + Number(it.custo).toFixed(2).replace('.', ',') + (it.ultimaCompra ? ' · última compra R$ ' + Number(it.ultimaCompra.valor).toFixed(2).replace('.', ',') : '') + '</span>' : '') + '</div>' : '') +
      '<div class="campo"><label class="lbl" for="mv-obs">Observação</label><input id="mv-obs" class="inp" maxlength="120" value="' + esc(v.obs) + '" placeholder="Opcional (ex.: nº da nota, quem levou)"></div>' +
      '<div class="msg-erro" id="mv-err" hidden></div>' +
      '<button class="btn" data-m="ok"' + (tipo === 'saida' ? ' style="background:#9A3412;border-color:#9A3412"' : '') + '>Lançar ' + (tipo === 'entrada' ? 'entrada' : tipo === 'saida' ? 'saída' : 'ajuste') + '</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      input: (el, m) => { if (el.id === 'mv-busca') { ler(m); const pos = el.selectionStart; movModal(tipo, itemId, v); const n = $('#mv-busca'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } } },
      escolher: (bb, m) => { ler(m); v.itemId = bb.dataset.v; movModal(tipo, itemId, v); },
      trocar: (bb, m) => { ler(m); v.itemId = ''; movModal(tipo, itemId, v); },
      motivo: (bb, m) => { ler(m); v.motivo = bb.dataset.v; movModal(tipo, itemId, v); },
      ok: (bb, m) => {
        ler(m);
        const q = S.num(v.qtd), vu = S.num(v.custo);
        if (compra && !(vu > 0)) { const e = $('#mv-err', m); e.textContent = 'Informe o valor unitário que foi pago na compra.'; e.hidden = false; const c0 = $('#mv-custo', m); if (c0) c0.focus(); return; }
        const r = S.movimentarEstoque(loja, { itemId: v.itemId, nome: it ? '' : v.busca, grupo: v.grupo, unidade: v.unidade, tipo, qtd: v.qtd === '' ? NaN : q, motivo: v.motivo, obs: v.obs.trim(), custo: compra ? vu : 0 });
        if (!r.ok) { const e = $('#mv-err', m); e.textContent = r.erro; e.hidden = false; return; }
        fecharModal();
        toast(TIT_MOV[tipo] + ': ' + r.item.nome + ' ' + (r.delta >= 0 ? '+' : '−') + fmtQ(Math.abs(r.delta), r.item.unidade) + ' · saldo ' + fmtQ(r.item.atual, r.item.unidade) + '.');
        atualizar();
      }
    });
  }
  // ===== Relatório: estoque de um dia específico (abertura = antes de abastecer e vender; fechamento = fim do dia) =====
  function viewEstoqueDia() {
    const loja = S.minhaLoja(), hoje = S.diaKey(new Date());
    if (!ui.edDia) ui.edDia = hoje;
    if (!ui.edMom) ui.edMom = 'abertura';
    if (ui.edCat == null) ui.edCat = '';
    if (ui.edBusca == null) ui.edBusca = '';
    const r = S.estoqueNoDia(loja, ui.edDia, ui.edMom);
    const hdr = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Estoque do dia · ' + esc(loja) + '</h1></header>';
    if (!r) return { html: hdr + '<div class="sec"><div class="vazio">Esta loja ainda não tem estoque. Importe o relatório de movimentações da Saipos na tela de Estoque.</div></div>', semNav: true };
    const R = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const cats = Array.from(new Set(r.itens.map((i) => i.grupo))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    if (ui.edCat && !cats.includes(ui.edCat)) ui.edCat = '';
    const b = S.norm(ui.edBusca);
    const vis = r.itens.filter((i) => (!ui.edCat || i.grupo === ui.edCat) && (!b || S.norm(i.nome).includes(b)));
    const valorVis = Math.round(vis.reduce((a, i) => a + (i.qtd > 0 ? i.valor : 0), 0) * 100) / 100, neg = vis.filter((i) => i.qtd < 0).length;
    const dd = S.deKey(ui.edDia), quando = (r.momento === 'abertura' ? 'Abertura de ' : 'Fechamento de ') + S.fmtData(dd);
    let html = hdr + '<div class="sec">' +
      '<div class="campo"><label class="lbl" for="ed-dia">Dia</label><input id="ed-dia" type="date" class="inp" value="' + ui.edDia + '" max="' + hoje + '"></div>' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Momento"><button data-a="edMom" data-v="abertura" aria-pressed="' + (ui.edMom === 'abertura') + '">Abertura (manhã)</button><button data-a="edMom" data-v="fechamento" aria-pressed="' + (ui.edMom === 'fechamento') + '">Fechamento (noite)</button></div>' +
      '<p class="dica" style="margin:0">' + (r.momento === 'abertura' ? '<b>Abertura</b>: como estava no começo do dia, antes de abastecer e vender.' : '<b>Fechamento</b>: como ficou no fim do dia, depois das vendas e entradas.') + '</p>' +
      (r.semHistorico ? '<div class="aviso warn">O histórico desta loja começa em ' + (r.histDe ? S.fmtData(S.deKey(r.histDe)) : '— (nenhum relatório importado com histórico)') + '. Para ver dias antes disso, importe na tela de Estoque o relatório de movimentações da Saipos que cobre o período desde ' + S.fmtData(dd) + '.</div>' : '') +
      (r.depoisDoSaipos ? '<div class="aviso info">As vendas e entradas da Saipos estão importadas até ' + S.fmtData(S.deKey(r.saiposAte)) + '. Para este dia ficar completo, importe o relatório mais novo.</div>' : '') +
      '<div class="grid2"><div class="stat ok"><b>' + R(valorVis) + '</b><span>valor em estoque' + (ui.edCat || b ? ' (filtro)' : '') + '</span></div><div class="stat"><b' + (neg ? ' style="color:#B3261E"' : '') + '>' + vis.length + '</b><span>itens' + (neg ? ' · ' + neg + ' negativos' : '') + '</span></div></div>' +
      '<div class="grid2"><div class="campo"><label class="lbl" for="ed-cat">Categoria</label><select id="ed-cat" class="inp"><option value="">Todas</option>' + cats.map((c) => '<option' + (ui.edCat === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></div>' +
      '<div class="campo"><label class="lbl" for="ed-busca">Item</label><input id="ed-busca" class="inp" type="search" placeholder="Buscar item" value="' + esc(ui.edBusca) + '" autocomplete="off"></div></div>' +
      (vis.length ? '<button class="btn sec2 peq" data-a="edPlan">' + I.pdf + 'Baixar planilha · ' + esc(quando) + '</button>' : '') + '</div><div class="sec" style="padding-top:0"><div class="lst">';
    let cat = null;
    vis.forEach((i) => {
      if (i.grupo !== cat) { cat = i.grupo; html += '<div class="dica" style="margin:8px 0 0;font-weight:700">' + esc(cat) + '</div>'; }
      const mudou = Math.abs(i.qtd - i.atual) > 1e-9;
      html += '<div class="card linha" style="padding:8px 12px"><span class="tx"><span class="t1">' + esc(i.nome) + '</span><span class="t2">' + (mudou ? 'hoje: ' + fmtQ(i.atual, i.unidade) : 'igual a hoje') + (i.custo ? ' · ' + R(i.valor) : '') + '</span></span>' +
        '<b style="white-space:nowrap' + (i.qtd < 0 ? ';color:#B3261E' : '') + '">' + fmtQ(i.qtd, i.unidade) + '</b></div>';
    });
    if (!vis.length) html += '<div class="vazio">Nenhum item nesse filtro.</div>';
    html += '</div></div>';
    return { html, semNav: true, acoes: {
      edMom: (bt) => { ui.edMom = bt.dataset.v; atualizar(); },
      input: (el) => { if (el.id === 'ed-busca') { ui.edBusca = el.value; atualizar(); } },
      change: (el) => { if (el.id === 'ed-dia' && el.value) { ui.edDia = el.value > hoje ? hoje : el.value; atualizar(); } if (el.id === 'ed-cat') { ui.edCat = el.value; atualizar(); } },
      edPlan: async () => {
        const q = (x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"', n = (x) => String(Number(x) || 0).replace('.', ',');
        const rows = [['Loja', 'Dia', 'Momento', 'Categoria', 'Item', 'Quantidade', 'Unidade', 'Custo unitário', 'Valor', 'Saldo hoje']].concat(vis.map((i) => [loja, S.fmtData(dd), r.momento === 'abertura' ? 'Abertura' : 'Fechamento', i.grupo, i.nome, n(i.qtd), i.unidade, n(i.custo), n(i.valor), n(i.atual)]));
        const res = await salvarArquivo('estoque-' + nomeArquivo(loja) + '-' + ui.edDia + '-' + r.momento + '.csv', '\ufeff' + rows.map((x) => x.map(q).join(';')).join('\r\n'));
        if (res === 'ok') toast('Planilha salva.');
      }
    } };
  }
  function viewMovsEstoque() {
    const loja = S.minhaLoja(), doc = S.estoqueRel(loja);
    if (ui.movData == null) ui.movData = '7';
    if (ui.movTipo == null) ui.movTipo = '';
    if (ui.movCat == null) ui.movCat = '';
    if (ui.movItem == null) ui.movItem = '';
    const porData = filtroData(ui.movData);
    // categoria do item: grupo do estoque (Saipos) ou a categoria do produto com o mesmo nome
    const itens = new Map(((doc && doc.itens) || []).map((i) => [S.norm(i.nome), i])), prods = new Map(S.produtos().map((p) => [S.norm(p.nome), p]));
    const catDe = (nome) => { const it = itens.get(S.norm(nome)), p = prods.get(S.norm(nome)); return String((it && it.grupo) || (p && p.categoria) || 'Sem categoria').trim().toUpperCase(); };
    // de onde veio cada movimentação (pelo motivo) e, na transferência, a outra loja
    const numT = (m) => (String(m.motivo || '') + ' ' + String(m.obs || '')).match(/T\d{6}-\d+/);
    const origemMov = (m) => { const t = S.norm(m.motivo || ''); return /transfer/.test(t) ? 'transf' : /requisi|retirada/.test(t) ? 'req' : /produc|conferencia desfeita|lote /.test(t) ? 'prod' : /inventario|contagem/.test(t) ? 'cont' : 'manual'; };
    const outraLoja = (m) => {
      const n = numT(m), tr = n && S.transferencias().find((x) => x.numero === n[0]);
      if (tr) return S.norm(tr.origem) === S.norm(loja) ? tr.destino : tr.origem;
      const o = String(m.obs || '').match(/^(?:para|de)\s+([^(·]+)/i); return o ? o[1].trim() : '';
    };
    const todos = ((doc && doc.manuais) || []).map((m) => { const og = origemMov(m); return Object.assign({}, m, { dia: S.diaKey(new Date(m.em)), cat: catDe(m.nome), og, outra: og === 'transf' ? outraLoja(m) : '' }); });
    // movimentações da Saipos (importadas do relatório): carrega os dias do período escolhido
    const hojeK = S.diaKey(new Date()), md = ui.movData;
    const deK = /^\d{4}-/.test(md) ? md : md === 'hoje' ? hojeK : S.diaKey(S.addDias(new Date(), -((md === '30' ? 30 : md === '7' ? 7 : 62) - 1)));
    const ateK = /^\d{4}-/.test(md) ? md : hojeK, chaveS = loja + '|' + deK + '|' + ateK + '|' + S.versaoMovsSaipos;
    if (!ui.movsS || ui.movsS.chave !== chaveS) { ui.movsS = { chave: chaveS, lista: null }; S.movsSaipos(loja, deK, ateK).then((ls) => { if (ui.movsS && ui.movsS.chave === chaveS) { ui.movsS.lista = ls; atualizar(); } }); }
    // tipo da linha da Saipos pelo motivo do relatório
    const tipoSaipos = (mo) => { const t = S.norm(mo || ''); return /venda/.test(t) ? 'venda' : /\bnf\b|nota|fiscal|compra/.test(t) ? 'nf' : /perda|desperd|quebra|vencid|avaria|descart|saida manual/.test(t) ? 'perda' : /transfer/.test(t) ? 'transf' : /beneficiamento|produc/.test(t) ? 'benef' : 'outro'; };
    // vendas da Saipos: uma linha por item e dia, com o montante (a não ser que peça para ver uma a uma)
    const agVenda = new Map();
    (ui.movsS.lista || []).forEach((m) => {
      if (ui.movVendaUma || tipoSaipos(m.motivo) !== 'venda') return;
      const k = S.diaKey(new Date(m.em)) + '|' + S.norm(m.nome) + '|' + S.norm(m.motivo) + '|' + (m.unidade || ''), a = agVenda.get(k);
      if (!a) agVenda.set(k, Object.assign({}, m, { n: 1 }));
      else { a.qtd = Math.round((a.qtd + m.qtd) * 10000) / 10000; a.n++; if (String(m.em) > String(a.em)) a.em = m.em; }
    });
    const listaS = ui.movVendaUma ? (ui.movsS.lista || []) : (ui.movsS.lista || []).filter((m) => tipoSaipos(m.motivo) !== 'venda').concat(Array.from(agVenda.values()).map((a) => Object.assign(a, { obs: 'Total do dia · ' + plural(a.n, 'venda', 'vendas') })));
    listaS.forEach((m, i) => todos.push({ id: 's' + i, sk: tipoSaipos(m.motivo), em: m.em, nome: m.nome, qtd: m.qtd, unidade: m.unidade, motivo: m.motivo, obs: m.obs || '', tipo: m.qtd >= 0 ? 'entrada' : 'saida', saipos: true, por: 'Saipos',
      dia: S.diaKey(new Date(m.em)), cat: String(m.grupo || catDe(m.nome)).trim().toUpperCase() || 'SEM CATEGORIA', og: 'saipos', outra: '', n: m.n || 0 }));
    todos.sort((a, b) => String(b.em).localeCompare(String(a.em)));
    if (ui.movOg == null) ui.movOg = '';
    if (ui.movLoja == null) ui.movLoja = '';
    if (ui.movOg !== 'transf') ui.movLoja = '';
    const lojasT = Array.from(new Set(todos.filter((m) => m.og === 'transf' && m.outra).map((m) => m.outra))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const cats = Array.from(new Set(todos.map((m) => m.cat))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    if (ui.movCat && !cats.includes(ui.movCat)) ui.movCat = '';
    const bi = S.norm(ui.movItem);
    const lista = todos.filter(porData).filter((m) => !ui.movTipo || m.tipo === ui.movTipo).filter((m) => !ui.movOg || (ui.movOg.startsWith('s:') ? m.sk === ui.movOg.slice(2) : m.og === ui.movOg)).filter((m) => !ui.movLoja || S.norm(m.outra) === S.norm(ui.movLoja)).filter((m) => !ui.movCat || m.cat === ui.movCat).filter((m) => !bi || S.norm(m.nome).includes(bi));
    const nomesItens = Array.from(new Set(todos.filter((m) => !ui.movCat || m.cat === ui.movCat).map((m) => m.nome))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    // um item só no filtro: resumo de entradas, saídas e saldo
    const umItem = Array.from(new Set(lista.map((m) => S.norm(m.nome))));
    let resumo = '';
    if (bi && umItem.length === 1) {
      const ent = lista.filter((m) => !m.estornado && m.qtd > 0).reduce((a, m) => a + m.qtd, 0), sai = lista.filter((m) => !m.estornado && m.qtd < 0).reduce((a, m) => a - m.qtd, 0);
      const it = itens.get(umItem[0]), un = (it && it.unidade) || (lista[0] && lista[0].unidade) || '';
      resumo = '<div class="grid3"><div class="stat ok"><b>+' + fmtQ(ent, un) + '</b><span>entradas</span></div><div class="stat"><b style="color:#9A3412">−' + fmtQ(sai, un) + '</b><span>saídas</span></div><div class="stat"><b>' + (it ? fmtQ(Number(it.atual) || 0, un) : '—') + '</b><span>saldo atual</span></div></div>';
    }
    const chip = (v, t) => '<button class="chip" data-a="movT" data-v="' + v + '" aria-pressed="' + (ui.movTipo === v) + '" style="white-space:nowrap">' + t + '</button>';
    let html = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Movimentações · ' + esc(loja) + '</h1></header><div class="sec">' +
      '<div class="chips" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' + chip('', 'Todas') + chip('entrada', 'Entradas') + chip('saida', 'Saídas') + chip('ajuste', 'Ajustes') + chip('estorno', 'Estornos') + '</div>' +
      filtroDataHtml(ui.movData, 'movD') +
      '<div class="grid2"><div class="campo"><label class="lbl" for="mov-og">Tipo de movimentação</label><select id="mov-og" class="inp">' +
        [['', 'Todas'], ['saipos', 'Saipos · tudo'], ['s:venda', 'Saipos · Vendas'], ['s:nf', 'Saipos · Entradas por NF'], ['s:perda', 'Saipos · Perdas e saídas manuais'], ['s:transf', 'Saipos · Transferências'], ['s:benef', 'Saipos · Beneficiamento (produção)'], ['s:outro', 'Saipos · Outros'], ['transf', 'Transferências'], ['req', 'Requisições e retiradas'], ['prod', 'Produção'], ['cont', 'Inventário e contagem'], ['manual', 'Entradas e saídas manuais']].map(([v, t]) => '<option value="' + v + '"' + (ui.movOg === v ? ' selected' : '') + '>' + t + (v ? ' (' + todos.filter((m) => (v.startsWith('s:') ? m.sk === v.slice(2) : m.og === v)).length + ')' : '') + '</option>').join('') + '</select></div>' +
      (ui.movOg === 'transf' ? '<div class="campo"><label class="lbl" for="mov-loja">Loja da transferência</label><select id="mov-loja" class="inp"><option value="">Todas as lojas</option>' + lojasT.map((l) => '<option' + (ui.movLoja === l ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></div>' : '<div></div>') + '</div>' +
      '<div class="grid2"><div class="campo"><label class="lbl" for="mov-cat">Categoria</label><select id="mov-cat" class="inp"><option value="">Todas as categorias</option>' + cats.map((c) => '<option' + (ui.movCat === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></div>' +
      '<div class="campo"><label class="lbl" for="mov-item">Item</label><input id="mov-item" class="inp" type="search" list="mov-itens" placeholder="Todos os itens" value="' + esc(ui.movItem) + '" autocomplete="off"><datalist id="mov-itens">' + nomesItens.map((n) => '<option value="' + esc(n) + '">').join('') + '</datalist></div></div>' +
      ((ui.movCat || ui.movItem || ui.movOg) ? '<div style="display:flex;justify-content:space-between;align-items:center"><span class="dica" style="margin:0">' + plural(lista.length, 'movimentação', 'movimentações') + ' no filtro</span><button class="lnk" data-a="movLimpar" style="min-height:0;padding:0">Limpar filtros</button></div>' : '') + resumo +
      (ui.movsS && ui.movsS.lista === null ? '<p class="dica" style="margin:0">Carregando as movimentações da Saipos…</p>' : '') +
      (/^s:|^saipos$/.test(ui.movOg) && lista.length ? (() => { const tot = {}; lista.forEach((m) => { const k = m.nome + '|' + (m.unidade || ''); tot[k] = (tot[k] || 0) + m.qtd; });
        const top = Object.entries(tot).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 12);
        return '<details class="card" style="padding:10px 14px"><summary style="font-weight:700;cursor:pointer">Total por item (' + Object.keys(tot).length + ')</summary><div style="display:flex;flex-direction:column;gap:3px;margin-top:8px">' +
          top.map(([k, q]) => { const [n, u] = k.split('|'); return '<span style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>' + esc(n) + '</span><b style="color:' + (q < 0 ? '#9A3412' : 'var(--green)') + '">' + (q > 0 ? '+' : q < 0 ? '−' : '') + fmtQ(Math.abs(Math.round(q * 1000) / 1000), u) + '</b></span>'; }).join('') +
          (Object.keys(tot).length > 12 ? '<span class="dica">… e mais ' + (Object.keys(tot).length - 12) + ' itens na planilha.</span>' : '') + '</div></details>'; })() : '') +
      ((ui.movsS && (ui.movsS.lista || []).some((m) => tipoSaipos(m.motivo) === 'venda')) && (!ui.movOg || /^s:venda$|^saipos$/.test(ui.movOg)) ? '<button class="lnk" data-a="movVendaUma" style="align-self:flex-start;min-height:0;padding:2px 0">' + (ui.movVendaUma ? 'Vendas: mostrar o total do dia por item' : 'Vendas: mostrar uma a uma') + '</button>' : '') +
      (lista.length ? '<button class="btn sec2 peq" data-a="movPlan">' + I.pdf + 'Baixar planilha</button>' : '') + '</div><div class="sec" style="padding-top:0"><div class="lst">';
    const MAXL = 300, visL = lista.slice(0, MAXL);
    html += lista.length ? visL.map((m) => { const d = new Date(m.em), cor = m.qtd > 0 ? 'var(--green)' : m.qtd < 0 ? '#9A3412' : 'var(--quiet)';
      return '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:4px' + (m.estornado ? ';opacity:.55' : '') + '"><span style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(m.nome) + '</b><b style="color:' + cor + ';white-space:nowrap">' + (m.qtd > 0 ? '+' : m.qtd < 0 ? '−' : '') + fmtQ(Math.abs(m.qtd), m.unidade) + '</b></span>' +
        '<span class="dica" style="margin:0">' + (m.saipos ? '<span class="pill" style="font-size:11px;padding:1px 6px;margin-right:4px">Saipos</span>' : '') + esc(m.cat) + ' · ' + (m.saipos ? esc(m.motivo || (m.qtd < 0 ? 'Saída' : 'Entrada')) : m.og === 'manual' || m.tipo === 'ajuste' || m.tipo === 'estorno' ? TIT_MOV[m.tipo] : (m.qtd < 0 ? 'Saída' : 'Entrada')) + (m.og === 'transf' && m.outra ? (m.qtd < 0 ? ' para ' : ' de ') + '<b>' + esc(m.outra) + '</b>' : '') + (m.motivo && !m.saipos ? ' · ' + esc(m.motivo) : '') + (m.obs ? ' · ' + esc(m.obs) : '') + '<br>' + S.fmtData(d, true) + (m.n ? '' : ' ' + S.fmtHora(d)) + (m.por ? ' · ' + esc(m.por) : '') + (m.saipos ? '' : ' · saldo ficou ' + fmtQ(m.saldo, m.unidade)) + (m.estornado ? ' · <b>estornada</b>' : '') + '</span>' +
        (S.ehAdmin && !m.saipos && !m.estornado && m.tipo !== 'estorno' ? '<button class="lnk perigo" data-a="estornar" data-v="' + esc(m.id) + '" style="align-self:flex-start;min-height:0;padding:2px 0">Desfazer</button>' : '') + '</div>'; }).join('')
      : '<div class="vazio">Nenhuma movimentação nesse filtro.</div>';
    if (lista.length > MAXL) html += '<p class="dica" style="text-align:center">Mostrando as ' + MAXL + ' mais recentes de ' + lista.length + '. Use os filtros ou baixe a planilha para ver todas.</p>';
    html += '</div></div>';
    return { html, semNav: true, acoes: {
      movT: (b) => { ui.movTipo = b.dataset.v; atualizar(); },
      movVendaUma: () => { ui.movVendaUma = !ui.movVendaUma; atualizar(); },
      movD: (b) => { ui.movData = b.dataset.v; atualizar(); },
      movLimpar: () => { ui.movCat = ''; ui.movItem = ''; ui.movOg = ''; ui.movLoja = ''; atualizar(); },
      input: (el) => { if (el.id === 'mov-item') { ui.movItem = el.value; atualizar(); } },
      change: (el) => { if (el.dataset.dia === 'movD') { ui.movData = el.value || '7'; atualizar(); } if (el.id === 'mov-cat') { ui.movCat = el.value; ui.movItem = ''; atualizar(); } if (el.id === 'mov-og') { ui.movOg = el.value; ui.movLoja = ''; atualizar(); } if (el.id === 'mov-loja') { ui.movLoja = el.value; atualizar(); } },
      estornar: (b) => { const m = lista.find((x) => x.id === b.dataset.v); if (!m) return;
        modal('<h3>Desfazer esta movimentação?</h3><p>' + esc(m.nome) + ' · ' + TIT_MOV[m.tipo] + ' ' + (m.qtd >= 0 ? '+' : '−') + fmtQ(Math.abs(m.qtd), m.unidade) + '. O saldo volta e fica registrado o estorno.</p><button class="btn perigo" data-m="sim">Desfazer</button><button class="btn sec2" data-m="nao">Voltar</button>', { nao: fecharModal, sim: () => { S.estornarMov(loja, m.id); fecharModal(); toast('Movimentação desfeita.'); atualizar(); } }); },
      movPlan: async () => {
        const q = (x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"', n = (x) => String(Number(x) || 0).replace('.', ',');
        const rows = [['Data', 'Hora', 'Loja', 'Tipo', 'Categoria', 'Item', 'Quantidade', 'Unidade', 'Saldo depois', 'Motivo', 'Observação', 'Quem', 'Estornada']].concat(lista.map((m) => { const d = new Date(m.em); return [S.fmtData(d), S.fmtHora(d), loja, TIT_MOV[m.tipo], m.cat, m.nome, n(m.qtd), m.unidade, n(m.saldo), m.motivo, m.obs, m.por, m.estornado ? 'sim' : '']; }));
        const r = await salvarArquivo('movimentacoes-estoque-' + nomeArquivo(loja) + '-' + S.diaKey(new Date()) + '.csv', '\ufeff' + rows.map((x) => x.map(q).join(';')).join('\r\n'));
        if (r === 'ok') toast('Planilha salva.');
      }
    } };
  }

  // ===== Inventário (à parte): todos os produtos por categoria → contar → relatório PDF (faltou / bateu / sobrou) e ajuste do estoque =====
  const SIT_INV = { bateu: ['Bateu', 'var(--green)'], faltou: ['Faltou', '#B3261E'], sobrou: ['Sobrou', '#1D4ED8'], nao: ['Não contado', 'var(--quiet)'] };
  const difTxt = (d, un) => d == null ? '—' : (d > 0 ? '+' : d < 0 ? '−' : '') + fmtQ(Math.abs(d), un);
  // ===== CMV por loja (real, pelos inventários), com % do faturamento digitado por semana =====
  VIEWS.cmv = () => {
    const hoje = new Date();
    if (!ui.cmvMes) ui.cmvMes = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0');
    const [ano, mes] = ui.cmvMes.split('-').map(Number);
    const de = S.diaKey(new Date(ano, mes - 1, 1)), ate = S.diaKey(new Date(ano, mes, 0));
    const lojas = S.lojasPermitidas();
    const fatMes = ((S.config().cmvFat || {})[ui.cmvMes]) || {}, fatSem = ((S.config().cmvFatSem || {})[ui.cmvMes]) || {};
    // semanas do mês (segunda a domingo, cortadas no mês)
    const semanas = []; { let d = new Date(ano, mes - 1, 1); const fimMes = new Date(ano, mes, 0);
      while (d <= fimMes) { const ini = new Date(d), fim = new Date(d); while (fim.getDay() !== 0 && fim < fimMes) fim.setDate(fim.getDate() + 1); semanas.push([S.diaKey(ini), S.fmtData(ini, true).slice(0, 5) + ' a ' + S.fmtData(fim, true).slice(0, 5)]); d = new Date(fim); d.setDate(d.getDate() + 1); } }
    // faturamento do mês = soma das semanas digitadas (ou o valor do mês, se foi digitado assim antes)
    const fatDe = (loja) => { const w = ((((S.config().cmvFatSem || {})[ui.cmvMes]) || {})[loja]) || {}, soma = Object.values(w).reduce((a, v) => a + (Number(v) || 0), 0); return Object.keys(w).length ? Math.round(soma * 100) / 100 : Number(fatMes[loja]) || 0; };
    const R = (v) => (v < 0 ? '−' : '') + 'R$ ' + Math.abs(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const pct = (v, f) => f > 0 && v != null ? ' <span style="font-weight:700">(' + (v / f * 100).toFixed(1).replace('.', ',') + '%)</span>' : '';
    const dados = lojas.map((l) => S.cmvLoja(l, de, ate));
    const lojasTeo = ((S.vendasApiInfo().cfg || {}).lojas) || [];
    ui.cmvTeo = ui.cmvTeo || {};
    const chaveTeo = ui.cmvMes + '|' + S.diaKey(new Date());
    if (ui.cmvTeoChave !== chaveTeo) { ui.cmvTeoChave = chaveTeo; ui.cmvTeo = {}; lojasTeo.forEach((l) => { ui.cmvTeo[l] = null; S.cmvTeorico(l, de, ate).then((r) => { if (ui.cmvTeoChave === chaveTeo) { ui.cmvTeo[l] = r; atualizar(); } }).catch(() => {}); }); }
    const blocoTeo = (loja, fatDig, real) => {
      if (!lojasTeo.some((l) => S.norm(l) === S.norm(loja))) return '';
      const t = ui.cmvTeo[loja];
      if (!t) return '<div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:6px"><span>CMV teórico (pelas vendas)</span><span class="dica" style="margin:0">calculando…</span></div>';
      if (!t.vendas) return '<div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:6px"><span>CMV teórico (pelas vendas)</span><span class="dica" style="margin:0">sem vendas da API neste mês</span></div>';
      const fat = t.temFat ? t.fat : 0, base = fat || fatDig, dias = Object.keys(t.dias).sort();
      const top = Object.entries(t.itens).sort((a, b) => b[1].valor - a[1].valor).slice(0, 8);
      return '<div style="display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--line);padding-top:6px">' +
        '<div style="display:flex;justify-content:space-between;gap:8px"><span>CMV teórico (pelas vendas)</span><b>' + R(t.custo) + pct(t.custo, base) + '</b></div>' +
        '<span class="dica" style="margin:0">' + plural(t.vendas, 'venda', 'vendas') + ' de ' + S.fmtData(S.deKey(dias[0])).slice(0, 5) + ' a ' + S.fmtData(S.deKey(dias[dias.length - 1])).slice(0, 5) + (fat ? ' · faturamento das vendas ' + R(fat) : fatDig ? ' · % sobre o faturamento digitado' : ' · digite o faturamento para ver o %') + '</span>' +
        (real != null ? '<span class="dica" style="margin:0">Diferença real − teórico: <b>' + R(real - t.custo) + '</b> (perda, porção fora da ficha, estoque errado…). Os períodos podem não bater: o real vai de inventário a inventário.</span>' : '') +
        '<details><summary class="dica" style="cursor:pointer;margin:0">Por dia e o que mais pesou</summary><div class="dica" style="margin:6px 0 0;line-height:1.6">' +
          dias.map((d) => S.fmtData(S.deKey(d)).slice(0, 5) + ': ' + R(t.dias[d].custo) + (t.dias[d].fat ? ' de ' + R(t.dias[d].fat) + ' (' + (t.dias[d].custo / t.dias[d].fat * 100).toFixed(1).replace('.', ',') + '%)' : '') + ' · ' + t.dias[d].vendas + ' vendas').join('<br>') +
          '<br><br><b>Mais pesaram:</b><br>' + top.map(([n, x]) => esc(n.replace(/ PORÇÃO$/i, '')) + ': ' + S.fmtNum(Math.round(x.qtd * 100) / 100) + ' × ' + R(x.custo) + ' = ' + R(x.valor)).join('<br>') +
          (Object.keys(t.semCusto).length ? '<br><br><b style="color:#B3261E">Sem custo no estoque (contam R$ 0):</b> ' + esc(Object.keys(t.semCusto).join(', ')) : '') +
        '</div></details></div>';
    };
    let html = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>CMV por loja</h1></header><div class="sec">' +
      '<div class="campo"><label class="lbl" for="cmv-mes">Mês</label><input id="cmv-mes" type="month" class="inp" value="' + ui.cmvMes + '"></div>' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Ver por"><button data-a="cmvVer" data-v="semana" aria-pressed="' + (ui.cmvVer !== 'mes') + '">Por semana</button><button data-a="cmvVer" data-v="mes" aria-pressed="' + (ui.cmvVer === 'mes') + '">Mês inteiro</button></div>' +
      '<p class="dica" style="margin:0"><b>CMV teórico</b> = o que as vendas deveriam ter gastado: cada venda da Saipos × ficha técnica × custo de cada item. <b>CMV real</b> = estoque inicial + compras + transferências recebidas − transferências enviadas − estoque final (pelos inventários). As compras que chegam na matriz e são transferidas contam para a loja que recebeu.</p></div><div class="sec" style="padding-top:0">';
    let tReal = 0, tTeo = 0, tFat = 0, okReal = true, semFat = false;
    dados.forEach((d) => {
      const fat = fatDe(d.loja); tFat += fat;
      if (!fat && !d.semDados && d.real != null) semFat = true;
      html += '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><b style="font-size:17px">' + esc(d.loja) + '</b>' +
        '<details class="card" style="padding:8px 12px"' + (ui.cmvAberto === d.loja ? ' open' : '') + ' data-fatdet="' + esc(d.loja) + '"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:center;min-height:32px"><span>Faturamento do mês</span><b>' + (fat ? R(fat) : '<span class="dica" style="margin:0">digitar por semana</span>') + '</b></summary>' +
          '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">' + semanas.map(([k, rot]) => { const v = (fatSem[d.loja] || {})[k];
            return '<div style="display:flex;gap:8px;align-items:center"><label class="lbl" for="fs-' + esc(d.loja) + '-' + k + '" style="flex:1;margin:0;font-weight:500">Semana ' + rot + '</label><input class="inp" data-fs="' + esc(d.loja) + '" data-sem="' + k + '" id="fs-' + esc(d.loja) + '-' + k + '" inputmode="decimal" value="' + (v ? String(v).replace('.', ',') : '') + '" placeholder="R$" style="width:130px;height:44px;text-align:right"' + (S.ehAdmin ? '' : ' disabled') + '></div>'; }).join('') +
          '<div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:6px"><span>Total do mês</span><b id="fst-' + esc(d.loja) + '">' + R(fat) + '</b></div></div></details>';
      if (d.semDados) { html += '<span class="dica" style="margin:0">Sem estoque no sistema. Importe o relatório da Saipos e faça os inventários.</span>' + blocoTeo(d.loja, fat, null) + '</div>'; okReal = false; return; }
      if (d.real != null) { tReal += d.real;
        html += '<div style="display:flex;justify-content:space-between;gap:8px"><span>CMV</span><b>' + R(d.real) + pct(d.real, fat) + '</b></div>' +
          '<details><summary class="dica" style="cursor:pointer;margin:0">Como chegou nesse valor</summary><div class="dica" style="margin:6px 0 0;line-height:1.6">' +
          'Estoque inicial (' + S.fmtData(new Date(d.invIni), true) + '): ' + R(d.ei) + '<br>+ Compras: ' + R(d.mov.compra) + '<br>+ Transferências recebidas: ' + R(d.mov.transfEnt) + '<br>+ Outras entradas: ' + R(d.mov.outrasEnt) +
          '<br>− Transferências enviadas: ' + R(d.mov.transfSai) + '<br>− Estoque final (' + S.fmtData(new Date(d.invFim), true) + '): ' + R(d.ef) + '</div></details>';
      } else if (ui.cmvVer !== 'mes') { /* por semana: mostrado abaixo */ } else { okReal = false; html += '<div style="display:flex;justify-content:space-between;gap:8px"><span>CMV</span><span class="dica" style="margin:0;text-align:right">falta o inventário ' + d.faltaInventario + (d.faltaInventario === 'inicial' ? ' (até o começo do mês)' : ' (no fim do mês)') + '</span></div>'; }
      html += blocoTeo(d.loja, fat, d.real);
      if (ui.cmvVer !== 'mes') {
        // semana a semana: CMV entre cada inventário e o seguinte; o % usa o faturamento das semanas que começam nesse intervalo
        const fsAll = ((S.config().cmvFatSem || {})[ui.cmvMes] || {})[d.loja] || {};
        const per = d.semDados ? [] : S.cmvLoja(d.loja, de, ate, true);
        html += '<div style="display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line);padding-top:6px"><b style="font-size:14px">CMV por semana (entre inventários)</b>' +
          (per.length ? per.map((x) => { const di = S.diaKey(new Date(x.invIni)), df = S.diaKey(new Date(x.invFim));
            const f = Object.entries(fsAll).filter(([k]) => k >= di && k < df).reduce((a, [, v]) => a + (Number(v) || 0), 0);
            return '<div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><span>' + S.fmtData(new Date(x.invIni), true).slice(0, 5) + ' → ' + S.fmtData(new Date(x.invFim), true).slice(0, 5) + (f ? '<br><span class="dica" style="margin:0">faturamento ' + R(f) + '</span>' : '') + '</span><b style="white-space:nowrap">' + R(x.real) + (f > 0 ? ' (' + (x.real / f * 100).toFixed(1).replace('.', ',') + '%)' : '') + '</b></div>'; }).join('')
            : '<span class="dica" style="margin:0">' + (d.semDados ? 'Sem estoque no sistema.' : 'Precisa de pelo menos dois inventários (um no começo e outro no fim da semana).') + '</span>') + '</div>';
      }
      { // inventários da loja: quais entram no CMV real (parcial não entra; o admin pode tirar um que ficou errado)
        const invs = ((S.estoqueRel(d.loja) || {}).inventarios || []).slice().sort((a, b) => String(b.finalizadoEm).localeCompare(String(a.finalizadoEm)));
        if (invs.length) html += '<details data-invcmv="' + esc(d.loja) + '"' + (ui.cmvInvAberto === d.loja ? ' open' : '') + '><summary class="dica" style="cursor:pointer;margin:0">Inventários usados no CMV real</summary><div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">' +
          invs.map((r) => { const ok = S.inventarioCompleto(r), cont = (r.itens || []).filter((i) => i.contado != null).length;
            const pq = r.foraCmv ? 'fora do CMV (marcado)' : r.alcance ? 'parcial: ' + esc(r.alcance) : !ok ? 'parcial: ' + cont + ' de ' + (r.itens || []).length + ' contados' : 'entra no CMV';
            return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px"><span>' + S.fmtData(new Date(r.finalizadoEm), true) + '<br><span class="dica" style="margin:0;color:' + (ok ? 'var(--green-t,#166534)' : 'var(--quiet)') + '">' + pq + '</span></span>' +
              (S.ehAdmin && !r.alcance && (r.foraCmv || ok) ? '<button class="btn sec2 peq" style="width:auto" data-a="invCmv" data-loja="' + esc(d.loja) + '" data-id="' + esc(r.id) + '" data-v="' + (r.foraCmv ? '0' : '1') + '">' + (r.foraCmv ? 'Usar' : 'Não usar') + '</button>' : '') + '</div>'; }).join('') +
          '<span class="dica" style="margin:0">Inventário por grupo ou por item não serve para o CMV real. Os dois inventários são avaliados com o custo de hoje.</span></div></details>';
      }
      html += '</div>';
    });
    const teos = lojasTeo.map((l) => ui.cmvTeo[l]).filter((t) => t && t.vendas), tTeoC = teos.reduce((a, t) => a + t.custo, 0), tTeoF = teos.reduce((a, t) => a + (t.temFat ? t.fat : fatDe(t.loja)), 0);
    if (dados.length > 1) html += '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px;background:var(--green-bg);border-color:transparent"><b>Total das lojas</b>' +
      (teos.length ? '<div style="display:flex;justify-content:space-between"><span>CMV teórico (' + plural(teos.length, 'loja', 'lojas') + ')</span><b>' + R(Math.round(tTeoC * 100) / 100) + pct(tTeoC, tTeoF) + '</b></div>' : '') +
      '<div style="display:flex;justify-content:space-between"><span>Faturamento</span><b>' + R(tFat) + '</b></div>' +
      '<div style="display:flex;justify-content:space-between"><span>CMV' + (okReal ? '' : ' (parcial)') + '</span><b>' + R(tReal) + (semFat ? '' : pct(tReal, tFat)) + '</b></div>' + (semFat ? '<span class="dica" style="margin:0">Para o % do total, informe o faturamento de todas as lojas com CMV.</span>' : '') + '</div>';
    html += '<p class="dica">Os valores usam o custo de cada item (custo da Saipos ou do cadastro). Com o inventário toda semana, cada inventário fecha o CMV da semana e já vira o estoque inicial da seguinte.</p></div>';
    return { html, semNav: true, acoes: {
      cmvVer: (b) => { ui.cmvVer = b.dataset.v; atualizar(); },
      invCmv: (b) => { ui.cmvInvAberto = b.dataset.loja; S.marcarInventarioCmv(b.dataset.loja, b.dataset.id, b.dataset.v === '1'); toast(b.dataset.v === '1' ? 'Inventário fora do CMV.' : 'Inventário volta a contar no CMV.'); atualizar(); },
      change: (el) => {
        if (el.id === 'cmv-mes' && el.value) { ui.cmvMes = el.value; atualizar(); return; }
        if (el.dataset.fs) { // faturamento da semana: guarda e soma no mês
          const c = S.config(), loja = el.dataset.fs; c.cmvFatSem = c.cmvFatSem || {}; c.cmvFatSem[ui.cmvMes] = c.cmvFatSem[ui.cmvMes] || {};
          const w = c.cmvFatSem[ui.cmvMes][loja] = Object.assign({}, c.cmvFatSem[ui.cmvMes][loja] || {});
          const v = S.num(el.value); if (v > 0) w[el.dataset.sem] = v; else delete w[el.dataset.sem];
          S.salvarConfig(); ui.cmvAberto = loja;
          if (!document.activeElement || !document.activeElement.dataset || !document.activeElement.dataset.fs) atualizar();
          else { const t = $('#fst-' + CSS.escape(loja)); if (t) t.textContent = R(fatDe(loja)); }
        }
      }
    } };
  };
  // ===== Custo de cada produto (R$ por unidade): digitado, ou sugerido pela Saipos ou pela produção =====
  function custoProducao(p) { // última produção conferida: custo do insumo × kg usados ÷ porções
    const l = S.lancs().filter((x) => x.produtoId === p.id && x.conferido && !x.conferido.desfeito && x.conferido.insumo && x.conferido.qtdEntra > 0).sort((a, b) => String(b.conferido.em).localeCompare(String(a.conferido.em)))[0];
    if (!l) return 0;
    const doc = S.estoqueRel(l.conferido.loja), ins = doc && doc.itens.find((i) => S.norm(i.nome) === S.norm(l.conferido.insumo));
    return ins && Number(ins.custo) > 0 ? Math.round(Number(ins.custo) * l.conferido.kg / l.conferido.qtdEntra * 100) / 100 : 0;
  }
  function mostrarHistCusto(p) {
    if (!p) return;
    const R2 = (v) => 'R$ ' + Number(v).toFixed(Number(v) < 1 ? 4 : 2).replace('.', ',');
    const prods = S.lancs().filter((l) => l.produtoId === p.id && l.custo && l.status !== 'cancelado').sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm))).slice(0, 30);
    modal('<h3>Custo de ' + esc(p.nome) + '</h3><p>Atual: <b>' + R2((p.fiscal || {}).custo || 0) + '</b>' + (p.rendimento ? '<br><span class="dica">Rendimento da última produção: ' + S.fmtNum(Math.round(p.rendimento.qtdPorPorcao * 1000)) + (p.rendimento.unidade === 'L' ? ' ml' : ' g') + ' de ' + esc((S.produto(p.rendimento.insumoId) || {}).nome || 'insumo') + ' por porção. O custo acompanha o custo atual do insumo.</span>' : '') + '</p>' +
      '<div class="lst" style="max-height:55vh;overflow:auto">' +
      (p.custoHist || []).map((h) => '<div class="card linha" style="padding:8px 12px"><span class="tx"><span class="t1" style="font-size:14px">' + esc(h.motivo || '—') + '</span><span class="t2">' + S.fmtData(new Date(h.em), true) + ' ' + S.fmtHora(new Date(h.em)) + (h.por ? ' · ' + esc(h.por) : '') + '</span></span><span style="white-space:nowrap;text-align:right"><span class="dica">' + (h.antes ? R2(h.antes) : '—') + ' →</span><br><b style="color:' + (h.custo > h.antes ? '#B3261E' : 'var(--green)') + '">' + R2(h.custo) + '</b></span></div>').join('') +
      (prods.length ? '<div class="dica" style="font-weight:700;margin-top:6px">Custo em cada produção</div>' + prods.map((l) => '<div class="card linha" style="padding:8px 12px"><span class="tx"><span class="t1" style="font-size:14px">Lote ' + esc(l.lote) + ' · ' + S.fmtData(new Date(l.criadoEm), true) + '</span><span class="t2">' + S.fmtNum(l.custo.qtd) + ' ' + esc(l.unidade) + ' de ' + esc(l.custo.insumoNome) + ' a ' + R2(l.custo.custoKg) + ' → ' + l.porcoes + ' porções · total ' + R2(l.custo.total) + '</span></span><b>' + R2(l.custo.porcao) + '</b></div>').join('') : '') +
      '</div><button class="btn" data-m="ok">Fechar</button>', { ok: fecharModal });
  }
  // ===== Dados fiscais dos produtos: NCM sugerido pelo nome (itens comuns de pizzaria) e custo pela Saipos/produção =====
  // A ordem importa: o primeiro que bater vale. Sugestão: confirmar com o contador.
  const SUG_NCM = [
    [/catupiry|requeij|cream ?cheese|ricota/, '04061090'], [/mussarela|mucarela|muzzarela|mozzarella/, '04061010'],
    [/parmes.*ralad|ralad.*parmes/, '04062000'], [/parmes/, '04069010'], [/gorgonzola/, '04064000'], [/provolone|queijo prato|\bprato\b/, '04069020'], [/queijo|coalho|cheddar/, '04069090'],
    [/manteiga/, '04051000'], [/margarina/, '15171000'], [/leite condensado/, '04029900'], [/\bleite\b/, '04012010'], [/\bovos?\b/, '04072100'],
    [/calabresa|linguica|salame|pepperoni/, '16010000'], [/presunto/, '16024100'], [/peito de peru|\bperu\b/, '16023100'], [/bacon/, '02101200'],
    [/frango|galinha/, '16023220'], [/carne de sol|carne seca|charque|jerked/, '02102000'], [/lombo/, '16024900'],
    [/atum/, '16041410'], [/sardinha/, '16041310'], [/anchova|alici/, '16041600'],
    [/ketchup/, '21032010'], [/molho de tomate|molho pizza|molho de pizza|molho/, '21032090'], [/tomate pelado|pelati/, '20021000'], [/polpa de tomate|extrato de tomate|passata/, '20029000'],
    [/milho/, '20058000'], [/ervilha/, '20054000'], [/palmito/, '20089100'], [/azeitona/, '20057000'], [/champignon|cogumelo/, '20031000'], [/alcaparra/, '20019000'], [/picles|pepino em conserva/, '20011000'],
    [/oregano/, '12119090'], [/canela/, '09062000'], [/pimenta do reino/, '09041200'], [/paprica|colorau/, '09042200'], [/cominho/, '09093200'],
    [/farinha de trigo|\btrigo\b/, '11010010'], [/fuba|farinha de milho/, '11022000'], [/acucar/, '17019900'], [/\bsal\b/, '25010020'], [/fermento biologico|fermento seco|levedura/, '21021090'], [/fermento quimico|fermento em po/, '21023000'],
    [/azeite/, '15092000'], [/oleo de soja|\boleo\b/, '15079011'],
    [/chocolate|nutella|creme de avela|ganache|granulado/, '18069000'], [/doce de leite/, '19019090'], [/goiabada/, '20079990'],
    [/tomate/, '07020000'], [/cebola/, '07031019'], [/\balho\b/, '07032090'], [/pimentao/, '07096000'], [/banana/, '08039000'], [/batata/, '07019000'], [/limao/, '08055000'], [/rucula|alface|manjericao/, '07099990'],
    [/refrigerante|coca|guarana|fanta|sprite/, '22021000'], [/agua mineral|agua com gas|agua sem gas/, '22011000'], [/cerveja/, '22030000'],
    [/caixa de pizza|caixa da pizza|caixa pizza|caixa de papelao|caixa da matuta|caixa da cidade/, '48191000'], [/massa de pizza|disco de pizza|massa pizza|massa crua/, '19012090'], [/guardanapo/, '48183000'], [/copo descartavel|copo plastico/, '39241000'], [/sacola|saco de lixo|saco plastico/, '39232190'],
    [/papel aluminio|aluminio/, '76071990'], [/luva/, '40151900'], [/touca/, '65050090'], [/detergente/, '34025000'], [/agua sanitaria|hipoclorito|cloro/, '28289011'], [/\bgas\b|glp/, '27111910'], [/gergelim/, '12074090'], [/\balcool\b/, '22072019'], [/bobina|saco de porcionamento/, '39232190'], [/bombril|la de aco|palha de aco/, '73231000'], [/esponja/, '39249000'], [/caldo de/, '21041011'], [/camarao/, '03061790'], [/cereja/, '20086010'], [/heineken|corona|budweiser|stella|long neck/, '22030000'], [/creme de goiaba/, '20079990'], [/fermento saf/, '21021090'], [/file mignon|alcatra|picanha|contra file|patinho/, '02013000'], [/lombinho|lombo defumado/, '02101900'], [/peperone|pepperoni/, '16010000'], [/pote descartavel|pote/, '39241000'], [/sabao/, '34025000'], [/suco de uva/, '20096100'], [/tempero|fondor|sazon/, '21039021'], [/\bh2o\b/, '22021000']
  ];
  const semAcento = (t) => S.norm(t).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ');
  // ===== Pesquisa de NCM na internet (tabelasfiscais.com.br: tabela oficial, grátis, sem chave; até 30 buscas por minuto) =====
  const API_NCM = 'https://tabelasfiscais.com.br/api/v1/ncm/';
  const cacheNcm = new Map();
  async function apiNcm(caminho) {
    if (cacheNcm.has(caminho)) return cacheNcm.get(caminho);
    const r = await fetch(API_NCM + caminho, { headers: { Accept: 'application/json' } });
    if (r.status === 429) throw new Error('muitas');
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json(); cacheNcm.set(caminho, j); return j;
  }
  const PAL_FORA = new Set(['de', 'da', 'do', 'das', 'dos', 'com', 'sem', 'em', 'para', 'tipo', 'kg', 'un', 'pct', 'cx', 'rf', 'porcao', 'grande', 'pequena', 'pequeno', 'media', 'medio', 'branco', 'branca', 'bisnaga', 'caixa', 'pacote', 'fatiado', 'fatiada', 'ralado', 'ralada']);
  // busca pelo nome inteiro; sem resultado, pelas palavras mais importantes (as mais longas primeiro)
  async function buscarNcmNet(termo) {
    const tentar = async (q) => { const j = await apiNcm('buscar?q=' + encodeURIComponent(q)); return ((j && j.resultados) || []).filter((x) => String(x.codigo_num || '').length === 8); };
    const limpo = semAcento(termo).replace(/\b\d+\w*\b/g, ' ').replace(/\s+/g, ' ').trim();
    let res = limpo ? await tentar(limpo) : [], usado = limpo;
    if (!res.length) {
      const pals = limpo.split(' ').filter((w) => w.length > 2 && !PAL_FORA.has(w)).sort((a, b) => b.length - a.length);
      for (const w of pals.slice(0, 3)) { res = await tentar(w); if (res.length) { usado = w; break; } }
    }
    // descrições curtas ("Outros", "Outras") ganham a descrição de cima, para dar para entender
    const curtos = res.filter((x) => /^(-\s*)*outr[oa]s?\.?$/i.test(String(x.descricao || '').trim()) || String(x.descricao || '').length < 14).slice(0, 8);
    await Promise.all(curtos.map(async (x) => { try { const d = await apiNcm(x.codigo_num); const h = (d && (d.hierarquia || [])).filter((y) => y.codigo_num !== x.codigo_num); const pai = h.length ? h[h.length - 1] : d && d.pai; if (pai) x.descricaoPai = pai.descricao; } catch (e) { /* fica só a curta */ } }));
    return { res, usado };
  }
  function pesquisarNcm(nome, aoEscolher, aoFechar) {
    let termo = nome || '', estado = 'buscando', lista = [], usado = '', erro = '', escolheu = false;
    const sug = ncmSugerido(nome);
    const corpo = () => '<h3>Pesquisar NCM</h3>' +
      '<div style="display:flex;gap:8px"><input id="ncm-q" class="inp" type="search" value="' + esc(termo) + '" placeholder="Nome do produto" autocomplete="off"><button class="btn sec2 peq" style="width:auto;padding:0 14px;flex:none" data-m="buscar">Buscar</button></div>' +
      (sug ? '<button class="lst-item" data-m="usar" data-v="' + sug + '" style="width:100%;text-align:left"><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:700">' + sug.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3') + ' · sugestão do app</span><span class="dica" style="margin:0">Pelo nome do produto (itens comuns de pizzaria)</span></span></button>' : '') +
      '<div class="picker-lista" style="max-height:48vh">' +
      (estado === 'buscando' ? '<div class="vazio">Pesquisando na tabela NCM…</div>'
        : erro ? '<div class="aviso warn">' + esc(erro) + '</div>'
        : !lista.length ? '<div class="vazio">Nada encontrado. Tente outra palavra (ex.: só "queijo", "farinha", "embalagem").</div>'
        : (usado && S.norm(usado) !== S.norm(termo) ? '<div class="dica" style="margin:4px 0">Resultados para "' + esc(usado) + '"</div>' : '') +
          lista.map((x) => '<button class="lst-item" data-m="usar" data-v="' + esc(x.codigo_num) + '" style="width:100%;text-align:left"><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:700">' + esc(x.codigo) + '</span><span style="font-size:13px">' + (x.descricaoPai ? esc(String(x.descricaoPai).replace(/^[-\s]+/, '')) + ' › ' : '') + esc(String(x.descricao).replace(/^[-\s]+/, '')) + '</span></span></button>').join('')) +
      '</div><p class="dica" style="margin:0">Tabela oficial da NCM (tabelasfiscais.com.br). Confirme com o contador.</p><button class="btn sec2" data-m="fechar">Fechar</button>';
    let fundo = null;
    const desenhar = () => { if (fundo && document.body.contains(fundo)) { const md = fundo.querySelector('.modal'); if (md) md.innerHTML = corpo(); } };
    const buscar = async () => {
      estado = 'buscando'; erro = ''; desenhar();
      try { const r = await buscarNcmNet(termo); lista = r.res; usado = r.usado; }
      catch (e) { lista = []; erro = /muitas/.test(e.message) ? 'Muitas pesquisas seguidas. Espere um minuto e tente de novo.' : navigator.onLine === false ? 'Sem internet agora.' : 'Não foi possível pesquisar agora. Tente de novo.'; }
      estado = 'pronto'; desenhar();
    };
    fundo = modal(corpo(), {
      input: (el) => { if (el.id === 'ncm-q') termo = el.value; },
      buscar: (b, m) => { const el = $('#ncm-q', m); if (el) termo = el.value; buscar(); },
      usar: (b) => { escolheu = true; fecharModal(); aoEscolher(b.dataset.v); },
      fechar: fecharModal,
      _aoFechar: () => { if (!escolheu && aoFechar) aoFechar(); }
    });
    fundo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target && e.target.id === 'ncm-q') { e.preventDefault(); termo = e.target.value; buscar(); } });
    buscar();
  }
  // Confere o NCM na tabela oficial e traz o CEST (quando o NCM tem um só CEST). Erro 404 = NCM que não existe.
  async function consultarNcm(cod) {
    try { const d = await apiNcm(String(cod).replace(/\D/g, '')); return { ok: true, vigente: d.vigente !== false, descricao: d.descricao || '', cest: (d.cest || []).map((c) => ({ cest: c.cest_num || String(c.cest || '').replace(/\D/g, ''), descricao: c.descricao || '', segmento: c.segmento || '' })) }; }
    catch (e) { if (/http 404/.test(e.message)) return { ok: false, inexistente: true }; throw e; }
  }
  // Completa os dados fiscais de um produto: NCM (sugestão ou pesquisa), CEST pelo NCM, unidade e custo pelo estoque.
  // CFOP, origem e IBS/CBS em branco usam o padrão de Ajustes › Nota fiscal (são da operação, não do produto).
  async function completarFiscal(p, interativo) {
    const doc = docCustos(), d = dadosFiscaisDe(p, doc), f = {}, feito = [], aviso = [];
    let ncm = d.ncm.replace(/\D/g, '');
    if (ncm.length !== 8 && d.sug) { ncm = d.sug; f.ncm = ncm; f.ncmFonte = 'sugestão'; feito.push('NCM ' + ncm + ' (sugestão)'); }
    if (ncm.length !== 8 && interativo) { const cod = await new Promise((ok) => pesquisarNcm(p.nome, ok, () => ok(null))); if (cod) { ncm = cod; f.ncm = cod; f.ncmFonte = ''; feito.push('NCM ' + cod); } }
    if (ncm.length === 8) {
      try {
        const r = await consultarNcm(ncm);
        if (r.inexistente) aviso.push('O NCM ' + ncm + ' não existe na tabela oficial.');
        else {
          if (!r.vigente) aviso.push('O NCM ' + ncm + ' não está mais em vigor.');
          const cestAtual = String(d.fz.cest || '').replace(/\D/g, '');
          if (!cestAtual && r.cest.length === 1) { f.cest = r.cest[0].cest; feito.push('CEST ' + r.cest[0].cest); }
          else if (!cestAtual && r.cest.length > 1) {
            if (interativo) { const c = await escolherCest(p.nome, r.cest); if (c) { f.cest = c; feito.push('CEST ' + c); } }
            else aviso.push(plural(r.cest.length, 'CEST possível', 'CESTs possíveis') + ' para esse NCM: escolha no produto.');
          }
        }
      } catch (e) { aviso.push(/muitas/.test(e.message) ? 'Muitas consultas seguidas: tente de novo em 1 minuto.' : 'Sem conexão com a tabela de NCM agora.'); }
    } else aviso.push('Sem NCM: pesquise e escolha.');
    if (!d.fz.unidade) { const u = String((itemEstoqueDo(p.nome, doc) || {}).unidade || p.unidadeEstoque || '').toUpperCase(); if (u) { f.unidade = u; feito.push('unidade ' + u); } }
    if (!(d.custo > 0) && (d.saipos > 0 || d.prod > 0)) { f.custo = d.saipos || d.prod; f.custoFonte = d.saipos ? 'Saipos (automático)' : 'Produção (automático)'; feito.push('custo R$ ' + Number(f.custo).toFixed(2).replace('.', ',')); }
    else if (!(d.custo > 0)) aviso.push('Sem custo: digite o valor.');
    return { f, feito, aviso };
  }
  function escolherCest(nome, lista) {
    return new Promise((ok) => {
      let escolhido = null;
      modal('<h3>CEST · ' + esc(nome) + '</h3><p class="dica" style="margin:0">Esse NCM tem mais de um CEST. Escolha o que descreve o produto (ou deixe sem, se ele não tem substituição tributária).</p><div class="picker-lista" style="max-height:50vh">' +
        lista.map((c) => '<button class="lst-item" data-m="usar" data-v="' + esc(c.cest) + '" style="width:100%;text-align:left"><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:700">' + esc(c.cest.replace(/(\d{2})(\d{3})(\d{2})/, '$1.$2.$3')) + '</span><span style="font-size:13px">' + esc(c.descricao) + '</span></span></button>').join('') +
        '</div><button class="btn sec2" data-m="sem">Deixar sem CEST</button>', { usar: (b) => { escolhido = b.dataset.v; fecharModal(); }, sem: fecharModal, _aoFechar: () => ok(escolhido) });
    });
  }
  function ncmSugerido(nome) { const n = ' ' + semAcento(nome) + ' '; const r = SUG_NCM.find(([re]) => re.test(n)); return r ? r[1] : ''; }
  function dadosFiscaisDe(p, doc) {
    const it = itemEstoqueDo(p.nome, doc), fz = p.fiscal || {};
    return { p, fz, ncm: String(fz.ncm || ''), custo: Number(fz.custo) || 0, saipos: it ? Number(it.custo) || 0 : 0, prod: custoProducao(p), sug: ncmSugerido(p.nome),
      un: String(fz.unidade || (it && it.unidade) || 'UN').toLowerCase() };
  }
  const docCustos = () => S.estoqueRel(S.minhaLoja()) || S.estoqueRel((S.matriz() || {}).nome);
  // preenche o que falta (nunca troca o que já está preenchido): NCM pela sugestão e custo pela Saipos ou pela produção
  function preencherFiscalAuto() {
    if (!S.ehAdmin || S.modo !== 'nuvem') return { ncm: 0, custo: 0 };
    const doc = docCustos(); let nN = 0, nC = 0;
    S.produtos().forEach((p) => {
      const d = dadosFiscaisDe(p, doc), f = {};
      if (d.ncm.replace(/\D/g, '').length !== 8 && d.sug) { f.ncm = d.sug; f.ncmFonte = 'sugestão'; nN++; }
      if (!(d.custo > 0) && (d.saipos > 0 || d.prod > 0)) { f.custo = d.saipos || d.prod; f.custoFonte = d.saipos ? 'Saipos (automático)' : 'Produção (automático)'; nC++; }
      if (Object.keys(f).length) S.salvarFiscalProduto(p.id, f);
    });
    return { ncm: nN, custo: nC };
  }
  VIEWS.custos = () => {
    if (!S.ehAdmin) { setTimeout(() => ir('#/produtos'), 0); return { html: '', semNav: true }; }
    const doc = docCustos();
    if (ui.custoBusca == null) ui.custoBusca = '';
    if (ui.custoSo == null) ui.custoSo = '';
    const R2 = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
    const linhas = S.produtos().map((p) => dadosFiscaisDe(p, doc))
      .sort((a, b) => String(a.p.categoria).localeCompare(String(b.p.categoria), 'pt-BR') || a.p.nome.localeCompare(b.p.nome, 'pt-BR'));
    const okNcm = (l) => l.ncm.replace(/\D/g, '').length === 8;
    const semCusto = linhas.filter((l) => !(l.custo > 0)), semNcm = linhas.filter((l) => !okNcm(l)), sugerido = linhas.filter((l) => l.fz.ncmFonte === 'sugestão' && okNcm(l));
    const auto = linhas.filter((l) => (!okNcm(l) && l.sug) || (!(l.custo > 0) && (l.saipos > 0 || l.prod > 0))).length;
    const b = S.norm(ui.custoBusca);
    const vis = linhas.filter((l) => (!b || S.norm(l.p.nome).includes(b)) && (ui.custoSo !== 'sem' || !(l.custo > 0)) && (ui.custoSo !== 'ncm' || !okNcm(l)) && (ui.custoSo !== 'sug' || l.fz.ncmFonte === 'sugestão'));
    let html = '<header class="hdr sub"><a class="voltar" href="#/produtos" aria-label="Voltar">' + I.voltar + '</a><h1>Dados fiscais e custo</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0"><b>NCM</b> e <b>custo</b> de cada produto, usados na <b>nota fiscal de transferência</b>, no inventário e no CMV. NCM marcado como <i>sugerido</i> foi preenchido pelo nome do produto: confirme com o contador.</p>' +
      '<div class="grid3"><div class="stat"><b style="color:' + (semNcm.length ? 'var(--warn)' : 'inherit') + '">' + semNcm.length + '</b><span>sem NCM</span></div><div class="stat"><b style="color:' + (semCusto.length ? 'var(--warn)' : 'inherit') + '">' + semCusto.length + '</b><span>sem custo</span></div><div class="stat"><b>' + sugerido.length + '</b><span>NCM sugerido</span></div></div>' +
      (auto ? '<button class="btn" data-a="fiscalAuto">Preencher ' + plural(auto, 'produto', 'produtos') + ' com sugestão</button>' : '') +
      '<button class="btn sec2" data-a="fiscalNet">✨ Completar e conferir todos pela internet</button>' +
      '<input class="inp" id="custo-busca" placeholder="Buscar produto" value="' + esc(ui.custoBusca) + '">' +
      '<div class="chips"><button class="chip" data-a="custoSo" data-v="" aria-pressed="' + !ui.custoSo + '">Todos</button><button class="chip" data-a="custoSo" data-v="ncm" aria-pressed="' + (ui.custoSo === 'ncm') + '">Sem NCM · ' + semNcm.length + '</button><button class="chip" data-a="custoSo" data-v="sem" aria-pressed="' + (ui.custoSo === 'sem') + '">Sem custo · ' + semCusto.length + '</button><button class="chip" data-a="custoSo" data-v="sug" aria-pressed="' + (ui.custoSo === 'sug') + '">Sugeridos · ' + sugerido.length + '</button></div>';
    let cat = null;
    vis.forEach((l) => {
      if (l.p.categoria !== cat) { cat = l.p.categoria; html += '<div class="dica" style="margin:8px 0 0;font-weight:700">' + esc(cat) + '</div>'; }
      const sug = [l.saipos > 0 && Math.abs(l.saipos - l.custo) > 0.004 ? '<button class="lnk" data-a="custoUsar" data-id="' + l.p.id + '" data-v="' + l.saipos + '" style="min-height:0;padding:0;font-size:13px">Saipos: ' + R2(l.saipos) + '</button>' : '',
        l.prod > 0 && Math.abs(l.prod - l.custo) > 0.004 ? '<button class="lnk" data-a="custoUsar" data-id="' + l.p.id + '" data-v="' + l.prod + '" style="min-height:0;padding:0;font-size:13px">Produção: ' + R2(l.prod) + '</button>' : '',
        !okNcm(l) && l.sug ? '<button class="lnk" data-a="ncmUsar" data-id="' + l.p.id + '" data-v="' + l.sug + '" style="min-height:0;padding:0;font-size:13px">NCM sugerido: ' + l.sug + '</button>' : '',
        '<button class="lnk" data-a="ncmNet" data-id="' + l.p.id + '" style="min-height:0;padding:0;font-size:13px">🔎 Pesquisar NCM</button>'].filter(Boolean).join(' · ');
      const falta = !okNcm(l) || !(l.custo > 0);
      html += '<div class="card" style="padding:8px 10px 8px 14px;display:flex;flex-direction:column;gap:6px' + (falta ? ';border-left:4px solid var(--warn)' : '') + '">' +
        '<div style="display:flex;justify-content:space-between;gap:8px"><span style="font-weight:600">' + esc(l.p.nome) + '</span>' + (l.custo > 0 ? '<button class="lnk" data-a="custoHist" data-id="' + l.p.id + '" style="min-height:0;padding:0;font-size:12px">histórico</button>' : '') + '</div>' +
        '<div style="display:flex;gap:8px;align-items:flex-end">' +
        '<label style="display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--quiet);flex:3">NCM' + (l.fz.ncmFonte === 'sugestão' && okNcm(l) ? ' <i>(sugerido)</i>' : '') + '<input class="inp" data-ncm="' + l.p.id + '" inputmode="numeric" maxlength="10" value="' + esc(l.ncm) + '" placeholder="8 números" style="height:40px"></label>' +
        '<label style="display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--quiet);flex:3">Custo (R$) por ' + esc(l.un) + '<input class="inp" data-custo="' + l.p.id + '" inputmode="decimal" value="' + (l.custo > 0 ? String(l.custo).replace('.', ',') : '') + '" style="height:40px"></label></div>' +
        (sug ? '<div style="font-size:13px">' + sug + '</div>' : '') + '</div>';
    });
    if (!vis.length) html += '<div class="vazio">Nada nesse filtro.</div>';
    html += '</div></div>';
    return { html, semNav: true, acoes: {
      custoSo: (bt) => { ui.custoSo = bt.dataset.v; atualizar(); },
      custoHist: (bt) => mostrarHistCusto(S.produto(bt.dataset.id)),
      input: (el) => { if (el.id === 'custo-busca') { ui.custoBusca = el.value; atualizar(); } },
      change: (el) => {
        if (el.dataset.custo) S.salvarFiscalProduto(el.dataset.custo, { custo: S.num(el.value) || 0 });
        if (el.dataset.ncm) { const v = el.value.replace(/\D/g, ''); if (v && v.length !== 8) { toast('O NCM tem 8 números.'); return; } S.salvarFiscalProduto(el.dataset.ncm, { ncm: v, ncmFonte: '' }); }
        atualizar();
      },
      custoUsar: (bt) => { S.salvarFiscalProduto(bt.dataset.id, { custo: Number(bt.dataset.v) }); toast('Custo atualizado.'); atualizar(); },
      ncmNet: (bt) => { const pr = S.produto(bt.dataset.id); if (pr) pesquisarNcm(pr.nome, (cod) => { S.salvarFiscalProduto(pr.id, { ncm: cod, ncmFonte: '' }); toast(pr.nome + ': NCM ' + cod + '.'); atualizar(); }); },
      ncmUsar: (bt) => { S.salvarFiscalProduto(bt.dataset.id, { ncm: bt.dataset.v, ncmFonte: 'sugestão' }); atualizar(); },
      fiscalNet: (b) => {
        modal('<h3>Completar pela internet?</h3><p>Para cada produto, o app confere o NCM na tabela oficial, traz o <b>CEST</b> (quando o NCM tem um só), a unidade e o custo. Só preenche o que está faltando.</p><p class="dica">Leva cerca de 1 segundo por produto (' + linhas.length + ' produtos). Deixe a tela aberta.</p><button class="btn" data-m="sim">Começar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          sim: async () => {
            fecharModal(); preencherFiscalAuto();
            const ps = S.produtos(), avisos = []; let n = 0, mud = 0, parou = '';
            const prog = modal('<h3>Completando…</h3><p id="fn-prog">0 de ' + ps.length + '</p><button class="btn sec2" data-m="parar">Parar</button>', { parar: () => { parou = 'parado'; } });
            for (const p of ps) {
              if (parou) break;
              n++; const el = prog.querySelector('#fn-prog'); if (el) el.textContent = n + ' de ' + ps.length + ' · ' + p.nome;
              const antes = cacheNcm.size;
              try { const r = await completarFiscal(S.produto(p.id) || p, false); if (Object.keys(r.f).length) { S.salvarFiscalProduto(p.id, r.f); mud++; } if (r.aviso.length) avisos.push([p.nome, r.aviso]); if (r.aviso.some((a) => /Muitas consultas/.test(a))) { await new Promise((ok) => setTimeout(ok, 30000)); } }
              catch (e) { avisos.push([p.nome, ['Erro: ' + e.message]]); }
              if (cacheNcm.size > antes) await new Promise((ok) => setTimeout(ok, 1100)); // respeita o limite da tabela (60 por minuto)
            }
            fecharModal(); atualizar();
            modal('<h3>' + (parou ? 'Parado' : 'Pronto') + '</h3><p>' + plural(mud, 'produto atualizado', 'produtos atualizados') + ' de ' + plural(n, 'conferido', 'conferidos') + '.</p>' +
              (avisos.length ? '<div class="dica" style="margin:0 0 4px;font-weight:700">Para olhar (' + avisos.length + ')</div><div class="picker-lista" style="max-height:45vh">' + avisos.map(([nm, a]) => '<div class="card" style="padding:8px 12px"><b>' + esc(nm) + '</b><br><span style="font-size:13px">' + a.map(esc).join('<br>') + '</span></div>').join('') + '</div>' : '') +
              '<button class="btn" data-m="ok">OK</button>', { ok: fecharModal });
          }
        });
      },
      fiscalAuto: () => { const r = preencherFiscalAuto(); toast('Preenchido: ' + plural(r.ncm, 'NCM', 'NCMs') + ' e ' + plural(r.custo, 'custo', 'custos') + '.'); atualizar(); }
    } };
  };
  // ===== Atualização do app =====
  const URL_SITE = 'https://victorrecife2008-del.github.io/programa-de-etiquetas/';
  const URL_APK = 'https://github.com/victorrecife2008-del/programa-de-etiquetas/releases/download/app-android/etiquetas.apk';
  const ehApk = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  function atualizacaoHtml() {
    const v = window.__VERSAO || '', em = window.__VERSAO_EM ? new Date(window.__VERSAO_EM) : null;
    return '<h2 style="margin:14px 0 0;font-size:17px">Atualização do app</h2><div class="card linha"><span class="tx"><span class="t1">Versão ' + esc(v || '—') + '</span><span class="t2">' + (em ? 'de ' + S.fmtData(em) + ' ' + S.fmtHora(em) : '') + (ehApk() ? ' · app Android' : ' · site / app instalado') + '</span></span></div>' +
      '<button class="btn sec2" data-a="verAtualizacao">Ver se tem atualização</button>';
  }
  // Compara a versão deste app com a publicada no site. No site/app instalado, atualiza na hora; no Android, oferece o APK novo.
  async function verificarAtualizacao(botao, avisar) {
    if (!window.__VERSAO) { if (avisar) toast('Esta versão do app já se atualiza sozinha.'); return false; }
    if (botao) { botao.disabled = true; botao.textContent = 'Verificando…'; }
    let nova = null;
    try { const r = await fetch((ehApk() ? URL_SITE : './') + 'versao.json?nc=' + Date.now(), { cache: 'no-store' }); if (r.ok) nova = (await r.json()).v; } catch (e) { /* sem internet */ }
    if (botao) { botao.disabled = false; botao.textContent = 'Ver se tem atualização'; }
    if (!nova) { if (avisar) toast('Não consegui verificar agora. Confira a internet.'); return false; }
    if (!window.__VERSAO || nova === window.__VERSAO) { if (avisar) toast('Você já está na versão mais nova.'); return false; }
    // APK novo abre o site direto (atualiza como o site); só o APK antigo, com as telas dentro dele, precisa baixar de novo
    if (ehApk() && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      modal('<h3>Tem versão nova do app</h3><p>Baixe o APK novo e instale por cima do atual. Os dados continuam (ficam guardados online).</p><button class="btn" data-m="baixar">Baixar o app novo</button><button class="btn sec2" data-m="nao">Depois</button>', {
        baixar: () => { fecharModal(); window.open(URL_APK, '_system'); }, nao: fecharModal });
      return true;
    }
    const aplicar = async () => {
      toast('Atualizando…');
      try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) { await reg.update().catch(() => {}); await reg.unregister(); } } catch (e) { /* ok */ }
      try { for (const k of await caches.keys()) if (k.startsWith('etiquetas-')) await caches.delete(k); } catch (e) { /* ok */ }
      location.reload();
    };
    // sem nada aberto (tela inicial e sem janela na frente), já atualiza sozinho
    const livre = !document.querySelector('.modal-fundo') && /^(#\/inicio)?$/.test(location.hash) && !rascunho;
    if (avisar || livre) aplicar();
    else {
      if (document.querySelector('.toast-versao')) return true;
      const t = document.createElement('div'); t.className = 'toast toast-versao'; t.setAttribute('role', 'status');
      t.innerHTML = 'Versão nova do app. <button class="lnk" style="color:#F0C8A8;min-height:0;padding:0 4px">Atualizar</button>';
      t.querySelector('button').onclick = aplicar; document.body.appendChild(t);
    }
    return true;
  }
  // confere sozinho uma vez ao abrir (e a cada 6 horas com o app aberto)
  setTimeout(() => verificarAtualizacao(null, false), 8000);
  setInterval(() => verificarAtualizacao(null, false), 5 * 60e3);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') verificarAtualizacao(null, false); });
  VIEWS.inventario = (r) => viewInventario(r.q.get('etapa'), r.q.get('ver'));
  function viewInventario(etapa, ver) {
    const loja = S.minhaLoja(), doc = S.estoqueRel(loja);
    const hdr = (h, t) => '<header class="hdr sub"><a class="voltar" href="' + h + '" aria-label="Voltar">' + I.voltar + '</a><h1>' + (t || 'Inventário') + ' · ' + esc(loja) + '</h1></header>';
    const inv = doc && doc.inventario && doc.inventario.base === 'produtos' ? doc.inventario : null;
    // relatório de um inventário finalizado
    if (ver) {
      const r = ((doc && doc.inventarios) || []).find((x) => x.id === ver);
      if (!r) { setTimeout(() => ir('#/inventario'), 0); return { html: '', semNav: true }; }
      if (ui.invSit == null) ui.invSit = '';
      const d = new Date(r.finalizadoEm), itens = r.itens.filter((i) => !ui.invSit || i.situacao === ui.invSit);
      const chip = (v, t, n) => '<button class="chip" data-a="invSit" data-v="' + v + '" aria-pressed="' + (ui.invSit === v) + '" style="white-space:nowrap">' + t + (n != null ? ' · ' + n : '') + '</button>';
      let html = hdr('#/inventario', 'Inventário') + '<div class="sec"><div class="card linha"><span class="tx"><span class="t1">Finalizado em ' + S.fmtData(d) + ' ' + S.fmtHora(d) + '</span><span class="t2">' + (r.alcance ? '<b>Parcial:</b> ' + esc(r.alcance) + ' · ' : '') + esc(r.por || '') + '</span></span></div>' +
        '<div class="grid2"><div class="stat"><b style="color:var(--green)">' + r.bateu + '</b><span>bateram</span></div><div class="stat"><b style="color:#B3261E">' + r.faltou + '</b><span>faltaram</span></div><div class="stat"><b style="color:#1D4ED8">' + r.sobrou + '</b><span>sobraram</span></div><div class="stat"><b>' + r.naoContados + '</b><span>não contados</span></div></div>' +
        '<button class="btn" data-a="invPdf">' + I.pdf + 'Baixar PDF do inventário</button><button class="btn sec2 peq" data-a="invPlan">Baixar planilha</button>' +
        '<div class="chips" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' + chip('', 'Todos', r.itens.length) + chip('faltou', 'Faltou', r.faltou) + chip('sobrou', 'Sobrou', r.sobrou) + chip('bateu', 'Bateu', r.bateu) + chip('nao', 'Não contados', r.naoContados) + '</div></div><div class="sec" style="padding-top:0"><div class="lst">';
      let cat = null;
      itens.forEach((i) => { if (i.categoria !== cat) { cat = i.categoria; html += '<div class="dica" style="margin:8px 0 0;font-weight:700">' + esc(cat) + '</div>'; }
        const st = SIT_INV[i.situacao];
        html += '<div class="card linha" style="padding:8px 12px;border-left:4px solid ' + st[1] + '"><span class="tx"><span class="t1">' + esc(i.nome) + '</span><span class="t2">sistema ' + fmtQ(i.sistema, i.unidade) + ' · contado ' + (i.contado == null ? '—' : fmtQ(i.contado, i.unidade)) + '</span></span><span style="text-align:right;white-space:nowrap"><b style="color:' + st[1] + '">' + st[0] + '</b><br><span class="dica">' + difTxt(i.dif, i.unidade) + '</span></span></div>'; });
      if (!itens.length) html += '<div class="vazio">Nada nesse filtro.</div>';
      html += '</div></div>';
      return { html, semNav: true, acoes: { invSit: (b) => { ui.invSit = b.dataset.v; atualizar(); }, invPdf: (b) => inventarioPdf(r, b), invPlan: () => planilhaInventario(loja, r) } };
    }
    // sem inventário aberto: começar (completo ou só um grupo / alguns itens) + anteriores
    if (!inv) {
      const prods = S.produtos(), n = prods.length;
      if (!ui.invEsc) ui.invEsc = { cats: [], pids: [], busca: '' };
      const E = ui.invEsc, catDe = (p) => p.categoria || 'Sem categoria';
      const cats = Array.from(new Set(prods.map(catDe))).sort((x, y) => x.localeCompare(y, 'pt-BR'));
      const nCat = (c) => prods.filter((p) => catDe(p) === c).length;
      const selProds = prods.filter((p) => E.cats.includes(catDe(p)) || E.pids.includes(p.id));
      const bq = S.norm(E.busca);
      const achados = bq ? prods.filter((p) => S.norm(p.nome).includes(bq)).slice(0, 30) : [];
      let html = hdr('#/estoque') + '<div class="sec"><p class="dica" style="margin:0">Conte cada produto; vários celulares podem contar ao mesmo tempo e tudo é salvo na hora. No fim sai o <b>PDF</b> com o que faltou, bateu ou sobrou, e o estoque é ajustado.</p>' +
        '<button class="btn" data-a="invIniciar"' + (n ? '' : ' disabled') + '>Inventário completo · ' + plural(n, 'produto', 'produtos') + '</button></div>' +
        '<div class="sec-t"><h2>Ou só uma parte</h2></div><div class="sec">' +
        '<p class="dica" style="margin:0">Escolha um ou mais grupos e/ou itens. Só eles são contados e ajustados; o resto do estoque não muda.</p>' +
        '<div class="dica" style="margin:4px 0 0;font-weight:700">Grupos</div>' +
        '<div class="chips">' + cats.map((c) => '<button class="chip" data-a="invEscCat" data-v="' + esc(c) + '" aria-pressed="' + E.cats.includes(c) + '">' + esc(c) + ' · ' + nCat(c) + '</button>').join('') + '</div>' +
        '<div class="dica" style="margin:8px 0 0;font-weight:700">Itens</div>' +
        '<input class="inp" id="inv-esc-busca" placeholder="Buscar produto para incluir" value="' + esc(E.busca) + '" autocomplete="off">' +
        (achados.length ? '<div class="lst">' + achados.map((p) => { const on = E.pids.includes(p.id) || E.cats.includes(catDe(p));
          return '<button class="lst-item" data-a="invEscItem" data-v="' + esc(p.id) + '"' + (E.cats.includes(catDe(p)) ? ' disabled' : '') + ' style="width:100%;text-align:left"><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + esc(p.nome) + '</span><span class="dica" style="margin:0">' + esc(catDe(p)) + (E.cats.includes(catDe(p)) ? ' · já entra pelo grupo' : '') + '</span></span><b style="font-size:18px">' + (on ? '✓' : '+') + '</b></button>'; }).join('') + '</div>'
          : bq ? '<div class="vazio">Nenhum produto com esse nome.</div>' : '') +
        (E.pids.length ? '<div class="chips">' + E.pids.map((id) => { const p = prods.find((x) => x.id === id); return p ? '<button class="chip" data-a="invEscItem" data-v="' + esc(id) + '" aria-pressed="true">' + esc(p.nome) + ' ✕</button>' : ''; }).join('') + '</div>' : '') +
        '<button class="btn sec2" data-a="invFolha">' + I.pdf + (selProds.length ? 'Imprimir folha para contar (' + selProds.length + ')' : 'Imprimir folha para contar (todos)') + '</button>' +
        '<button class="btn" data-a="invIniciarParte"' + (selProds.length ? '' : ' disabled') + '>' + (selProds.length ? 'Iniciar inventário de ' + plural(selProds.length, 'produto', 'produtos') : 'Escolha um grupo ou item') + '</button></div>';
      const hist = ((doc && doc.inventarios) || []).filter((r) => r.base === 'produtos');
      if (hist.length) html += '<div class="sec-t"><h2>Inventários anteriores</h2></div><div class="sec"><div class="lst">' + hist.map((r) => { const d = new Date(r.finalizadoEm);
        return '<a class="lst-item" href="#/inventario?ver=' + esc(r.id) + '"><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + S.fmtData(d) + ' ' + S.fmtHora(d) + (r.alcance ? ' · <span style="font-weight:500;color:var(--quiet)">Parcial: ' + esc(r.alcance) + '</span>' : '') + '</span><span class="dica" style="margin:0">' + esc(r.por || '') + ' · <span style="color:#B3261E">' + r.faltou + ' faltaram</span> · <span style="color:#1D4ED8">' + r.sobrou + ' sobraram</span> · ' + r.bateu + ' bateram</span></span>' + I.seta + '</a>'; }).join('') + '</div></div>';
      const tg = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); };
      return { html, semNav: true, acoes: {
        invIniciar: () => { S.iniciarInventario(loja); ui.invCat = ''; ui.invEsc = null; atualizar(); },
        invFolha: (b) => folhaContagemPdf(loja, S.linhasInventario(loja, selProds.length ? { cats: E.cats.slice(), pids: E.pids.slice() } : null), selProds.length ? alcanceSel(E, prods) : '', b),
        invIniciarParte: () => { S.iniciarInventario(loja, { cats: E.cats, pids: E.pids.filter((id) => { const p = prods.find((x) => x.id === id); return p && !E.cats.includes(catDe(p)); }) }); ui.invCat = ''; ui.invEsc = null; atualizar(); },
        invEscCat: (bt) => { tg(E.cats, bt.dataset.v); atualizar(); },
        invEscItem: (bt) => { tg(E.pids, bt.dataset.v); atualizar(); },
        input: (el) => { if (el.id === 'inv-esc-busca') { E.busca = el.value; atualizar(); } }
      } };
    }
    const linhas = S.linhasInventario(loja);
    // revisão
    if (etapa === 'revisar') {
      const conta = (s) => linhas.filter((l) => l.situacao === s);
      const dif = linhas.filter((l) => l.situacao === 'faltou' || l.situacao === 'sobrou');
      let html = hdr('#/inventario', 'Revisar') + '<div class="sec">' +
        '<div class="grid2"><div class="stat"><b style="color:var(--green)">' + conta('bateu').length + '</b><span>bateram</span></div><div class="stat"><b style="color:#B3261E">' + conta('faltou').length + '</b><span>faltaram</span></div><div class="stat"><b style="color:#1D4ED8">' + conta('sobrou').length + '</b><span>sobraram</span></div><div class="stat"><b>' + conta('nao').length + '</b><span>não contados</span></div></div>' +
        (conta('nao').length ? '<div class="aviso warn" style="margin:0">' + plural(conta('nao').length, 'produto não foi contado', 'produtos não foram contados') + '. Eles saem no PDF como "não contado" e o estoque deles não muda.</div>' : '') +
        '</div><div class="sec" style="padding-top:0"><div class="lst">' +
        (dif.length ? dif.map((l) => '<div class="card linha" style="padding:8px 12px;border-left:4px solid ' + SIT_INV[l.situacao][1] + '"><span class="tx"><span class="t1">' + esc(l.nome) + '</span><span class="t2">sistema ' + fmtQ(l.sistema, l.unidade) + ' → contado ' + fmtQ(l.contado, l.unidade) + '</span></span><b style="color:' + SIT_INV[l.situacao][1] + ';white-space:nowrap">' + difTxt(l.dif, l.unidade) + '</b></div>').join('') : '<div class="vazio">Tudo o que foi contado bateu com o sistema.</div>') +
        '</div></div><div class="rodape-fixo"><button class="btn" data-a="invFinalizar">Finalizar, ajustar estoque e gerar PDF</button></div>';
      return { html, semNav: true, acoes: {
        invFinalizar: () => modal('<h3>Finalizar o inventário?</h3><p>O estoque de cada produto contado vira a quantidade contada. Depois abre o relatório para baixar o PDF.</p>' +
          (conta('nao').length || !inv.escopo ? '<label style="display:flex;gap:10px;align-items:flex-start;font-size:14px"><input type="checkbox" id="inv-zerar" style="width:22px;height:22px;accent-color:#B3261E;flex:none"><span><b>Zerar o estoque de tudo que não foi contado</b>' + (conta('nao').length ? ' (' + plural(conta('nao').length, 'produto', 'produtos') + (inv.escopo ? '' : ' e os outros itens do estoque de ' + esc(loja)) + ')' : (inv.escopo ? '' : ' (os outros itens do estoque de ' + esc(loja) + ')')) + '</span></label>' : '') +
          '<button class="btn" data-m="sim">Finalizar</button><button class="btn sec2" data-m="nao">Voltar</button>', {
          nao: fecharModal, sim: (bb, m) => { const z = $('#inv-zerar', m); const r = S.finalizarInventario(loja, { zerarResto: !!(z && z.checked) }); fecharModal(); ui.invSit = ''; ui.invBusca = ''; toast('Inventário finalizado.'); ir('#/inventario?ver=' + r.id); } })
      } };
    }
    // contando, por categoria
    if (ui.invBusca == null) ui.invBusca = '';
    if (ui.invCat == null) ui.invCat = '';
    if (ui.invVer == null) ui.invVer = false;
    if (ui.invSo == null) ui.invSo = '';
    const cats = Array.from(new Set(linhas.map((l) => l.categoria)));
    const b = S.norm(ui.invBusca);
    const vis = linhas.filter((l) => (!ui.invCat || l.categoria === ui.invCat) && (!b || S.norm(l.nome).includes(b)) && (ui.invSo === 'falta' ? l.contado == null : ui.invSo === 'feitos' ? l.contado != null : true));
    const n = linhas.filter((l) => l.contado != null).length, d0 = new Date(inv.iniciadoEm);
    const nCat = (c) => { const x = linhas.filter((l) => l.categoria === c); return x.filter((l) => l.contado != null).length + '/' + x.length; };
    let html = hdr('#/estoque') + '<div class="sec">' +
      '<div class="card linha"><span class="tx"><span class="t1" id="inv-prog">' + n + ' de ' + linhas.length + ' produtos contados</span><span class="t2">' + (inv.escopo ? '<b>Parcial:</b> ' + esc(S.alcanceInventario(inv)) + ' · ' : '') + 'Começou ' + S.fmtData(d0, true) + ' ' + S.fmtHora(d0) + (inv.por ? ' · ' + esc(inv.por) : '') + ' · salva sozinho</span></span></div>' +
      '<div style="height:6px;border-radius:3px;background:var(--line);overflow:hidden"><div id="inv-bar" style="height:100%;width:' + Math.round(n / Math.max(1, linhas.length) * 100) + '%;background:var(--green)"></div></div>' +
      '<div class="chips" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px"><button class="chip" data-a="invCat" data-v="" aria-pressed="' + !ui.invCat + '">Todas</button>' + cats.map((c) => '<button class="chip" data-a="invCat" data-v="' + esc(c) + '" aria-pressed="' + (ui.invCat === c) + '" style="white-space:nowrap">' + esc(c) + ' · ' + nCat(c) + '</button>').join('') + '</div>' +
      '<div class="grid2"><button class="btn sec2 peq" data-a="invFolha">' + I.pdf + 'Imprimir folha (A4)</button><button class="btn sec2 peq" data-a="invColar">Colar a contagem</button></div>' +
      '<input class="inp" id="inv-busca" placeholder="Buscar produto" value="' + esc(ui.invBusca) + '">' +
      '<div class="chips"><button class="chip" data-a="invSo" data-v="" aria-pressed="' + !ui.invSo + '">Todos</button><button class="chip" data-a="invSo" data-v="falta" aria-pressed="' + (ui.invSo === 'falta') + '">Faltam contar · ' + (linhas.length - n) + '</button><button class="chip" data-a="invSo" data-v="feitos" aria-pressed="' + (ui.invSo === 'feitos') + '">Contados · ' + n + '</button></div>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--quiet)"><input type="checkbox" data-a="invVer"' + (ui.invVer ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--green)">Mostrar a quantidade do sistema (melhor contar sem olhar)</label></div><div class="sec" style="padding-top:0"><div class="lst">';
    let cat = null;
    vis.forEach((l) => {
      if (l.categoria !== cat) { cat = l.categoria; html += '<div class="dica" style="margin:8px 0 0;font-weight:700">' + esc(cat) + '</div>'; }
      html += '<div class="card linha" style="padding:8px 10px 8px 14px' + (l.contado != null ? ';border-color:var(--green)' : '') + '"><span class="tx"><span class="t1">' + esc(l.nome) + '</span><span class="t2">' + (ui.invVer ? 'sistema: ' + fmtQ(l.sistema, l.unidade) : esc(l.unidade.toLowerCase())) + (l.por ? ' · ✓ ' + esc(l.por) : '') + '</span></span>' +
        '<input class="inp" id="inv-q-' + esc(l.pid) + '" data-inv="' + esc(l.pid) + '" inputmode="decimal" enterkeyhint="next" value="' + ((ui.invRasc && ui.invRasc[l.pid] != null) ? esc(ui.invRasc[l.pid]) : (l.contado != null ? esc(String(l.contado).replace('.', ',')) : '')) + '" onkeydown="if(event.key===\'Enter\'){event.preventDefault();var a=[].slice.call(document.querySelectorAll(\'[data-inv]\')),i=a.indexOf(this);this.dispatchEvent(new Event(\'change\',{bubbles:true}));if(a[i+1])a[i+1].focus();else this.blur();}" aria-label="Contado de ' + esc(l.nome) + '" style="width:88px;text-align:right;font-weight:700"><span class="dica" style="min-width:24px">' + esc(l.unidade.toLowerCase()) + '</span></div>';
    });
    if (!vis.length) html += '<div class="vazio">Nada nesse filtro.</div>';
    html += '<button class="lnk perigo" data-a="invCancelar" style="margin-top:12px">Cancelar este inventário</button></div></div>' +
      '<div class="rodape-fixo"><a class="btn" href="#/inventario?etapa=revisar"' + (n ? '' : ' aria-disabled="true" style="opacity:.5;pointer-events:none"') + '>Revisar e finalizar</a></div>';
    // grava a contagem de um campo sem redesenhar a tela, para não perder o campo que a pessoa já tocou
    const gravarInv = (el) => {
      clearTimeout(el._t);
      const v = el.value.trim(), pid = el.dataset.inv;
      const atual = (((S.estoqueRel(loja) || {}).inventario || {}).contas || {})[pid];
      const novo = v === '' ? null : S.num(v);
      if (!(novo == null && !atual) && !(atual && novo != null && Math.abs(atual.q - novo) < 1e-9)) S.contarInventario(loja, pid, novo);
      if (ui.invRasc) delete ui.invRasc[pid];
          const card = el.closest('.card'); if (card) card.style.borderColor = v === '' ? '' : 'var(--green)';
      const k = Object.keys(((S.estoqueRel(loja) || {}).inventario || {}).contas || {}).length;
      const pr = $('#inv-prog'), br = $('#inv-bar'); if (pr) pr.textContent = k + ' de ' + linhas.length + ' produtos contados'; if (br) br.style.width = Math.round(k / Math.max(1, linhas.length) * 100) + '%';
      const fim = $('.rodape-fixo .btn'); if (fim) { fim.style.opacity = k ? '' : '.5'; fim.style.pointerEvents = k ? '' : 'none'; }

    };
    return { html, semNav: true, acoes: {
      invFolha: (b) => { const so = linhas.filter((l) => l.contado == null); const usar = so.length && so.length < linhas.length ? null : linhas;
        if (!usar) modal('<h3>Imprimir folha</h3><p>Já tem ' + (linhas.length - so.length) + ' produtos contados. Imprimir quais?</p><button class="btn" data-m="falta">Só os que faltam (' + so.length + ')</button><button class="btn sec2" data-m="todos">Todos (' + linhas.length + ')</button>', {
          falta: () => { fecharModal(); folhaContagemPdf(loja, so, S.alcanceInventario(inv), null); }, todos: () => { fecharModal(); folhaContagemPdf(loja, linhas, S.alcanceInventario(inv), null); } });
        else folhaContagemPdf(loja, usar, S.alcanceInventario(inv), b); },
      invColar: () => {
        // lista com uma linha por produto e a quantidade contada (ex.: "229 Mussarela grande porção")
        const pedir = (txt, erro) => modal('<h3>Colar a contagem</h3><p class="dica" style="margin:0">Uma linha por produto, com a quantidade contada no começo ou no fim. Ex.: <i>229 Mussarela grande porção</i>.</p>' +
          '<textarea id="ic-txt" class="inp" style="height:220px;padding:10px;font-size:14px" placeholder="229 Mussarela grande porção\n38 Coca cola zero">' + esc(txt || '') + '</textarea>' + (erro ? '<div class="msg-erro" role="alert">' + esc(erro) + '</div>' : '') +
          '<button class="btn" data-m="ok">Conferir os produtos</button><button class="lnk" data-m="nao">Cancelar</button>', {
          nao: fecharModal,
          ok: (bb, m) => {
            const bruto = $('#ic-txt', m).value, ls = bruto.split(/\r?\n/).map(lerLinhaLista).filter(Boolean);
            if (!ls.length) { pedir(bruto, 'Cole pelo menos uma linha.'); return; }
            const dentro = new Set(linhas.map((l) => l.pid));
            ls.forEach((l) => { const r = acharProduto(l.texto, ''); if (r && dentro.has(r.p.id)) { l.produtoId = r.p.id; l.como = r.como; } });
            conferirVinculos('Contagem → ' + loja, ls, 'Confira se cada linha caiu no produto certo. As quantidades viram a contagem do inventário.', (itens) => {
              let n = 0; itens.forEach((x) => { if (x.produtoId && dentro.has(x.produtoId)) { S.contarInventario(loja, x.produtoId, x.qtd); n++; } });
              toast(plural(n, 'produto contado', 'produtos contados') + (n < itens.length ? ' · ' + (itens.length - n) + ' sem produto ficaram de fora' : '') + '.'); atualizar();
            }, 'Lançar a contagem');
          } });
        pedir('');
      },
      invCat: (bt) => { ui.invCat = bt.dataset.v; atualizar(); },
      invSo: (bt) => { ui.invSo = bt.dataset.v; atualizar(); },
      input: (el) => {
        if (el.id === 'inv-busca') { ui.invBusca = el.value; atualizar(); return; }
        if (el.dataset.inv) { // guarda o que está sendo digitado e grava sozinho logo depois (não depende do Tab)
          ui.invRasc = ui.invRasc || {}; ui.invRasc[el.dataset.inv] = el.value;
          clearTimeout(el._t); el._t = setTimeout(() => gravarInv(el), 700);
        }
      },
      change: (el) => {
        if (el.dataset.a === 'invVer') { ui.invVer = el.checked; atualizar(); return; }
        if (el.dataset.inv) gravarInv(el);
      },
      invCancelar: () => modal('<h3>Cancelar o inventário?</h3><p>As contagens feitas até agora são descartadas e o estoque não muda.</p><button class="btn perigo" data-m="sim">Cancelar inventário</button><button class="btn sec2" data-m="nao">Voltar</button>', { nao: fecharModal, sim: () => { S.cancelarInventario(loja); fecharModal(); ui.invBusca = ''; toast('Inventário cancelado.'); ir('#/inventario'); } })
    } };
  }
  // PDF A4: todos os produtos por categoria com sistema, contado, diferença e situação
  const alcanceSel = (E, prods) => { const ns = E.pids.map((id) => (prods.find((p) => p.id === id) || {}).nome).filter(Boolean); return E.cats.concat(ns.length <= 3 ? ns : ns.slice(0, 2).concat(['+ ' + (ns.length - 2) + ' itens'])).join(', '); };
  // Folha A4 para contar no papel (às cegas: sem o saldo do sistema), por categoria, com espaço para escrever
  async function folhaContagemPdf(loja, linhas, alcance, botao) {
    if (!linhas.length) { toast('Nenhum produto para imprimir.'); return; }
    if (botao) { botao.disabled = true; botao.textContent = 'Gerando…'; }
    const K = 5, W = 210, H = 297, M = 12, pags = [], hoje = new Date(), LH = 8.5;
    let c, ctx, y;
    const mm = (v) => v * K, f = (peso, t) => { ctx.font = peso + ' ' + mm(t).toFixed(1) + 'px "DM Sans", Arial, sans-serif'; };
    const cortar = (t, max) => { t = String(t == null ? '' : t); if (ctx.measureText(t).width <= mm(max)) return t; while (t.length > 1 && ctx.measureText(t + '…').width > mm(max)) t = t.slice(0, -1); return t + '…'; };
    const cols = [['', 7], ['Produto', 84], ['Unid.', 15], ['Quantidade contada', 42], ['Obs.', W - 2 * M - 148]];
    const nova = () => { c = document.createElement('canvas'); c.width = mm(W); c.height = mm(H); ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000'; pags.push(c); y = M;
      if (pags.length > 1) { f('400', 2.8); ctx.fillStyle = '#555'; ctx.fillText('Folha de contagem ' + loja + ' · ' + S.fmtData(hoje) + ' (continuação)', mm(M), mm(y + 3)); ctx.fillStyle = '#000'; y += 7; } };
    const cab = () => { ctx.fillStyle = '#eee'; ctx.fillRect(mm(M), mm(y), mm(W - 2 * M), mm(6.5)); ctx.fillStyle = '#000'; f('700', 2.7); let x = M; cols.forEach((co) => { ctx.fillText(co[0], mm(x + 1.5), mm(y + 4.4)); x += co[1]; }); y += 6.5; };
    nova();
    f('700', 7); ctx.fillText('FOLHA DE CONTAGEM', mm(M), mm(y + 7));
    ctx.textAlign = 'right'; f('700', 4.5); ctx.fillText(loja, mm(W - M), mm(y + 5)); f('400', 3); ctx.fillText(S.fmtData(hoje) + ' · ' + linhas.length + ' produtos', mm(W - M), mm(y + 10)); ctx.textAlign = 'left';
    if (alcance) { f('400', 3); ctx.fillText(cortar('Parcial: ' + alcance, 120), mm(M), mm(y + 12)); }
    y += 16;
    f('400', 2.9); ctx.fillStyle = '#333'; ctx.fillText('Conte cada produto e escreva a quantidade na unidade indicada. Depois lance no app em Estoque › Inventário.', mm(M), mm(y + 3)); ctx.fillStyle = '#000'; y += 6;
    const sw = (W - 2 * M - 8) / 2;
    [['Quem contou', ''], ['Horário', '']].forEach(([t], k) => { const x = M + k * (sw + 8); ctx.fillRect(mm(x), mm(y + 9), mm(sw), mm(0.25)); f('400', 2.7); ctx.fillText(t, mm(x), mm(y + 12.5)); });
    y += 16;
    let cat = null;
    linhas.forEach((l) => {
      if (l.categoria !== cat) { if (y + 6 + 6.5 + LH > H - M - 6) nova(); cat = l.categoria; y += 2; f('700', 3.6); ctx.fillText(cat, mm(M), mm(y + 4)); y += 6; cab(); }
      if (y + LH > H - M - 6) { nova(); cab(); }
      let x = M;
      ctx.strokeStyle = '#000'; ctx.lineWidth = mm(0.25); ctx.strokeRect(mm(x + 1.5), mm(y + 2.2), mm(4), mm(4)); x += cols[0][1];
      f('400', 3.1); ctx.fillText(cortar(l.nome, cols[1][1] - 3), mm(x + 1.5), mm(y + 5.6)); x += cols[1][1];
      f('700', 3); ctx.fillText(String(l.unidade || '').toLowerCase(), mm(x + 1.5), mm(y + 5.6)); x += cols[2][1];
      ctx.strokeStyle = '#888'; ctx.strokeRect(mm(x + 1), mm(y + 1), mm(cols[3][1] - 4), mm(LH - 2)); x += cols[3][1];
      ctx.fillStyle = '#ccc'; ctx.fillRect(mm(M), mm(y + LH - 0.2), mm(W - 2 * M), 1); ctx.fillStyle = '#000';
      y += LH;
    });
    pags.forEach((pc, i) => { const cx = pc.getContext('2d'); cx.font = '400 ' + mm(2.4) + 'px "DM Sans", Arial, sans-serif'; cx.fillStyle = '#555'; cx.fillText('Folha de contagem ' + loja + ' · ' + S.fmtData(hoje) + ' · página ' + (i + 1) + ' de ' + pags.length, mm(M), mm(H - 6)); });
    const bytes = Pdf.gerar(pags, pags.map((_, i) => ({ img: i, wMm: 210, hMm: 297 })), 0.9);
    const x = await salvarArquivo('folha-contagem-' + nomeArquivo(loja) + '-' + S.diaKey(hoje) + '.pdf', bytes);
    if (botao) atualizar();
    if (x === 'ok') toast('Folha de contagem salva. Abra e imprima em A4.'); else if (x === 'recusado') toast('PDF não salvo.');
  }
  async function inventarioPdf(r, botao) {
    if (botao) { botao.disabled = true; botao.textContent = 'Gerando…'; }
    const K = 5, W = 210, H = 297, M = 12, pags = [];
    let c, ctx, y;
    const mm = (v) => v * K, f = (peso, t) => { ctx.font = peso + ' ' + mm(t).toFixed(1) + 'px "DM Sans", Arial, sans-serif'; };
    const cortar = (t, max) => { t = String(t == null ? '' : t); if (ctx.measureText(t).width <= mm(max)) return t; while (t.length > 1 && ctx.measureText(t + '…').width > mm(max)) t = t.slice(0, -1); return t + '…'; };
    const d = new Date(r.finalizadoEm);
    const nova = () => { c = document.createElement('canvas'); c.width = mm(W); c.height = mm(H); ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000'; pags.push(c); y = M;
      if (pags.length > 1) { f('400', 2.8); ctx.fillStyle = '#555'; ctx.fillText('Inventário ' + (r.loja || '') + ' · ' + S.fmtData(d) + ' (continuação)', mm(M), mm(y + 3)); ctx.fillStyle = '#000'; y += 8; } };
    const cols = [['Produto', 70], ['Unid.', 14], ['Sistema', 24, true], ['Contado', 24, true], ['Diferença', 24, true], ['Situação', 30]];
    const cab = () => { ctx.fillStyle = '#eee'; ctx.fillRect(mm(M), mm(y), mm(W - 2 * M), mm(6.5)); ctx.fillStyle = '#000'; f('700', 2.7); let x = M;
      cols.forEach((co) => { ctx.textAlign = co[2] ? 'right' : 'left'; ctx.fillText(co[0], mm(co[2] ? x + co[1] - 1.5 : x + 1.5), mm(y + 4.4)); x += co[1]; }); ctx.textAlign = 'left'; y += 6.5; };
    nova();
    f('700', 7); ctx.fillText(r.alcance ? 'INVENTÁRIO PARCIAL' : 'INVENTÁRIO', mm(M), mm(y + 7)); if (r.alcance) { f('400', 3); ctx.fillText(cortar(r.alcance, 95), mm(M), mm(y + 12)); } ctx.textAlign = 'right'; f('700', 4.5); ctx.fillText(r.loja || '', mm(W - M), mm(y + 6)); f('400', 2.8); ctx.fillText('Finalizado em ' + S.fmtData(d) + ' ' + S.fmtHora(d) + (r.por ? ' · ' + r.por : ''), mm(W - M), mm(y + 11)); ctx.textAlign = 'left';
    y += 16;
    const res = [['BATERAM', r.bateu, '#1E7F4F'], ['FALTARAM', r.faltou, '#B3261E'], ['SOBRARAM', r.sobrou, '#1D4ED8'], ['NÃO CONTADOS', r.naoContados, '#555']], bw = (W - 2 * M - 9) / 4;
    res.forEach(([t, n, cor], k) => { const x = M + k * (bw + 3); ctx.strokeStyle = '#000'; ctx.lineWidth = mm(0.25); ctx.strokeRect(mm(x), mm(y), mm(bw), mm(13)); ctx.fillStyle = cor; f('700', 6); ctx.fillText(String(n), mm(x + 3), mm(y + 7.5)); f('700', 2.4); ctx.fillText(t, mm(x + 3), mm(y + 11.2)); ctx.fillStyle = '#000'; });
    y += 18;
    let cat = null;
    r.itens.forEach((i) => {
      if (i.categoria !== cat) { if (y + 16 > H - M - 6) nova(); cat = i.categoria; y += 2; f('700', 3.6); ctx.fillText(cat, mm(M), mm(y + 4)); y += 6; cab(); }
      if (y + 6.5 > H - M - 6) { nova(); cab(); }
      const st = SIT_INV[i.situacao], cor = { bateu: '#1E7F4F', faltou: '#B3261E', sobrou: '#1D4ED8', nao: '#666' }[i.situacao];
      const vals = [i.nome, i.unidade.toLowerCase(), S.fmtNum(i.sistema), i.contado == null ? '—' : S.fmtNum(i.contado), i.dif == null ? '—' : (i.dif > 0 ? '+' : i.dif < 0 ? '−' : '') + S.fmtNum(Math.abs(i.dif)), st[0]];
      let x = M; f('400', 2.9);
      vals.forEach((v, j) => { const co = cols[j]; if (j >= 4) { ctx.fillStyle = cor; if (j === 5) f('700', 2.9); } ctx.textAlign = co[2] ? 'right' : 'left'; ctx.fillText(cortar(v, co[1] - 3), mm(co[2] ? x + co[1] - 1.5 : x + 1.5), mm(y + 4.4)); ctx.fillStyle = '#000'; x += co[1]; });
      ctx.textAlign = 'left'; ctx.fillStyle = '#ccc'; ctx.fillRect(mm(M), mm(y + 6.3), mm(W - 2 * M), 1); ctx.fillStyle = '#000';
      y += 6.5;
    });
    if (y > H - M - 30) nova();
    y += 10; const sw = (W - 2 * M - 8) / 2;
    [['Responsável pela contagem', r.por || ''], ['Conferido por (gerente)', '']].forEach(([t, nome], k) => { const x = M + k * (sw + 8); ctx.fillRect(mm(x), mm(y + 12), mm(sw), mm(0.25)); f('400', 2.7); ctx.fillText(t, mm(x), mm(y + 16)); if (nome) { f('400', 3); ctx.fillText(nome, mm(x), mm(y + 10)); } });
    pags.forEach((pc, i) => { const cx = pc.getContext('2d'); cx.font = '400 ' + mm(2.4) + 'px "DM Sans", Arial, sans-serif'; cx.fillStyle = '#555'; cx.fillText('Inventário ' + (r.loja || '') + ' · ' + S.fmtData(d) + ' · página ' + (i + 1) + ' de ' + pags.length, mm(M), mm(H - M + 2)); });
    const bytes = Pdf.gerar(pags, pags.map((_, i) => ({ img: i, wMm: 210, hMm: 297 })), 0.9);
    const x = await salvarArquivo('inventario-' + nomeArquivo(r.loja || 'loja') + '-' + S.diaKey(d) + '.pdf', bytes);
    if (botao) atualizar();
    if (x === 'ok') toast('PDF do inventário salvo.'); else if (x === 'recusado') toast('PDF não salvo.');
  }
  async function planilhaInventario(loja, r) {
    const q = (x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"', n = (x) => x == null ? '' : String(Number(x) || 0).replace('.', ',');
    const rows = [['Loja', 'Categoria', 'Produto', 'Unidade', 'Sistema', 'Contado', 'Diferença', 'Situação', 'Contado por']].concat(r.itens.map((i) => [loja, i.categoria, i.nome, i.unidade, n(i.sistema), n(i.contado), n(i.dif), SIT_INV[i.situacao][0], i.por || '']));
    const res = await salvarArquivo('inventario-' + nomeArquivo(loja) + '-' + S.diaKey(new Date(r.finalizadoEm)) + '.csv', '﻿' + rows.map((x) => x.map(q).join(';')).join('\r\n'));
    if (res === 'ok') toast('Planilha salva.');
  }

  // ===== Conferir produção: sai o insumo bruto (kg) e entram as porções =====
  const lojaDoLanc = (l) => l.loja || (S.matriz() || {}).nome;
  const prodPendentes = () => S.lancs().filter((l) => l.status !== 'cancelado' && !l.troca && (!l.conferido || l.conferido.desfeito) && S.norm(lojaDoLanc(l)) === S.norm(S.minhaLoja()) && l.dia >= S.diaKey(S.addDias(new Date(), -7)))
    .sort((a, b) => String(b.manipulacao).localeCompare(String(a.manipulacao)));
  const PALAVRAS_PORCAO = /\b(porcao|porcoes|porc|grande|pequena|pequeno|media|medio|bisnaga|pote|fatiad[ao]|desfiad[ao]|cubos?|ralad[ao]|picad[ao]|congelad[ao]|cozid[ao]|peca|balde|lata|manta|kg)\b/g;
  function palpiteInsumo(l, itens) {
    const p = S.produto(l.produtoId);
    if (p && p.estoque && p.estoque.insumo) { const x = itens.find((i) => S.norm(i.nome) === S.norm(p.estoque.insumo)); if (x) return x; }
    const pal = nomeCusto(l.produtoNome).replace(PALAVRAS_PORCAO, ' ').split(/\s+/).filter((w) => w.length > 2);
    if (!pal.length) return null;
    let melhor = null, nota = 0;
    itens.forEach((i) => { const n = nomeCusto(i.nome); let k = pal.filter((w) => n.split(/\s+/).includes(w)).length; if (!k) return; if (/brut/i.test(i.grupo)) k += 0.5; if (n.split(/\s+/)[0] === pal[0]) k += 0.5; if (k > nota) { nota = k; melhor = i; } });
    return melhor;
  }
  function conferirLancModal(lx, depois) {
    // aceita uma produção ou várias do mesmo produto (conferência pelo total)
    const ls = Array.isArray(lx) ? lx : [lx], l = ls[0], varios = ls.length > 1;
    const qTot = Math.round(ls.reduce((a, x) => a + (Number(x.qtdProd) || 0), 0) * 1000) / 1000, pTot = ls.reduce((a, x) => a + (Number(x.porcoes) || 0), 0);
    const loja = lojaDoLanc(l), doc = S.estoqueRel(loja), p = S.produto(l.produtoId);
    const insumos = ((doc && doc.itens) || []).filter((i) => /^(KG|L|G)$/i.test(String(i.unidade || ''))).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const palpite = palpiteInsumo(l, insumos);
    const entra = (p && p.estoque && p.estoque.entraComo) || l.produtoNome;
    const porc = pTot;
    const d = new Date(l.manipulacao);
    modal('<h3>Conferir produção' + (varios ? ' · total do dia' : '') + '</h3><p style="margin:0"><b>' + esc(l.produtoNome) + '</b><br><span class="dica">' + (varios ? plural(ls.length, 'lote', 'lotes') + ' (' + esc(ls.map((x) => x.lote).join(', ')) + ') · ' + S.fmtData(d, true) : 'Lote ' + esc(l.lote) + ' · ' + S.fmtData(d, true) + ' ' + S.fmtHora(d) + (l.responsavel ? ' · ' + esc(l.responsavel) : '')) + ' · ' + esc(loja) + '</span></p>' +
      '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;border-left:4px solid #9A3412"><b style="color:#9A3412">− Sai do estoque (insumo bruto)</b>' +
      '<select id="cp-ins" class="inp"><option value="">Não tirar insumo</option>' + insumos.map((i) => '<option value="' + esc(i.nome) + '" data-un="' + esc(i.unidade) + '"' + (palpite && palpite.id === i.id ? ' selected' : '') + '>' + esc(i.nome) + ' (tem ' + fmtQ(i.atual, i.unidade) + ')</option>').join('') + '</select>' +
      '<label class="lbl" for="cp-kg" style="margin:0">Quantidade usada (' + esc(l.unidade || 'kg') + ')</label><input id="cp-kg" class="inp" inputmode="decimal" value="' + esc(String(qTot || '').replace('.', ',')) + '"></div>' +
      '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;border-left:4px solid var(--green)"><b style="color:var(--green)">+ Entra no estoque</b>' +
      '<input id="cp-ent" class="inp" value="' + esc(entra.toUpperCase()) + '" aria-label="Item que entra">' +
      '<label class="lbl" for="cp-q" style="margin:0">' + (porc ? 'Porções' : 'Quantidade (' + esc(l.unidade || 'kg') + ')') + '</label><input id="cp-q" class="inp" inputmode="decimal" value="' + esc(String(porc || qTot || '').replace('.', ',')) + '"></div>' +
      (!insumos.length ? '<div class="aviso warn" style="margin:0">' + esc(loja) + ' ainda não tem insumos em kg no estoque. Importe o relatório da Saipos ou lance uma entrada.</div>' : '') +
      (S.ehAdmin && l.produtoId ? '<label style="display:flex;gap:10px;align-items:center;font-size:14px"><input type="checkbox" id="cp-lembrar" checked style="width:20px;height:20px;accent-color:var(--green)">Lembrar o insumo para este produto</label>' : '') +
      '<div class="msg-erro" id="cp-err" hidden></div><button class="btn" data-m="ok">Conferir e lançar no estoque</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      ok: (b, m) => {
        const sel = $('#cp-ins', m), opt = sel.selectedOptions[0];
        const c = { insumo: sel.value, unidadeInsumo: opt ? opt.dataset.un || '' : '', kg: S.num($('#cp-kg', m).value), entraComo: $('#cp-ent', m).value.trim(), qtdEntra: S.num($('#cp-q', m).value), unidadeEntra: porc ? 'UN' : String(l.unidade || 'KG').toUpperCase() };
        // no total do dia, divide o insumo e as porções entre os lotes na proporção de cada um
        let restoKg = c.kg, restoQ = c.qtdEntra, r = { ok: true };
        for (let k = 0; k < ls.length && r.ok; k++) {
          const x = ls[k], ult = k === ls.length - 1;
          const fk = qTot > 0 ? (Number(x.qtdProd) || 0) / qTot : 1 / ls.length, fq = pTot > 0 ? (Number(x.porcoes) || 0) / pTot : fk;
          const kg = ult ? Math.round(restoKg * 1000) / 1000 : Math.round(c.kg * fk * 1000) / 1000, q = ult ? Math.round(restoQ * 1000) / 1000 : (porc ? Math.round(c.qtdEntra * fq) : Math.round(c.qtdEntra * fq * 1000) / 1000);
          restoKg -= kg; restoQ -= q;
          r = S.conferirProducao(x.id, Object.assign({}, c, { kg, qtdEntra: q }));
        }
        if (!r.ok) { const e = $('#cp-err', m); e.textContent = r.erro; e.hidden = false; return; }
        const lem = $('#cp-lembrar', m); if (lem && lem.checked && l.produtoId) S.salvarEstoqueProduto(l.produtoId, { insumo: c.insumo, entraComo: c.entraComo });
        fecharModal(); toast('Produção conferida: ' + (c.insumo ? '−' + fmtQ(c.kg, c.unidadeInsumo) + ' ' + c.insumo + ' · ' : '') + '+' + fmtQ(c.qtdEntra, c.unidadeEntra) + ' ' + c.entraComo + '.');
        if (depois) depois(); else atualizar();
      }
    });
  }
  function viewProducao() {
    const loja = S.minhaLoja();
    if (ui.prodVer == null) ui.prodVer = 'pend';
    if (ui.prodData == null) ui.prodData = '7';
    const porData = filtroData(ui.prodData), desde30 = S.diaKey(S.addDias(new Date(), -30));
    const daLoja = (l) => l.status !== 'cancelado' && !l.troca && S.norm(lojaDoLanc(l)) === S.norm(loja) && l.dia >= desde30;
    const pend = S.lancs().filter((l) => daLoja(l) && (!l.conferido || l.conferido.desfeito)).filter(porData).sort((a, b) => String(b.manipulacao).localeCompare(String(a.manipulacao)));
    const feitas = S.lancs().filter((l) => daLoja(l) && l.conferido && !l.conferido.desfeito).filter(porData).sort((a, b) => String(b.dia).localeCompare(String(a.dia)) || String(b.conferido.em).localeCompare(String(a.conferido.em)));
    const lista = ui.prodVer === 'pend' ? pend : feitas, hojeK = S.diaKey(new Date());
    if (ui.prodAgr == null) ui.prodAgr = 'produto';
    // pendentes somadas por produto em cada dia (o montante lançado)
    const grupos = [];
    if (ui.prodVer === 'pend' && ui.prodAgr === 'produto') pend.forEach((l) => { const k = l.dia + '|' + (l.produtoId || S.norm(l.produtoNome)) + '|' + l.unidade; let g = grupos.find((x) => x.k === k); if (!g) { g = { k, dia: l.dia, ls: [] }; grupos.push(g); } g.ls.push(l); });
    const comMapa = pend.filter((l) => { const p = S.produto(l.produtoId); return p && p.estoque && p.estoque.insumo; });
    let html = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Conferir produção · ' + esc(loja) + '</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Para cada produção (etiquetas impressas), confira o que foi usado: sai o <b>insumo bruto em kg</b> e entram as <b>porções</b> no estoque. Separado pelo dia da produção (até 30 dias).</p>' +
      filtroDataHtml(ui.prodData, 'prodD') +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group"><button data-a="prodVer" data-v="pend" aria-pressed="' + (ui.prodVer === 'pend') + '">Pendentes · ' + pend.length + '</button><button data-a="prodVer" data-v="feitas" aria-pressed="' + (ui.prodVer === 'feitas') + '">Conferidas · ' + feitas.length + '</button></div>' +
      (ui.prodVer === 'pend' ? '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Como ver"><button data-a="prodAgr" data-v="produto" aria-pressed="' + (ui.prodAgr === 'produto') + '">Total por produto</button><button data-a="prodAgr" data-v="lote" aria-pressed="' + (ui.prodAgr === 'lote') + '">Cada lançamento</button></div>' : '') +
      (ui.prodVer === 'pend' && comMapa.length > 1 ? '<button class="btn sec2" data-a="prodTodos">Conferir de uma vez as ' + comMapa.length + ' que já têm insumo definido</button>' : '') + '</div><div class="sec" style="padding-top:0"><div class="lst">';
    let diaAt = '';
    if (grupos.length) {
      html += grupos.map((g, gi) => {
        const l = g.ls[0], q = Math.round(g.ls.reduce((a, x) => a + (Number(x.qtdProd) || 0), 0) * 1000) / 1000, pc = g.ls.reduce((a, x) => a + (Number(x.porcoes) || 0), 0);
        let cab = '';
        if (g.dia !== diaAt) { diaAt = g.dia; cab = '<div class="sec-t" style="padding:10px 0 0"><h2>' + fmtDia(g.dia) + (g.dia === hojeK ? ' · hoje' : '') + '</h2><span class="dica">' + plural(grupos.filter((x) => x.dia === g.dia).length, 'produto pendente', 'produtos pendentes') + '</span></div>'; }
        return cab + '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px"><span style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(l.produtoNome) + '</b><b style="white-space:nowrap">' + fmtQ(q, l.unidade) + (pc ? ' → ' + plural(pc, 'porção', 'porções') : '') + '</b></span>' +
          '<span class="dica" style="margin:0">' + plural(g.ls.length, 'lançamento', 'lançamentos') + ' · lote' + (g.ls.length > 1 ? 's ' : ' ') + esc(g.ls.map((x) => x.lote).join(', ')) + '</span>' +
          '<button class="btn peq" data-a="prodConfG" data-v="' + gi + '">Conferir' + (g.ls.length > 1 ? ' o total' : '') + '</button></div>';
      }).join('');
    } else
    html += lista.length ? lista.map((l) => {
      const d = new Date(l.manipulacao), c = l.conferido;
      let cab = '';
      if (l.dia !== diaAt) { diaAt = l.dia; const nD = lista.filter((x) => x.dia === l.dia).length; cab = '<div class="sec-t" style="padding:10px 0 0"><h2>' + fmtDia(l.dia) + (l.dia === hojeK ? ' · hoje' : '') + '</h2><span class="dica">' + plural(nD, ui.prodVer === 'pend' ? 'pendente' : 'conferida', ui.prodVer === 'pend' ? 'pendentes' : 'conferidas') + '</span></div>'; }
      return cab + '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px"><span style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(l.produtoNome) + '</b><span class="dica" style="margin:0;white-space:nowrap">' + S.fmtHora(d) + '</span></span>' +
        '<span class="dica" style="margin:0">Lote ' + esc(l.lote) + ' · ' + fmtQ(l.qtdProd, l.unidade) + (l.porcoes ? ' → ' + plural(l.porcoes, 'porção', 'porções') : '') + (l.responsavel ? ' · ' + esc(l.responsavel) : '') + '</span>' +
        (c && !c.desfeito ? '<span style="font-size:14px">' + (c.insumo ? '<span style="color:#9A3412">−' + fmtQ(c.kg, c.unidadeInsumo) + ' ' + esc(c.insumo) + '</span> · ' : '') + '<span style="color:var(--green)">+' + fmtQ(c.qtdEntra, c.unidadeEntra) + ' ' + esc(c.entraComo) + '</span><br><span class="dica">Conferido por ' + esc(c.por || '') + ' ' + S.fmtHora(new Date(c.em)) + '</span></span>' +
          (S.ehAdmin ? '<button class="lnk perigo" data-a="prodDesf" data-v="' + l.id + '" style="align-self:flex-start;min-height:0;padding:2px 0">Desfazer conferência</button>' : '')
          : '<button class="btn peq" data-a="prodConf" data-v="' + l.id + '">Conferir</button>') + '</div>';
    }).join('') : '<div class="vazio">' + (ui.prodVer === 'pend' ? 'Nenhuma produção pendente de conferência nesse período.' : 'Nenhuma conferida nesse período.') + '</div>';
    html += '</div></div>';
    return { html, semNav: true, acoes: {
      prodVer: (b) => { ui.prodVer = b.dataset.v; atualizar(); },
      prodD: (b) => { ui.prodData = b.dataset.v; atualizar(); },
      change: (el) => { if (el.dataset.dia === 'prodD') { ui.prodData = el.value || '7'; atualizar(); } },
      prodConf: (b) => { const l = S.lancamento(b.dataset.v); if (l) conferirLancModal(l); },
      prodConfG: (b) => { const g = grupos[Number(b.dataset.v)]; if (g) conferirLancModal(g.ls.length > 1 ? g.ls : g.ls[0]); },
      prodAgr: (b) => { ui.prodAgr = b.dataset.v; atualizar(); },
      prodDesf: (b) => modal('<h3>Desfazer a conferência?</h3><p>O insumo volta e as porções saem do estoque.</p><button class="btn perigo" data-m="sim">Desfazer</button><button class="btn sec2" data-m="nao">Voltar</button>', { nao: fecharModal, sim: () => { S.desfazerConferencia(b.dataset.v); fecharModal(); toast('Conferência desfeita.'); atualizar(); } }),
      prodTodos: () => modal('<h3>Conferir ' + comMapa.length + ' produções?</h3><p>Usa o insumo já definido em cada produto e as quantidades das etiquetas (kg usado e porções).</p><button class="btn" data-m="sim">Conferir todas</button><button class="btn sec2" data-m="nao">Voltar</button>', { nao: fecharModal, sim: () => {
        let ok = 0; const erros = [];
        comMapa.forEach((l) => { const p = S.produto(l.produtoId), doc = S.estoqueRel(lojaDoLanc(l)), ins = doc && doc.itens.find((i) => S.norm(i.nome) === S.norm(p.estoque.insumo));
          const r = S.conferirProducao(l.id, { insumo: p.estoque.insumo, unidadeInsumo: ins ? ins.unidade : '', kg: Number(l.qtdProd) || 0, entraComo: p.estoque.entraComo || l.produtoNome, qtdEntra: Number(l.porcoes) || Number(l.qtdProd) || 0, unidadeEntra: Number(l.porcoes) ? 'UN' : String(l.unidade || 'KG').toUpperCase() });
          if (r.ok) ok++; else erros.push(l.produtoNome); });
        fecharModal(); toast(plural(ok, 'produção conferida', 'produções conferidas') + (erros.length ? ' · ' + erros.length + ' com problema' : '') + '.'); atualizar(); } })
    } };
  }

  // Contagem geral: digita o que contou em cada item e salva tudo de uma vez
  const rascCont = {};
  function viewContagem() {
    const loja = S.minhaLoja(), doc = S.estoqueRel(loja);
    if (!doc) { setTimeout(() => ir('#/estoque'), 0); return { html: '', semNav: true }; }
    const rc = rascCont[loja] = rascCont[loja] || {};
    if (ui.contBusca == null) ui.contBusca = '';
    const b = S.norm(ui.contBusca);
    const itens = doc.itens.filter((i) => !b || S.norm(i.nome).includes(b) || S.norm(i.grupo).includes(b));
    const n = Object.keys(rc).filter((k) => rc[k] !== '').length;
    let html = '<header class="hdr sub"><a class="voltar" href="#/estoque" aria-label="Voltar">' + I.voltar + '</a><h1>Contagem · ' + esc(loja) + '</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Digite o que contou. Itens em branco não mudam. A contagem vale a partir de agora: as próximas importações somam só o que acontecer depois.</p>' +
      '<input class="inp" id="ct-busca" placeholder="Buscar ingrediente ou grupo" value="' + esc(ui.contBusca) + '"></div><div class="sec" style="padding-top:0"><div class="lst">';
    let grupo = null;
    itens.forEach((i) => {
      if (i.grupo !== grupo) { grupo = i.grupo; html += '<div class="dica" style="margin:8px 0 0;font-weight:700">' + esc(grupo || 'Sem grupo') + '</div>'; }
      html += '<div class="card linha" style="padding:8px 10px 8px 14px"><span class="tx"><span class="t1">' + esc(i.nome) + '</span><span class="t2">no app: ' + fmtQ(i.atual, i.unidade) + (i.contadoEm ? '' : ' · sem contagem') + '</span></span>' +
        '<input class="inp" data-ct="' + esc(i.id) + '" inputmode="decimal" value="' + esc(rc[i.id] || '') + '" aria-label="Contado de ' + esc(i.nome) + '" style="width:84px;text-align:right;font-weight:700"><span class="dica" style="min-width:24px">' + esc(String(i.unidade || '').toLowerCase()) + '</span></div>';
    });
    html += '</div></div><div class="rodape-fixo"><button class="btn" data-a="salvarCont"' + (n ? '' : ' disabled') + '>Salvar contagem' + (n ? ' (' + n + ')' : '') + '</button></div>';
    return { html, semNav: true, acoes: {
      input: (el) => {
        if (el.id === 'ct-busca') { ui.contBusca = el.value; atualizar(); return; }
        if (el.dataset.ct) { rc[el.dataset.ct] = el.value.trim(); const bt = $('[data-a=salvarCont]'); const k = Object.keys(rc).filter((x) => rc[x] !== '').length; if (bt) { bt.disabled = !k; bt.textContent = 'Salvar contagem' + (k ? ' (' + k + ')' : ''); } }
      },
      salvarCont: () => {
        const contas = {}; Object.keys(rc).forEach((k) => { if (rc[k] !== '') contas[k] = S.num(rc[k]); });
        const k = S.contagemEstoque(loja, contas); delete rascCont[loja]; ui.contBusca = '';
        toast(plural(k, 'item contado', 'itens contados') + '.'); ir('#/estoque');
      }
    } };
  }

  function viewNovaReq() {
    const lojas = S.estoqueLojas();
    if (!ui.reqLoja || !lojas.some((l) => l.id === ui.reqLoja)) ui.reqLoja = lojas.length ? lojas[0].id : null;
    const doc = lojas.find((l) => l.id === ui.reqLoja);
    const faltas = doc ? faltasDaLoja(doc) : [];
    const rasc = rascReq[ui.reqLoja] = rascReq[ui.reqLoja] || {};
    let html = '<header class="hdr sub"><a class="voltar" href="#/req" aria-label="Voltar">' + I.voltar + '</a><h1>Sugestão pelo estoque</h1></header><div class="sec">' + statusEstoqueHtml();
    if (lojas.length) {
      html += '<div class="chips" role="group" aria-label="Loja">' + lojas.map((l) => '<button class="chip" data-a="loja" data-v="' + esc(l.id) + '" aria-pressed="' + (l.id === ui.reqLoja) + '">' + esc(nomeLoja(l.id)) + '</button>').join('') + '</div>';
      const fator = Number(S.config().saipos.fator) || 1;
      html += '<p class="dica" style="margin:0">Itens de <b>' + esc(nomeLoja(ui.reqLoja)) + '</b> abaixo do mínimo' + (fator !== 1 ? ' (completando até ' + S.fmtNum(fator) + '× o mínimo)' : '') + '. Ajuste as quantidades e gere a requisição.</p>';
      if (!faltas.length) html += '<div class="vazio">Nenhum item abaixo do mínimo nesta loja.</div>';
      else {
        html += '<div class="lst">' + faltas.map((i) => {
          const r = rasc[i.id] || {}, fora = !!r.fora, q = r.qtd != null ? r.qtd : String(i.sugerido).replace('.', ',');
          return '<div class="card linha" style="padding:10px 10px 10px 14px' + (fora ? ';opacity:.5' : '') + '"><span class="tx"><span class="t1">' + esc(i.nome) + '</span><span class="t2">' + (i.grupo ? esc(i.grupo) + ' · ' : '') + 'tem ' + fmtQ(i.atual, i.unidade) + ' · mínimo ' + fmtQ(i.minimo, i.unidade) + '</span></span>' +
            '<input class="inp" data-q="' + esc(i.id) + '" inputmode="decimal" value="' + esc(q) + '" aria-label="Quantidade de ' + esc(i.nome) + '" style="width:74px;text-align:right;font-weight:700"' + (fora ? ' disabled' : '') + '><span class="dica" style="min-width:24px">' + esc(String(i.unidade || '').toLowerCase()) + '</span>' +
            '<input type="checkbox" data-a="fora" data-v="' + esc(i.id) + '" aria-label="Incluir ' + esc(i.nome) + '" style="width:22px;height:22px;accent-color:var(--green)"' + (fora ? '' : ' checked') + '></div>';
        }).join('') + '</div>';
      }
    }
    const n = faltas.filter((i) => !(rasc[i.id] || {}).fora).length;
    html += '</div>' + (faltas.length ? '<div class="rodape-fixo"><button class="btn wpp" data-a="gerar" data-w="1"' + (n ? '' : ' disabled') + '>' + I.wpp + 'Gerar e enviar pelo WhatsApp</button><button class="btn sec2" data-a="gerar"' + (n ? '' : ' disabled') + '>Gerar requisição (' + plural(n, 'item', 'itens') + ')</button></div>' : '');
    return { html, semNav: true, acoes: {
      loja: (b) => { ui.reqLoja = b.dataset.v; atualizar(); },
      fora: (el) => { const r = rasc[el.dataset.v] = rasc[el.dataset.v] || {}; r.fora = !r.fora; atualizar(); },
      input: (el) => { if (el.dataset.q) { const v = el.value.replace(/[^\d,.]/g, ''); if (v !== el.value) el.value = v; (rasc[el.dataset.q] = rasc[el.dataset.q] || {}).qtd = v; } },
      gerar: (b) => {
        const itens = faltas.filter((i) => !(rasc[i.id] || {}).fora).map((i) => {
          const r = rasc[i.id] || {}, q = r.qtd != null ? Number(String(r.qtd).replace(',', '.')) : i.sugerido;
          return { id: i.id, nome: i.nome, grupo: i.grupo || '', unidade: i.unidade, atual: i.atual, minimo: i.minimo, sugerido: i.sugerido, qtd: q };
        }).filter((i) => i.qtd > 0);
        if (!itens.length) { toast('Coloque alguma quantidade.'); return; }
        const r = S.novaReq(ui.reqLoja, itens);
        r.lojaNome = nomeLoja(ui.reqLoja); S.salvarReq(r);
        delete rascReq[ui.reqLoja];
        toast('Requisição ' + r.numero + ' criada.'); ir('#/req/' + r.id);
        if (b && b.dataset.w) enviarWhatsApp('requisicao-' + r.numero + '-' + nomeArquivo(r.lojaNome) + '.csv', planilhaReq(r), textoReq(r));
      }
    } };
  }

  // ---------- Requisições e retiradas por leitura (QR / código de barras) ----------
  const TIPO_R = { requisicao: 'Requisição de estoque', retirada: 'Retirada de estoque' };
  const STATUS_L = { aberta: ['Lendo itens', 'a'], enviada: ['Enviada', 'r'] };
  function textoLeitura(r) {
    const d = new Date(r.criadoEm);
    let x = (TIPO_R[r.tipo] || 'Requisição') + ' ' + r.numero + ' — ' + r.lojaNome + (r.para ? ' → ' + r.para : '') + '\n' +
      S.fmtData(d) + ' ' + S.fmtHora(d) + (r.criadoPor ? ' · ' + r.criadoPor : '') + '\n\n';
    r.itens.forEach((i) => { x += '• ' + i.produtoNome + ': ' + unItem(i, qtdItem(i)) + (i.tipo === 'etiqueta' ? ' (lote ' + i.lote + (i.porcoesPorEtq ? ', ' + qtdItem(i) * i.porcoesPorEtq + ' porções' : '') + ')' : '') + '\n'; });
    if (r.obs) x += '\nObs.: ' + r.obs + '\n';
    return x;
  }
  function planilhaLeitura(r) {
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const loja = S.lojaPorNome(r.lojaNome) || {};
    const cab = ['Tipo', 'Número', 'Data', 'Loja', 'CNPJ', 'Para / setor', 'Feito por', 'Item', 'Tipo do item', 'Lote', 'Validade', 'Quantidade', 'Unidade', 'Porções', 'Código'];
    const d = new Date(r.criadoEm);
    const rows = r.itens.map((i) => [TIPO_R[r.tipo] || '', r.numero, S.fmtData(d) + ' ' + S.fmtHora(d), r.lojaNome, loja.cnpj || '', r.para || '', r.criadoPor || '', i.produtoNome,
      { etiqueta: 'Etiqueta de produção', insumo: 'Insumo', avulso: 'Avulso' }[i.tipo] || i.tipo, i.lote || '', i.validade ? S.fmtData(new Date(i.validade)) : '', qtdItem(i),
      i.tipo === 'etiqueta' ? 'etiqueta' : 'un', i.tipo === 'etiqueta' && i.porcoesPorEtq ? qtdItem(i) * i.porcoesPorEtq : '', i.codigo || '']);
    return '﻿' + [cab].concat(rows).map((x) => x.map(q).join(';')).join('\r\n');
  }
  // E-mail: abre o app de e-mail já com destinatários, assunto e a lista (os mesmos destinatários do relatório diário).
  function enviarEmail(assunto, texto) {
    const r = S.config().relatorioEmail || {};
    const dest = ((r.configurado || (r.destinatarios || []).length) ? r.destinatarios : [FirebaseSync.DONO]).join(',');
    const url = 'mailto:' + dest + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(texto.slice(0, 1800));
    try { window.location.href = url; } catch (e) { window.open(url, '_blank'); }
  }

  function viewHubReq() {
    const todas = S.requisicoes();
    if (ui.reqFiltro == null) ui.reqFiltro = '';
    const lista = (ui.reqFiltro ? todas.filter((r) => S.norm(r.lojaNome) === S.norm(ui.reqFiltro)) : todas).filter(filtroData(ui.reqData));
    const abertas = (n) => todas.filter((r) => (r.status === 'aberta' || r.status === 'separando') && (!n || S.norm(r.lojaNome) === S.norm(n))).length;
    if (!S.vendoMatriz()) ui.reqFiltro = '';
    const abas = !S.vendoMatriz() ? '' : '<div class="chips" role="tablist" aria-label="Loja" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px">' +
      [['', 'Todas']].concat(S.lojas().filter((l) => S.norm(l.nome) !== S.norm(S.minhaLoja())).map((l) => [l.nome, l.nome])).map(([v, t]) => { const n = abertas(v);
        return '<button class="chip" role="tab" data-a="filtro" data-v="' + esc(v) + '" aria-pressed="' + (S.norm(ui.reqFiltro) === S.norm(v)) + '" style="white-space:nowrap">' + esc(t) + (n ? ' <b>' + n + '</b>' : '') + '</button>'; }).join('') + '</div>';
    const item = (r) => {
      const d = new Date(r.criadoEm), leit = r.modo === 'leitura';
      const st = leit ? (STATUS_L[r.status] || ['', '']) : (STATUS_R[r.status] || ['', '']);
      const tipo = leit ? (TIPO_R[r.tipo] || 'Requisição') : 'Pelo estoque (Saipos)';
      const n = leit ? r.itens.reduce((s2, i) => s2 + qtdItem(i), 0) : r.itens.length;
      return '<a class="lst-item" href="#/req/' + r.id + '"><span style="color:var(--green)">' + I.nav.req + '</span><span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + esc(tipo) + ' · ' + esc(r.numero) + '</span>' +
        '<span class="dica">' + esc(r.lojaNome) + (r.para ? ' → ' + esc(r.para) : '') + ' · ' + S.fmtData(d, true) + ' ' + S.fmtHora(d) + ' · ' + plural(n, leit ? 'volume' : 'item', leit ? 'volumes' : 'itens') + '</span></span><span class="pill ' + st[1] + '">' + st[0] + '</span></a>';
    };
    const abertasL = lista.filter((r) => r.status === 'aberta' || r.status === 'separando'), feitas = lista.filter((r) => !(r.status === 'aberta' || r.status === 'separando'));
    let html = '<header class="hdr"><h1><span class="sup">Bipe o QR ou o código de barras</span>Requisições</h1></header><div class="sec">' +
      '<div class="grid2"><button class="btn" data-a="nova" data-v="requisicao">' + I.camera + 'Requisição</button><button class="btn" data-a="nova" data-v="retirada">' + I.camera + 'Retirada</button></div>' +
      '<a class="btn sec2" href="#/req/saipos">Sugestão pelo estoque</a>' +
      '<p class="dica" style="margin:0">Leia o QR das etiquetas e o código de barras dos insumos que estão saindo. No fim, envie a lista por WhatsApp ou e-mail.</p>' + abas + filtroDataHtml(ui.reqData, 'dataR') + '</div>';
    if (abertasL.length) html += '<div class="sec-t"><h2>Em andamento</h2></div><div class="sec"><div class="lst">' + abertasL.map(item).join('') + '</div></div>';
    if (feitas.length) html += '<div class="sec-t"><h2>Enviadas (60 dias)</h2></div><div class="sec"><div class="lst">' + feitas.slice(0, 50).map(item).join('') + '</div></div>';
    if (!lista.length) html += '<div class="sec"><div class="vazio">' + (ui.reqData && ui.reqData !== 'todas' ? 'Nenhuma requisição nesse período.' : 'Nenhuma requisição ainda.') + '</div></div>';
    return { html, aba: 'req', acoes: {
      dataR: (b) => { ui.reqData = b.dataset.v; atualizar(); },
      change: (el) => { if (el.dataset.dia === 'dataR') { ui.reqData = el.value || 'todas'; atualizar(); } },
      filtro: (b) => { ui.reqFiltro = b.dataset.v; atualizar(); },
      nova: (b) => {
        const r = S.novaReq(S.minhaLoja(), []);
        Object.assign(r, { modo: 'leitura', tipo: b.dataset.v, lojaNome: S.minhaLoja(), para: '', obs: '' });
        S.salvarReq(r); ir('#/req/' + r.id);
      }
    } };
  }

  function viewReqLeitura(id) {
    const r = S.requisicao(id);
    if (!r) { setTimeout(() => ir('#/req'), 0); return { html: '', semNav: true }; }
    const aberta = r.status === 'aberta', d = new Date(r.criadoEm);
    const total = r.itens.reduce((s2, i) => s2 + qtdItem(i), 0);
    const porcoes = r.itens.reduce((s2, i) => s2 + (i.tipo === 'etiqueta' ? qtdItem(i) * (i.porcoesPorEtq || 0) : 0), 0);
    const titulo = TIPO_R[r.tipo] || 'Requisição';
    let html = '<header class="hdr sub"><a class="voltar" href="#/req" aria-label="Voltar">' + I.voltar + '</a><h1>' + esc(titulo) + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="card linha"><span class="tx"><span class="t1">' + esc(r.numero) + ' · ' + (STATUS_L[r.status] || [''])[0] + '</span><span class="t2">' + esc(r.lojaNome) + ' · ' + S.fmtData(d) + ' ' + S.fmtHora(d) + (r.criadoPor ? ' · ' + esc(r.criadoPor) : '') + '</span></span></div>' +
      '<div class="campo"><label class="lbl" for="rq-para">' + (r.tipo === 'retirada' ? 'Para qual setor / motivo' : 'Para quem / setor') + '</label><input id="rq-para" class="inp" maxlength="60" value="' + esc(r.para || '') + '" placeholder="' + (r.tipo === 'retirada' ? 'Ex.: Cozinha quente, evento, perda' : 'Ex.: Bar, confeitaria, Loja Casa Forte') + '"' + (aberta ? '' : ' disabled') + '></div>' +
      '<div class="grid3"><div class="stat"><b>' + r.itens.length + '</b><span>itens</span></div><div class="stat"><b>' + total + '</b><span>volumes</span></div><div class="stat"><b>' + porcoes + '</b><span>porções</span></div></div>';
    if (aberta) {
      html += '<button class="btn" data-a="camera">' + I.camera + 'Ler com a câmera</button>' +
        '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:8px"><label class="lbl" for="rq-txt" style="margin:0">Escrever itens (quantidade e produto)</label>' +
          '<textarea id="rq-txt" class="inp" rows="3" style="height:auto;min-height:84px;padding:10px;font-size:15px" placeholder="10 bacon porção\n2 kg mussarela\nCoca-cola 1L 6">' + esc(ui.rqTxt || '') + '</textarea>' +
          '<span class="dica" style="margin:0">Uma linha por item. O app acha o produto pelo nome e você confere antes de entrar.</span>' +
          '<button class="btn sec2 peq" data-a="escrito">' + I.mais + 'Adicionar os itens escritos</button></div>' +
        '<div style="display:flex;gap:8px"><input id="t-cod" class="inp" autocomplete="off" placeholder="Digite o código ou use o leitor USB/Bluetooth" aria-label="Código"><button class="btn sec2 peq" style="width:auto;padding:0 16px;flex:none" data-a="digitado">OK</button></div>';
    }
    html += '<div class="lst">' + (r.itens.length ? '' : '<div class="vazio">Nenhum item lido ainda.</div>') + r.itens.slice().reverse().map((i) => {
      const n = qtdItem(i);
      return '<div class="card linha" style="padding:10px 10px 10px 14px"><span class="tx"><span class="t1">' + esc(i.produtoNome) + '</span><span class="t2">' + esc(descrItem(i)) + '</span></span>' +
        (aberta ? '<div class="step"><button data-a="qtd" data-k="' + esc(i.chave) + '" data-d="-1" aria-label="Menos um">−</button><span class="v" style="min-width:34px">' + n + '</span><button data-a="qtd" data-k="' + esc(i.chave) + '" data-d="1" aria-label="Mais um">+</button></div>' : '<b style="white-space:nowrap">' + unItem(i, n) + '</b>') + '</div>';
    }).join('') + '</div>' +
      '<div class="campo"><label class="lbl" for="rq-obs">Observação</label><input id="rq-obs" class="inp" maxlength="120" value="' + esc(r.obs || '') + '"' + (aberta ? '' : ' disabled') + '></div>';
    if (aberta) html += '</div><div class="rodape-fixo"><button class="btn wpp" data-a="wppAgora"' + (r.itens.length ? '' : ' disabled') + '>' + I.wpp + 'Enviar pelo WhatsApp</button><button class="btn sec2" data-a="finalizar"' + (r.itens.length ? '' : ' disabled') + '>Finalizar (e-mail ou só salvar)</button><button class="lnk perigo" data-a="excluir">Excluir</button></div>';
    else html += (r.baixa ? (r.baixa.semEstoque ? '<div class="aviso warn">Não deu baixa no estoque: a loja ' + esc(r.lojaNome) + ' ainda não tem estoque no sistema (aba Estoque).</div>'
        : '<div class="aviso ' + (r.baixa.faltaram && r.baixa.faltaram.length ? 'warn' : 'ok') + '"><b>Baixa no estoque de ' + esc(r.lojaNome) + ':</b> ' + plural(r.baixa.feitos || 0, 'item', 'itens') + (r.baixa.desfeita ? ' (desfeita)' : '') +
          (r.baixa.faltaram && r.baixa.faltaram.length ? '<br>Sem item no estoque (não baixou): ' + r.baixa.faltaram.map(esc).join(', ') : '') + '</div>') : '') +
      '<button class="btn wpp" data-a="wpp">' + I.wpp + 'Enviar pelo WhatsApp</button><button class="btn sec2" data-a="email">Enviar por e-mail</button><button class="btn sec2" data-a="planilha">' + I.share + 'Baixar planilha</button>' +
      (S.ehAdmin ? '<button class="lnk" data-a="reabrir">Reabrir para ler mais itens</button><button class="lnk perigo" data-a="excluir">Excluir</button>' : '') + '</div>';
    const arq = () => (r.tipo === 'retirada' ? 'retirada-' : 'requisicao-') + r.numero + '-' + nomeArquivo(r.lojaNome) + '.csv';
    const assunto = () => titulo + ' ' + r.numero + ' — ' + r.lojaNome + (r.para ? ' → ' + r.para : '');
    // Ao finalizar, dá baixa (saída) no estoque da loja de cada item lido; ao reabrir/excluir, desfaz
    const linhasBaixa = () => r.itens.map((i) => { const q = qtdItem(i);
      return i.tipo === 'etiqueta' ? { nome: i.produtoNome, qtd: q * (i.porcoesPorEtq || 1), unidade: 'UN' } : i.tipo === 'lista' ? { nome: i.produtoNome, qtd: q, unidade: i.unidade || '' } : { nome: i.produtoNome, qtd: q, unidade: '' }; });
    const darBaixa = () => {
      if (r.baixa && r.baixa.movs && r.baixa.movs.length && !r.baixa.desfeita) return;
      const res = S.baixaEstoque(r.lojaNome, linhasBaixa(), titulo + ' ' + r.numero, r.para || '');
      r.baixa = { em: new Date().toISOString(), movs: res.movs, feitos: res.feitos.length, faltaram: res.faltaram, semEstoque: !!res.semEstoque };
      return res;
    };
    const desfazerBaixa = (mot) => { if (r.baixa && r.baixa.movs && r.baixa.movs.length && !r.baixa.desfeita) { S.estornarLote(r.lojaNome, r.baixa.movs, mot); r.baixa.desfeita = true; } };
    const fechar = () => { r.status = 'enviada'; r.enviadaEm = new Date().toISOString(); const res = darBaixa(); S.salvarReq(r);
      if (res && !res.semEstoque) setTimeout(() => toast('Baixa no estoque: ' + plural(res.movs.length, 'item', 'itens') + (res.faltaram.length ? ' · ' + res.faltaram.length + ' sem item no estoque' : '') + '.'), 400); };
    const acoesR = {
      camera: () => Leitor.abrir(titulo, (txt) => lerNaSeparacao(r, txt)),
      digitado: async () => {
        const el = $('#t-cod'), v = el.value.trim(); if (!v) return;
        el.value = '';
        const res = await lerNaSeparacao(r, v);
        Leitor.bip(!(res && res.erro));
        toast(res && res.erro ? res.erro : '✓ ' + ((res && res.ok) || v));
        const el2 = $('#t-cod'); if (el2) el2.focus();
      },
      enter: (el) => { if (el.id === 't-cod') acoesR.digitado(); },
      input: (el) => { if (el.id === 'rq-txt') ui.rqTxt = el.value; },
      escrito: () => {
        const bruto = ($('#rq-txt') || {}).value || '';
        const linhas = bruto.split(/\r?\n/).map(lerLinhaLista).filter(Boolean);
        if (!linhas.length) { toast('Escreva pelo menos uma linha, ex.: 10 bacon porção'); return; }
        linhas.forEach((l) => { const x = acharProduto(l.texto, ''); if (x) { l.produtoId = x.p.id; l.como = x.como; } });
        conferirVinculos('Conferir os itens escritos', linhas, '', (itens) => {
          itens.forEach((it) => {
            const un = String(it.unidade || 'un').toLowerCase(), chave = 'E:' + S.norm(it.nome) + '|' + un;
            const ja = r.itens.find((x) => x.chave === chave);
            if (ja) ja.qtd = Math.round((Number(ja.qtd) + Number(it.qtd)) * 1000) / 1000;
            else r.itens.push({ chave, tipo: 'lista', escrito: true, produtoId: it.produtoId || '', produtoNome: it.nome, unidade: un, qtd: Number(it.qtd) || 1 });
          });
          S.salvarReq(r); ui.rqTxt = ''; atualizar(); toast(plural(itens.length, 'item adicionado', 'itens adicionados') + '.');
        }, 'Adicionar à ' + (r.tipo === 'retirada' ? 'retirada' : 'requisição'));
      },
      change: (el) => { if (el.id === 'rq-para') { r.para = el.value.trim(); S.salvarReq(r); } if (el.id === 'rq-obs') { r.obs = el.value.trim(); S.salvarReq(r); } },
      qtd: (b) => {
        const it = r.itens.find((x) => x.chave === b.dataset.k); if (!it) return;
        it.qtd = Math.max(0, it.qtd + Number(b.dataset.d));
        if (!it.qtd) r.itens = r.itens.filter((x) => x !== it);
        S.salvarReq(r); atualizar();
      },
      finalizar: () => {
        const p = $('#rq-para'), o = $('#rq-obs'); if (p) r.para = p.value.trim(); if (o) r.obs = o.value.trim();
        modal('<h3>Finalizar ' + esc(titulo.toLowerCase()) + '?</h3><p>' + plural(r.itens.length, 'item', 'itens') + ', ' + total + ' volumes' + (r.para ? ' para <b>' + esc(r.para) + '</b>' : '') + '.</p>' + (S.estoqueRel(r.lojaNome) ? '<p class="dica" style="margin:0">Ao finalizar, os itens saem (baixa) do estoque de <b>' + esc(r.lojaNome) + '</b>.</p>' : '') +
          '<button class="btn wpp" data-m="wpp">' + I.wpp + 'Finalizar e enviar pelo WhatsApp</button><button class="btn sec2" data-m="email">Finalizar e enviar por e-mail</button><button class="btn sec2" data-m="so">Só finalizar</button><button class="lnk" data-m="nao">Voltar</button>', {
          wpp: () => { fechar(); fecharModal(); atualizar(); enviarWhatsApp(arq(), planilhaLeitura(r), textoLeitura(r)); },
          email: () => { fechar(); fecharModal(); atualizar(); enviarEmail(assunto(), textoLeitura(r)); },
          so: () => { fechar(); fecharModal(); toast('Finalizada.'); atualizar(); },
          nao: fecharModal
        });
      },
      wpp: () => enviarWhatsApp(arq(), planilhaLeitura(r), textoLeitura(r)),
      wppAgora: () => {
        const p = $('#rq-para'), o = $('#rq-obs'); if (p) r.para = p.value.trim(); if (o) r.obs = o.value.trim();
        fechar(); atualizar(); enviarWhatsApp(arq(), planilhaLeitura(r), textoLeitura(r));
      },
      email: () => enviarEmail(assunto(), textoLeitura(r)),
      planilha: async () => { const x = await salvarArquivo(arq(), planilhaLeitura(r)); if (x === 'ok') toast('Planilha salva.'); },
      reabrir: () => { desfazerBaixa('Reaberta: ' + titulo + ' ' + r.numero); r.status = 'aberta'; S.salvarReq(r); atualizar(); if (r.baixa && r.baixa.desfeita) toast('A baixa no estoque foi desfeita; ao finalizar de novo ela é refeita.'); },
      excluir: () => modal('<h3>Excluir ' + esc(r.numero) + '?</h3>' + (r.baixa && r.baixa.movs && r.baixa.movs.length && !r.baixa.desfeita ? '<p>A baixa que ela deu no estoque também é desfeita.</p>' : '') + '<button class="btn perigo" data-m="sim">Excluir</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
        sim: () => { desfazerBaixa('Excluída: ' + titulo + ' ' + r.numero); S.excluirReq(r.id); fecharModal(); ir('#/req'); }, nao: fecharModal })
    };
    return { html, semNav: true, acoes: acoesR, depois: () => { const el = $('#t-cod'); if (el && !ehCelular()) el.focus(); } };
  }

  function viewReq(id) {
    const r = S.requisicao(id);
    if (!r) { setTimeout(() => ir('#/req'), 0); return { html: '', semNav: true }; }
    const st = STATUS_R[r.status] || ['', ''], d = new Date(r.criadoEm);
    const t = r.transfId ? S.transferencia(r.transfId) : null;
    let html = '<header class="hdr sub"><a class="voltar" href="#/req" aria-label="Voltar">' + I.voltar + '</a><h1>' + esc(r.lojaNome) + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="card linha"><span class="tx"><span class="t1">' + esc(r.numero) + ' · ' + st[0] + '</span><span class="t2">' + S.fmtData(d) + ' ' + S.fmtHora(d) + (r.criadoPor ? ' · ' + esc(r.criadoPor) : '') + (t ? ' · transferência ' + esc(t.numero) : '') + '</span></span></div>' +
      '<div class="lst">' + r.itens.map((i) => '<div class="card linha"><span class="tx"><span class="t1">' + esc(i.nome) + '</span><span class="t2">' + (i.grupo ? esc(i.grupo) + ' · ' : '') + 'tinha ' + fmtQ(i.atual, i.unidade) + ' · mínimo ' + fmtQ(i.minimo, i.unidade) + '</span></span><b style="white-space:nowrap">' + fmtQ(i.qtd, i.unidade) + '</b></div>').join('') + '</div>' +
      (r.status === 'aberta' ? '<button class="btn" data-a="separar">' + I.nav.transf + 'Separar (criar transferência)</button>' : '') +
      (t ? '<a class="btn sec2" href="#/transf/' + t.id + '">Abrir a transferência ' + esc(t.numero) + '</a>' : '') +
      '<button class="btn wpp" data-a="wpp">' + I.wpp + 'Enviar pelo WhatsApp</button><button class="btn sec2" data-a="planilha">' + I.share + 'Baixar planilha</button>' +
      (r.status !== 'atendida' ? '<button class="lnk" data-a="atendida">Marcar como atendida</button>' : '') +
      (S.ehAdmin ? '<button class="lnk perigo" data-a="excluir">Excluir requisição</button>' : '') + '</div>';
    const arq = () => 'requisicao-' + r.numero + '-' + nomeArquivo(r.lojaNome) + '.csv';
    return { html, semNav: true, acoes: {
      separar: () => {
        const tr = S.novaTransf(r.lojaNome);
        tr.requisicaoId = r.id; tr.pedido = r.itens.map((i) => ({ nome: i.nome, qtd: i.qtd, unidade: i.unidade })); S.salvarTransf(tr);
        r.status = 'separando'; r.transfId = tr.id; S.salvarReq(r);
        ir('#/transf/' + tr.id);
      },
      wpp: () => enviarWhatsApp(arq(), planilhaReq(r), textoReq(r)),
      planilha: async () => { const x = await salvarArquivo(arq(), planilhaReq(r)); if (x === 'ok') toast('Planilha salva.'); },
      atendida: () => { r.status = 'atendida'; S.salvarReq(r); atualizar(); toast('Requisição atendida.'); },
      excluir: () => modal('<h3>Excluir ' + esc(r.numero) + '?</h3><button class="btn perigo" data-m="sim">Excluir</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
        sim: () => { S.excluirReq(r.id); fecharModal(); ir('#/req'); }, nao: fecharModal })
    } };
  }

  // ================= PRODUTOS =================
  // quantidade do produto no estoque da loja em uso (pelo nome do item no estoque)
  function itemEstoqueDo(nome, doc) {
    if (!doc || !doc.itens) return null;
    const alvo = nomeCusto(nome); if (!alvo) return null;
    return doc.itens.find((i) => nomeCusto(i.nome) === alvo) || doc.itens.find((i) => { const n = nomeCusto(i.nome); return n.startsWith(alvo + ' ') || alvo.startsWith(n + ' '); }) || null;
  }
  function qtdEstoqueHtml(nome, doc) {
    const it = itemEstoqueDo(nome, doc);
    if (!it) return '<span class="dica" style="white-space:nowrap">sem estoque</span>';
    const at = Number(it.atual) || 0, ab = it.controla !== false && Number(it.minimo) > 0 && at < Number(it.minimo);
    return '<b style="white-space:nowrap;font-size:16px;color:' + (at < 0 ? '#B3261E' : ab ? 'var(--warn)' : 'var(--green)') + '">' + fmtQ(at, it.unidade) + '</b>';
  }
  VIEWS.produtos = () => {
    const todos = S.produtos();
    const q = S.norm(ui.prodBusca);
    const lista = todos.filter((p) => (!q || S.norm(p.nome).includes(q)) && (!ui.prodCat || p.categoria === ui.prodCat));
    const cats = S.categorias().filter((c) => todos.some((p) => p.categoria === c));
    let html = '<header class="hdr"><h1>Produtos</h1>' + (S.ehAdmin ? '<a href="#/produto/novo" class="btn" style="width:auto;height:44px;padding:0 16px;font-size:15px">' + I.mais + 'Novo</a>' : '') + '</header><div class="sec">' +
      '<label class="card" style="display:flex;align-items:center;gap:10px;padding:0 14px;height:48px"><span style="color:var(--quiet)">' + I.busca + '</span><span class="sr">Buscar produto</span>' +
      '<input id="busca" type="search" placeholder="Buscar entre ' + plural(todos.length, 'produto', 'produtos') + '" value="' + esc(ui.prodBusca) + '" style="border:none;outline:none;flex:1;font-size:16px;background:transparent;min-width:0"></label>' +
      '<button class="btn sec2 peq" data-a="qualProduto">' + I.camera + 'Qual é este produto? (ler código de barras)</button>' +
      '<div class="chips" role="group" aria-label="Categorias"><button class="chip" data-a="cat" data-v="" aria-pressed="' + (!ui.prodCat) + '">Todos</button>' +
      cats.map((c) => '<button class="chip" data-a="cat" data-v="' + esc(c) + '" aria-pressed="' + (ui.prodCat === c) + '">' + esc(c) + '</button>').join('') + '</div><div class="lst" id="lista-prod">';
    if (S.ehAdmin) {
      const corr = corrigirNomesSaipos();
      if (corr) setTimeout(() => toast(plural(corr, 'nome corrigido', 'nomes corrigidos') + '.'), 300);
      const falta = faltaCadastrarSaipos().length, cls = paraClassificar().length;
      if (falta) html += '<div class="aviso info" style="display:flex;flex-direction:column;gap:8px"><span><b>' + plural(falta, 'ingrediente da Saipos ainda não está', 'ingredientes da Saipos ainda não estão') + '</b> nos produtos.</span><button class="btn peq" data-a="cadSaipos">Cadastrar todos</button></div>';
      if (cls) html += '<a class="aviso warn" href="#/classificar" style="display:flex;justify-content:space-between;align-items:center;text-decoration:none;color:inherit"><span><b>' + plural(cls, 'produto', 'produtos') + ' para classificar</b><br><span class="dica">Escolha a classificação de cada um</span></span>' + I.seta + '</a>';
    }
    if (!todos.length) html += '<div class="vazio">Nenhum produto ainda.<br><a href="#/produto/novo">Cadastrar o primeiro</a></div>';
    else if (!lista.length) html += '<div class="vazio">Nada encontrado.<br><a href="#/produto/novo">Novo produto</a></div>';
    { // dinheiro parado no estoque (quantidade atual × custo de cada item), por loja e no total
      const hojeK = S.diaKey(new Date()), Rs = (v) => 'R$ ' + Number(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      const vals = S.lojas().map((l) => l.nome).filter((n) => S.estoqueRel(n)).map((n) => { const r = S.estoqueNoDia(n, hojeK, 'fechamento'); return { n, v: r ? r.valor : 0 }; }).filter((x) => x.v > 0);
      if (vals.length) {
        const tot = Math.round(vals.reduce((a, x) => a + x.v, 0) * 100) / 100;
        html += '<div class="card" id="valor-estoque" style="padding:14px;display:flex;flex-direction:column;gap:6px"><span class="dica" style="margin:0">Dinheiro em estoque' + (vals.length > 1 ? ' (todas as lojas)' : ' · ' + esc(vals[0].n)) + '</span><b style="font-size:24px">' + Rs(tot) + '</b>' +
          (vals.length > 1 ? vals.map((x) => '<span style="display:flex;justify-content:space-between;font-size:14px"><span>' + esc(x.n) + '</span><b>' + Rs(x.v) + '</b></span>').join('') : '') +
          '<span class="dica" style="margin:0">Quantidade atual × custo de cada item. Itens com saldo negativo não entram.</span><a class="btn sec2 peq" href="#/estoque-lojas">Ver estoque por loja</a></div>';
      }
    }
    const est = S.estoqueRel(S.minhaLoja());
    if (est && lista.length) html += '<p class="dica" style="margin:0 0 4px">Quantidade em estoque de <b>' + esc(S.minhaLoja()) + '</b> ao lado de cada produto.</p>';
    lista.forEach((p) => {
      html += (S.ehAdmin ? '<a class="lst-item" href="#/produto/' + p.id + '"' : '<div class="lst-item"') + ' style="flex-direction:column;align-items:stretch;gap:8px"><span style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span style="font-size:15px;font-weight:600">' + esc(p.nome) + (est ? '<br><span class="dica" style="font-weight:400">' + esc(p.categoria) + '</span>' : '') + '</span>' + (est ? qtdEstoqueHtml(p.nome, est) : '<span class="dica">' + esc(p.categoria) + '</span>') + '</span>' +
        '<span style="display:flex;gap:6px;flex-wrap:wrap">' + consPill('r', p.dias.r) + consPill('c', p.dias.c) + consPill('a', p.dias.a) +
        (p.alergenicos.length ? '<span class="pill off">Contém: ' + esc(p.alergenicos.join(', ')) + '</span>' : '') + (S.fazEtiqueta(p) ? '' : '<span class="pill off">Sem etiqueta</span>') + '</span>' + (S.ehAdmin ? '</a>' : '</div>');
    });
    html += '</div>' + (S.ehAdmin ? '<a class="btn sec2" href="#/custos">Dados fiscais e custo' + (() => { const n = S.produtos().filter((p) => !(p.fiscal && Number(p.fiscal.custo) > 0) || String((p.fiscal || {}).ncm || '').replace(/\D/g, '').length !== 8).length; return n ? ' · <b style="color:var(--warn)">' + n + ' incompleto' + (n > 1 ? 's' : '') + '</b>' : ''; })() + '</a><button class="btn sec2" data-a="importar">' + I.share + 'Importar planilha (nome e código de barras)</button>' : '') +
      '<p class="dica" style="text-align:center">Confira os prazos com o manual de boas práticas do seu estabelecimento.</p></div>';
    return {
      html,
      acoes: {
        importar: () => importarProdutos(),
        cadSaipos: (b) => { b.disabled = true; b.textContent = 'Cadastrando…'; const n = cadastrarSaipos(); toast(plural(n, 'produto cadastrado', 'produtos cadastrados') + '. Agora escolha a classificação.'); ir('#/classificar'); },
        input: (el) => { if (el.id === 'busca') { ui.prodBusca = el.value; atualizar(); } },
        qualProduto: () => Leitor.abrir('Qual é este produto?', (txt) => identificarCodigo(txt)),
        cat: (b) => { ui.prodCat = b.dataset.v; atualizar(); }
      }
    };
  };

  // ---------- importar produtos/códigos de barras de uma planilha ----------
  // Aceita colunas coladas do Excel (tab), CSV (; ou ,) ou um arquivo .csv/.txt.
  // Colunas: Nome | Código(s) de barras | Categoria | Dias resfriado | Dias congelado | Dias ambiente (só as duas primeiras são obrigatórias)
  function lerPlanilhaProdutos(txt) {
    const linhas = String(txt || '').replace(/^﻿/, '').split(/\r?\n/).map((l) => l.replace(/[ \r]+$/, '')).filter((l) => l.trim());
    if (!linhas.length) return [];
    const sep = linhas[0].includes('\t') ? '\t' : (linhas[0].split(';').length >= linhas[0].split(',').length ? ';' : ',');
    const cel = (l) => l.split(sep).map((c) => c.trim().replace(/^"(.*)"$/, '$1').trim());
    let rows = linhas.map(cel);
    if (/nome|produto|item|descri/i.test(rows[0][0] || '') && !/\d{6,}/.test(rows[0].join(' '))) rows = rows.slice(1);
    const dia = (v, pad) => { const n = parseInt(String(v || '').replace(/\D/g, ''), 10); return Number.isInteger(n) && n >= 0 && n <= 365 ? n : pad; };
    return rows.map((c) => ({
      nome: (c[0] || '').trim(),
      codigos: String(c[1] || '').split(/[\s/|]+/).map((x) => x.replace(/[^\dA-Za-z-]/g, '')).filter((x) => x.length >= 4),
      categoria: (c[2] || '').trim() || 'Insumos',
      dias: c.length > 3 ? { r: dia(c[3], 3), c: dia(c[4], 30), a: dia(c[5], 0) } : null
    })).filter((r) => r.nome || r.codigos.length);
  }
  function previaImportacao(rows) {
    const novos = [], atualizar_ = [], problemas = [];
    const vistos = {};
    rows.forEach((r, i) => {
      const n = i + 1;
      if (!r.nome) { problemas.push('Linha ' + n + ': falta o nome.'); return; }
      if (!r.codigos.length) { problemas.push('Linha ' + n + ' (' + r.nome + '): falta o código de barras.'); return; }
      const dup = r.codigos.find((c) => vistos[c] && vistos[c] !== S.norm(r.nome));
      if (dup) { problemas.push('Linha ' + n + ' (' + r.nome + '): o código ' + dup + ' aparece em outro item da planilha.'); return; }
      r.codigos.forEach((c) => { vistos[c] = S.norm(r.nome); });
      const existe = S.produtos().find((p) => S.norm(p.nome) === S.norm(r.nome));
      const emOutro = r.codigos.map((c) => S.produtoPorCodigo(c)).find((p) => p && (!existe || p.id !== existe.id));
      if (emOutro) { problemas.push('Linha ' + n + ' (' + r.nome + '): o código já está no produto ' + emOutro.nome + '.'); return; }
      (existe ? atualizar_ : novos).push(Object.assign({}, r, { existe }));
    });
    return { novos, atualizar: atualizar_, problemas };
  }
  function importarProdutos() {
    const passo1 = (txt, erro) => modal('<h3>Importar planilha</h3><p class="dica" style="margin:0">Copie do Excel as colunas <b>Nome</b> e <b>Código de barras</b> (e, se quiser, <b>Categoria</b> e os dias de <b>resfriado</b>, <b>congelado</b> e <b>ambiente</b>) e cole aqui. Ou escolha um arquivo .csv.</p>' +
      '<textarea id="imp-txt" class="inp" style="height:170px;padding:10px;font-size:13px;font-family:monospace" placeholder="Óleo de soja 900ml\t7891107101621\nFarinha de trigo 1kg\t7896005800027">' + esc(txt || '') + '</textarea>' +
      '<label class="btn sec2 peq" style="cursor:pointer">Escolher arquivo .csv<input id="imp-arq" type="file" accept=".csv,.txt,text/csv,text/plain" style="display:none"></label>' +
      (erro ? '<div class="msg-erro" role="alert">' + esc(erro) + '</div>' : '') +
      '<button class="btn" data-m="ver">Conferir</button><button class="lnk" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      change: async (el) => {
        if (el.id !== 'imp-arq' || !el.files || !el.files[0]) return;
        const f = el.files[0]; let t = '';
        try { t = await f.text(); } catch (e) { toast('Não consegui ler o arquivo.'); return; }
        if (/\.xlsx?$/i.test(f.name)) { passo1('', 'Arquivo do Excel (.xlsx) não é lido direto. No Excel, salve como CSV ou copie as colunas e cole aqui.'); return; }
        passo1(t);
      },
      ver: (b, m) => {
        const rows = lerPlanilhaProdutos($('#imp-txt', m).value);
        if (!rows.length) { passo1($('#imp-txt', m).value, 'Cole pelo menos uma linha com nome e código.'); return; }
        passo2($('#imp-txt', m).value, previaImportacao(rows));
      }
    });
    const passo2 = (txt, pv) => {
      const lista = (arr, f) => arr.slice(0, 8).map(f).join('<br>') + (arr.length > 8 ? '<br>… e mais ' + (arr.length - 8) : '');
      modal('<h3>Conferir importação</h3>' +
        (pv.novos.length ? '<p><b>' + plural(pv.novos.length, 'produto novo', 'produtos novos') + '</b><br><span class="dica">' + lista(pv.novos, (r) => esc(r.nome) + ' · ' + esc(r.codigos.join(', '))) + '</span></p>' : '') +
        (pv.atualizar.length ? '<p><b>' + plural(pv.atualizar.length, 'produto que já existe', 'produtos que já existem') + '</b> (só ganha o código)<br><span class="dica">' + lista(pv.atualizar, (r) => esc(r.nome) + ' · ' + esc(r.codigos.join(', '))) + '</span></p>' : '') +
        (pv.problemas.length ? '<div class="aviso warn"><b>' + plural(pv.problemas.length, 'linha ficou de fora', 'linhas ficaram de fora') + ':</b><br>' + lista(pv.problemas, esc) + '</div>' : '') +
        (pv.novos.length ? '<p class="dica">Produtos novos entram na categoria da planilha (ou "Insumos"), com 3 dias resfriado e 30 congelado se a planilha não disser.</p>' : '') +
        '<button class="btn" data-m="ok"' + (pv.novos.length + pv.atualizar.length ? '' : ' disabled') + '>Importar ' + plural(pv.novos.length + pv.atualizar.length, 'produto', 'produtos') + '</button><button class="btn sec2" data-m="voltar">Voltar e corrigir</button>', {
        voltar: () => passo1(txt),
        ok: () => {
          let ok = 0; const falhas = [];
          pv.novos.forEach((r) => {
            const res = S.salvarProduto({ nome: r.nome, categoria: r.categoria, dias: r.dias || { r: 3, c: 30, a: 0 }, alergenicos: [], maisUsados: false, codigos: r.codigos });
            if (res.ok) ok++; else falhas.push(r.nome + ': ' + Object.values(res.erros)[0]);
          });
          pv.atualizar.forEach((r) => {
            const p = r.existe;
            const res = S.salvarProduto(Object.assign({}, p, { codigos: (p.codigos || []).concat(r.codigos.filter((c) => !(p.codigos || []).includes(c))) }));
            if (res.ok) ok++; else falhas.push(r.nome + ': ' + Object.values(res.erros)[0]);
          });
          fecharModal(); atualizar();
          if (falhas.length) modal('<h3>Importado em parte</h3><p>' + plural(ok, 'produto salvo', 'produtos salvos') + '. Não entraram:</p><p class="dica">' + falhas.map(esc).join('<br>') + '</p><button class="btn" data-m="f">Fechar</button>', { f: fecharModal });
          else toast(plural(ok, 'produto importado', 'produtos importados') + ' com código de barras.');
        }
      });
    };
    passo1('');
  }


  // ================= PRODUTOS DA SAIPOS (cadastro em lote + classificação) =================
  // Lista tirada da tela "Ingredientes e Insumos" da Saipos: [nome, unidade, grupo]
  const SAIPOS_INGREDIENTES = [["AGUA COM GÁS", "UN", "BEBIDAS"], ["AGUA SEM GAS", "UN", "BEBIDAS"], ["ALCOOL", "UN", "MATERIAS DE LIMPEZA"], ["AZEITE EXTRA VIRGEM", "UN", "INSUMOS SECOS"], ["AÇUCAR CRISTAL", "UN", "INSUMOS SECOS"], ["BACON EM CUBOS", "KG", "INSUMOS BRUTOS"], ["BACON PORÇÃO", "UN", "PORÇÕES"], ["BANDEJAS DE OVOS", "UN", "INSUMOS SECOS"], ["BARBECUE", "UN", "INSUMOS SECOS"], ["BISNAGA DE CATUPIRY", "KG", "INSUMOS BRUTOS"], ["BISNAGA DE CHEDDAR", "KG", "INSUMOS BRUTOS"], ["BISNAGA DE CHOCOLATE FORNEAVEL", "KG", "INSUMOS SECOS"], ["BISNAGA DE CREAM CHEESE", "KG", "INSUMOS BRUTOS"], ["BOBINA G", "UN", "DESCARTAVEIS"], ["BOBINA M", "UN", "DESCARTAVEIS"], ["BOBINA P", "UN", "DESCARTAVEIS"], ["BOBINA TERMICA", "UN", "DESCARTAVEIS"], ["BOLSA DE MOLHO DE TOMATE", "UN", "INSUMOS BRUTOS"], ["BOMEBRIL", "UN", "MATERIAS DE LIMPEZA"], ["BRIGADEIRO BISNAGA", "KG", "INSUMOS BRUTOS"], ["BRIGADEIRO PORÇÃO", "UN", "PORÇÕES"], ["CAIXA DA MATUTA", "UN", "DESCARTAVEIS"], ["CAIXA DE CIDADE DAS PIZZAS", "UN", "DESCARTAVEIS"], ["CAIXA DE LEITE", "UN", "INSUMOS SECOS"], ["CAIXA DE MAIONESE", "UN", "INSUMOS SECOS"], ["CALABRESA FATIADA", "KG", "INSUMOS BRUTOS"], ["CALABRESA PORÇÃO", "UN", "PORÇÕES"], ["CALDO DE CAMARÃO", "UN", "INSUMOS SECOS"], ["CALDO DE GALINHA", "UN", "INSUMOS SECOS"], ["CAMARÃO CONGELADO", "KG", "INSUMOS BRUTOS"], ["CAMARÃO PORÇÃO", "UN", "PORÇÕES"], ["CANELA EM PÓ", "UN", "INSUMOS SECOS"], ["CARNE DE SOL MANTA", "KG", "INSUMOS BRUTOS"], ["CARNE DE SOL PORÇÃO", "UN", "PORÇÕES"], ["CEREJA LATA", "KG", "INSUMOS BRUTOS"], ["CEREJA POTE", "UN", "PORÇÕES"], ["CHOCOLATE GRANULADO CROCANTE", "UN", "INSUMOS SECOS"], ["COCA COLA 1L", "UN", "BEBIDAS"], ["COCA COLA 1L ZERO", "UN", "BEBIDAS"], ["COCA COLA LATA", "UN", "BEBIDAS"], ["COCA COLA LATA ZERO", "UN", "BEBIDAS"], ["COPO DESCARTAVEL", "UN", "DESCARTAVEIS"], ["CORONA LONG NECK", "UN", "BEBIDAS"], ["CREME DE GOIABA", "KG", "INSUMOS BRUTOS"], ["DETETRGENTE DE PRATO", "UN", "MATERIAS DE LIMPEZA"], ["DOCE DE GOIABA PORÇÃO", "UN", "PORÇÕES"], ["DOCE DE LEITE BISNAGA", "KG", "INSUMOS BRUTOS"], ["DOCE DE LEITE PORÇÃO", "UN", "PORÇÕES"], ["EMBUTIDO DE FRANGO DEFUMADO PEÇA", "KG", "INSUMOS BRUTOS"], ["ERVILHA COMGELADA", "KG", "INSUMOS BRUTOS"], ["ESPONJA", "UN", "MATERIAS DE LIMPEZA"], ["ETIQUETA DE IDENTIFICAÇÃO", "UN", "DESCARTAVEIS"], ["FACA DESCATAVEL", "UN", "DESCARTAVEIS"], ["FARINHA DE TRIGO", "UN", "INSUMOS SECOS"], ["FERMENTO SAF", "UN", "INSUMOS SECOS"], ["FILÉ DE PEITO DE FRANGO", "KG", "INSUMOS BRUTOS"], ["FILÉ MIGNON PEÇA", "KG", "INSUMOS BRUTOS"], ["FILÉ MIGNON PORÇÃO", "UN", "PORÇÕES"], ["FRANGO DEFUMADO PORÇÃO", "UN", "PORÇÕES"], ["FRANGO DESFIADO PORÇÃO", "UN", "PORÇÕES"], ["FUBA MIMOSO", "UN", "INSUMOS SECOS"], ["GARFO DESCARVATEL", "UN", "DESCARTAVEIS"], ["GERGELIM BRANCO", "UN", "INSUMOS SECOS"], ["GORDURA VEGETAL", "UN", "INSUMOS SECOS"], ["GORGONZOLA PEÇA", "KG", "INSUMOS BRUTOS"], ["GORGONZOLA PORÇÃO", "UN", "PORÇÕES"], ["GUARANA 1L", "UN", "BEBIDAS"], ["GUARANA LATA", "UN", "BEBIDAS"], ["GUARANA LATA ZERO", "UN", "BEBIDAS"], ["GUARDANAPO", "UN", "DESCARTAVEIS"], ["H20", "UN", "BEBIDAS"], ["HEINEKEN LONG NECK", "UN", "BEBIDAS"], ["KETCHUP", "UN", "INSUMOS SECOS"], ["LACRE DE PIZZA", "UN", "DESCARTAVEIS"], ["LIMPA ALUMINIO", "UN", "MATERIAS DE LIMPEZA"], ["LOMBINHO DEFUMADO PEÇA", "KG", "INSUMOS BRUTOS"], ["LOMBINHO PORÇÃO", "UN", "PORÇÕES"], ["LUVA DE PLASTICO", "UN", "DESCARTAVEIS"], ["MANTEIGA DE GARRAFA", "UN", "INSUMOS SECOS"], ["MARGARINA BALDE", "UN", "INSUMOS SECOS"], ["MILHO VERDE", "UN", "INSUMOS SECOS"], ["MUSSARELA GRANDE PORÇÃO", "UN", "PORÇÕES"], ["MUSSARELA MEDIA PORÇÃO", "UN", "PORÇÕES"], ["MUSSARELA PEÇA", "KG", "INSUMOS BRUTOS"], ["OLEO COMPOSTO", "UN", "INSUMOS SECOS"], ["OREGANO PACOTE", "UN", "INSUMOS SECOS"], ["PALMITO BALDE", "KG", "INSUMOS BRUTOS"], ["PALMITO PORÇÃO", "UN", "PORÇÕES"], ["PARMESÃO CURADO PEÇA", "KG", "INSUMOS BRUTOS"], ["PARMESÃO PORÇÃO", "UN", "PORÇÕES"], ["PEPERONE FATIADO", "KG", "INSUMOS BRUTOS"], ["PEPERONE PORÇÃO", "UN", "PORÇÕES"], ["PERFEX ROLO", "UN", "DESCARTAVEIS"], ["POTE DESCARTAVEL DE 140ML", "UN", "DESCARTAVEIS"], ["PRATO DESCARTAVEL 21CM RASO", "UN", "DESCARTAVEIS"], ["PRESUNTO COZIDO PEÇA", "KG", "INSUMOS BRUTOS"], ["PRESUNTO PORÇÃO", "UN", "PORÇÕES"], ["PROVOLONE PEÇA", "KG", "INSUMOS BRUTOS"], ["ÁGUA SANITARIA", "UN", "MATERIAS DE LIMPEZA"], ["PROVOLONE PORÇÃO", "UN", "PORÇÕES"], ["SABÃO EM PÓ", "UN", "MATERIAS DE LIMPEZA"], ["SACO DE PORCIONAMENTO", "UN", "DESCARTAVEIS"], ["SAL REFINADO", "UN", "INSUMOS SECOS"], ["SUCO DE UVA 330ML", "UN", "BEBIDAS"], ["TEMPERO FONDOR", "UN", "INSUMOS SECOS"], ["TOMATE SECO BALDE", "KG", "INSUMOS BRUTOS"], ["TOMATE SECO PORÇÃO", "UN", "PORÇÕES"], ["TOUCA DESCARTAVEL", "UN", "DESCARTAVEIS"]];
  const GRUPOS_SAIPOS = { 'PORÇÕES': 'Porções', 'INSUMOS BRUTOS': 'Insumos brutos', 'INSUMOS SECOS': 'Insumos secos', 'BEBIDAS': 'Bebidas', 'DESCARTAVEIS': 'Descartáveis', 'MATERIAS DE LIMPEZA': 'Limpeza' };
  const DIAS_GRUPO = { 'PORÇÕES': { r: 3, c: 30, a: 0 }, 'INSUMOS BRUTOS': { r: 3, c: 30, a: 0 }, 'INSUMOS SECOS': { r: 0, c: 0, a: 30 }, 'BEBIDAS': { r: 0, c: 0, a: 30 }, 'DESCARTAVEIS': { r: 0, c: 0, a: 365 }, 'MATERIAS DE LIMPEZA': { r: 0, c: 0, a: 365 } };
  const A_CLASSIFICAR = 'A classificar';
  // "PROVOLONE PORÇÃO" → "Provolone porção" (mantém 1L, 330ML, H20…)
  const nomeBonito0 = (n) => n.split(/\s+/).map((w, i) => /\d/.test(w) ? w : (i === 0 ? w.charAt(0) + w.slice(1).toLowerCase() : w.toLowerCase())).join(' ');
  // Correções de digitação e acentos dos nomes que vieram da Saipos
  const CORRECOES = {
    'AGUA COM GÁS': 'Água com gás', 'AGUA SEM GAS': 'Água sem gás', 'ALCOOL': 'Álcool', 'AÇUCAR CRISTAL': 'Açúcar cristal',
    'BISNAGA DE CHOCOLATE FORNEAVEL': 'Bisnaga de chocolate forneável', 'BOBINA TERMICA': 'Bobina térmica', 'BOMEBRIL': 'Bombril',
    'COPO DESCARTAVEL': 'Copo descartável', 'DETETRGENTE DE PRATO': 'Detergente de prato', 'ERVILHA COMGELADA': 'Ervilha congelada',
    'FACA DESCATAVEL': 'Faca descartável', 'FUBA MIMOSO': 'Fubá mimoso', 'GARFO DESCARVATEL': 'Garfo descartável',
    'GUARANA 1L': 'Guaraná 1L', 'GUARANA LATA': 'Guaraná lata', 'GUARANA LATA ZERO': 'Guaraná lata zero', 'H20': 'H2O',
    'LIMPA ALUMINIO': 'Limpa alumínio', 'LUVA DE PLASTICO': 'Luva de plástico', 'MUSSARELA MEDIA PORÇÃO': 'Mussarela média porção',
    'OLEO COMPOSTO': 'Óleo composto', 'OREGANO PACOTE': 'Orégano pacote', 'POTE DESCARTAVEL DE 140ML': 'Pote descartável de 140ML',
    'PRATO DESCARTAVEL 21CM RASO': 'Prato descartável 21CM raso', 'ÁGUA SANITARIA': 'Água sanitária', 'TOUCA DESCARTAVEL': 'Touca descartável',
    'FERMENTO SAF': 'Fermento SAF', 'TEMPERO FONDOR': 'Tempero Fondor', 'BOLSA DE MOLHO DE TOMATE': 'Bolsa de molho de tomate',
    'CORONA LONG NECK': 'Corona long neck', 'HEINEKEN LONG NECK': 'Heineken long neck', 'COCA COLA 1L': 'Coca-Cola 1L',
    'COCA COLA 1L ZERO': 'Coca-Cola 1L zero', 'COCA COLA LATA': 'Coca-Cola lata', 'COCA COLA LATA ZERO': 'Coca-Cola lata zero', 'CAIXA DA MATUTA': 'Caixa da Matuta',
    'CAIXA DE CIDADE DAS PIZZAS': 'Caixa da Cidade das Pizzas', 'BISNAGA DE CATUPIRY': 'Bisnaga de Catupiry'
  };
  const nomeBonito = (n) => CORRECOES[n] || nomeBonito0(n);
  // Produtos já cadastrados com o nome antigo (com erro) passam para o nome corrigido.
  function corrigirNomesSaipos() {
    if (!S.ehAdmin) return 0;
    let n = 0;
    Object.keys(CORRECOES).forEach((orig) => {
      const certo = CORRECOES[orig];
      const p = S.produtos().find((x) => x.grupoSaipos && S.norm(x.nome) === S.norm(nomeBonito0(orig)) && x.nome !== certo);
      if (p && !S.produtos().some((x) => x.id !== p.id && S.norm(x.nome) === S.norm(certo))) { if (S.salvarProduto(Object.assign({}, p, { nome: certo })).ok) n++; }
    });
    return n;
  }
  function faltaCadastrarSaipos() {
    return SAIPOS_INGREDIENTES.filter(([n]) => !S.produtos().some((p) => [nomeBonito(n), nomeBonito0(n), n].some((x) => S.norm(p.nome) === S.norm(x))));
  }
  function cadastrarSaipos() {
    const falta = faltaCadastrarSaipos();
    let ok = 0;
    falta.forEach(([n, un, g]) => {
      const r = S.salvarProduto({ nome: nomeBonito(n), categoria: A_CLASSIFICAR, dias: DIAS_GRUPO[g] || { r: 3, c: 30, a: 0 }, alergenicos: [], maisUsados: false,
        codigos: [], unidadeEstoque: un.toLowerCase(), grupoSaipos: g, aClassificar: true });
      if (r.ok) ok++;
    });
    return ok;
  }
  const paraClassificar = () => S.produtos().filter((p) => p.aClassificar || p.categoria === A_CLASSIFICAR);
  function opcoesClassificacao() {
    const base = S.categorias().filter((c) => c !== A_CLASSIFICAR);
    Object.values(GRUPOS_SAIPOS).forEach((g) => { if (!base.some((c) => S.norm(c) === S.norm(g))) base.push(g); });
    return base;
  }
  function classificar(p, cat) {
    const r = S.salvarProduto(Object.assign({}, p, { categoria: cat, aClassificar: false }));
    if (!r.ok) toast(Object.values(r.erros)[0]);
    return r.ok;
  }
  VIEWS.classificar = () => {
    if (!S.ehAdmin) { setTimeout(() => ir('#/produtos'), 0); return { html: '', semNav: true }; }
    const lista = paraClassificar();
    const ops = opcoesClassificacao();
    const grupos = {};
    lista.forEach((p) => { const g = p.grupoSaipos || ''; (grupos[g] = grupos[g] || []).push(p); });
    let html = '<header class="hdr sub"><a class="voltar" href="#/produtos" aria-label="Voltar">' + I.voltar + '</a><h1>Classificar produtos</h1></header><div class="sec">';
    if (!lista.length) html += '<div class="aviso ok">Tudo classificado.</div><a class="btn" href="#/produtos">Ver produtos</a>';
    else {
      html += '<p class="dica" style="margin:0">Toque na classificação de cada produto. ' + plural(lista.length, 'produto falta', 'produtos faltam') + '. Para adiantar, dá para classificar um grupo inteiro da Saipos de uma vez. Quais classificações fazem etiqueta você escolhe em Ajustes.</p>';
      Object.keys(grupos).sort().forEach((g) => {
        const nomeG = GRUPOS_SAIPOS[g] || 'Sem grupo';
        html += '<div class="sec-t" style="padding:10px 0 0"><h2>' + esc(nomeG) + ' <span class="dica" style="font-weight:400">(grupo da Saipos · ' + grupos[g].length + ')</span></h2></div>' +
          '<details class="card" style="padding:8px 12px"><summary style="cursor:pointer;font-size:14px;font-weight:600;min-height:28px">Classificar todos deste grupo como…</summary><div class="chips" style="margin-top:8px">' +
          ops.map((c) => '<button class="chip" data-a="grupo" data-g="' + esc(g) + '" data-v="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div></details>';
        grupos[g].forEach((p) => {
          html += '<div class="card" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px"><span style="font-weight:600">' + esc(p.nome) + ' <span class="dica" style="font-weight:400">· ' + esc(p.unidadeEstoque || 'un') + '</span></span><div class="chips">' +
            ops.map((c) => '<button class="chip" data-a="cls" data-id="' + p.id + '" data-v="' + esc(c) + '"' + (S.norm(c) === S.norm(GRUPOS_SAIPOS[g] || '') ? ' style="border-style:dashed"' : '') + '>' + esc(c) + '</button>').join('') +
            '<button class="chip" data-a="outra" data-id="' + p.id + '">+ Outra</button></div></div>';
        });
      });
    }
    html += '</div>';
    return { html, semNav: true, acoes: {
      cls: (b) => { const p = S.produto(b.dataset.id); if (p && classificar(p, b.dataset.v)) { toast(p.nome + ' → ' + b.dataset.v); atualizar(); } },
      grupo: (b) => {
        const alvo = paraClassificar().filter((p) => (p.grupoSaipos || '') === b.dataset.g);
        modal('<h3>Classificar ' + plural(alvo.length, 'produto', 'produtos') + ' como ' + esc(b.dataset.v) + '?</h3><p class="dica">' + alvo.slice(0, 12).map((p) => esc(p.nome)).join(', ') + (alvo.length > 12 ? '…' : '') + '</p><button class="btn" data-m="sim">Classificar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          sim: () => { let n = 0; alvo.forEach((p) => { if (classificar(p, b.dataset.v)) n++; }); fecharModal(); toast(plural(n, 'produto classificado', 'produtos classificados') + '.'); atualizar(); }, nao: fecharModal });
      },
      outra: (b) => modal('<h3>Nova classificação</h3><input id="cl-nova" class="inp" maxlength="30" placeholder="Ex.: Laticínios"><button class="btn" data-m="ok">Usar</button><button class="lnk" data-m="nao">Cancelar</button>', {
        ok: (bb, m) => { const v = $('#cl-nova', m).value.trim(); if (!v) return; const p = S.produto(b.dataset.id); fecharModal(); if (p && classificar(p, v)) { toast(p.nome + ' → ' + v); atualizar(); } }, nao: fecharModal })
    } };
  };

  // ================= EDITAR PRODUTO =================
  // Dados fiscais do produto (usados na NF-e de transferência)
  const ORIGENS = [['0', '0 · Nacional'], ['1', '1 · Estrangeira (importação direta)'], ['2', '2 · Estrangeira (mercado interno)'], ['3', '3 · Nacional, conteúdo importado 40–70%'], ['4', '4 · Nacional (processo produtivo básico)'], ['5', '5 · Nacional, conteúdo importado até 40%'], ['6', '6 · Estrangeira sem similar (importação direta)'], ['7', '7 · Estrangeira sem similar (mercado interno)'], ['8', '8 · Nacional, conteúdo importado acima de 70%']];
  function fiscalProdHtml(f) {
    const fz = f.fiscal || {}, cfg = S.config().nfe || {};
    const ok = soDig(fz.ncm).length === 8 && Number(fz.custo) > 0;
    const campo = (k, rot, v, ph, modo, dica) => '<div class="campo" style="gap:4px"><label class="lbl" for="fz-' + k + '" style="font-size:13px">' + rot + '</label><input id="fz-' + k + '" data-fz="' + k + '" class="inp" value="' + esc(v == null ? '' : String(v)) + '" placeholder="' + esc(ph || '') + '"' + (modo ? ' inputmode="' + modo + '"' : '') + ' style="height:44px">' + (dica ? '<span class="dica" style="margin:0">' + dica + '</span>' : '') + '</div>';
    return '<details class="card" style="padding:10px 14px"' + (ok ? '' : ' open') + '><summary style="cursor:pointer;font-weight:600;min-height:32px;display:flex;justify-content:space-between;gap:8px;align-items:center">Dados fiscais (nota fiscal)' +
      '<span class="tag" style="' + (ok ? '' : 'background:var(--warn-bg);color:var(--warn)') + '">' + (ok ? 'NCM ' + esc(fz.ncm) + ' · CFOP ' + esc(fz.cfop || cfg.cfopInsumo || '') : 'incompleto') + '</span></summary>' +
      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">' +
      '<div class="grid2">' + campo('ncm', 'NCM', fz.ncm, '8 números', 'numeric') + campo('cest', 'CEST', fz.cest, 'Se tiver', 'numeric') + '</div>' +
      '<div class="grid2"><button class="btn sec2 peq" data-a="ncmNet">🔎 Pesquisar NCM</button><button class="btn sec2 peq" data-a="fiscalCompletar">✨ Completar tudo</button></div>' +
      '<div class="grid2">' + campo('cfop', 'CFOP (dentro de PE)', fz.cfop, cfg.cfopInsumo || '5152', 'numeric') + campo('cfopExterno', 'CFOP (fora de PE)', fz.cfopExterno, '6152', 'numeric') + '</div>' +
      '<div class="grid2">' + campo('unidade', 'Unidade na nota', fz.unidade, 'UN, KG, L') + campo('custo', 'Valor unitário (R$)', fz.custo ? String(fz.custo).replace('.', ',') : '', 'Ex.: 12,50', 'decimal') + '</div>' +
      '<div class="campo" style="gap:4px"><label class="lbl" for="fz-origem" style="font-size:13px">Origem da mercadoria</label><select id="fz-origem" data-fz="origem" class="inp" style="height:44px">' + ORIGENS.map(([v, t]) => '<option value="' + v + '"' + (String(fz.origem == null ? cfg.icmsOrigem || '0' : fz.origem) === v ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div>' +
      '<div class="grid2">' + campo('ibsCst', 'IBS/CBS · CST', fz.ibsCst, cfg.ibsCst || '410', 'numeric') + campo('ibsClass', 'IBS/CBS · Classificação', fz.ibsClass, cfg.ibsClass || '410002', 'numeric') + '</div>' +
      (fz.atualizadoEmitte ? '<span class="dica" style="margin:0">Veio do Emitte' + (fz.emitteNome ? ' (' + esc(fz.emitteNome) + ')' : '') + ' em ' + S.fmtData(new Date(fz.atualizadoEmitte)) + '.</span>' : '') +
      '<span class="dica" style="margin:0">Campos em branco usam o padrão de Ajustes › Nota fiscal. Confirme os códigos com o contador.</span></div></details>';
  }
  VIEWS.produto = (r) => {
    if (!S.ehAdmin) { setTimeout(() => ir('#/produtos'), 0); return { html: '', semNav: true }; }
    if (!formProd || formProd._id !== r.arg) {
      const p = r.arg !== 'novo' ? S.produto(r.arg) : null;
      formProd = p ? JSON.parse(JSON.stringify(p)) : { nome: '', categoria: S.categorias()[0] || '', dias: { r: 3, c: 30, a: 0 }, alergenicos: [], maisUsados: false };
      formProd._id = r.arg; formProd._erros = {};
    }
    const f = formProd, e = f._erros, novo = r.arg === 'novo';
    const err = (k) => e[k] ? '<div class="msg-erro" role="alert">' + esc(e[k]) + '</div>' : '';
    const d = S.config();
    const linhas = [['r', 'Resfriado'], ['c', 'Congelado'], ['a', 'Ambiente']].map(([k, nome]) =>
      '<div class="linha" style="border-bottom:1px solid var(--soft2)"><span class="tx"><span class="t1">' + nome + '</span><span class="t2">' + esc(d.ajustes.temp[k]) + '</span></span>' +
      '<div class="step"><button data-a="dia" data-k="' + k + '" data-d="-1" aria-label="Menos um dia em ' + nome + '">−</button>' +
      '<span class="v" style="min-width:86px;font-size:15px' + (f.dias[k] ? '' : ';color:var(--quiet);font-weight:500') + '">' + (f.dias[k] ? plural(f.dias[k], 'dia', 'dias') : 'Não permitido') + '</span>' +
      '<button data-a="dia" data-k="' + k + '" data-d="1" aria-label="Mais um dia em ' + nome + '">+</button></div></div>').join('');
    let html = '<header class="hdr sub"><a class="voltar" href="#/produtos" aria-label="Voltar">' + I.voltar + '</a><h1>' + (novo ? 'Novo produto' : 'Editar produto') + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="campo"><label class="lbl" for="p-nome">Nome na etiqueta</label><input id="p-nome" class="inp' + (e.nome ? ' erro' : '') + '" value="' + esc(f.nome) + '" maxlength="40" autocomplete="off">' + err('nome') + '</div>' +
      '<div class="campo"><label class="lbl" for="p-cat">Categoria</label><div style="display:flex;gap:8px"><select id="p-cat" class="inp' + (e.categoria ? ' erro' : '') + '">' +
      S.categorias().map((c) => '<option' + (c === f.categoria ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>' +
      '<button class="btn sec2 peq" style="width:auto;padding:0 14px;flex:none" data-a="novaCat">Nova</button></div>' + err('categoria') + '</div>' +
      '<div class="campo"><span class="lbl">Validade por conservação</span><div class="card">' + linhas + '</div>' +
      '<span class="dica" style="margin-top:6px">Chegou a 0 = conservação não permitida. Confira os prazos com o manual de boas práticas.</span>' + err('dias') + err('dias_r') + err('dias_c') + err('dias_a') + '</div>' +
      '<div class="campo"><span class="lbl">Alergênicos (saem na etiqueta 60×40 e 100×50)</span><div class="chips">' +
      S.ALERGENICOS.map((a) => '<button class="chip" data-a="alerg" data-v="' + esc(a) + '" aria-pressed="' + f.alergenicos.includes(a) + '">' + esc(a) + '</button>').join('') + '</div></div>' +
      '<div class="campo"><span class="lbl">Códigos de barras do fornecedor <span class="dica" style="font-weight:400">(para ler na transferência)</span></span>' +
      ((f.codigos || []).length ? '<div class="chips">' + f.codigos.map((c, i) => '<button class="chip" data-a="tirarCod" data-i="' + i + '" aria-label="Remover código ' + esc(c) + '">' + esc(c) + ' ✕</button>').join('') + '</div>' : '') +
      '<div style="display:flex;gap:8px"><input id="p-cod" class="inp" inputmode="numeric" autocomplete="off" placeholder="Digite ou leia o código"><button class="btn sec2 peq" style="width:auto;padding:0 12px;flex:none" data-a="lerCod" aria-label="Ler código com a câmera">' + I.camera + '</button><button class="btn sec2 peq" style="width:auto;padding:0 14px;flex:none" data-a="addCod">Adicionar</button></div>' + err('codigos') + '</div>' +
      fiscalProdHtml(f) +
      '<label class="card linha"><span class="tx"><span class="t1">Produto de cozimento</span><span class="t2">Pede o peso pronto e calcula a perda no relatório de produção</span></span><input id="p-coz" type="checkbox" style="width:24px;height:24px;accent-color:var(--green)"' + (S.ehCozimento(f) ? ' checked' : '') + '></label>' +
      '<label class="card linha"><span class="tx"><span class="t1">Não faz etiqueta</span><span class="t2">Produto só com código de barras (bebidas, descartáveis, limpeza…)</span></span><input id="p-semetq" type="checkbox" style="width:24px;height:24px;accent-color:var(--green)"' + (f.semEtiqueta ? ' checked' : '') + '></label>' +
      '<label class="card linha"><span class="tx"><span class="t1">Mostrar nos "Mais usados"</span><span class="t2">Atalho na tela de início</span></span><input id="p-mais" type="checkbox" style="width:24px;height:24px;accent-color:var(--green)"' + (f.maisUsados ? ' checked' : '') + '></label>' +
      '</div><div class="rodape-fixo"><button class="btn" data-a="salvar">Salvar produto</button>' + (novo ? '' : '<button class="lnk perigo" data-a="excluir">Excluir produto</button>') + '</div>';
    return {
      html, semNav: true,
      acoes: {
        fiscalCompletar: async (b) => {
          b.disabled = true; b.textContent = 'Completando…';
          const r = await completarFiscal(Object.assign({}, f, { nome: f.nome || '' }), true);
          f.fiscal = Object.assign({}, f.fiscal || {}, r.f); atualizar();
          modal('<h3>Dados fiscais</h3>' + (r.feito.length ? '<p><b>Preenchido:</b> ' + esc(r.feito.join(', ')) + '.</p>' : '<p>Nada novo para preencher.</p>') + (r.aviso.length ? '<div class="aviso warn">' + r.aviso.map(esc).join('<br>') + '</div>' : '') +
            '<p class="dica" style="margin:0">CFOP, origem e IBS/CBS em branco usam o padrão de Ajustes › Nota fiscal. Lembre de <b>salvar o produto</b>.</p><button class="btn" data-m="ok">OK</button>', { ok: fecharModal });
        },
        ncmNet: () => pesquisarNcm(f.nome || '', (cod) => { f.fiscal = Object.assign({}, f.fiscal || {}, { ncm: cod, ncmFonte: '' }); const el = $('#fz-ncm'); if (el) el.value = cod; else atualizar(); toast('NCM ' + cod + ' escolhido. Salve o produto.'); }),
        input: (el) => { if (el.id === 'p-nome') { f.nome = el.value; if (e.nome) { delete e.nome; } } if (el.dataset.fz) { f.fiscal = Object.assign({}, f.fiscal || {}); f.fiscal[el.dataset.fz] = el.dataset.fz === 'custo' ? S.num(el.value) : el.value.trim(); f._fiscalMudou = true; } },
        change: (el) => { if (el.id === 'p-cat') f.categoria = el.value; if (el.id === 'p-mais') f.maisUsados = el.checked; if (el.id === 'p-semetq') { f.semEtiqueta = el.checked; f._semEtqMudou = true; } if (el.id === 'p-coz') { f.cozimento = el.checked; f._cozMudou = true; } if (el.dataset.fz) { f.fiscal = Object.assign({}, f.fiscal || {}); f.fiscal[el.dataset.fz] = el.dataset.fz === 'custo' ? S.num(el.value) : el.value.trim(); f._fiscalMudou = true; } },
        dia: (b) => { const k = b.dataset.k; f.dias[k] = Math.max(0, Math.min(365, f.dias[k] + Number(b.dataset.d))); delete e.dias; atualizar(); },
        addCod: () => { const v = ($('#p-cod').value || '').trim(); if (!v) return; f.codigos = (f.codigos || []).filter((c) => c !== v).concat(v); delete e.codigos; atualizar(); },
        tirarCod: (b) => { f.codigos.splice(Number(b.dataset.i), 1); atualizar(); },
        lerCod: () => Leitor.abrir('Ler código do produto', (txt) => { f.codigos = (f.codigos || []).filter((c) => c !== txt).concat(txt); fecharModal(); atualizar(); return { ok: txt }; }),
        enter: (el) => { if (el.id === 'p-cod') { const v = el.value.trim(); if (v) { f.codigos = (f.codigos || []).filter((c) => c !== v).concat(v); atualizar(); } } },
        alerg: (b) => { const a = b.dataset.v; f.alergenicos = f.alergenicos.includes(a) ? f.alergenicos.filter((x) => x !== a) : f.alergenicos.concat(a); atualizar(); },
        novaCat: () => modal('<h3>Nova categoria</h3><input id="m-cat" class="inp" autofocus maxlength="30" placeholder="Ex.: Massas"><button class="btn" data-m="ok">Adicionar</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          ok: (b, m) => { const v = $('#m-cat', m).value.trim(); if (!v) return; S.addCategoria(v); f.categoria = S.categorias().find((c) => S.norm(c) === S.norm(v)); fecharModal(); atualizar(); },
          nao: fecharModal }),
        salvar: () => {
          f.nome = $('#p-nome').value;
          const dadosP = { id: novo ? null : f._id, nome: f.nome, categoria: f.categoria, dias: f.dias, alergenicos: f.alergenicos, maisUsados: f.maisUsados, codigos: f.codigos || [] };
          if (f._semEtqMudou) dadosP.semEtiqueta = !!f.semEtiqueta;
          if (f._cozMudou) dadosP.cozimento = !!f.cozimento;
          if (f._fiscalMudou) { const fz = Object.assign({}, f.fiscal); ['ncm', 'cest', 'cfop', 'cfopExterno'].forEach((k) => { if (fz[k] != null) fz[k] = soDig(fz[k]); }); if (fz.unidade) fz.unidade = String(fz.unidade).toUpperCase(); dadosP.fiscal = fz; }
          const res = S.salvarProduto(dadosP);
          if (!res.ok) { f._erros = res.erros; atualizar(); toast('Confira os campos destacados.'); return; }
          formProd = null; toast('Produto salvo.'); ir('#/produtos');
        },
        excluir: () => modal('<h3>Excluir "' + esc(f.nome) + '"?</h3><p>Se o produto já tem produções no relatório, ele é só arquivado e o histórico continua.</p><button class="btn perigo" data-m="sim">Excluir</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
          sim: () => { const r2 = S.excluirProduto(f._id); formProd = null; fecharModal(); toast(r2 === 'arquivado' ? 'Produto arquivado (o histórico foi mantido).' : 'Produto excluído.'); ir('#/produtos'); },
          nao: fecharModal })
      }
    };
  };

  // ================= NOVA ETIQUETA =================
  VIEWS.nova = (r) => {
    const pid = r.q.get('p');
    if (!rascunho) rascunho = novoRascunho(pid);
    const R = rascunho, e = R.erros, p = S.produto(R.produtoId), d = S.config();
    const err = (k) => e[k] ? '<div class="msg-erro" role="alert">' + esc(e[k]) + '</div>' : '';
    const manip = new Date(R.manipulacao), val = S.calcValidade(manip, R.dias);
    const padrao = p ? p.dias[R.cons] : 0;
    let html = '<header class="hdr sub"><a class="voltar" href="#/inicio" aria-label="Voltar">' + I.voltar + '</a><h1>' + (R.soTroca ? 'Troca de etiqueta' : 'Nova etiqueta') + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Tipo"><button data-a="tipoEtq" data-v="prod" aria-pressed="' + !R.soTroca + '">Produção nova</button><button data-a="tipoEtq" data-v="troca" aria-pressed="' + !!R.soTroca + '">Só troca de etiqueta</button></div>' +
      (R.soTroca ? '<div class="aviso info">Troca de etiqueta: sai com um <b>lote novo</b> e fica registrada (o QR funciona ao bipar), mas <b>não entra na produção, no estoque nem no custo</b>.</div>' : '') +
      '<div class="campo"><span class="lbl">Produto</span><button class="inp' + (e.produto ? ' erro' : '') + '" data-a="escolher" style="display:flex;align-items:center;justify-content:space-between;text-align:left;font-weight:600;height:52px">' +
      (p ? esc(p.nome) : '<span style="color:var(--quiet);font-weight:400">Escolher produto</span>') + I.baixo + '</button>' + err('produto') + '</div>';
    if (p) {
      html += '<div class="campo"><span class="lbl">Conservação</span><div class="seg" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="Conservação">' +
        ['r', 'c', 'a'].map((k) => '<button data-a="cons" data-c="' + k + '" aria-pressed="' + (R.cons === k) + '"' + (p.dias[k] ? '' : ' disabled title="Não permitido para este produto"') + '>' + S.CONS[k].nome + '</button>').join('') + '</div>' + err('cons') + '</div>';
      html += '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Dias de validade</span><span class="t2">' + esc(d.ajustes.temp[R.cons]) + ' · padrão ' + plural(padrao, 'dia', 'dias') + '</span></span>' +
        '<div class="step"><button data-a="dias" data-d="-1" aria-label="Menos um dia">−</button><span class="v">' + plural(R.dias, 'dia', 'dias') + '</span><button data-a="dias" data-d="1" aria-label="Mais um dia">+</button></div></div>';
      if (R.dias !== padrao) html += '<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--warn);margin-top:-6px">Prazo personalizado só nesta etiqueta<button class="lnk" data-a="padrao">Usar padrão</button></div>';
      const loM = new Date(manip.getTime() - manip.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      html += '<div class="grid2"><div class="campo"><label class="lbl" for="manip">Manipulação' + (R.soTroca ? ' (da etiqueta antiga)' : '') + '</label><input id="manip" type="datetime-local" class="inp' + (e.manipulacao ? ' erro' : '') + '" value="' + loM + '" max="' + new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) + '" style="height:auto;min-height:52px;font-weight:600;font-size:15px;padding:6px 10px">' +
        '<span class="dica" style="margin:2px 0 0">' + (Math.abs(Date.now() - manip.getTime()) > 5 * 6e4 ? '<button class="lnk" style="padding:0;min-height:0;font-size:13px" data-a="agora">usar agora</button>' : 'agora') + '</span>' + err('manipulacao') + '</div>' +
        '<div class="campo"><span class="lbl">Validade</span><div class="box-val" style="background:var(--warn-bg);border:1px solid var(--warn-line)"><span class="a" style="color:var(--warn)">' + S.fmtData(val) + '</span><span class="b" style="color:var(--warn-t)">' + S.fmtHora(val) + ' · calculada</span></div></div></div>';
    }
    const resps = S.perfil ? S.usuarios().filter((u) => u.ativo !== false).map((u) => u.nome) : d.ajustes.responsaveis;
    html += '<div class="grid2"><div class="campo"><label class="lbl" for="lote">Lote</label><input id="lote" class="inp' + (e.lote ? ' erro' : '') + '" value="' + esc(R.lote) + '" autocomplete="off" maxlength="20">' + err('lote') + '</div>' +
      '<div class="campo"><label class="lbl" for="resp">Responsável</label><input id="resp" class="inp' + (e.responsavel ? ' erro' : '') + '" value="' + esc(R.responsavel) + '" list="lista-resp" autocomplete="off" maxlength="30"><datalist id="lista-resp">' + resps.map((x) => '<option value="' + esc(x) + '">').join('') + '</datalist>' + err('responsavel') + '</div></div>';
    if (R.soTroca && p) {
      const o = loteOriginal(R);
      if (o) aplicarOrig(R, o);
      const lo = new Date(new Date(R.manipulacao).getTime() - new Date(R.manipulacao).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      html += '<div class="campo"><label class="lbl" for="lote-ant">Lote da etiqueta antiga (opcional)</label><input id="lote-ant" class="inp" value="' + esc(R.loteAnt || '') + '" autocomplete="off" maxlength="20" placeholder="Para puxar a manipulação e a validade">' +
        '<div class="dica" id="lote-orig" style="margin-top:4px">' + (o ? '✓ Produção original encontrada: manipulação ' + S.fmtData(new Date(o.manipulacao)) + ' ' + S.fmtHora(new Date(o.manipulacao)) + ' · validade ' + S.fmtData(new Date(o.validade)) + (o.porcoesPorEtq ? ' · ' + plural(o.porcoesPorEtq, 'porção', 'porções') + ' por etiqueta' : '')
          : R._buscando ? 'Procurando o lote…' : R.loteAnt ? 'Lote antigo não encontrado: informe a manipulação abaixo.' : 'Sem lote antigo: informe a manipulação abaixo (lote fictício).') + '</div></div>';
    }
    const rend = S.rendimento(S.num(R.qtdProd), R.unidade, S.num(R.porcoes));
    if (!R.soTroca) html += '<div class="grid2"><div class="campo"><label class="lbl" for="qtd">Peso transformado <span class="req">*</span></label>' +
      '<div style="display:flex;gap:6px"><input id="qtd" class="inp' + (e.qtdProd ? ' erro' : '') + '" inputmode="decimal" value="' + esc(R.qtdProd) + '" placeholder="Ex.: 3,5" style="flex:1;font-weight:700;font-size:18px" autocomplete="off">' +
      '<div class="seg" style="grid-template-columns:1fr 1fr;flex:none;width:92px" role="group" aria-label="Unidade">' + S.UNIDADES_PESO.map((u) => '<button data-a="un" data-v="' + u + '" aria-pressed="' + (R.unidade === u) + '" style="height:40px">' + u + '</button>').join('') + '</div></div>' + err('qtdProd') + '</div>' +
      '<div class="campo"><label class="lbl" for="porcoes">Porções produzidas <span class="req">*</span></label><input id="porcoes" class="inp' + (e.porcoes ? ' erro' : '') + '" inputmode="numeric" value="' + esc(R.porcoes) + '" placeholder="Ex.: 20" style="font-weight:700;font-size:18px" autocomplete="off">' + err('porcoes') + '</div></div>' +
      '<div class="dica" id="rend" style="margin-top:-4px">' + (rend ? 'Rendimento: <b>' + esc(rend) + '</b> · vai para o relatório do dia' : 'O peso e as porções vão para o relatório do dia.') + '</div>';
    if (p && S.ehCozimento(p) && !R.soTroca) {
      html += '<div class="campo"><label class="lbl" for="pronto">Peso pronto, depois do cozimento</label><div style="display:flex;gap:6px;align-items:center"><input id="pronto" class="inp" inputmode="decimal" value="' + esc(R.pesoPronto || '') + '" placeholder="Ex.: 2,6" style="flex:1;font-weight:700;font-size:18px" autocomplete="off"><span style="font-weight:600;width:40px">' + esc(R.unidade) + '</span></div>' +
        '<div class="dica" id="perda" style="margin-top:4px">' + perdaHtml() + '</div></div>';
    }
    if (p && !S.ehInsumoBruto(p) && !R.soTroca) {
      if (R.insumoId === undefined) { const i0 = S.insumoDoProduto(p); R.insumoId = i0 ? i0.id : ''; }
      const ins = S.produtos().filter(S.ehInsumoBruto).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      html += '<div class="campo"><label class="lbl" for="insumo">Insumo bruto usado (para o custo da porção)</label><select id="insumo" class="inp"><option value="">— Não calcular o custo —</option>' +
        ins.map((i) => '<option value="' + i.id + '"' + (R.insumoId === i.id ? ' selected' : '') + '>' + esc(i.nome) + (Number((i.fiscal || {}).custo) > 0 ? ' · R$ ' + Number(i.fiscal.custo).toFixed(2).replace('.', ',') + '/' + esc(R.unidade) : ' · sem custo') + '</option>').join('') + '</select>' +
        '<div class="dica" id="custo-porc" style="margin-top:4px">' + custoPorcHtml() + '</div></div>';
    }
    if (Array.isArray(R.grupos)) html += gruposEtqHtml();
    else {
    html += '<div class="campo"><label class="lbl" for="por-etq">Porções em cada etiqueta ' + (R.soTroca ? '<span class="dica" style="display:inline">(opcional)</span>' : '<span class="req">*</span>') + '</label><input id="por-etq" class="inp' + (e.porcoesPorEtq ? ' erro' : '') + '" inputmode="numeric"' + ' value="' + esc(R.porcoesPorEtq) + '" placeholder="Ex.: 1" style="font-weight:700;font-size:18px" autocomplete="off">' + err('porcoesPorEtq') +
      '<div id="sug-etq">' + sugestaoEtq() + '</div></div>';
    html += '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Quantidade de etiquetas</span><span class="t2">Quantas vão sair na impressora</span></span><div class="step"><button data-a="etq" data-d="-1" aria-label="Menos uma etiqueta">−</button><input class="v" id="etq-n" type="text" inputmode="numeric" aria-label="Quantidade de etiquetas" value="' + R.etiquetas + '" style="width:52px;min-width:0;border:1.5px solid var(--line);border-radius:10px;height:40px;background:var(--card);color:inherit;font-family:inherit"><button data-a="etq" data-d="1" aria-label="Mais uma etiqueta">+</button></div></div>' + err('etiquetas');
    html += '<button class="lnk" data-a="gruposOn" style="align-self:flex-start;min-height:0;padding:2px 0">Personalizar: etiquetas com quantidades diferentes</button>';
    }
    html += '</div><div class="rodape-fixo"><button class="btn" data-a="conferir">Conferir e imprimir</button></div>';

    const pickerHtml = (busca) => {
      const qn = S.norm(busca);
      const ps = S.produtosEtiqueta().filter((x) => !qn || S.norm(x.nome).includes(qn));
      return ps.length ? ps.map((x) => '<button class="lst-item" data-m="pick" data-id="' + x.id + '">' + ava(x) + '<span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + esc(x.nome) + '</span><span class="dica">' + esc(x.categoria) + '</span></span></button>').join('')
        : '<div class="vazio">Nada encontrado. <a href="#/produto/novo">Cadastrar produto</a></div>';
    };
    return {
      html, semNav: true,
      acoes: {
        escolher: () => {
          modal('<h3>Escolher produto</h3><input id="m-busca" class="inp" type="search" placeholder="Buscar" autofocus><div class="picker-lista" id="m-lista">' + pickerHtml('') + '</div><button class="btn sec2" data-m="fechar">Cancelar</button>', {
            input: (el, m) => { if (el.id === 'm-busca') $('#m-lista', m).innerHTML = pickerHtml(el.value); },
            pick: (b) => { escolherProduto(R, b.dataset.id); fecharModal(); atualizar(); },
            fechar: fecharModal
          });
        },
        cons: (b) => { if (b.disabled) return; R.cons = b.dataset.c; R.dias = p.dias[R.cons]; delete e.cons; atualizar(); },
        dias: (b) => { R.dias = Math.max(1, Math.min(365, R.dias + Number(b.dataset.d))); delete e.dias; atualizar(); },
        padrao: () => { R.dias = padrao; atualizar(); },
        agora: () => { const n = new Date(), ant = new Date(R.manipulacao); if (!R.soTroca && R.lote === S.proximoLote(ant)) R.lote = S.proximoLote(n); R.manipulacao = n.toISOString(); delete e.manipulacao; atualizar(); },
        un: (b) => { R.unidade = b.dataset.v; delete e.qtdProd; atualizar(); },
        tipoEtq: (b) => { R.soTroca = b.dataset.v === 'troca'; R.erros = {}; R.loteAnt = ''; R._origId = null; R.manipulacao = new Date().toISOString(); R.lote = S.proximoLote(new Date()); atualizar(); },
        change: (el) => { if (el.id === 'insumo') { R.insumoId = el.value; atualizarRendimento(); } if (el.id === 'manip' && el.value) { const ant = new Date(R.manipulacao), nov = new Date(el.value); if (!R.soTroca && R.lote === S.proximoLote(ant)) R.lote = S.proximoLote(nov); R.manipulacao = nov.toISOString(); delete e.manipulacao; atualizar(); } },
        usarSug: (b) => { R.etiquetas = Number(b.dataset.n); delete R.erros.etiquetas; atualizar(); },
        gruposOn: (b) => { R.grupos = b && b.dataset.g ? JSON.parse(b.dataset.g) : gruposSugeridos(R); delete R.erros.etiquetas; atualizar(); },
        gruposOff: () => { const g = R.grupos || []; if (g[0]) { R.porcoesPorEtq = String(g[0].porc || ''); R.etiquetas = Math.max(1, Math.min(99, g.reduce((t, x) => t + (x.n || 0), 0))); } R.grupos = null; atualizar(); },
        gAdd: () => { const tot = S.num(R.porcoes), soma = R.grupos.reduce((t, x) => t + x.n * x.porc, 0); R.grupos.push({ n: 1, porc: tot > soma ? tot - soma : (R.grupos[R.grupos.length - 1] || {}).porc || 1 }); atualizar(); },
        gDel: (b) => { R.grupos.splice(Number(b.dataset.i), 1); if (!R.grupos.length) R.grupos.push({ n: 1, porc: 1 }); atualizar(); },
        gN: (b) => { const g = R.grupos[Number(b.dataset.i)]; g.n = Math.max(1, Math.min(99, g.n + Number(b.dataset.d))); atualizar(); },
        etq: (b) => { R.etiquetas = Math.max(1, Math.min(99, R.etiquetas + Number(b.dataset.d))); atualizar(); },
        input: (el) => {
          if (el.id === 'lote') { R.lote = el.value; delete e.lote; }
          if (el.id === 'lote-ant') { R.loteAnt = el.value; procurarLote(R); atualizar(); return; }
          if (el.id === 'resp') { R.responsavel = el.value; delete e.responsavel; }
          if (el.id === 'qtd') { R.qtdProd = el.value; delete e.qtdProd; atualizarRendimento(); }
          if (el.id === 'pronto') { R.pesoPronto = el.value; const pe = $('#perda'); if (pe) pe.innerHTML = perdaHtml(); }
          if (el.dataset && el.dataset.g != null) { // linha do personalizado: n etiquetas de p porções
            const g = R.grupos[Number(el.dataset.i)]; if (!g) return;
            const max = el.dataset.g === 'n' ? 2 : 4, v = el.value.replace(/\D/g, '').slice(0, max); if (el.value !== v) el.value = v;
            if (el.dataset.g === 'n') g.n = Math.min(99, Number(v) || 0); else g.porc = Number(v) || 0;
            const tt = $('#g-tot'); if (tt) tt.innerHTML = totalGruposHtml();
            return;
          }
          if (el.id === 'etq-n') {
            const v = el.value.replace(/\D/g, '').slice(0, 2); if (el.value !== v) el.value = v;
            if (Number(v) >= 1) { R.etiquetas = Number(v); delete e.etiquetas; }
            { const sg = $('#sug-etq'); if (sg) sg.innerHTML = sugestaoEtq(); }
            return;
          }
          if (el.id === 'por-etq') {
            R.porcoesPorEtq = el.value.replace(/\D/g, '').slice(0, 4); if (el.value !== R.porcoesPorEtq) el.value = R.porcoesPorEtq;
            if (R.soTroca) R._porcManual = true;
            delete e.porcoesPorEtq; const sg = $('#sug-etq'); if (sg) sg.innerHTML = sugestaoEtq();
            return;
          }
          if (el.id === 'porcoes') {
            R.porcoes = el.value.replace(/\D/g, ''); if (el.value !== R.porcoes) el.value = R.porcoes;
            { const sg = $('#sug-etq'); if (sg) sg.innerHTML = sugestaoEtq(); }
            delete e.porcoes;
            atualizarRendimento();
          }
        },
        conferir: () => {
          R.erros = S.validarRascunho(R);
          if (R.soTroca) { const o = loteOriginal(R); if (o) aplicarOrig(R, o); }
          if (Object.keys(R.erros).length) { atualizar(); toast('Falta preencher: ' + Object.keys(R.erros).length + (Object.keys(R.erros).length === 1 ? ' campo.' : ' campos.')); const el = $('.erro'); if (el) el.focus(); return; }
          if (Array.isArray(R.grupos)) {
            const gs = R.grupos.filter((g) => g.n > 0 || g.porc > 0);
            if (!gs.length || gs.some((g) => !(g.n >= 1) || !(g.porc >= 1))) { toast('Em cada linha, preencha quantas etiquetas e quantas porções.'); return; }
            const tE = gs.reduce((t, g) => t + g.n, 0); if (tE > 200) { toast('No máximo 200 etiquetas de uma vez.'); return; }
            R.grupos = gs;
            const princ = gs.slice().sort((a, b) => b.n - a.n)[0];
            R.porcoesPorEtq = String(princ.porc); R.etiquetas = tE;
            const tP = gs.reduce((t, g) => t + g.n * g.porc, 0), prod = S.num(R.porcoes);
            const ir2 = () => { trabalho = { origem: R.soTroca ? 'troca' : 'nova', qtd: tE, grupos: gs.map((g) => ({ n: g.n, porc: g.porc })) }; ir('#/imprimir'); };
            if (!R.soTroca && prod > 0 && tP !== prod) {
              modal('<h3>Não bate com a produção</h3><p>As etiquetas somam <b>' + plural(tP, 'porção', 'porções') + '</b> e a produção é de <b>' + plural(prod, 'porção', 'porções') + '</b>.</p><button class="btn sec2" data-m="nao">Voltar e ajustar</button><button class="btn" data-m="sim">Imprimir assim mesmo</button>', { nao: fecharModal, sim: () => { fecharModal(); ir2(); } });
              return;
            }
            ir2(); return;
          }
          trabalho = { origem: R.soTroca ? 'troca' : 'nova', qtd: R.etiquetas };
          ir('#/imprimir');
        }
      }
    };
  };

  // Sugere quantas etiquetas (total ÷ por etiqueta), mas só aplica se a pessoa tocar.
  function sugestaoEtq() {
    const R = rascunho; if (!R) return '';
    const tot = S.num(R.porcoes), pe = S.num(R.porcoesPorEtq);
    if (!(tot >= 1 && pe >= 1 && pe <= tot)) return '';
    const n = Math.min(99, Math.ceil(tot / pe));
    const r = tot % pe, div = r && tot > pe && n <= 99 ? '<button class="lnk" data-a="gruposOn" data-g=\'' + JSON.stringify([{ n: Math.floor(tot / pe), porc: pe }, { n: 1, porc: r }]) + '\' style="padding:4px 0;min-height:0;display:block">ou dividir certinho: ' + Math.floor(tot / pe) + ' de ' + pe + ' + 1 de ' + r + ' = ' + tot + ' porções</button>' : '';
    if (n === R.etiquetas) return '<span class="dica">' + tot + ' porções ÷ ' + pe + ' = ' + plural(n, 'etiqueta', 'etiquetas') + ' ✓</span>' + div;
    return '<button class="lnk" data-a="usarSug" data-n="' + n + '" style="padding:4px 0;min-height:0">' + tot + ' porções ÷ ' + pe + ' = ' + plural(n, 'etiqueta', 'etiquetas') + ' · usar ' + n + '</button>' + div;
  }
  // Personalizado: n etiquetas de p porções em cada linha (ex.: 14 de 20 + 1 de 13 = 293)
  function gruposSugeridos(R) {
    const tot = S.num(R.porcoes), pe = S.num(R.porcoesPorEtq);
    if (tot >= 1 && pe >= 1 && pe < tot) { const n = Math.floor(tot / pe), r = tot - n * pe; return r ? [{ n: Math.min(99, n), porc: pe }, { n: 1, porc: r }] : [{ n: Math.min(99, n), porc: pe }]; }
    return [{ n: Math.max(1, R.etiquetas || 1), porc: pe || 1 }];
  }
  function totalGruposHtml() {
    const R = rascunho; if (!R || !Array.isArray(R.grupos)) return '';
    const tE = R.grupos.reduce((t, g) => t + (g.n || 0), 0), tP = R.grupos.reduce((t, g) => t + (g.n || 0) * (g.porc || 0), 0), prod = S.num(R.porcoes);
    const conta = R.grupos.filter((g) => g.n && g.porc).map((g) => g.n + '×' + g.porc).join(' + ');
    const est = !prod || R.soTroca ? '' : tP === prod ? ' <b style="color:var(--green)">✓ bate com a produção</b>' : tP < prod ? ' <b style="color:#B3261E">faltam ' + (prod - tP) + '</b>' : ' <b style="color:#B3261E">passou ' + (tP - prod) + '</b>';
    return '<b>' + plural(tE, 'etiqueta', 'etiquetas') + ' · ' + plural(tP, 'porção', 'porções') + '</b>' + (conta ? ' <span style="color:var(--quiet)">(' + conta + ')</span>' : '') + est;
  }
  function gruposEtqHtml() {
    const R = rascunho, inp = 'class="inp" inputmode="numeric" autocomplete="off" style="width:64px;height:40px;text-align:center;font-weight:700;font-size:17px;padding:0 4px"';
    return '<div class="campo"><span class="lbl">Etiquetas personalizadas</span>' +
      R.grupos.map((g, i) => '<div class="card linha" style="padding:6px 8px;gap:6px;flex-wrap:wrap">' +
        '<input ' + inp + ' data-g="n" data-i="' + i + '" value="' + (g.n || '') + '" aria-label="Quantidade de etiquetas da linha ' + (i + 1) + '">' +
        '<span style="font-size:14px">etiqueta' + (g.n === 1 ? '' : 's') + ' de</span>' +
        '<input ' + inp + ' data-g="p" data-i="' + i + '" value="' + (g.porc || '') + '" aria-label="Porções por etiqueta da linha ' + (i + 1) + '">' +
        '<span style="font-size:14px;flex:1">porções</span>' +
        (R.grupos.length > 1 ? '<button class="lnk perigo" data-a="gDel" data-i="' + i + '" aria-label="Tirar a linha" style="min-height:0;padding:4px 8px">✕</button>' : '') + '</div>').join('') +
      '<button class="btn sec2 peq" data-a="gAdd">+ Outra quantidade</button>' +
      '<div class="dica" id="g-tot" style="margin-top:4px">' + totalGruposHtml() + '</div>' +
      '<button class="lnk" data-a="gruposOff" style="align-self:flex-start;min-height:0;padding:2px 0">Voltar para etiquetas todas iguais</button></div>';
  }
  function perdaHtml() {
    const R = rascunho, cru = S.num(R && R.qtdProd), pr = S.num(R && R.pesoPronto);
    if (!(cru > 0)) return 'Preencha o peso transformado (cru) e o peso pronto para calcular a perda.';
    if (!(pr > 0)) return 'Opcional: com o peso pronto, a perda do cozimento vai para o relatório.';
    const x = S.perdaDe(cru, pr), u = esc(R.unidade);
    if (x.qtd > 0) return 'Perda no cozimento: <b style="color:#B3261E">' + S.fmtNum(x.qtd) + ' ' + u + ' (' + String(x.pct).replace('.', ',') + '%)</b>';
    if (x.qtd < 0) return 'Rendeu mais que o peso cru: <b style="color:var(--green)">+' + S.fmtNum(-x.qtd) + ' ' + u + ' (+' + String(-x.pct).replace('.', ',') + '%)</b>';
    return 'Sem perda no cozimento.';
  }
  function custoPorcHtml() {
    const R = rascunho; if (!R || !R.insumoId) return 'Sem insumo escolhido, o custo da porção não é calculado.';
    const c = S.custoDaProducao(R.insumoId, S.num(R.qtdProd), S.num(R.porcoes)), i = S.produto(R.insumoId);
    if (!i || !(Number((i.fiscal || {}).custo) > 0)) return 'Este insumo está sem custo. Cadastre em Produtos › Custo dos produtos.';
    if (!c) return 'Preencha o peso e as porções para ver o custo da porção.';
    const R2 = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
    return S.fmtNum(c.qtd) + ' ' + esc(R.unidade) + ' × ' + R2(c.custoKg) + ' = ' + R2(c.total) + ' ÷ ' + S.num(R.porcoes) + ' → <b>' + R2(c.porcao) + ' por porção</b>';
  }
  function atualizarRendimento() {
    { const cp = $('#custo-porc'); if (cp) cp.innerHTML = custoPorcHtml(); }
    const R = rascunho, el = $('#rend'); if (!R || !el) return;
    const rend = S.rendimento(S.num(R.qtdProd), R.unidade, S.num(R.porcoes));
    el.innerHTML = rend ? 'Rendimento: <b>' + esc(rend) + '</b> · vai para o relatório do dia' : 'O peso e as porções vão para o relatório do dia.';
  }

  // Troca de etiqueta: produção original do mesmo produto e lote (para o QR e para usar a mesma manipulação)
  // troca: a etiqueta nova copia tudo o que vale ao bipar (manipulação, validade, porções por etiqueta)
  function aplicarOrig(R, o) {
    R.manipulacao = o.manipulacao; R.cons = o.cons; R.dias = o.dias; R.unidade = o.unidade || R.unidade;
    if (!R._porcManual || R._origId !== o.id) { R.porcoesPorEtq = o.porcoesPorEtq ? String(o.porcoesPorEtq) : ''; R._porcManual = false; }
    R._origId = o.id; R.responsavel = R.responsavel || o.responsavel;
  }
  let buscaLoteT = null;
  function procurarLote(R) {
    clearTimeout(buscaLoteT);
    if (loteOriginal(R) || !R.loteAnt) { R._buscando = false; return; }
    R._buscando = true;
    buscaLoteT = setTimeout(async () => { const lt = R.loteAnt; await S.buscarLote(lt, R.produtoId); if (R.loteAnt === lt) { R._buscando = false; atualizar(); } }, 500);
  }
  function loteOriginal(R) {
    const lt = S.norm((R && R.loteAnt) || ''); if (!lt) return null;
    return S.lancs().filter((l) => l.produtoId === R.produtoId && S.norm(l.lote) === lt && l.status !== 'cancelado').sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)))[0] || null;
  }
  // ================= IMPRIMIR =================
  function dadosEtiqueta() {
    if (!trabalho) return null;
    if (trabalho.origem === 'nova' || trabalho.origem === 'troca') {
      const R = rascunho, p = R && S.produto(R.produtoId);
      if (!p) return null;
      const porcoesQr = 0;
      if (!R.id) R.id = S.uid(); // o QR da etiqueta já leva o código do lançamento (na troca também: ela vira um registro próprio)
      const manip = new Date(R.manipulacao);
      return { id: R.id, produtoNome: p.nome, cons: R.cons, manipulacao: manip, validade: S.calcValidade(manip, R.dias), lote: R.lote.trim(),
        responsavel: R.responsavel.trim(), alergenicos: p.alergenicos, qtdProd: S.num(R.qtdProd), unidade: R.unidade, porcoes: S.num(R.porcoes), porcoesPorEtq: S.num(R.porcoesPorEtq), porcoesQr };
    }
    const l = S.lancamento(trabalho.lancId);
    return l && { id: l.id, produtoNome: l.produtoNome, cons: l.cons, manipulacao: new Date(l.manipulacao), validade: new Date(l.validade), lote: l.lote,
      responsavel: l.responsavel, alergenicos: l.alergenicos || [], qtdProd: l.qtdProd, unidade: l.unidade, porcoesPorEtq: l.porcoesPorEtq || 0 };
  }
  // Escolha do tamanho: grade de botões que quebra em linhas (cabem muitos tamanhos)
  function tamanhosHtml(acao, atual) {
    const base = S.TAMANHOS.filter((x) => !x.extra), extra = S.TAMANHOS.filter((x) => x.extra);
    const op = (x) => '<option value="' + x.k + '"' + (x.k === atual ? ' selected' : '') + '>' + x.w + ' × ' + x.h + ' mm</option>';
    return '<select class="inp" data-tam="' + acao + '" aria-label="Tamanho da etiqueta" style="height:48px;font-size:16px;font-weight:600">' +
      base.map(op).join('') + (extra.length ? '<optgroup label="Personalizados">' + extra.map(op).join('') + '</optgroup>' : '') + '</select>';
  }
  VIEWS.imprimir = () => {
    const dados = dadosEtiqueta();
    if (!dados) { setTimeout(() => ir('#/nova'), 0); return { html: '', semNav: true }; }
    const d = S.config();
    const tam = S.TAMANHOS.some((x) => x.k === ui.tamanho) ? ui.tamanho : d.ajustes.tamanhoPadrao;
    const t = S.TAMANHOS.find((x) => x.k === tam);
    const q = trabalho.qtd;
    const reimp = trabalho.origem === 'reimp';
    const viaPdf = !!downloads;
    let html = '<header class="hdr sub"><a class="voltar" href="' + (reimp ? '#/relatorio' : '#/nova?manter=1') + '" aria-label="Voltar">' + I.voltar + '</a><h1>' + (reimp ? 'Reimprimir etiqueta' : trabalho.origem === 'troca' ? 'Troca de etiqueta' : 'Conferir e imprimir') + '</h1></header><div class="sec" style="padding-bottom:16px">' +
      '<div class="previa"><canvas id="previa" role="img" aria-label="Prévia da etiqueta de ' + esc(dados.produtoNome) + '" style="box-shadow:0 2px 8px rgba(0,0,0,.15);border-radius:3px;background:#fff"></canvas><span class="dica">Prévia em escala · ' + t.w + '×' + t.h + ' mm</span></div>' +
      '<div class="campo"><span class="lbl">Tamanho da etiqueta (mm)</span>' + tamanhosHtml('tam', tam) + ((() => { const m = modeloImp(); return m && t.w > m.larg ? '<div class="aviso warn" style="margin-top:6px">A ' + esc(m.nome) + ' imprime até ' + m.larg + ' mm de largura: a etiqueta de ' + t.w + '×' + t.h + ' sai reduzida. Escolha um tamanho menor ou troque o modelo em Ajustes.</div>' : ''; })()) + '</div>' +
      (trabalho.grupos && !reimp ? '<div class="card" style="padding:10px 14px"><div class="t1" style="font-weight:700">Etiquetas personalizadas</div>' + trabalho.grupos.map((g) => '<div style="font-size:15px;margin-top:2px">' + plural(g.n, 'etiqueta', 'etiquetas') + ' de <b>' + plural(g.porc, 'porção', 'porções') + '</b></div>').join('') + '<div class="dica" style="margin-top:4px">Total: ' + plural(trabalho.grupos.reduce((t, g) => t + g.n * g.porc, 0), 'porção', 'porções') + ' · <a href="#/nova?manter=1">mudar</a></div></div>' : '' +
      '<div class="card linha" style="padding:8px 8px 8px 14px"><span class="tx"><span class="t1">Quantidade de etiquetas</span><span class="t2">todas iguais · de 1 a 99</span></span><div class="step"><button data-a="q" data-d="-1" aria-label="Menos uma">−</button><span class="v" style="min-width:36px">' + q + '</span><button data-a="q" data-d="1" aria-label="Mais uma">+</button></div></div>' +
      '<div class="grid3" style="grid-template-columns:repeat(4,1fr);gap:8px">' + [1, 5, 10, 20].map((n) => '<button class="chip" style="height:44px;border-radius:10px" data-a="qset" data-v="' + n + '" aria-pressed="' + (q === n) + '">' + n + '</button>').join('') + '</div>') +
      (reimp ? '<div class="aviso info">Reimpressão: usa o mesmo lote e validade e não cria uma nova produção no relatório.</div>'
        : trabalho.origem === 'troca' ? '<div class="aviso info">Troca de etiqueta · <b>lote novo ' + esc(dados.lote) + '</b> · validade ' + S.fmtData(dados.validade) + ' ' + S.fmtHora(dados.validade) + (dados.porcoesPorEtq ? ' · ' + plural(dados.porcoesPorEtq, 'porção', 'porções') + ' por etiqueta' : '') + '. Fica registrada para o QR funcionar ao bipar, mas não entra na produção nem no estoque.</div>'
        : '<div class="card linha"><span class="tx"><span class="t1">' + esc(dados.produtoNome) + '</span><span class="t2">Produzido: ' + S.fmtNum(dados.qtdProd) + ' ' + esc(dados.unidade) + (dados.porcoes ? ' → ' + plural(dados.porcoes, 'porção', 'porções') : '') + (dados.porcoesPorEtq ? ' · ' + dados.porcoesPorEtq + ' por etiqueta' : '') + ' · lote ' + esc(dados.lote) + '</span></span></div>') +
      '<p class="dica" style="margin:0">' + (temBt() ? (BtPrinter.config().endereco ? 'Imprime direto na impressora Bluetooth <b>' + esc(BtPrinter.config().nome) + '</b>. <button class="lnk" style="min-height:0;padding:0 2px" data-a="trocarImp">Trocar</button>' : 'Na primeira vez, escolha a impressora Bluetooth (ela precisa estar pareada no celular).') + '</p>' + '<p class="dica" style="margin:0;display:none">' : '') + (viaPdf
        ? 'O app gera um PDF com uma etiqueta por página, já no tamanho ' + t.w + '×' + t.h + ' mm. Abra o PDF e imprima pelo app da sua impressora. <a href="#/ajustes">Como configurar</a>'
        : 'Você escolhe entre enviar o PDF (' + t.w + '×' + t.h + ' mm, uma etiqueta por página) para o app da impressora ou imprimir direto. <a href="#/ajustes">Como configurar</a>') + '</p>' +
      '</div><div class="rodape-fixo"><button class="btn" data-a="imprimir">' + I.impressora + (viaPdf && !temBt() ? 'Gerar PDF de ' : 'Imprimir ') + plural(q, 'etiqueta', 'etiquetas') + '</button>' +
      (temBt() ? '<button class="lnk" data-a="outrasFormas" style="align-self:center">Outras formas (PDF)</button>' : '') + '</div>';
    return {
      html, semNav: true,
      depois: () => desenharPrevia(dados, tam),
      acoes: {
        tam: (b) => { ui.tamanho = b.dataset.v; atualizar(); },
        q: (b) => { trabalho.qtd = Math.max(1, Math.min(99, q + Number(b.dataset.d))); atualizar(); },
        qset: (b) => { trabalho.qtd = Number(b.dataset.v); atualizar(); },
        imprimir: (b) => imprimirEtiquetas(dados, tam, trabalho.qtd, b),
        outrasFormas: () => imprimirEtiquetas(dados, tam, trabalho.qtd, null, true),
        trocarImp: () => escolherImpressora(() => atualizar())
      }
    };
  };
  function desenharPrevia(dados, tam) {
    const c = $('#previa'); if (!c) return;
    const t = S.TAMANHOS.find((x) => x.k === tam);
    const box = c.parentElement;
    const maxW = Math.max(160, box.clientWidth - 28), maxH = 200;
    const pxmm = Math.min(maxW / t.w, maxH / t.h);
    const dpr = window.devicePixelRatio || 1;
    Label.desenhar(c, dados, tam, S.config().ajustes, pxmm * dpr);
    c.style.width = (t.w * pxmm) + 'px'; c.style.height = (t.h * pxmm) + 'px';
  }
  const PX_MM_IMPRESSAO = 12; // ~305 dpi
  function etiquetaCanvas(dados, tam) {
    return Label.desenhar(document.createElement('canvas'), dados, tam, S.config().ajustes, PX_MM_IMPRESSAO);
  }
  function nomeArquivo(txt) { return S.norm(txt).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'arquivo'; }
  async function salvarArquivo(nome, dados) {
    if (temBt()) {
      const ext = (nome.split('.').pop() || '').toLowerCase();
      const mime = { pdf: 'application/pdf', csv: 'text/csv', json: 'application/json' }[ext] || 'application/octet-stream';
      try { await BtPrinter.compartilhar(nome, dados instanceof Blob ? new Uint8Array(await dados.arrayBuffer()) : dados, mime); return 'ok'; }
      catch (e) { toast('Não foi possível abrir o arquivo: ' + ((e && e.message) || e)); return 'erro'; }
    }
    if (downloads) {
      try { await downloads.save({ filename: nome, data: dados }); return 'ok'; }
      catch (e) {
        const c = e && e.code;
        if (c === 'declined') return 'recusado';
        if (c === 'host_unavailable') { toast('Este app do Claude não salva arquivos. Abra o link no navegador do celular.'); return 'erro'; }
        if (c === 'rate_limited') { toast('Aguarde um instante e tente de novo.'); return 'erro'; }
        toast('Não foi possível salvar o arquivo aqui.'); return 'erro';
      }
    }
    const ext = (nome.split('.').pop() || '').toLowerCase();
    const mime = { pdf: 'application/pdf', csv: 'text/csv', json: 'application/json' }[ext] || 'application/octet-stream';
    const blob = dados instanceof Blob ? dados : new Blob([dados], { type: mime });
    if (ehCelular() && navigator.canShare) {
      try {
        const file = new File([blob], nome, { type: mime });
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: nome }); return 'ok'; }
      } catch (e) { if (e && e.name === 'AbortError') return 'recusado'; }
    }
    return baixar(nome, blob, mime) ? 'ok' : 'erro';
  }
  // Enviar pelo WhatsApp: abre a lista de compartilhar do celular com o arquivo (a pessoa escolhe o grupo).
  // No computador: baixa o arquivo e abre o WhatsApp Web com o texto, para anexar o arquivo baixado.
  async function enviarWhatsApp(nome, dados, texto) {
    const ext = (nome.split('.').pop() || '').toLowerCase();
    const mime = { pdf: 'application/pdf', csv: 'text/csv' }[ext] || 'application/octet-stream';
    const copiar = async () => { try { await navigator.clipboard.writeText(texto); return true; } catch (e) { return false; } };
    if (temBt()) {
      const ok = await copiar();
      const r = await salvarArquivo(nome, dados);
      if (r === 'ok') toast(ok ? 'Escolha o WhatsApp e o grupo. O resumo foi copiado: cole como legenda.' : 'Escolha o WhatsApp e o grupo.');
      return;
    }
    const blob = dados instanceof Blob ? dados : new Blob([dados], { type: mime });
    if (navigator.canShare) {
      try {
        const file = new File([blob], nome, { type: mime });
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: texto, title: nome }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    if (downloads) { await salvarArquivo(nome, dados); await copiar(); toast('Arquivo salvo e resumo copiado. Envie pelo WhatsApp.'); return; }
    baixar(nome, blob, mime);
    window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    toast('Arquivo baixado. No WhatsApp, escolha o grupo e anexe o arquivo ' + nome + '.');
  }
  const ehCelular = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  // ---------- impressora do computador (spooler do Windows/Mac) ----------
  const KEY_PC = 'etiquetas-producao.pc';
  function pcConfig() { let c = {}; try { c = JSON.parse(localStorage.getItem(KEY_PC) || '{}') || {}; } catch (e) { c = {}; } return Object.assign({ sempre: false, modo: 'spooler' }, c); }
  function pcSalvar(p) { const c = Object.assign(pcConfig(), p); try { localStorage.setItem(KEY_PC, JSON.stringify(c)); } catch (e) { /* ok */ } return c; }
  const ehComputador = () => !temBt() && !ehCelular() && !downloads;
  const webBt = () => typeof BtPrinter !== 'undefined' && BtPrinter.Web.disponivel();
  // NIIMBOT pelo Bluetooth do computador
  async function imprimirWebBt(dados, tam, n, botao, escolher) {
    const t = S.TAMANHOS.find((x) => x.k === tam);
    if (botao) { botao.disabled = true; botao.textContent = 'Imprimindo…'; }
    try {
      if (escolher) await BtPrinter.Web.conectar(true);
      else toast('Enviando para a impressora…');
      const ps = partesImp(dados, n); n = totalPartes(ps);
      for (const p of ps) await BtPrinter.Web.imprimir((cv, k) => Label.desenhar(cv, p.d, tam, S.config().ajustes, k), t, p.n);
      if (botao) atualizar();
      confirmarImpressao(n, tam, false);
    } catch (e) {
      if (botao) atualizar();
      modal('<h3>Não imprimiu</h3><p>' + esc(BtPrinter.erroAmigavel(e)) + '</p>' +
        '<button class="btn" data-m="denovo">Tentar de novo</button><button class="btn sec2" data-m="outra">Conectar a impressora de novo</button>' +
        '<button class="btn sec2" data-m="spool">Usar o spooler do Windows</button><button class="lnk" data-m="diag">Copiar diagnóstico</button><button class="lnk" data-m="nao">Voltar</button>', {
        nao: fecharModal,
        diag: () => copiarDiagnostico(),
        denovo: () => { fecharModal(); imprimirWebBt(dados, tam, n, null, false); },
        outra: () => { fecharModal(); imprimirWebBt(dados, tam, n, null, true); },
        spool: () => { fecharModal(); imprimirSpooler(dados, tam, n); }
      });
    }
  }
  // Manda as etiquetas para a janela de impressão do navegador, que entrega ao spooler do sistema.
  // Etiqueta "em pé" na impressora (o lado menor passa pela cabeça de impressão): gira o desenho 90° ou 270°
  function girarCanvas(cv, graus) {
    if (!graus) return cv;
    const o = document.createElement('canvas'); o.width = cv.height; o.height = cv.width;
    const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height);
    x.translate(o.width / 2, o.height / 2); x.rotate(graus * Math.PI / 180); x.drawImage(cv, -cv.width / 2, -cv.height / 2);
    return o;
  }
  function imprimirSpooler(dados, tam, n) {
    const t0 = S.TAMANHOS.find((x) => x.k === tam), g = Number(pcConfig().girar) || 0;
    const t = g ? { w: t0.h, h: t0.w } : t0;
    const ps = partesImp(dados, n); n = totalPartes(ps);
    prepararImpressao(ps.map((p) => { const url = girarCanvas(etiquetaCanvas(p.d, tam), g).toDataURL('image/png'); return new Array(p.n).fill('<img alt="" src="' + url + '" style="width:' + t.w + 'mm;height:' + t.h + 'mm;display:block">').join(''); }).join(''), 'size:' + t.w + 'mm ' + t.h + 'mm;margin:0');
    let confirmou = false;
    const depois = () => { if (confirmou) return; confirmou = true; window.removeEventListener('afterprint', depois); confirmarImpressao(n, tam, false); };
    window.addEventListener('afterprint', depois);
    try { window.print(); } catch (e) { toast('Não foi possível abrir a impressão neste navegador.'); }
    setTimeout(depois, 1500);
  }

  // Partes da impressão: normal = n etiquetas iguais; personalizado = cada linha com as suas porções (o QR leva "/porções" quando difere)
  function partesImp(dados, n) {
    const gs = trabalho && trabalho.origem !== 'reimp' && trabalho.grupos;
    if (!gs || !gs.length) return [{ d: dados, n }];
    return gs.map((g) => ({ d: Object.assign({}, dados, { porcoesPorEtq: g.porc, porcoesQr: g.porc !== dados.porcoesPorEtq ? g.porc : 0 }), n: g.n }));
  }
  const totalPartes = (ps) => ps.reduce((t, p) => t + p.n, 0);
  function pdfPartes(ps, t) { const cvs = ps.map((p) => etiquetaCanvas(p.d, p.tam)); return Pdf.gerar(cvs, [].concat(...ps.map((p, i) => Array.from({ length: p.n }, () => ({ img: i, wMm: t.w, hMm: t.h })))), 0.95); }
  async function imprimirEtiquetas(dados, tam, n, botao, semBt) {
    const t = S.TAMANHOS.find((x) => x.k === tam), ps = partesImp(dados, n).map((p) => Object.assign(p, { tam })); n = totalPartes(ps);
    if (temBt() && !semBt) return imprimirBluetooth(dados, tam, n, botao);
    if (ehComputador() && pcConfig().sempre && !semBt) {
      if (pcConfig().modo === 'bt' && webBt()) return imprimirWebBt(dados, tam, n, botao, !BtPrinter.Web.cfg().id);
      return imprimirSpooler(dados, tam, n);
    }
    const cv = etiquetaCanvas(dados, tam);
    if (downloads) {
      if (botao) { botao.disabled = true; botao.textContent = 'Gerando PDF…'; }
      const bytes = pdfPartes(ps, t);
      const r = await salvarArquivo('etiquetas-' + nomeArquivo(dados.produtoNome) + '-' + nomeArquivo(dados.lote) + '.pdf', bytes);
      if (botao) atualizar();
      if (r !== 'ok') { if (r === 'recusado') toast('PDF não salvo.'); return; }
      confirmarImpressao(n, tam, true);
      return;
    }
    if (ehComputador()) {
      modal('<h3>Como imprimir?</h3><p>' + plural(n, 'etiqueta', 'etiquetas') + ' de ' + t.w + '×' + t.h + ' mm.</p>' +
        '<button class="btn" data-m="pc">' + I.impressora + 'Spooler do Windows (impressora do computador)</button>' +
        (webBt() ? '<button class="btn" data-m="bt">' + I.impressora + 'Bluetooth direto na NIIMBOT' + (BtPrinter.Web.cfg().nome ? ' · ' + esc(BtPrinter.Web.cfg().nome) : '') + '</button>' : '') +
        '<label class="card linha" style="padding:10px 14px"><span class="tx"><span class="t1">Lembrar a minha escolha</span><span class="t2">Pula esta pergunta da próxima vez</span></span><input type="checkbox" id="pc-sempre" style="width:22px;height:22px;accent-color:var(--green)"></label>' +
        '<button class="btn sec2" data-m="pdf">' + I.share + 'Baixar PDF</button>' +
        '<p class="dica">Na janela de impressão, escolha a sua impressora, <b>Margens: Nenhuma</b> e <b>Escala: 100%</b>. Veja o passo a passo em Ajustes › Impressora do computador.</p>' +
        '<button class="lnk" data-m="nao">Cancelar</button>', {
        nao: fecharModal,
        pc: () => { if ($('#pc-sempre') && $('#pc-sempre').checked) pcSalvar({ sempre: true, modo: 'spooler' }); fecharModal(); imprimirSpooler(dados, tam, n); },
        bt: () => { if ($('#pc-sempre') && $('#pc-sempre').checked) pcSalvar({ sempre: true, modo: 'bt' }); fecharModal(); imprimirWebBt(dados, tam, n, null, !BtPrinter.Web.conectado() && !BtPrinter.Web.cfg().id); },
        pdf: async (b) => {
          b.disabled = true; b.textContent = 'Gerando PDF…';
          const bytes = pdfPartes(ps, t);
          const r = await salvarArquivo('etiquetas-' + nomeArquivo(dados.produtoNome) + '-' + nomeArquivo(dados.lote) + '.pdf', bytes);
          fecharModal();
          if (r === 'ok') confirmarImpressao(n, tam, true); else if (r === 'recusado') toast('PDF não salvo.'); else toast('Não foi possível gerar o arquivo.');
        }
      });
      return;
    }
    modal('<h3>Como imprimir?</h3><p>' + plural(n, 'etiqueta', 'etiquetas') + ' de ' + t.w + '×' + t.h + ' mm.</p>' +
      '<button class="btn" data-m="pdf">' + I.share + (ehCelular() ? 'Enviar PDF para o app da impressora' : 'Baixar PDF') + '</button>' +
      (temBt() ? '' : '<button class="btn sec2" data-m="direto">' + I.impressora + 'Imprimir direto (janela de impressão)</button>') +
      '<p class="dica">O PDF já vem com uma etiqueta por página no tamanho certo. A impressão direta depende de a impressora aparecer no celular.</p>' +
      '<button class="lnk" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      pdf: async (b) => {
        b.disabled = true; b.textContent = 'Gerando PDF…';
        const bytes = pdfPartes(ps, t);
        const r = await salvarArquivo('etiquetas-' + nomeArquivo(dados.produtoNome) + '-' + nomeArquivo(dados.lote) + '.pdf', bytes);
        fecharModal();
        if (r === 'ok') confirmarImpressao(n, tam, true); else if (r === 'recusado') toast('PDF não enviado.'); else toast('Não foi possível gerar o arquivo.');
      },
      direto: () => {
        fecharModal();
        prepararImpressao(ps.map((p) => { const url = etiquetaCanvas(p.d, tam).toDataURL('image/png'); return new Array(p.n).fill('<img alt="" src="' + url + '" style="width:' + t.w + 'mm;height:' + t.h + 'mm">').join(''); }).join(''), 'size:' + t.w + 'mm ' + t.h + 'mm;margin:0');
        try { window.print(); } catch (e) { toast('Não foi possível abrir a impressão neste navegador.'); }
        setTimeout(() => confirmarImpressao(n, tam, false), 400);
      }
    });
  }
  const temBt = () => typeof BtPrinter !== 'undefined' && BtPrinter.disponivel();
  async function imprimirBluetooth(dados, tam, n, botao) {
    if (!BtPrinter.config().endereco) { escolherImpressora(() => imprimirBluetooth(dados, tam, n, null)); return; }
    const t = S.TAMANHOS.find((x) => x.k === tam);
    if (botao) { botao.disabled = true; botao.textContent = 'Imprimindo…'; }
    try {
      const ps = partesImp(dados, n); n = totalPartes(ps);
      for (const p of ps) await BtPrinter.imprimir((cv, k) => Label.desenhar(cv, p.d, tam, S.config().ajustes, k), t, p.n);
      if (botao) atualizar();
      confirmarImpressao(n, tam, false);
    } catch (e) {
      if (botao) atualizar();
      modal('<h3>Não imprimiu</h3><p>' + esc(BtPrinter.erroAmigavel(e)) + '</p><button class="btn" data-m="denovo">Tentar de novo</button><button class="btn sec2" data-m="trocar">Escolher outra impressora</button><button class="btn sec2" data-m="pdf">Usar PDF</button>' + (BtPrinter.config().linguagem === 'niimbot' ? '<button class="lnk" data-m="diag">Copiar diagnóstico</button>' : '') + '<button class="lnk" data-m="nao">Voltar</button>', {
        diag: () => copiarDiagnostico(),
        nao: fecharModal,
        denovo: () => { fecharModal(); imprimirBluetooth(dados, tam, n, null); },
        trocar: () => escolherImpressora(() => imprimirBluetooth(dados, tam, n, null)),
        pdf: () => { fecharModal(); imprimirEtiquetas(dados, tam, n, null, true); }
      });
    }
  }
  // Escolher a impressora: o próprio app liga o Bluetooth, procura por perto e pareia.
  function usarImpressora(d, depois) {
    const niim = BtPrinter.ehNiimbot(d.nome), mid = modeloPeloNome(d.nome);
    BtPrinter.salvar(Object.assign({ endereco: d.endereco, nome: d.nome || d.endereco }, niim ? { linguagem: 'niimbot' } : {}));
    if (mid) { const m = MODELOS_IMP.find((x) => x.id === mid); BtPrinter.salvar({ modelo: mid, linguagem: m.ling }); if (Number(S.config().ajustes.tamanhoPadrao.split('x')[0]) > m.larg) { S.config().ajustes.tamanhoPadrao = m.tam; S.salvarConfig(); } }
    if (niim && Number(S.config().ajustes.tamanhoPadrao.split('x')[0]) > 50) { S.config().ajustes.tamanhoPadrao = '50x30'; S.salvarConfig(); }
    modal('<h3>Impressora pronta</h3><p><b>' + esc(d.nome || d.endereco) + '</b> está conectada ao app' + (niim ? ' (NIIMBOT)' : '') + '. Quer imprimir uma etiqueta de teste agora?</p>' +
      '<div class="grid2"><button class="btn sec2" data-m="depois">Depois</button><button class="btn" data-m="teste">Imprimir teste</button></div>', {
      depois: () => { fecharModal(); if (depois) depois(); },
      teste: () => { fecharModal(); if (depois) depois(); imprimirTeste(null); }
    });
  }
  function listaAparelhos(lista, vazio) {
    if (!lista.length) return '<p>' + vazio + '</p>';
    return '<div class="picker-lista">' + lista.map((d, i) => '<button class="lst-item" data-m="pick" data-i="' + i + '">' + I.impressora +
      '<span style="flex:1;display:flex;flex-direction:column"><span style="font-weight:600">' + esc(d.nome || 'Sem nome') + (BtPrinter.ehNiimbot(d.nome) ? ' <span class="tag">NIIMBOT</span>' : '') + '</span>' +
      '<span class="dica">' + (d.pareado ? 'Pareada' : 'Toque para parear') + (d.endereco === BtPrinter.config().endereco ? ' · em uso' : '') + '</span></span></button>').join('') + '</div>';
  }
  async function ligarBt() {
    try { await BtPrinter.ligar(); return true; } catch (e) {
      modal('<h3>Bluetooth</h3><p>' + esc(BtPrinter.erroAmigavel(e)) + '</p><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal });
      return false;
    }
  }
  async function parearEUsar(d, depois) {
    if (d.pareado) { usarImpressora(d, depois); return; }
    modal('<h3>Pareando…</h3><p>Conectando com <b>' + esc(d.nome || d.endereco) + '</b>. Se o celular pedir confirmação, toque em <b>Parear</b>. Se pedir código, use <b>0000</b>.</p>', {});
    try { const r = await BtPrinter.parear(d.endereco, d.nome); usarImpressora(Object.assign({}, d, r || {}, { pareado: true }), depois); }
    catch (e) { modal('<h3>Não pareou</h3><p>' + esc(BtPrinter.erroAmigavel(e)) + '</p><div class="grid2"><button class="btn sec2" data-m="fechar">Fechar</button><button class="btn" data-m="denovo">Tentar de novo</button></div>', { fechar: fecharModal, denovo: () => parearEUsar(d, depois) }); }
  }
  async function procurarImpressoras(depois) {
    if (!(await ligarBt())) return;
    let seg = 12;
    modal('<h3>Procurando impressoras…</h3><p>Deixe a impressora <b>ligada</b> e perto do celular.</p><p class="dica" id="bt-seg">' + seg + ' s</p>', {});
    const relogio = setInterval(() => { seg--; const el = $('#bt-seg'); if (el) el.textContent = Math.max(0, seg) + ' s'; }, 1000);
    let lista;
    try { lista = await BtPrinter.procurar(12); } catch (e) {
      clearInterval(relogio);
      modal('<h3>Bluetooth</h3><p>' + esc(BtPrinter.erroAmigavel(e)) + '</p><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal });
      return;
    }
    clearInterval(relogio);
    lista.sort((x, y) => (BtPrinter.pareceImpressora(y.nome) ? 1 : 0) - (BtPrinter.pareceImpressora(x.nome) ? 1 : 0) || (y.pareado ? 1 : 0) - (x.pareado ? 1 : 0));
    // achou uma só impressora nova? já pareia direto
    const imps = lista.filter((d) => BtPrinter.pareceImpressora(d.nome));
    modal('<h3>Aparelhos encontrados</h3>' + listaAparelhos(lista, 'Nenhum aparelho encontrado. Confira se a impressora está ligada (luz acesa) e perto do celular.') +
      (imps.length ? '' : '<p class="dica">Não reconheci nenhuma impressora pelo nome. Se a sua estiver na lista, toque nela mesmo assim.</p>') +
      '<div class="grid2"><button class="btn sec2" data-m="fechar">Fechar</button><button class="btn sec2" data-m="denovo">Procurar de novo</button></div>', {
      fechar: fecharModal,
      denovo: () => procurarImpressoras(depois),
      pick: (b) => parearEUsar(lista[Number(b.dataset.i)], depois)
    });
  }
  async function escolherImpressora(depois) {
    if (!(await ligarBt())) return;
    let lista;
    try { lista = (await BtPrinter.listar()).map((d) => Object.assign({ pareado: true }, d)); } catch (e) {
      modal('<h3>Bluetooth</h3><p>' + esc(BtPrinter.erroAmigavel(e)) + '</p><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal });
      return;
    }
    const imps = lista.filter((d) => BtPrinter.pareceImpressora(d.nome));
    if (!imps.length) { procurarImpressoras(depois); return; } // nenhuma impressora pareada: já sai procurando
    lista.sort((x, y) => (BtPrinter.pareceImpressora(y.nome) ? 1 : 0) - (BtPrinter.pareceImpressora(x.nome) ? 1 : 0));
    modal('<h3>Escolher impressora</h3><p>Impressoras já conectadas a este celular:</p>' + listaAparelhos(lista, '') +
      '<button class="btn" data-m="procurar">' + I.impressora + 'Procurar outra impressora</button><button class="btn sec2" data-m="fechar">Fechar</button>', {
      fechar: fecharModal,
      procurar: () => procurarImpressoras(depois),
      pick: (b) => usarImpressora(lista[Number(b.dataset.i)], depois)
    });
  }
  let abaPc = null;
  // ===== Modelos de impressora (lista suspensa) =====
  // ling: comandos que o app manda pelo Bluetooth · larg: largura máxima de impressão (mm) · tam: tamanho sugerido
  const MODELOS_IMP = [
    { id: 'niimbot-b1', nome: 'NIIMBOT B1', grupo: 'NIIMBOT (rolo pequeno)', ling: 'niimbot', larg: 50, tam: '50x30', driver: 'https://www.niimbot.net', driverNota: 'No site: Apps › Download NIIMBOT for PC (vem o driver e o app).' },
    { id: 'niimbot-b21', nome: 'NIIMBOT B21', grupo: 'NIIMBOT (rolo pequeno)', ling: 'niimbot', larg: 50, tam: '50x30', driver: 'https://www.niimbot.net', driverNota: 'No site: Apps › Download NIIMBOT for PC.' },
    { id: 'niimbot-b3s', nome: 'NIIMBOT B3S', grupo: 'NIIMBOT (rolo pequeno)', ling: 'niimbot', larg: 75, tam: '60x40', driver: 'https://www.niimbot.net', driverNota: 'No site: Apps › Download NIIMBOT for PC.' },
    { id: 'oasis-8380b', nome: 'Oasis OIA-8380-B', grupo: 'Etiqueta grande (até 104 mm)', ling: 'tspl', larg: 104, tam: '100x74', marca: 'Oasis', driver: 'https://www.oasismarket.com.br/index.php?c=category&id=12', driverNota: 'Na lista de Suporte técnico, clique em Download ao lado de “Arquivo de driver OIA-8380”. No Bluetooth do computador ela aparece como OIA-8380-B e a senha (PIN) é 1234; no driver, escolha a porta COM de saída do Bluetooth.' },
    { id: 'oasis-8381b', nome: 'Oasis OIA-8381-B', grupo: 'Etiqueta grande (até 104 mm)', ling: 'tspl', larg: 104, tam: '100x74', marca: 'Oasis', driver: 'https://www.oasismarket.com.br/index.php?c=category&id=12', driverNota: 'Na lista de Suporte técnico, procure “Arquivo de driver OIA-8381” (ou o da OIA-8380, que é da mesma linha).' },
    { id: 'xp-420b', nome: 'Xprinter XP-420B / XP-470B', grupo: 'Etiqueta grande (até 104 mm)', ling: 'tspl', larg: 104, tam: '100x50', marca: 'Xprinter', driver: 'https://www.xprintertech.com/pos-printer-user-manual', driverNota: 'Procure o modelo na lista e baixe o driver do Windows.' },
    { id: 'idprt-sp410', nome: 'iDPRT SP410', grupo: 'Etiqueta grande (até 104 mm)', ling: 'tspl', larg: 104, tam: '100x50', marca: 'iDPRT', driver: 'https://www.seagullscientific.com/downloads/printer-drivers/idprt-sp410', driverNota: 'Driver Seagull (gratuito) para Windows.' },
    { id: 'xp-365b', nome: 'Xprinter XP-365B / XP-236B', grupo: 'Etiqueta média (até 80 mm)', ling: 'tspl', larg: 80, tam: '60x40', marca: 'Xprinter', driver: 'https://www.xprintertech.com/pos-printer-user-manual', driverNota: 'Procure o modelo na lista e baixe o driver do Windows.' },
    { id: 'tspl', nome: 'Outra impressora de etiqueta (TSPL)', grupo: 'Outras', ling: 'tspl', larg: 104, tam: '60x40' },
    { id: 'elgin-l42', nome: 'Elgin L42 Pro / L42 DT', grupo: 'Pelo computador (driver do Windows)', ling: '', larg: 104, tam: '100x50', marca: 'Elgin', driver: 'https://www.bartendersoftware.com/resources/printer-drivers/elgin/elgin-l42pro', driverNota: 'Driver Seagull (gratuito) para Windows.' },
    { id: 'argox-os214', nome: 'Argox OS-214 / OS-2140', grupo: 'Pelo computador (driver do Windows)', ling: '', larg: 104, tam: '100x50', marca: 'Argox', driver: 'https://seagullscientific.com/es/downloads/printer-drivers/argox-os-214-plus-series-pplb', driverNota: 'Driver Seagull (gratuito). Se sua Argox for PPLA, escolha o driver PPLA na mesma página.' },
    { id: 'zebra', nome: 'Zebra GC420 / ZD220 / ZD230', grupo: 'Pelo computador (driver do Windows)', ling: '', larg: 104, tam: '100x50', marca: 'Zebra', driver: 'https://www.zebra.com/us/en/support-downloads/printers/desktop/zd220.html', driverNota: 'Baixe o “Windows Printer Driver” recomendado (ZDesigner).' },
    { id: 'pdf', nome: 'Outra etiquetadora (pelo PDF ou app do fabricante)', grupo: 'Outras', ling: '', larg: 104, tam: '' }
  ];
  // Onde fica o modelo: junto da impressora Bluetooth (app/PWA) ou, sem o módulo de Bluetooth, no próprio aparelho.
  const temModBt = () => typeof BtPrinter !== 'undefined';
  function impCfg() {
    if (temModBt()) return BtPrinter.config();
    try { return JSON.parse(localStorage.getItem('etq-imp-modelo') || '{}') || {}; } catch (e) { return {}; }
  }
  function impSalvar(p) {
    if (temModBt()) return BtPrinter.salvar(p);
    try { localStorage.setItem('etq-imp-modelo', JSON.stringify(Object.assign(impCfg(), p))); } catch (e) { /* ok */ }
  }
  function modeloImp() {
    const c = impCfg();
    return MODELOS_IMP.find((m) => m.id === c.modelo) || (c.linguagem === 'niimbot' && c.endereco ? MODELOS_IMP[0] : null);
  }
  function modeloPeloNome(nome) {
    const n = String(nome || '').toUpperCase();
    if (/8380/.test(n)) return 'oasis-8380b';
    if (/8381/.test(n)) return 'oasis-8381b';
    if (/^B21/.test(n)) return 'niimbot-b21';
    if (/^B3S/.test(n)) return 'niimbot-b3s';
    if (temModBt() && BtPrinter.ehNiimbot(nome)) return 'niimbot-b1';
    if (/XP-?(420|470)/.test(n)) return 'xp-420b';
    if (/XP-?(365|236)/.test(n)) return 'xp-365b';
    if (/SP410/.test(n)) return 'idprt-sp410';
    return '';
  }
  function modeloImpHtml() {
    const m = modeloImp(), grupos = [];
    MODELOS_IMP.forEach((x) => { if (!grupos.includes(x.grupo)) grupos.push(x.grupo); });
    return '<h2 style="margin:14px 0 0;font-size:17px">Modelo da impressora</h2>' +
      '<select class="inp" data-tam="modeloImp" aria-label="Modelo da impressora" style="height:48px;font-size:16px;font-weight:600">' +
      (m ? '' : '<option value="" selected>Escolha o modelo…</option>') +
      grupos.map((g) => '<optgroup label="' + esc(g) + '">' + MODELOS_IMP.filter((x) => x.grupo === g).map((x) => '<option value="' + x.id + '"' + (m && m.id === x.id ? ' selected' : '') + '>' + esc(x.nome) + '</option>').join('') + '</optgroup>').join('') + '</select>' +
      (m && ehComputador() ? driverHtml(m) : '') +
      (m ? '<p class="dica" style="margin:0">' + (m.ling === 'niimbot' ? 'Protocolo NIIMBOT (Bluetooth direto)' : m.ling === 'tspl' ? 'Comandos TSPL (Bluetooth direto ou computador)' : m.marca ? 'Pelo computador, com o driver da ' + m.marca : 'Impressão pelo PDF') + ' · imprime até ' + m.larg + ' mm de largura' + (m.tam ? ' · tamanho indicado ' + m.tam.replace('x', '×') + ' mm' : '') + '.</p>' : '');
  }
  // Driver do Windows: o navegador não consegue instalar driver sozinho, então o app abre a página oficial do modelo
  // e mostra o passo a passo. No celular Android não precisa de driver: o app fala direto com a impressora pelo Bluetooth.
  function driverHtml(m) {
    if (!m.driver) return '<p class="dica" style="margin:0">Ligue a impressora no USB: o Windows costuma instalar o driver sozinho. Se não aparecer em Impressoras e scanners, procure o driver no site do fabricante.</p>';
    return '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span style="font-weight:600">Driver para o computador</span>' +
      '<span class="dica" style="margin:0">' + esc(m.driverNota) + '</span>' +
      '<button class="btn sec2 peq" data-a="baixarDriver">Baixar driver da ' + esc(m.nome) + '</button></div>';
  }
  function abrirDriver(m) {
    window.open(m.driver, '_blank', 'noopener');
    modal('<h3>Instalar o driver</h3><p>Abrimos a página oficial do driver da <b>' + esc(m.nome) + '</b>.</p><ol style="margin:0;padding-left:20px;line-height:1.55;font-size:14px">' +
      '<li>' + esc(m.driverNota) + '</li>' +
      '<li>Se vier em <b>.zip</b>, clique com o botão direito › <b>Extrair tudo</b>.</li>' +
      '<li>Abra o instalador (<b>.exe</b>) e siga até o fim. Se pedir, escolha a porta <b>USB</b>.</li>' +
      '<li>Ligue a impressora no cabo USB. Ela aparece em <b>Configurações › Impressoras e scanners</b>.</li>' +
      '<li>Nas <b>Preferências de impressão</b> dela, escolha o papel <b>' + esc(S.config().ajustes.tamanhoPadrao.replace('x', ' × ')) + ' mm</b>.</li></ol>' +
      '<p class="dica" style="margin:0">A página não abriu? Copie o endereço: <span style="word-break:break-all">' + esc(m.driver) + '</span></p>' +
      '<button class="btn" data-m="ok">Pronto</button>', { ok: fecharModal });
  }
  function escolherModelo(id) {
    const m = MODELOS_IMP.find((x) => x.id === id); if (!m) return;
    impSalvar(Object.assign({ modelo: m.id }, m.ling ? { linguagem: m.ling } : {}, m.ling === 'tspl' && m.larg > 80 ? { gap: 3 } : {}));
    const a = S.config().ajustes, larg = Number(a.tamanhoPadrao.split('x')[0]);
    let msg = 'Modelo: ' + m.nome + '.';
    if (m.tam && (larg > m.larg || (m.larg >= 100 && larg < 80))) { a.tamanhoPadrao = m.tam; S.salvarConfig(); msg += ' Tamanho padrão: ' + m.tam.replace('x', '×') + ' mm.'; }
    toast(msg); atualizar();
    if (ehComputador() && m.driver) setTimeout(() => modal('<h3>Instalar o driver da ' + esc(m.nome) + '?</h3><p>Para imprimir pelo computador, o Windows precisa do driver desta impressora. O app abre a página oficial e mostra o passo a passo.</p>' +
      '<div class="grid2"><button class="btn sec2" data-m="nao">Já tenho</button><button class="btn" data-m="sim">Baixar driver</button></div>', { nao: fecharModal, sim: () => { fecharModal(); abrirDriver(m); } }), 400);
  }
  function impressoraPcHtml() {
    if (!ehComputador()) return '';
    const c = pcConfig(), aba = abaPc || c.modo || 'spooler';
    let h = '<h2 style="margin:14px 0 0;font-size:17px">Impressora do computador</h2>' +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="tablist" aria-label="Como imprimir no computador">' +
      '<button role="tab" data-a="abaPc" data-v="spooler" aria-pressed="' + (aba === 'spooler') + '">Spooler do Windows</button>' +
      '<button role="tab" data-a="abaPc" data-v="bt" aria-pressed="' + (aba === 'bt') + '">Bluetooth NIIMBOT</button></div>';
    const usar = (m) => '<label class="card linha"><span class="tx"><span class="t1">Imprimir sempre por aqui</span><span class="t2">' +
      (c.sempre && c.modo === m ? 'Ligado: Imprimir já usa este jeito, sem perguntar' : 'Desligado') + '</span></span><input type="checkbox" data-a="pcSempre" data-v="' + m + '" style="width:24px;height:24px;accent-color:var(--green)"' + (c.sempre && c.modo === m ? ' checked' : '') + '></label>';
    if (aba === 'spooler') {
      const tp = S.TAMANHOS.find((x) => x.k === S.config().ajustes.tamanhoPadrao) || { w: 60, h: 40 }, g = Number(c.girar) || 0;
      h += usar('spooler') +
        '<div class="campo"><label class="lbl" for="pc-girar">Como a etiqueta sai da impressora</label><select id="pc-girar" class="inp">' +
        [[0, 'Deitada (o lado de ' + Math.max(tp.w, tp.h) + ' mm passa na impressora)'], [90, 'Em pé (o lado de ' + Math.min(tp.w, tp.h) + ' mm passa na impressora) · girar 90°'], [270, 'Em pé · girar para o outro lado (270°)']].map(([v, tx]) => '<option value="' + v + '"' + (g === v ? ' selected' : '') + '>' + tx + '</option>').join('') + '</select>' +
        '<span class="dica" style="margin-top:4px">Em pé: no Windows, o papel fica <b>' + (g ? tp.h + ' × ' + tp.w : tp.w + ' × ' + tp.h) + ' mm</b> (largura × altura).</span></div>' +
        '<button class="btn sec2" data-a="pcTeste">' + I.impressora + 'Imprimir etiqueta de teste</button>' +
        '<details class="card" style="padding:12px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">Passo a passo (' + esc((modeloImp() || {}).nome || 'impressora térmica') + ')</summary><ol style="margin:10px 0 0;padding-left:20px;line-height:1.55;font-size:14px">' +
        '<li>Instale o <b>driver da impressora</b> no computador (' + esc(((modeloImp() || {}).marca || ((modeloImp() || {}).ling === 'niimbot' ? 'NIIMBOT' : 'site do fabricante'))) + ' › Download › driver do Windows) e ligue a impressora pelo <b>cabo USB</b> ou pareie pelo Bluetooth do computador.</li>' +
        '<li>Em <b>Impressoras e scanners</b> do Windows, abra a impressora › <b>Preferências de impressão</b> e escolha o papel <b>' + esc(S.config().ajustes.tamanhoPadrao.replace('x', ' × ')) + ' mm</b> (o mesmo tamanho escolhido no app). Se puder, deixe ela como <b>impressora padrão</b>.</li>' +
        '<li>No app, toque em <b>Imprimir</b> › <b>Spooler do Windows</b>.</li>' +
        '<li>Na janela de impressão: <b>Destino</b> = sua impressora, <b>Margens: Nenhuma</b>, <b>Escala: 100%</b> (ou Padrão), desmarque <b>Cabeçalhos e rodapés</b>. O Chrome lembra dessas escolhas.</li>' +
        '<li>Confira se saiu uma etiqueta por página e confirme no app.</li></ol>' +
        '<p class="dica" style="margin:10px 0 0">Quer pular até a janela de impressão? Crie um atalho do Chrome com <code>--kiosk-printing</code> no final do destino: ele imprime direto na impressora padrão.</p></details>';
    } else if (!webBt()) {
      h += '<div class="aviso warn">Este navegador não fala com Bluetooth. Abra o app no <b>Google Chrome</b> ou no <b>Microsoft Edge</b> do computador.</div>';
    } else {
      const w = BtPrinter.Web.cfg(), on = BtPrinter.Web.conectado();
      const tamPad = S.config().ajustes.tamanhoPadrao;
      h += '<div class="card linha"><span style="color:var(--green)">' + I.impressora + '</span><span class="tx"><span class="t1">' + esc(w.nome || 'Nenhuma conectada') + '</span><span class="t2">' +
        (on ? 'Conectada pelo Bluetooth do computador' : w.nome ? 'Conecta sozinha ao imprimir' : 'Ligue a NIIMBOT e toque em Conectar') + '</span></span>' +
        '<button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="webConectar">' + (w.nome ? 'Trocar' : 'Conectar') + '</button></div>' +
        usar('bt') +
        '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Intensidade</span><span class="t2">1 mais clara · 5 mais escura</span></span><div class="step"><button data-a="webDens" data-d="-1" aria-label="Mais clara">−</button><span class="v">' + w.densNiim + '</span><button data-a="webDens" data-d="1" aria-label="Mais escura">+</button></div></div>' +
        (Number(tamPad.split('x')[0]) > 50 ? '<div class="aviso warn">A B1 imprime até 50 mm de largura. Em Impressão, escolha 40×30 ou 50×30.</div>' : '') +
        '<p class="dica" style="margin:0">Funciona no Chrome ou Edge, com o Bluetooth do computador ligado. Não precisa parear no Windows: o próprio app conecta. Deixe o app oficial da NIIMBOT fechado.</p>' +
        '<button class="btn peq" data-a="webTeste">' + I.impressora + 'Imprimir teste (' + esc(tamPad.replace('x', '×')) + ' mm)</button>' +
        '<button class="lnk" data-a="diagImp" style="align-self:center">Copiar diagnóstico da impressora</button>';
    }
    return h;
  }
  function impressoraBtHtml() {
    if (!temBt()) return '';
    const c = BtPrinter.config();
    const mod = modeloImp(), niim = c.linguagem === 'niimbot', tamPad = S.config().ajustes.tamanhoPadrao, larga = Number(tamPad.split('x')[0]) > (mod ? mod.larg : 50);
    return '<h2 style="margin:14px 0 0;font-size:17px">Impressora Bluetooth</h2>' +
      '<div class="card linha"><span style="color:var(--green)">' + I.impressora + '</span><span class="tx"><span class="t1">' + esc(c.nome || 'Nenhuma escolhida') + '</span><span class="t2">' + (c.endereco ? 'Conectada ao app' : 'Ligue a impressora e toque em Conectar') + '</span></span><button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="escolherImp">' + (c.endereco ? 'Trocar' : 'Conectar') + '</button></div>' +
      '<details class="card" style="padding:10px 14px"' + (modeloImp() ? '' : ' open') + '><summary style="font-weight:600;cursor:pointer;min-height:28px">Comandos da impressora (avançado)</summary><div class="campo" style="margin-top:8px"><div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Tipo da impressora">' +
      [['niimbot', 'NIIMBOT'], ['tspl', 'TSPL'], ['escpos', 'ESC/POS']].map(([v, t]) => '<button data-a="lingua" data-v="' + v + '" aria-pressed="' + (c.linguagem === v) + '">' + t + '</button>').join('') + '</div>' +
      '<span class="dica" style="margin-top:6px">' + (niim
        ? 'Para NIIMBOT B1, B21, D110 e parecidas. Deixe o app oficial da NIIMBOT fechado na hora de imprimir.'
        : 'A maioria das impressoras de etiqueta usa TSPL. Se o teste sair em branco ou com símbolos estranhos, troque e teste de novo.') + '</span></div></details>' +
      (niim
        ? '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Intensidade</span><span class="t2">1 mais clara · 5 mais escura</span></span><div class="step"><button data-a="densN" data-d="-1" aria-label="Mais clara">−</button><span class="v">' + c.densNiim + '</span><button data-a="densN" data-d="1" aria-label="Mais escura">+</button></div></div>' +
          (larga ? '<div class="aviso warn">A ' + esc(mod ? mod.nome : 'B1') + ' imprime até ' + (mod ? mod.larg : 50) + ' mm de largura. Etiquetas de ' + esc(tamPad.replace('x', '×')) + ' mm saem reduzidas: em Impressão, escolha um tamanho menor.</div>' : '')
        : '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Espaço entre etiquetas</span><span class="t2">medida do vão no rolo (TSPL)</span></span><div class="step"><button data-a="gap" data-d="-1" aria-label="Diminuir espaço">−</button><span class="v">' + c.gap + ' mm</span><button data-a="gap" data-d="1" aria-label="Aumentar espaço">+</button></div></div>' +
          (function () {
            if (c.girar === undefined && mod && /oasis/.test(mod.id)) BtPrinter.salvar({ girar: 90 });
            const tp = S.TAMANHOS.find((x) => x.k === tamPad) || { w: 60, h: 40 }, g = BtPrinter.girarDe(BtPrinter.config());
            return '<div class="campo"><label class="lbl" for="bt-girar">Como a etiqueta sai da impressora</label><select id="bt-girar" class="inp">' +
              [[0, 'Deitada (o lado de ' + Math.max(tp.w, tp.h) + ' mm passa na impressora)'], [90, 'Em pé (o lado de ' + Math.min(tp.w, tp.h) + ' mm passa na impressora) · girar 90°'], [270, 'Em pé · girar para o outro lado (270°)']].map(([v, tx]) => '<option value="' + v + '"' + (g === v ? ' selected' : '') + '>' + tx + '</option>').join('') + '</select>' +
              '<span class="dica" style="margin-top:4px">Se sair cortada ou começando no meio, troque e imprima o teste de novo.</span></div>';
          })() +
          '<label class="card linha"><span class="tx"><span class="t1">Inverter preto e branco</span><span class="t2">Use se o teste sair com o fundo preto</span></span><input type="checkbox" data-a="inverter" style="width:24px;height:24px;accent-color:var(--green)"' + (c.inverter ? ' checked' : '') + '></label>') +
      (niim ? '<button class="lnk" data-a="diagImp" style="align-self:center">Copiar diagnóstico da impressora</button>' : '') +
      '<button class="btn peq" data-a="testeImp">' + I.impressora + 'Imprimir teste (' + esc(S.config().ajustes.tamanhoPadrao.replace('x', '×')) + ' mm)</button>';
  }
  async function copiarDiagnostico() {
    const t = BtPrinter.diagnostico();
    try { await navigator.clipboard.writeText(t); toast('Diagnóstico copiado. Cole na conversa com o Claude.'); }
    catch (e) { modal('<h3>Diagnóstico</h3><p>Copie o texto abaixo e cole na conversa com o Claude:</p><textarea class="inp" style="height:220px;font-size:11px;font-family:monospace" readonly>' + esc(t) + '</textarea><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal }); }
  }
  async function imprimirTeste(b) {
    const tam = S.config().ajustes.tamanhoPadrao, agora = new Date();
    const dados = { produtoNome: 'Teste de impressão', cons: 'r', manipulacao: agora, validade: S.addDias(agora, 3), lote: 'TESTE-01',
      responsavel: (S.perfil && S.perfil.nome) || 'Teste', alergenicos: [], qtdProd: 1, unidade: 'kg' };
    if (!BtPrinter.config().endereco) { escolherImpressora(() => atualizar()); return; }
    if (b) { b.disabled = true; b.textContent = 'Imprimindo teste…'; } else toast('Imprimindo teste…');
    try { await BtPrinter.imprimir((cv, k) => Label.desenhar(cv, dados, tam, S.config().ajustes, k), S.TAMANHOS.find((x) => x.k === tam), 1); toast('Teste enviado para a impressora.'); }
    catch (e) { toast(BtPrinter.erroAmigavel(e)); }
    atualizar();
  }
  const acoesImpressora = {
    escolherImp: () => escolherImpressora(() => atualizar()),
    lingua: (b) => { BtPrinter.salvar({ linguagem: b.dataset.v }); atualizar(); },
    modeloImp: (b) => escolherModelo(b.dataset.v),
    baixarDriver: () => { const m = modeloImp(); if (m && m.driver) abrirDriver(m); },
    gap: (b) => { const c = BtPrinter.config(); BtPrinter.salvar({ gap: Math.max(0, Math.min(10, c.gap + Number(b.dataset.d))) }); atualizar(); },
    densN: (b) => { const c = BtPrinter.config(); BtPrinter.salvar({ densNiim: Math.max(1, Math.min(5, c.densNiim + Number(b.dataset.d))) }); atualizar(); },
    inverter: (el) => { BtPrinter.salvar({ inverter: !BtPrinter.config().inverter }); atualizar(); },
    testeImp: (b) => imprimirTeste(b),
    pcTeste: () => { const agora = new Date(); imprimirSpooler({ produtoNome: 'Teste de impressão', cons: 'r', manipulacao: agora, validade: S.addDias(agora, 3), lote: 'TESTE-01', responsavel: (S.perfil && S.perfil.nome) || 'Teste', alergenicos: ['Leite'], qtdProd: 1, unidade: 'kg', id: 'teste' }, S.config().ajustes.tamanhoPadrao, 1); },
    pcSempre: (el) => { const c = pcConfig(), m = el.dataset.v; pcSalvar(c.sempre && c.modo === m ? { sempre: false } : { sempre: true, modo: m }); atualizar(); },
    abaPc: (b) => { abaPc = b.dataset.v; atualizar(); },
    webConectar: async () => {
      try { const d = await BtPrinter.Web.conectar(true); toast('Conectada: ' + (d.name || 'NIIMBOT')); if (Number(S.config().ajustes.tamanhoPadrao.split('x')[0]) > 50) { S.config().ajustes.tamanhoPadrao = '50x30'; S.salvarConfig(); } }
      catch (e) { toast(BtPrinter.erroAmigavel(e)); }
      atualizar();
    },
    webDens: (b) => { const w = BtPrinter.Web.cfg(); BtPrinter.Web.salvar({ densNiim: Math.max(1, Math.min(5, w.densNiim + Number(b.dataset.d))) }); atualizar(); },
    webTeste: async (b) => {
      const tam = S.config().ajustes.tamanhoPadrao, agora = new Date();
      const dados = { produtoNome: 'Teste de impressão', cons: 'r', manipulacao: agora, validade: S.addDias(agora, 3), lote: 'TESTE-01',
        responsavel: (S.perfil && S.perfil.nome) || 'Teste', alergenicos: [], qtdProd: 1, unidade: 'kg' };
      b.disabled = true; b.textContent = 'Imprimindo teste…';
      try {
        if (!BtPrinter.Web.cfg().id) await BtPrinter.Web.conectar(true);
        await BtPrinter.Web.imprimir((cv, k) => Label.desenhar(cv, dados, tam, S.config().ajustes, k), S.TAMANHOS.find((x) => x.k === tam), 1);
        toast('Teste enviado para a impressora.');
      } catch (e) { toast(BtPrinter.erroAmigavel(e)); }
      atualizar();
    },
    diagImp: () => copiarDiagnostico()
  };
  function prepararImpressao(conteudo, pageCss) {
    $('#area-impressao').innerHTML = conteudo;
    let st = $('#estilo-pagina');
    if (!st) { st = document.createElement('style'); st.id = 'estilo-pagina'; document.head.appendChild(st); }
    st.textContent = '@page{' + pageCss + '}';
  }
  function confirmarImpressao(n, tam, viaPdf) {
    let saiu = n, decidiu = false;
    const reimp = trabalho.origem === 'reimp', troca = trabalho.origem === 'troca';
    const corpo = '<h3>' + (viaPdf ? 'PDF salvo. Imprimiu?' : 'As etiquetas saíram certas?') + '</h3><p>' +
      (viaPdf ? 'Abra o PDF e imprima pelo app da impressora. Depois volte aqui e confirme quantas saíram. ' : '') +
      (reimp ? 'A reimpressão fica anotada no lançamento.' : troca ? 'A troca fica registrada com o lote novo (não entra na produção nem no estoque).' : 'A produção entra no relatório de hoje. Se só fechar esta janela, ela entra do mesmo jeito.') + '</p>' +
      '<div class="card linha" style="padding:6px 6px 6px 14px"><span class="tx"><span class="t1">Etiquetas que saíram</span></span><div class="step"><button data-m="menos" aria-label="Menos uma">−</button><span class="v" id="m-saiu" style="min-width:36px">' + saiu + '</span><button data-m="mais" aria-label="Mais uma">+</button></div></div>' +
      '<button class="btn" data-m="sim">' + I.ok + 'Confirmar</button><button class="btn sec2" data-m="denovo">' + (viaPdf ? 'Gerar o PDF de novo' : 'Não saiu, tentar de novo') + '</button><button class="lnk" data-m="nao">Não imprimi, voltar</button>';
    const m = modal(corpo, {
      menos: () => { saiu = Math.max(0, saiu - 1); $('#m-saiu', m).textContent = saiu; },
      mais: () => { saiu = Math.min(n, saiu + 1); $('#m-saiu', m).textContent = saiu; },
      // Fechou a janela sem escolher (tocou fora, voltou): registra do mesmo jeito, para não sumir do relatório
      _aoFechar: () => { if (!decidiu) registrarSaida(); },
      sim: () => registrarSaida(),
      denovo: (b) => { decidiu = true; fecharModal(); imprimirEtiquetas(dadosEtiqueta(), tam, n); },
      nao: () => { decidiu = true; fecharModal(); }
    });
    function registrarSaida() {
        if (decidiu) return;
        decidiu = true;
        fecharModal();
        if (!trabalho || (!reimp && !rascunho)) return;
        if (saiu === 0) { toast('Nada registrado.'); return; }
        if (reimp) {
          S.reimpressao(trabalho.lancId, saiu);
          trabalho = null; toast(plural(saiu, 'etiqueta reimpressa', 'etiquetas reimpressas') + '.'); ir('#/relatorio');
          return;
        }
        const l = S.registrar(rascunho, saiu, tam);
        if (S.modo === 'local' && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
        rascunho = null; trabalho = null; ui.tamanho = null;
        if (troca) { toast('Troca de etiqueta registrada: ' + l.produtoNome + ' · lote ' + l.lote + '. Nada mudou na produção nem no estoque.'); ir('#/inicio'); return; }
        toast(S.fmtNum(l.qtdProd) + ' ' + l.unidade + (l.porcoes ? ' (' + plural(l.porcoes, 'porção', 'porções') + ')' : '') + ' de ' + l.produtoNome + ' registrados no relatório.');
        ir('#/inicio');
    }
  }

  // ================= RELATÓRIO =================
  function perdaDiaTxt(tot) {
    return Object.keys(tot.perdaPorUn).map((u) => { const q = tot.perdaPorUn[u], c = tot.cruCoz[u]; return S.fmtNum(Math.round(q * 1000) / 1000) + ' ' + u + (c > 0 ? ' (' + String(Math.round(q / c * 1000) / 10).replace('.', ',') + '%)' : ''); }).join(' · ');
  }
  function perdaTxt(cru, pronto, x, u) {
    return 'Cozimento: ' + S.fmtNum(cru) + ' ' + u + ' cru → ' + S.fmtNum(pronto) + ' ' + u + ' pronto · ' + (x.qtd > 0 ? 'perda ' + S.fmtNum(x.qtd) + ' ' + u + ' (' + String(x.pct).replace('.', ',') + '%)' : x.qtd < 0 ? 'rendeu +' + S.fmtNum(-x.qtd) + ' ' + u + ' (+' + String(-x.pct).replace('.', ',') + '%)' : 'sem perda');
  }
  VIEWS.relatorio = (r) => {
    const hoje = S.diaKey(new Date());
    const dia = r.q.get('dia') && /^\d{4}-\d{2}-\d{2}$/.test(r.q.get('dia')) ? r.q.get('dia') : hoje;
    S.carregarDia(dia);
    const lista = S.doDia(dia);
    const tot = S.totais(lista);
    const dd = S.deKey(dia);
    const ant = S.diaKey(S.addDias(dd, -1)), prox = S.diaKey(S.addDias(dd, 1));
    const ehHoje = dia === hoje;
    let html = '<header class="hdr"><h1>Relatório de produção</h1></header><div class="sec">' +
      '<div class="card" style="display:flex;align-items:center;padding:2px"><a class="voltar" style="margin:0" href="#/relatorio?dia=' + ant + '" aria-label="Dia anterior">' + I.voltar + '</a>' +
      '<label style="flex:1;text-align:center;font-weight:600;font-size:15px;position:relative">' + (ehHoje ? 'Hoje · ' : '') + S.fmtData(dd) +
      '<input id="dia" type="date" value="' + dia + '" max="' + hoje + '" aria-label="Escolher dia" style="position:absolute;inset:0;opacity:0;width:100%"></label>' +
      (ehHoje ? '<span class="voltar" style="margin:0;opacity:.3" aria-hidden="true">' + I.seta + '</span>' : '<a class="voltar" style="margin:0" href="#/relatorio?dia=' + prox + '" aria-label="Próximo dia">' + I.seta + '</a>') + '</div>' +
      '<div class="grid3"><div class="stat"><b>' + tot.producoes + '</b><span>' + (tot.producoes === 1 ? 'produção' : 'produções') + '</span></div>' +
      '<div class="stat ok"><b>' + esc(totaisTxt(tot.porUn)) + '</b><span>produzidos</span></div>' +
      '<div class="stat"><b>' + tot.porcoes + '</b><span>porções · ' + tot.etiquetas + ' etiq.</span></div></div>' +
      (tot.cozimentos ? '<div class="card linha"><span class="tx"><span class="t1">Perda no cozimento</span><span class="t2">' + plural(tot.cozimentos, 'produção com peso pronto', 'produções com peso pronto') + '</span></span><b style="color:#B3261E;text-align:right">' + perdaDiaTxt(tot) + '</b></div>' : '') +
      '<div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Visão"><button data-a="modo" data-v="lanc" aria-pressed="' + (ui.relModo === 'lanc') + '">Lançamentos</button><button data-a="modo" data-v="prod" aria-pressed="' + (ui.relModo === 'prod') + '">Total por produto</button></div><div class="lst">';
    if (!S.diaCarregado(dia)) html += '<div class="vazio">Carregando…</div>';
    else if (!lista.length) html += '<div class="vazio">Nenhuma produção neste dia.</div>';
    else if (ui.relModo === 'lanc') {
      lista.forEach((l) => {
        const c = l.status === 'cancelado';
        const reimp = l.reimpressoes.reduce((s, x) => s + x.n, 0);
        html += '<button class="lst-item' + (c ? ' cancelado' : '') + '" data-a="lanc" data-id="' + l.id + '"><span style="font-size:13px;font-weight:600;color:var(--quiet);min-width:40px">' + S.fmtHora(new Date(l.manipulacao)) + '</span>' +
          '<span class="tx" style="flex:1;display:flex;flex-direction:column;min-width:0"><span class="t1" style="font-size:15px;font-weight:600">' + esc(l.produtoNome) + (c ? ' <span class="tag-cancel">Cancelado</span>' : '') + '</span>' +
          '<span class="dica">' + S.CONS[l.cons].nome + ' · ' + esc(l.lote) + ' · ' + esc(l.responsavel) + (l.padrao ? '' : ' · prazo personalizado') + (l.custo && l.custo.porcao ? ' · R$ ' + Number(l.custo.porcao).toFixed(2).replace('.', ',') + '/porção' : '') + '</span>' +
            (l.perda ? '<span class="dica" style="color:' + (l.perda.qtd > 0 ? '#B3261E' : 'var(--green)') + '">' + perdaTxt(l.qtdProd, l.pesoPronto, l.perda, l.unidade) + '</span>' : '') + '</span>' +
          '<span style="display:flex;flex-direction:column;align-items:flex-end"><b style="font-size:16px">' + S.fmtNum(l.qtdProd) + ' ' + esc(l.unidade) + '</b><span class="dica">' + (l.porcoes ? plural(l.porcoes, 'porção', 'porções') + ' · ' : '') + l.etiquetas + ' etiq.' + (reimp ? ' +' + reimp + ' reimp.' : '') + '</span></span></button>';
      });
    } else {
      const grupos = S.porProduto(lista);
      S.UNIDADES.forEach((u) => {
        const gs = grupos.filter((g) => g.unidade === u).sort((a, b) => b.qtd - a.qtd);
        if (!gs.length) return;
        const max = gs[0].qtd;
        gs.forEach((g) => {
          const cons = Object.keys(g.cons).map((k) => S.fmtNum(g.cons[k]) + ' ' + u + ' ' + S.CONS[k].nome.toLowerCase()).join(' + ');
          html += '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span style="font-size:15px;font-weight:600">' + esc(g.produto) + '</span><b style="font-size:18px">' + S.fmtNum(g.qtd) + ' ' + esc(u) + '</b></span>' +
            '<span class="barra" aria-hidden="true"><span style="width:' + Math.max(3, Math.round(g.qtd / max * 100)) + '%"></span></span>' +
            (g.porcoes ? '<span style="font-size:14px"><b>' + plural(g.porcoes, 'porção', 'porções') + '</b>' + (S.rendimento(g.qtdPorcionada, u, g.porcoes) ? ' · ' + esc(S.rendimento(g.qtdPorcionada, u, g.porcoes)) : '') + '</span>' : '') +
            (g.cruCoz ? '<span class="dica" style="color:' + (g.perda > 0 ? '#B3261E' : 'var(--green)') + '">' + perdaTxt(g.cruCoz, g.pronto, S.perdaDe(g.cruCoz, g.pronto), u) + '</span>' : '') +
            '<span class="dica">' + plural(g.producoes, 'produção', 'produções') + ' · ' + esc(cons) + ' · ' + g.etiquetas + ' etiq.</span></div>';
        });
      });
      html += '<p class="dica" style="text-align:center;margin:0">Barras comparam produtos da mesma unidade. Cancelados ficam fora.</p>';
    }
    const trocas = S.trocasDoDia(dia);
    if (trocas.length) html += '</div><div class="sec-t" style="padding:10px 0 0"><h2>Trocas de etiqueta</h2><span class="dica">fora da produção e do estoque</span></div><div class="lst">' +
      trocas.map((l) => '<div class="card linha" style="padding:8px 12px"><span style="font-size:13px;font-weight:600;color:var(--quiet);min-width:40px">' + S.fmtHora(new Date(l.criadoEm)) + '</span><span class="tx"><span class="t1">' + esc(l.produtoNome) + '</span><span class="t2">Lote novo ' + esc(l.lote) + (l.troca.loteAntigo ? ' (antigo ' + esc(l.troca.loteAntigo) + ')' : '') + ' · val. ' + S.fmtData(new Date(l.validade), true) + (l.porcoesPorEtq ? ' · ' + plural(l.porcoesPorEtq, 'porção', 'porções') + '/etiq.' : '') + ' · ' + esc(l.responsavel) + '</span></span><b>' + l.etiquetas + ' etiq.</b></div>').join('');
    html += '</div>' + (lista.length ? '<button class="btn wpp" data-a="wpp" style="margin-top:4px">' + I.wpp + 'Enviar pelo WhatsApp</button>' : '') +
      '<div class="grid2" style="margin-top:4px"><button class="btn peq" data-a="pdf"' + (lista.length ? '' : ' disabled') + '>' + I.pdf + 'Exportar PDF</button><button class="btn sec2 peq" data-a="share"' + (lista.length ? '' : ' disabled') + '>' + I.share + 'Copiar resumo</button></div>' +
      (lista.length ? '<button class="lnk" data-a="csv" style="align-self:center">Baixar planilha (CSV)</button>' : '') + '</div>';
    return {
      html, aba: 'relatorio',
      acoes: {
        modo: (b) => { ui.relModo = b.dataset.v; atualizar(); },
        change: (el) => { if (el.id === 'dia' && el.value) ir('#/relatorio?dia=' + el.value); },
        lanc: (b) => detalheLanc(b.dataset.id, dia),
        pdf: (b) => relatorioPdf(dia, lista, b),
        share: () => compartilhar(dia, lista),
        wpp: async (b) => {
          b.disabled = true; b.textContent = 'Preparando…';
          const pags = relatorioCanvas(dia, lista);
          const bytes = Pdf.gerar(pags, pags.map((_, i) => ({ img: i, wMm: 210, hMm: 297 })), 0.88);
          await enviarWhatsApp('relatorio-producao-' + dia + '.pdf', bytes, textoResumo(dia, lista));
          atualizar();
        },
        csv: async () => { const r = await salvarArquivo('producao-' + dia + '.csv', csv(lista)); if (r === 'ok') toast('Planilha salva.'); }
      }
    };
  };
  function detalheLanc(id, dia) {
    const l = S.lancamento(id); if (!l) return;
    const c = l.status === 'cancelado';
    const linhas = [
      ['Produto', l.produtoNome], ['Conservação', S.CONS[l.cons].nome + ' · ' + plural(l.dias, 'dia', 'dias') + (l.padrao ? '' : ' (personalizado)')],
      ['Manipulação', S.fmtData(new Date(l.manipulacao)) + ' ' + S.fmtHora(new Date(l.manipulacao))],
      ['Validade', S.fmtData(new Date(l.validade)) + ' ' + S.fmtHora(new Date(l.validade))],
      ['Lote', l.lote], ['Responsável', l.responsavel], ['Porções por etiqueta', l.porcoesPorEtq ? String(l.porcoesPorEtq) : '—'], ['Produzido', S.fmtNum(l.qtdProd) + ' ' + l.unidade + (l.porcoes ? ' → ' + plural(l.porcoes, 'porção', 'porções') + (S.rendimento(l.qtdProd, l.unidade, l.porcoes) ? ' (' + S.rendimento(l.qtdProd, l.unidade, l.porcoes) + ')' : '') : '')],
      ...(l.perda ? [['Cozimento', perdaTxt(l.qtdProd, l.pesoPronto, l.perda, l.unidade)]] : []),
      ...(l.custo ? [['Custo', 'R$ ' + Number(l.custo.porcao).toFixed(2).replace('.', ',') + ' por porção · total R$ ' + Number(l.custo.total).toFixed(2).replace('.', ',') + ' (' + l.custo.insumoNome + ')']] : []),
      ['Etiquetas', l.etiquetas + ' (' + l.tamanho.replace('x', '×') + ' mm)' + (l.reimpressoes.length ? ' · reimpressas ' + l.reimpressoes.reduce((s, x) => s + x.n, 0) : '')]
    ];
    let h = '<h3>' + esc(l.produtoNome) + (c ? ' <span class="tag-cancel">Cancelado</span>' : '') + '</h3><div class="card">' +
      linhas.map(([k, v]) => '<div class="linha" style="border-bottom:1px solid var(--soft2)"><span class="tx"><span class="t2">' + k + '</span><span style="font-size:15px">' + esc(v) + '</span></span></div>').join('') + '</div>';
    (l.agrupados || []).forEach((g) => { h += '<div class="aviso info" style="font-size:13px">Juntou a produção do lote <b>' + esc(g.lote) + '</b> (' + S.fmtNum(g.qtdProd) + ' ' + esc(l.unidade) + (g.porcoes ? ' · ' + plural(g.porcoes, 'porção', 'porções') : '') + ') em ' + S.fmtData(new Date(g.em)) + (g.por ? ' por ' + esc(g.por) : '') + '.</div>'; });
    (l.correcoes || []).slice(0, 3).forEach((x) => { h += '<div class="aviso info" style="font-size:13px">Corrigido em ' + S.fmtData(new Date(x.em)) + ' ' + S.fmtHora(new Date(x.em)) + (x.por ? ' por ' + esc(x.por) : '') + ': era ' + S.fmtNum(x.antes.qtdProd) + ' ' + esc(l.unidade) + (x.antes.porcoes ? ' · ' + plural(x.antes.porcoes, 'porção', 'porções') : '') + '.</div>'; });
    const mesmos = c ? [] : S.lancs().filter((o) => o.id !== l.id && o.status !== 'cancelado' && !o.troca && o.produtoId === l.produtoId && o.unidade === l.unidade && o.dia >= S.diaKey(S.addDias(new Date(l.manipulacao), -3)) && o.dia <= S.diaKey(S.addDias(new Date(l.manipulacao), 3)));
    if (c) h += '<div class="aviso warn">Cancelado em ' + S.fmtData(new Date(l.canceladoEm)) + ' ' + S.fmtHora(new Date(l.canceladoEm)) + (l.canceladoPor ? ' por ' + esc(l.canceladoPor) : '') + '. Motivo: ' + esc(l.motivo) + '</div>';
    else h += '<button class="btn" data-m="reimp">' + I.impressora + 'Reimprimir etiqueta</button>' + (S.ehAdmin ? '<button class="btn sec2" data-m="corrigir">✎ Corrigir peso bruto e porções</button>' + (mesmos.length ? '<button class="btn sec2" data-m="juntar">Juntar com outra produção (' + mesmos.length + ')</button>' : '') : '') + (S.ehAdmin ? '<button class="btn perigo" data-m="cancelar">Cancelar lançamento</button>' : '<p class="dica">Para cancelar um lançamento errado, fale com um administrador.</p>');
    h += '<button class="btn sec2" data-m="fechar">Fechar</button>';
    modal(h, {
      fechar: fecharModal,
      reimp: () => { trabalho = { origem: 'reimp', lancId: id, qtd: 1 }; ui.tamanho = l.tamanho; fecharModal(); ir('#/imprimir'); },
      corrigir: () => {
        if (l.conferido && !l.conferido.desfeito) { toast('Esta produção já foi conferida no estoque. Desfaça a conferência antes de corrigir.'); return; }
        modal('<h3>Corrigir ' + esc(l.produtoNome) + '</h3><p class="dica" style="margin:0">Lote ' + esc(l.lote) + '. As etiquetas já impressas continuam valendo.</p>' +
          '<div class="campo"><label class="lbl" for="cr-qtd">Peso bruto (' + esc(l.unidade) + ')</label><input id="cr-qtd" class="inp" inputmode="decimal" value="' + String(l.qtdProd).replace('.', ',') + '"></div>' +
          (l.perda ? '<div class="campo"><label class="lbl" for="cr-pronto">Peso pronto (' + esc(l.unidade) + ')</label><input id="cr-pronto" class="inp" inputmode="decimal" value="' + String(l.pesoPronto || '').replace('.', ',') + '"></div>' : '') +
          '<div class="campo"><label class="lbl" for="cr-porc">Porções</label><input id="cr-porc" class="inp" inputmode="numeric" value="' + (l.porcoes || 0) + '"></div>' +
          '<div class="msg-erro" id="cr-err" hidden></div><button class="btn" data-m="ok">Salvar correção</button><button class="btn sec2" data-m="nao">Voltar</button>', {
          ok: (b, m) => {
            const num = (v) => Number(String(v || '').replace(/\./g, '').replace(',', '.'));
            const r = S.corrigirLanc(id, { qtdProd: num($('#cr-qtd', m).value), porcoes: num($('#cr-porc', m).value), pesoPronto: l.perda ? num($('#cr-pronto', m).value) : null }, S.ultimoResp || (S.perfil ? S.perfil.nome : ''));
            if (!r.ok) { const e = $('#cr-err', m); e.textContent = r.erro; e.hidden = false; return; }
            fecharModal(); toast('Produção corrigida.'); atualizar();
          },
          nao: () => detalheLanc(id, dia) });
      },
      juntar: () => {
        const mesmos2 = S.lancs().filter((o) => o.id !== l.id && o.status !== 'cancelado' && !o.troca && o.produtoId === l.produtoId && o.unidade === l.unidade && o.dia >= S.diaKey(S.addDias(new Date(l.manipulacao), -3)) && o.dia <= S.diaKey(S.addDias(new Date(l.manipulacao), 3)));
        modal('<h3>Juntar com outra produção</h3><p class="dica" style="margin:0">Escolha a produção de <b>' + esc(l.produtoNome) + '</b> que vai ser somada a esta (lote ' + esc(l.lote) + '). Peso bruto, porções e etiquetas são somados; a outra sai dos totais e as etiquetas dela continuam valendo.</p>' +
          mesmos2.map((o) => '<button class="card linha" type="button" data-m="esc" data-id="' + o.id + '" style="text-align:left;padding:10px 12px"><span class="tx"><span class="t1">Lote ' + esc(o.lote) + ' · ' + S.fmtData(new Date(o.manipulacao)) + ' ' + S.fmtHora(new Date(o.manipulacao)) + '</span><span class="t2">' + S.fmtNum(o.qtdProd) + ' ' + esc(o.unidade) + (o.porcoes ? ' · ' + plural(o.porcoes, 'porção', 'porções') : '') + ' · ' + esc(o.responsavel || '') + '</span></span></button>').join('') +
          '<button class="btn sec2" data-m="nao">Voltar</button>', {
          esc: (b) => {
            const o = S.lancamento(b.dataset.id); if (!o) return;
            modal('<h3>Juntar as duas produções?</h3><p>Lote <b>' + esc(o.lote) + '</b> (' + S.fmtNum(o.qtdProd) + ' ' + esc(o.unidade) + (o.porcoes ? ', ' + plural(o.porcoes, 'porção', 'porções') : '') + ') entra no lote <b>' + esc(l.lote) + '</b>.</p><p>Fica: <b>' + S.fmtNum(Math.round((l.qtdProd + o.qtdProd) * 1000) / 1000) + ' ' + esc(l.unidade) + ((l.porcoes || o.porcoes) ? ' · ' + plural((l.porcoes || 0) + (o.porcoes || 0), 'porção', 'porções') : '') + '</b>.</p>' +
              '<button class="btn" data-m="sim">Juntar</button><button class="btn sec2" data-m="nao">Voltar</button>', {
              sim: () => { const r = S.agruparLancs(id, o.id, S.ultimoResp || (S.perfil ? S.perfil.nome : '')); fecharModal(); toast(r.ok ? 'Produções juntadas no lote ' + l.lote + '.' : r.erro); atualizar(); },
              nao: () => detalheLanc(id, dia) });
          },
          nao: () => detalheLanc(id, dia) });
      },
      cancelar: () => {
        modal('<h3>Cancelar lançamento</h3><p>O lançamento continua no relatório, riscado, e sai dos totais. Não dá para desfazer.</p>' +
          '<div class="campo"><label class="lbl" for="m-motivo">Motivo <span class="req">*</span></label><input id="m-motivo" class="inp" autofocus maxlength="120" placeholder="Ex.: quantidade digitada errada"></div>' +
          '<div class="campo"><label class="lbl" for="m-quem">Quem está cancelando</label><input id="m-quem" class="inp" maxlength="30" value="' + esc(S.ultimoResp) + '"></div>' +
          '<div class="msg-erro" id="m-err" hidden>Escreva o motivo (pelo menos 5 letras).</div><button class="btn perigo" data-m="ok">Cancelar lançamento</button><button class="btn sec2" data-m="nao">Voltar</button>', {
          ok: (b, m) => {
            const mot = $('#m-motivo', m).value.trim();
            if (mot.length < 5) { $('#m-err', m).hidden = false; return; }
            S.cancelar(id, mot, $('#m-quem', m).value.trim());
            fecharModal(); toast('Lançamento cancelado.'); atualizar();
          },
          nao: () => detalheLanc(id, dia)
        });
      }
    });
  }
  function relatorioCanvas(dia, lista) {
    const cfg = S.config(), tot = S.totais(lista), dd = S.deKey(dia);
    const K = 5, W = 210, H = 297, M = 12;
    const paginas = [];
    let c, ctx, y;
    const mm = (v) => v * K;
    const f = (peso, tam) => { ctx.font = peso + ' ' + mm(tam).toFixed(1) + 'px "DM Sans", Arial, sans-serif'; };
    const cortar = (txt, max) => { txt = String(txt); if (ctx.measureText(txt).width <= mm(max)) return txt; while (txt.length > 1 && ctx.measureText(txt + '…').width > mm(max)) txt = txt.slice(0, -1); return txt + '…'; };
    const novaPagina = () => {
      c = document.createElement('canvas'); c.width = mm(W); c.height = mm(H);
      ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
      paginas.push(c); y = M;
      if (paginas.length > 1) { f('400', 2.6); ctx.fillStyle = '#555'; ctx.fillText('Relatório de produção · ' + S.fmtData(dd) + ' (continuação)', mm(M), mm(y + 3)); ctx.fillStyle = '#000'; y += 8; }
    };
    const espaco = (h) => { if (y + h > H - M - 6) novaPagina(); };
    const tabela = (titulo, cols, linhas) => {
      espaco(16);
      f('700', 4); ctx.fillText(titulo, mm(M), mm(y + 4)); y += 7;
      const cab = () => {
        ctx.fillStyle = '#eee'; ctx.fillRect(mm(M), mm(y), mm(W - 2 * M), mm(6.5)); ctx.fillStyle = '#000';
        f('700', 2.7); let x = M;
        cols.forEach((col) => { const tx = col[0]; ctx.textAlign = col[2] ? 'right' : 'left'; ctx.fillText(tx, mm(col[2] ? x + col[1] - 1.5 : x + 1.5), mm(y + 4.4)); x += col[1]; });
        ctx.textAlign = 'left'; y += 6.5;
      };
      cab();
      linhas.forEach((ln) => {
        if (y + 6.5 > H - M - 6) { novaPagina(); cab(); }
        let x = M; f('400', 2.8);
        cols.forEach((col, i) => { ctx.textAlign = col[2] ? 'right' : 'left'; ctx.fillText(cortar(ln[i], col[1] - 3), mm(col[2] ? x + col[1] - 1.5 : x + 1.5), mm(y + 4.4)); x += col[1]; });
        ctx.textAlign = 'left';
        ctx.fillStyle = '#bbb'; ctx.fillRect(mm(M), mm(y + 6.3), mm(W - 2 * M), 1); ctx.fillStyle = '#000';
        y += 6.5;
      });
      y += 6;
    };
    novaPagina();
    f('700', 6.5); ctx.fillText('Relatório diário de produção', mm(M), mm(y + 6)); y += 10;
    f('400', 3.2); ctx.fillStyle = '#333';
    ctx.fillText((cfg.ajustes.nome || 'Estabelecimento') + (cfg.ajustes.cnpj ? ' · CNPJ ' + cfg.ajustes.cnpj : '') + ' · ' + S.fmtData(dd), mm(M), mm(y + 3)); ctx.fillStyle = '#000'; y += 9;
    f('700', 3.6);
    ctx.fillText(plural(tot.producoes, 'produção', 'produções') + '    ' + totaisTxt(tot.porUn) + ' transformados    ' + plural(tot.porcoes, 'porção', 'porções') + '    ' + plural(tot.etiquetas, 'etiqueta', 'etiquetas'), mm(M), mm(y + 3)); y += 10;
    if (tot.cozimentos) { f('700', 3.4); ctx.fillStyle = '#B3261E'; ctx.fillText('Perda no cozimento: ' + perdaDiaTxt(tot), mm(M), mm(y + 1)); ctx.fillStyle = '#000'; y += 8; }
    const ok = lista.filter((l) => l.status !== 'cancelado').slice().reverse();
    const gPor = (q, u, p) => { const r = S.rendimento(q, u, p); return r ? r.replace(' por porção', '') : '—'; };
    tabela('Lançamentos', [['Hora', 11], ['Produto', 40], ['Conservação', 21], ['Lote', 22], ['Responsável', 26], ['Validade', 15], ['Peso', 18, true], ['Porções', 16, true], ['Por porção', 17, true]],
      ok.map((l) => [S.fmtHora(new Date(l.manipulacao)), l.produtoNome, S.CONS[l.cons].nome, l.lote, l.responsavel, S.fmtData(new Date(l.validade), true), S.fmtNum(l.qtdProd) + ' ' + l.unidade, l.porcoes || '—', gPor(l.qtdProd, l.unidade, l.porcoes)]));
    const grupos = S.porProduto(lista).sort((a, b) => a.produto.localeCompare(b.produto, 'pt-BR'));
    const coz = ok.filter((l) => l.perda);
    if (coz.length) tabela('Cozimento (perda de peso)', [['Hora', 12], ['Produto', 52], ['Lote', 24], ['Cru', 22, true], ['Pronto', 22, true], ['Perda', 26, true], ['%', 28, true]],
      coz.map((l) => [S.fmtHora(new Date(l.manipulacao)), l.produtoNome, l.lote, S.fmtNum(l.qtdProd) + ' ' + l.unidade, S.fmtNum(l.pesoPronto) + ' ' + l.unidade, S.fmtNum(l.perda.qtd) + ' ' + l.unidade, String(l.perda.pct).replace('.', ',') + '%']));
    tabela('Total por produto', [['Produto', 66], ['Produções', 22, true], ['Peso', 28, true], ['Porções', 24, true], ['Por porção', 24, true], ['Etiquetas', 22, true]],
      grupos.map((g) => [g.produto, g.producoes, S.fmtNum(g.qtd) + ' ' + g.unidade, g.porcoes || '—', gPor(g.qtdPorcionada, g.unidade, g.porcoes), g.etiquetas]));
    const trocasPdf = S.trocasDoDia(dia);
    if (trocasPdf.length) tabela('Trocas de etiqueta (fora da produção e do estoque)', [['Hora', 12], ['Produto', 50], ['Lote novo', 26], ['Lote antigo', 26], ['Validade', 22], ['Porções/etiq.', 22, true], ['Etiquetas', 28, true]],
      trocasPdf.map((l) => [S.fmtHora(new Date(l.criadoEm)), l.produtoNome, l.lote, l.troca.loteAntigo || '—', S.fmtData(new Date(l.validade), true), l.porcoesPorEtq || '—', l.etiquetas]));
    const canc = lista.filter((l) => l.status === 'cancelado');
    if (canc.length) tabela('Cancelados (fora dos totais)', [['Hora', 12], ['Produto', 40], ['Lote', 24], ['Produzido', 22, true], ['Motivo', 58], ['Por', 30]],
      canc.map((l) => [S.fmtHora(new Date(l.manipulacao)), l.produtoNome, l.lote, S.fmtNum(l.qtdProd) + ' ' + l.unidade, l.motivo, l.canceladoPor || '']));
    paginas.forEach((pc, i) => {
      const cx = pc.getContext('2d'); cx.font = '400 ' + mm(2.4) + 'px "DM Sans", Arial, sans-serif'; cx.fillStyle = '#555';
      cx.fillText('Gerado em ' + S.fmtData(new Date()) + ' ' + S.fmtHora(new Date()) + ' · página ' + (i + 1) + ' de ' + paginas.length, mm(M), mm(H - M + 2));
    });
    return paginas;
  }
  async function relatorioPdf(dia, lista, botao) {
    const pags = relatorioCanvas(dia, lista);
    if (botao) { botao.disabled = true; botao.textContent = 'Gerando…'; }
    const bytes = Pdf.gerar(pags, pags.map((_, i) => ({ img: i, wMm: 210, hMm: 297 })), 0.88);
    const r = await salvarArquivo('relatorio-producao-' + dia + '.pdf', bytes);
    if (botao) atualizar();
    if (r === 'ok') toast('Relatório salvo em PDF.'); else if (r === 'recusado') toast('PDF não salvo.');
  }
  function textoResumo(dia, lista) {
    const cfg = S.config(), tot = S.totais(lista);
    let t = 'Produção de ' + S.fmtData(S.deKey(dia)) + (cfg.ajustes.nome ? ' — ' + cfg.ajustes.nome : '') + '\n' +
      plural(tot.producoes, 'produção', 'produções') + ' · ' + totaisTxt(tot.porUn) + ' · ' + plural(tot.porcoes, 'porção', 'porções') + ' · ' + plural(tot.etiquetas, 'etiqueta', 'etiquetas') + '\n\n';
    S.porProduto(lista).sort((a, b) => a.produto.localeCompare(b.produto, 'pt-BR')).forEach((g) => {
      const r = S.rendimento(g.qtdPorcionada, g.unidade, g.porcoes);
      t += '• ' + g.produto + ': ' + S.fmtNum(g.qtd) + ' ' + g.unidade + (g.porcoes ? ' → ' + plural(g.porcoes, 'porção', 'porções') + (r ? ' (' + r + ')' : '') : '') + '\n';
      if (g.cruCoz) t += '   ' + perdaTxt(g.cruCoz, g.pronto, S.perdaDe(g.cruCoz, g.pronto), g.unidade) + '\n';
    });
    const c = lista.filter((l) => l.status === 'cancelado').length;
    if (tot.cozimentos) t += '\nPerda no cozimento: ' + perdaDiaTxt(tot);
    if (c) t += '\n' + plural(c, 'lançamento cancelado', 'lançamentos cancelados') + ' (fora dos totais).';
    return t;
  }
  async function compartilhar(dia, lista) {
    const t = textoResumo(dia, lista);
    try { await navigator.clipboard.writeText(t); toast('Resumo copiado. Cole no WhatsApp ou e-mail.'); return; } catch (e) { /* mostra para copiar à mão */ }
    modal('<h3>Resumo do dia</h3><p>Selecione o texto e copie.</p><textarea class="inp" style="height:220px;padding:12px" readonly>' + esc(t) + '</textarea><button class="btn sec2" data-m="ok">Fechar</button>', { ok: fecharModal });
  }
  function csv(lista) {
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const cab = ['Data', 'Hora', 'Produto', 'Conservação', 'Dias', 'Validade', 'Lote', 'Responsável', 'Peso transformado', 'Unidade', 'Porções', 'Por porção (g ou ml)', 'Porções por etiqueta', 'Etiquetas', 'Peso pronto', 'Perda no cozimento', 'Perda (%)', 'Custo por porção (R$)', 'Situação', 'Motivo'];
    const rows = lista.slice().reverse().map((l) => {
      const m = new Date(l.manipulacao), v = new Date(l.validade);
      return [S.fmtData(m), S.fmtHora(m), l.produtoNome, S.CONS[l.cons].nome, l.dias, S.fmtData(v) + ' ' + S.fmtHora(v), l.lote, l.responsavel,
        String(l.qtdProd).replace('.', ','), l.unidade, l.porcoes || '', l.porcoes > 0 && (l.unidade === 'kg' || l.unidade === 'L') ? Math.round(l.qtdProd * 1000 / l.porcoes) : '',
        l.porcoesPorEtq || '', l.etiquetas, l.perda ? String(l.pesoPronto).replace('.', ',') : '', l.perda ? String(l.perda.qtd).replace('.', ',') : '', l.perda ? String(l.perda.pct).replace('.', ',') : '',
        l.custo ? String(l.custo.porcao).replace('.', ',') : '', l.status === 'cancelado' ? 'Cancelado' : 'OK', l.motivo || ''];
    });
    return '﻿' + [cab].concat(rows).map((r) => r.map(q).join(';')).join('\r\n');
  }

  function backupVencido() {
    const cfg = S.config(), freq = cfg.ajustes.lembreteBackup || 'semanal';
    if (freq === 'off' || S.totalLancamentos === 0) return false;
    if (!cfg.ultimoBackup) return true;
    const ultimo = new Date(cfg.ultimoBackup);
    if (freq === 'diario') return S.diaKey(ultimo) !== S.diaKey(new Date());
    return Date.now() - ultimo.getTime() > 7 * 864e5;
  }
  async function fazerBackup(b) {
    if (b) { b.disabled = true; b.textContent = 'Preparando…'; }
    let json;
    try { json = await S.exportar(); } catch (e) { toast('Não foi possível ler os dados agora.'); atualizar(); return; }
    const r = await salvarArquivo('etiquetas-backup-' + S.diaKey(new Date()) + '.json', json);
    if (r === 'ok') toast('Backup salvo. Guarde o arquivo no Drive ou no WhatsApp.');
    atualizar();
  }
  async function mostrarCopias() {
    const el = $('#copias'); if (!el) return;
    const lista = await AutoBackup.listar();
    if (!$('#copias')) return;
    el.innerHTML = lista.length ? lista.map((c) => {
      const d = new Date(c.em);
      return '<div class="card linha"><span class="tx"><span class="t1">' + (c.dia === S.diaKey(new Date()) ? 'Hoje' : S.fmtData(S.deKey(c.dia))) + ' · ' + S.fmtHora(d) + '</span><span class="t2">' + plural(c.produtos, 'produto', 'produtos') + ' · ' + plural(c.lancamentos, 'lançamento', 'lançamentos') + '</span></span>' +
        '<button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="restCopia" data-v="' + esc(c.dia) + '">Voltar</button></div>';
    }).join('') : '<p class="dica" style="margin:0">A primeira cópia é feita sozinha logo depois da primeira alteração.</p>';
  }

  const papelTxt = (u) => (u.dono ? 'Dono' : u.papel === 'admin' ? 'Administrador' : 'Responsável');
  // Lojas que o usuário acessa (responsável); administrador acessa todas
  const lojasDoUsuario = (u) => { const ls = (Array.isArray(u.lojas) && u.lojas.length ? u.lojas : [u.loja || (S.matriz() || {}).nome]).filter((n) => S.lojaPorNome(n)); return ls.length ? ls : [(S.matriz() || {}).nome]; };
  const lojasTxt = (u) => (u.dono || u.papel === 'admin' ? 'todas as lojas' : lojasDoUsuario(u).join(', '));
  const lojasChipsHtml = (sel, papel) => papel === 'admin'
    ? '<div class="campo"><span class="lbl">Lojas que acessa</span><p class="dica" style="margin:0">Administrador acessa <b>todas as lojas</b>.</p></div>'
    : '<div class="campo"><span class="lbl">Lojas que acessa (toque para marcar)</span><div class="chips" role="group" aria-label="Lojas que acessa">' +
      S.lojas().map((l) => '<button class="chip" data-m="lojaAc" data-v="' + esc(l.nome) + '" aria-pressed="' + sel.some((n) => S.norm(n) === S.norm(l.nome)) + '">' + esc(l.nome) + '</button>').join('') + '</div></div>';
  const acessosHtml = (u) => u.papel === 'admin'
    ? '<div class="campo"><span class="lbl">O que pode acessar</span><p class="dica" style="margin:0">Administrador acessa <b>tudo</b>.</p></div>'
    : '<div class="campo"><span class="lbl">O que pode acessar (toque para ligar ou desligar)</span><div class="chips" role="group" aria-label="O que pode acessar">' +
      S.ACESSOS.map(([k, t]) => '<button class="chip" data-m="acesso" data-v="' + k + '" aria-pressed="' + !(u.semAcesso || []).includes(k) + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<p class="dica" style="margin:0">Início e Ajustes ficam sempre liberados. O que estiver desligado some do menu dessa pessoa.</p></div>';
  function contaHtml() {
    const p = S.perfil; if (!p) return '';
    return '<h2 style="margin:14px 0 0;font-size:17px">Sua conta</h2><div class="card linha"><span class="tx"><span class="t1">' + esc(p.nome) + '</span><span class="t2">' + esc(papelTxt(p)) + ' · ' + esc(FirebaseSync.loginDe(p.email || p.login)) + '</span></span>' +
      '<button class="btn sec2 peq" style="width:auto;padding:0 12px" data-a="senha">Trocar senha</button><button class="btn sec2 peq" style="width:auto;padding:0 12px" data-a="sair">Sair</button></div>';
  }
  const acoesConta = {
    sair: () => modal('<h3>Sair da conta de ' + esc((S.perfil && S.perfil.nome) || '') + '?</h3><p>Os dados continuam salvos online. Para voltar, entre de novo com seu e-mail e senha.</p><button class="btn perigo" data-m="sim">Sair</button><button class="btn sec2" data-m="nao">Cancelar</button>', { sim: () => FirebaseSync.sair(), nao: fecharModal }),
    senha: () => modal('<h3>Trocar minha senha</h3><div class="campo"><label class="lbl" for="m-atual">Senha atual</label><input id="m-atual" class="inp" type="password" autocomplete="current-password" autofocus></div>' +
      '<div class="campo"><label class="lbl" for="m-nova">Nova senha (mínimo 6)</label><input id="m-nova" class="inp" type="password" autocomplete="new-password"></div><div class="msg-erro" id="m-err" hidden></div>' +
      '<button class="btn" data-m="ok">Trocar senha</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
      nao: fecharModal,
      ok: async (b, m) => {
        b.disabled = true;
        const r = await FirebaseSync.trocarSenha($('#m-atual', m).value, $('#m-nova', m).value);
        if (!r.ok) { const e = $('#m-err', m); e.textContent = r.erro; e.hidden = false; b.disabled = false; return; }
        fecharModal(); toast('Senha trocada.');
      }
    })
  };

  // ================= EQUIPE (administradores) =================
  VIEWS.equipe = () => {
    if (!S.perfil || !S.ehAdmin) { setTimeout(() => ir('#/ajustes'), 0); return { html: '', semNav: true }; }
    const us = S.usuarios();
    let html = '<header class="hdr sub"><a class="voltar" href="#/ajustes" aria-label="Voltar">' + I.voltar + '</a><h1>Equipe e acessos</h1></header><div class="sec">' +
      '<p class="dica" style="margin:0">Cada pessoa entra com o próprio e-mail e senha. <b>Responsável</b> faz etiquetas, reimprime e vê o relatório. <b>Administrador</b> também cadastra produtos, mexe nos ajustes, cancela lançamentos e gerencia a equipe.</p>' +
      '<button class="btn" data-a="novoUsuario">' + I.mais + 'Cadastrar pessoa</button><div class="lst">';
    us.forEach((u) => {
      const inativo = u.ativo === false;
      html += '<button class="lst-item' + (inativo ? ' cancelado' : '') + '" data-a="editarUsuario" data-id="' + esc(u.uid) + '"><span class="ava" style="background:' + (u.papel === 'admin' ? 'var(--green-bg);color:var(--green-d)' : 'var(--soft);color:var(--ink)') + '" aria-hidden="true">' + esc((u.nome || '?').slice(0, 2).toUpperCase()) + '</span>' +
        '<span style="flex:1;display:flex;flex-direction:column;min-width:0"><span class="t1" style="font-size:15px;font-weight:600">' + esc(u.nome) + (inativo ? ' <span class="tag-cancel">Desativado</span>' : '') + '</span><span class="dica">' + esc(papelTxt(u)) + ' · ' + esc(lojasTxt(u)) + ' · ' + esc(FirebaseSync.loginDe(u.email || u.login)) + '</span>' + (u.papel !== 'admin' && (u.semAcesso || []).length ? '<span class="dica" style="color:#B3261E">Sem acesso a: ' + esc(u.semAcesso.map((k) => (S.ACESSOS.find((a) => a[0] === k) || [])[1] || k).join(', ')) + '</span>' : '') + '</span>' + (u.dono ? '' : I.seta) + '</button>';
    });
    if (!us.length) html += '<div class="vazio">Ninguém cadastrado ainda.</div>';
    html += '</div></div>';
    const formNovo = (erro, v) => '<h3>Cadastrar pessoa</h3>' +
      '<div class="campo"><label class="lbl" for="u-nome">Nome</label><input id="u-nome" class="inp" maxlength="30" autofocus value="' + esc(v.nome) + '"></div>' +
      '<div class="campo"><label class="lbl" for="u-login">E-mail (a pessoa entra com ele)</label><input id="u-login" class="inp" type="email" inputmode="email" maxlength="80" autocapitalize="none" spellcheck="false" autocomplete="off" placeholder="Ex.: maria.silva@gmail.com" value="' + esc(v.login) + '"></div>' +
      '<div class="campo"><label class="lbl" for="u-senha">Senha (mínimo 6)</label><input id="u-senha" class="inp" type="text" autocomplete="new-password" value="' + esc(v.senha) + '"></div>' +
      '<div class="campo"><span class="lbl">Nível de acesso</span><div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Nível"><button data-m="papel" data-v="responsavel" aria-pressed="' + (v.papel !== 'admin') + '">Responsável</button><button data-m="papel" data-v="admin" aria-pressed="' + (v.papel === 'admin') + '">Administrador</button></div></div>' + lojasChipsHtml(v.lojas, v.papel) +
      (erro ? '<div class="msg-erro" role="alert">' + esc(erro) + '</div>' : '') +
      '<button class="btn" data-m="criar">Cadastrar</button><button class="btn sec2" data-m="nao">Cancelar</button>';
    const abrirNovo = (erro, v) => {
      const m = modal(formNovo(erro, v), {
        nao: fecharModal,
        papel: (b) => { v = ler(m, v); v.papel = b.dataset.v; abrirNovo('', v); },
        lojaAc: (b) => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
        criar: async (b) => {
          v = ler(m, v);
          if (v.papel !== 'admin' && !v.lojas.length) { abrirNovo('Marque pelo menos uma loja.', v); return; }
          b.disabled = true; b.textContent = 'Cadastrando…';
          const r = await FirebaseSync.criarUsuario(v);
          if (!r.ok) { abrirNovo(r.erro, v); return; }
          fecharModal();
          modal('<h3>Pronto!</h3><p>Passe estes dados para <b>' + esc(v.nome) + '</b> entrar no app:</p><div class="card" style="padding:14px;font-size:16px;line-height:1.7">E-mail: <b>' + esc(r.dados.login) + '</b><br>Senha: <b>' + esc(v.senha) + '</b></div><p>Depois de entrar, a pessoa pode trocar a senha em Ajustes.</p><button class="btn" data-m="ok">Fechar</button>', { ok: () => { fecharModal(); atualizar(); } });
        }
      });
    };
    const ler = (m, ant) => ({ nome: $('#u-nome', m).value, login: $('#u-login', m).value, senha: $('#u-senha', m).value,
      lojas: $('[data-m=lojaAc]', m) ? Array.from(m.querySelectorAll('[data-m=lojaAc][aria-pressed=true]')).map((x) => x.dataset.v) : (ant ? ant.lojas : []),
      papel: ($('[data-m=papel][aria-pressed=true]', m) || {}).dataset ? $('[data-m=papel][aria-pressed=true]', m).dataset.v : 'responsavel' });
    return {
      html, semNav: true,
      acoes: {
        novoUsuario: () => abrirNovo('', { nome: '', login: '', senha: '', papel: 'responsavel', lojas: [S.minhaLoja()] }),
        editarUsuario: (b) => {
          const u = us.find((x) => x.uid === b.dataset.id); if (!u || u.dono) return;
          const eu = u.uid === S.perfil.uid;
          modal('<h3>' + esc(u.nome) + '</h3><p>E-mail: <b>' + esc(FirebaseSync.loginDe(u.email || u.login)) + '</b></p>' +
            '<div class="campo"><span class="lbl">Nível de acesso</span><div class="seg" style="grid-template-columns:1fr 1fr"><button data-m="nivel" data-v="responsavel" aria-pressed="' + (u.papel !== 'admin') + '"' + (eu ? ' disabled' : '') + '>Responsável</button><button data-m="nivel" data-v="admin" aria-pressed="' + (u.papel === 'admin') + '"' + (eu ? ' disabled' : '') + '>Administrador</button></div></div>' + lojasChipsHtml(lojasDoUsuario(u), u.papel) + acessosHtml(u) +
            (eu ? '<p class="dica">Você não pode mudar o seu próprio nível nem se desativar.</p>'
              : (u.ativo === false ? '<button class="btn" data-m="ativar">Reativar acesso</button>' : '<button class="btn perigo" data-m="desativar">Desativar acesso</button>')) +
            '<p class="dica">Para trocar a senha de alguém, desative este acesso e cadastre a pessoa com outro e-mail.</p><button class="btn sec2" data-m="fechar">Fechar</button>', {
            fechar: () => { fecharModal(); atualizar(); },
            lojaAc: (bb, m) => {
              const ligar = bb.getAttribute('aria-pressed') !== 'true';
              const marcadas = Array.from(m.querySelectorAll('[data-m=lojaAc][aria-pressed=true]')).map((x) => x.dataset.v).filter((n) => ligar || n !== bb.dataset.v).concat(ligar ? [bb.dataset.v] : []);
              if (!marcadas.length) { toast('Deixe pelo menos uma loja marcada.'); return; }
              bb.setAttribute('aria-pressed', ligar);
              const ord = S.lojas().map((l) => l.nome).filter((n) => marcadas.includes(n));
              Object.assign(u, { lojas: ord, loja: ord[0] }); // a primeira marcada é onde a pessoa começa
              S.salvarUsuario(u.uid, Object.assign({}, u)); toast(u.nome + ': ' + ord.join(', ') + '.');
            },
            acesso: (bb) => {
              const k = bb.dataset.v, ligar = bb.getAttribute('aria-pressed') !== 'true';
              const bloq = (Array.isArray(u.semAcesso) ? u.semAcesso : []).filter((x) => x !== k).concat(ligar ? [] : [k]);
              bb.setAttribute('aria-pressed', ligar); u.semAcesso = bloq;
              S.salvarUsuario(u.uid, Object.assign({}, u)); toast(u.nome + (ligar ? ' agora acessa ' : ' não acessa mais ') + (S.ACESSOS.find((a) => a[0] === k) || [])[1] + '.');
            },
            nivel: (bb) => { if (eu) return; if (bb.dataset.v !== 'admin' && !(Array.isArray(u.lojas) && u.lojas.length)) u.lojas = lojasDoUsuario(u); S.salvarUsuario(u.uid, Object.assign({}, u, { papel: bb.dataset.v })); fecharModal(); toast(u.nome + ' agora é ' + (bb.dataset.v === 'admin' ? 'administrador.' : 'responsável.')); atualizar(); },
            desativar: () => { S.salvarUsuario(u.uid, Object.assign({}, u, { ativo: false })); fecharModal(); toast(u.nome + ' não consegue mais entrar.'); atualizar(); },
            ativar: () => { S.salvarUsuario(u.uid, Object.assign({}, u, { ativo: true })); fecharModal(); toast('Acesso de ' + u.nome + ' reativado.'); atualizar(); }
          });
        }
      }
    };
  };
  // ---------- Saipos (estoque das lojas) ----------
  function saiposHtml() {
    const cfg = S.config().saipos, lojas = S.estoqueLojas(), un = S.config().unidades;
    let h = '<h2 style="margin:14px 0 0;font-size:17px">Saipos (estoque das lojas)</h2>' + statusEstoqueHtml();
    if (!S.estoqueStatus()) {
      h += '<details class="card" style="padding:12px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">Como ligar a Saipos</summary><ol style="margin:10px 0 0;padding-left:20px;line-height:1.55;font-size:14px">' +
        '<li>Peça à Saipos o <b>token da API de Dados</b> com acesso a todas as lojas (formulário da Saipos; chega em até 24h).</li>' +
        '<li>Abra <b>script.google.com</b> › projeto <b>Etiquetas – Relatório diário por e-mail</b> › <b>Configurações do projeto</b> › <b>Propriedades do script</b>.</li>' +
        '<li>Adicione a propriedade <b>SAIPOS_TOKEN</b> com o token. Em até 1 hora o estoque aparece aqui (ou peça ao Claude para fazer).</li></ol></details>';
    }
    if (lojas.length) {
      h += '<p class="dica" style="margin:0">Dê um nome para cada loja da Saipos (o mesmo das transferências):</p>' + lojas.map((l) =>
        '<div class="campo"><label class="lbl" for="sp-' + esc(l.id) + '">Loja Saipos nº ' + esc(l.id) + ' · ' + plural((l.itens || []).length, 'item', 'itens') + '</label><input id="sp-' + esc(l.id) + '" class="inp" list="sp-unidades" maxlength="40" value="' + esc(cfg.lojas[l.id] || '') + '" placeholder="Ex.: Loja Centro"></div>').join('') +
        '<datalist id="sp-unidades">' + un.map((u) => '<option value="' + esc(u) + '">').join('') + '</datalist>';
    }
    h += '<div class="campo"><label class="lbl" for="sp-fator">Repor até</label><select id="sp-fator" class="inp">' +
      [[1, 'o estoque mínimo'], [1.5, '1,5× o mínimo'], [2, '2× o mínimo'], [3, '3× o mínimo']].map(([v, t]) => '<option value="' + v + '"' + (Number(cfg.fator) === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div>';
    return h;
  }

  // ---------- quais classificações fazem etiqueta ----------
  function gruposEtiquetaHtml() {
    const cats = S.categorias().filter((c) => S.produtos().some((p) => p.categoria === c) || (S.config().semEtiqueta || []).includes(c));
    const sem = S.config().semEtiqueta || [];
    return '<h2 style="margin:14px 0 0;font-size:17px">Classificações que fazem etiqueta</h2><p class="dica" style="margin:0">Só os produtos das classificações marcadas aparecem para fazer etiqueta. Os outros continuam valendo para transferências e requisições.</p>' +
      '<div class="card" style="padding:4px 14px">' + cats.map((c) => {
        const n = S.produtos().filter((p) => p.categoria === c).length, on = !sem.some((x) => S.norm(x) === S.norm(c));
        return '<label class="linha" style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)"><span style="flex:1"><b style="font-weight:600">' + esc(c) + '</b> <span class="dica">· ' + plural(n, 'produto', 'produtos') + '</span></span>' +
          '<input type="checkbox" data-a="grpEtq" data-v="' + esc(c) + '" aria-label="' + esc(c) + ' faz etiqueta" style="width:24px;height:24px;accent-color:var(--green)"' + (on ? ' checked' : '') + '></label>';
      }).join('') + '</div>';
  }

  // ---------- lojas (nome, CNPJ, matriz, quantos ativos) ----------
  function contagemAjustesHtml() {
    if (!S.ehAdmin || S.modo !== 'nuvem') return '';
    const c = S.cfgContagem();
    return '<h2 style="margin:14px 0 0;font-size:17px">Contagem do dia</h2><p class="dica" style="margin:0">Antes de a loja usar o app, o responsável do estoque (usuário com <b>"estoque"</b> no nome) conta às cegas ' + c.grupos.map((g) => g.n + ' ' + g.nome.toLowerCase()).join(' e ') + ' sorteados. Até lá, o app fica travado para os outros responsáveis. Administradores não travam.</p>' +
      '<label class="card linha" style="padding:10px 14px"><span class="tx"><span class="t1">Exigir a contagem do dia</span></span><input type="checkbox" data-a="cdAtivo"' + (c.ativo ? ' checked' : '') + ' style="width:24px;height:24px;accent-color:var(--green)"></label>' +
      '<a class="btn sec2 peq" href="#/contagens">Ver as contagens</a>';
  }
  function lojasHtml() {
    const ls = S.lojas(), us = S.usuarios().filter((u) => u.ativo !== false);
    const ativos = (n) => us.filter((u) => S.norm(u.loja || S.matriz().nome) === S.norm(n)).length;
    return '<h2 style="margin:14px 0 0;font-size:17px">Lojas</h2><p class="dica" style="margin:0">Cada pessoa é de uma loja, e cada transferência sai de uma loja para outra. A planilha da transferência mostra o CNPJ das duas.</p>' +
      '<div class="card" style="padding:4px 12px">' + ls.map((l, i) =>
        '<div class="loja-linha"><input id="lj-n-' + i + '" class="inp" maxlength="40" value="' + esc(l.nome) + '" aria-label="Nome da loja"><input id="lj-c-' + i + '" class="inp" inputmode="numeric" maxlength="18" value="' + esc(l.cnpj) + '" placeholder="CNPJ" aria-label="CNPJ de ' + esc(l.nome) + '">' +
        '<span class="loja-info">' + (l.matriz ? '<span class="pill r">● Matriz</span>' : (S.ehAdmin ? '<button class="lnk" data-a="matriz" data-i="' + i + '" style="padding:0;min-height:0">Tornar matriz</button>' : '')) + '<span class="dica">' + plural(ativos(l.nome), 'ativo', 'ativos') + '</span></span>' +
        '<button class="btn sec2 peq" style="width:auto;padding:0 14px" data-a="salvarLoja" data-i="' + i + '">Salvar</button></div>').join('') +
      '<div class="loja-linha"><input id="lj-n-novo" class="inp" maxlength="40" placeholder="Nova loja" aria-label="Nome da nova loja"><input id="lj-c-novo" class="inp" inputmode="numeric" maxlength="18" placeholder="CNPJ" aria-label="CNPJ da nova loja"><span class="loja-info"></span><button class="btn peq" style="width:auto;padding:0 14px" data-a="salvarLoja" data-i="-1">Adicionar</button></div></div>';
  }
  const acoesUnidades = {
    grpEtq: (el) => {
      const c = el.dataset.v, sem = S.config().semEtiqueta = (S.config().semEtiqueta || []).filter((x) => S.norm(x) !== S.norm(c));
      if (!el.checked) sem.push(c);
      S.salvarConfig(); toast(c + (el.checked ? ' faz etiqueta.' : ' não aparece mais para etiqueta.'));
    },
    salvarLoja: (b) => {
      const i = Number(b.dataset.i), k = i < 0 ? 'novo' : i;
      const r = S.salvarLoja(i, { nome: $('#lj-n-' + k).value, cnpj: $('#lj-c-' + k).value });
      if (!r.ok) { toast(r.erro); return; }
      toast(i < 0 ? 'Loja adicionada.' : 'Loja salva.'); atualizar();
    },
    matriz: (b) => { S.tornarMatriz(Number(b.dataset.i)); toast('Matriz alterada.'); atualizar(); },
    cdAtivo: (el) => { S.config().contagemDiaria = Object.assign({}, S.config().contagemDiaria || {}, { ativo: el.checked }); S.salvarConfig(); toast(el.checked ? 'Contagem do dia ligada.' : 'Contagem do dia desligada.'); }
  };

  // ---------- relatório diário por e-mail ----------
  // Quem recebe: membros da equipe marcados + outros e-mails. Cada pessoa recebe o seu próprio e-mail.
  const emailReal = (e) => !!e && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && !/@equipe\.etiquetas$/.test(e);
  function destinosEmail() {
    const r = S.config().relatorioEmail;
    return (r.configurado || r.destinatarios.length) ? r.destinatarios.slice() : [FirebaseSync.DONO];
  }
  function mudarDestinos(fn) {
    const r = S.config().relatorioEmail;
    const lista = fn(destinosEmail());
    r.destinatarios = lista.filter((e, i) => lista.indexOf(e) === i);
    r.configurado = true;
    S.salvarConfig(); atualizar();
  }
  function emailHtml() {
    if (!S.perfil) return '';
    const r = S.config().relatorioEmail, st = S.emailStatus;
    const dest = destinosEmail();
    const fmt = (iso) => { const d = new Date(iso); return S.fmtData(d) + ' às ' + S.fmtHora(d); };
    const vivo = st && st.verificadoEm && (Date.now() - Date.parse(st.verificadoEm)) < 2 * 3600e3;
    const situacao = !st || !st.verificadoEm
      ? '<div class="aviso warn">O envio automático ainda não foi instalado na conta Google. Enquanto isso, nada é enviado.</div>'
      : '<div class="aviso ' + (vivo ? 'ok' : 'warn') + '">' + (vivo ? 'Envio automático funcionando' : 'O envio automático não responde desde ' + fmt(st.verificadoEm)) +
        (st.ultimoEnvio ? '. Último relatório enviado em ' + fmt(st.ultimoEnvio) + (st.ultimosDestinos ? ' para ' + plural(st.ultimosDestinos, 'pessoa', 'pessoas') : '') + '.' : '. Nenhum relatório enviado ainda.') + (st.erro ? ' Último erro: ' + esc(st.erro) : '') + '</div>';
    const equipe = S.usuarios().filter((u) => u.ativo !== false && emailReal(u.email))
      .sort((a, b) => (b.dono ? 1 : 0) - (a.dono ? 1 : 0) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    const daEquipe = new Set(equipe.map((u) => u.email.toLowerCase()));
    const outros = dest.filter((e) => !daEquipe.has(e));
    const marcados = dest.length;
    const pedido = r.pedidoEnvio && (!st || !st.ultimoEnvio || st.ultimoEnvio < r.pedidoEnvio);
    return '<h2 style="margin:14px 0 0;font-size:17px">Relatório diário por e-mail</h2>' +
      '<p class="dica" style="margin:0">Todo dia, no horário escolhido, cada pessoa marcada recebe o seu próprio e-mail com o peso transformado, as porções, o rendimento por produto e o PDF do dia.</p>' + situacao +
      '<label class="card linha"><span class="tx"><span class="t1">Enviar todos os dias</span><span class="t2">' + (r.ativo ? 'Ligado' : 'Desligado') + '</span></span><input type="checkbox" data-a="emailAtivo" style="width:24px;height:24px;accent-color:var(--green)"' + (r.ativo ? ' checked' : '') + '></label>' +
      '<div class="campo"><label class="lbl" for="e-hora">Horário do envio</label><select id="e-hora" class="inp">' +
      [17, 18, 19, 20, 21, 22, 23].map((h) => '<option value="' + h + '"' + (r.hora === h ? ' selected' : '') + '>' + h + 'h</option>').join('') + '</select></div>' +
      '<div class="campo"><span class="lbl">Quem recebe da equipe <span class="dica" style="font-weight:400">· ' + plural(marcados, 'pessoa marcada', 'pessoas marcadas') + '</span></span>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
      equipe.map((u) => {
        const on = dest.includes(u.email.toLowerCase());
        return '<label class="card linha" style="padding:10px 14px"><span class="tx"><span class="t1">' + esc(u.nome || u.email) + '</span><span class="t2">' + esc(u.email) + ' · ' + (u.dono ? 'Dono' : u.papel === 'admin' ? 'Administrador' : 'Responsável') + '</span></span>' +
          '<input type="checkbox" data-a="emailPessoa" data-e="' + esc(u.email.toLowerCase()) + '" aria-label="Enviar para ' + esc(u.nome || u.email) + '" style="width:24px;height:24px;accent-color:var(--green)"' + (on ? ' checked' : '') + '></label>';
      }).join('') +
      (equipe.length <= 1 ? '<p class="dica" style="margin:0">Cadastre a equipe em "Equipe e acessos" para escolher quem recebe. Só aparece quem tem acesso ativo e e-mail de verdade.</p>' : '') +
      '</div></div>' +
      '<div class="campo"><span class="lbl">Outros e-mails <span class="dica" style="font-weight:400">(quem não usa o app, como a nutricionista)</span></span>' +
      (outros.length ? '<div class="chips">' + outros.map((e) => '<button class="chip" data-a="tirarEmail" data-e="' + esc(e) + '" aria-label="Remover ' + esc(e) + '">' + esc(e) + ' ✕</button>').join('') + '</div>' : '') +
      '<div style="display:flex;gap:8px"><input id="e-novo" class="inp" type="email" inputmode="email" placeholder="Ex.: nutricionista@gmail.com" aria-label="Novo e-mail"><button class="btn sec2 peq" style="width:auto;padding:0 16px;flex:none" data-a="addEmail">Adicionar</button></div></div>' +
      (marcados ? '' : '<div class="aviso warn">Ninguém marcado: o relatório não será enviado.</div>') +
      '<button class="btn sec2 peq" data-a="emailAgora"' + (pedido || !marcados ? ' disabled' : '') + '>' +
      (pedido ? 'Envio pedido · chega em até 15 min' : 'Enviar o relatório de hoje agora') + '</button>';
  }
  // Aviso semanal dos pedidos não entregues (e-mail pelo robô, mesma lista do relatório)
  function avisoPedidosHtml() {
    if (!S.perfil || !S.ehAdmin) return '';
    const a = S.config().avisoPedidos, st = S.pedidosAviso;
    const fmt = (iso) => { const d = new Date(iso); return S.fmtData(d) + ' às ' + S.fmtHora(d); };
    const pedido = a.pedidoEnvio && (!st || !st.ultimoEnvio || st.ultimoEnvio < a.pedidoEnvio);
    const nDest = destinosEmail().length;
    return '<h2 style="margin:14px 0 0;font-size:17px">Aviso de pedidos não entregues</h2>' +
      '<label class="card linha"><span class="tx"><span class="t1">E-mail semanal</span><span class="t2">Lista os pedidos da semana que não chegaram e os que chegaram com problema</span></span>' +
      '<input type="checkbox" data-a="avPedAtivo" aria-label="Aviso semanal de pedidos" style="width:24px;height:24px;accent-color:var(--green)"' + (a.ativo ? ' checked' : '') + '></label>' +
      (a.ativo ? '<div class="grid2"><div class="campo"><label class="lbl" for="av-dia">Dia</label><select id="av-dia" class="inp" data-avp="dia">' + DIAS_SEM.map((d, i) => '<option value="' + i + '"' + (Number(a.dia) === i ? ' selected' : '') + '>' + d + '</option>').join('') + '</select></div>' +
        '<div class="campo"><label class="lbl" for="av-hora">A partir de</label><select id="av-hora" class="inp" data-avp="hora">' + Array.from({ length: 17 }, (_, i) => i + 6).map((h) => '<option value="' + h + '"' + (Number(a.hora) === h ? ' selected' : '') + '>' + h + 'h</option>').join('') + '</select></div></div>' : '') +
      '<p class="dica" style="margin:0">Vai para as mesmas ' + plural(nDest, 'pessoa', 'pessoas') + ' do relatório por e-mail (lista acima).' +
      (st && st.ultimoEnvio ? ' Último aviso: ' + fmt(st.ultimoEnvio) + (st.pendentes != null ? ' · ' + plural(st.pendentes, 'pendente', 'pendentes') : '') + '.' : '') + (st && st.erro ? ' Último erro: ' + esc(st.erro) : '') + '</p>' +
      '<button class="btn sec2 peq" data-a="avPedAgora"' + (pedido || !nDest ? ' disabled' : '') + '>' + (pedido ? 'Envio pedido · chega em até 15 min' : 'Enviar o aviso agora') + '</button>';
  }
  const acoesAvisoPed = {
    avPedAtivo: () => { const a = S.config().avisoPedidos; a.ativo = !a.ativo; S.salvarConfig(); atualizar(); },
    avPedAgora: () => { S.config().avisoPedidos.pedidoEnvio = new Date().toISOString(); S.salvarConfig(); atualizar(); toast('Pedido feito. O e-mail chega em até 15 minutos.'); }
  };
  const acoesEmail = {
    emailAtivo: () => { const r = S.config().relatorioEmail; r.ativo = !r.ativo; S.salvarConfig(); atualizar(); },
    emailPessoa: (b) => { const e = b.dataset.e; mudarDestinos((l) => l.includes(e) ? l.filter((x) => x !== e) : l.concat(e)); },
    addEmail: () => {
      const v = ($('#e-novo').value || '').trim().toLowerCase();
      if (!emailReal(v)) { toast('Digite um e-mail válido.'); return; }
      mudarDestinos((l) => l.concat(v)); toast('E-mail adicionado.');
    },
    tirarEmail: (b) => { const e = b.dataset.e; mudarDestinos((l) => l.filter((x) => x !== e)); },
    emailAgora: () => { S.config().relatorioEmail.pedidoEnvio = new Date().toISOString(); S.salvarConfig(); atualizar(); toast('Pedido feito. O e-mail chega em até 15 minutos.'); }
  };

  function ajustesResponsavel() {
    const html = '<header class="hdr"><h1>Ajustes</h1></header><div class="sec">' + contaHtml() + permLinkHtml() + modeloImpHtml() + impressoraBtHtml() + impressoraPcHtml() +
      '<p class="dica" style="margin:0">Produtos, ajustes e equipe são cuidados pelos administradores.</p>' +
      '<details class="card" style="padding:12px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">Como imprimir na impressora térmica</summary><ol style="margin:10px 0 0;padding-left:20px;line-height:1.5;font-size:14px">' +
      '<li>Toque em <b>Imprimir</b> e escolha <b>Enviar PDF para o app da impressora</b>.</li><li>Escolha o app da sua impressora e imprima.</li><li>Volte aqui e confirme quantas etiquetas saíram.</li></ol></details></div>';
    return { html, acoes: Object.assign({}, acoesConta, acoesImpressora) };
  }

  // ================= AJUSTES =================
  // ===== Permissões do aparelho (câmera, Bluetooth, armazenamento…) — pensado para o iPhone =====
  const ehIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const permLinkHtml = () => '<a class="card linha" href="#/permissoes" style="text-decoration:none;color:inherit"><span class="tx"><span class="t1">🔐 Permissões do aparelho</span><span class="t2">Câmera, Bluetooth, armazenamento e tela de início</span></span><span aria-hidden="true">›</span></a>';
  async function estadoPerm(nome) { try { if (!navigator.permissions || !navigator.permissions.query) return ''; return (await navigator.permissions.query({ name: nome })).state; } catch (e) { return ''; } }
  async function itensPermissoes() {
    const ios = ehIphone(), instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    const temCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), cam = temCam ? (await estadoPerm('camera')) || (ui.camOk ? 'granted' : '') : '';
    let pers = ''; try { pers = navigator.storage && navigator.storage.persisted ? ((await navigator.storage.persisted()) ? 'granted' : 'prompt') : ''; } catch (e) { /* ok */ }
    const btApk = temBt(), btWeb = webBt();
    return [
      { id: 'cam', ic: '📷', nome: 'Câmera', uso: 'Escanear nota fiscal e boleto, fotos do romaneio' + ('BarcodeDetector' in window ? ' e ler códigos de barras/QR' : ''),
        st: !temCam ? 'nao' : cam === 'granted' ? 'ok' : (cam === 'denied' || ui.camNegada) ? 'negado' : 'pedir', botao: 'Permitir câmera',
        negado: ios ? 'No iPhone: abra <b>Ajustes</b> › <b>Apps</b> › <b>Safari</b> › <b>Câmera</b> e escolha <b>Permitir</b>. Ou, no Safari, toque em <b>aA</b> na barra de endereço › <b>Ajustes do Site</b> › <b>Câmera</b> › <b>Permitir</b>. Depois volte aqui.' : 'Toque no cadeado ao lado do endereço › <b>Permissões</b> › <b>Câmera</b> › <b>Permitir</b>.',
        nao: 'Este navegador não dá acesso à câmera. Abra o app no Safari (iPhone) ou no Chrome.' },
      { id: 'cod', ic: '▦', nome: 'Ler código de barras pela câmera', uso: 'Bipar etiquetas e insumos',
        st: 'BarcodeDetector' in window ? (cam === 'granted' ? 'ok' : 'info') : 'nao',
        nao: ios ? 'O Safari do iPhone ainda não lê códigos de barras pela câmera. No iPhone, digite o código ou use um leitor de código Bluetooth (funciona como teclado, sem permissão). A conferência 1 a 1 sem bipar funciona normal.' : 'Este navegador não lê códigos pela câmera: digite o código ou use um leitor USB/Bluetooth.',
        info: 'Funciona depois que a câmera for permitida.' },
      { id: 'bt', ic: '🖨', nome: 'Bluetooth (impressora NIIMBOT)', uso: 'Imprimir etiquetas direto na impressora',
        st: btApk || btWeb ? 'ok' : 'nao',
        okTx: btApk ? 'O app Android usa o Bluetooth do celular: escolha a impressora em Ajustes.' : 'Este navegador tem Bluetooth: na hora de imprimir, escolha "Bluetooth direto na NIIMBOT" e permita o aparelho.',
        nao: ios ? 'A Apple não deixa sites usarem o Bluetooth no Safari nem no Chrome do iPhone, e não existe botão para liberar. Para imprimir pelo iPhone: use <b>Enviar PDF para o app da impressora</b> (app NIIMBOT), ou abra este app no navegador <b>Bluefy</b> (grátis na App Store), que tem Bluetooth.' : 'Este navegador não tem Bluetooth. Use o Chrome ou o app Android.' },
      { id: 'arm', ic: '💾', nome: 'Guardar dados no aparelho', uso: 'Mantém o que ainda não subiu (sem internet) e não deixa o aparelho apagar',
        st: pers === 'granted' ? 'ok' : pers ? 'pedir' : 'info', botao: 'Permitir guardar',
        negado: ios && !instalado ? 'No iPhone, o mais seguro é instalar o app na tela de início (abaixo): assim o iPhone não apaga os dados.' : 'O aparelho decide sozinho. Mantenha o app instalado e com internet de vez em quando.',
        info: 'Este navegador guarda sozinho.' },
      { id: 'tela', ic: '📲', nome: 'App na tela de início', uso: 'Abre em tela cheia, como um app, e guarda melhor os dados',
        st: instalado ? 'ok' : 'pedir', botao: ios ? '' : (window.__pwa && window.__pwa.podeInstalar() ? 'Instalar' : ''),
        negado: ios ? 'No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta) › <b>Adicionar à Tela de Início</b> › <b>Adicionar</b>. Depois abra pelo ícone da Matuta.' : 'No menu do navegador, toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.' },
      { id: 'comp', ic: '↗', nome: 'Compartilhar (WhatsApp)', uso: 'Mandar PDF de pedidos e cotações', st: navigator.share ? 'ok' : 'info', info: 'Aqui o PDF é baixado e você envia pelo WhatsApp.' }
    ];
  }
  VIEWS.permissoes = () => {
    try { localStorage.setItem('permVista', '1'); } catch (e) { /* ok */ }
    const html = '<header class="hdr"><h1><span class="sup">' + (ehIphone() ? 'iPhone' : 'Este aparelho') + '</span>Permissões</h1></header><div class="sec"><p class="dica" style="margin:0">Libere o que o app usa. O que o aparelho não permite está explicado com o jeito de contornar.</p><div id="perm-lista"><div class="card">Verificando…</div></div>' +
      '<button class="btn sec2" data-a="permRever">Verificar de novo</button></div>';
    const desenhar = async () => {
      const box = $('#perm-lista'); if (!box) return;
      const it = await itensPermissoes(); ui.permItens = it;
      const selo = { ok: ['✓ Liberado', '#1E7A3E'], pedir: ['Falta liberar', '#B26A00'], negado: ['Bloqueado', '#B3261E'], nao: ['Não disponível aqui', '#6B6B6B'], info: ['Ok', '#6B6B6B'] };
      box.innerHTML = it.map((x) => { const [t, c] = selo[x.st];
        const extra = x.st === 'ok' ? (x.okTx || '') : x.st === 'nao' ? x.nao : x.st === 'negado' ? x.negado : x.st === 'info' ? (x.info || '') : (x.negado && !x.botao ? x.negado : '');
        return '<div class="card" style="padding:12px 14px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:22px;width:28px;text-align:center" aria-hidden="true">' + x.ic + '</span><span style="flex:1"><b>' + esc(x.nome) + '</b><br><span class="dica" style="margin:0">' + esc(x.uso) + '</span></span><span style="font-size:13px;font-weight:600;color:' + c + ';white-space:nowrap">' + t + '</span></div>' +
          (extra ? '<p class="dica" style="margin:0">' + extra + '</p>' : '') +
          (x.st === 'pedir' && x.botao ? '<button class="btn peq" data-a="permPedir" data-v="' + x.id + '">' + esc(x.botao) + '</button>' : '') + '</div>'; }).join('');
    };
    setTimeout(desenhar, 0);
    return { html, acoes: {
      permRever: () => desenhar(),
      permPedir: async (b) => {
        const id = b.dataset.v;
        try {
          if (id === 'cam') { const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); st.getTracks().forEach((t) => t.stop()); ui.camOk = true; toast('Câmera liberada.'); }
          else if (id === 'arm') { const ok = await navigator.storage.persist(); toast(ok ? 'Pronto: os dados ficam guardados.' : 'O aparelho não deixou agora.'); }
          else if (id === 'tela' && window.__pwa) await window.__pwa.instalar();
        } catch (e) { toast(id === 'cam' ? 'A câmera foi bloqueada. Veja como liberar abaixo.' : 'Não deu: ' + (e.message || e)); if (id === 'cam') { ui.camNegada = true; } }
        await desenhar();
      }
    } };
  };
  VIEWS.ajustes = () => {
    if (S.perfil && !S.ehAdmin) return ajustesResponsavel();
    const cfg = S.config(), a = cfg.ajustes;
    const bk = cfg.ultimoBackup ? S.fmtData(new Date(cfg.ultimoBackup)) + ' ' + S.fmtHora(new Date(cfg.ultimoBackup)) : 'nunca';
    const ondeDados = S.modo === 'nuvem'
      ? 'Os dados ficam guardados online e são os mesmos em todos os celulares conectados.'
      : 'Os dados ficam guardados só neste celular. Faça backup com frequência e guarde o arquivo no Drive ou no WhatsApp.';
    let html = '<header class="hdr"><h1>Ajustes</h1></header><div class="sec">' +
      '<h2 style="margin:6px 0 0;font-size:17px">Estabelecimento</h2><p class="dica" style="margin:0">Sai no rodapé das etiquetas a partir de 60×40 e no relatório.</p>' +
      '<div class="campo"><label class="lbl" for="a-nome">Nome</label><input id="a-nome" class="inp" value="' + esc(a.nome) + '" maxlength="40" placeholder="Ex.: Restaurante Sabor da Casa"></div>' +
      '<div class="campo"><label class="lbl" for="a-cnpj">CNPJ</label><input id="a-cnpj" class="inp" inputmode="numeric" value="' + esc(a.cnpj) + '" placeholder="00.000.000/0000-00"><div class="msg-erro" id="cnpj-err" hidden>CNPJ precisa ter 14 números.</div></div>' +
      (S.perfil ? '<h2 style="margin:14px 0 0;font-size:17px">Equipe e acessos</h2><a class="card linha" href="#/equipe" style="text-decoration:none;color:inherit"><span class="tx"><span class="t1">Cadastrar e gerenciar a equipe</span><span class="t2">' + plural(S.usuarios().filter((u) => u.ativo !== false).length, 'pessoa ativa', 'pessoas ativas') + ' · administradores e responsáveis</span></span>' + I.seta + '</a>' : ('<h2 style="margin:14px 0 0;font-size:17px">Responsáveis</h2><div class="chips">' +
      (a.responsaveis.length ? a.responsaveis.map((r, i) => '<button class="chip" data-a="tirarResp" data-i="' + i + '" aria-label="Remover ' + esc(r) + '">' + esc(r) + ' ✕</button>').join('') : '<span class="dica">Ninguém cadastrado. Os nomes usados nas etiquetas entram aqui sozinhos.</span>') +
      '</div><div style="display:flex;gap:8px"><input id="a-resp" class="inp" placeholder="Nome" maxlength="30" aria-label="Nome do responsável"><button class="btn sec2 peq" style="width:auto;padding:0 16px;flex:none" data-a="addResp">Adicionar</button></div>')) +
      permLinkHtml() + modeloImpHtml() + impressoraBtHtml() + impressoraPcHtml() +
      '<h2 style="margin:14px 0 0;font-size:17px">Impressão</h2>' +
      '<div class="campo"><span class="lbl">Tamanho padrão da etiqueta (mm)</span>' + tamanhosHtml('tamPad', a.tamanhoPadrao) + '</div>' +
      '<div class="campo"><span class="lbl">Outro tamanho (largura × altura, em mm)</span><div style="display:flex;gap:8px;align-items:center"><input id="tx-w" class="inp" inputmode="numeric" placeholder="Largura" aria-label="Largura em mm" style="flex:1;min-width:0"><span>×</span><input id="tx-h" class="inp" inputmode="numeric" placeholder="Altura" aria-label="Altura em mm" style="flex:1;min-width:0"><button class="btn sec2 peq" style="width:auto;padding:0 16px;flex:none" data-a="addTam">Adicionar</button></div>' +
      (a.tamanhosExtra.length ? '<div class="chips" style="margin-top:6px">' + a.tamanhosExtra.map((e, i) => '<button class="chip" data-a="tirarTam" data-i="' + i + '" aria-label="Remover ' + e.w + '×' + e.h + '">' + e.w + '×' + e.h + ' ✕</button>').join('') + '</div>' : '') + '</div>' +
      '<div class="campo"><label class="lbl" for="a-imp">Nome da impressora (para lembrar)</label><input id="a-imp" class="inp" value="' + esc(a.impressora) + '" maxlength="40" placeholder="Ex.: Térmica da cozinha"></div>' +
      '<details class="card" style="padding:12px 14px"><summary style="font-weight:600;cursor:pointer;min-height:28px">Como imprimir na impressora térmica</summary><ol style="margin:10px 0 0;padding-left:20px;line-height:1.5;font-size:14px">' +
      '<li>Instale no celular o app da sua impressora de etiquetas (o do fabricante) e pareie a impressora pelo Bluetooth.</li>' +
      '<li>No app da impressora, escolha o mesmo tamanho de etiqueta que você usa aqui.</li>' +
      '<li>Aqui, toque em <b>Imprimir</b> (ou <b>Gerar PDF</b>). O PDF já sai com uma etiqueta por página, no tamanho certo.</li>' +
      '<li>Abra o PDF e use <b>Compartilhar › app da impressora</b> ou <b>Imprimir</b>. Confira a primeira etiqueta; se sair cortada, ajuste o papel no app da impressora.</li>' +
      '<li>Volte aqui e confirme quantas saíram: só então a produção entra no relatório.</li></ol></details>' +
      '<h2 style="margin:14px 0 0;font-size:17px">Temperaturas na etiqueta</h2>' +
      ['r', 'c', 'a'].map((k) => '<div class="campo"><label class="lbl" for="a-t' + k + '">' + S.CONS[k].nome + '</label><input id="a-t' + k + '" class="inp" value="' + esc(a.temp[k]) + '" maxlength="30"></div>').join('') +
      atualizacaoHtml() + contaHtml() + gruposEtiquetaHtml() + emailHtml() + avisoPedidosHtml() + lojasHtml() + contagemAjustesHtml() + nfeAjustesHtml() + saiposHtml() +
      '<h2 style="margin:14px 0 0;font-size:17px">Dados e cópia de segurança</h2><p class="dica" style="margin:0">' + ondeDados + ' Último backup: <b>' + bk + '</b>.</p>' +
      '<div class="campo"><span class="lbl">Lembrete para salvar o backup fora do celular</span><div class="seg" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="Lembrete de backup">' +
      [['diario', 'Todo dia'], ['semanal', 'Toda semana'], ['off', 'Desligado']].map(([k, t]) => '<button data-a="lembrete" data-v="' + k + '" aria-pressed="' + ((a.lembreteBackup || 'semanal') === k) + '">' + t + '</button>').join('') + '</div>' +
      '<span class="dica" style="margin-top:6px">Quando chegar a hora, a tela inicial mostra o botão "Salvar agora", que abre o compartilhar para guardar no Drive ou no WhatsApp.</span></div>' +
      '<div class="grid2"><button class="btn peq" data-a="backup">' + I.pdf + 'Fazer backup</button><label class="btn sec2 peq" style="cursor:pointer">Restaurar<input id="a-rest" type="file" accept=".json,application/json" style="display:none"></label></div>' +
      (S.modo === 'local' && AutoBackup.disponivel()
        ? '<h2 style="margin:14px 0 0;font-size:17px">Cópias automáticas</h2><p class="dica" style="margin:0">O app guarda sozinho uma cópia por dia neste celular (últimos 14 dias). Serve para voltar atrás se algo for apagado sem querer. Se o celular quebrar ou for perdido, só o backup salvo fora dele recupera os dados.</p><div class="lst" id="copias"><p class="dica" style="margin:0">Carregando…</p></div>'
        : '') +
      '<p class="dica" style="text-align:center;margin:12px 0 0">' + plural(S.produtos().length, 'produto', 'produtos') + ' · ' + plural(S.totalLancamentos, 'lançamento carregado', 'lançamentos carregados') + '</p></div>';
    const salvarCampos = () => {
      a.nome = $('#a-nome').value.trim(); a.impressora = $('#a-imp').value.trim();
      ['r', 'c', 'a'].forEach((k) => { const v = $('#a-t' + k).value.trim(); if (v) a.temp[k] = v; });
      const dig = $('#a-cnpj').value.replace(/\D/g, '');
      if (!dig) { a.cnpj = ''; $('#cnpj-err').hidden = true; }
      else if (dig.length === 14) { a.cnpj = dig.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5'); $('#cnpj-err').hidden = true; }
      else $('#cnpj-err').hidden = false;
      S.salvarConfig();
    };
    return {
      html,
      depois: () => { if (S.modo === 'local') mostrarCopias(); },
      acoes: {
        change: (el) => {
          if (el.id === 'bt-girar') { BtPrinter.salvar({ girar: Number(el.value) || 0 }); toast('Impressora Bluetooth: ajuste salvo.'); atualizar(); return; }
          if (el.id === 'pc-girar') { pcSalvar({ girar: Number(el.value) || 0 }); toast(Number(el.value) ? 'A etiqueta vai sair girada para a impressora em pé.' : 'A etiqueta sai deitada.'); atualizar(); return; }
          if (el.dataset.avp) { S.config().avisoPedidos[el.dataset.avp] = Number(el.value); S.salvarConfig(); toast('Aviso de pedidos: ajuste salvo.'); return; }
          if (el.dataset.nfc) { const c = S.config().nfe; c[el.dataset.nfc] = el.value.trim(); S.salvarConfig(); toast('Nota fiscal: ajuste salvo.'); return; }
          if (el.id === 'a-rest' && el.files && el.files[0]) {
            const fr = new FileReader();
            fr.onload = async () => {
              toast('Restaurando…');
              const res = await S.importar(String(fr.result), (f, t) => { if (f % 10 === 0) toast('Restaurando… ' + Math.round(f / t * 100) + '%'); });
              if (!res.ok) { toast(res.erro); return; }
              toast('Backup restaurado: ' + res.produtos + ' produtos e ' + res.lancamentos + ' lançamentos.'); atualizar();
            };
            fr.readAsText(el.files[0]);
            return;
          }
          if (el.id === 'sp-fator') { S.config().saipos.fator = Number(el.value); S.salvarConfig(); toast('Salvo.'); return; }
          if (el.id && el.id.startsWith('sp-')) {
            const id = el.id.slice(3), v = el.value.trim();
            if (v) S.config().saipos.lojas[id] = v; else delete S.config().saipos.lojas[id];
            if (v && !S.lojaPorNome(v)) S.salvarLoja(-1, { nome: v, cnpj: '' });
            S.salvarConfig(); toast('Salvo.'); atualizar(); return;
          }
          if (el.id === 'e-hora') { S.config().relatorioEmail.hora = Number(el.value); S.salvarConfig(); toast('Horário salvo: ' + el.value + 'h.'); return; }
          if (el.id === 'a-cnpj') { salvarCampos(); if ($('#cnpj-err').hidden) { $('#a-cnpj').value = a.cnpj; toast('Salvo.'); } return; }
          if (el.id && el.id.startsWith('a-') && el.id !== 'a-resp') { salvarCampos(); toast('Salvo.'); }
          if (el.id === 'e-novo') return;
        },
        addResp: () => { const v = $('#a-resp').value.trim(); if (!v) return; if (!a.responsaveis.includes(v)) a.responsaveis.push(v); S.salvarConfig(); atualizar(); },
        tirarResp: (b) => { a.responsaveis.splice(Number(b.dataset.i), 1); S.salvarConfig(); atualizar(); },
        tamPad: (b) => { a.tamanhoPadrao = b.dataset.v; S.salvarConfig(); atualizar(); },
        addTam: () => {
          const w = Math.round(S.num($('#tx-w').value)), h = Math.round(S.num($('#tx-h').value));
          if (!(w >= 20 && w <= 150 && h >= 15 && h <= 200)) { toast('Use de 20 a 150 mm de largura e de 15 a 200 mm de altura.'); return; }
          if (S.TAMANHOS.some((x) => x.w === w && x.h === h)) { toast(w + '×' + h + ' já está na lista.'); return; }
          a.tamanhosExtra.push({ w, h }); S.syncTamanhos(a.tamanhosExtra); a.tamanhoPadrao = w + 'x' + h; S.salvarConfig(); toast('Tamanho ' + w + '×' + h + ' adicionado e escolhido como padrão.'); atualizar();
        },
        tirarTam: (b) => {
          const e = a.tamanhosExtra.splice(Number(b.dataset.i), 1)[0]; S.syncTamanhos(a.tamanhosExtra);
          if (e && a.tamanhoPadrao === e.w + 'x' + e.h) a.tamanhoPadrao = '60x40';
          S.salvarConfig(); atualizar();
        },
        backup: (b) => fazerBackup(b),
        verAtualizacao: (b) => verificarAtualizacao(b, true),
        ...acoesConta,
        ...acoesImpressora,
        ...acoesEmail,
        ...acoesUnidades,
        ...acoesNfeAjustes,
        ...acoesAvisoPed,
        lembrete: (b) => { a.lembreteBackup = b.dataset.v; S.salvarConfig(); atualizar(); },
        restCopia: (b) => {
          const dia = b.dataset.v;
          modal('<h3>Voltar para a cópia de ' + esc(dia === S.diaKey(new Date()) ? 'hoje' : S.fmtData(S.deKey(dia))) + '?</h3><p>Os produtos e lançamentos voltam a ficar como estavam nessa cópia. O que foi feito depois dela some, mas o estado de agora fica guardado como a cópia de hoje.</p>' +
            '<button class="btn" data-m="sim">Voltar para esta cópia</button><button class="btn sec2" data-m="nao">Cancelar</button>', {
            nao: fecharModal,
            sim: async () => { fecharModal(); const r = await AutoBackup.restaurar(dia); toast(r.ok ? 'Pronto: ' + r.produtos + ' produtos e ' + r.lancamentos + ' lançamentos.' : r.erro); atualizar(); }
          });
        }
      }
    };
  };

  // ---------- início ----------
  let downloads = null;
  window.addEventListener('resize', () => { if (rota().nome === 'imprimir') atualizar(); });
  let ultimaNfeSig = '';
  // NCM dos produtos que faltavam na NF-e de transferência (08/12/2026); só preenche se o produto ainda não tem NCM
  const NCM_PADRAO = { 'bisnaga de catupiry': '04061090', 'bisnaga de cream cheese': '04061090', 'bisnaga de chocolate forneavel': '18069000', 'milho verde': '20058000',
    'caixa de leite': '04012010', 'fuba mimoso': '11022000', 'touca descartavel': '65050090', 'agua sanitaria': '28289011', 'gergelim branco': '12074090', 'gergelim': '12074090', 'alcool': '22072019', 'alcool 70': '22072019', 'alcool 70%': '22072019' };
  function preencherNcmPadrao() {
    if (!S.ehAdmin || S.modo !== 'nuvem') return;
    const sem = (t) => S.norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    S.produtos().forEach((p) => { const n = NCM_PADRAO[sem(p.nome)]; if (n && !((p.fiscal || {}).ncm)) S.salvarFiscalProduto(p.id, { ncm: n }); });
    // o resto: NCM sugerido pelo nome e custo da Saipos/produção, só onde está faltando (uma vez por versão do dicionário)
    try { if (localStorage.getItem('fiscalAuto') !== 'v2') { preencherFiscalAuto(); localStorage.setItem('fiscalAuto', 'v2'); } } catch (e) { preencherFiscalAuto(); }
  }
  S.aoMudar((motivo) => {
    if (motivo === 'carregado') { carregado = true; render(); setTimeout(preencherNcmPadrao, 6000); return; }
    if (!carregado) return;
    const v = rota().nome;
    if (['inicio', 'produtos', 'relatorio', 'ajustes'].includes(v) || motivo === 'erro') { atualizar(); return; }
    // estoque/inventário: mostra o que outros aparelhos lançaram, mas não enquanto a pessoa digita
    if ((v === 'estoque' || v === 'inventario' || v === 'nfe') && !document.querySelector('.modal-fundo') && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) { atualizar(); return; }
    // tela da transferência: atualiza sozinha quando o robô responde sobre a nota fiscal
    if (v === 'transf' && rota().arg) {
      const t = S.transferencia(rota().arg), sig = t && t.nfe ? t.nfe.status + '|' + (t.nfe.atualizadoEm || '') + '|' + (t.nfe.mensagem || '') : '';
      if (sig !== ultimaNfeSig) { ultimaNfeSig = sig; atualizar(); }
    }
  });
  render();
  (async () => {
    try { if (document.fonts) document.fonts.load('700 16px "DM Sans"').then(() => { if (carregado && rota().nome === 'imprimir') atualizar(); }).catch(() => {}); } catch (e) { /* usa a fonte do sistema */ }
    try { if (window.claude && typeof window.claude.use === 'function') downloads = await window.claude.use('downloads'); } catch (e) { downloads = null; }
    if (typeof FirebaseSync !== 'undefined' && !(window.claude && window.claude.use)) {
      const r = await FirebaseSync.conectar();
      if (r) { S.definirPerfil(r.perfil); await S.iniciar(r.db, { aceitaCache: true, usuarios: true }); return; }
    }
    await S.iniciar();
  })();
  window.__app = { S, render, atualizar: () => { if (carregado) atualizar(); }, get rascunho() { return rascunho; } };
})();
