package br.com.etiquetasproducao.app;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.os.Handler;
import android.os.Looper;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import java.util.LinkedHashMap;
import java.util.Map;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.lang.reflect.Method;
import java.util.Set;
import java.util.UUID;

/**
 * Impressão direta em impressora térmica por Bluetooth clássico (perfil serial, SPP).
 * Funciona com impressoras já pareadas no celular. O app manda os bytes prontos
 * (TSPL ou ESC/POS) em base64.
 */
@CapacitorPlugin(
    name = "BluetoothPrinter",
    permissions = {
        @Permission(alias = "bluetooth", strings = { Manifest.permission.BLUETOOTH_CONNECT }),
        @Permission(alias = "busca", strings = { Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT }),
        @Permission(alias = "local", strings = { Manifest.permission.ACCESS_FINE_LOCATION })
    }
)
public class BluetoothPrinterPlugin extends Plugin {

    private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");

    private boolean precisaPermissao() {
        return Build.VERSION.SDK_INT >= 31 && getPermissionState("bluetooth") != PermissionState.GRANTED;
    }

    private BluetoothAdapter adaptador() {
        BluetoothManager m = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        return m != null ? m.getAdapter() : null;
    }

    @PluginMethod
    public void listar(PluginCall call) {
        if (precisaPermissao()) {
            requestPermissionForAlias("bluetooth", call, "aposPermissao");
            return;
        }
        BluetoothAdapter a = adaptador();
        if (a == null) { call.reject("SEM_BLUETOOTH"); return; }
        if (!a.isEnabled()) { call.reject("BLUETOOTH_DESLIGADO"); return; }
        try {
            JSArray lista = new JSArray();
            Set<BluetoothDevice> pareados = a.getBondedDevices();
            if (pareados != null) {
                for (BluetoothDevice d : pareados) {
                    JSObject o = new JSObject();
                    o.put("nome", d.getName());
                    o.put("endereco", d.getAddress());
                    lista.put(o);
                }
            }
            JSObject r = new JSObject();
            r.put("dispositivos", lista);
            call.resolve(r);
        } catch (SecurityException e) {
            call.reject("PERMISSAO");
        }
    }

    @PluginMethod
    public void imprimir(final PluginCall call) {
        if (precisaPermissao()) {
            requestPermissionForAlias("bluetooth", call, "aposPermissao");
            return;
        }
        final String endereco = call.getString("endereco");
        String dados = call.getString("dados");
        if (endereco == null || dados == null) { call.reject("Faltam dados para imprimir"); return; }
        final BluetoothAdapter a = adaptador();
        if (a == null) { call.reject("SEM_BLUETOOTH"); return; }
        if (!a.isEnabled()) { call.reject("BLUETOOTH_DESLIGADO"); return; }
        final byte[] bytes = Base64.decode(dados, Base64.DEFAULT);
        new Thread(new Runnable() {
            @Override
            public void run() {
                BluetoothSocket s = null;
                try {
                    BluetoothDevice d = a.getRemoteDevice(endereco);
                    try { a.cancelDiscovery(); } catch (SecurityException ignorado) { }
                    s = conectar(d);
                    OutputStream out = s.getOutputStream();
                    int pos = 0;
                    while (pos < bytes.length) {
                        int n = Math.min(1024, bytes.length - pos);
                        out.write(bytes, pos, n);
                        out.flush();
                        pos += n;
                        Thread.sleep(15);
                    }
                    Thread.sleep(500); // deixa a impressora receber tudo antes de fechar
                    call.resolve();
                } catch (SecurityException e) {
                    call.reject("PERMISSAO");
                } catch (Exception e) {
                    call.reject("CONEXAO: " + e.getMessage());
                } finally {
                    if (s != null) {
                        try { s.close(); } catch (Exception ignorado) { }
                    }
                }
            }
        }).start();
    }

    // ---------- o próprio app liga o Bluetooth, procura e pareia a impressora ----------
    private String aliasBusca() { return Build.VERSION.SDK_INT >= 31 ? "busca" : "local"; }
    private boolean precisaPermissaoBusca() { return getPermissionState(aliasBusca()) != PermissionState.GRANTED; }

    /** Pede ao Android para ligar o Bluetooth (aparece a janelinha do sistema). */
    @PluginMethod
    public void ligar(PluginCall call) {
        if (precisaPermissao()) { requestPermissionForAlias("bluetooth", call, "aposPermissao"); return; }
        BluetoothAdapter a = adaptador();
        if (a == null) { call.reject("SEM_BLUETOOTH"); return; }
        if (a.isEnabled()) { call.resolve(); return; }
        try {
            startActivityForResult(call, new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), "aposLigar");
        } catch (SecurityException e) { call.reject("PERMISSAO"); }
    }

    @ActivityCallback
    private void aposLigar(PluginCall call, ActivityResult r) {
        BluetoothAdapter a = adaptador();
        if (a != null && a.isEnabled()) call.resolve(); else call.reject("BLUETOOTH_DESLIGADO");
    }

    private JSObject dispositivo(BluetoothDevice d) {
        JSObject o = new JSObject();
        try {
            o.put("nome", d.getName());
            o.put("endereco", d.getAddress());
            o.put("pareado", d.getBondState() == BluetoothDevice.BOND_BONDED);
            o.put("tipo", d.getType());
        } catch (SecurityException e) { o.put("endereco", d.getAddress()); }
        return o;
    }

    /** Procura aparelhos Bluetooth por perto durante "segundos" e devolve a lista (já pareados primeiro). */
    @PluginMethod
    public void procurar(final PluginCall call) {
        if (precisaPermissaoBusca()) { requestPermissionForAlias(aliasBusca(), call, "aposPermissao"); return; }
        final BluetoothAdapter a = adaptador();
        if (a == null) { call.reject("SEM_BLUETOOTH"); return; }
        if (!a.isEnabled()) { call.reject("BLUETOOTH_DESLIGADO"); return; }
        final int segundos = Math.max(4, Math.min(30, call.getInt("segundos", 12)));
        final Map<String, JSObject> achados = new LinkedHashMap<>();
        try {
            Set<BluetoothDevice> pareados = a.getBondedDevices();
            if (pareados != null) for (BluetoothDevice d : pareados) achados.put(d.getAddress(), dispositivo(d));
        } catch (SecurityException ignorado) { }
        final BroadcastReceiver rx = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent it) {
                if (BluetoothDevice.ACTION_FOUND.equals(it.getAction()) || BluetoothDevice.ACTION_NAME_CHANGED.equals(it.getAction())) {
                    BluetoothDevice d = it.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                    if (d == null) return;
                    JSObject o = dispositivo(d);
                    String nome = it.getStringExtra(BluetoothDevice.EXTRA_NAME);
                    if (nome != null && !o.has("nome")) o.put("nome", nome);
                    synchronized (achados) {
                        JSObject antes = achados.get(d.getAddress());
                        if (antes == null || o.optString("nome", "").length() > 0) achados.put(d.getAddress(), o);
                    }
                    notifyListeners("encontrado", o);
                }
            }
        };
        IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_FOUND);
        f.addAction(BluetoothDevice.ACTION_NAME_CHANGED);
        getContext().registerReceiver(rx, f);
        try {
            if (a.isDiscovering()) a.cancelDiscovery();
            a.startDiscovery();
        } catch (SecurityException e) {
            try { getContext().unregisterReceiver(rx); } catch (Exception ignorado) { }
            call.reject("PERMISSAO"); return;
        }
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                try { a.cancelDiscovery(); } catch (SecurityException ignorado) { }
                try { getContext().unregisterReceiver(rx); } catch (Exception ignorado) { }
                JSArray lista = new JSArray();
                synchronized (achados) { for (JSObject o : achados.values()) lista.put(o); }
                JSObject r = new JSObject();
                r.put("dispositivos", lista);
                call.resolve(r);
            }
        }, segundos * 1000L);
    }

    /** Pareia com o aparelho. Se pedir PIN, tenta 0000 (padrão das impressoras); se pedir confirmação, o Android mostra a janelinha. */
    @PluginMethod
    public void parear(final PluginCall call) {
        if (precisaPermissao()) { requestPermissionForAlias("bluetooth", call, "aposPermissao"); return; }
        final String endereco = call.getString("endereco");
        final String pin = call.getString("pin", "0000");
        final BluetoothAdapter a = adaptador();
        if (a == null) { call.reject("SEM_BLUETOOTH"); return; }
        if (endereco == null) { call.reject("Falta o aparelho"); return; }
        try {
            final BluetoothDevice d = a.getRemoteDevice(endereco);
            if (d.getBondState() == BluetoothDevice.BOND_BONDED) { call.resolve(dispositivo(d)); return; }
            try { a.cancelDiscovery(); } catch (SecurityException ignorado) { }
            final Handler h = new Handler(Looper.getMainLooper());
            final boolean[] terminou = { false };
            final BroadcastReceiver rx = new BroadcastReceiver() {
                @Override
                public void onReceive(Context ctx, Intent it) {
                    BluetoothDevice x = it.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                    if (x == null || !endereco.equalsIgnoreCase(x.getAddress())) return;
                    try {
                        if (BluetoothDevice.ACTION_PAIRING_REQUEST.equals(it.getAction())) {
                            int variante = it.getIntExtra(BluetoothDevice.EXTRA_PAIRING_VARIANT, -1);
                            if (variante == BluetoothDevice.PAIRING_VARIANT_PIN) {
                                x.setPin(pin.getBytes("UTF-8"));
                                abortBroadcast();
                            }
                            return;
                        }
                        int estado = it.getIntExtra(BluetoothDevice.EXTRA_BOND_STATE, BluetoothDevice.ERROR);
                        int antes = it.getIntExtra(BluetoothDevice.EXTRA_PREVIOUS_BOND_STATE, BluetoothDevice.ERROR);
                        if (estado == BluetoothDevice.BOND_BONDED) fim(true);
                        else if (estado == BluetoothDevice.BOND_NONE && antes == BluetoothDevice.BOND_BONDING) fim(false);
                    } catch (Exception ignorado) { }
                }
                void fim(boolean ok) {
                    synchronized (terminou) { if (terminou[0]) return; terminou[0] = true; }
                    try { getContext().unregisterReceiver(this); } catch (Exception ignorado) { }
                    if (ok) call.resolve(dispositivo(d)); else call.reject("PAREAMENTO_RECUSADO");
                }
            };
            IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_BOND_STATE_CHANGED);
            f.addAction(BluetoothDevice.ACTION_PAIRING_REQUEST);
            f.setPriority(IntentFilter.SYSTEM_HIGH_PRIORITY - 1);
            getContext().registerReceiver(rx, f);
            if (!d.createBond()) {
                try { getContext().unregisterReceiver(rx); } catch (Exception ignorado) { }
                call.reject("PAREAMENTO_FALHOU"); return;
            }
            h.postDelayed(new Runnable() {
                @Override
                public void run() {
                    synchronized (terminou) { if (terminou[0]) return; terminou[0] = true; }
                    try { getContext().unregisterReceiver(rx); } catch (Exception ignorado) { }
                    try {
                        if (d.getBondState() == BluetoothDevice.BOND_BONDED) call.resolve(dispositivo(d)); else call.reject("PAREAMENTO_DEMOROU");
                    } catch (SecurityException e) { call.reject("PERMISSAO"); }
                }
            }, 60000);
        } catch (SecurityException e) {
            call.reject("PERMISSAO");
        } catch (IllegalArgumentException e) {
            call.reject("Endereço inválido");
        }
    }

    // ---------- sessão de mão dupla (impressoras que respondem, como NIIMBOT) ----------
    private BluetoothSocket sessao = null;

    private void fecharSessao() {
        if (sessao != null) { try { sessao.close(); } catch (Exception ignorado) { } }
        sessao = null;
    }

    @PluginMethod
    public void abrir(final PluginCall call) {
        if (precisaPermissao()) { requestPermissionForAlias("bluetooth", call, "aposPermissao"); return; }
        final String endereco = call.getString("endereco");
        final BluetoothAdapter a = adaptador();
        if (endereco == null) { call.reject("Falta a impressora"); return; }
        if (a == null) { call.reject("SEM_BLUETOOTH"); return; }
        if (!a.isEnabled()) { call.reject("BLUETOOTH_DESLIGADO"); return; }
        new Thread(new Runnable() {
            @Override
            public void run() {
                synchronized (BluetoothPrinterPlugin.this) {
                    fecharSessao();
                    try {
                        try { a.cancelDiscovery(); } catch (SecurityException ignorado) { }
                        sessao = conectar(a.getRemoteDevice(endereco));
                        call.resolve();
                    } catch (SecurityException e) {
                        call.reject("PERMISSAO");
                    } catch (Exception e) {
                        fecharSessao();
                        call.reject("CONEXAO: " + e.getMessage());
                    }
                }
            }
        }).start();
    }

    /** Envia bytes pela sessão aberta (em pedaços, com pausa curta para não estourar o buffer da impressora). */
    @PluginMethod
    public void enviar(final PluginCall call) {
        final String dados = call.getString("dados");
        final int pausa = call.getInt("pausa", 0);
        if (dados == null) { call.reject("Faltam dados"); return; }
        new Thread(new Runnable() {
            @Override
            public void run() {
                synchronized (BluetoothPrinterPlugin.this) {
                    if (sessao == null) { call.reject("CONEXAO: sessão fechada"); return; }
                    try {
                        byte[] b = Base64.decode(dados, Base64.DEFAULT);
                        OutputStream out = sessao.getOutputStream();
                        int pos = 0;
                        while (pos < b.length) {
                            int n = Math.min(512, b.length - pos);
                            out.write(b, pos, n);
                            out.flush();
                            pos += n;
                            if (pausa > 0 && pos < b.length) Thread.sleep(pausa);
                        }
                        call.resolve();
                    } catch (Exception e) {
                        fecharSessao();
                        call.reject("CONEXAO: " + e.getMessage());
                    }
                }
            }
        }).start();
    }

    /** Lê o que a impressora mandar dentro de "ms" milissegundos (para assim que fica 40 ms em silêncio depois de chegar algo). */
    @PluginMethod
    public void receber(final PluginCall call) {
        final int ms = call.getInt("ms", 1000);
        new Thread(new Runnable() {
            @Override
            public void run() {
                synchronized (BluetoothPrinterPlugin.this) {
                    if (sessao == null) { call.reject("CONEXAO: sessão fechada"); return; }
                    try {
                        InputStream in = sessao.getInputStream();
                        ByteArrayOutputStream acc = new ByteArrayOutputStream();
                        long fim = System.currentTimeMillis() + ms;
                        long ultimo = 0;
                        byte[] buf = new byte[1024];
                        while (System.currentTimeMillis() < fim) {
                            int disp = in.available();
                            if (disp > 0) {
                                int n = in.read(buf, 0, Math.min(buf.length, disp));
                                if (n > 0) { acc.write(buf, 0, n); ultimo = System.currentTimeMillis(); }
                            } else if (ultimo > 0 && System.currentTimeMillis() - ultimo > 40) {
                                break;
                            } else {
                                Thread.sleep(5);
                            }
                        }
                        JSObject r = new JSObject();
                        r.put("dados", Base64.encodeToString(acc.toByteArray(), Base64.NO_WRAP));
                        call.resolve(r);
                    } catch (Exception e) {
                        fecharSessao();
                        call.reject("CONEXAO: " + e.getMessage());
                    }
                }
            }
        }).start();
    }

    @PluginMethod
    public void fechar(PluginCall call) {
        synchronized (this) { fecharSessao(); }
        call.resolve();
    }

    private BluetoothSocket conectar(BluetoothDevice d) throws Exception {
        try {
            BluetoothSocket s = d.createRfcommSocketToServiceRecord(SPP);
            s.connect();
            return s;
        } catch (Exception primeira) {
            try {
                BluetoothSocket s = d.createInsecureRfcommSocketToServiceRecord(SPP);
                s.connect();
                return s;
            } catch (Exception segunda) {
                // Algumas impressoras baratas só aceitam o canal 1 direto.
                Method m = d.getClass().getMethod("createRfcommSocket", int.class);
                BluetoothSocket s = (BluetoothSocket) m.invoke(d, 1);
                s.connect();
                return s;
            }
        }
    }

    /** Salva um arquivo (PDF, backup, planilha) e abre o compartilhar do Android. */
    @PluginMethod
    public void compartilhar(PluginCall call) {
        String nome = call.getString("nome", "arquivo");
        String mime = call.getString("mime", "application/octet-stream");
        String dados = call.getString("dados");
        if (dados == null) { call.reject("Faltam dados"); return; }
        try {
            File pasta = new File(getContext().getCacheDir(), "compartilhar");
            pasta.mkdirs();
            File f = new File(pasta, nome.replaceAll("[^A-Za-z0-9._-]", "_"));
            FileOutputStream fo = new FileOutputStream(f);
            try { fo.write(Base64.decode(dados, Base64.DEFAULT)); } finally { fo.close(); }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent envio = new Intent(Intent.ACTION_SEND);
            envio.setType(mime);
            envio.putExtra(Intent.EXTRA_STREAM, uri);
            envio.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent escolha = Intent.createChooser(envio, nome);
            escolha.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            escolha.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getContext().startActivity(escolha);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PermissionCallback
    private void aposPermissao(PluginCall call) {
        String metodo = call.getMethodName();
        if ("procurar".equals(metodo)) {
            if (precisaPermissaoBusca()) { call.reject("PERMISSAO_BUSCA"); return; }
            procurar(call); return;
        }
        if (getPermissionState("bluetooth") != PermissionState.GRANTED) {
            call.reject("PERMISSAO");
            return;
        }
        if ("parear".equals(metodo)) parear(call);
        else if ("ligar".equals(metodo)) ligar(call);
        else if ("imprimir".equals(metodo)) imprimir(call);
        else if ("abrir".equals(call.getMethodName())) abrir(call);
        else listar(call);
    }
}
