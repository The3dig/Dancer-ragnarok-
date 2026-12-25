"""🏺 As relíquias esculpidas pela outra conversa (kit-kravenox/reliquias) entram no jogo:  python3 scripts/icones/recebe_reliquias.py PASTA_DO_KIT
   512/<id>.webp vira 3d/arte/reliquias/<id>.webp (256). Quando a de 128 vem mais de perto (corrente comprida), usa o mesmo recorte nela."""
import os, sys, glob
import numpy as np, cv2
from PIL import Image
K = sys.argv[1]; S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d/arte/reliquias'); os.makedirs(S, exist_ok=True)
plano = lambda i: cv2.cvtColor(np.asarray(Image.alpha_composite(Image.new('RGBA', i.size, (40, 32, 52, 255)), i).convert('RGB')), cv2.COLOR_RGB2GRAY).astype(np.float32)
for f in sorted(glob.glob(K + '/512/*.webp')):
    n = os.path.basename(f); g = Image.open(f).convert('RGBA'); p = Image.open(f'{K}/128/{n}').convert('RGBA'); G = plano(g); m = (-1, 512, 0, 0)
    for w in range(280, 513, 8):
        t = cv2.resize(plano(p), (w, w), interpolation=cv2.INTER_CUBIC); r = cv2.matchTemplate(G, t, cv2.TM_CCOEFF_NORMED); _, v, _, (x, y) = cv2.minMaxLoc(r)
        if v > m[0] + (.004 if w == 512 else 0): m = (v, w, x, y)
    v, w, x, y = m
    if w < 480 and v > .8: g = g.crop((x, y, x + w, y + w)); print(n, 'recorte', w, x, y, round(v, 2))
    g.resize((256, 256), Image.LANCZOS).save(f'{S}/{n}', quality=88, method=6)
print(len(os.listdir(S)), 'prontas', sum(os.path.getsize(f'{S}/{q}') for q in os.listdir(S)) // 1024, 'KB')
