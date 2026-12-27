"""Revelação de filme dos ícones: python3 scripts/icones/revela.py pasta_raw saida lado ids...   (raw de roda_cinema.js, luz até 12)"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, median_filter, zoom
ent, sai, lado = sys.argv[1], sys.argv[2], int(sys.argv[3]); ids = sys.argv[4:]; os.makedirs(sai, exist_ok=True)
def aces(x): return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
for i in ids:
    r = np.fromfile(f'{ent}/{i}.raw', np.uint16).astype(np.float32); n = int((len(r) / 3) ** .5); a = r.reshape(n, n, 3) / 65535 * 12
    # ponto solto (ruído) vira a mediana dos vizinhos
    m = np.stack([median_filter(a[..., k], 3) for k in range(3)], -1); l = a.max(-1); lm = m.max(-1); bad = l > lm * 1.7 + .05; a[bad] = m[bad]; a = a * .6 + m * .4
    l = a.max(-1, keepdims=True); br = a * np.clip((l - .75) / .9, 0, 1); bl = sum(np.stack([gaussian_filter(br[..., k], n * s) for k in range(3)], -1) * w for s, w in ((.008, .35), (.025, .35), (.07, .4)))
    # raios de luz: o brilho arrastado para fora do ponto mais claro
    w = br.sum(-1) + 1e-6; y, x = np.mgrid[0:n, 0:n]; cx, cy = (x * w).sum() / w.sum(), (y * w).sum() / w.sum(); rai = np.zeros_like(a); q = br.copy(); N = 14
    for k in range(1, N + 1):
        z = 1 - k * .022; sx, sy = np.clip(cx + (x - cx) * z, 0, n - 1).astype(int), np.clip(cy + (y - cy) * z, 0, n - 1).astype(int); rai += br[sy, sx] * (1 - k / N) / N
    a = a + bl + rai * .55; a = aces(a * .92) ** (1 / 2.2)
    g = a @ np.array([.3, .59, .11]); a = np.clip(g[..., None] + (a - g[..., None]) * 1.08, 0, 1); d = np.hypot(x / n - .5, y / n - .5); a *= (1 - .55 * np.clip((d - .36) / .36, 0, 1) ** 1.4)[..., None]
    im = Image.fromarray((a * 255).astype(np.uint8)).resize((lado, lado), Image.LANCZOS); b = np.asarray(im).astype(np.float32); s = np.stack([gaussian_filter(b[..., k], .9) for k in range(3)], -1); b = np.clip(b + (b - s) * .55, 0, 255); Image.fromarray(b.astype(np.uint8)).save(f'{sai}/{i}.webp', quality=92)
