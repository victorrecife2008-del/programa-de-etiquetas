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
  return { conectar, criarUsuario, trocarSenha, sair, loginDe, DONO, get perfil() { return perfil; } };
})();
