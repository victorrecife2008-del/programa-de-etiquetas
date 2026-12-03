// Simula o Web Bluetooth do Chrome com uma NIIMBOT B1 do outro lado.
(() => {
  const st = { pacotes: [], total: 0, polls: 0, pedidos: 0, conexoes: 0, erro: 0 };
  window.__web = st;
  const pac = (cmd, d) => { let cs = cmd ^ d.length; d.forEach((b) => { cs ^= b; }); return [0x55, 0x55, cmd, d.length].concat(d, [cs, 0xaa, 0xaa]); };
  const ch = new EventTarget();
  const notificar = (cmd, d) => setTimeout(() => { const v = new Uint8Array(pac(cmd, d)); ch.value = new DataView(v.buffer); ch.dispatchEvent(new Event('characteristicvaluechanged')); }, 5);
  ch.startNotifications = async () => ch;
  ch.writeValueWithoutResponse = async (buf) => {
    let a = Array.from(buf);
    if (a[0] === 3) { notificar(0xc2, [1]); return; }
    if (a.length > 180) throw new Error('grande demais');
    const cmd = a[2], len = a[3], d = a.slice(4, 4 + len);
    if (a.length !== len + 7) throw new Error('pacote quebrado');
    st.pacotes.push({ cmd, d });
    if (cmd === 0x21) notificar(0x31, [1]); if (cmd === 0x23) notificar(0x33, [1]);
    if (cmd === 0x01) { st.total = (d[0] << 8) | d[1]; st.polls = 0; notificar(0x02, [1]); }
    if (cmd === 0x03) notificar(0x04, [1]); if (cmd === 0x13) notificar(0x14, [1]); if (cmd === 0xe3) notificar(0xe4, [1]);
    if (cmd === 0xa3) { st.polls++; if (st.erro) notificar(0xdb, [st.erro]); else notificar(0xb3, [0, Math.min(st.total, st.polls), 100, 100, 0, 0, 0, 0, 0, 0]); }
    if (cmd === 0xf3) notificar(0xf4, [1]);
  };
  const dev = new EventTarget();
  dev.id = 'dev-b1'; dev.name = 'B1-H629034712';
  dev.gatt = { connected: false, async connect() { st.conexoes++; this.connected = true; return this; }, disconnect() { this.connected = false; },
    async getPrimaryService(u) { if (u !== 'e7810a71-73ae-499d-8c15-faa9aef0c3f2') throw new Error('sem serviço'); return { getCharacteristic: async () => ch }; } };
  Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async (o) => { st.pedidos++; st.filtros = o; if (window.__webCancelar) { const e = new Error('User cancelled the requestDevice() chooser.'); e.name = 'NotFoundError'; throw e; } return dev; } } });
})();
