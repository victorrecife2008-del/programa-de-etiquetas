# gera fotos de teste: DANFE com código de barras (Code 128) e boleto (ITF), em cima da mesa, com perspectiva e luz desigual
import numpy as np, cv2, sys
sys.path.insert(0, '/home/claude/bt')
from gen import widths128, widthsITF, chave, bol
def draw(ws, mod, h):
    W = sum(ws) * mod; img = np.full((h, W), 255, np.uint8); x = 0
    for i, wd in enumerate(ws):
        if i % 2 == 0: img[:, x:x + wd * mod] = 0
        x += wd * mod
    return img
def foto(barra, nome, titulo):
    page = np.full((2970, 2100), 250, np.uint8)
    cv2.putText(page, titulo, (120, 200), cv2.FONT_HERSHEY_SIMPLEX, 3, 20, 6)
    for y in range(700, 2900, 60): cv2.putText(page, 'LINHA DE TEXTO 1234 PRODUTO ' + str(y), (120, y), cv2.FONT_HERSHEY_SIMPLEX, 1.4, 40, 3)
    page[300:300 + barra.shape[0], 1000:1000 + barra.shape[1]] = barra if barra.shape[1] <= 1000 else cv2.resize(barra, (1000, barra.shape[0]), interpolation=cv2.INTER_AREA)
    H, W = 3024, 4032
    mesa = np.full((H, W), 70, np.uint8)
    src = np.float32([[0, 0], [2100, 0], [2100, 2970], [0, 2970]])
    dst = np.float32([[1000, 140], [3000, 200], [3080, 2900], [930, 2860]])
    M = cv2.getPerspectiveTransform(src, dst)
    out = cv2.warpPerspective(page, M, (W, H), dst=mesa, borderMode=cv2.BORDER_TRANSPARENT)
    yy, xx = np.mgrid[0:H, 0:W]; out = np.clip(out * (0.8 + 0.2 * xx / W) + np.random.default_rng(1).normal(0, 4, out.shape), 0, 255).astype(np.uint8)
    out = cv2.GaussianBlur(out, (0, 0), 1.0)
    cv2.imwrite(nome, cv2.cvtColor(out, cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_JPEG_QUALITY, 88])
foto(draw(widths128(chave), 2, 130), '/home/claude/app/test/nf_barras.jpg', 'DANFE')
foto(draw(widthsITF(bol), 2, 130), '/home/claude/app/test/boleto_barras.jpg', 'BOLETO')
open('/home/claude/app/test/barras_esperado.txt', 'w').write(chave + '\n' + bol + '\n')
print(chave, bol)
