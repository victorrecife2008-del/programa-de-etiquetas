import json, subprocess, sys, numpy as np, cv2
texts = ["L301126-05", "Frango desfiado\nLote L301126-05\nManip. 30/11/2026 16:32\nVal. 03/12/2026 16:32\nResfriado",
         "Molho de tomate com manjericão — lote L301126-03 · validade 05/12/2026 11:45 · responsável João Lima · Resfriado 0 °C a 4 °C",
         "x"*150]
out = json.loads(subprocess.check_output(["node","test/qrdump.js",json.dumps(texts)]))
det = cv2.QRCodeDetector()
ok = 0
for t, m in zip(texts, out):
    rows = m.split("\n"); n = len(rows)
    a = np.array([[0 if c=='1' else 255 for c in r] for r in rows], dtype=np.uint8)
    a = np.pad(a, 4, constant_values=255)
    img = cv2.resize(a, None, fx=10, fy=10, interpolation=cv2.INTER_NEAREST)
    val, pts, _ = det.detectAndDecode(img)
    good = val == t
    ok += good
    print(n, "OK" if good else "FAIL", repr(val[:40]))
sys.exit(0 if ok == len(texts) else 1)
