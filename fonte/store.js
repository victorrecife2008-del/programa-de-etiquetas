// Dados + regras de negócio. Dois modos:
//  - nuvem: banco da página (compartilhado entre os celulares da equipe)
//  - local: navegador deste aparelho (quando o banco não está disponível)
const Store = (() => {
  const KEY = 'etiquetas-producao.v1';
  const KEY_PREF = 'etiquetas-producao.pref';
  const CONS = {
    r: { nome: 'Resfriado', curto: 'RESFRIADO' },
    c: { nome: 'Congelado', curto: 'CONGELADO' },
    a: { nome: 'Ambiente', curto: 'AMBIENTE' }
  };
  const UNIDADES = ['kg', 'L', 'un', 'porç.'];   // 'un' e 'porç.' só em lançamentos antigos
  const UNIDADES_PESO = ['kg', 'L'];
  const ALERGENICOS = ['Glúten', 'Leite', 'Ovo', 'Soja', 'Amendoim', 'Castanhas', 'Peixe', 'Crustáceos'];
  // Tamanhos de etiqueta (mm). Os personalizados (Ajustes) entram no fim desta mesma lista.
  const TAMANHOS_BASE = [
    [40, 25], [40, 30], [50, 25], [50, 30], [60, 30], [60, 40], [80, 40], [80, 50], [100, 50], [100, 74], [100, 100], [100, 150]
  ].map(([w, h]) => ({ k: w + 'x' + h, w, h }));
  const TAMANHOS = TAMANHOS_BASE.slice();
  function syncTamanhos(extras) {
    const lista = TAMANHOS_BASE.slice();
    (extras || []).forEach((e) => { const w = Math.round(Number(e.w)), h = Math.round(Number(e.h)); if (w >= 20 && h >= 15 && w <= 150 && h <= 200 && !lista.some((x) => x.w === w && x.h === h)) lista.push({ k: w + 'x' + h, w, h, extra: true }); });
    TAMANHOS.splice(0, TAMANHOS.length, ...lista);
  }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const p2 = (n) => String(n).padStart(2, '0');
  let cnpjCompletado = false;
  const LOJAS_PADRAO = [
    { nome: 'Boa Viagem', cnpj: '26.135.660/0001-73', matriz: true },
    { nome: 'Casa Forte', cnpj: '26.135.660/0004-16', matriz: false },
    { nome: 'Caxangá', cnpj: '26.135.660/0003-35', matriz: false },
    { nome: 'Olinda', cnpj: '26.135.660/0005-05', matriz: false },
    { nome: 'Piedade', cnpj: '26.135.660/0002-54', matriz: false }
  ];
  const diaKey = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const fmtData = (d, curta) => p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + (curta ? String(d.getFullYear()).slice(2) : d.getFullYear());
  const fmtHora = (d) => p2(d.getHours()) + ':' + p2(d.getMinutes());
  const addDias = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
  const deKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const num = (v) => {
    if (typeof v === 'number') return v;
    let s = String(v || '').trim();
    s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
    const n = Number(s);
    return s !== '' && Number.isFinite(n) ? n : NaN;
  };
  const fmtNum = (n) => (Math.round(n * 1000) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 3 });

  // Nota fiscal de transferência (Focus NFe). Os códigos fiscais são o ponto de partida: o contador confirma.
  function nfePadrao() {
    return { ambiente: 'homologacao', natureza: 'Transferência de mercadoria', cfopProducao: '5151', cfopInsumo: '5152',
      regime: '1', icmsCst: '400', icmsOrigem: '0', pisCst: '49', cofinsCst: '49', ibsCst: '410', ibsClass: '410002', infoCompl: '', serie: '' };
  }
  function configPadrao() {
    return {
      ajustes: {
        nome: '', cnpj: '', responsaveis: [], tamanhoPadrao: '60x40', tamanhosExtra: [], impressora: '', lembreteBackup: 'semanal',
        temp: { r: '0 °C a 4 °C', c: '−18 °C ou menos', a: 'Temperatura ambiente' }
      },
      categorias: ['Carnes', 'Guarnições', 'Molhos', 'Sobremesas'],
      exemplo: false,
      ultimoBackup: null,
      relatorioEmail: { ativo: true, destinatarios: [], hora: 22, pedidoEnvio: null },
      avisoPedidos: { ativo: true, dia: 5, hora: 16, pedidoEnvio: null },
      unidades: LOJAS_PADRAO.map((l) => l.nome),
      lojas: LOJAS_PADRAO.map((l) => Object.assign({}, l)),
      saipos: { lojas: {}, fator: 1 },
      nfe: nfePadrao()
    };
  }
  function normConfig(c) {
    const base = configPadrao();
    const out = Object.assign(base, c || {});
    out.ajustes = Object.assign(configPadrao().ajustes, (c || {}).ajustes || {});
    out.ajustes.temp = Object.assign(configPadrao().ajustes.temp, ((c || {}).ajustes || {}).temp || {});
    if (!Array.isArray(out.ajustes.responsaveis)) out.ajustes.responsaveis = [];
    if (!Array.isArray(out.categorias)) out.categorias = configPadrao().categorias;
    out.relatorioEmail = Object.assign(configPadrao().relatorioEmail, (c || {}).relatorioEmail || {});
    if (!Array.isArray(out.relatorioEmail.destinatarios)) out.relatorioEmail.destinatarios = [];
    out.avisoPedidos = Object.assign(configPadrao().avisoPedidos, (c || {}).avisoPedidos || {});
    if (!Array.isArray(out.unidades)) out.unidades = [];
    // classificações que NÃO aparecem para fazer etiqueta (o administrador escolhe)
    if (!Array.isArray(out.semEtiqueta)) out.semEtiqueta = ['A classificar', 'Descartáveis', 'Limpeza'];
    // Lojas (nome, CNPJ, matriz). As antigas "unidades" viram lojas; sem nada cadastrado, começa com as lojas da empresa.
    if (!Array.isArray(out.lojas)) {
      out.lojas = LOJAS_PADRAO.map((l) => Object.assign({}, l));
      out.unidades.forEach((n) => { if (!out.lojas.some((l) => norm(l.nome) === norm(n))) out.lojas.push({ nome: n, cnpj: '', matriz: false }); });
    }
    out.lojas = out.lojas.filter((l) => l && l.nome);
    // lojas da empresa sem CNPJ: completa com o CNPJ conhecido (o app grava de volta na primeira carga)
    out.lojas.forEach((l) => {
      const pad = LOJAS_PADRAO.find((x) => norm(x.nome) === norm(l.nome));
      if (pad && !String(l.cnpj || '').replace(/\D/g, '')) { l.cnpj = pad.cnpj; cnpjCompletado = true; }
    });
    if (out.lojas.length && !out.lojas.some((l) => l.matriz)) out.lojas[0].matriz = true;
    out.unidades = out.lojas.map((l) => l.nome);
    if (!Array.isArray(out.ajustes.tamanhosExtra)) out.ajustes.tamanhosExtra = [];
    syncTamanhos(out.ajustes.tamanhosExtra);
    if (!TAMANHOS.some((x) => x.k === out.ajustes.tamanhoPadrao)) out.ajustes.tamanhoPadrao = '60x40';
    out.nfe = Object.assign(nfePadrao(), (c || {}).nfe || {});
    out.saipos = Object.assign({ lojas: {}, fator: 1 }, (c || {}).saipos || {});
    if (!out.saipos.lojas || typeof out.saipos.lojas !== 'object') out.saipos.lojas = {};
    return out;
  }
  function produtosExemplo() {
    const p = (nome, categoria, r, c, a, alerg, mais) => ({ id: uid(), nome, categoria, dias: { r, c, a }, alergenicos: alerg || [], maisUsados: !!mais, arquivado: false });
    return [
      p('Frango desfiado', 'Carnes', 3, 30, 0, [], true), p('Feijão cozido', 'Guarnições', 3, 30, 0, [], true),
      p('Molho de tomate', 'Molhos', 5, 60, 0, [], true), p('Farofa pronta', 'Guarnições', 0, 0, 7, ['Glúten'], true),
      p('Arroz branco', 'Guarnições', 3, 30, 0, []), p('Molho branco', 'Molhos', 3, 0, 0, ['Leite', 'Glúten']),
      p('Carne moída refogada', 'Carnes', 3, 30, 0, []), p('Pudim', 'Sobremesas', 3, 0, 0, ['Leite', 'Ovo'])
    ];
  }

  // ---------- estado em memória ----------
  const mem = { config: configPadrao(), produtos: [], lanc: new Map(), transf: new Map(), estoque: new Map(), req: new Map(), pedidos: new Map(), anexos: new Map(), diasCarregados: new Set(), usuarios: [] };
  let perfil = null; // usuário logado (versão sincronizada): { uid, nome, papel, dono }
  let modo = 'carregando';         // 'carregando' | 'nuvem' | 'local'
  let podeSalvarLocal = true;
  let rdb = null;                  // banco da página
  const fila = {};                 // uma escrita por documento por vez
  const ouvintes = new Set();
  let avisoNuvem = '';             // texto de problema com o banco
  let pref = {};
  try { pref = JSON.parse(localStorage.getItem(KEY_PREF) || '{}') || {}; } catch (e) { pref = {}; }

  const emitir = (motivo) => ouvintes.forEach((f) => { try { f(motivo); } catch (e) { /* ignora */ } });
  const aoMudar = (f) => { ouvintes.add(f); return () => ouvintes.delete(f); };
  const salvarPref = () => { try { localStorage.setItem(KEY_PREF, JSON.stringify(pref)); } catch (e) { /* sem armazenamento */ } };

  // ---------- modo local ----------
  function salvarLocal() {
    if (modo !== 'local') return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ versao: 2, config: mem.config, produtos: mem.produtos, lancamentos: Array.from(mem.lanc.values()), transferencias: Array.from(mem.transf.values()), pedidos: Array.from(mem.pedidos.values()), anexos: Array.from(mem.anexos.entries()) }));
      podeSalvarLocal = true;
    } catch (e) { podeSalvarLocal = false; }
    if (typeof AutoBackup !== 'undefined') AutoBackup.agendar();
  }
  const jsonLocal = () => JSON.stringify({ app: 'etiquetas-producao', versao: 2, exportadoEm: new Date().toISOString(),
    dados: { config: mem.config, produtos: mem.produtos, lancamentos: Array.from(mem.lanc.values()) } });
  const resumoLocal = () => ({ produtos: mem.produtos.filter((p) => !p.arquivado).length, lancamentos: mem.lanc.size });
  function substituirLocal(texto) {
    let j;
    try { j = JSON.parse(texto); } catch (e) { return { ok: false, erro: 'Cópia inválida.' }; }
    const d = j && j.dados;
    if (!d || !Array.isArray(d.produtos)) return { ok: false, erro: 'Cópia inválida.' };
    const backupAtual = mem.config.ultimoBackup;
    mem.config = normConfig(d.config);
    mem.config.ultimoBackup = backupAtual;
    mem.produtos = d.produtos;
    mem.lanc.clear();
    (d.lancamentos || []).forEach((l) => mem.lanc.set(l.id, completar(l)));
    salvarLocal();
    emitir('dados');
    return { ok: true, produtos: d.produtos.length, lancamentos: mem.lanc.size };
  }
  function iniciarLocal() {
    modo = 'local';
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const j = JSON.parse(raw);
        mem.config = normConfig(j.config || { ajustes: j.ajustes, categorias: j.categorias, exemplo: j.exemplo, ultimoBackup: j.ultimoBackup });
        mem.produtos = j.produtos || [];
        (j.lancamentos || []).forEach((l) => mem.lanc.set(l.id, completar(l)));
        (j.transferencias || []).forEach((t) => mem.transf.set(t.id, t));
        (j.pedidos || []).forEach((t) => mem.pedidos.set(t.id, t));
        (j.anexos || []).forEach(([k, v]) => mem.anexos.set(k, v));
      } else {
        mem.config = configPadrao(); mem.config.exemplo = true;
        mem.produtos = produtosExemplo();
        salvarLocal();
      }
    } catch (e) {
      podeSalvarLocal = false;
      mem.config = configPadrao(); mem.config.exemplo = true; mem.produtos = produtosExemplo();
    }
    emitir('carregado');
  }

  // ---------- modo nuvem ----------
  function escrever(path, data) {
    return escreverOp(path, () => (data === null ? rdb.doc(path).delete() : rdb.doc(path).set(clone(data))));
  }
  // grava na fila do documento (uma gravação por vez, na ordem), com uma nova tentativa se a internet falhar
  function escreverOp(path, op) {
    if (modo !== 'nuvem') { salvarLocal(); return Promise.resolve(); }
    const ant = fila[path] || Promise.resolve();
    const p = ant.then(op)
      .catch((e) => {
        if (e && e.code === 'unavailable') return new Promise((r) => setTimeout(r, 800 + Math.random() * 800)).then(op);
        throw e;
      })
      .catch((e) => {
        avisoNuvem = e && e.code === 'invalid_argument' ? 'Você só tem permissão para ver. Peça acesso de Colaborador a quem compartilhou o app.'
          : e && e.code === 'quota_exceeded' ? 'O banco do app está cheio. Faça um backup e apague dados antigos.'
            : 'Não foi possível salvar agora. Confira a internet.';
        emitir('erro');
      });
    fila[path] = p;
    return p;
  }
  const pendentes = () => Promise.all(Object.values(fila));

  function completar(l) {
    const out = Object.assign({ reimpressoes: [], alergenicos: [], status: 'ok' }, l);
    if (!out.dia) out.dia = diaKey(new Date(out.manipulacao));
    if (!out.validadeDia) out.validadeDia = diaKey(new Date(out.validade));
    return out;
  }

  let aceitaCache = false;
  async function iniciar(dbExterno, opcoes) {
    let db = dbExterno || null;
    aceitaCache = !!(opcoes && opcoes.aceitaCache);
    if (!db) {
      try {
        if (window.claude && typeof window.claude.use === 'function') db = await window.claude.use('db');
      } catch (e) { db = null; }
    }
    if (!db) { iniciarLocal(); return; }
    rdb = db; modo = 'nuvem';
    let chegou = { config: false, produtos: false, recentes: false };
    const pronto = () => { if (chegou.config && chegou.produtos && chegou.recentes && !mem.pronto) { mem.pronto = true; clearTimeout(timer); emitir('carregado'); } };
    const timer = setTimeout(() => { if (!mem.pronto) { avisoNuvem = 'Os dados ainda não chegaram. Confira a internet.'; mem.pronto = true; emitir('carregado'); } }, 10000);
    const erroSub = (e) => {
      avisoNuvem = e && e.code === 'revoked' ? 'O acesso a este app mudou.' : 'Conexão com os dados interrompida. Recarregue a página.';
      if (!mem.pronto) { mem.pronto = true; clearTimeout(timer); }
      emitir('erro');
    };
    rdb.doc('config/app').onSnapshot((s) => {
      mem.config = normConfig(s.exists ? s.data() : null);
      if (cnpjCompletado) { cnpjCompletado = false; if (!s.metadata.fromCache && (!perfil || perfil.papel === 'admin' || perfil.dono)) { try { salvarConfig(); } catch (e) { /* sem permissão: fica só na tela */ } } }
      if (!s.metadata.fromCache || aceitaCache) { chegou.config = true; if (avisoNuvem.startsWith('Os dados')) avisoNuvem = ''; }
      if (!assinado) { assinado = true; assinarDados(); }
      if (ehAdm() && perfil && modo === 'nuvem') setTimeout(aplicarLoteCodigos, 4000);
      if (ehAdm() && perfil && !mapeando) {
        const falta = mem.config.lojas.filter((l) => ((mem.config.saipos || {}).lojas || {})[idEstoqueRel(l.nome)] !== l.nome);
        if (falta.length) { mapeando = true; const up = {}; falta.forEach((l) => { up['saipos.lojas.' + idEstoqueRel(l.nome)] = l.nome; }); rdb.doc('config/app').update(up).catch(() => {}).then(() => { mapeando = false; }); }
      }
      if (ehAdm() && perfil && (mem.config.matrizNome !== ((matriz() || {}).nome || '') || !mem.config.lojasMigradas)) migrarLojas();
      pronto(); if (mem.pronto) emitir('dados');
    }, erroSub);
    // fichas técnicas trazidas da Saipos (sabor × tamanho → porções de cada insumo) e os ajustes feitos no app
    rdb.doc('config/fichasSaipos').onSnapshot((s2) => { mem.fichasSaipos = s2.exists ? s2.data() : null; mem.fichasCache = null; if (mem.pronto) emitir('dados'); }, () => {});
    rdb.doc('config/vendasApi').onSnapshot((s2) => { mem.vendasApiCfg = s2.exists ? s2.data() : null; if (mem.pronto) setTimeout(() => aplicarVendasApi().catch(() => {}), 4000); }, () => {});
    if (!mem.timerVendasApi) mem.timerVendasApi = setInterval(() => { if (mem.pronto) aplicarVendasApi().catch(() => {}); }, 10 * 60 * 1000);
    rdb.doc('config/fichasAjustes').onSnapshot((s2) => { mem.fichasAjustes = s2.exists ? s2.data() : {}; mem.fichasCache = null; if (mem.pronto) emitir('dados'); }, () => {});
    let assinado = false, mapeando = false;
    if (opcoes && opcoes.usuarios) {
      rdb.doc('config/emailStatus').onSnapshot((s) => { mem.emailStatus = s.exists ? clone(s.data()) : null; if (mem.pronto) emitir('dados'); }, () => {});
      rdb.doc('config/pedidosAviso').onSnapshot((s) => { mem.pedidosAviso = s.exists ? clone(s.data()) : null; if (mem.pronto) emitir('dados'); }, () => {});
      rdb.collection('usuarios').onSnapshot((s) => {
        mem.usuarios = s.docs.map((d) => Object.assign({}, clone(d.data()), { uid: d.id }));
        if (perfil) { const eu = mem.usuarios.find((u) => u.uid === perfil.uid); if (eu && !perfil.dono) perfil = Object.assign({}, perfil, { papel: eu.papel, nome: eu.nome, ativo: eu.ativo }); }
        if (mem.pronto) emitir('dados');
      }, erroSub);
    }
    rdb.collection('produtos').onSnapshot((s) => {
      mem.produtos = s.docs.map((d) => Object.assign({ alergenicos: [], arquivado: false, maisUsados: false }, clone(d.data()), { id: d.id }));
      if (!s.metadata.fromCache || aceitaCache) chegou.produtos = true;
      pronto(); if (mem.pronto) emitir('dados');
    }, erroSub);
    // Multiloja com bloqueio no banco: o responsável só consegue LISTAR os dados da loja dele (regras do Firestore).
    // Por isso as consultas dele já vêm filtradas pela loja; a busca dos dias usa "in" (até 30 dias por consulta).
    function assinarDados() {
      const restrito = !!perfil && !ehAdm();
      const LS = restrito ? lojasPermitidas() : [], M = (matriz() || {}).nome || '', naMatriz = !restrito || LS.some((n) => norm(n) === norm(M));
      const dias = (de, ate) => { const out = []; for (let i = de; i <= ate; i++) out.push(diaKey(addDias(new Date(), i))); return out; };
      // ouve "col" filtrada por campo == L e dia dentro da janela (em blocos de 30); se faltar índice, cai para só a loja
      const ouvirLoja = (col, campo, de, ate, cb, erro) => {
        const lista = dias(de, ate), blocos = [];
        for (let i = 0; i < lista.length; i += 30) blocos.push(lista.slice(i, i + 30));
        LS.forEach((L) => blocos.forEach((b) => rdb.collection(col).where(campo, '==', L).where('dia', 'in', b).onSnapshot(cb, (e) => {
          if (e && /failed-precondition|index/i.test(e.code + ' ' + e.message)) rdb.collection(col).where(campo, '==', L).onSnapshot(cb, erro || (() => {}));
          else if (erro) erro(e);
        })));
      };
      const desde = diaKey(addDias(new Date(), -35));
      const aplicar = (s) => {
        s.docChanges().forEach((ch) => {
          if (ch.type === 'removed') return; // saiu da janela de datas: mantém em memória
          mem.lanc.set(ch.doc.id, completar(Object.assign(clone(ch.doc.data()), { id: ch.doc.id })));
        });
      };
      const lancsOk = (s) => {
        aplicar(s);
        for (let i = 0; i <= 35; i++) mem.diasCarregados.add(diaKey(addDias(new Date(), -i)));
        if (!s.metadata.fromCache || aceitaCache) chegou.recentes = true;
        pronto(); if (mem.pronto) emitir('dados');
      };
      if (restrito) ouvirLoja('lancamentos', 'loja', -35, 3, lancsOk, erroSub);
      else rdb.collection('lancamentos').where('dia', '>=', desde).onSnapshot(lancsOk, erroSub);
      (restrito ? LS.map((L) => rdb.collection('lancamentos').where('loja', '==', L)) : [rdb.collection('lancamentos')]).forEach((q) => q.where('validadeDia', '==', diaKey(new Date())).onSnapshot((s) => {
        aplicar(s); if (mem.pronto) emitir('dados');
      }, erroSub));
      const transfOk = (s) => {
        s.docChanges().forEach((ch) => {
          if (ch.type === 'removed') { mem.transf.delete(ch.doc.id); return; }
          mem.transf.set(ch.doc.id, Object.assign(clone(ch.doc.data()), { id: ch.doc.id }));
        });
        if (mem.pronto) emitir('dados');
        mem.transfBloq = false;
      };
      const transfErro = (e) => { mem.transfBloq = !!(e && /permission/i.test(e.code || e.message || '')); if (mem.pronto) emitir('dados'); };
      if (restrito) { ouvirLoja('transferencias', 'origem', -60, 3, transfOk, transfErro); ouvirLoja('transferencias', 'destino', -60, 3, transfOk, transfErro); }
      else rdb.collection('transferencias').where('dia', '>=', diaKey(addDias(new Date(), -60))).onSnapshot(transfOk, transfErro);
      // Estoque das lojas (vem da Saipos pelo robô do Google): a matriz vê todas; a loja, só o dela
      const estoqueOk = (s) => { s.docChanges().forEach((ch) => { if (ch.type === 'removed') mem.estoque.delete(ch.doc.id); else mem.estoque.set(ch.doc.id, limparInv(Object.assign(clone(ch.doc.data()), { id: ch.doc.id }))); }); if (mem.pronto) emitir('dados'); };
      if (naMatriz) rdb.collection('estoqueSaipos').onSnapshot((s) => { mem.estoqueTodos = true; estoqueOk(s); }, () => { mem.estoqueTodos = true; });
      else {
        const um = (id) => rdb.doc('estoqueSaipos/' + id).onSnapshot((d) => { (mem.estoqueVisto = mem.estoqueVisto || new Set()).add(id); if (d.exists) mem.estoque.set(id, limparInv(Object.assign(clone(d.data()), { id }))); else mem.estoque.delete(id); if (mem.pronto) emitir('dados'); }, () => {});
        um('_status');
        Object.entries((mem.config.saipos || {}).lojas || {}).filter(([, n]) => LS.some((L) => norm(n) === norm(L))).forEach(([id]) => um(id));
      }
      const pedOk = (s) => { s.docChanges().forEach((ch) => { if (ch.type === 'removed') mem.pedidos.delete(ch.doc.id); else mem.pedidos.set(ch.doc.id, Object.assign(clone(ch.doc.data()), { id: ch.doc.id })); }); if (mem.pronto) emitir('dados'); };
      if (restrito) ouvirLoja('pedidos', 'loja', -120, 35, pedOk);
      else rdb.collection('pedidos').where('dia', '>=', diaKey(addDias(new Date(), -120))).onSnapshot(pedOk, () => {});
      // Requisições: a matriz separa as de todas as lojas
      const reqOk = (s) => { s.docChanges().forEach((ch) => { if (ch.type === 'removed') mem.req.delete(ch.doc.id); else mem.req.set(ch.doc.id, Object.assign(clone(ch.doc.data()), { id: ch.doc.id })); }); if (mem.pronto) emitir('dados'); };
      if (!naMatriz) ouvirLoja('requisicoes', 'lojaNome', -60, 3, reqOk);
      else rdb.collection('requisicoes').where('dia', '>=', diaKey(addDias(new Date(), -60))).onSnapshot(reqOk, () => {});
    }
  }

  // Uma vez (feito pelo dono/administrador): grava o nome da matriz na configuração e marca a loja
  // nos registros antigos, para que as regras do banco consigam separar o que é de cada loja.
  let migrando = false;
  async function migrarLojas() {
    if (migrando || modo !== 'nuvem') return; migrando = true;
    try {
      const M = (matriz() || {}).nome || '';
      if (!mem.config.lojasMigradas) {
        const lotes = []; let lote = rdb.batch(), n = 0;
        const add = (ref, dados) => { lote.update(ref, dados); if (++n % 400 === 0) { lotes.push(lote); lote = rdb.batch(); } };
        const sl = await rdb.collection('lancamentos').get();
        sl.docs.forEach((d) => { if (!d.data().loja) add(rdb.doc('lancamentos/' + d.id), { loja: M }); });
        const sp = await rdb.collection('pedidos').get();
        sp.docs.forEach((d) => { if (!d.data().loja) add(rdb.doc('pedidos/' + d.id), { loja: M }); });
        const sr = await rdb.collection('requisicoes').get();
        sr.docs.forEach((d) => { const r = d.data(); if (!r.lojaNome) add(rdb.doc('requisicoes/' + d.id), { lojaNome: nomeEstoque(r.loja) || (lojaPorNome(r.loja) ? lojaPorNome(r.loja).nome : M) }); });
        lotes.push(lote);
        for (const b of lotes) await b.commit();
        sl.docs.forEach((d) => { const l = mem.lanc.get(d.id); if (l && !l.loja) l.loja = M; });
        mem.config.lojasMigradas = true;
      }
      mem.config.matrizNome = M;
      // grava só estes dois campos (não sobrescreve a configuração com uma cópia antiga do aparelho)
      await rdb.doc('config/app').update({ matrizNome: M, lojasMigradas: !!mem.config.lojasMigradas });
    } catch (e) { /* tenta de novo na próxima abertura */ }
    migrando = false;
  }

  async function carregarDia(k) {
    if (modo !== 'nuvem' || mem.diasCarregados.has(k)) return;
    mem.diasCarregados.add(k);
    try {
      const q = perfil && !ehAdm() ? rdb.collection('lancamentos').where('loja', 'in', lojasPermitidas().slice(0, 10)) : rdb.collection('lancamentos');
      const s = await q.where('dia', '==', k).get();
      s.docs.forEach((d) => mem.lanc.set(d.id, completar(Object.assign(clone(d.data()), { id: d.id }))));
      emitir('dados');
    } catch (e) { mem.diasCarregados.delete(k); avisoNuvem = 'Não foi possível carregar esse dia.'; emitir('erro'); }
  }

  // ---------- produtos ----------
  const config = () => mem.config;
  const salvarConfig = () => { mem.config.matrizNome = (matriz() || {}).nome || ''; return escrever('config/app', mem.config); };
  function produtos(incluirArquivados) {
    return mem.produtos.filter((p) => incluirArquivados || !p.arquivado).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  const produto = (id) => mem.produtos.find((p) => p.id === id) || null;
  function salvarProduto(p) {
    const erros = {};
    const nome = (p.nome || '').trim();
    if (!nome) erros.nome = 'Informe o nome.';
    else if (mem.produtos.some((x) => !x.arquivado && x.id !== p.id && norm(x.nome) === norm(nome))) erros.nome = 'Já existe um produto com esse nome.';
    if (!(p.categoria || '').trim()) erros.categoria = 'Escolha a categoria.';
    const d = p.dias || {};
    ['r', 'c', 'a'].forEach((k) => { if (!Number.isInteger(d[k]) || d[k] < 0 || d[k] > 365) erros['dias_' + k] = 'Use de 0 a 365 dias.'; });
    if (!erros.dias_r && !erros.dias_c && !erros.dias_a && d.r + d.c + d.a === 0) erros.dias = 'Pelo menos uma conservação precisa ter dias.';
    (p.codigos || []).forEach((c) => {
      const outro = mem.produtos.find((x) => !x.arquivado && x.id !== p.id && (x.codigos || []).includes(String(c).trim()));
      if (outro) erros.codigos = 'O código ' + c + ' já está no produto ' + outro.nome + '.';
    });
    if (Object.keys(erros).length) return { ok: false, erros };
    const novo = { id: p.id || uid(), nome, categoria: p.categoria.trim(), dias: { r: d.r, c: d.c, a: d.a },
      alergenicos: (p.alergenicos || []).slice(), maisUsados: !!p.maisUsados, arquivado: false,
      codigos: (p.codigos || []).map((c) => String(c).trim()).filter(Boolean) };
    // campos que a tela de produto não mostra continuam como estavam (não apaga dados fiscais, estoque etc.)
    const ant = p.id ? mem.produtos.find((x) => x.id === p.id) : null, de = (k) => (p[k] !== undefined ? p[k] : ant ? ant[k] : undefined);
    if (de('unidadeEstoque')) novo.unidadeEstoque = de('unidadeEstoque');
    if (de('grupoSaipos')) novo.grupoSaipos = de('grupoSaipos');
    if (p.aClassificar) novo.aClassificar = true;
    if (de('fiscal')) novo.fiscal = Object.assign({}, de('fiscal'));
    if (de('estoque')) novo.estoque = Object.assign({}, de('estoque'));
    if (de('semEtiqueta')) novo.semEtiqueta = true; // produto só com código de barras (não imprime etiqueta)
    if (de('rendimento')) novo.rendimento = Object.assign({}, de('rendimento'));
    if (de('custoHist')) novo.custoHist = de('custoHist').slice();
    if (de('cozimento') !== undefined) novo.cozimento = !!de('cozimento');
    const i = mem.produtos.findIndex((x) => x.id === novo.id);
    if (i >= 0) mem.produtos[i] = novo; else mem.produtos.push(novo);
    const { id, ...corpo } = novo;
    escrever('produtos/' + id, corpo);
    if (!mem.config.categorias.includes(novo.categoria)) { mem.config.categorias.push(novo.categoria); salvarConfig(); }
    return { ok: true, produto: novo };
  }
  function excluirProduto(id) {
    const usado = Array.from(mem.lanc.values()).some((l) => l.produtoId === id) || modo === 'nuvem';
    // Na nuvem nem todo o histórico está em memória: arquivar é sempre seguro.
    const p = produto(id);
    if (usado && p) {
      p.arquivado = true; const { id: _i, ...corpo } = p; escrever('produtos/' + id, corpo);
    } else {
      mem.produtos = mem.produtos.filter((x) => x.id !== id); escrever('produtos/' + id, null);
    }
    return usado ? 'arquivado' : 'excluido';
  }
  // ---------- leitura de códigos e transferências ----------
  const produtoPorCodigo = (c) => mem.produtos.find((x) => !x.arquivado && (x.codigos || []).includes(String(c).trim())) || null;
  async function buscarLanc(id) {
    if (mem.lanc.has(id)) return mem.lanc.get(id);
    if (modo !== 'nuvem') return null;
    try { const d = await rdb.doc('lancamentos/' + id).get(); if (d.exists) { const l = completar(Object.assign(clone(d.data()), { id })); mem.lanc.set(id, l); return l; } } catch (e) { /* sem rede */ }
    return null;
  }
  // Procura a produção de um lote (para a troca de etiqueta), também fora dos 30 dias carregados
  async function buscarLote(lote, produtoId) {
    const lt = String(lote || '').trim(); if (!lt) return null;
    const mesmo = (l) => l.status !== 'cancelado' && (!produtoId || l.produtoId === produtoId) && norm(l.lote) === norm(lt);
    const naMem = Array.from(mem.lanc.values()).filter(mesmo).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)))[0];
    if (naMem || modo !== 'nuvem') return naMem || null;
    try {
      const qs = (!perfil || perfil.papel === 'admin') ? [rdb.collection('lancamentos').where('lote', '==', lt)] : lojasPermitidas().map((L) => rdb.collection('lancamentos').where('loja', '==', L).where('lote', '==', lt));
      const res = [];
      for (const q of qs) (await q.get()).docs.forEach((d) => res.push(completar(Object.assign(clone(d.data()), { id: d.id }))));
      const l = res.filter(mesmo).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)))[0] || null;
      if (l) mem.lanc.set(l.id, l);
      return l;
    } catch (e) { return null; }
  }
  const lancPorLote = (lote) => {
    const ls = Array.from(mem.lanc.values()).filter((l) => norm(l.lote) === norm(lote));
    const ok = ls.find((l) => l.status !== 'cancelado'); if (ok) return ok;
    const ag = ls.find((l) => l.agrupadoEm && mem.lanc.get(l.agrupadoEm) && mem.lanc.get(l.agrupadoEm).status !== 'cancelado'); // etiqueta de produção que foi juntada em outra
    return ag ? mem.lanc.get(ag.agrupadoEm) : null;
  };
  // Lê o texto de um código: etiqueta do app (QR com #id ou "Lote X") ou código de barras de insumo.
  async function interpretarCodigo(txt) {
    const t = String(txt || '').trim();
    if (!t) return { tipo: 'vazio' };
    const mId = t.match(/(?:^|\n)#([a-z0-9]{8,20})(?:\/(\d{1,4}))?\s*$/i), porcQr = mId && mId[2] ? Number(mId[2]) : 0; // "/n": etiqueta de troca com outra quantidade de porções
    let l = mId ? await buscarLanc(mId[1]) : null;
    if (!l) { const mL = t.match(/Lote\s+(\S+)/i); if (mL) l = lancPorLote(mL[1]); }
    if (!l && !/\s/.test(t)) l = lancPorLote(t);
    if (l) {
      if (l.status === 'cancelado' && l.agrupadoEm) { const alvo = await buscarLanc(l.agrupadoEm); if (alvo && alvo.status !== 'cancelado') l = alvo; }
      if (l.status === 'cancelado') return { tipo: 'erro', msg: 'Esta etiqueta foi cancelada (lote ' + l.lote + ').' };
      const pe = porcQr || l.porcoesPorEtq || 0;
      return { tipo: 'etiqueta', chave: 'L:' + l.id + (porcQr && porcQr !== l.porcoesPorEtq ? '/' + porcQr : ''), item: { tipo: 'etiqueta', lancId: l.id, produtoId: l.produtoId, produtoNome: l.produtoNome, lote: l.lote,
        validade: l.validade, cons: l.cons, porcoesPorEtq: pe, unidade: 'etiqueta', codigo: '#' + l.id + (porcQr ? '/' + porcQr : '') } };
    }
    if (mId) return { tipo: 'erro', msg: 'Etiqueta não encontrada. Ela pode ter sido apagada.' };
    const p = produtoPorCodigo(t);
    if (p) return { tipo: 'insumo', chave: 'P:' + p.id + ':' + t, item: { tipo: 'insumo', produtoId: p.id, produtoNome: p.nome, codigo: t, unidade: 'un' } };
    return { tipo: 'desconhecido', codigo: t };
  }
  const transferencias = () => Array.from(mem.transf.values()).filter((t) => ehDaLoja(t.origem) || ehDaLoja(t.destino)).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const transferencia = (id) => mem.transf.get(id) || null;
  function salvarTransf(t) {
    t.atualizadoEm = new Date().toISOString();
    mem.transf.set(t.id, t);
    const { id, ...corpo } = t;
    return escrever('transferencias/' + id, corpo);
  }
  function novaTransf(destino) {
    const agora = new Date();
    const n = Array.from(mem.transf.values()).filter((x) => x.dia === diaKey(agora)).length + 1;
    const t = { id: uid(), numero: 'T' + p2(agora.getDate()) + p2(agora.getMonth() + 1) + String(agora.getFullYear()).slice(2) + '-' + p2(n),
      criadoEm: agora.toISOString(), dia: diaKey(agora), origem: minhaLoja(), destino,
      origemCnpj: (lojaPorNome(minhaLoja()) || {}).cnpj || '', destinoCnpj: (lojaPorNome(destino) || {}).cnpj || '',
      criadoPor: perfil ? perfil.nome : '', status: 'separando', itens: [], recebidos: {}, extras: [] };
    salvarTransf(t);
    return t;
  }
  // ---------- requisição de estoque (Saipos) ----------
  const estoqueStatus = () => mem.estoque.get('_status') || null;
  // ----- Estoque de cada loja montado pelo relatório "Movimentação de estoque" da Saipos -----
  // Um documento por loja: estoqueSaipos/rel-<loja>. Saldo = contagem (quando houver) + movimentos importados.
  const idEstoqueRel = (nome) => 'rel-' + norm(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const estoqueRel = (nome) => mem.estoque.get(idEstoqueRel(nome)) || null;
  const estoqueCarregado = (nome) => modo !== 'nuvem' || !!mem.estoqueTodos || !!(mem.estoqueVisto && mem.estoqueVisto.has(idEstoqueRel(nome))) || !!estoqueRel(nome);
  // ----- Contagem diária às cegas: antes de usar o app, o responsável do estoque conta alguns itens sorteados do dia -----
  const CONTAGEM_PADRAO = { ativo: true, lojas: ['Boa Viagem'], grupos: [{ nome: 'Porções', busca: 'porc', n: 3 }, { nome: 'Bebidas', busca: 'bebida', n: 2 }], pessoal: { desde: '', n: 0 } }; // pessoal desligado: quem conta é o responsável com "estoque" no nome
  const cfgContagem = () => Object.assign({}, CONTAGEM_PADRAO, mem.config.contagemDiaria || {});
  function sorteio(seed) { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  // itens do dia: sorteados pela loja + dia (os mesmos em qualquer aparelho), só de itens que a loja controla
  const lojaFazContagem = (loja) => { const ls = cfgContagem().lojas; return !Array.isArray(ls) || !ls.length || ls.some((l) => norm(l) === norm(loja)); }; // só as lojas da lista (hoje: Boa Viagem)
  function itensContagemDia(loja, dia) {
    if (!lojaFazContagem(loja)) return [];
    const doc = estoqueRel(loja); if (!doc) return [];
    const d = dia || diaKey(new Date()), rnd = sorteio(norm(loja) + '|' + d), out = [];
    cfgContagem().grupos.forEach((g) => {
      const b = norm(g.busca || g.nome);
      const cand = (doc.itens || []).filter((i) => i.controla !== false && norm(i.grupo).includes(b)).sort((x, y) => String(x.id).localeCompare(String(y.id)));
      for (let k = 0; k < g.n && cand.length; k++) { const it = cand.splice(Math.floor(rnd() * cand.length), 1)[0]; out.push({ id: it.id, nome: it.nome, unidade: it.unidade || '', grupo: g.nome }); }
    });
    return out;
  }
  // contagem de cada responsável (a partir de cfg.pessoal.desde): cada pessoa conta os seus itens sorteados antes de usar o app
  const contagemPessoalAtiva = (dia) => { const p = cfgContagem().pessoal; return !!(p && p.n > 0 && (dia || diaKey(new Date())) >= (p.desde || '')); };
  function itensContagemPessoa(loja, uidP, dia) {
    if (!lojaFazContagem(loja)) return [];
    const doc = estoqueRel(loja); if (!doc) return [];
    const d = dia || diaKey(new Date()), rnd = sorteio(norm(loja) + '|' + d + '|' + (uidP || '')), out = [];
    const cand = (doc.itens || []).filter((i) => i.controla !== false && i.nome).sort((x, y) => String(x.id).localeCompare(String(y.id)));
    for (let k = 0; k < (cfgContagem().pessoal.n || 3) && cand.length; k++) { const it = cand.splice(Math.floor(rnd() * cand.length), 1)[0]; out.push({ id: it.id, nome: it.nome, unidade: it.unidade || '', grupo: it.grupo || 'Itens' }); }
    return out;
  }
  const contagemPessoa = (loja, uidP, dia) => { const doc = estoqueRel(loja), d = dia || diaKey(new Date()); return (doc && doc.contagensPessoa && doc.contagensPessoa[d] && doc.contagensPessoa[d][uidP]) || null; };
  const contagemDoDia = (loja, dia) => { const doc = estoqueRel(loja); return (doc && doc.contagensDia && doc.contagensDia[dia || diaKey(new Date())]) || null; };
  // registra a contagem: guarda sistema × contado, ajusta o saldo para o contado (vale como contagem do item)
  function registrarContagemDiaria(loja, contados, pessoal) {
    const doc = docEstoque(loja), dia = diaKey(new Date()), agora = new Date().toISOString(), por = perfil ? perfil.nome : '', eu = perfil ? perfil.uid : '-';
    const itens = (pessoal ? itensContagemPessoa(loja, eu, dia) : itensContagemDia(loja, dia)).map((x) => {
      const it = (doc.itens || []).find((i) => i.id === x.id); if (!it) return null;
      const sistema = Math.round((Number(it.atual) || 0) * 1000) / 1000, contado = Math.round(Number(contados[x.id]) * 1000) / 1000;
      const dif = Math.round((contado - sistema) * 1000) / 1000;
      it.atual = contado; it.contadoEm = agora; it.contadoPor = por;
      if (dif) registrarMov(doc, it, 'ajuste', dif, 'Contagem diária', '');
      return { id: it.id, nome: it.nome, grupo: x.grupo, unidade: it.unidade || '', sistema, contado, dif, custo: Number(it.custo) || 0 };
    }).filter(Boolean);
    const lim = diaKey(addDias(new Date(), -90));
    if (pessoal) {
      doc.contagensPessoa = doc.contagensPessoa || {}; doc.contagensPessoa[dia] = doc.contagensPessoa[dia] || {};
      doc.contagensPessoa[dia][eu] = { por, em: agora, itens };
      Object.keys(doc.contagensPessoa).forEach((k) => { if (k < lim) delete doc.contagensPessoa[k]; });
      salvarEstoqueRel(loja, doc);
      return doc.contagensPessoa[dia][eu];
    }
    doc.contagensDia = doc.contagensDia || {};
    doc.contagensDia[dia] = { por, em: agora, itens };
    Object.keys(doc.contagensDia).forEach((k) => { if (k < lim) delete doc.contagensDia[k]; });
    salvarEstoqueRel(loja, doc);
    return doc.contagensDia[dia];
  }
  const idItemEst = (nome) => norm(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  // op.inv: esta gravação começa, cancela ou finaliza o inventário. Nas demais, o inventário em andamento que vale é o
  // que está no banco: assim um aparelho com a tela desatualizada (ou a baixa automática de vendas) não apaga as
  // contagens que outra pessoa acabou de digitar.
  function salvarEstoqueRel(nome, doc, op) {
    const id = idEstoqueRel(nome);
    const d = Object.assign({}, doc, { loja: id, lojaNome: nome, origem: 'relatorio', atualizadoEm: new Date().toISOString() });
    mem.estoque.set(id, Object.assign({}, d, { id }));
    const { id: _i, ...corpo } = d, path = 'estoqueSaipos/' + id;
    if (op && op.inv || modo !== 'nuvem' || typeof rdb.runTransaction !== 'function') return escrever(path, corpo);
    const dados = clone(corpo);
    return escreverOp(path, () => rdb.runTransaction(async (t) => {
      const ref = rdb.doc(path), sv = await t.get(ref), v = sv.exists ? sv.data() : {};
      const c = clone(dados);
      if (v.inventario) c.inventario = v.inventario; else delete c.inventario;
      t.set(ref, c);
    }).catch((e) => { if (e && e.code === 'unavailable') return rdb.doc(path).set(clone(dados)); throw e; }));
  }
  // contagens vazias (apagadas) chegam como null quando o banco não sabe apagar o campo
  function limparInv(d) {
    const c = d && d.inventario && d.inventario.contas;
    if (c) Object.keys(c).forEach((k) => { if (c[k] == null) delete c[k]; });
    return d;
  }
  // movs: [{ em: ISO, nome, grupo, motivo, qtd (com sinal), unidade, custo, ident, obs }]; info: { de, ate, arquivo }
  // Cada linha do relatório tem uma "impressão digital" (data, item, motivo, quantidade, identificação e a vez em que
  // aparece repetida). Uma linha só entra no saldo uma vez, mesmo importando relatórios de motivos diferentes do mesmo dia.
  function hashTxt(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).padStart(7, '0'); }
  function chavesMovs(movs) {
    const vezes = {};
    return movs.map((m) => { const base = [m.em, norm(m.nome), norm(m.motivo || ''), Math.round(Number(m.qtd) * 10000), m.ident || ''].join('|'); vezes[base] = (vezes[base] || 0) + 1; return hashTxt(base + '#' + vezes[base]); });
  }
  // Prévia da importação: para cada nome do relatório, a qual item do estoque ele vai, e quantas linhas entram de fato.
  // Precisa das linhas já guardadas dos dias do relatório no cache (movsSaipos) para saber o que já entrou.
  // ----- Entrada por NF que já entrou: não entra de novo -----
  // 1) a mesma NF + item + quantidade já foi lida antes (mesmo que a Saipos tenha mudado a hora da linha);
  // 2) a compra já foi lançada à mão no app (entrada de Compra/NF do mesmo item e quantidade, até 7 dias antes ou depois, ou com o número da NF na observação).
  const ehEntradaNf = (m) => Number(m.qtd) > 0 && /(\bnf\b|nota)/i.test(m.motivo || '');
  const numNf = (m) => { const x = /(\d{3,})/.exec(String(m.ident || '') + ' ' + String(m.obs || '')); return x ? x[1] : ''; };
  const chaveNf = (m, id) => numNf(m) + '|' + id + '|' + Math.round(Math.abs(Number(m.qtd)) * 1000);
  function nfJaLancada(doc, m, id, usadosMan) {
    if (!ehEntradaNf(m)) return '';
    const nf = numNf(m);
    if (nf && doc.nfsLidas && doc.nfsLidas[chaveNf(m, id)]) return 'lida';
    const t = new Date(m.em).getTime(), q = Math.abs(Number(m.qtd));
    const ehCompra = (x) => !x.estornado && x.itemId === id && Number(x.qtd) > 0 && /(compra|\bnf\b|nota)/i.test(x.motivo || '');
    const porNf = nf && (doc.manuais || []).find((x) => ehCompra(x) && new RegExp('(^|\\D)' + nf + '(\\D|$)').test(String(x.obs || '')));
    if (porNf) return porNf; // a entrada dessa NF já foi feita no app (ex.: pela conferência do pedido): todas as linhas dela são descartadas
    const man = (doc.manuais || []).find((x) => ehCompra(x) && !usadosMan.has(x.id) && !x.nfSaipos &&
      Math.abs(Number(x.qtd) - q) < 0.001 && Math.abs(new Date(x.em).getTime() - t) <= 7 * 864e5);
    if (man) { usadosMan.add(man.id); return man; }
    return '';
  }
  function previaImportacao(nome, movs, escolhas, forcar) {
    const nfLista = [];
    const doc = estoqueRel(nome) || { itens: [], ultimoMov: '' }, corte = doc.ultimoMov || '';
    const vinc = Object.assign({}, doc.vinculos || {});
    Object.entries(escolhas || {}).forEach(([n, id]) => { const k = norm(n); if (!id || id === idItemEst(n)) delete vinc[k]; else vinc[k] = id; });
    const vistos = doc.vistos || {}, por = new Map((doc.itens || []).map((i) => [i.id, i]));
    const chaves = chavesMovs(movs), sets = {}, vistosAqui = new Set(), usadosMan = new Set();
    const setDoDia = (d) => { if (d in sets) return sets[d]; let st = null; if (vistos[d]) st = new Set(vistos[d].match(/.{7}/g) || []); else { const c = cacheMovsSaipos.get(nome + '|' + d); if (c && c.length) st = new Set(chavesMovs(c)); } return (sets[d] = st); };
    const grupos = new Map();
    movs.forEach((m, k) => {
      const kn = norm(m.nome); let g = grupos.get(kn);
      if (!g) {
        const idP = idItemEst(m.nome), idV = vinc[kn] || idP, it = por.get(idV) || null;
        g = { nome: m.nome, grupo: m.grupo || '', unidade: m.unidade || '', idProprio: idP, itemId: it ? it.id : '', itemNome: it ? it.nome : '', itemUnidade: it ? it.unidade || '' : '', vinculoSalvo: !!vinc[kn], linhas: 0, novas: 0, jaImportadas: 0, nfJa: 0, naContagem: 0, entra: 0, sai: 0, motivos: {} };
        g.unidadeDiferente = !!(it && g.unidade && it.unidade && unEst(it.unidade) !== unEst(g.unidade));
        g.sugestoes = it ? [] : sugerirItens(doc.itens || [], m.nome);
        grupos.set(kn, g);
      }
      g.linhas++; g.motivos[m.motivo || '—'] = (g.motivos[m.motivo || '—'] || 0) + 1;
      const st = setDoDia(diaKey(new Date(m.em))), ch = chaves[k];
      if ((st ? st.has(ch) : (corte && m.em <= corte)) || vistosAqui.has(ch)) { g.jaImportadas++; return; }
      vistosAqui.add(ch);
      if (g.itemId && !(forcar && forcar.has(ch))) { const jl = nfJaLancada(doc, m, g.itemId, usadosMan);
        if (jl) { g.nfJa++; nfLista.push({ ch, nf: numNf(m), nome: m.nome, item: g.itemNome, qtd: m.qtd, unidade: m.unidade || g.itemUnidade || '', em: m.em, porque: jl === 'lida' ? 'lida' : 'manual', man: jl === 'lida' ? null : { em: jl.em, por: jl.por || '', motivo: jl.motivo || '', qtd: jl.qtd } }); return; } }
      if (forcar && forcar.has(ch)) nfLista.push({ ch, nf: numNf(m), nome: m.nome, item: g.itemNome, qtd: m.qtd, unidade: m.unidade || g.itemUnidade || '', em: m.em, forcada: true });
      const it = por.get(g.itemId);
      if (it && it.contadoEm && m.em <= it.contadoEm) { g.naContagem++; return; }
      g.novas++; if (m.qtd > 0) g.entra += m.qtd; else g.sai -= m.qtd;
    });
    const lista = Array.from(grupos.values()).map((g) => Object.assign(g, { entra: Math.round(g.entra * 1000) / 1000, sai: Math.round(g.sai * 1000) / 1000 }));
    lista.sort((a, b) => (a.itemId ? 1 : 0) - (b.itemId ? 1 : 0) || (b.unidadeDiferente ? 1 : 0) - (a.unidadeDiferente ? 1 : 0) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    return { grupos: lista, novas: lista.reduce((t, g) => t + g.novas, 0), jaImportadas: lista.reduce((t, g) => t + g.jaImportadas, 0), nfJa: lista.reduce((t, g) => t + g.nfJa, 0), nfLista, naContagem: lista.reduce((t, g) => t + g.naContagem, 0), semItem: lista.filter((g) => !g.itemId).length };
  }
  // itens parecidos (palavras em comum), para sugerir o vínculo de um nome que não existe no estoque
  function sugerirItens(itens, nome) {
    const pal = (t) => new Set(norm(t).normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 1));
    const a = pal(nome); if (!a.size) return [];
    return itens.map((i) => { const b = pal(i.nome); let c = 0; a.forEach((w) => { if (b.has(w)) c++; }); const sc = c / Math.max(a.size, b.size); return { id: i.id, nome: i.nome, unidade: i.unidade || '', s: sc, forte: sc >= 0.75 || (c > 0 && (c === a.size || c === b.size)) }; })
      .filter((x) => x.s >= 0.34).sort((x, y) => y.s - x.s).slice(0, 3);
  }
  function importarMovimentos(nome, movs, info) {
    const atual = estoqueRel(nome);
    const doc = atual ? JSON.parse(JSON.stringify(atual)) : { itens: [], importacoes: [], ultimoMov: '' };
    delete doc.id;
    const por = new Map(doc.itens.map((i) => [i.id, i]));
    const corte = doc.ultimoMov || '';
    let novas = 0, puladas = 0, nfJa = 0, maior = corte; const usadosMan = new Set();
    const vendas = {}; let ini = '', fim = '';
    const chaves = chavesMovs(movs);
    // vínculos: nome na Saipos → item do estoque (escolhidos na prévia; ficam guardados para as próximas importações)
    const vinc = doc.vinculos = doc.vinculos || {};
    Object.entries(info.vinculos || {}).forEach(([n, id]) => { const k = norm(n); if (!id || id === idItemEst(n)) delete vinc[k]; else vinc[k] = id; });
    const idVinc = (n) => vinc[norm(n)] || idItemEst(n);
    // linhas já vistas por dia: do registro do próprio estoque; se o dia é de antes deste registro existir, das linhas guardadas da Saipos
    const vistos = doc.vistos = doc.vistos || {}, vistosSet = {};
    const setDoDia = (d) => {
      if (vistosSet[d]) return vistosSet[d];
      let st = null;
      if (vistos[d]) st = new Set(vistos[d].match(/.{7}/g) || []);
      else { const c = cacheMovsSaipos.get(nome + '|' + d); if (c && c.length) st = new Set(chavesMovs(c)); }
      return (vistosSet[d] = st);
    };
    const h = doc.histDia = doc.histDia || {}, novasLinhas = [];
    const api = mem.vendasApiCfg && mem.vendasApiCfg.ativo && (mem.vendasApiCfg.lojas || []).some((l) => norm(l) === norm(nome)) ? mem.vendasApiCfg.desde || '' : '';
    movs.forEach((m, k) => {
      const dia = diaKey(new Date(m.em)), st = setDoDia(dia), ch = chaves[k];
      if (api && dia >= api && /venda/i.test(m.motivo || '') && !/^api:/.test(m.ident || '')) { puladas++; return; } // essa venda vem pela API
      const ja = st ? st.has(ch) : (corte && m.em <= corte); // dia sem registro: regra antiga (até o último movimento importado)
      if (ja) { puladas++; return; }
      const id = idVinc(m.nome); if (!id) return;
      if (!vistosSet[dia]) vistosSet[dia] = new Set();
      vistosSet[dia].add(ch); novasLinhas.push(m);
      { const jl = info.forcarNf && info.forcarNf.has(ch) ? '' : nfJaLancada(doc, m, id, usadosMan);
        if (jl) { puladas++; nfJa++; if (typeof jl === 'object') jl.nfSaipos = numNf(m) || m.em; return; } // essa NF já entrou: descarta
        if (ehEntradaNf(m) && numNf(m)) { const nl = doc.nfsLidas = doc.nfsLidas || {}; nl[chaveNf(m, id)] = dia; } }
      let it = por.get(id);
      if (!it) { it = { id, nome: m.nome, grupo: m.grupo || '', unidade: m.unidade || '', atual: 0, minimo: 0, custo: 0, controla: true }; por.set(id, it); }
      // valores por dia (para o CMV): venda, compra, transferências e outras, pelo custo da Saipos
      { const v = Math.abs(m.qtd) * Math.abs(m.custo || it.custo || 0), dd = doc.diario = doc.diario || {}, x = dd[dia] = dd[dia] || {};
        const kk = /venda/i.test(m.motivo) ? (m.qtd < 0 ? 'venda' : 'vendaEst') : /transfer/i.test(m.motivo) ? (m.qtd < 0 ? 'transfSai' : 'transfEnt') : /benefici|produ/i.test(m.motivo) ? (m.qtd < 0 ? 'prodSai' : 'prodEnt') : /(nf|nota|compra)/i.test(m.motivo) && m.qtd > 0 ? 'compra' : m.qtd < 0 ? 'outrasSai' : 'outrasEnt';
        x[kk] = Math.round(((x[kk] || 0) + v) * 100) / 100; }
      const hd = h[dia] = h[dia] || { n: 0, i: {} }; hd.n = (hd.n || 0) + 1;
      if (it.contadoEm && m.em <= it.contadoEm) { puladas++; return; } // já está dentro da contagem
      hd.i[id] = Math.round(((hd.i[id] || 0) + m.qtd) * 10000) / 10000; // histórico por dia (estoque de um dia que já passou)
      it.atual = Math.round((Number(it.atual) + m.qtd) * 10000) / 10000;
      // a unidade e o grupo são os do nosso sistema: a Saipos só preenche quando o item ainda não tem
      if (m.grupo && !it.grupo) it.grupo = m.grupo;
      if (m.unidade && !it.unidade) it.unidade = m.unidade;
      if (m.custo) it.custo = Math.abs(m.custo);
      if (/venda/i.test(m.motivo) && m.qtd < 0) vendas[id] = (vendas[id] || 0) - m.qtd;
      novas++;
      if (m.em > maior) maior = m.em;
      if (!ini || m.em < ini) ini = m.em; if (m.em > fim) fim = m.em;
    });
    // guarda as impressões digitais por dia (só dos últimos ~75 dias)
    Object.keys(vistosSet).forEach((d) => { if (vistosSet[d]) vistos[d] = Array.from(vistosSet[d]).join(''); });
    const lim = diaKey(addDias(new Date(), -75)); Object.keys(vistos).forEach((d) => { if (d < lim) delete vistos[d]; });
    const limH = diaKey(addDias(new Date(), -200)); Object.keys(h).forEach((d) => { if (d < limH) delete h[d]; });
    if (doc.nfsLidas) { const limN = diaKey(addDias(new Date(), -150)); Object.keys(doc.nfsLidas).forEach((k) => { if (doc.nfsLidas[k] < limN) delete doc.nfsLidas[k]; }); }
    if (Object.keys(h).length) doc.histDe = Object.keys(h).sort()[0];
    if (novas && ini) {
      const dias = Math.max(1, Math.round((new Date(fim) - new Date(ini)) / 864e5) || 1);
      por.forEach((it) => { if (vendas[it.id] != null) it.vendaDia = Math.round(vendas[it.id] / dias * 1000) / 1000; });
    }
    doc.itens = Array.from(por.values()).sort((a, b) => String(a.grupo).localeCompare(String(b.grupo), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    doc.ultimoMov = maior;
    doc.importacoes = [{ em: new Date().toISOString(), por: perfil ? perfil.nome : '', de: info.de || '', ate: info.ate || '', arquivo: info.arquivo || '', linhas: movs.length, novas, puladas, nfJa }].concat(doc.importacoes || []).slice(0, 20);
    salvarEstoqueRel(nome, doc);
    guardarMovsSaipos(nome, movs);
    return { novas, puladas, nfJa, itens: doc.itens.length };
  }
  // ===== Movimentações vindas da Saipos (vendas, entradas por NF, perdas…), uma por linha do relatório =====
  // Guardadas por loja e por dia em "movsSaipos/<loja>_<dia>"; o dia é trocado inteiro quando o arquivo traz ele igual ou mais completo.
  const idMovsSaipos = (loja, dia) => idEstoqueRel(loja).replace(/^rel-/, '') + '_' + dia;
  const cacheMovsSaipos = new Map();
  let versaoMovsSaipos = 0;
  function guardarMovsSaipos(loja, movs) {
    if (!rdb || modo !== 'nuvem') return;
    const porDia = {};
    versaoMovsSaipos++;
    movs.forEach((m) => { const d = diaKey(new Date(m.em)); (porDia[d] = porDia[d] || []).push({ em: m.em, nome: m.nome, grupo: m.grupo || '', motivo: m.motivo || '', qtd: m.qtd, unidade: m.unidade || '', custo: m.custo || 0, ident: m.ident || '', obs: m.obs || '' }); });
    const juntar = (ant, novos) => { const ks = new Set(chavesMovs(ant)), kn = chavesMovs(novos), out = ant.slice(); novos.forEach((m, i) => { if (!ks.has(kn[i])) out.push(m); }); return out.sort((a, b) => String(a.em).localeCompare(String(b.em))); };
    Object.keys(porDia).forEach((d) => {
      const k = loja + '|' + d, ref = rdb.doc('movsSaipos/' + idMovsSaipos(loja, d));
      const c = cacheMovsSaipos.get(k);
      if (c) cacheMovsSaipos.set(k, juntar(c, porDia[d])); // já aparece na tela na hora
      ref.get().then((x) => { const tudo = juntar(x.exists ? (x.data().movs || []) : [], porDia[d]); cacheMovsSaipos.set(k, tudo); versaoMovsSaipos++; emitir('dados'); return ref.set({ loja, dia: d, movs: tudo, em: new Date().toISOString() }); })
        .catch(() => { const tudo = juntar(cacheMovsSaipos.get(k) || [], porDia[d]); cacheMovsSaipos.set(k, tudo); ref.set({ loja, dia: d, movs: tudo, em: new Date().toISOString() }).catch(() => {}); });
    });
  }
  // carrega os dias pedidos (até 62) e devolve as movimentações da Saipos dessa loja
  async function movsSaipos(loja, de, ate) {
    if (!rdb || modo !== 'nuvem') return [];
    const dias = []; for (let d = deKey(de); diaKey(d) <= ate && dias.length < 62; d = addDias(d, 1)) dias.push(diaKey(d));
    const res = await Promise.all(dias.map(async (d) => {
      const k = loja + '|' + d; if (cacheMovsSaipos.has(k)) return cacheMovsSaipos.get(k);
      try { const x = await rdb.doc('movsSaipos/' + idMovsSaipos(loja, d)).get(); const v = x.exists ? (x.data().movs || []) : []; cacheMovsSaipos.set(k, v); return v; } catch (e) { return []; }
    }));
    return [].concat(...res);
  }
  // Estoque de um dia que já passou: saldo atual "voltando" tudo o que entrou e saiu depois daquele momento.
  // momento 'abertura' = início do dia (antes de abastecer e vender); 'fechamento' = fim do dia.
  function estoqueNoDia(loja, dia, momento) {
    const doc = estoqueRel(loja); if (!doc) return null;
    const fech = momento === 'fechamento', corte = fech ? diaKey(addDias(deKey(dia), 1)) : dia, corteIso = deKey(corte).toISOString();
    const h = doc.histDia || {}, volta = {};
    Object.keys(h).filter((k) => k >= corte).forEach((k) => { const i = h[k].i || {}; Object.keys(i).forEach((id) => { volta[id] = (volta[id] || 0) + i[id]; }); });
    let manuaisDepois = 0;
    (doc.manuais || []).filter((m) => m.em >= corteIso).forEach((m) => { volta[m.itemId] = (volta[m.itemId] || 0) + m.qtd; manuaisDepois++; });
    const custoProd = new Map(produtos().filter((p) => p.fiscal && Number(p.fiscal.custo) > 0).map((p) => [idItemEst(p.nome), Number(p.fiscal.custo)]));
    const itens = (doc.itens || []).filter((i) => i.controla !== false).map((i) => {
      const q = r4((Number(i.atual) || 0) - (volta[i.id] || 0)), c = custoProd.get(i.id) || Number(i.custo) || 0;
      return { id: i.id, nome: i.nome, grupo: i.grupo || 'SEM CATEGORIA', unidade: i.unidade || '', qtd: q, atual: Number(i.atual) || 0, custo: c, valor: Math.round(q * c * 100) / 100, minimo: Number(i.minimo) || 0 };
    });
    const ultimo = doc.ultimoMov ? diaKey(new Date(doc.ultimoMov)) : '';
    return { loja, dia, momento: fech ? 'fechamento' : 'abertura', itens, histDe: doc.histDe || '', saiposAte: ultimo,
      semHistorico: !doc.histDe || dia < doc.histDe, depoisDoSaipos: !!ultimo && dia > ultimo, manuaisDepois,
      valor: Math.round(itens.reduce((a, i) => a + (i.qtd > 0 ? i.valor : 0), 0) * 100) / 100 };
  }
  // ----- Movimentações feitas no app (entrada, saída e ajuste), guardadas no próprio documento da loja -----
  const r4 = (v) => Math.round(Number(v) * 10000) / 10000;
  const docEstoque = (nome) => { const a = estoqueRel(nome); const d = a ? JSON.parse(JSON.stringify(a)) : { itens: [], importacoes: [], ultimoMov: '' }; delete d.id; if (!Array.isArray(d.manuais)) d.manuais = []; return d; };
  const registrarMov = (doc, it, tipo, delta, motivo, obs) => {
    const id = uid();
    doc.manuais.unshift({ id, em: new Date().toISOString(), tipo, itemId: it.id, nome: it.nome, unidade: it.unidade || '', qtd: r4(delta), saldo: r4(it.atual), motivo: motivo || '', obs: obs || '', por: perfil ? perfil.nome : '' });
    doc.manuais = doc.manuais.slice(0, 500);
    return id;
  };
  // ----- Baixa automática no estoque (requisição/retirada finalizada) -----
  const unEst = (u) => { u = String(u || '').toUpperCase().replace(/[^A-Z]/g, ''); return /^(UN|UND|UNID|UNIDADE|PC|PCA|PECA|ETQ|ETIQUETA|ETIQUETAS)$/.test(u) ? 'UN' : /^(KG|KILO|QUILO)$/.test(u) ? 'KG' : /^(L|LT|LITRO)$/.test(u) ? 'L' : u; };
  function acharItemEstoque(doc, nome, unidade) {
    const alvo = idItemEst(nome); if (!alvo) return null;
    const ok = (i) => !unidade || !i.unidade || unEst(i.unidade) === unEst(unidade);
    return doc.itens.find((i) => i.id === alvo && ok(i)) || doc.itens.find((i) => (i.id.startsWith(alvo) || alvo.startsWith(i.id)) && ok(i)) || null;
  }
  // o mesmo item pelo nome, qualquer que seja a unidade (a unidade que vale é a do nosso estoque)
  function mesmoItem(doc, nome) { const id = idItemEst(nome); return (doc.itens || []).find((i) => i.id === id && i.controla !== false) || (doc.itens || []).find((i) => i.id === id) || null; }
  // vínculo guardado na loja: nome (de produto, da Saipos ou da outra loja) → item deste estoque
  function itemVinculado(doc, nome) { const id = doc && doc.vinculos && doc.vinculos[norm(nome)]; return id ? (doc.itens || []).find((i) => i.id === id) || null : null; }
  function salvarVinculo(loja, nome, itemId) {
    const atual = estoqueRel(loja); if (!atual) return false;
    const doc = docEstoque(loja), k = norm(nome); doc.vinculos = doc.vinculos || {};
    if (!itemId || itemId === idItemEst(nome)) { if (!(k in doc.vinculos)) return true; delete doc.vinculos[k]; } else doc.vinculos[k] = itemId;
    salvarEstoqueRel(loja, doc); return true;
  }
  // Prévia da transferência no estoque: para cada linha, de qual item sai na origem e em qual entra no destino.
  // escolhas: { [chave]: { orig?: itemId, dest?: itemId } } ('' = item novo com o nome do produto)
  function previaTransfEstoque(origem, destino, linhas, escolhas) {
    const dO = estoqueRel(origem), dD = estoqueRel(destino), esc = escolhas || {};
    const resumo = (i) => i ? { id: i.id, nome: i.nome, unidade: i.unidade || '', atual: Number(i.atual) || 0 } : null;
    const achar = (doc, l, nomeModelo, e) => {
      if (!doc) return null;
      if (e != null) return e ? (doc.itens || []).find((i) => i.id === e) || null : null;
      // igual à entrada de verdade: com o item da origem, só o mesmo item (nome); sem ele, a busca normal
      if (nomeModelo) return itemVinculado(doc, nomeModelo) || itemVinculado(doc, l.nome) || (doc.itens || []).find((i) => i.id === idItemEst(nomeModelo)) || mesmoItem(doc, l.nome) || null;
      return itemVinculado(doc, l.nome) || acharItemEstoque(doc, l.nome, l.unidade) || mesmoItem(doc, l.nome);
    };
    return linhas.map((l) => {
      const k = l.chave || norm(l.nome) + '|' + unEst(l.unidade), e = esc[k] || {};
      const o = achar(dO, l, null, e.orig), nomeEnt = o ? o.nome : String(l.nome).toUpperCase();
      const d = achar(dD, l, o ? o.nome : null, e.dest);
      const unO = o ? o.unidade : l.unidade, difUn = !!(d && unO && d.unidade && unEst(d.unidade) !== unEst(unO));
      const novoD = !d && dD && (dD.itens || []).some((i) => i.id === idItemEst(nomeEnt)); // existe com outra unidade
      return { chave: k, nome: l.nome, qtd: l.qtd, unidade: l.unidade, orig: resumo(o), dest: resumo(d), semOrigem: !dO, semDestino: !dD, unidadeDiferente: difUn || novoD,
        escolheuOrig: e.orig != null, escolheuDest: e.dest != null,
        sugOrig: !o && dO ? sugerirItens(dO.itens || [], l.nome) : [], sugDest: !d && dD ? sugerirItens(dD.itens || [], nomeEnt) : [] };
    });
  }
  // linhas: [{ nome, qtd, unidade }] → saídas no estoque da loja. Devolve { movs: [ids], feitos: [nomes], faltaram: [nomes] }
  // criar: (transferência) se a loja ainda não tem o item, cria com o nome do produto e deixa o saldo negativo,
  // para a saída e a entrada na outra loja ficarem sempre iguais
  function baixaEstoque(loja, linhas, motivo, obs, criar) {
    if (!estoqueRel(loja)) return { movs: [], feitos: [], faltaram: linhas.map((l) => l.nome), semEstoque: true };
    const doc = docEstoque(loja), movs = [], feitos = [], faltaram = [], itens = {}, criados = [];
    linhas.forEach((l) => {
      let it = (l.itemId && doc.itens.find((i) => i.id === l.itemId)) || itemVinculado(doc, l.nome) || acharItemEstoque(doc, l.nome, l.unidade) || mesmoItem(doc, l.nome);
      if (!it && criar && Number(l.qtd) > 0 && l.nome) {
        const id = idItemEst(l.nome);
        if (!doc.itens.some((i) => i.id === id)) {
          const p = mem.produtos.find((x) => idItemEst(x.nome) === id);
          it = { id, nome: String(l.nome).trim().toUpperCase(), grupo: p ? String(p.categoria || '').toUpperCase() : '', unidade: unEst(l.unidade) || 'UN', atual: 0, minimo: 0, custo: p && p.fiscal ? Number(p.fiscal.custo) || 0 : 0, controla: true };
          doc.itens.push(it); criados.push(it.nome);
        }
      }
      if (!it || !(Number(l.qtd) > 0)) { faltaram.push(l.nome); return; }
      it.atual = r4((Number(it.atual) || 0) - Number(l.qtd));
      movs.push(registrarMov(doc, it, 'saida', -Number(l.qtd), motivo, obs)); feitos.push(it.nome);
      // o item exato que saiu (para entrar igual na outra loja)
      itens[norm(l.nome) + '|' + unEst(l.unidade)] = { nome: it.nome, unidade: it.unidade || '', grupo: it.grupo || '', custo: Number(it.custo) || 0 };
    });
    if (movs.length) salvarEstoqueRel(loja, doc);
    return { movs, feitos, faltaram, itens, criados };
  }
  // linhas: [{ nome, qtd, unidade }] → entradas no estoque da loja (cria o item se a loja ainda não tem)
  function entradaEstoque(loja, linhas, motivo, obs) {
    const doc = docEstoque(loja), movs = [], feitos = [], faltaram = [], criados = [];
    linhas.forEach((l) => {
      if (!(Number(l.qtd) > 0) || !l.nome) return;
      const mo = l.modelo; // transferência: o item tem de ser o mesmo da loja de origem (nome, unidade e grupo)
      let it = (l.itemId && doc.itens.find((i) => i.id === l.itemId)) || (mo && itemVinculado(doc, mo.nome)) || itemVinculado(doc, l.nome);
      if (!it) it = mo ? (doc.itens.find((i) => i.id === idItemEst(mo.nome) && (!mo.unidade || !i.unidade || unEst(i.unidade) === unEst(mo.unidade))) || null) : acharItemEstoque(doc, l.nome, l.unidade);
      if (!it) {
        const nome = mo ? mo.nome : l.nome, id = idItemEst(nome);
        it = doc.itens.find((i) => i.id === id) || mesmoItem(doc, l.nome) || null; // existe com outra unidade: vale o item (e a unidade) desta loja
      }
      if (!it) {
        const nome = mo ? mo.nome : l.nome, id = idItemEst(nome);
        it = { id, nome: String(nome).trim().toUpperCase(), grupo: (mo ? mo.grupo : l.grupo) || '', unidade: unEst(mo ? mo.unidade : l.unidade) || 'UN', atual: 0, minimo: 0, custo: mo ? Number(mo.custo) || 0 : 0, controla: true, contadoEm: new Date().toISOString() };
        doc.itens.push(it); criados.push({ id: it.id, nome: it.nome, qtd: Number(l.qtd), de: l.nome });
      } else if (mo) { if (!it.grupo && mo.grupo) it.grupo = mo.grupo; if (!(Number(it.custo) > 0) && mo.custo) it.custo = mo.custo; }
      it.atual = r4((Number(it.atual) || 0) + Number(l.qtd));
      movs.push(registrarMov(doc, it, 'entrada', Number(l.qtd), motivo, obs)); feitos.push(it.nome);
    });
    doc.itens.sort((a, b) => String(a.grupo).localeCompare(String(b.grupo), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    if (movs.length) salvarEstoqueRel(loja, doc);
    return { movs, feitos, faltaram, criados };
  }
  // corrige uma pendência de transferência: lança a quantidade no item escolhido (entrada ou saída) e guarda o vínculo
  function lancarPendencia(loja, tipo, nome, itemId, qtd, motivo, obs) {
    if (!estoqueRel(loja)) return null;
    const doc = docEstoque(loja), it = doc.itens.find((i) => i.id === itemId); if (!it || !(qtd > 0)) return null;
    const q = tipo === 'saida' ? -qtd : qtd;
    it.atual = r4((Number(it.atual) || 0) + q);
    const mv = registrarMov(doc, it, tipo === 'saida' ? 'saida' : 'entrada', q, motivo, obs);
    doc.vinculos = doc.vinculos || {}; if (itemId !== idItemEst(nome)) doc.vinculos[norm(nome)] = itemId;
    salvarEstoqueRel(loja, doc); return mv;
  }
  // itens com a mesma identificação em várias lojas, mas unidade diferente (ex.: KG numa, UN na outra)
  function diferencasUnidade() {
    const por = new Map(), ls = lojas().map((l) => l.nome).filter((n) => estoqueRel(n)), mz = (matriz() || {}).nome;
    ls.forEach((loja) => (estoqueRel(loja).itens || []).forEach((i) => { if (i.controla === false) return; const u = unEst(i.unidade) || ''; let x = por.get(i.id); if (!x) por.set(i.id, x = { id: i.id, nome: i.nome, grupo: i.grupo || '', lojas: {} }); x.lojas[loja] = { un: u, atual: Number(i.atual) || 0 }; }));
    return Array.from(por.values()).filter((x) => new Set(Object.values(x.lojas).map((v) => v.un).filter(Boolean)).size > 1).map((x) => {
      const cont = {}; Object.values(x.lojas).forEach((v) => { if (v.un) cont[v.un] = (cont[v.un] || 0) + 1; });
      const padrao = (mz && x.lojas[mz] && x.lojas[mz].un) || Object.entries(cont).sort((a, b) => b[1] - a[1])[0][0];
      return Object.assign(x, { padrao, unidades: Object.keys(cont) });
    }).sort((a, b) => String(a.grupo).localeCompare(String(b.grupo), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  }
  // deixa o item com a mesma unidade em todas as lojas (o saldo não muda; fator opcional converte o saldo das lojas que estavam diferentes)
  function padronizarUnidade(id, un, fatores) {
    const U = unEst(un); let n = 0;
    lojas().map((l) => l.nome).filter((l) => estoqueRel(l)).forEach((loja) => {
      const atual = estoqueRel(loja), it0 = (atual.itens || []).find((i) => i.id === id); if (!it0 || unEst(it0.unidade) === U) return;
      const doc = docEstoque(loja), it = doc.itens.find((i) => i.id === id), de = unEst(it.unidade), f = fatores && Number(fatores[de]) > 0 ? Number(fatores[de]) : 1;
      it.unidade = U;
      if (f !== 1) { const antes = Number(it.atual) || 0, novo = r4(antes * f); it.atual = novo; registrarMov(doc, it, 'ajuste', r4(novo - antes), 'Unidade padronizada ' + de + ' → ' + U + ' (×' + String(f).replace('.', ',') + ')', ''); if (Number(it.custo) > 0) it.custo = Math.round(Number(it.custo) / f * 10000) / 10000; }
      else registrarMov(doc, it, 'ajuste', 0, 'Unidade padronizada ' + de + ' → ' + U, '');
      salvarEstoqueRel(loja, doc); n++;
    });
    return n;
  }
  // deixa os itens das outras lojas iguais aos da loja de referência (nome, grupo e unidade; o saldo não muda)
  function igualarItensA(ref) {
    const R = estoqueRel(ref); if (!R) return 0; const B = new Map((R.itens || []).map((i) => [i.id, i])); let n = 0;
    lojas().map((l) => l.nome).filter((l) => l !== ref && estoqueRel(l)).forEach((loja) => {
      const doc = docEstoque(loja); let mud = 0;
      doc.itens.forEach((it) => { const b = B.get(it.id); if (!b) return;
        const de = [];
        if ((b.grupo || '') && it.grupo !== b.grupo) { it.grupo = b.grupo; de.push('grupo'); }
        if (b.unidade && unEst(it.unidade) !== unEst(b.unidade)) { de.push('unidade ' + it.unidade + ' → ' + b.unidade); it.unidade = b.unidade; }
        if (b.nome && it.nome !== b.nome) { it.nome = b.nome; de.push('nome'); }
        if (de.length) { registrarMov(doc, it, 'ajuste', 0, 'Igualado a ' + ref + ': ' + de.join(', '), ''); mud++; } });
      if (mud) { salvarEstoqueRel(loja, doc); n += mud; }
    });
    return n;
  }
  // junta um item criado sem querer com o item certo: passa o saldo e deixa o criado sem controle
  function juntarItens(loja, deId, paraId) {
    const doc = docEstoque(loja), de = doc.itens.find((i) => i.id === deId), para = doc.itens.find((i) => i.id === paraId); if (!de || !para || de === para) return false;
    const q = r4(Number(de.atual) || 0);
    if (q) { de.atual = 0; registrarMov(doc, de, 'ajuste', -q, 'Juntado com ' + para.nome, ''); para.atual = r4((Number(para.atual) || 0) + q); registrarMov(doc, para, 'ajuste', q, 'Juntado de ' + de.nome, ''); }
    de.controla = false; de.juntadoEm = para.id;
    doc.vinculos = doc.vinculos || {}; doc.vinculos[norm(de.nome)] = para.id;
    salvarEstoqueRel(loja, doc); return true;
  }
  // desfaz várias movimentações de uma vez (ex.: requisição reaberta ou excluída)
  function estornarLote(loja, ids, motivo) {
    if (!estoqueRel(loja) || !ids || !ids.length) return 0;
    const doc = docEstoque(loja); let n = 0;
    ids.forEach((id) => {
      const mv = doc.manuais.find((x) => x.id === id); if (!mv || mv.estornado) return;
      const it = doc.itens.find((i) => i.id === mv.itemId); if (!it) return;
      it.atual = r4((Number(it.atual) || 0) - mv.qtd);
      mv.estornado = { em: new Date().toISOString(), por: perfil ? perfil.nome : '' };
      registrarMov(doc, it, 'estorno', -mv.qtd, motivo || ('Estorno de ' + mv.tipo), mv.obs); n++;
    });
    if (n) salvarEstoqueRel(loja, doc);
    return n;
  }
  // m: { itemId? , nome (para item novo), grupo, unidade, tipo: 'entrada'|'saida'|'ajuste', qtd (positiva; no ajuste é o saldo contado), motivo, obs }
  function movimentarEstoque(loja, m) {
    const doc = docEstoque(loja), r = aplicarMov(doc, m);
    if (r.ok) salvarEstoqueRel(loja, doc);
    return r;
  }
  // vários ajustes/entradas/saídas de uma vez (um só salvamento): lista de { itemId, tipo, qtd, motivo, obs }
  function movimentarVarios(loja, movs) {
    const doc = docEstoque(loja), res = movs.map((m) => aplicarMov(doc, m));
    if (res.some((r) => r.ok)) salvarEstoqueRel(loja, doc);
    return res;
  }
  function aplicarMov(doc, m) {
    const qtd = Number(m.qtd);
    if (!(qtd >= 0) || (m.tipo !== 'ajuste' && !(qtd > 0))) return { ok: false, erro: 'Informe a quantidade.' };
    let it = m.itemId ? doc.itens.find((i) => i.id === m.itemId) : null;
    if (!it && m.nome) { const id = idItemEst(m.nome); it = doc.itens.find((i) => i.id === id); if (!it) { if (m.tipo !== 'entrada') return { ok: false, erro: 'Escolha um item da lista.' }; it = { id, nome: String(m.nome).trim().toUpperCase(), grupo: (m.grupo || '').trim().toUpperCase(), unidade: (m.unidade || 'UN').toUpperCase(), atual: 0, minimo: 0, custo: 0, controla: true, contadoEm: new Date().toISOString() }; doc.itens.push(it); doc.itens.sort((a, b) => String(a.grupo).localeCompare(String(b.grupo), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR')); } }
    if (!it) return { ok: false, erro: 'Escolha um item.' };
    let delta;
    if (m.tipo === 'ajuste') { delta = qtd - (Number(it.atual) || 0); it.atual = r4(qtd); it.contadoEm = new Date().toISOString(); it.contadoPor = perfil ? perfil.nome : ''; }
    else {
      delta = m.tipo === 'entrada' ? qtd : -qtd;
      // compra com o valor unitário pago: o custo do item vira a média ponderada (saldo antigo × custo antigo + compra)
      const vu = Number(m.custo);
      if (m.tipo === 'entrada' && vu > 0) { const a = Math.max(0, Number(it.atual) || 0), ca = Number(it.custo) || 0; it.custo = Math.round((a > 0 && ca > 0 ? (a * ca + qtd * vu) / (a + qtd) : vu) * 10000) / 10000; it.ultimaCompra = { valor: vu, em: new Date().toISOString(), qtd }; }
      it.atual = r4((Number(it.atual) || 0) + delta);
    }
    const idMov = registrarMov(doc, it, m.tipo, delta, m.motivo, m.obs);
    if (m.tipo === 'entrada' && Number(m.custo) > 0) { const mv = doc.manuais.find((x) => x.id === idMov); if (mv) { mv.custo = Number(m.custo); mv.valor = Math.round(Number(m.custo) * qtd * 100) / 100; } }
    return { ok: true, item: it, delta, mov: idMov };
  }
  // Desfaz uma movimentação feita no app (devolve a diferença ao saldo)
  function estornarMov(loja, movId) {
    const doc = docEstoque(loja), mv = doc.manuais.find((x) => x.id === movId);
    if (!mv || mv.estornado) return false;
    const it = doc.itens.find((i) => i.id === mv.itemId); if (!it) return false;
    it.atual = r4((Number(it.atual) || 0) - mv.qtd);
    mv.estornado = { em: new Date().toISOString(), por: perfil ? perfil.nome : '' };
    registrarMov(doc, it, 'estorno', -mv.qtd, 'Estorno de ' + mv.tipo, mv.nome);
    salvarEstoqueRel(loja, doc);
    return true;
  }
  // ----- Inventário por PRODUTO (todos os produtos, por categoria). Rascunho compartilhado; ao finalizar ajusta o estoque -----
  const unidadeProd = (p, it) => (it && it.unidade) || p.unidadeEstoque || (p.fiscal && p.fiscal.unidade) || 'UN';
  function itemDoProduto(doc, p) {
    const alvo = idItemEst(p.nome); if (!alvo || !doc) return null;
    return doc.itens.find((i) => i.id === alvo) || doc.itens.find((i) => i.id.startsWith(alvo + '-') || alvo.startsWith(i.id + '-')) || null;
  }
  // linhas do inventário: [{ pid, nome, categoria, unidade, sistema, contado (null = não contado), dif, situacao }]
  // texto do que entrou no inventário: '' = completo; senão 'Queijos, Bebidas + 2 itens'
  function alcanceInventario(inv) {
    const e = inv && inv.escopo; if (!e) return '';
    const ps = (e.pids || []).map((id) => (produto(id) || {}).nome).filter(Boolean);
    const partes = (e.cats || []).slice();
    if (ps.length) partes.push(ps.length <= 3 ? ps.join(', ') : ps.slice(0, 2).join(', ') + ' + ' + (ps.length - 2) + ' itens');
    return partes.join(', ');
  }
  function linhasInventario(loja, escopoFolha) {
    const doc = estoqueRel(loja), c = (doc && doc.inventario && doc.inventario.contas) || {}, e = escopoFolha !== undefined ? escopoFolha : doc && doc.inventario && doc.inventario.escopo;
    const dentro = (p) => !e || (e.cats || []).includes(p.categoria || 'Sem categoria') || (e.pids || []).includes(p.id);
    return produtos().filter(dentro).map((p) => {
      const it = itemDoProduto(doc, p), sistema = it ? Number(it.atual) || 0 : 0, cc = c[p.id];
      const contado = cc != null ? Number(cc.q) : null, dif = contado == null ? null : r4(contado - sistema);
      return { pid: p.id, nome: p.nome, categoria: p.categoria || 'Sem categoria', unidade: String(unidadeProd(p, it)).toUpperCase(), sistema, contado, dif, por: cc ? cc.por : '',
        situacao: contado == null ? 'nao' : Math.abs(dif) < 1e-9 ? 'bateu' : dif < 0 ? 'faltou' : 'sobrou', custo: (p.fiscal && Number(p.fiscal.custo)) || (it ? Number(it.custo) || 0 : 0) };
    }).sort((a, b) => a.categoria.localeCompare(b.categoria, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR'));
  }
  // escopo (opcional): { cats: [categorias], pids: [ids de produtos] } — inventário só de um grupo ou de alguns itens
  function iniciarInventario(loja, escopo) {
    const doc = docEstoque(loja);
    if (doc.inventario && doc.inventario.base === 'produtos') return doc.inventario;
    const esc = escopo && ((escopo.cats || []).length || (escopo.pids || []).length) ? { cats: (escopo.cats || []).slice(), pids: (escopo.pids || []).slice() } : null;
    doc.inventario = { id: uid(), base: 'produtos', iniciadoEm: new Date().toISOString(), por: perfil ? perfil.nome : '', contas: {} };
    if (esc) doc.inventario.escopo = esc;
    salvarEstoqueRel(loja, doc, { inv: true });
    return doc.inventario;
  }
  // valor: número ou null (apaga a contagem do produto)
  function contarInventario(loja, pid, valor) {
    const doc = docEstoque(loja); if (!doc.inventario) return false;
    if (valor == null || valor === '') delete doc.inventario.contas[pid];
    else doc.inventario.contas[pid] = { q: r4(valor), por: perfil ? perfil.nome : '', em: new Date().toISOString() };
    const agora = new Date().toISOString(); doc.inventario.atualizadoEm = agora;
    // grava só a contagem deste produto (não o documento inteiro): rápido no celular e não esbarra em quem grava junto
    const id = idEstoqueRel(loja), path = 'estoqueSaipos/' + id;
    mem.estoque.set(id, Object.assign({}, doc, { id, atualizadoEm: agora }));
    const conta = doc.inventario.contas[pid] ? clone(doc.inventario.contas[pid]) : null;
    escreverOp(path, () => {
      const F = typeof firebase !== 'undefined' && firebase.firestore ? firebase.firestore : null;
      if (F && F.FieldPath && F.FieldValue) return rdb.doc(path).update(new F.FieldPath('inventario', 'contas', pid), conta || F.FieldValue.delete(), new F.FieldPath('inventario', 'atualizadoEm'), agora, 'atualizadoEm', agora);
      return rdb.doc(path).update({ ['inventario.contas.' + pid]: conta, 'inventario.atualizadoEm': agora, atualizadoEm: agora });
    });
    return true;
  }
  function cancelarInventario(loja) { const doc = docEstoque(loja); delete doc.inventario; salvarEstoqueRel(loja, doc, { inv: true }); }
  // Finaliza: o saldo de cada produto contado vira o contado (cria o item no estoque se não existir).
  function finalizarInventario(loja, op) {
    const zerar = !!(op && op.zerarResto);
    let linhas = linhasInventario(loja); const doc = docEstoque(loja); if (!doc.inventario) return null;
    const agora = new Date().toISOString(), inv = doc.inventario;
    // "zerar o que não foi contado": os produtos sem contagem entram como 0
    if (zerar) { linhas.filter((l) => l.contado == null).forEach((l) => { inv.contas[l.pid] = { q: 0, por: perfil ? perfil.nome : '', em: agora, zerado: true }; }); linhas = linhasInventario(loja); }
    linhas.forEach((l) => {
      if (l.contado == null) return;
      const p = produto(l.pid); let it = itemDoProduto(doc, p);
      if (!it) { it = { id: idItemEst(p.nome), nome: p.nome.toUpperCase(), grupo: (p.categoria || '').toUpperCase(), unidade: l.unidade, atual: 0, minimo: 0, custo: l.custo || 0, controla: true }; doc.itens.push(it); }
      it.atual = l.contado; it.contadoEm = agora; it.contadoPor = perfil ? perfil.nome : '';
      if (l.dif) registrarMov(doc, it, 'ajuste', l.dif, 'Inventário', '');
    });
    // inventário completo + zerar: itens do estoque que não têm produto cadastrado também vão a 0
    let zerados = 0;
    if (zerar && !inv.escopo) (doc.itens || []).forEach((it) => { if (it.contadoEm === agora || it.controla === false) return; const a = Number(it.atual) || 0; if (!a) return; registrarMov(doc, it, 'ajuste', r4(-a), 'Inventário (não contado: zerado)', ''); it.atual = 0; it.contadoEm = agora; it.contadoPor = perfil ? perfil.nome : ''; zerados++; });
    doc.itens.sort((a, b) => String(a.grupo).localeCompare(String(b.grupo), 'pt-BR') || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    const conta = (s) => linhas.filter((l) => l.situacao === s).length;
    const resumo = { id: inv.id, base: 'produtos', loja, alcance: alcanceInventario(inv), iniciadoEm: inv.iniciadoEm, iniciadoPor: inv.por, finalizadoEm: agora, por: perfil ? perfil.nome : '',
      bateu: conta('bateu'), faltou: conta('faltou'), sobrou: conta('sobrou'), naoContados: conta('nao'),
      valorDif: Math.round(linhas.reduce((a, l) => a + (l.dif ? l.dif * l.custo : 0), 0) * 100) / 100, zerados, zerarResto: zerar,
      itens: linhas.map((l) => ({ nome: l.nome, categoria: l.categoria, unidade: l.unidade, sistema: l.sistema, contado: l.contado, dif: l.dif, situacao: l.situacao, custo: l.custo, por: l.por })) };
    doc.inventarios = [resumo].concat(doc.inventarios || []).slice(0, 12);
    delete doc.inventario;
    salvarEstoqueRel(loja, doc, { inv: true });
    return resumo;
  }
  // ----- CMV da loja num período -----
  // Real = estoque inicial (inventário) + compras + transferências recebidas + outras entradas − transferências enviadas − estoque final (inventário)
  // Teórico = saídas por venda da Saipos × custo. Transferências entre lojas não são consumo: saem de uma e entram na outra.
  // Valor do inventário: o que foi contado; o que não foi contado vale o saldo do sistema, ou 0 se o inventário zerou o resto.
  // custos (Map id → custo): quando vem, usa o custo de hoje nos dois inventários, para a troca de custo não virar consumo.
  const zerouResto = (r) => !!(r && (r.zerarResto || Number(r.zerados) > 0));
  function valorInventario(r, custos) {
    const z = zerouResto(r);
    return Math.round((r.itens || []).reduce((a, i) => { const q = i.contado != null ? Number(i.contado) : z ? 0 : Number(i.sistema) || 0; const c = (custos && custos.get(idItemEst(i.nome))) || Number(i.custo) || 0; return a + q * c; }, 0) * 100) / 100;
  }
  // Só inventário completo serve de início/fim do CMV real: sem escopo (grupo/itens), com a maior parte contada (ou o resto zerado) e não marcado para ficar fora.
  function inventarioCompleto(r) {
    if (!r || r.foraCmv || r.alcance) return false;
    const its = r.itens || [], cont = its.filter((i) => i.contado != null).length;
    return zerouResto(r) || (its.length > 0 && cont >= its.length * 0.5);
  }
  function marcarInventarioCmv(loja, id, fora) {
    const doc = docEstoque(loja); const r = (doc.inventarios || []).find((x) => x.id === id); if (!r) return false;
    if (fora) r.foraCmv = true; else delete r.foraCmv;
    salvarEstoqueRel(loja, doc); return true;
  }
  function cmvLoja(loja, de, ate, pares) {
    const doc = estoqueRel(loja); if (!doc) return { loja, semDados: true };
    // custo do item: o custo cadastrado no produto (o mesmo para todas as lojas); se o produto não tiver, o da Saipos da loja
    const custoProd = new Map(produtos().filter((p) => p.fiscal && Number(p.fiscal.custo) > 0).map((p) => [idItemEst(p.nome), Number(p.fiscal.custo)]));
    const custoItem = new Map((doc.itens || []).map((i) => [i.id, custoProd.get(i.id) || Number(i.custo) || 0]));
    const invs = (doc.inventarios || []).filter(inventarioCompleto).sort((a, b) => String(a.finalizadoEm).localeCompare(String(b.finalizadoEm)));
    const ini = invs.filter((r) => diaKey(new Date(r.finalizadoEm)) < de).pop() || invs.find((r) => diaKey(new Date(r.finalizadoEm)) >= de && diaKey(new Date(r.finalizadoEm)) <= ate);
    const fim = invs.filter((r) => diaKey(new Date(r.finalizadoEm)) <= ate).pop();
    // somas de movimentos num intervalo [d1, d2] (dias)
    const somar = (d1, d2, apos, ateQuando) => {
      const t = { compra: 0, transfEnt: 0, outrasEnt: 0, transfSai: 0, venda: 0, perdas: 0 };
      Object.entries(doc.diario || {}).forEach(([dia, x]) => { if (dia < d1 || dia > d2) return; t.compra += x.compra || 0; t.transfEnt += x.transfEnt || 0; t.outrasEnt += x.outrasEnt || 0; t.transfSai += x.transfSai || 0; t.venda += x.venda || 0; t.perdas += x.outrasSai || 0; });
      (doc.manuais || []).forEach((mv) => {
        if (mv.estornado || mv.tipo === 'estorno' || mv.tipo === 'ajuste') return;
        if (apos && mv.em <= apos) return; if (ateQuando && mv.em > ateQuando) return;
        const dia = diaKey(new Date(mv.em)); if (!apos && (dia < d1 || dia > d2)) return;
        if (/^produ/i.test(mv.motivo)) return; // produção só transforma insumo em porção dentro da loja
        const v = Math.abs(mv.qtd) * (custoItem.get(mv.itemId) || 0);
        if (/^transfer/i.test(mv.motivo)) { if (mv.qtd > 0) t.transfEnt += v; else t.transfSai += v; }
        else if (mv.qtd > 0) { if (/compra/i.test(mv.motivo)) t.compra += v; else t.outrasEnt += v; }
        else t.perdas += v;
      });
      Object.keys(t).forEach((k) => { t[k] = Math.round(t[k] * 100) / 100; });
      return t;
    };
    if (pares) { // CMV entre cada par de inventários seguidos, terminando dentro de [de, ate]
      const out = [];
      for (let k = 1; k < invs.length; k++) { const a0 = invs[k - 1], b0 = invs[k], df = diaKey(new Date(b0.finalizadoEm)); if (df < de || df > ate) continue;
        const mv = somar(diaKey(new Date(a0.finalizadoEm)), df, a0.finalizadoEm, b0.finalizadoEm), ei = valorInventario(a0, custoItem), ef = valorInventario(b0, custoItem);
        out.push({ invIni: a0.finalizadoEm, invFim: b0.finalizadoEm, ei, ef, mov: mv, real: Math.round((ei + mv.compra + mv.transfEnt + mv.outrasEnt - mv.transfSai - ef) * 100) / 100 }); }
      return out;
    }
    const teo = somar(de, ate);
    const out = { loja, de, ate, teorico: teo.venda, movPeriodo: teo };
    if (ini && fim && ini.id !== fim.id) {
      const di = diaKey(new Date(ini.finalizadoEm)), df = diaKey(new Date(fim.finalizadoEm));
      const mv = somar(di, df, ini.finalizadoEm, fim.finalizadoEm);
      const ei = valorInventario(ini, custoItem), ef = valorInventario(fim, custoItem);
      out.real = Math.round((ei + mv.compra + mv.transfEnt + mv.outrasEnt - mv.transfSai - ef) * 100) / 100;
      Object.assign(out, { ei, ef, invIni: ini.finalizadoEm, invFim: fim.finalizadoEm, mov: mv });
    } else out.faltaInventario = !ini ? 'inicial' : 'final';
    return out;
  }
  // Contagem geral: { itemId: quantidade contada }
  function contagemEstoque(nome, contas) {
    const atual = estoqueRel(nome); if (!atual) return 0;
    const doc = docEstoque(nome);
    const agora = new Date().toISOString(); let n = 0;
    doc.itens.forEach((it) => { if (contas[it.id] != null) { const d = (Number(contas[it.id]) || 0) - (Number(it.atual) || 0); it.atual = Number(contas[it.id]) || 0; it.contadoEm = agora; it.contadoPor = perfil ? perfil.nome : ''; registrarMov(doc, it, 'ajuste', d, 'Contagem', ''); n++; } });
    if (n) salvarEstoqueRel(nome, doc);
    return n;
  }
  // Contagem / mínimo de um item. contado: número ou null (não mexe); minimo: número ou null.
  function ajustarItemEstoque(nome, itemId, { contado, minimo, controla }) {
    if (!estoqueRel(nome)) return false;
    const doc = docEstoque(nome);
    const it = doc.itens.find((i) => i.id === itemId); if (!it) return false;
    if (contado != null) { const d = (Number(contado) || 0) - (Number(it.atual) || 0); it.atual = Number(contado) || 0; it.contadoEm = new Date().toISOString(); it.contadoPor = perfil ? perfil.nome : ''; registrarMov(doc, it, 'ajuste', d, 'Contagem', ''); }
    if (minimo != null) it.minimo = Math.max(0, Number(minimo) || 0);
    if (controla != null) it.controla = !!controla;
    salvarEstoqueRel(nome, doc);
    return true;
  }
  const estoqueLojas = () => Array.from(mem.estoque.values()).filter((d) => d.id !== '_status' && (vendoMatriz() || ehDaLoja(nomeEstoque(d.id) || '-'))).sort((a, b) => String(a.id).localeCompare(String(b.id)));
  // A matriz separa as requisições de todas as lojas; cada loja vê só as dela.
  const requisicoes = () => Array.from(mem.req.values()).filter((r) => vendoMatriz() || ehDaLoja(r.lojaNome || nomeEstoque(r.loja) || r.loja)).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const requisicao = (id) => mem.req.get(id) || null;
  function salvarReq(r) {
    r.atualizadoEm = new Date().toISOString();
    mem.req.set(r.id, r);
    const { id, ...corpo } = r;
    return escrever('requisicoes/' + id, corpo);
  }
  function novaReq(loja, itens) {
    const agora = new Date();
    const n = Array.from(mem.req.values()).filter((x) => x.dia === diaKey(agora)).length + 1;
    const r = { id: uid(), numero: 'R' + p2(agora.getDate()) + p2(agora.getMonth() + 1) + String(agora.getFullYear()).slice(2) + '-' + p2(n),
      criadoEm: agora.toISOString(), dia: diaKey(agora), loja, lojaNome: nomeEstoque(loja) || (lojaPorNome(loja) ? lojaPorNome(loja).nome : String(loja || '')), itens, status: 'aberta', criadoPor: perfil ? perfil.nome : '' };
    salvarReq(r);
    return r;
  }
  // ---------- lojas ----------
  const lojas = () => mem.config.lojas.slice();
  const lojaPorNome = (n) => mem.config.lojas.find((l) => norm(l.nome) === norm(n)) || null;
  const matriz = () => mem.config.lojas.find((l) => l.matriz) || mem.config.lojas[0] || null;
  function lojaDoCadastro() {
    const eu = perfil && mem.usuarios.find((u) => u.uid === perfil.uid);
    const n = (eu && eu.loja) || (perfil && perfil.loja);
    return (n && lojaPorNome(n) ? lojaPorNome(n).nome : (matriz() || {}).nome) || mem.config.ajustes.nome || '';
  }
  // Multiloja: cada pessoa trabalha numa loja por vez. O responsável fica preso à loja do cadastro;
  // dono e administradores escolhem qual loja estão vendo (fica guardado neste aparelho).
  const ehAdm = () => !perfil || perfil.papel === 'admin' || !!perfil.dono;
  // Lojas que a pessoa pode acessar: administrador, todas; responsável, as marcadas no cadastro (ou só a loja dele).
  function lojasPermitidas() {
    if (ehAdm()) return mem.config.lojas.map((l) => l.nome);
    const eu = mem.usuarios.find((u) => u.uid === perfil.uid) || perfil;
    const ls = (Array.isArray(eu.lojas) ? eu.lojas : []).map((n) => lojaPorNome(n)).filter(Boolean).map((l) => l.nome);
    return ls.length ? ls : [lojaDoCadastro()];
  }
  function minhaLoja() {
    const ok = lojasPermitidas();
    const vendo = ((pref.lojaVendoPor || {})[perfil ? perfil.uid : '-']) || (!perfil ? pref.lojaVendo : ''); // cada login guarda a sua
    if (vendo && lojaPorNome(vendo) && ok.some((n) => norm(n) === norm(vendo))) return lojaPorNome(vendo).nome;
    const cad = lojaDoCadastro();
    return ok.some((n) => norm(n) === norm(cad)) ? cad : ok[0] || cad;
  }
  function escolherLoja(nome) { if (!lojaPorNome(nome) || !lojasPermitidas().some((n) => norm(n) === norm(nome))) return false; pref.lojaVendoPor = Object.assign({}, pref.lojaVendoPor, { [perfil ? perfil.uid : '-']: lojaPorNome(nome).nome }); salvarPref(); return true; }
  const separar = () => mem.config.lojas.length > 1;
  const ehDaLoja = (n) => !separar() || norm(n || (matriz() || {}).nome) === norm(minhaLoja());
  const vendoMatriz = () => !separar() || (matriz() && norm(matriz().nome) === norm(minhaLoja()));
  const nomeEstoque = (id) => ((mem.config.saipos || {}).lojas || {})[id] || '';
  function salvarLoja(i, dados) {
    const ls = mem.config.lojas, nome = String(dados.nome || '').trim();
    if (!nome) return { ok: false, erro: 'Informe o nome da loja.' };
    if (ls.some((l, j) => j !== i && norm(l.nome) === norm(nome))) return { ok: false, erro: 'Já existe uma loja com esse nome.' };
    const cnpj = String(dados.cnpj || '').replace(/\D/g, '');
    if (cnpj && cnpj.length !== 14) return { ok: false, erro: 'O CNPJ precisa ter 14 números.' };
    const fmt = cnpj ? cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : '';
    const antigo = i >= 0 ? ls[i].nome : null;
    const l = Object.assign({}, i >= 0 ? ls[i] : {}, { nome, cnpj: fmt, matriz: i >= 0 ? !!ls[i].matriz : !ls.length });
    if (i >= 0) ls[i] = l; else ls.push(l);
    // renomeou: leva junto as pessoas e o nome nas lojas da Saipos
    if (antigo && norm(antigo) !== norm(nome)) {
      mem.usuarios.filter((u) => norm(u.loja) === norm(antigo)).forEach((u) => { u.loja = nome; const { uid, ...c } = u; escrever('usuarios/' + uid, c); });
      Object.keys(mem.config.saipos.lojas).forEach((k) => { if (norm(mem.config.saipos.lojas[k]) === norm(antigo)) mem.config.saipos.lojas[k] = nome; });
    }
    mem.config.unidades = ls.map((x) => x.nome);
    salvarConfig();
    return { ok: true };
  }
  // dados fiscais da loja (razão social, IE, endereço) usados na nota de transferência
  function salvarFiscalLoja(i, f) {
    const l = mem.config.lojas[i]; if (!l) return;
    l.fiscal = Object.assign({}, l.fiscal || {}, f);
    salvarConfig();
  }
  // dados fiscais do produto (NCM, unidade, custo) aprendidos na conferência da nota
  function salvarFiscalProduto(id, f, motivo) {
    const p = mem.produtos.find((x) => x.id === id); if (!p) return;
    const antes = Number((p.fiscal || {}).custo) || 0;
    p.fiscal = Object.assign({}, p.fiscal || {}, f);
    const mudou = f.custo != null && Math.abs((Number(f.custo) || 0) - antes) > 0.00005;
    if (mudou) anotarCusto(p, Number(f.custo) || 0, antes, motivo || f.custoFonte || 'Ajuste manual');
    const { id: _i, ...corpo } = p;
    escrever('produtos/' + id, corpo);
    if (mudou) recalcularPorcoes(p);
  }
  // ===== Custo da porção pela produção =====
  // Cada produção guarda o custo daquele dia (histórico no lançamento). O produto guarda o rendimento da última
  // produção (kg do insumo por porção) e o custo dele acompanha o custo atual do insumo; cada troca entra em custoHist.
  const ehInsumoBruto = (p) => /insumo|bruto|mat[eé]ria/i.test(String(p.categoria || ''));
  function anotarCusto(p, novo, antes, motivo) {
    p.custoHist = [{ em: new Date().toISOString(), custo: r4(novo), antes: r4(antes || 0), motivo: String(motivo || '').slice(0, 120), por: perfil ? perfil.nome : '' }].concat(p.custoHist || []).slice(0, 120);
  }
  function insumoSugerido(p) {
    if (!p || ehInsumoBruto(p)) return null;
    const ign = new Set(['porcao', 'porcoes', 'de', 'da', 'do', 'em', 'com', 'e', 'a', 'o', 'pct', 'kg', 'un']);
    const pal = norm(p.nome).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !ign.has(w));
    let melhor = null, nota = 0;
    produtos().filter(ehInsumoBruto).forEach((i) => {
      const n = norm(i.nome); const k = pal.filter((w) => n.includes(w)).length;
      if (k > nota || (k === nota && k > 0 && melhor && i.nome.length < melhor.nome.length)) { melhor = i; nota = k; }
    });
    return nota > 0 ? melhor : null;
  }
  function insumoDoProduto(p) { const id = p && p.rendimento && p.rendimento.insumoId; return id ? produto(id) : insumoSugerido(p); }
  // custo de uma produção: qtd (kg ou L do insumo) × custo atual do insumo ÷ porções
  function custoDaProducao(insumoId, qtd, porcoes) {
    const ins = insumoId ? produto(insumoId) : null, ck = ins ? Number((ins.fiscal || {}).custo) || 0 : 0;
    if (!ins || !(ck > 0) || !(qtd > 0) || !(porcoes > 0)) return null;
    return { insumoId: ins.id, insumoNome: ins.nome, custoKg: r4(ck), qtd, total: Math.round(qtd * ck * 100) / 100, porcao: r4(qtd * ck / porcoes) };
  }
  function definirCustoPorcao(p, valor, motivo, extra) {
    const antes = Number((p.fiscal || {}).custo) || 0;
    p.fiscal = Object.assign({}, p.fiscal || {}, { custo: valor, custoFonte: 'Produção', custoEm: new Date().toISOString() }, extra || {});
    if (Math.abs(valor - antes) > 0.00005) anotarCusto(p, valor, antes, motivo);
    const { id: _i, ...corpo } = p;
    escrever('produtos/' + p.id, corpo);
  }
  // insumo mudou de custo: as porções feitas dele acompanham (rendimento da última produção)
  function recalcularPorcoes(ins) {
    const ck = Number((ins.fiscal || {}).custo) || 0; if (!(ck > 0)) return;
    produtos().filter((p) => p.rendimento && p.rendimento.insumoId === ins.id && p.rendimento.qtdPorPorcao > 0).forEach((p) => {
      const novo = r4(ck * p.rendimento.qtdPorPorcao);
      if (Math.abs(novo - (Number((p.fiscal || {}).custo) || 0)) > 0.00005) definirCustoPorcao(p, novo, 'Custo do insumo ' + ins.nome + ' mudou para R$ ' + ck.toFixed(2).replace('.', ','));
    });
  }
  function tornarMatriz(i) { mem.config.lojas.forEach((l, j) => { l.matriz = j === i; }); salvarConfig(); }
  function excluirLoja(i) { mem.config.lojas.splice(i, 1); if (mem.config.lojas.length && !mem.config.lojas.some((l) => l.matriz)) mem.config.lojas[0].matriz = true; mem.config.unidades = mem.config.lojas.map((x) => x.nome); salvarConfig(); }
  // ===== Pedidos de fornecedores (entregas da semana) =====
  // O romaneio (PDF ou foto) vai na coleção "anexos", cortado em partes de até ~700 mil caracteres (limite do documento).
  const PARTE = 700000;
  const pedidos = () => Array.from(mem.pedidos.values()).filter((p) => p.tipo !== 'cotacao' && ehDaLoja(p.loja)).sort((a, b) => String(a.dia).localeCompare(String(b.dia)) || String(a.criadoEm).localeCompare(String(b.criadoEm)));
  const pedido = (id) => mem.pedidos.get(id) || null;
  function salvarPedido(p) {
    p.atualizadoEm = new Date().toISOString();
    mem.pedidos.set(p.id, p);
    const { id, ...corpo } = p;
    emitir('dados');
    return escrever('pedidos/' + id, corpo);
  }
  // ===== Cotações (pedido da semana): itens com estoque e quanto pedir, preços de cada fornecedor e os pedidos gerados =====
  // (guardadas na coleção dos pedidos, com tipo 'cotacao': mesmas permissões das lojas)
  // a cotação é só de Boa Viagem: quem tem acesso a Boa Viagem (ou admin) vê e cria, seja qual for a loja que está vendo
  // entrega com nota sem pedido entra sempre no estoque de Boa Viagem (a loja escolhida serve só para o financeiro); pedido normal entra na loja do pedido
  const lojaEstoquePedido = (q) => q && q.semPedido ? lojaCotacao() : ((q && q.loja) || minhaLoja());
  const lojaCotacao = () => { const l = lojaPorNome('Boa Viagem') || mem.config.lojas.find((x) => /boa\s*viagem/i.test(x.nome)) || matriz(); return l ? l.nome : 'Boa Viagem'; };
  // o que cada responsável pode acessar (admin acessa tudo). Guardado como lista do que está BLOQUEADO: quem não tem nada marcado acessa tudo
  const ACESSOS = [['etiquetas', 'Produção e etiquetas'], ['produtos', 'Produtos'], ['transf', 'Transferências'], ['nfe', 'Emitir NF-e da transferência'], ['req', 'Requisição'], ['estoque', 'Estoque e inventário'], ['pedidos', 'Pedidos'], ['cotacoes', 'Cotação'], ['relatorio', 'Relatório']];
  function temAcesso(k) { if (ehAdm()) return true; const eu = mem.usuarios.find((u) => u.uid === perfil.uid) || perfil; return !(Array.isArray(eu.semAcesso) ? eu.semAcesso : []).includes(k); }
  const podeCotar = () => temAcesso('cotacoes') && (ehAdm() || lojasPermitidas().some((n) => norm(n) === norm(lojaCotacao())));
  // ----- Fichas técnicas (da Saipos) -----
  // cada ficha: { id, nome, sabor, tamanho, itens:[{insId, nome, q}], variacoes:[{par, itens}], produtos:[nomes] }
  function fichasTecnicas() {
    if (mem.fichasCache) return mem.fichasCache;
    const f = mem.fichasSaipos; if (!f || !(f.fichas || f.porcoes)) return (mem.fichasCache = { lista: [], atualizadoEm: null });
    let fichas = [], insumos = {}, menu = { menu: [], ci: {}, ch: {} };
    try { fichas = JSON.parse(f.fichas || '[]'); insumos = JSON.parse(f.insumos || '{}'); menu = JSON.parse(f.menu || '{}'); } catch (e) { return (mem.fichasCache = { lista: [], atualizadoEm: f.atualizadoEm, erro: true }); }
    const ivProd = {}; (menu.menu || []).forEach(([id, nome, cat, vars]) => (vars || []).forEach((v) => { ivProd[v[0]] = { produto: nome, variacao: v[2] }; }));
    const aj = mem.fichasAjustes || {};
    if (f.porcoes) { // formato novo: cada ficha da Saipos tem suas porções (GRANDE, MEDIA, CIDADE…) com os recheios e os produtos/opções que dão baixa
      let porc = [], insP = {};
      try { porc = JSON.parse(f.porcoes); insP = JSON.parse(f.insumosPorcoes || '{}'); } catch (e) { return (mem.fichasCache = { lista: [], atualizadoEm: f.atualizadoEm, erro: true }); }
      const TAM = { GRANDE: 'Grande', MEDIA: 'Média', 'MÉDIA': 'Média', CIDADE: 'Cidade' }, ORD = { Grande: 1, 'Média': 2, Cidade: 3 };
      const lista = [];
      porc.forEach(([id, nome, porcoes]) => {
        const n = String(nome).trim(); if (/POR[CÇ][AÃ]O/i.test(n)) return; // fichas de porções (ingrediente beneficiado) não entram
        const sabor = n.replace(/\s+M[EÉ]DIA$/i, '').replace(/^ROMAEU\b/i, 'ROMEU');
        (porcoes || []).forEach(([desc, its, vars]) => {
          const tam = TAM[String(desc).trim().toUpperCase()] || (String(desc).charAt(0).toUpperCase() + String(desc).slice(1).toLowerCase());
          const fid = id + ':' + String(desc).trim().toUpperCase(), ajF = aj[fid] || {};
          const itens = Object.keys(Object.assign({}, its, ajF)).map((k) => ({ insId: k, nome: insP[k] || insumos[k] || ('insumo ' + k), q: ajF[k] != null ? Number(ajF[k]) : Number(its[k]) || 0, ajustado: ajF[k] != null && Number(ajF[k]) !== Number(its[k]) })).filter((i) => i.q > 0 || i.ajustado);
          const pares = {}; (vars || []).forEach(([iv, ch]) => { pares[iv + ':' + (ch == null ? 'null' : ch)] = Object.fromEntries(itens.map((i) => [i.insId, i.q])); });
          const prods = Array.from(new Set((vars || []).map(([iv]) => (ivProd[iv] || {}).produto).filter(Boolean)));
          lista.push({ id: fid, nome: sabor + ' · ' + tam, sabor, tamanho: tam, ordTam: ORD[tam] || 9, itens, variacoes: [], produtos: prods, pares });
        });
      });
      lista.sort((a, b) => a.sabor.localeCompare(b.sabor, 'pt-BR') || a.ordTam - b.ordTam);
      return (mem.fichasCache = { lista, atualizadoEm: f.atualizadoEm, origem: f.origem, insumos: Object.assign({}, insumos, insP), menu });
    }
    const lista = fichas.map(([id, nome, pares]) => {
      const perf = {}; // perfil (conjunto insumo:qtd) mais comum = a ficha "padrão"
      Object.entries(pares || {}).forEach(([par, its]) => { const k = JSON.stringify(Object.entries(its).sort()); (perf[k] = perf[k] || { its, pares: [] }).pares.push(par); });
      const ord = Object.values(perf).sort((a, b) => b.pares.length - a.pares.length);
      const base = ord[0] ? ord[0].its : {};
      const ajF = aj[String(id)] || {};
      const itens = Object.keys(Object.assign({}, base, ajF)).filter((k) => !(ajF[k] === null)).map((k) => ({ insId: k, nome: insumos[k] || ('insumo ' + k), q: ajF[k] != null ? Number(ajF[k]) : Number(base[k]) || 0, ajustado: ajF[k] != null && Number(ajF[k]) !== Number(base[k]) }));
      const n = String(nome).trim(), media = /\bM[EÉ]DIA$/i.test(n) || itens.some((i) => /\bM[EÉ]DIA\b/i.test(i.nome)); // a Saipos tem fichas médias sem "MEDIA" no nome: vê pela mussarela média
      const prods = Array.from(new Set(Object.keys(pares || {}).map((par) => (ivProd[par.split(':')[0]] || {}).produto).filter(Boolean)));
      return { id: String(id), nome: n, sabor: n.replace(/\s+M[EÉ]DIA$/i, ''), tamanho: media ? 'Média' : 'Grande', itens, variacoes: ord.slice(1).map((o) => ({ pares: o.pares.length, itens: Object.entries(o.its).map(([k, q]) => ({ nome: insumos[k] || k, q })) })), produtos: prods, pares };
    }).sort((a, b) => a.sabor.localeCompare(b.sabor, 'pt-BR') || a.tamanho.localeCompare(b.tamanho));
    return (mem.fichasCache = { lista, atualizadoEm: f.atualizadoEm, origem: f.origem, insumos, menu });
  }
  // TESTE: resumo das vendas do dia puxado pela API da Saipos (o robô grava em config/testeVendasApi); só leitura
  async function testeVendasApi() {
    if (!rdb || modo !== 'nuvem') return mem.testeVendas || null;
    try { const x = await rdb.doc('config/testeVendasApi').get(); return x.exists ? x.data() : null; } catch (e) { return null; }
  }
  // mapa "produto|opção" → ficha, montado das ligações da Saipos (pelo nome, vale para todas as lojas)
  function contextoVendas() {
    const F = fichasTecnicas(), N = (t) => norm(t).replace(/\s+/g, ' ').trim(), N2 = (t) => norm(t).replace(/[^a-z0-9]/g, '');
    const ivN = {}; ((F.menu || {}).menu || []).forEach(([id, nome, cat, vars]) => (vars || []).forEach((v) => { ivN[v[0]] = nome; }));
    const ci = (F.menu || {}).ci || {}, mapa = {};
    F.lista.forEach((f) => Object.keys(f.pares || {}).forEach((p) => { const [iv, ch] = p.split(':'); const k = N(ivN[iv] || '#' + iv) + '|' + (ch === 'null' ? '' : N(ci[ch] || '#' + ch)); if (!mapa[k]) mapa[k] = f; }));
    const ign = new Set(((mem.fichasAjustes || {})._ignorar || []).map((x) => N(x)));
    // nome vendido na Saipos → item do estoque com outro nome (ex.: "Água normal" → "ÁGUA SEM GÁS")
    const vinc = {}; Object.entries((mem.fichasAjustes || {})._vinculos || {}).forEach(([k, v]) => { vinc[N2(k)] = v; });
    return { N, N2, mapa, ign, vinc, temFichas: F.lista.length > 0 };
  }
  // o que UMA linha vendida (produto + opções escolhidas, quantidade q) consome. somar(nomeDoItem, qtd); sem(nome, q) para o que não achou
  function consumirLinha(ctx, itensEst, prod, chs, q, somar, sem) {
    const { N, N2, mapa } = ctx;
    if (ctx.ign.has(N(prod))) return 'ignorado';
    let usou = false, pizzas = 0;
    chs.forEach((c) => {
      const f = mapa[N(prod) + '|' + N(c)]; if (f) { usou = true; pizzas += q; f.itens.forEach((i) => somar(i.nome, i.q * q)); return; }
      // opção sem ficha: bebida do combo, borda… baixa 1 do item do estoque com o mesmo nome; massa não tem estoque
      const nomeC = String(c).replace(/^P\d+\s*-\s*/i, ''); if (/massa/i.test(nomeC)) return;
      const alvoC = ctx.vinc[N2(nomeC)] || nomeC, it = itensEst.find((i) => N2(i.nome) === N2(alvoC)); if (it) somar(it.nome, q); else sem('Opção: ' + nomeC, q);
    });
    if (!usou && mapa[N(prod) + '|']) { usou = true; pizzas += q; mapa[N(prod) + '|'].itens.forEach((i) => somar(i.nome, i.q * q)); }
    if (!usou) { const alvoP = ctx.vinc[N2(prod)] || prod, it = itensEst.find((i) => N2(i.nome) === N2(alvoP)); if (it) { usou = true; somar(it.nome, q); } } // bebida e item vendido direto: 1 por unidade
    if (!usou) sem(prod, q);
    return pizzas;
  }
  // aplica as fichas técnicas nas vendas (por nome do produto + sabor escolhido) e diz o que baixaria de cada item, por loja. Não mexe no estoque.
  function consumoPelasVendas(T) {
    const ctx = contextoVendas();
    let L = {}, C = {}, V = {}; try { L = JSON.parse(T.linhas || '{}'); C = JSON.parse(T.cancelados || '{}'); V = JSON.parse(T.vendas || '{}'); } catch (e) { /* nada */ }
    const out = {};
    Object.keys(L).forEach((loja) => {
      const doc = estoqueRel(loja), itensEst = (doc && doc.itens) || [];
      const r = { vendas: V[loja] || 0, cancelados: C[loja] || 0, itens: {}, semFicha: {}, pizzas: 0 };
      const somar = (nome, q) => { r.itens[nome] = Math.round(((r.itens[nome] || 0) + q) * 1000) / 1000; };
      const sem = (n, q) => { r.semFicha[n] = (r.semFicha[n] || 0) + q; };
      Object.entries(L[loja]).forEach(([k, q]) => {
        const [prod, esc] = k.split('||'), chs = esc ? esc.split('##') : [];
        const x = consumirLinha(ctx, itensEst, prod, chs, q, somar, sem);
        if (x === 'ignorado') r.ignorados = (r.ignorados || 0) + q; else r.pizzas += x;
      });
      out[loja] = r;
    });
    return out;
  }
  // ===== Baixa das vendas pela API da Saipos =====
  // O robô do Google guarda as vendas CONCLUÍDAS de hoje e de ontem em config/vendasApi-<loja>-<dia> (venda → linhas).
  // Aqui cada venda baixa uma vez só (marcada "api:<venda>:<versão>" na movimentação, motivo Venda). Se a venda some
  // (cancelada) ou muda, sai a diferença: o estoque volta. Item contado depois da venda não é mexido (regra da contagem).
  const slugLoja = (n) => norm(n).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  let aplicandoApi = false;
  async function aplicarVendasApi(forcar) {
    const cfg = mem.vendasApiCfg;
    if (!rdb || modo !== 'nuvem' || !cfg || !cfg.ativo || !perfil || perfil.papel !== 'admin' || aplicandoApi) return null;
    const ctx = contextoVendas(); if (!ctx.temFichas) return null;
    aplicandoApi = true;
    // um aparelho por vez: trava de 3 minutos em config/vendasApiTrava (dois celulares abertos não baixam a mesma venda duas vezes)
    if (typeof rdb.runTransaction === 'function') {
      const ref = rdb.doc('config/vendasApiTrava'), eu = (perfil.uid || perfil.email || perfil.nome || '?') + ':' + Math.random().toString(36).slice(2, 8);
      let ok = false;
      try { ok = await rdb.runTransaction(async (t) => { const d = await t.get(ref), v = d.exists ? d.data() : {}; if (v.ate && v.ate > Date.now()) return false; t.set(ref, { ate: Date.now() + 180000, por: eu }); return true; }); } catch (e) { ok = false; }
      if (!ok) { aplicandoApi = false; return null; }
    }
    const res = { lojas: {}, em: new Date().toISOString() };
    try {
      const hoje = diaKey(new Date()), dias = [-4, -3, -2, -1, 0].map((k) => diaKey(addDias(new Date(), k))).filter((d) => d >= (cfg.desde || hoje)); // até 4 dias atrás: se ninguém abrir o app num dia, baixa depois
      for (const loja of (cfg.lojas || [])) {
        const doc = estoqueRel(loja); if (!doc) continue;
        const itensEst = doc.itens || [], unid = new Map(itensEst.map((i) => [norm(i.nome), i.unidade || '']));
        for (const dia of dias) {
          let x; try { x = await rdb.doc('config/vendasApi-' + slugLoja(loja) + '-' + dia).get(); } catch (e) { continue; }
          if (!x.exists) continue;
          let vendas = {}; try { vendas = JSON.parse(x.data().vendas || '{}'); } catch (e) { continue; }
          // o que já foi baixado de cada venda (pelas movimentações guardadas do dia)
          cacheMovsSaipos.delete(loja + '|' + dia);
          const movs = await movsSaipos(loja, dia, dia), feito = {}, emDe = {};
          movs.forEach((m) => { const mt = /^api:([^:]+):/.exec(m.ident || ''); if (!mt) return; const v = mt[1], f = feito[v] = feito[v] || {}; f[m.nome] = Math.round(((f[m.nome] || 0) - Number(m.qtd)) * 10000) / 10000; emDe[v] = emDe[v] || m.em; });
          const linhas = [], semF = {};
          new Set(Object.keys(vendas).concat(Object.keys(feito))).forEach((v) => {
            const alvo = {}, venda = vendas[v];
            if (venda) Object.entries(venda.l || {}).forEach(([k, q]) => { const [prod, esc] = k.split('||'); consumirLinha(ctx, itensEst, prod, esc ? esc.split('##') : [], Number(q) || 0, (n, qq) => { alvo[n] = Math.round(((alvo[n] || 0) + qq) * 10000) / 10000; }, (n, qq) => { semF[n] = (semF[n] || 0) + qq; }); });
            const ja = feito[v] || {}, nomes = new Set(Object.keys(alvo).concat(Object.keys(ja)));
            const ver = hashTxt(JSON.stringify(Object.keys(alvo).sort().map((n) => [n, alvo[n]])));
            const em = venda && venda.em ? new Date(venda.em).toISOString() : emDe[v] || new Date().toISOString();
            nomes.forEach((n) => { const d = Math.round(((alvo[n] || 0) - (ja[n] || 0)) * 10000) / 10000; if (d) linhas.push({ em, nome: n, grupo: '', motivo: d > 0 ? 'Venda' : 'Venda cancelada', qtd: -d, unidade: unid.get(norm(n)) || '', custo: 0, ident: 'api:' + v + ':' + ver, obs: 'Saipos (API) · venda ' + v }); });
          });
          if (linhas.length) importarMovimentos(loja, linhas, { arquivo: 'Saipos API · vendas', de: dia, ate: dia });
          const r = res.lojas[loja] = res.lojas[loja] || { vendas: 0, linhas: 0, semFicha: {} };
          r.vendas += Object.keys(vendas).length; r.linhas += linhas.length; Object.entries(semF).forEach(([n, q]) => { r.semFicha[n] = (r.semFicha[n] || 0) + q; });
        }
      }
      mem.vendasApiUltima = res; emitir('dados');
      return res;
    } finally { aplicandoApi = false; }
  }
  // CMV TEÓRICO pelas vendas da API: cada venda × ficha técnica × custo atual de cada item. Faturamento = valor das vendas (quando o robô manda).
  async function cmvTeorico(loja, de, ate) {
    const r = { loja, custo: 0, fat: 0, temFat: false, vendas: 0, dias: {}, itens: {}, semCusto: {}, semFicha: {} };
    if (!rdb || modo !== 'nuvem') return r;
    const ctx = contextoVendas(), doc = estoqueRel(loja), itensEst = (doc && doc.itens) || [];
    const custoDe = new Map(itensEst.map((i) => [norm(i.nome), Number(i.custo) || 0]));
    const hoje = diaKey(new Date());
    for (let d = deKey(de); diaKey(d) <= ate && diaKey(d) <= hoje; d = addDias(d, 1)) {
      const dia = diaKey(d);
      let x; try { x = await rdb.doc('config/vendasApi-' + slugLoja(loja) + '-' + dia).get(); } catch (e) { continue; }
      if (!x.exists) continue;
      let vendas = {}; try { vendas = JSON.parse(x.data().vendas || '{}'); } catch (e) { continue; }
      const dd = r.dias[dia] = { custo: 0, fat: 0, vendas: 0 };
      Object.values(vendas).forEach((v) => {
        dd.vendas++; if (Number(v.v) > 0) { dd.fat += Number(v.v); r.temFat = true; }
        Object.entries(v.l || {}).forEach(([k, q]) => {
          const [prod, esc] = k.split('||');
          consumirLinha(ctx, itensEst, prod, esc ? esc.split('##') : [], Number(q) || 0, (n, qq) => {
            const c = custoDe.get(norm(n)) || 0, val = c * qq;
            dd.custo += val; const it = r.itens[n] = r.itens[n] || { qtd: 0, valor: 0, custo: c }; it.qtd += qq; it.valor += val;
            if (!c) r.semCusto[n] = (r.semCusto[n] || 0) + qq;
          }, (n, qq) => { r.semFicha[n] = (r.semFicha[n] || 0) + qq; });
        });
      });
      dd.custo = Math.round(dd.custo * 100) / 100; dd.fat = Math.round(dd.fat * 100) / 100;
      r.custo += dd.custo; r.fat += dd.fat; r.vendas += dd.vendas;
    }
    r.custo = Math.round(r.custo * 100) / 100; r.fat = Math.round(r.fat * 100) / 100;
    return r;
  }
  function vendasApiInfo() { return { cfg: mem.vendasApiCfg || null, ultima: mem.vendasApiUltima || null }; }
  // produtos vendidos que não entram na conta do consumo (ex.: combo que não existe mais)
  function ignorarVendaProduto(nome, sim) {
    const aj = Object.assign({}, mem.fichasAjustes || {}), l = new Set(aj._ignorar || []);
    if (sim === false) Array.from(l).filter((x) => norm(x) === norm(nome)).forEach((x) => l.delete(x)); else l.add(String(nome).trim());
    aj._ignorar = Array.from(l); mem.fichasAjustes = aj; mem.fichasCache = null; emitir('dados');
    return escrever('config/fichasAjustes', aj);
  }
  // liga um nome vendido na Saipos a um item do estoque (vale para todas as lojas); item vazio desfaz
  function vincularVendaItem(nomeVenda, nomeItem) {
    const aj = Object.assign({}, mem.fichasAjustes || {}), v = Object.assign({}, aj._vinculos || {});
    Object.keys(v).filter((k) => norm(k) === norm(nomeVenda)).forEach((k) => delete v[k]);
    if (nomeItem) v[String(nomeVenda).trim()] = String(nomeItem).trim();
    aj._vinculos = v; mem.fichasAjustes = aj; mem.fichasCache = null; emitir('dados');
    return escrever('config/fichasAjustes', aj);
  }
  function ajustarFicha(id, itens) {
    // itens: { insId: qtd | null (tirar) }
    const aj = Object.assign({}, mem.fichasAjustes || {}); aj[String(id)] = itens; mem.fichasAjustes = aj; mem.fichasCache = null; emitir('dados');
    return escrever('config/fichasAjustes', aj);
  }
  const cotacoes = () => Array.from(mem.pedidos.values()).filter((c) => c.tipo === 'cotacao' && podeCotar() && norm(c.loja) === norm(lojaCotacao())).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const cotacao = (id) => { const c = mem.pedidos.get(id); return c && c.tipo === 'cotacao' ? c : null; };
  function salvarCotacao(c) { c.tipo = 'cotacao'; c.atualizadoEm = new Date().toISOString(); mem.pedidos.set(c.id, c); const { id, ...corpo } = c; emitir('dados'); return escrever('pedidos/' + id, corpo); }
  function novaCotacao(loja) { const c = { id: uid(), loja, dia: diaKey(new Date()), criadoEm: new Date().toISOString(), por: perfil ? perfil.nome : '', status: 'aberta', itens: [], fornecedores: [], escolhas: {} }; salvarCotacao(c); return c; }
  // link para o fornecedor preencher os preços: documento público só com os itens da cotação (sem estoque nem valores internos)
  // grava direto (sem a fila) para o app saber se o link foi criado de verdade
  function salvarLinkCotacao(token, dados) { if (!rdb || modo !== 'nuvem') return escrever('respostasCotacao/' + token, dados); return rdb.doc('respostasCotacao/' + token).set(clone(dados)); }
  // fornecedores que se cadastraram sozinhos pelo link único (lista de transmissão)
  function ouvirLinkGeral(geral, cb) { if (!rdb || modo !== 'nuvem') return () => {}; return rdb.collection('respostasCotacao').where('geral', '==', geral).onSnapshot((q) => cb(q.docs.map((d) => Object.assign({ token: d.id }, clone(d.data())))), () => cb([])); }
  function ouvirLinkCotacao(token, cb) { if (!rdb || modo !== 'nuvem') return () => {}; return rdb.doc('respostasCotacao/' + token).onSnapshot((d) => cb(d.exists ? clone(d.data()) : null), () => cb(null)); }
  function excluirCotacao(id) { mem.pedidos.delete(id); emitir('dados'); return escrever('pedidos/' + id, null); }
  // Número sequencial do pedido de compra (um contador só para todas as lojas, no banco)
  const maiorSeq = () => Array.from(mem.pedidos.values()).reduce((a, p) => Math.max(a, Number(p.seq) || 0), 0);
  async function proximoNumeroPedido() {
    if (modo === 'nuvem' && rdb) {
      try {
        const ref = rdb.doc('config/contadores');
        return await rdb.runTransaction(async (tx) => { const d = await tx.get(ref); const n = Math.max(Number((d.exists && d.data().pedido) || 0), maiorSeq()) + 1; tx.set(ref, { pedido: n }, { merge: true }); return n; });
      } catch (e) { /* sem internet: segue pelo maior número conhecido */ }
    }
    return maiorSeq() + 1;
  }
  // Pedidos antigos sem número: numera na ordem em que foram cadastrados (feito uma vez, por um administrador)
  let numerando = false;
  async function numerarPedidosAntigos() {
    if (numerando || modo !== 'nuvem' || !(!perfil || perfil.papel === 'admin')) return 0;
    const sem = Array.from(mem.pedidos.values()).filter((p) => !p.seq && p.tipo !== 'cotacao').sort((a, b) => String(a.criadoEm).localeCompare(String(b.criadoEm)));
    if (!sem.length) return 0;
    numerando = true;
    try { for (const p of sem) { p.seq = await proximoNumeroPedido(); salvarPedido(p); } } finally { numerando = false; }
    return sem.length;
  }
  const numPedido = (p) => p && p.seq ? String(p.seq).padStart(4, '0') : '';
  function novoPedido(dados) {
    const agora = new Date();
    return Object.assign({ id: uid(), criadoEm: agora.toISOString(), criadoPor: perfil ? perfil.nome : '', fornecedor: '', loja: minhaLoja(), dia: diaKey(agora),
      numero: '', obs: '', anexos: [], status: 'aguardando', recebidoPor: '', recebidoEm: '', obsRecebimento: '' }, dados || {});
  }
  function excluirPedido(id) {
    const p = mem.pedidos.get(id); if (!p) return;
    (p.anexos || []).forEach((a) => excluirAnexo(a));
    [p.nf && p.nf.anexo, p.boleto && p.boleto.anexo].filter(Boolean).forEach((a) => excluirAnexo(a));
    mem.pedidos.delete(id); emitir('dados');
    escrever('pedidos/' + id, null);
  }
  // envio das contas a pagar para o app Financeiro: ligado/desligado pelo administrador (desligado = segura e manda depois)
  // ligaEm: liga sozinho nesse dia; desde: só entregas conferidas desse dia em diante vão ao financeiro
  const finCfg = () => mem.config.financeiro || {};
  const financeiroLigado = () => { const c = finCfg(); return c.ligaEm ? diaKey(new Date()) >= c.ligaEm : !!c.ativo; };
  const financeiroDesde = () => finCfg().desde || '';
  const financeiroVale = (p) => !financeiroDesde() || (p && p.recebidoEm ? diaKey(new Date(p.recebidoEm)) : diaKey(new Date())) >= financeiroDesde();
  function ligarFinanceiro(v, extra) { mem.config.financeiro = Object.assign({ desde: finCfg().desde || '' }, { ativo: !!v, ligaEm: '', em: new Date().toISOString(), por: perfil ? perfil.nome : '' }, extra || {}); return salvarConfig(); }
  // ===== Produtos da nota → produtos do estoque (lembra por fornecedor/CNPJ) =====
  const palavrasNf = (t) => new Set(norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !/^\d+$/.test(w)));
  // ===== Unidades da nota × unidade do estoque (ex.: 1 CX = 12 UN) =====
  const UN_SIN = { UND: 'UN', UNID: 'UN', UNIDADE: 'UN', U: 'UN', UNI: 'UN', PC: 'UN', PEC: 'UN', PECA: 'UN', KGS: 'KG', QUILO: 'KG', GR: 'G', GRS: 'G', LT: 'L', LTS: 'L', LITRO: 'L', CXA: 'CX', CAIXA: 'CX', CXS: 'CX', PACOTE: 'PCT', PCTE: 'PCT', PT: 'PCT', FARDO: 'FD', FDO: 'FD', BALDE: 'BD', BL: 'BD', DUZIA: 'DZ', GL: 'GL', GALAO: 'GL', SC: 'SC', SACO: 'SC', BAN: 'BD', BDJ: 'BDJ', BANDEJA: 'BDJ' };
  const unNorm = (u) => { const x = norm(u).toUpperCase().replace(/[^A-Z]/g, ''); return UN_SIN[x] || x || 'UN'; };
  function fatorUn(unNf, unEst, desc) {
    const a = unNorm(unNf), b = unNorm(unEst);
    if (a === b) return { fator: 1, certeza: 'igual' };
    const fixo = { 'KG>G': 1000, 'G>KG': 0.001, 'L>ML': 1000, 'ML>L': 0.001, 'DZ>UN': 12 }[a + '>' + b];
    if (fixo) return { fator: fixo, certeza: 'igual' };
    // tenta tirar da descrição: "C/12", "CX 12X1L", "12 UN", "FD 6X2L"
    const d = norm(desc || '').toUpperCase(); let m = d.match(/\bC\s*\/\s*(\d{1,3})\b/) || d.match(/\b(\d{1,3})\s*X\s*\d/) || d.match(/\b(\d{1,3})\s*(?:UN|UND|UNID)\b/);
    if (m && Number(m[1]) > 1 && b === 'UN') return { fator: Number(m[1]), certeza: 'parecido' };
    // "CX 5KG" com estoque em KG
    m = b === 'KG' && d.match(/\b(\d+(?:[.,]\d+)?)\s*KG\b/); if (m) return { fator: Number(m[1].replace(',', '.')), certeza: 'parecido' };
    return { fator: 0, certeza: '' };
  }
  const convLembrada = (cnpj, it) => { const c = (mem.config && mem.config.nfConv) || {}; return c[String(cnpj || '') + '|' + (it.itemId || '') + '|' + unNorm(it.un)] || null; };
  // NCM de cada item do estoque: o que já veio ligado em notas conferidas e o NCM cadastrado no produto de mesmo nome
  function ncmsDoEstoque(loja) {
    const doc = estoqueRel(loja) || { itens: [] }, tem = new Set(doc.itens.map((i) => i.id)), por = {};
    const add = (ncm, id, peso) => { ncm = String(ncm || '').replace(/\D/g, ''); if (ncm.length !== 8 || !tem.has(id)) return; por[ncm] = por[ncm] || {}; por[ncm][id] = (por[ncm][id] || 0) + peso; };
    Object.entries((mem.config && mem.config.nfNcm) || {}).forEach(([ncm, m]) => Object.entries(m || {}).forEach(([id, n]) => add(ncm, id, 2 * n)));
    mem.produtos.forEach((p) => { const f = p.fiscal || {}; if (f.ncm) add(f.ncm, idItemEst(p.nome), 1); });
    return por;
  }
  function ligarItensNf(loja, cnpj, itens) {
    const doc = estoqueRel(loja) || { itens: [], vinculos: {} }, tem = new Set(doc.itens.map((i) => i.id)), vinc = doc.vinculos || {};
    const ncmIdx = ncmsDoEstoque(loja);
    const lem = (mem.config && mem.config.nfVinc) || {}, chave = (it) => [String(cnpj || '') + '|c:' + norm(it.codigo || ''), String(cnpj || '') + '|' + norm(it.desc || '')];
    return itens.map((it) => {
      let itemId = '', certeza = '';
      const lembrado = chave(it).map((k) => lem[k]).find((x) => x !== undefined && (x === '' || tem.has(x)));
      if (lembrado !== undefined) { itemId = lembrado; certeza = 'lembrado'; }
      if (!certeza) { const k = norm(it.desc || ''), c = [vinc[k], idItemEst(it.desc || '')].find((x) => x && tem.has(x)); if (c) { itemId = c; certeza = 'nome'; } }
      if (!certeza) {
        const A = palavrasNf(it.desc); let best = '', sc = 0;
        const mesmoNcm = (ncmIdx[String(it.ncm || '').replace(/\D/g, '')]) || {};
        doc.itens.forEach((i) => { const B = palavrasNf(i.nome); let n = 0; A.forEach((w) => { if (B.has(w)) n++; else if (w.length >= 4 && [...B].some((x) => x.length >= 4 && (x.startsWith(w.slice(0, 4)) && w.startsWith(x.slice(0, 4))))) n += 0.5; }); const v = n / Math.max(1, Math.min(A.size, B.size)) + (mesmoNcm[i.id] ? 0.3 : 0); if (v > sc) { sc = v; best = i.id; } });
        if (sc >= 0.5) { itemId = best; certeza = 'parecido'; }
        else { const ids = Object.keys(mesmoNcm); if (ids.length === 1) { itemId = ids[0]; certeza = 'ncm'; } } // só um item do estoque com esse NCM: sugere
      }
      return Object.assign({}, it, { itemId, certeza });
    });
  }
  function lembrarItensNf(cnpj, itens) {
    const lem = Object.assign({}, (mem.config && mem.config.nfVinc) || {});
    itens.forEach((it) => { if (it.ignorar === undefined && !it.itemId) return; const v = it.ignorar ? '' : it.itemId; lem[String(cnpj || '') + '|' + norm(it.desc || '')] = v; if (it.codigo) lem[String(cnpj || '') + '|c:' + norm(it.codigo)] = v; });
    mem.config.nfVinc = lem;
    const conv = Object.assign({}, (mem.config && mem.config.nfConv) || {});
    itens.forEach((it) => { if (it.ignorar || !it.itemId || !(Number(it.fator) > 0)) return; conv[String(cnpj || '') + '|' + it.itemId + '|' + unNorm(it.un)] = Number(it.fator); });
    mem.config.nfConv = conv;
    const nn = Object.assign({}, (mem.config && mem.config.nfNcm) || {});
    itens.forEach((it) => { const n = String(it.ncm || '').replace(/\D/g, ''); if (it.ignorar || !it.itemId || n.length !== 8) return; nn[n] = Object.assign({}, nn[n] || {}); nn[n][it.itemId] = (nn[n][it.itemId] || 0) + 1; });
    mem.config.nfNcm = nn; salvarConfig();
  }
  // itens da NF que já entraram pela planilha da Saipos (exatos)
  async function itensNfSaipos(loja, numero, dia) {
    const base = deKey(dia || diaKey(new Date())), doc = estoqueRel(loja) || { itens: [], vinculos: {} }, vinc = doc.vinculos || {};
    let movs = []; try { movs = await movsSaipos(loja, diaKey(addDias(base, -15)), diaKey(addDias(base, 10))); } catch (e) { movs = []; }
    const por = new Map();
    movs.filter((m) => Number(m.qtd) > 0 && /(\bnf\b|nota)/i.test(m.motivo || '') && String(Number(String(m.ident || '').replace(/\D/g, '') || -1)) === String(numero)).forEach((m) => {
      const id = vinc[norm(m.nome)] || idItemEst(m.nome), x = por.get(id) || { desc: m.nome, codigo: '', un: m.unidade || '', qtd: 0, vUnit: Number(m.custo) || 0, vTot: 0, fonte: 'saipos', itemId: doc.itens.some((i) => i.id === id) ? id : '', certeza: 'saipos' };
      x.qtd = Math.round((x.qtd + Number(m.qtd)) * 1000) / 1000; x.vTot = Math.round(x.qtd * x.vUnit * 100) / 100; por.set(id, x);
    });
    return Array.from(por.values());
  }
  // ===== Entrada no estoque pela conferência do pedido (o que chegou de verdade, com o número da NF) =====
  function itemEstoqueDoPedido(loja, pi) {
    const doc = estoqueRel(loja); if (!doc) return '';
    const tem = new Set(doc.itens.map((i) => i.id)), vinc = doc.vinculos || {}, lig = (mem.config && mem.config.pedidoVinc) || {};
    const prod = pi.produtoId ? produto(pi.produtoId) : null;
    const nomes = [pi.itemEst ? '#' + pi.itemEst : '', prod && prod.nome, pi.nome, pi.produtoNome, pi.nomeCot].filter(Boolean);
    for (const n of nomes) {
      if (n[0] === '#' && tem.has(n.slice(1))) return n.slice(1);
      const k = norm(n), c = [lig[k], vinc[k], idItemEst(n)].filter(Boolean).find((x) => tem.has(x)); if (c) return c;
    }
    return '';
  }
  function itensSemEstoqueNoPedido(id) {
    const q = mem.pedidos.get(id); if (!q || (q.nfItens || []).length) return [];
    return (q.conferencia || []).map((c, k) => ({ k, c })).filter((x) => x.c.recebida > 0 && !itemEstoqueDoPedido(lojaEstoquePedido(q), Object.assign({}, (q.itens || [])[x.k] || {}, { nome: x.c.nome, produtoId: x.c.produtoId }))).map((x) => ({ k: x.k, nome: x.c.nome, recebida: x.c.recebida, unidade: x.c.unidade }));
  }
  // escolhas: { k: itemId | '' (não dar entrada) } para os itens que o app não ligou sozinho
  function entradaPedido(id, escolhas) {
    const q = mem.pedidos.get(id); if (!q || (!q.conferencia && !(q.nfItens || []).length)) return { n: 0 };
    if (q.entradaEstoque && !q.entradaEstoque.desfeita) return { n: 0, ja: true };
    const loja = lojaEstoquePedido(q), nf = q.nf && q.nf.numero ? q.nf.numero : '';
    const obs = [nf ? 'NF ' + nf : (q.nf && q.nf.semNota ? 'sem nota' : ''), 'Pedido nº ' + numPedido(q), q.fornecedor].filter(Boolean).join(' · ');
    const lig = Object.assign({}, (mem.config && mem.config.pedidoVinc) || {}); let mudouLig = false;
    const movs = [], pulados = [], jaSaipos = [];
    if (Array.isArray(q.nfItens) && q.nfItens.length) {
      const lidas = (estoqueRel(loja) || {}).nfsLidas || {};
      // o que quem conferiu pesou/contou e o valor que pôs valem mais que a leitura da foto (o XML é exato e fica como está)
      const doConf = {}; (q.conferencia || []).forEach((c, k) => { const pi = Object.assign({}, (q.itens || [])[k] || {}, { nome: c.nome, produtoId: c.produtoId }); const id = itemEstoqueDoPedido(loja, pi); if (id && !doConf[id]) doConf[id] = { qtd: c.recebidaEst != null ? Number(c.recebidaEst) || 0 : Number(c.recebida) || 0, preco: c.precoEst > 0 ? Number(c.precoEst) : Number(c.preco) || 0, usado: false }; });
      q.nfItens.forEach((it0) => {
        let it = it0; const cf = it0.fonte !== 'xml' && it0.itemId && doConf[it0.itemId];
        if (cf) { if (cf.usado) return; cf.usado = true; it = Object.assign({}, it0, { qtd: cf.qtd, vUnit: cf.preco > 0 ? cf.preco : (Number(it0.vUnit) || 0) / (Number(it0.fator) > 0 ? Number(it0.fator) : 1), fator: 1 }); }
        if (it.ignorar || !(Number(it.qtd) > 0)) { if (!it.ignorar) pulados.push(it.desc); return; }
        if (!it.itemId) { pulados.push(it.desc); return; }
        const nfI = it.nf || nf; // item de outra nota da mesma entrega
        if (it.fonte === 'saipos' || (nfI && Object.keys(lidas).some((x) => x.startsWith(nfI + '|' + it.itemId + '|')))) { jaSaipos.push(it.desc); return; }
        const f = Number(it.fator) > 0 ? Number(it.fator) : 1, qE = Math.round(Number(it.qtd) * f * 1000) / 1000;
        const obsI = it.nf && it.nf !== nf ? ['NF ' + it.nf, 'Pedido nº ' + numPedido(q), q.fornecedor].join(' · ') : obs;
        const r = movimentarEstoque(loja, { itemId: it.itemId, tipo: 'entrada', qtd: qE, motivo: 'Entrada por NF', obs: obsI + (f !== 1 ? ' · ' + fmtNum(Number(it.qtd)) + ' ' + unNorm(it.un) + ' × ' + fmtNum(f) : ''), custo: Number(it.vUnit) > 0 ? Math.round(Number(it.vUnit) / f * 10000) / 10000 : undefined });
        if (r.ok) movs.push({ mov: r.mov, itemId: it.itemId, nome: r.item.nome, qtd: qE, unidade: r.item.unidade });
      });
      q.entradaEstoque = { em: new Date().toISOString(), por: perfil ? perfil.nome : '', loja, movs, pulados, jaSaipos, pelaNota: true };
      salvarPedido(q); return { n: movs.length, pulados, jaSaipos };
    }
    q.conferencia.forEach((c, k) => {
      if (!(c.recebida > 0)) return;
      const pi = Object.assign({}, (q.itens || [])[k] || {}, { nome: c.nome, produtoId: c.produtoId });
      let itemId = escolhas && escolhas[k] !== undefined ? escolhas[k] : itemEstoqueDoPedido(loja, pi);
      if (escolhas && escolhas[k]) { lig[norm(c.nome)] = escolhas[k]; mudouLig = true; }
      if (!itemId) { pulados.push(c.nome); return; }
      const lidas = (estoqueRel(loja) || {}).nfsLidas || {};
      if (nf && Object.keys(lidas).some((x) => x.startsWith(nf + '|' + itemId + '|'))) { jaSaipos.push(c.nome); return; } // essa NF já entrou pela importação da Saipos
      const conv = c.recebidaEst != null && c.unidadeRec && unNorm(c.unidadeRec) !== unNorm(c.unidadeEst);
      const pr = conv ? Number(c.precoEst) : Number(c.preco) > 0 ? Number(c.preco) : Number(pi.preco), qE = conv ? Number(c.recebidaEst) : c.recebida;
      const r = movimentarEstoque(loja, { itemId, tipo: 'entrada', qtd: qE, motivo: 'Entrada por NF', obs: obs + (conv ? ' · chegou ' + fmtNum(c.recebida) + ' ' + c.unidadeRec + ' × ' + fmtNum(c.fator) : ''), custo: pr > 0 ? pr : undefined });
      if (r.ok) movs.push({ mov: r.mov, itemId, nome: r.item.nome, qtd: qE, unidade: r.item.unidade });
    });
    if (mudouLig) { mem.config.pedidoVinc = lig; salvarConfig(); }
    q.entradaEstoque = { em: new Date().toISOString(), por: perfil ? perfil.nome : '', loja, movs, pulados, jaSaipos };
    salvarPedido(q);
    return { n: movs.length, pulados, jaSaipos };
  }
  function desfazerEntradaPedido(id) {
    const q = mem.pedidos.get(id); if (!q || !q.entradaEstoque || q.entradaEstoque.desfeita) return 0;
    let n = 0; (q.entradaEstoque.movs || []).forEach((m) => { if (m.mov && estornarMov(q.entradaEstoque.loja, m.mov)) n++; });
    q.entradaEstoque.desfeita = { em: new Date().toISOString(), por: perfil ? perfil.nome : '' };
    salvarPedido(q); return n;
  }
  // ===== Nota fiscal do pedido: a pessoa fotografa a DANFE (e/ou digita o número/chave) na conferência; o app guarda e concilia
  // com as linhas "Entrada por NF" que vêm da Saipos com o mesmo número. =====
  function lerChaveNfe(txt) {
    const d = String(txt || '').replace(/\D/g, '');
    if (d.length === 44) {
      let soma = 0, peso = 2; for (let i = 42; i >= 0; i--) { soma += Number(d[i]) * peso; peso = peso === 9 ? 2 : peso + 1; }
      const r = soma % 11, dv = r < 2 ? 0 : 11 - r;
      return { chave: d, valida: dv === Number(d[43]), uf: d.slice(0, 2), emissao: '20' + d.slice(2, 4) + '-' + d.slice(4, 6), cnpj: d.slice(6, 20), modelo: d.slice(20, 22), serie: String(Number(d.slice(22, 25))), numero: String(Number(d.slice(25, 34))) };
    }
    if (d.length >= 1 && d.length <= 9) return { chave: '', valida: true, numero: String(Number(d)) };
    return null;
  }
  function salvarNfPedido(id, nf) {
    const p = mem.pedidos.get(id); if (!p) return null;
    if (p.nf && p.nf.anexo && nf.anexo && p.nf.anexo.id !== nf.anexo.id) excluirAnexo(p.nf.anexo);
    p.nf = Object.assign({}, p.nf || {}, nf, { em: new Date().toISOString(), por: perfil ? perfil.nome : '' });
    salvarPedido(p); return p.nf;
  }
  function tirarNfPedido(id) { const p = mem.pedidos.get(id); if (!p || !p.nf) return; if (p.nf.anexo) excluirAnexo(p.nf.anexo); delete p.nf; salvarPedido(p); }
  // concilia: itens do pedido × linhas da NF importadas da Saipos (mesmo número, até 15 dias antes/10 depois da entrega)
  async function conciliarNfPedido(p) {
    if (!p || !p.nf || !p.nf.numero) return null;
    const loja = p.loja || minhaLoja(), base = deKey(p.dia || diaKey(new Date()));
    const de = diaKey(addDias(base, -15)), ate = diaKey(addDias(base, 10));
    let movs = []; try { movs = await movsSaipos(loja, de, ate); } catch (e) { movs = []; }
    const doc = estoqueRel(loja) || { itens: [], vinculos: {} }, vinc = doc.vinculos || {};
    const idDe = (n) => vinc[norm(n)] || idItemEst(n), nomeItem = new Map((doc.itens || []).map((i) => [i.id, i.nome]));
    const linhas = movs.filter((m) => Number(m.qtd) > 0 && /(\bnf\b|nota)/i.test(m.motivo || '') && String(Number(String(m.ident || '').replace(/\D/g, '') || -1)) === String(p.nf.numero));
    const porItem = new Map();
    linhas.forEach((m) => { const id = idDe(m.nome); const x = porItem.get(id) || { id, nome: nomeItem.get(id) || m.nome, unidade: m.unidade || '', qtd: 0, custo: Number(m.custo) || 0, usada: false }; x.qtd = Math.round((x.qtd + Number(m.qtd)) * 1000) / 1000; porItem.set(id, x); });
    const pal = (t) => new Set(norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 2));
    const parecido = (a, b) => { const A = pal(a), B = pal(b); let c = 0; A.forEach((w) => { if (B.has(w)) c++; }); return c / Math.max(1, Math.min(A.size, B.size)); };
    const nf = Array.from(porItem.values());
    const itens = (p.itens || []).map((i) => {
      const prod = i.produtoId ? produto(i.produtoId) : null, nomes = [i.nome, i.produtoNome, prod && prod.nome].filter(Boolean);
      let x = nf.find((n) => !n.usada && nomes.some((k) => idItemEst(k) === n.id));
      if (!x) { let best = null, sc = 0; nf.filter((n) => !n.usada).forEach((n) => { const v = Math.max.apply(null, nomes.map((k) => parecido(k, n.nome))); if (v > sc) { sc = v; best = n; } }); if (sc >= 0.5) x = best; }
      if (x) x.usada = true;
      const pedida = Number(i.qtd) || 0, cf = (p.conferencia || []).find((c) => c.nome === i.nome), recebida = cf ? cf.recebida : null;
      const sit = !x ? 'naoveio' : Math.abs(x.qtd - pedida) < 0.001 ? 'ok' : x.qtd < pedida ? 'menos' : 'mais';
      const preco = Number(i.preco) || 0, precoDif = !!(x && preco && x.custo && Math.abs(x.custo - preco) / preco > 0.02);
      return { nome: i.nome, unidade: i.unidade || '', pedida, recebida, preco, nf: x ? { nome: x.nome, qtd: x.qtd, unidade: x.unidade, custo: x.custo } : null, sit, precoDif };
    });
    const fora = nf.filter((n) => !n.usada).map((n) => ({ nome: n.nome, qtd: n.qtd, unidade: n.unidade, custo: n.custo }));
    const valorNf = Math.round(nf.reduce((a, n) => a + n.qtd * (n.custo || 0), 0) * 100) / 100;
    return { achou: linhas.length > 0, itens, fora, valorNf, problemas: itens.filter((x) => x.sit !== 'ok' || x.precoDif).length + fora.length };
  }
  function salvarAnexo(pedidoId, nome, tipo, dataUrl) {
    const aid = uid(), b64 = String(dataUrl).split(',')[1] || '', partes = Math.max(1, Math.ceil(b64.length / PARTE));
    for (let i = 0; i < partes; i++) {
      const doc = { pedido: pedidoId, ordem: i, partes, nome, tipo, dados: b64.slice(i * PARTE, (i + 1) * PARTE) };
      if (modo === 'nuvem') escrever('anexos/' + aid + '_' + i, doc); else mem.anexos.set(aid + '_' + i, doc);
    }
    if (modo !== 'nuvem') salvarLocal();
    return { id: aid, nome, tipo, partes, tamanho: Math.round(b64.length * 0.75), em: new Date().toISOString() };
  }
  function excluirAnexo(a) {
    for (let i = 0; i < (a.partes || 1); i++) { if (modo === 'nuvem') escrever('anexos/' + a.id + '_' + i, null); else mem.anexos.delete(a.id + '_' + i); }
    if (modo !== 'nuvem') salvarLocal();
  }
  async function lerAnexo(a) {
    const ids = Array.from({ length: a.partes || 1 }, (_, i) => a.id + '_' + i);
    let pedacos;
    if (modo === 'nuvem') { await pendentes(); pedacos = await Promise.all(ids.map((k) => rdb.doc('anexos/' + k).get().then((d) => (d.exists ? d.data().dados : '')))); }
    else pedacos = ids.map((k) => (mem.anexos.get(k) || {}).dados || '');
    const b64 = pedacos.join('');
    if (!b64) throw new Error('Arquivo não encontrado');
    return 'data:' + (a.tipo || 'application/octet-stream') + ';base64,' + b64;
  }
  const fornecedores = () => Array.from(new Set(pedidos().map((p) => String(p.fornecedor || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  function excluirReq(id) { mem.req.delete(id); escrever('requisicoes/' + id, null); }
  function excluirTransf(id) { mem.transf.delete(id); escrever('transferencias/' + id, null); }

  const categorias = () => mem.config.categorias.slice().sort((a, b) => a.localeCompare(b, 'pt-BR'));
  function addCategoria(nome) {
    nome = (nome || '').trim();
    if (!nome) return false;
    if (!mem.config.categorias.some((c) => norm(c) === norm(nome))) { mem.config.categorias.push(nome); salvarConfig(); }
    return true;
  }

  // ---------- etiqueta / validade ----------
  const calcValidade = (manip, dias) => addDias(manip, dias);
  const todosLancs = () => Array.from(mem.lanc.values()); // lote é único entre as lojas (o QR é lido em outra loja)
  const lancs = () => todosLancs().filter((l) => ehDaLoja(l.loja));
  function proximoLote(data) {
    const k = diaKey(data);
    let max = 0;
    todosLancs().forEach((l) => { if (l.dia === k) { const m = /-(\d+)$/.exec(l.lote); if (m) max = Math.max(max, Number(m[1])); } });
    return 'L' + p2(data.getDate()) + p2(data.getMonth() + 1) + String(data.getFullYear()).slice(2) + '-' + p2(max + 1);
  }
  function loteUsado(lote, data) {
    const k = diaKey(data);
    return todosLancs().some((l) => l.lote === lote && l.dia === k && l.status !== 'cancelado');
  }
  function validarRascunho(r) {
    const erros = {};
    const p = produto(r.produtoId);
    if (!p) erros.produto = 'Escolha o produto.';
    else if (!p.dias[r.cons]) erros.cons = 'Esta conservação não é permitida para o produto.';
    if (!(r.dias >= 1)) erros.dias = 'Mínimo de 1 dia.';
    if (!(r.lote || '').trim()) erros.lote = 'Informe o lote.';
    else if (loteUsado(r.lote.trim(), r.soTroca ? new Date() : new Date(r.manipulacao))) erros.lote = 'Esse lote já foi usado hoje.';
    if (!(r.responsavel || '').trim()) erros.responsavel = 'Informe o responsável.';
    if (!(new Date(r.manipulacao) <= new Date(Date.now() + 6e4))) erros.manipulacao = 'A data de manipulação não pode ser no futuro.';
    if (r.soTroca) { // troca de etiqueta: não é produção, não pede peso nem porções
      if (!(new Date(r.manipulacao) <= new Date(Date.now() + 6e4))) erros.manipulacao = 'A data de manipulação não pode ser no futuro.';
      const pe0 = num(r.porcoesPorEtq); if (r.porcoesPorEtq && !(Number.isInteger(pe0) && pe0 >= 1)) erros.porcoesPorEtq = 'Use um número inteiro.';
      return erros;
    }
    const q = num(r.qtdProd);
    if (!(q > 0)) erros.qtdProd = 'Informe o peso transformado.';
    else if (q > 1000) erros.qtdProd = 'Confira o peso: mais de 1.000 ' + r.unidade + '?';
    const por = num(r.porcoes), pe = num(r.porcoesPorEtq);
    if (!(pe >= 1)) erros.porcoesPorEtq = 'Informe quantas porções vão em cada etiqueta.';
    else if (!Number.isInteger(pe)) erros.porcoesPorEtq = 'Use um número inteiro.';
    else if (por >= 1 && pe > por) erros.porcoesPorEtq = 'Não pode ser mais que o total de porções (' + por + ').';
    if (!(por >= 1)) erros.porcoes = 'Informe quantas porções foram produzidas.';
    else if (!Number.isInteger(por)) erros.porcoes = 'Use um número inteiro de porções.';
    if (!(r.etiquetas >= 1 && r.etiquetas <= 99)) erros.etiquetas = 'De 1 a 99 etiquetas.';
    return erros;
  }

  // ---------- lançamentos ----------
  const gravarLanc = (l) => { const { id, ...corpo } = l; return escrever('lancamentos/' + id, corpo); };
  function registrar(r, etiquetasImpressas, tamanho) {
    const manip = new Date(r.manipulacao), p = produto(r.produtoId), val = calcValidade(manip, r.dias);
    const l = completar({
      id: r.id || uid(), criadoEm: new Date().toISOString(),
      produtoId: p.id, produtoNome: p.nome, alergenicos: p.alergenicos.slice(),
      cons: r.cons, dias: r.dias, padrao: r.dias === p.dias[r.cons],
      manipulacao: manip.toISOString(), validade: val.toISOString(), dia: diaKey(manip), validadeDia: diaKey(val),
      lote: r.lote.trim(), responsavel: r.responsavel.trim(), qtdProd: num(r.qtdProd), unidade: r.unidade, porcoes: num(r.porcoes), porcoesPorEtq: num(r.porcoesPorEtq),
      etiquetas: etiquetasImpressas, tamanho, status: 'ok', reimpressoes: [],
      ...(Array.isArray(r.grupos) && r.grupos.length ? { grupos: r.grupos.map((g) => ({ n: g.n, porc: g.porc })) } : {}),
      registradoPor: perfil ? perfil.nome : '', loja: minhaLoja()
    });
    if (r.soTroca) { // troca de etiqueta: registro só para o QR (não é produção: fica fora do relatório, estoque e custo)
      l.troca = { loteAntigo: (r.loteAnt || '').trim(), origemId: r._origId || '' };
      l.dia = diaKey(new Date()); l.qtdProd = 0; l.porcoes = 0;
      mem.lanc.set(l.id, l); gravarLanc(l);
      pref.ultimoResp = l.responsavel; salvarPref();
      return l;
    }
    const pronto = num(r.pesoPronto);
    if (pronto > 0 && num(r.qtdProd) > 0) { l.pesoPronto = pronto; l.perda = perdaDe(num(r.qtdProd), pronto); }
    const c = custoDaProducao(r.insumoId, num(r.qtdProd), num(r.porcoes));
    if (c) {
      l.custo = Object.assign({ em: l.criadoEm }, c);
      p.rendimento = { insumoId: c.insumoId, qtdPorPorcao: c.qtd / num(r.porcoes), unidade: r.unidade, lote: l.lote, lancId: l.id, em: l.criadoEm };
      definirCustoPorcao(p, c.porcao, 'Produção lote ' + l.lote + ': ' + fmtNum(c.qtd) + ' ' + r.unidade + ' de ' + c.insumoNome + ' → ' + num(r.porcoes) + ' porções');
    }
    mem.lanc.set(l.id, l);
    gravarLanc(l);
    pref.ultimoResp = l.responsavel; salvarPref();
    if (!perfil && l.responsavel && !mem.config.ajustes.responsaveis.includes(l.responsavel)) { mem.config.ajustes.responsaveis.push(l.responsavel); salvarConfig(); }
    return l;
  }
  const lancamento = (id) => mem.lanc.get(id) || null;
  function reimpressao(id, n) { const l = lancamento(id); if (!l) return; l.reimpressoes = l.reimpressoes.concat({ em: new Date().toISOString(), n }); gravarLanc(l); }
  // ----- Conferência da produção: sai o insumo bruto (kg) e entram as porções no estoque da loja que produziu -----
  // c: { insumo (nome do item do estoque), unidadeInsumo, kg, entraComo, qtdEntra, unidadeEntra }
  function conferirProducao(id, c) {
    const l = lancamento(id); if (!l || l.status === 'cancelado') return { ok: false, erro: 'Lançamento não encontrado.' };
    if (l.conferido && !l.conferido.desfeito) return { ok: false, erro: 'Esta produção já foi conferida.' };
    const loja = l.loja || (matriz() || {}).nome || minhaLoja(), obs = 'Lote ' + l.lote + ' · ' + l.produtoNome;
    const sai = c.insumo && Number(c.kg) > 0 ? baixaEstoque(loja, [{ nome: c.insumo, qtd: Number(c.kg), unidade: c.unidadeInsumo || '' }], 'Produção', obs) : { movs: [], feitos: [], faltaram: [] };
    if (c.insumo && Number(c.kg) > 0 && !sai.movs.length) return { ok: false, erro: 'Não achei o insumo "' + c.insumo + '" no estoque de ' + loja + '.' };
    const ent = Number(c.qtdEntra) > 0 ? entradaEstoque(loja, [{ nome: c.entraComo || l.produtoNome, qtd: Number(c.qtdEntra), unidade: c.unidadeEntra || 'UN' }], 'Produção', 'Lote ' + l.lote) : { movs: [], faltaram: [] };
    l.conferido = { em: new Date().toISOString(), por: perfil ? perfil.nome : '', loja, insumo: c.insumo || '', kg: Number(c.kg) || 0, unidadeInsumo: c.unidadeInsumo || '', entraComo: c.entraComo || l.produtoNome, qtdEntra: Number(c.qtdEntra) || 0, unidadeEntra: c.unidadeEntra || 'UN', movs: sai.movs.concat(ent.movs) };
    gravarLanc(l);
    return { ok: true, saiu: sai.movs.length, entrou: ent.movs.length };
  }
  function desfazerConferencia(id) {
    const l = lancamento(id); if (!l || !l.conferido || l.conferido.desfeito) return false;
    estornarLote(l.conferido.loja, l.conferido.movs, 'Conferência desfeita: lote ' + l.lote);
    l.conferido = Object.assign({}, l.conferido, { desfeito: true, desfeitoEm: new Date().toISOString() });
    gravarLanc(l);
    return true;
  }
  // ----- Lote de códigos de barras enviado pelo dono (07/12/2026): produtos só com código de barras, sem etiqueta -----
  const LOTE_COD_ID = 'codigos-2026-12-07';
  const LOTE_COD = [['pote descartavel 140ml','7898505142201'],['bobina p','7898415551636'],['bobina m','7898505725626'],['bobina g','7898505725633'],
    ['saco de porcionamento','7898789440239'],['luva','7898941898083'],['touca','7898530921086'],['ovos','7898904935060'],['gordura vegetal','0619205634646'],['margarina','7898914796347'],
    ['azeite','5601855106074'],['fermento saf','3267793000007'],['manteiga de garrafa','7898925731030'],['caldo de galinha','7891000120163'],['caldo de camarao','7891150087262'],['fondor','7891000085431'],
    ['chocolate granulado','7898926235551'],['milho','7898902299058'],['acucar','7896725200916'],['sal','7896110100043'],['oleo','7898994861768'],['forneavel','7897077836952'],
    ['gergelim','7898665810163'],['oregano','93326'],['caixa de leite','7898945133203'],['ketchup','67891150102561'],['maionese','67891150057588'],['fuba','7896035950310'],
    ['guarana 1l','7891991015868'],['coca cola lata','7894900010015'],['guarana lata','7891991000826'],['guarana lata zero','7891991000727'],['coca cola lata zero','7894900700015'],
    ['h2o','7892840823986'],['agua sem gas','7896445490086'],['heineken','78936683'],['suco','7898942775307'],['corona','7891149108718'],['coca cola 1l zero','7894900701715'],
    ['coca cola 1l','7894900027044'],['catupiry','0618341570726'],['cream cheese','7898943148353'],['ervilha','7899055823602'],['detergente','7898031170327'],
    ['agua sanitaria','7896013100461'],['sabao em po','7898031174660'],['alcool','7896454300031'],['bombril','7896090100101'],['esponja','7896013107361']];
  const tokNome = (x) => norm(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
  function produtoPorTermo(termo) {
    const tk = tokNome(termo);
    const c = produtos().map((p) => ({ p, t: tokNome(p.nome) })).filter((x) => tk.every((w) => x.t.includes(w) || x.t.some((y) => y.startsWith(w) && w.length >= 4)));
    c.sort((a, b) => a.t.length - b.t.length);
    return c.length ? c[0].p : null;
  }
  let loteRodando = false;
  function aplicarLoteCodigos() {
    if (loteRodando || (mem.config.lotes || []).includes(LOTE_COD_ID) || !mem.produtos.length) return;
    loteRodando = true;
    const feitos = [], faltou = [];
    LOTE_COD.forEach(([termo, cod]) => {
      const p = produtoPorTermo(termo); if (!p) { faltou.push(termo + ' ' + cod); return; }
      const outro = mem.produtos.find((x) => x.id !== p.id && (x.codigos || []).includes(cod));
      if (outro) { outro.codigos = outro.codigos.filter((c) => c !== cod); const { id: i2, ...c2 } = outro; escrever('produtos/' + outro.id, c2); } // o código era de outro produto por engano
      if (!(p.codigos || []).includes(cod)) p.codigos = (p.codigos || []).concat(cod);
      p.semEtiqueta = true;
      const { id: _i, ...corpo } = p; escrever('produtos/' + p.id, corpo);
      feitos.push(p.nome + ' ' + cod);
    });
    rdb.doc('config/app').update({ lotes: (mem.config.lotes || []).concat(LOTE_COD_ID), loteCodigos: { em: new Date().toISOString(), feitos: feitos.length, faltou } }).catch(() => {}).then(() => { loteRodando = false; });
    mem.config.lotes = (mem.config.lotes || []).concat(LOTE_COD_ID);
  }
  // guarda mais um código de barras no produto (muda só o campo códigos; qualquer pessoa da equipe pode)
  function adicionarCodigo(id, codigo) {
    const c = String(codigo || '').trim(), p = mem.produtos.find((x) => x.id === id);
    if (!p || !c) return { ok: false, erro: 'Produto não encontrado.' };
    const outro = mem.produtos.find((x) => !x.arquivado && x.id !== id && (x.codigos || []).includes(c));
    if (outro) return { ok: false, erro: 'Esse código já está no produto ' + outro.nome + '.' };
    if ((p.codigos || []).includes(c)) return { ok: true, ja: true };
    p.codigos = (p.codigos || []).concat(c);
    const { id: _i, ...corpo } = p;
    escrever('produtos/' + id, corpo);
    return { ok: true };
  }
  // lembra no produto qual insumo bruto ele usa e como entra no estoque
  function salvarEstoqueProduto(id, f) {
    const p = mem.produtos.find((x) => x.id === id); if (!p) return;
    p.estoque = Object.assign({}, p.estoque || {}, f);
    const { id: _i, ...corpo } = p;
    escrever('produtos/' + id, corpo);
  }
  // ----- Corrigir ou juntar produções lançadas errado (peso bruto e porções) -----
  const r3 = (v) => Math.round((Number(v) || 0) * 1000) / 1000;
  const prodConferida = (l) => !!(l.conferido && !l.conferido.desfeito);
  function recalcCusto(l, qtdAntes) {
    if (!l.custo) return;
    const ck = Number(l.custo.custoKg) || 0, qtdIns = qtdAntes > 0 ? r3(l.custo.qtd * l.qtdProd / qtdAntes) : l.qtdProd;
    const total = Math.round(qtdIns * ck * 100) / 100;
    l.custo = Object.assign({}, l.custo, { qtd: qtdIns, total, porcao: l.porcoes > 0 ? Math.round(total / l.porcoes * 10000) / 10000 : 0 });
  }
  function corrigirLanc(id, novo, quem) {
    const l = lancamento(id); if (!l || l.status === 'cancelado') return { ok: false, erro: 'Lançamento não encontrado.' };
    if (prodConferida(l)) return { ok: false, erro: 'Esta produção já foi conferida no estoque. Desfaça a conferência antes de corrigir.' };
    const qtd = r3(novo.qtdProd), porc = Math.max(0, Math.round(Number(novo.porcoes) || 0));
    if (!(qtd > 0)) return { ok: false, erro: 'Escreva o peso bruto (maior que zero).' };
    const antes = { qtdProd: l.qtdProd, porcoes: l.porcoes || 0, pesoPronto: l.pesoPronto || 0 };
    l.qtdProd = qtd; l.porcoes = porc;
    if (l.perda && novo.pesoPronto != null) { l.pesoPronto = r3(novo.pesoPronto); l.perda = perdaDe(l.qtdProd, l.pesoPronto); }
    recalcCusto(l, antes.qtdProd);
    l.correcoes = [{ em: new Date().toISOString(), por: quem || (perfil ? perfil.nome : ''), antes, depois: { qtdProd: l.qtdProd, porcoes: l.porcoes, pesoPronto: l.pesoPronto || 0 } }].concat(l.correcoes || []).slice(0, 20);
    gravarLanc(l);
    return { ok: true };
  }
  // junta a produção "origem" na "destino" (mesmo produto): soma peso bruto, porções e etiquetas; a origem sai dos totais
  // e as etiquetas dela continuam valendo (apontam para a produção agrupada)
  function agruparLancs(destId, origemId, quem) {
    const a = lancamento(destId), b = lancamento(origemId);
    if (!a || !b || a.id === b.id || a.status === 'cancelado' || b.status === 'cancelado') return { ok: false, erro: 'Produção não encontrada.' };
    if (a.produtoId !== b.produtoId || a.unidade !== b.unidade) return { ok: false, erro: 'Só dá para juntar produções do mesmo produto e unidade.' };
    if (prodConferida(a) || prodConferida(b)) return { ok: false, erro: 'Uma delas já foi conferida no estoque. Desfaça a conferência antes de juntar.' };
    const qa = a.qtdProd;
    a.qtdProd = r3(a.qtdProd + b.qtdProd); a.porcoes = (a.porcoes || 0) + (b.porcoes || 0);
    a.etiquetas = (a.etiquetas || 0) + (b.etiquetas || 0); a.reimpressoes = (a.reimpressoes || []).concat(b.reimpressoes || []);
    if (a.perda || b.perda) { a.pesoPronto = r3((a.pesoPronto || (a.perda ? 0 : qa)) + (b.pesoPronto || (b.perda ? 0 : b.qtdProd))); a.perda = perdaDe(a.qtdProd, a.pesoPronto); }
    if (a.custo && b.custo) { const total = Math.round((Number(a.custo.total) + Number(b.custo.total)) * 100) / 100; a.custo = Object.assign({}, a.custo, { qtd: r3(a.custo.qtd + b.custo.qtd), total, porcao: a.porcoes > 0 ? Math.round(total / a.porcoes * 10000) / 10000 : 0 }); }
    else recalcCusto(a, qa);
    const em = new Date().toISOString(), por = quem || (perfil ? perfil.nome : '');
    a.agrupados = (a.agrupados || []).concat([{ id: b.id, lote: b.lote, qtdProd: b.qtdProd, porcoes: b.porcoes || 0, em, por }]);
    Object.assign(b, { status: 'cancelado', motivo: 'Juntada na produção do lote ' + a.lote, canceladoEm: em, canceladoPor: por, agrupadoEm: a.id });
    gravarLanc(a); gravarLanc(b);
    return { ok: true };
  }
  function cancelar(id, motivo, quem) {
    const l = lancamento(id); if (!l) return false;
    Object.assign(l, { status: 'cancelado', motivo, canceladoEm: new Date().toISOString(), canceladoPor: quem || '' });
    gravarLanc(l);
    return true;
  }
  const trocasDoDia = (k) => lancs().filter((l) => l.troca && l.dia === k).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const doDia = (k) => lancs().filter((l) => l.dia === k && !l.troca).sort((a, b) => b.manipulacao.localeCompare(a.manipulacao));
  const diaCarregado = (k) => modo !== 'nuvem' || mem.diasCarregados.has(k);
  // Cozimento: peso cru (transformado) → peso pronto. Perda positiva = encolheu; negativa = rendeu mais (ex.: arroz)
  const ehCozimento = (p) => !!p && (p.cozimento === true || (p.cozimento === undefined && !ehInsumoBruto(p) && /cozid|refogad|assad|desfiad|frit|grelhad|cozinh|ensopad|braseado|caramelizad/i.test(norm(p.nome))));
  function perdaDe(cru, pronto) { const q = Math.round((cru - pronto) * 1000) / 1000; return { qtd: q, pct: cru > 0 ? Math.round(q / cru * 1000) / 10 : 0 }; }
  function totais(lista) {
    const v = lista.filter((l) => l.status !== 'cancelado');
    const porUn = {};
    v.forEach((l) => { porUn[l.unidade] = (porUn[l.unidade] || 0) + l.qtdProd; });
    const etiquetas = v.reduce((s, l) => s + l.etiquetas + l.reimpressoes.reduce((a, r) => a + r.n, 0), 0);
    const porcoes = v.reduce((s, l) => s + (l.porcoes || 0), 0);
    const perdaPorUn = {}, cruCoz = {};
    v.filter((l) => l.perda).forEach((l) => { perdaPorUn[l.unidade] = (perdaPorUn[l.unidade] || 0) + l.perda.qtd; cruCoz[l.unidade] = (cruCoz[l.unidade] || 0) + l.qtdProd; });
    return { producoes: v.length, porUn, etiquetas, porcoes, perdaPorUn, cruCoz, cozimentos: v.filter((l) => l.perda).length };
  }
  function porProduto(lista) {
    const g = {};
    lista.filter((l) => l.status !== 'cancelado').forEach((l) => {
      const k = l.produtoId + '|' + l.unidade;
      if (!g[k]) g[k] = { produto: l.produtoNome, unidade: l.unidade, qtd: 0, producoes: 0, etiquetas: 0, cons: {}, porcoes: 0, qtdPorcionada: 0, cruCoz: 0, pronto: 0, perda: 0 };
      if (l.perda) { g[k].cruCoz += l.qtdProd; g[k].pronto += l.pesoPronto; g[k].perda += l.perda.qtd; }
      g[k].qtd += l.qtdProd; g[k].producoes++; g[k].etiquetas += l.etiquetas;
      if (l.porcoes > 0) { g[k].porcoes += l.porcoes; g[k].qtdPorcionada += l.qtdProd; }
      g[k].cons[l.cons] = (g[k].cons[l.cons] || 0) + l.qtdProd;
    });
    return Object.values(g);
  }
  // Rendimento: gramas (ou ml) por porção
  function rendimento(qtd, unidade, porcoes) {
    if (!(qtd > 0) || !(porcoes > 0) || (unidade !== 'kg' && unidade !== 'L')) return '';
    const v = Math.round(qtd * 1000 / porcoes);
    return v + (unidade === 'kg' ? ' g' : ' ml') + ' por porção';
  }
  const vencemHoje = () => { const k = diaKey(new Date()); return lancs().filter((l) => l.status !== 'cancelado' && l.validadeDia === k); };
  const fazEtiqueta = (p) => !!p && !p.semEtiqueta && !(mem.config.semEtiqueta || []).some((c) => norm(c) === norm(p.categoria));
  const produtosEtiqueta = () => produtos().filter(fazEtiqueta);
  function maisUsados() {
    const desde = diaKey(addDias(new Date(), -30));
    const cont = {};
    lancs().filter((l) => l.status !== 'cancelado' && !l.troca && l.dia >= desde).forEach((l) => { cont[l.produtoId] = (cont[l.produtoId] || 0) + 1; });
    const ativos = produtosEtiqueta();
    const out = [];
    ativos.filter((p) => p.maisUsados).concat(ativos.filter((p) => cont[p.id]).sort((a, b) => cont[b.id] - cont[a.id]))
      .forEach((p) => { if (!out.includes(p) && out.length < 5) out.push(p); });
    return out;
  }

  // ---------- backup ----------
  async function exportar() {
    let lista = todosLancs(), prods = mem.produtos;
    if (modo === 'nuvem') {
      const [sp, sl] = await Promise.all([rdb.collection('produtos').get(), rdb.collection('lancamentos').get()]);
      prods = sp.docs.map((d) => Object.assign(clone(d.data()), { id: d.id }));
      lista = sl.docs.map((d) => completar(Object.assign(clone(d.data()), { id: d.id })));
    }
    mem.config.ultimoBackup = new Date().toISOString();
    salvarConfig();
    return JSON.stringify({ app: 'etiquetas-producao', versao: 2, exportadoEm: mem.config.ultimoBackup,
      dados: { config: mem.config, produtos: prods, lancamentos: lista } }, null, 1);
  }
  async function importar(texto, progresso) {
    let j;
    try { j = JSON.parse(texto); } catch (e) { return { ok: false, erro: 'Arquivo inválido.' }; }
    const d = j && j.dados;
    if (!j || j.app !== 'etiquetas-producao' || !d || !Array.isArray(d.produtos)) return { ok: false, erro: 'Esse arquivo não é um backup deste app.' };
    mem.config = normConfig(d.config || { ajustes: d.ajustes, categorias: d.categorias, ultimoBackup: d.ultimoBackup });
    mem.config.exemplo = false;
    const ls = (d.lancamentos || []).map(completar);
    d.produtos.forEach((p) => { const i = mem.produtos.findIndex((x) => x.id === p.id); if (i >= 0) mem.produtos[i] = p; else mem.produtos.push(p); });
    ls.forEach((l) => mem.lanc.set(l.id, l));
    if (modo === 'nuvem') {
      const total = d.produtos.length + ls.length + 1; let feito = 0;
      await salvarConfig(); feito++;
      for (const p of d.produtos) { const { id, ...c } = p; await escrever('produtos/' + id, c); feito++; if (progresso) progresso(feito, total); }
      for (const l of ls) { await gravarLanc(l); feito++; if (progresso) progresso(feito, total); }
    } else salvarLocal();
    emitir('dados');
    return { ok: true, produtos: d.produtos.length, lancamentos: ls.length };
  }
  async function carregarExemplos() {
    const novos = produtosExemplo();
    mem.produtos = mem.produtos.concat(novos);
    mem.config.exemplo = true;
    emitir('dados');
    for (const p of novos) { const { id, ...c } = p; await escrever('produtos/' + id, c); }
    await salvarConfig();
  }
  // Dados que este celular guardou antes de entrar na sincronização
  function dadosLocaisAntigos() {
    try {
      if (localStorage.getItem(KEY_PREF + '.migrado') === '1') return null;
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const j = JSON.parse(raw);
      const ls = j.lancamentos || [], ps = (j.produtos || []).filter((p) => !p.arquivado);
      const soExemplo = (j.config || {}).exemplo && !ls.length;
      if (soExemplo || (!ls.length && !ps.length)) return null;
      return { produtos: ps.length, lancamentos: ls.length,
        json: JSON.stringify({ app: 'etiquetas-producao', versao: 2, dados: { config: j.config, produtos: j.produtos || [], lancamentos: ls } }) };
    } catch (e) { return null; }
  }
  const marcarMigrado = () => { try { localStorage.setItem(KEY_PREF + '.migrado', '1'); } catch (e) { /* ok */ } };

  async function limparExemplo() {
    const ids = mem.produtos.map((p) => p.id);
    const lids = Array.from(mem.lanc.keys());
    mem.produtos = []; mem.lanc.clear(); mem.config.exemplo = false;
    if (modo === 'nuvem') {
      for (const id of ids) await escrever('produtos/' + id, null);
      for (const id of lids) await escrever('lancamentos/' + id, null);
      await salvarConfig();
    } else salvarLocal();
    emitir('dados');
  }

  return { cmvTeorico, vincularVendaItem, aplicarVendasApi, vendasApiInfo, testeVendasApi, consumoPelasVendas, ignorarVendaProduto, fichasTecnicas, ajustarFicha, corrigirLanc, agruparLancs, ouvirLinkGeral, contagemPessoalAtiva, itensContagemPessoa, contagemPessoa, ACESSOS, temAcesso, lojaCotacao, lojaEstoquePedido, podeCotar, salvarLinkCotacao, ouvirLinkCotacao, cotacoes, cotacao, salvarCotacao, novaCotacao, excluirCotacao, idItemEst, estoqueCarregado, cfgContagem, lojaFazContagem, itensContagemDia, contagemDoDia, registrarContagemDiaria,
    get transfBloqueada() { return !!mem.transfBloq; },
    lojas, lojaPorNome, matriz, minhaLoja, lojaDoCadastro, escolherLoja, vendoMatriz, lojasPermitidas, salvarLoja, tornarMatriz, excluirLoja, salvarFiscalLoja, salvarFiscalProduto, proximoNumeroPedido, numerarPedidosAntigos, numPedido, estoqueNoDia, buscarLote, unEst, movsSaipos, get versaoMovsSaipos() { return versaoMovsSaipos; }, ehInsumoBruto, insumoSugerido, ehCozimento, perdaDe, insumoDoProduto, custoDaProducao,
    estoqueStatus, estoqueLojas, estoqueRel, idEstoqueRel, importarMovimentos, previaImportacao, previaTransfEstoque, salvarVinculo, lancarPendencia, juntarItens, diferencasUnidade, padronizarUnidade, igualarItensA, ajustarItemEstoque, contagemEstoque, movimentarEstoque, estornarMov, baixaEstoque, entradaEstoque, estornarLote, conferirProducao, desfazerConferencia, salvarEstoqueProduto, adicionarCodigo, cmvLoja, unNorm, fatorUn, convLembrada, ncmsDoEstoque, financeiroLigado, financeiroDesde, financeiroVale, ligarFinanceiro, movimentarVarios, ligarItensNf, lembrarItensNf, itensNfSaipos, itemEstoqueDoPedido, itensSemEstoqueNoPedido, entradaPedido, desfazerEntradaPedido, lerChaveNfe, salvarNfPedido, tirarNfPedido, conciliarNfPedido, inventarioCompleto, marcarInventarioCmv, iniciarInventario, alcanceInventario, contarInventario, cancelarInventario, linhasInventario, finalizarInventario, requisicoes, requisicao, salvarReq, novaReq, excluirReq,
    pedidos, pedido, salvarPedido, novoPedido, excluirPedido, salvarAnexo, excluirAnexo, lerAnexo, fornecedores,
    fazEtiqueta, produtosEtiqueta,
    produtoPorCodigo, buscarLanc, interpretarCodigo, transferencias, transferencia, salvarTransf, novaTransf, excluirTransf,
    CONS, UNIDADES, UNIDADES_PESO, ALERGENICOS, rendimento, TAMANHOS, syncTamanhos, uid, norm, num, fmtNum, diaKey, deKey, fmtData, fmtHora, addDias,
    iniciar, aoMudar, carregarDia, jsonLocal, resumoLocal, substituirLocal, diaCarregado, pendentes,
    config, salvarConfig, produtos, produto, salvarProduto, excluirProduto, categorias, addCategoria,
    calcValidade, proximoLote, validarRascunho, registrar, lancamento, lancs, trocasDoDia, reimpressao, cancelar,
    doDia, totais, porProduto, vencemHoje, maisUsados, exportar, importar, limparExemplo,
    carregarExemplos, dadosLocaisAntigos, marcarMigrado,
    definirPerfil(p) { perfil = p ? Object.assign({}, p) : null; },
    get perfil() { return perfil; },
    get emailStatus() { return mem.emailStatus || null; },
    get pedidosAviso() { return mem.pedidosAviso || null; },
    get ehAdmin() { return !perfil || perfil.papel === 'admin'; },
    usuarios: () => mem.usuarios.slice().sort((a, b) => (b.dono ? 1 : 0) - (a.dono ? 1 : 0) || (a.nome || '').localeCompare(b.nome || '', 'pt-BR')),
    salvarUsuario(uid, dados) { const i = mem.usuarios.findIndex((u) => u.uid === uid); const { uid: _u, ...corpo } = dados; if (i >= 0) mem.usuarios[i] = Object.assign({}, dados, { uid }); emitir('dados'); return escrever('usuarios/' + uid, corpo); },
    get modo() { return modo; }, get podeSalvar() { return modo === 'nuvem' || podeSalvarLocal; },
    get aviso() { return avisoNuvem; }, limparAviso() { avisoNuvem = ''; },
    get ultimoResp() { return pref.ultimoResp || ''; },
    get totalLancamentos() { return mem.lanc.size; }
  };
})();
if (typeof module !== 'undefined') module.exports = Store;
