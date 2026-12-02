(() => {
  const store = new Map(); // caminho -> dados
  const subs = [];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const seg = (p) => p.split('/');
  const snapDoc = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : clone(data)), metadata: { fromCache: false, hasPendingWrites: false } });
  function consulta(col, filtros) {
    const out = [];
    for (const [p, d] of store) {
      const s = seg(p);
      if (s.length !== seg(col).length + 1 || !p.startsWith(col + '/')) continue;
      if (filtros.every(([f, op, v]) => op === '==' ? d[f] === v : op === '>=' ? d[f] >= v : true)) out.push([s[s.length - 1], d]);
    }
    return out.sort((a, b) => a[0].localeCompare(b[0]));
  }
  function notificar() { setTimeout(() => subs.forEach((s) => s.run()), 5); }
  function docRef(path) {
    return {
      id: seg(path).pop(), path,
      get: async () => snapDoc(seg(path).pop(), store.get(path)),
      set: async (d) => { window.__writes = (window.__writes || 0) + 1; store.set(path, clone(d)); notificar(); },
      update: async (d) => { store.set(path, Object.assign(store.get(path) || {}, clone(d))); notificar(); },
      delete: async () => { store.delete(path); notificar(); },
      onSnapshot: (cb) => { const s = { run: () => cb(snapDoc(seg(path).pop(), store.get(path))) }; subs.push(s); setTimeout(s.run, 20); return () => subs.splice(subs.indexOf(s), 1); },
      collection: (c) => colRef(path + '/' + c)
    };
  }
  function colRef(col, filtros = []) {
    const q = {
      path: col,
      where: (f, op, v) => colRef(col, filtros.concat([[f, op, v]])),
      orderBy: () => q, limit: () => q,
      doc: (id) => docRef(col + '/' + (id || Math.random().toString(36).slice(2))),
      get: async () => { const r = consulta(col, filtros); const docs = r.map(([id, d]) => snapDoc(id, d)); return { docs, size: docs.length, empty: !docs.length, docChanges: () => docs.map((d) => ({ type: 'added', doc: d })), metadata: { fromCache: false } }; },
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
        subs.push(s); setTimeout(s.run, 20); return () => subs.splice(subs.indexOf(s), 1);
      }
    };
    return q;
  }
  const SEED = window.__SEED || {};
  Object.keys(SEED).forEach((k) => store.set(k, SEED[k]));
  window.__downloads = [];
  const db = { doc: docRef, collection: (c) => colRef(c) };
  const dl = { save: async ({ filename, data }) => {
    let bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer || data);
    let bin = ''; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    window.__downloads.push({ filename, b64: btoa(bin) }); return { status: 'saved' };
  } };
  window.__store = store;
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'downloads' ? dl : null) };
})();
