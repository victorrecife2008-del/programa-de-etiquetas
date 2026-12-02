window.__bt = [];
window.Capacitor = {
  isNativePlatform: () => true,
  nativePromise: async (plugin, metodo, o) => {
    window.__bt.push({ plugin, metodo, o });
    if (metodo === 'listar') return { dispositivos: [{ nome: 'XP-P323B', endereco: 'AA:BB:CC:DD:EE:01' }, { nome: 'Fone JBL', endereco: '11:22:33:44:55:66' }] };
    if (metodo === 'imprimir') { if (window.__btFalha) throw new Error('CONEXAO'); return {}; }
    if (metodo === 'compartilhar') return {};
    if (metodo === 'ligar') return {};
    throw new Error('metodo desconhecido');
  }
};
