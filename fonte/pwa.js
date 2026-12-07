// Recursos de app instalável (PWA): service worker e botão "Instalar".
(() => {
  let pedido = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  window.__pwa = {
    podeInstalar: () => !!pedido && !standalone(),
    dicaIos: () => ios && !standalone(),
    instalar: async () => {
      if (!pedido) return false;
      pedido.prompt();
      const r = await pedido.userChoice.catch(() => ({ outcome: 'dismissed' }));
      pedido = null;
      return r.outcome === 'accepted';
    }
  };
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); pedido = e;
    if (window.__app) window.__app.atualizar();
  });
  window.addEventListener('appinstalled', () => { pedido = null; if (window.__app) window.__app.atualizar(); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !(window.Capacitor && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              const t = document.createElement('div');
              t.className = 'toast'; t.setAttribute('role', 'status');
              t.innerHTML = 'Nova versão disponível. <button class="lnk" style="color:#9fd6b8;min-height:0;padding:0 4px">Atualizar</button>';
              t.querySelector('button').onclick = () => location.reload();
              document.body.appendChild(t);
            }
          });
        });
      }).catch(() => { /* sem modo offline */ });
    });
  }
})();
