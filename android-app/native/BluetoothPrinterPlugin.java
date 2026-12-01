package br.com.etiquetasproducao.app;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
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
    permissions = { @Permission(alias = "bluetooth", strings = { Manifest.permission.BLUETOOTH_CONNECT }) }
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
        if (getPermissionState("bluetooth") != PermissionState.GRANTED) {
            call.reject("PERMISSAO");
            return;
        }
        if ("imprimir".equals(call.getMethodName())) imprimir(call);
        else if ("abrir".equals(call.getMethodName())) abrir(call);
        else listar(call);
    }
}
