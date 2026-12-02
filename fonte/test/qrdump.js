const QR = require('../src/qr.js');
const texts = JSON.parse(process.argv[2]);
const out = texts.map(t => QR.encode(t).map(r => r.map(c => c ? 1 : 0).join('')).join('\n'));
console.log(JSON.stringify(out));
