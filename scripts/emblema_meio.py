"""O emblema das facções dividido exatamente ao meio (o Rone, 25/12: "estão maiores o lado da luz do que da escuridão").
O desenho original (3d/arte/originais/emblema_faccoes_gemini_0612.jpg) fica como veio. Aqui sai só a versão usada no chão das arenas:
os espinhos entram o mesmo tanto dos dois lados, e o meio sol e a meia lua do centro ficam cada um no lado dele.
    python3 scripts/emblema_meio.py antigo.webp novo.webp"""
import sys
import numpy as np
from PIL import Image

ent, sai = sys.argv[1:3]
im = Image.open(ent).convert('RGBA'); a = np.asarray(im).astype(np.float32); n = a.shape[0]; c = (n - 1) / 2
y, x = np.mgrid[0:n, 0:n].astype(np.float32); r = np.hypot(x - c, y - c) / (n / 2)
esp = a[:, ::-1]                                   # o desenho no espelho
dir_ = (x >= c)[..., None]
mos = np.where(dir_, a, esp)                       # mosaico: a metade da direita vale para as duas
dis_b = np.where(dir_, esp, a)                     # disco, parte de baixo: a metade da esquerda (o sol)
def passo(lo, hi, v): t = np.clip((v - lo) / (hi - lo), 0, 1); return (t * t * (3 - 2 * t))[..., None]
F = a.copy(); k = 1 - passo(.842, .856, r); F = F * (1 - k) + mos * k          # o aro de fora, com as runas, fica como era
k = (1 - passo(.285, .292, r)) * passo(c - 1.5, c + 1.5, y); F = F * (1 - k) + dis_b * k
# do lado claro, onde os espinhos entravam, os raios de vidro continuam até a linha (o mesmo desenho, espelhado no ângulo)
ang = np.degrees(np.arctan2(y - c, np.abs(x - c))); LIM = 21.; a2 = np.radians(2 * LIM - ang); rp = np.hypot(x - c, y - c); sx = np.clip(c + rp * np.cos(a2), 0, n - 1); sy = np.clip(c + rp * np.sin(a2), 0, n - 1)
x0 = np.floor(sx).astype(int); y0 = np.floor(sy).astype(int); x1 = np.minimum(x0 + 1, n - 1); y1 = np.minimum(y0 + 1, n - 1); fx = (sx - x0)[..., None]; fy = (sy - y0)[..., None]
mos_b = (F[y0, x0] * (1 - fx) + F[y0, x1] * fx) * (1 - fy) + (F[y1, x0] * (1 - fx) + F[y1, x1] * fx) * fy
k = (1 - passo(LIM - .6, LIM + .6, ang)) * passo(c - 1., c + 1., y) * passo(.300, .306, r) * (1 - passo(.835, .842, r)); F = F * (1 - k) + mos_b * k
rgb = F[..., :3]; lum = (rgb * np.array([.3, .59, .11], np.float32)).sum(-1, keepdims=True)
# no lado escuro, os raios dourados do disco viram luar
ouro = np.clip((rgb[..., :1] - rgb[..., 2:3] - 14) / 46, 0, 1); cima = 1 - passo(c - 1.5, c + 1.5, y); disco = 1 - passo(.285, .292, r)
rgb = rgb * (1 - ouro * cima * disco) + np.clip(lum * np.array([.92, .80, 1.34], np.float32), 0, 255) * ouro * cima * disco
# a Escuridão ganha cor (preto parece vazio, e o lado claro parece maior do que é)
den = 1 - passo(.842, .856, r); rgb = rgb * (1 - den * cima) + np.clip(rgb * np.array([1.30, 1.10, 1.62], np.float32) + np.array([5, 1, 11], np.float32), 0, 255) * den * cima
claros = np.clip((lum - 92) / 60, 0, 1) * den * cima * (1 - disco); rgb = rgb * (1 - claros) + np.clip(lum * np.array([.52, .38, .86], np.float32), 0, 255) * claros   # nada claro do lado da Escuridão
baixo = 1 - cima; rgb = rgb * (1 - den * baixo) + rgb * np.array([.95, .93, .92], np.float32) * den * baixo
risco = np.exp(-((y - c) / 2.2) ** 2)[..., None] * (1 - passo(.835, .842, r)) * .85; rgb = rgb * (1 - risco) + np.array([26, 16, 30], np.float32) * risco
F[..., :3] = rgb; Image.fromarray(np.clip(F, 0, 255).astype(np.uint8), 'RGBA').save(sai, quality=88, method=6)
o = np.asarray(Image.open(sai).convert('RGB')).astype(float); L = o @ [.3, .59, .11]; m = r < .84
print('luz média: escuridão %.0f, luz %.0f' % (L[m & (y < c)].mean(), L[m & (y > c)].mean()), '| diferença esquerda/direita %.1f' % abs(L[m & (x < c)].mean() - L[m & (x > c)].mean()))
