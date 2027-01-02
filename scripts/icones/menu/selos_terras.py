# Selos redondos dos lugares novos: um recorte da pintura de cada um (3d/arte/paginas/aNN.webp) dentro do aro de ouro dos selos das cidades.  python3 selos_terras.py
import os, numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '3d', 'arte'); ONDE = {1: (480, 300, 440), 2: (480, 250, 480), 3: (520, 230, 440), 4: (330, 260, 480), 5: (480, 300, 440), 6: (500, 260, 470), 7: (480, 290, 480), 8: (480, 270, 500), 9: (440, 300, 480), 10: (480, 290, 470)}
aro = np.asarray(Image.open(os.path.join(A, 'ui', 'selo_solmira.webp')).convert('RGBA').resize((448, 448), Image.LANCZOS)).astype(float) / 255; Y, X = np.mgrid[0:448, 0:448] / 447 * 2 - 1; r = np.hypot(X, Y); dentro = np.clip((.845 - r) * 224, 0, 1)[..., None]; sombra = np.clip((.845 - r) / .16, 0, 1)[..., None] ** .6
for i, (cx, cy, s) in ONDE.items():
    q = Image.open(os.path.join(A, 'paginas', f'a{i:02d}.webp')).convert('RGB'); x, y = int(np.clip(cx - s / 2, 0, 960 - s)), int(np.clip(cy - s / 2, 0, 540 - s)); a = np.asarray(q.crop((x, y, x + s, y + s)).resize((448, 448), Image.LANCZOS)).astype(float) / 255
    a = np.clip(a * 1.22 + .02, 0, 1) * (.45 + .55 * sombra); Image.fromarray((np.clip(np.dstack([aro[..., :3] * (1 - dentro) + a * dentro, aro[..., 3:]]), 0, 1) * 255).astype('u1'), 'RGBA').resize((224, 224), Image.LANCZOS).save(os.path.join(A, 'paginas', f's{i:02d}.webp'), quality=86, method=6)
