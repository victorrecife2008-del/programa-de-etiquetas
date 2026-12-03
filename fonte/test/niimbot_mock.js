// Simula uma NIIMBOT B1 por trás do plugin Bluetooth (abrir/enviar/receber/fechar).
(() => {
  const base = window.Capacitor.nativePromise;
  const st = { aberto: false, saida: [], total: 0, polls: 0, pacotes: [], erro: 0 };
  window.__niim = st;
  const pac = (cmd, d) => { let cs = cmd ^ d.length; d.forEach((b) => { cs ^= b; }); return [0x55, 0x55, cmd, d.length].concat(d, [cs, 0xaa, 0xaa]); };
  const resp = (cmd, d) => { st.saida = st.saida.concat(pac(cmd, d)); };
  window.Capacitor.nativePromise = async (plugin, metodo, o) => {
    if (metodo === 'listar') return { dispositivos: window.__semPareadas ? [{ nome: 'Fone JBL', endereco: '11:22:33:44:55:66' }] : [{ nome: 'B1-H629034712', endereco: '27:03:07:17:6E:82' }, { nome: 'XP-P323B', endereco: 'AA:BB:CC:DD:EE:01' }] };
    if (metodo === 'ligar') { window.__bt.push({ metodo }); return {}; }
    if (metodo === 'procurar') { window.__bt.push({ metodo, o }); return { dispositivos: [{ nome: 'Fone JBL', endereco: '11:22:33:44:55:66', pareado: true }, { nome: null, endereco: '00:00:00:00:00:09', pareado: false }, { nome: 'B1-H777000111', endereco: '27:03:07:17:AA:01', pareado: false }] }; }
    if (metodo === 'parear') { window.__bt.push({ metodo, o }); if (window.__parearFalha) throw new Error('PAREAMENTO_RECUSADO'); return { nome: 'B1-H777000111', endereco: o.endereco, pareado: true }; }
    if (metodo === 'abrir') { window.__bt.push({ metodo, o }); if (window.__niimDesligada) throw new Error('CONEXAO: read failed'); st.aberto = true; st.polls = 0; return { via: 'spp', log: '' }; }
    if (metodo === 'fechar') { st.aberto = false; return {}; }
    if (metodo === 'enviar') {
      let a = Array.from(atob(o.dados), (c) => c.charCodeAt(0));
      if (a[0] === 3) { a = a.slice(1); resp(0xc2, [1]); }
      while (a.length >= 7) {
        const cmd = a[2], len = a[3], d = a.slice(4, 4 + len); a = a.slice(len + 7);
        st.pacotes.push({ cmd, d });
        if (cmd === 0x21) resp(0x31, [1]); if (cmd === 0x23) resp(0x33, [1]);
        if (cmd === 0x01) { st.total = (d[0] << 8) | d[1]; resp(0x02, [1]); }
        if (cmd === 0x03) resp(0x04, [1]); if (cmd === 0x13) resp(0x14, [1]); if (cmd === 0xe3) resp(0xe4, [1]);
        if (cmd === 0xa3) { st.polls++; if (st.erro) { resp(0xdb, [st.erro]); continue; } resp(0xb3, [0, Math.min(st.total, st.polls), 100, 100, 0, 0]); }
        if (cmd === 0xf3) resp(0xf4, [1]);
      }
      return {};
    }
    if (metodo === 'receber') { const r = st.saida; st.saida = []; let s = ''; r.forEach((b) => { s += String.fromCharCode(b); }); return { dados: btoa(s) }; }
    return base(plugin, metodo, o);
  };
})();
