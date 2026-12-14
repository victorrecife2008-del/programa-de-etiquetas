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
      if (fn && salvo.nome) document.getElementById('c-emp').value = salvo.nome;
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
    const desenhar = (msg) => {
      const fechada = d.status !== 'aberta', pr = d.precos || {}, mc = d.marcas || {};
      tela('<h1 style="margin:0;font-size:24px">Cotação · Pizzaria Matuta</h1><p class="dica" style="margin:0;font-size:14px">' + esc(d.loja || '') + (d.fornecedor ? ' · para <b>' + esc(d.fornecedor) + '</b>' : '') + '</p></div>' +
        (msg ? '<div class="aviso ' + (/Recebido/.test(msg) ? 'info' : 'warn') + '" role="status">' + msg + '</div>' : '') +
        (fechada ? '<div class="aviso warn">Esta cotação já foi encerrada. Obrigado!</div>' : '<p class="dica" style="margin:0">Escreva o <b>preço unitário</b> e a <b>marca</b> de cada item (a marca é obrigatória em todo item com preço; deixe em branco o que não tiver) e o prazo de pagamento.</p>') +
        '<form id="f-cot" style="display:flex;flex-direction:column;gap:8px">' +
        (d.itens || []).map((i, k, arr) => (i.cat && (k === 0 || arr[k - 1].cat !== i.cat) ? '<h2 style="margin:8px 0 0;font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--green)">' + esc(i.cat) + '</h2>' : '') + '<div class="card" style="padding:8px 10px 8px 14px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;gap:8px"><span class="tx" style="flex:1;min-width:0;display:flex;flex-direction:column"><span class="t1" style="font-weight:600">' + esc(i.nome) + '</span><span class="t2 dica" style="margin:0">' + esc(String(i.qtd).replace('.', ',')) + ' ' + esc(String(i.unidade || 'un').toLowerCase()) + '</span></span>' +
          '<span style="font-size:13px">R$</span><input class="inp" name="p_' + esc(i.chave) + '" inputmode="decimal" autocomplete="off" value="' + (pr[i.chave] ? fmt(pr[i.chave]) : '') + '"' + (fechada ? ' disabled' : '') + ' style="width:100px;height:44px;text-align:right;font-weight:700;font-size:16px" aria-label="Preço de ' + esc(i.nome) + '"></div>' +
          '<input class="inp" name="m_' + esc(i.chave) + '" autocomplete="off" maxlength="40" placeholder="Marca (obrigatória)" value="' + esc(mc[i.chave] || '') + '"' + (fechada ? ' disabled' : '') + ' style="height:40px;font-size:15px" aria-label="Marca de ' + esc(i.nome) + '"></div>').join('') +
        '<div class="campo"><label class="lbl" for="c-entrega">Data de entrega (obrigatória)</label><input id="c-entrega" class="inp" type="date" min="' + new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) + '" value="' + esc(d.entrega || '') + '"' + (fechada ? ' disabled' : '') + '></div>' +
        '<div class="campo"><span class="lbl">Prazo de pagamento (obrigatório)</span>' + (fechada ? '' : '<div id="c-prazos" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">' + PRAZOS_COT.map((x) => { const on = String(d.prazo || '').trim().toLowerCase() === x.toLowerCase(); return '<button type="button" data-pz="' + esc(x) + '" aria-pressed="' + on + '" style="padding:8px 12px;border-radius:999px;font-size:14px;font-weight:600;white-space:nowrap;border:1.5px solid ' + (on ? 'var(--green,#1E6B2F);background:var(--green,#1E6B2F);color:#fff' : 'var(--line,#D8C9B4);background:#fff;color:inherit') + '">' + esc(x) + '</button>'; }).join('') + '</div>') +
          '<label class="lbl" for="c-prazo" style="font-weight:400;font-size:13px">' + (fechada ? '' : 'Ou escreva outro prazo:') + '</label><input id="c-prazo" class="inp" value="' + esc(d.prazo || '') + '" placeholder="Ex.: 20 dias, boleto 15/30"' + (fechada ? ' disabled' : '') + '></div>' +
        '<div class="campo"><label class="lbl" for="c-nome">Seu nome</label><input id="c-nome" class="inp" value="' + esc(d.nomeContato || '') + '" autocomplete="name"' + (fechada ? ' disabled' : '') + '></div>' +
        '<div class="campo"><label class="lbl" for="c-obs">Observação (opcional)</label><input id="c-obs" class="inp" value="' + esc(d.obs || '') + '" placeholder="Ex.: entrega na quarta"' + (fechada ? ' disabled' : '') + '></div>' +
        (fechada ? '' : '<div id="c-msg" class="aviso warn" role="alert" style="display:none"></div><button class="btn" type="submit">' + (d.respondidoEm ? 'Atualizar preços' : 'Enviar preços') + '</button>') + '</form>');
      const f = document.getElementById('f-cot');
      const pzs = document.getElementById('c-prazos'), pzi = document.getElementById('c-prazo');
      const marcarPz = () => pzs.querySelectorAll('[data-pz]').forEach((x) => { const on = x.dataset.pz.toLowerCase() === pzi.value.trim().toLowerCase(); x.setAttribute('aria-pressed', on); x.style.background = on ? 'var(--green,#1E6B2F)' : '#fff'; x.style.color = on ? '#fff' : 'inherit'; x.style.borderColor = on ? 'var(--green,#1E6B2F)' : 'var(--line,#D8C9B4)'; });
      if (pzs && pzi) {
        pzs.addEventListener('click', (e) => { const b = e.target.closest('[data-pz]'); if (!b) return; pzi.value = b.dataset.pz; pzi.style.borderColor = ''; marcarPz(); });
        pzi.addEventListener('input', marcarPz);
      }
      if (f) f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const precos = {}, marcas = {}; (d.itens || []).forEach((i) => { const el = f.elements['p_' + i.chave]; const v = el ? num(el.value) : 0; if (v) precos[i.chave] = Math.round(v * 10000) / 10000; const em = f.elements['m_' + i.chave]; const mv = em ? em.value.trim().slice(0, 40) : ''; if (mv) marcas[i.chave] = mv; });
        if (!Object.keys(precos).length) { desenhar('Escreva pelo menos um preço.'); return; }
        const prazoV = document.getElementById('c-prazo').value.trim(), entregaV = document.getElementById('c-entrega').value;
        const avisar = (t, id) => { const msg = document.getElementById('c-msg'); if (msg) { msg.textContent = t; msg.style.display = ''; } const el = document.getElementById(id); if (el) { el.style.borderColor = '#B3261E'; el.focus(); } };
        // marca é obrigatória em todo item que tiver preço
        const semMarca = (d.itens || []).filter((i) => precos[i.chave] && !marcas[i.chave]);
        if (semMarca.length) {
          f.querySelectorAll('input[name^=m_]').forEach((el) => { const k = el.name.slice(2); el.style.borderColor = precos[k] && !marcas[k] ? '#B3261E' : ''; });
          const msg = document.getElementById('c-msg'); if (msg) { msg.textContent = 'Escreva a marca de: ' + semMarca.map((i) => i.nome).join(', ') + '.'; msg.style.display = ''; }
          const el = f.querySelector('input[name="m_' + semMarca[0].chave + '"]'); if (el) el.focus();
          return;
        }
        if (!entregaV) { avisar('Escolha a data de entrega.', 'c-entrega'); return; }
        if (!prazoV) { avisar('Escreva o prazo de pagamento.', 'c-prazo'); return; }
        const up = { precos, marcas, entrega: entregaV, prazo: document.getElementById('c-prazo').value.trim().slice(0, 80), obs: document.getElementById('c-obs').value.trim().slice(0, 300), nomeContato: document.getElementById('c-nome').value.trim().slice(0, 80), respondidoEm: new Date().toISOString() };
        const bt = f.querySelector('button[type=submit]'); if (bt) { bt.disabled = true; bt.textContent = 'Enviando…'; }
        try {
          try { await ref.update(up); }
          catch (e1) { if (!(e1 && /permission/i.test(e1.code || e1.message || ''))) throw e1; delete up.marcas; delete up.entrega; await ref.update(up); } // marca ainda não liberada no banco: manda só os preços
          Object.assign(d, up); desenhar('<b>Recebido!</b> Os preços chegaram para a Pizzaria Matuta. Se precisar, você pode corrigir e enviar de novo.'); }
        catch (er) { desenhar('Não foi possível enviar agora. Confira a internet e tente de novo.'); }
      });
    };
    desenhar('');
  }
  return { conectar, criarUsuario, trocarSenha, sair, loginDe, DONO, get perfil() { return perfil; } };
})();
