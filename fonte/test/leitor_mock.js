// Câmera e leitor simulados: window.__ler('codigo') mostra o código por 3 quadros e depois some por 8 quadros.
(() => {
  const quadros = [];
  window.__ler = (c) => { for (let i = 0; i < 3; i++) quadros.push(c); for (let i = 0; i < 8; i++) quadros.push(null); };
  window.__lerPendentes = () => quadros.length;
  window.BarcodeDetector = class {
    static async getSupportedFormats() { return ['qr_code', 'ean_13', 'code_128']; }
    async detect() { const c = quadros.length ? quadros.shift() : null; return c ? [{ rawValue: c }] : []; }
  };
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240;
  const g = cv.getContext('2d');
  setInterval(() => { g.fillStyle = '#' + (100 + Math.floor(Math.random() * 899)); g.fillRect(0, 0, 320, 240); }, 100);
  if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: {} });
  navigator.mediaDevices.getUserMedia = async () => { quadros.length = 0; return cv.captureStream(10); };
})();
