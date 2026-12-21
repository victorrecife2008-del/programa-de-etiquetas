// Sincronização online pelo Firebase (só na versão PWA).
// Login da equipe, perfil (dono / administrador / responsável) e banco Firestore.
const FirebaseSync = (() => {
  const CONFIG = {
    apiKey: 'AIzaSyAFq-5xJnc_DydSWSZ4GIyp4zMcZTei9bs',
    authDomain: 'progra-de-etiquetas.firebaseapp.com',
    projectId: 'progra-de-etiquetas',
    storageBucket: 'progra-de-etiquetas.firebasestorage.app',
    messagingSenderId: '424405494156',
    appId: '1:424405494156:web:4795e06688eae47a594ea9'
  };
  const DONO = 'victorrecife2008@gmail.com';
  const DOMINIO = '@equipe.etiquetas'; // login simples "ana" vira "ana@equipe.etiquetas"
  const VERSAO = '10.14.1';
  // No app Android o SDK vem dentro do próprio app (pasta firebase/); no site, do Google.
  const sdkUrl = (m) => (window.Capacitor && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'firebase/' : 'https://www.gstatic.com/firebasejs/' + VERSAO + '/') + 'firebase-' + m + '-compat.js';
  const KP = 'etiquetas-producao.perfil';
  let db = null, auth = null, perfil = null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const normLogin = (l) => String(l || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, '.');
  const paraEmail = (l) => { const n = normLogin(l); return n.includes('@') ? n : n + DOMINIO; };
  const loginDe = (email) => (email || '').endsWith(DOMINIO) ? email.slice(0, -DOMINIO.length) : (email || '');

  const carregarScript = (src) => new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = src; s.async = false; s.onload = ok; s.onerror = () => erro(new Error('sem internet'));
    document.head.appendChild(s);
  });
  async function carregarSdk() {
    if (window.firebase && window.firebase.firestore) return;
    // auth e firestore dependem do app: baixa os três ao mesmo tempo e executa na ordem
    const pre = ['app', 'auth', 'firestore'].map((m) => fetch(sdkUrl(m)).catch(() => null));
    await carregarScript(sdkUrl('app'));
    await Promise.all(pre);
    await Promise.all([carregarScript(sdkUrl('auth')), carregarScript(sdkUrl('firestore'))]);
  }

  function tela(html) {
    const raiz = document.getElementById('app');
    document.getElementById('nav').innerHTML = '';
    raiz.className = 'app sem-nav';
    raiz.innerHTML = '<div class="sec" style="padding-top:12vh;gap:16px;max-width:420px;margin:0 auto;width:100%">' +
      (window.EMBLEMA_MATUTA ? '<img class="emblema" alt="Pizzaria Matuta" src="' + window.EMBLEMA_MATUTA + '" style="width:150px">' : '') +
      '<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;color:var(--quiet)">Inventory management</span>' + html + '</div>';
  }
  function telaLogin(msg, carregando, login) {
    tela('<h1 style="margin:0;font-size:28px">Entrar</h1><p class="dica" style="margin:0;font-size:14px">Use o e-mail e a senha cadastrados no app pelo administrador da cozinha.</p></div>' +
      (msg ? '<div class="aviso warn" role="alert">' + esc(msg) + '</div>' : '') +
      '<form id="f-login" style="display:flex;flex-direction:column;gap:12px" novalidate>' +
      '<div class="campo"><label class="lbl" for="l-email">E-mail</label><input id="l-email" class="inp" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="Ex.: maria.silva@gmail.com" value="' + esc(login != null ? login : (localStorage.getItem('etiquetas-producao.email') || '')) + '"></div>' +
      '<div class="campo"><label class="lbl" for="l-senha">Senha</label><input id="l-senha" class="inp" type="password" autocomplete="current-password" required></div>' +
      '<button class="btn" type="submit"' + (carregando ? ' disabled' : '') + '>' + (carregando ? 'Entrando…' : 'Entrar') + '</button></form>' +
      '<p class="dica" style="text-align:center;margin:0">Esqueceu a senha? Peça a um administrador.</p>');
  }
  const traduzir = (e) => {
    const c = (e && e.code) || '';
    if (/invalid-email/.test(c)) return 'Esse e-mail não parece certo. Confira se digitou tudo, com @.';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login|user-disabled/.test(c)) return 'E-mail ou senha incorretos.';
    if (/too-many-requests/.test(c)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    if (/network/.test(c)) return 'Sem internet. Conecte o celular para entrar.';
    if (/email-already-in-use/.test(c)) return 'Esse e-mail já está cadastrado.';
    if (/weak-password/.test(c)) return 'A senha precisa ter pelo menos 6 caracteres.';
    return 'Não foi possível concluir agora. Tente de novo.';
  };

  function pedirLogin() {
    return new Promise((resolver) => {
      let ultimo = null;
      const montar = (msg, carregando) => {
        telaLogin(msg, carregando, ultimo);
        document.getElementById('f-login').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const login = document.getElementById('l-email').value.trim();
          const senha = document.getElementById('l-senha').value;
          ultimo = login;
          if (!login || !senha) { montar('Preencha e-mail e senha.'); return; }
          montar('', true);
          try {
            await auth.signInWithEmailAndPassword(paraEmail(login), senha);
            try { localStorage.setItem('etiquetas-producao.email', login); } catch (e) { /* ok */ }
            resolver(true);
          } catch (e) { montar(traduzir(e)); }
        });
      };
      montar('');
    });
  }

  async function carregarPerfil(u) {
    // Abre na hora com o perfil guardado neste celular e confere no servidor por trás.
    let guardado = null;
    try { const c = JSON.parse(localStorage.getItem(KP) || 'null'); if (c && c.uid === u.uid) guardado = c; } catch (e) { /* ok */ }
    if (guardado) {
      buscarPerfil(u).then((p) => {
        if (p && p.ativo === false) sair();
      }).catch(() => {});
      return guardado;
    }
    return buscarPerfil(u);
  }
  async function buscarPerfil(u) {
    const ref = db.doc('usuarios/' + u.uid);
    let snap = null;
    try { snap = await ref.get(); } catch (e) { snap = null; }
    let p = snap && snap.exists ? snap.data() : null;
    if (!p && u.email === DONO) {
      p = { nome: 'Victor', login: u.email, email: u.email, papel: 'admin', ativo: true, dono: true, criadoEm: new Date().toISOString() };
      try { await ref.set(p); } catch (e) { /* grava quando der */ }
    }
    if (!p && !snap) { // sem internet: usa o último perfil conhecido deste celular
      try { const c = JSON.parse(localStorage.getItem(KP) || 'null'); if (c && c.uid === u.uid) p = c; } catch (e) { /* ok */ }
    }
    if (p) { p = Object.assign({}, p, { uid: u.uid }); if (u.email === DONO) { p.dono = true; p.papel = 'admin'; p.ativo = true; } }
    try { if (p) localStorage.setItem(KP, JSON.stringify(p)); } catch (e) { /* ok */ }
    return p;
  }

  // Devolve { db, perfil } já com login feito.
  async function conectar() {
    try { await carregarSdk(); } catch (e) {
      tela('<h1 style="margin:0;font-size:28px">Sem internet</h1><p class="dica" style="margin:0;font-size:14px">Para entrar pela primeira vez neste celular, conecte-se à internet e abra o app de novo.</p></div><button class="btn" onclick="location.reload()">Tentar de novo</button>');
      return new Promise(() => {});
    }
    const fb = window.firebase;
    if (!fb.apps.length) fb.initializeApp(CONFIG);
    db = fb.firestore();
    try { await db.enablePersistence({ synchronizeTabs: true }); } catch (e) { /* sem cache offline neste navegador */ }
    auth = fb.auth();
    // Página pública do fornecedor (link da cotação): não precisa de login
    const mr = location.hash.match(/^#\/responder\/([A-Za-z0-9]{16,40})/);
    if (mr) { await responderCotacao(mr[1]); return new Promise(() => {}); }
    for (;;) {
      let u = await new Promise((r) => { const un = auth.onAuthStateChanged((x) => { un(); r(x); }); });
      if (!u) { await pedirLogin(); u = auth.currentUser; }
      document.getElementById('app').innerHTML = '<div class="abertura" role="status"><span>Entrando…</span></div>';
      perfil = await carregarPerfil(u);
      if (perfil && perfil.ativo !== false) return { db, perfil };
      tela('<h1 style="margin:0;font-size:26px">Acesso não liberado</h1><p class="dica" style="margin:0;font-size:14px">' + (perfil ? 'Este login foi desativado.' : 'Este login ainda não foi liberado.') + ' Fale com um administrador da cozinha.</p></div><button class="btn sec2" id="b-sair">Sair</button>');
      await new Promise((r) => document.getElementById('b-sair').addEventListener('click', r));
      await auth.signOut();
    }
  }

  // Cria o login de outra pessoa sem derrubar a sessão do administrador.
  let appCadastro = null;
  async function criarUsuario({ nome, login, senha, papel, loja, lojas }) {
    const l = normLogin(login);
    if (!nome.trim()) return { ok: false, erro: 'Informe o nome.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(l)) return { ok: false, erro: 'Informe um e-mail válido, por exemplo maria.silva@gmail.com.' };
    if ((senha || '').length < 6) return { ok: false, erro: 'A senha precisa ter pelo menos 6 caracteres.' };
    try {
      if (!appCadastro) appCadastro = window.firebase.initializeApp(CONFIG, 'cadastro');
      const a2 = appCadastro.auth();
      const cred = await a2.createUserWithEmailAndPassword(paraEmail(l), senha);
      const uid = cred.user.uid;
      await a2.signOut();
      const dados = { nome: nome.trim(), login: l, email: paraEmail(l), papel: papel === 'admin' ? 'admin' : 'responsavel', ativo: true, loja: (lojas && lojas[0]) || loja || '', lojas: lojas && lojas.length ? lojas.slice() : (loja ? [loja] : []),
        criadoEm: new Date().toISOString(), criadoPor: perfil ? perfil.nome : '' };
      await db.doc('usuarios/' + uid).set(dados);
      return { ok: true, uid, dados };
    } catch (e) { return { ok: false, erro: traduzir(e) }; }
  }
  async function trocarSenha(atual, nova) {
    if ((nova || '').length < 6) return { ok: false, erro: 'A nova senha precisa ter pelo menos 6 caracteres.' };
    try {
      const u = auth.currentUser;
      const cred = window.firebase.auth.EmailAuthProvider.credential(u.email, atual);
      await u.reauthenticateWithCredential(cred);
      await u.updatePassword(nova);
      return { ok: true };
    } catch (e) { return { ok: false, erro: /wrong-password|invalid-credential/.test((e && e.code) || '') ? 'A senha atual está errada.' : traduzir(e) }; }
  }
  async function sair() {
    try { localStorage.removeItem(KP); } catch (e) { /* ok */ }
    if (auth) await auth.signOut();
    location.reload();
  }
  // ===== Fornecedor preenche os preços da cotação pelo link (sem login) =====
  const PRAZOS_COT = ['À vista', '7 dias', '14 dias', '21 dias', '28 dias', '30 dias', '45 dias', '28/35 dias', '28/35/42 dias', '30/60/90 dias'];
  async function responderCotacao(token) {
    const ref = db.doc('respostasCotacao/' + token);
    const num = (v) => { const n = Number(String(v || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
    const fmt = (n) => String(n).replace('.', ',');
    let d;
    try { const x = await ref.get(); if (!x.exists) throw new Error('nao'); d = x.data(); }
    catch (e) { tela('<h1 style="margin:0;font-size:24px">Link de cotação</h1><p class="dica" style="margin:0;font-size:14px">' + (e && e.message === 'nao' ? 'Esta cotação não existe mais ou o link está incompleto.' : 'Não foi possível abrir agora. Confira a internet e tente de novo.') + '</p></div>'); return; }
    // link único (lista de transmissão): o fornecedor escolhe a empresa e vai para o link dela
    if (d.tipo === 'geral') {
      // link único: o fornecedor só escreve o nome da empresa dele (não vê os outros fornecedores)
      tela('<h1 style="margin:0;font-size:24px">Cotação · Pizzaria Matuta</h1><p class="dica" style="margin:0;font-size:14px">' + esc(d.loja || '') + '</p></div>' +
        (d.status !== 'aberta' ? '<div class="aviso warn">Esta cotação já foi encerrada. Obrigado!</div>'
          : '<p style="margin:0;font-size:15px">Olá, parceiro! Você está participando da cotação da Pizzaria Matuta. Favor ver o menor preço para os itens descritos no link.</p><form id="f-nova" style="display:flex;flex-direction:column;gap:8px"><label class="lbl" for="c-emp" style="font-size:16px">Qual é o nome da sua empresa?</label><input id="c-emp" class="inp" maxlength="60" autocomplete="organization" placeholder="Nome da empresa"><button class="btn" type="submit">Continuar</button><span id="c-err" class="dica" style="margin:0;color:#B3261E"></span></form>'));
      const fn = document.getElementById('f-nova');
      const chave = 'cotacaoLink:' + token;
      let salvo = {}; try { salvo = JSON.parse(localStorage.getItem(chave) || '{}'); } catch (e) { salvo = {}; }
      const lembrada = (() => { try { return (JSON.parse(localStorage.getItem('cotacaoEmpresa') || '{}') || {}).nome || ''; } catch (e) { return ''; } })();
      const conhecida = salvo.nome || lembrada;
      if (fn && conhecida) {
        const lembrada = conhecida; document.getElementById('c-emp').value = lembrada;
        const bt0 = document.createElement('button'); bt0.type = 'button'; bt0.className = 'btn'; bt0.textContent = 'Continuar como ' + lembrada;
        bt0.style.minHeight = '56px'; bt0.addEventListener('click', () => { document.getElementById('c-emp').value = lembrada; fn.requestSubmit(); });
        fn.parentNode.insertBefore(bt0, fn);
        const lb = fn.querySelector('label'); if (lb) lb.textContent = 'Outra empresa? Qual é o nome da sua empresa?';
        fn.querySelector('button[type=submit]').classList.add('sec2');
      }
      if (fn) fn.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = document.getElementById('c-emp').value.trim().replace(/\s+/g, ' ');
        if (nome.length < 2) { document.getElementById('c-err').textContent = 'Escreva o nome da empresa.'; return; }
        // o mesmo aparelho volta para o formulário que já tinha começado
        if (salvo.tok && salvo.nome && salvo.nome.toLowerCase() === nome.toLowerCase()) { location.hash = '#/responder/' + salvo.tok; location.reload(); return; }
        const tok = Array.from(crypto.getRandomValues(new Uint8Array(20))).map((x) => 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 57]).join('');
        const bt = fn.querySelector('button'); bt.disabled = true; bt.textContent = 'Abrindo…';
        try {
          await db.doc('respostasCotacao/' + tok).set({ geral: token, autoCadastro: true, loja: d.loja || '', cotacaoId: d.cotacaoId || '', fornecedor: nome, itens: d.itens || [], precos: {}, marcas: {}, prazo: '', obs: '', nomeContato: '', respondidoEm: '', status: 'aberta', criadoEm: new Date().toISOString() });
          try { localStorage.setItem(chave, JSON.stringify({ nome, tok })); } catch (e2) { /* sem memória no aparelho */ }
          location.hash = '#/responder/' + tok; location.reload();
        } catch (er) { bt.disabled = false; bt.textContent = 'Continuar'; document.getElementById('c-err').textContent = 'Não foi possível agora. Tente de novo ou fale com a Pizzaria Matuta.'; }
      });
      return;
    }
    // memória no celular do fornecedor: marca e preço da última vez (por empresa e item) e o rascunho deste link
    const normT = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const lerLS = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
    const gravarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem memória */ } };
    const kHist = 'cotacaoHist:' + normT(d.fornecedor), kRasc = 'cotacaoRasc:' + token;
    const hist = lerLS(kHist);
    const ultimo = (i) => hist[normT(i.nome)] || {};
    if (d.fornecedor) gravarLS('cotacaoEmpresa', { nome: d.fornecedor });
    const R = (v) => 'R$ ' + Number(v || 0).toFixed(2).replace('.', ',');
    const desenhar = (msg) => {
      const fechada = d.status !== 'aberta', rasc = fechada || d.respondidoEm ? {} : lerLS(kRasc);
      const pr = Object.assign({}, d.precos || {}), mc = Object.assign({}, d.marcas || {}), nao = new Set(rasc.nao || []);
      Object.keys(rasc.p || {}).forEach((k) => { if (!pr[k]) pr[k] = rasc.p[k]; });
      Object.keys(rasc.m || {}).forEach((k) => { if (!mc[k]) mc[k] = rasc.m[k]; });
      (d.itens || []).forEach((i) => { if (!mc[i.chave] && ultimo(i).m) mc[i.chave] = ultimo(i).m; });
      const prazoV0 = d.prazo || rasc.prazo || '', entregaV0 = d.entrega || rasc.entrega || '';
      const card = (i) => { const k = esc(i.chave), u = ultimo(i), sem = nao.has(i.chave);
        return '<div class="card" data-card="' + k + '" style="padding:10px 12px 10px 14px;display:flex;flex-direction:column;gap:8px' + (sem ? ';opacity:.55' : '') + '">' +
          '<div><b style="font-size:16px">' + esc(i.nome) + '</b><span class="dica" style="display:block;margin:0">' + esc(String(i.qtd).replace('.', ',')) + ' ' + esc(String(i.unidade || 'un').toLowerCase()) + '</span></div>' +
          '<div data-campos="' + k + '" style="display:' + (sem ? 'none' : 'flex') + ';flex-direction:column;gap:6px"><div style="display:flex;gap:8px;align-items:center"><label style="flex:1;display:flex;align-items:center;gap:6px;border:2px solid var(--line,#D8C9B4);border-radius:12px;background:#fff;padding:0 10px"><span style="font-weight:700;color:var(--quiet,#7A6A58)">R$</span><input name="p_' + k + '" inputmode="decimal" autocomplete="off" placeholder="0,00" value="' + (pr[i.chave] ? esc(fmt(pr[i.chave])) : '') + '"' + (fechada ? ' disabled' : '') + ' style="border:0;outline:0;width:100%;font-size:20px;font-weight:800;padding:10px 0;background:none" aria-label="Preço de ' + esc(i.nome) + '"></label>' +
          (fechada ? '' : '<button type="button" data-nao="' + k + '" style="height:50px;padding:0 12px;border-radius:12px;border:2px solid var(--line,#D8C9B4);background:#fff;font-weight:700;color:var(--quiet,#7A6A58);white-space:nowrap">Não tenho</button>') + '</div>' +
          (u.p && !fechada ? '<span class="dica" style="margin:0">Da última vez: ' + R(u.p) + ' · <button type="button" data-usar="' + k + '" data-v="' + esc(fmt(u.p)) + '" style="border:0;background:none;padding:0;color:var(--green,#1E6B2F);font-weight:700;text-decoration:underline">usar esse</button></span>' : '') +
          '<input class="inp" name="m_' + k + '" autocomplete="off" maxlength="40" placeholder="Marca (obrigatória)" value="' + esc(mc[i.chave] || '') + '"' + (fechada ? ' disabled' : '') + ' style="height:42px;font-size:15px" aria-label="Marca de ' + esc(i.nome) + '"></div>' +
          (fechada ? '' : '<button type="button" data-volta="' + k + '" style="display:' + (sem ? 'block' : 'none') + ';height:44px;border-radius:12px;border:0;background:var(--quiet,#7A6A58);color:#fff;font-weight:700">Não tenho · toque para desfazer</button>') + '</div>'; };
      tela('<h1 style="margin:0;font-size:24px">Cotação · Pizzaria Matuta</h1><p class="dica" style="margin:0;font-size:14px">' + esc(d.loja || '') + (d.fornecedor ? ' · para <b>' + esc(d.fornecedor) + '</b>' : '') + '</p></div>' +
        (msg ? '<div class="aviso ' + (/Recebido/.test(msg) ? 'info' : 'warn') + '" role="status">' + msg + '</div>' : '') +
        (fechada ? '<div class="aviso warn">Esta cotação já foi encerrada. Obrigado!</div>' : '<p class="dica" style="margin:0">Escreva o <b>preço por unidade</b> e a <b>marca</b> de cada item. Se não tiver o item, toque em <b>"Não tenho"</b>.</p>') +
        '<form id="f-cot" style="display:flex;flex-direction:column;gap:8px;padding-bottom:' + (fechada ? '0' : '130px') + '">' +
        (d.itens || []).map((i, k, arr) => (i.cat && (k === 0 || arr[k - 1].cat !== i.cat) ? '<h2 style="margin:8px 0 0;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--green)">' + esc(i.cat) + '</h2>' : '') + card(i)).join('') +
        '<div class="campo"><label class="lbl" for="c-entrega">Data de entrega (obrigatória)</label><input id="c-entrega" class="inp" type="date" min="' + new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) + '" value="' + esc(entregaV0) + '"' + (fechada ? ' disabled' : '') + '></div>' +
        '<div class="campo"><span class="lbl">Prazo de pagamento (obrigatório)</span>' + (fechada ? '' : '<div id="c-prazos" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">' + PRAZOS_COT.map((x) => { const on = String(prazoV0).trim().toLowerCase() === x.toLowerCase(); return '<button type="button" data-pz="' + esc(x) + '" aria-pressed="' + on + '" style="padding:8px 12px;border-radius:999px;font-size:14px;font-weight:600;white-space:nowrap;border:1.5px solid ' + (on ? 'var(--green,#1E6B2F);background:var(--green,#1E6B2F);color:#fff' : 'var(--line,#D8C9B4);background:#fff;color:inherit') + '">' + esc(x) + '</button>'; }).join('') + '</div>') +
          '<label class="lbl" for="c-prazo" style="font-weight:400;font-size:13px">' + (fechada ? '' : 'Ou escreva outro prazo:') + '</label><input id="c-prazo" class="inp" value="' + esc(prazoV0) + '" placeholder="Ex.: 20 dias, boleto 15/30"' + (fechada ? ' disabled' : '') + '></div>' +
        '<div class="campo"><label class="lbl" for="c-nome">Seu nome</label><input id="c-nome" class="inp" value="' + esc(d.nomeContato || rasc.nome || '') + '" autocomplete="name"' + (fechada ? ' disabled' : '') + '></div>' +
        '<div class="campo"><label class="lbl" for="c-obs">Observação (opcional)</label><input id="c-obs" class="inp" value="' + esc(d.obs || rasc.obs || '') + '" placeholder="Ex.: entrega na quarta"' + (fechada ? ' disabled' : '') + '></div>' +
        (fechada ? '' : '<div style="position:fixed;left:0;right:0;bottom:0;background:#fff;box-shadow:0 -2px 10px rgba(0,0,0,.1);padding:10px 16px calc(12px + env(safe-area-inset-bottom));z-index:5"><div style="max-width:480px;margin:0 auto;display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700"><span id="c-prog"></span><span id="c-tot"></span></div><div style="height:8px;border-radius:8px;background:var(--line,#E7DACB);overflow:hidden"><i id="c-bar" style="display:block;height:100%;width:0;background:var(--green,#1E6B2F);transition:width .3s"></i></div>' +
          '<div id="c-msg" class="aviso warn" role="alert" style="display:none;margin:0;font-size:13px"></div><button class="btn" type="submit">' + (d.respondidoEm ? 'Atualizar preços' : 'Enviar preços') + '</button></div></div>') + '</form>');
      const f = document.getElementById('f-cot'); if (!f || fechada) return;
      const itens = d.itens || [];
      const pv = (i) => { const el = f.elements['p_' + i.chave]; return el ? num(el.value) : 0; }, mv = (i) => { const el = f.elements['m_' + i.chave]; return el ? el.value.trim() : ''; };
      const pronto = (i) => nao.has(i.chave) || (pv(i) > 0 && mv(i));
      const atual = () => {
        const n = itens.filter(pronto).length, tot = itens.reduce((a, i) => a + (nao.has(i.chave) ? 0 : pv(i) * (Number(i.qtd) || 0)), 0);
        document.getElementById('c-prog').textContent = n + ' de ' + itens.length + ' itens'; document.getElementById('c-tot').textContent = 'Total ' + R(tot);
        document.getElementById('c-bar').style.width = (itens.length ? n / itens.length * 100 : 0) + '%';
        itens.forEach((i) => { const c = f.querySelector('[data-card="' + CSS.escape(i.chave) + '"]'); if (c) c.style.boxShadow = pronto(i) && !nao.has(i.chave) ? 'inset 4px 0 0 var(--green,#1E6B2F)' : ''; });
        const r = { p: {}, m: {}, nao: Array.from(nao), entrega: document.getElementById('c-entrega').value, prazo: document.getElementById('c-prazo').value, nome: document.getElementById('c-nome').value, obs: document.getElementById('c-obs').value };
        itens.forEach((i) => { const el = f.elements['p_' + i.chave]; if (el && el.value) r.p[i.chave] = el.value; if (mv(i)) r.m[i.chave] = mv(i); });
        gravarLS(kRasc, r);
      };
      const pzs = document.getElementById('c-prazos'), pzi = document.getElementById('c-prazo');
      const marcarPz = () => pzs.querySelectorAll('[data-pz]').forEach((x) => { const on = x.dataset.pz.toLowerCase() === pzi.value.trim().toLowerCase(); x.setAttribute('aria-pressed', on); x.style.background = on ? 'var(--green,#1E6B2F)' : '#fff'; x.style.color = on ? '#fff' : 'inherit'; x.style.borderColor = on ? 'var(--green,#1E6B2F)' : 'var(--line,#D8C9B4)'; });
      f.addEventListener('click', (e) => {
        const b = e.target.closest('button[type=button]'); if (!b) return;
        if (b.dataset.pz) { pzi.value = b.dataset.pz; pzi.style.borderColor = ''; marcarPz(); }
        const k = b.dataset.nao || b.dataset.volta;
        if (k) { if (b.dataset.nao) nao.add(k); else nao.delete(k); const c = f.querySelector('[data-card="' + CSS.escape(k) + '"]'); c.style.opacity = nao.has(k) ? '.55' : ''; c.querySelector('[data-campos]').style.display = nao.has(k) ? 'none' : 'flex'; c.querySelector('[data-volta]').style.display = nao.has(k) ? 'block' : 'none'; }
        if (b.dataset.usar) { const el = f.elements['p_' + b.dataset.usar]; if (el) el.value = b.dataset.v; }
        atual();
      });
      f.addEventListener('input', (e) => { if (e.target === pzi) marcarPz(); if (e.target.style) e.target.style.borderColor = ''; atual(); });
      atual();
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const precos = {}, marcas = {}; itens.forEach((i) => { if (nao.has(i.chave)) return; const v = pv(i); if (v) precos[i.chave] = Math.round(v * 10000) / 10000; const m = mv(i).slice(0, 40); if (m) marcas[i.chave] = m; });
        const avisar = (t, el) => { const msg = document.getElementById('c-msg'); if (msg) { msg.textContent = t; msg.style.display = ''; } if (el) { el.style.borderColor = '#B3261E'; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { el.focus({ preventScroll: true }); } catch (e2) { /* nada */ } } };
        if (!Object.keys(precos).length) { avisar('Escreva pelo menos um preço.', f.querySelector('input[name^=p_]')); return; }
        // marca é obrigatória em todo item que tiver preço
        const semMarca = itens.filter((i) => precos[i.chave] && !marcas[i.chave]);
        if (semMarca.length) { semMarca.forEach((i) => { f.elements['m_' + i.chave].style.borderColor = '#B3261E'; }); avisar('Escreva a marca de: ' + semMarca.map((i) => i.nome).join(', ') + '.', f.elements['m_' + semMarca[0].chave]); return; }
        const falta = itens.filter((i) => !precos[i.chave] && !nao.has(i.chave));
        if (falta.length) { avisar('Falta o preço de: ' + falta.map((i) => i.nome).join(', ') + '. Escreva o preço ou toque em "Não tenho".', f.elements['p_' + falta[0].chave]); return; }
        const prazoV = pzi.value.trim(), entregaV = document.getElementById('c-entrega').value;
        if (!entregaV) { avisar('Escolha a data de entrega.', document.getElementById('c-entrega')); return; }
        if (!prazoV) { avisar('Escreva o prazo de pagamento.', pzi); return; }
        const up = { precos, marcas, entrega: entregaV, prazo: prazoV.slice(0, 80), obs: document.getElementById('c-obs').value.trim().slice(0, 300), nomeContato: document.getElementById('c-nome').value.trim().slice(0, 80), respondidoEm: new Date().toISOString() };
        const bt = f.querySelector('button[type=submit]'); if (bt) { bt.disabled = true; bt.textContent = 'Enviando…'; }
        try {
          try { await ref.update(up); }
          catch (e1) { if (!(e1 && /permission/i.test(e1.code || e1.message || ''))) throw e1; delete up.marcas; delete up.entrega; await ref.update(up); } // marca ainda não liberada no banco: manda só os preços
          itens.forEach((i) => { if (precos[i.chave]) hist[normT(i.nome)] = { p: precos[i.chave], m: marcas[i.chave] || '' }; }); gravarLS(kHist, hist);
          try { localStorage.removeItem(kRasc); } catch (e3) { /* nada */ }
          Object.assign(d, up); desenhar('<b>Recebido!</b> Os preços chegaram para a Pizzaria Matuta. Se precisar, você pode corrigir e enviar de novo.'); window.scrollTo(0, 0); }
        catch (er) { if (bt) { bt.disabled = false; bt.textContent = 'Enviar preços'; } avisar('Não foi possível enviar agora. Confira a internet e tente de novo.'); }
      });
    };
    desenhar('');
  }
  // token do login (para o app financeiro conferir quem está mandando a conta)
  const tokenLogin = async () => { const u = auth && auth.currentUser; return u ? u.getIdToken() : ''; };
  return { conectar, criarUsuario, trocarSenha, sair, loginDe, tokenLogin, DONO, get perfil() { return perfil; } };
})();
