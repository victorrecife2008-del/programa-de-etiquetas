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
        else listar(call);
    }
}
