# Selos redondos das portas do Limiar: um recorte da cena grande dentro do aro de ouro dos selos de 24/12.
#   python3 selos.py /tmp/e   (lê bn_<cena>.png de lá e grava 3d/arte/ui/selo_dg_<porta>.webp, 224 px)
import os, sys
import numpy as np
from PIL import Image
ARTE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '3d', 'arte', 'ui')
#        porta: (cena, centro x, centro y, lado) em partes da altura da faixa (400)
ONDE = {'templo': ('templo', 1.66, .60, .80), 'cripta': ('cripta', 1.50, .55, .90), 'arena': ('arena', 1.52, .60, .80), 'mina': ('mina', 1.35, .60, .80), 'fsinos': ('fsinos', 1.94, .42, .80), 'fcinzas': ('fcinzas', 1.58, .42, .80), 'ftrono': ('ftrono', 1.41, .45, .86), 'capitulos': ('capitulos', 1.55, .50, .96), 'carmesim': ('carmesim', 1.50, .48, .92), 'jfliper': ('fliper', 1.50, .62, .72), 'cata': ('cata', 1.5, .55, .9), 'facc': ('forte', 2.0, .5, .9)}
aro = np.asarray(Image.open(os.path.join(ARTE, 'selo_dg_mina.webp')).convert('RGBA').resize((448, 448), Image.LANCZOS)).astype(np.float32) / 255
Y, X = np.mgrid[0:448, 0:448] / 447 * 2 - 1; r = np.hypot(X, Y); dentro = np.clip((.845 - r) * 224, 0, 1)[..., None]; sombra = np.clip((.845 - r) / .16, 0, 1)[..., None] ** .6
for p in sys.argv[2:] or ONDE:
    c, x, y, l = ONDE[p]; im = Image.open(f'{sys.argv[1]}/bn_{c}.png').convert('RGB'); H = im.height; q = [round(k * H) for k in (x - l / 2, y - l / 2, x + l / 2, y + l / 2)]; a = np.asarray(im.crop(q).resize((448, 448), Image.LANCZOS)).astype(np.float32) / 255
    a = np.clip(a * 1.16 + .01, 0, 1) * (.45 + .55 * sombra); s = np.dstack([aro[..., :3] * (1 - dentro) + a * dentro, aro[..., 3:]]); Image.fromarray((s * 255 + .5).astype(np.uint8), 'RGBA').resize((224, 224), Image.LANCZOS).save(f"{os.environ.get('SAIDA', ARTE)}/selo_dg_{p}.webp", quality=88, method=6)
