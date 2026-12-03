// Ajusta o projeto Android gerado pelo Capacitor: plugin Bluetooth, permissões,
// compartilhamento de arquivos, ícone e número da versão.
const fs = require('fs');
const path = require('path');

const pacote = 'br/com/etiquetasproducao/app';
const javaDir = path.join('android/app/src/main/java', pacote);
fs.mkdirSync(javaDir, { recursive: true });
fs.copyFileSync('native/BluetoothPrinterPlugin.java', path.join(javaDir, 'BluetoothPrinterPlugin.java'));
fs.copyFileSync('native/MainActivity.java', path.join(javaDir, 'MainActivity.java'));

// Permissões de Bluetooth (Android 12+ usa BLUETOOTH_CONNECT; antes, BLUETOOTH/ADMIN)
const mf = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(mf, 'utf8');
const permissoes = [
  '<uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />',
  '<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />',
  '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-feature android:name="android.hardware.camera" android:required="false" />'
];
for (const p of permissoes) {
  const nome = p.match(/android:name="([^"]+)"/)[1];
  if (!m.includes('"' + nome + '"')) m = m.replace('<application', p + '\n    <application');
}
if (!m.includes('androidx.core.content.FileProvider')) {
  m = m.replace('</application>', '    <provider android:name="androidx.core.content.FileProvider" android:authorities="${applicationId}.fileprovider" android:exported="false" android:grantUriPermissions="true">\n            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/file_paths" />\n        </provider>\n    </application>');
}
fs.writeFileSync(mf, m);

const xmlDir = 'android/app/src/main/res/xml';
fs.mkdirSync(xmlDir, { recursive: true });
fs.writeFileSync(path.join(xmlDir, 'file_paths.xml'),
  '<?xml version="1.0" encoding="utf-8"?>\n<paths xmlns:android="http://schemas.android.com/apk/res/android">\n' +
  '    <external-path name="my_images" path="." />\n    <cache-path name="my_cache_images" path="." />\n</paths>\n');

// Ícone do app
const res = 'android/app/src/main/res';
for (const d of fs.readdirSync(res)) {
  if (!d.startsWith('mipmap-')) continue;
  const dir = path.join(res, d);
  if (d.includes('anydpi')) { fs.rmSync(dir, { recursive: true, force: true }); continue; }
  for (const f of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
    if (fs.existsSync(path.join(dir, f))) fs.copyFileSync('www/icons/icon-192.png', path.join(dir, f));
  }
}

// Versão: cada montagem ganha um número maior, para instalar por cima da anterior
const bg = 'android/app/build.gradle';
let g = fs.readFileSync(bg, 'utf8');
const n = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10);
g = g.replace(/versionCode \d+/, 'versionCode ' + n).replace(/versionName "[^"]*"/, 'versionName "1.' + n + '"');
fs.writeFileSync(bg, g);
console.log('Projeto Android ajustado. Versão 1.' + n);
