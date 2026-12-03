// Cópias automáticas no próprio aparelho: uma por dia, guarda as últimas 14.
// Protegem contra erros (apagar algo sem querer). Não protegem contra perder o celular.
const AutoBackup = (() => {
  const DB = 'etiquetas-copias', STORE = 'copias', MAX = 14;
  let timer = null;
  const disponivel = () => typeof indexedDB !== 'undefined';
  function abrir() {
    return new Promise((ok, erro) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'dia' });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => erro(r.error);
    });
  }
  async function tx(modo, fn) {
    const db = await abrir();
    return new Promise((ok, erro) => {
      const t = db.transaction(STORE, modo);
      const res = fn(t.objectStore(STORE));
      t.oncomplete = () => { db.close(); ok(res && 'result' in res ? res.result : undefined); };
      t.onerror = () => { db.close(); erro(t.error); };
    });
  }
  async function salvarAgora() {
    if (!disponivel() || Store.modo !== 'local') return false;
    const resumo = Store.resumoLocal();
    if (!resumo.produtos && !resumo.lancamentos) return false;
    const copia = { dia: Store.diaKey(new Date()), em: new Date().toISOString(), produtos: resumo.produtos, lancamentos: resumo.lancamentos, json: Store.jsonLocal() };
    try {
      await tx('readwrite', (s) => s.put(copia));
      const todas = await listar();
      const sobra = todas.slice(MAX);
      if (sobra.length) await tx('readwrite', (s) => sobra.forEach((c) => s.delete(c.dia)));
      return true;
    } catch (e) { return false; }
  }
  function agendar() {
    if (!disponivel()) return;
    clearTimeout(timer);
    timer = setTimeout(salvarAgora, 4000);
  }
  async function listar() {
    if (!disponivel()) return [];
    try {
      const todas = await tx('readonly', (s) => s.getAll());
      return (todas || []).map(({ json, ...r }) => r).sort((a, b) => b.dia.localeCompare(a.dia));
    } catch (e) { return []; }
  }
  async function restaurar(dia) {
    const c = await tx('readonly', (s) => s.get(dia));
    if (!c) return { ok: false, erro: 'Cópia não encontrada.' };
    await salvarAgora(); // guarda o estado atual antes de voltar
    return Store.substituirLocal(c.json);
  }
  window.addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); salvarAgora(); } });
  return { agendar, salvarAgora, listar, restaurar, disponivel };
})();
