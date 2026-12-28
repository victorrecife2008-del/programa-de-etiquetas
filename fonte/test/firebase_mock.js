(() => {
  // Firebase "de mentira" com a mesma forma da API compat; dados guardados no localStorage
  // e avisos entre abas, para simular dois celulares.
  const K = '__mockfs', KU = '__mockuser';
  const ler = () => new Map(Object.entries(JSON.parse(localStorage.getItem(K) || '{}')));
  const gravar = (m) => localStorage.setItem(K, JSON.stringify(Object.fromEntries(m)));
  if (!localStorage.getItem(K) && window.__SEED) gravar(new Map(Object.entries(window.__SEED)));
  const subs = [];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const seg = (p) => p.split('/');
  const snapDoc = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : clone(data)), metadata: { fromCache: false, hasPendingWrites: false } });
  function consulta(col, filtros) {
    const out = [];
    for (const [p, d] of ler()) {
      const s = seg(p);
      if (s.length !== seg(col).length + 1 || !p.startsWith(col + '/')) continue;
      if (filtros.every(([f, op, v]) => op === '==' ? d[f] === v : op === '>=' ? d[f] >= v : op === 'in' ? v.includes(d[f]) : true)) out.push([s[s.length - 1], d]);
    }
    return out.sort((a, b) => a[0].localeCompare(b[0]));
  }
  const notificar = () => setTimeout(() => subs.forEach((s) => s.run()), 5);
  window.addEventListener('storage', (e) => { if (e.key === K) notificar(); });
  function docRef(path) {
    return {
      id: seg(path).pop(), path,
      get: async () => snapDoc(seg(path).pop(), ler().get(path)),
      set: async (d) => { const m = ler(); m.set(path, clone(d)); gravar(m); notificar(); },
      delete: async () => { const m = ler(); m.delete(path); gravar(m); notificar(); },
      update: async (d) => { const m = ler(); const o = m.get(path) || {}; Object.entries(clone(d)).forEach(([k, v]) => { const ps = k.split('.'); let x = o; ps.slice(0, -1).forEach((q) => { x = x[q] = x[q] && typeof x[q] === 'object' ? x[q] : {}; }); x[ps[ps.length - 1]] = v; }); m.set(path, o); gravar(m); notificar(); },
      onSnapshot: (cb) => { const s = { run: () => cb(snapDoc(seg(path).pop(), ler().get(path))) }; subs.push(s); setTimeout(s.run, 20); return () => {}; }
    };
  }
  function colRef(col, filtros = []) {
    return {
      where: (f, op, v) => colRef(col, filtros.concat([[f, op, v]])),
      doc: (id) => docRef(col + '/' + id),
      get: async () => { const docs = consulta(col, filtros).map(([id, d]) => snapDoc(id, d)); return { docs, size: docs.length, empty: !docs.length, docChanges: () => docs.map((d) => ({ type: 'added', doc: d })), metadata: { fromCache: false } }; },
      onSnapshot: (cb) => {
        let prev = new Map();
        const s = { run: () => {
          const r = consulta(col, filtros); const atual = new Map(r.map(([id, d]) => [id, JSON.stringify(d)]));
          const ch = [];
          for (const [id, j] of atual) if (!prev.has(id)) ch.push({ type: 'added', doc: snapDoc(id, JSON.parse(j)) }); else if (prev.get(id) !== j) ch.push({ type: 'modified', doc: snapDoc(id, JSON.parse(j)) });
          for (const [id, j] of prev) if (!atual.has(id)) ch.push({ type: 'removed', doc: snapDoc(id, JSON.parse(j)) });
          prev = atual;
          const docs = r.map(([id, d]) => snapDoc(id, d));
          cb({ docs, size: docs.length, empty: !docs.length, docChanges: () => ch, metadata: { fromCache: false, hasPendingWrites: false } });
        } };
        subs.push(s); setTimeout(s.run, 20); return () => {};
      }
    };
  }
  const db = { doc: docRef, collection: (c) => colRef(c), enablePersistence: async () => {},
    batch: () => { const ops = []; return { update: (ref, d) => ops.push(() => ref.update(d)), set: (ref, d) => ops.push(() => ref.set(d)), commit: async () => { for (const o of ops) await o(); } }; } };
  if (window.__MOCK_TX) db.runTransaction = async (fn) => fn({ get: (r) => r.get(), set: (r, d) => r.set(d), update: (r, d) => r.update(d) });
  const KUS = '__mockusers';
  const contas = () => JSON.parse(localStorage.getItem(KUS) || '{"victorrecife2008@gmail.com":{"senha":"senha-teste","uid":"uid-dono"}}');
  const salvarContas = (c) => localStorage.setItem(KUS, JSON.stringify(c));
  const fazUser = (email, store) => email ? { email, uid: contas()[email].uid,
    async reauthenticateWithCredential(c) { if (contas()[email].senha !== c.senha) throw { code: 'auth/wrong-password' }; },
    async updatePassword(n) { const c = contas(); c[email].senha = n; salvarContas(c); } } : null;
  function criarAuth(chave) {
    return {
      get currentUser() { return fazUser(chave ? localStorage.getItem(chave) : this._u); },
      onAuthStateChanged(cb) { setTimeout(() => cb(this.currentUser), 10); return () => {}; },
      async signInWithEmailAndPassword(e, p) { const c = contas()[e]; if (!c || c.senha !== p) throw { code: 'auth/invalid-credential' }; if (chave) localStorage.setItem(chave, e); else this._u = e; },
      async createUserWithEmailAndPassword(e, p) { const c = contas(); if (c[e]) throw { code: 'auth/email-already-in-use' }; if (p.length < 6) throw { code: 'auth/weak-password' };
        c[e] = { senha: p, uid: 'uid-' + Math.random().toString(36).slice(2, 8) }; salvarContas(c); this._u = e; return { user: fazUser(e) }; },
      async signOut() { if (chave) localStorage.removeItem(chave); else this._u = null; }
    };
  }
  const auth = criarAuth(KU);
  const authFn = () => auth;
  authFn.EmailAuthProvider = { credential: (email, senha) => ({ email, senha }) };
  window.__store = { keys: () => ler().keys(), get: (k) => ler().get(k) };
  window.firebase = { apps: [], initializeApp(cfg, nome) { this.apps.push(1); return nome ? { auth: (() => { const a = criarAuth(null); return () => a; })() } : {}; }, app() { return {}; }, auth: authFn, firestore: () => db };
})();
