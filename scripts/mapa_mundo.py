"""Monta o Mapa do Mundo (3d/arte/mapas/mundo.webp) com as fotos aéreas dos mapas (mapas_de_cima.py) dentro do continente.
  python3 scripts/mapa_mundo.py            grava a imagem e o 3d/mundo_dados.js (caixas dos territórios e a grade dos toques)
O litoral e as fronteiras saem da mesma conta que o jogo usava (terraV e terrDe), então os lugares continuam onde estavam."""
import json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, '3d/arte/mapas/'); W, H = 2000, 1125
TERR = [('praia', .125, .64, .7), ('reino', .37, .67, 1.3), ('valdora', .235, .29, .98), ('floresta', .43, .27, .92), ('vale', .6, .3, .86)]
ARQ, INSET = (.84, .3), (.865, .75, .2)
def hsh(x, y): s = np.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - np.floor(s)
def vn(x, y):
    ix, iy = np.floor(x), np.floor(y); fx, fy = x - ix, y - iy; u, v = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy); a, b, c, d = hsh(ix, iy), hsh(ix + 1, iy), hsh(ix, iy + 1), hsh(ix + 1, iy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
def fbm(x, y): return vn(x, y) * .55 + vn(x * 2.1 + 3, y * 2.1) * .3 + vn(x * 4.3, y * 4.3 + 7) * .15
def terra(fx, fy): dx, dy = (fx - .37) / .35, (fy - .52) / .43; return 1 - dx * dx - dy * dy + (fbm(fx * 5, fy * 5) - .5) * .95 - np.maximum(0, (fx - .64) * 14)
def qual(fx, fy): wx, wy = fx + (fbm(fx * 6 + 9, fy * 6) - .5) * .08, fy + (fbm(fx * 6, fy * 6 + 5) - .5) * .08; return np.argmin(np.stack([np.hypot((wx - x) * 1.78, wy - y) / w for _, x, y, w in TERR]), 0)
def malha(w, h): return np.meshgrid(np.arange(w) / w, np.arange(h) / h)
# as caixas, na mesma grade de 800 x 450 do jogo
fx, fy = malha(800, 450); T0 = terra(fx, fy); R0 = np.where(T0 > 0, qual(fx, fy), -1); caixa = [[float(v) for v in (fx[R0 == i].min(), fy[R0 == i].min(), fx[R0 == i].max(), fy[R0 == i].max())] for i in range(5)]
g = R0[2::5, 2::5]; txt = ''.join('.' if v < 0 else str(v) for v in g.ravel()); rle = []; i = 0
while i < len(txt):
    j = i
    while j < len(txt) and txt[j] == txt[i]: j += 1
    rle.append(txt[i] + np.base_repr(j - i, 36).lower()); i = j
open(os.path.join(R, '3d/mundo_dados.js'), 'w', encoding='utf8').write("/* feito por scripts/mapa_mundo.py: onde fica cada território no Mapa do Mundo. caixa: praia, reino, valdora, floresta, vale; grade: %d x %d, em corridas (território + tamanho na base 36) */\nconst MUNDO_DADOS = { caixa: %s, gw: %d, gh: %d, grade: '%s' };\n" % (g.shape[1], g.shape[0], json.dumps([[round(v, 5) for v in c] for c in caixa]), g.shape[1], g.shape[0], ' '.join(rle)))
# a pintura
fx, fy = malha(W, H); T = terra(fx, fy); reg = np.where(T > 0, qual(fx, fy), -1); terraM = T > 0; X, Y = np.meshgrid(np.arange(W), np.arange(H)); n1, n2, n3 = fbm(fx * 9, fy * 6), fbm(fx * 28 + 5, fy * 18), fbm(fx * 70, fy * 44 + 3); fora = nd.distance_transform_edt(~terraM); dentro = nd.distance_transform_edt(terraM)
def mistura(A, B, k): return A + (np.asarray(B, float) - A) * (k[..., None] if np.ndim(k) else k)
raso = np.exp(-fora / 46); mar = mistura(np.zeros((H, W, 3)) + (24, 66, 104), (92, 172, 184), raso * .95); mar *= (1 + (n1 - .5) * .28 + (n3 - .5) * .10)[..., None]
for d, a in ((13, .5), (27, .32), (43, .2)): mar = mistura(mar, (222, 240, 236), np.clip(1 - np.abs(fora + (n2 - .5) * 12 - d) / 1.6, 0, 1) * a * (n3 > .42))
vaz = np.clip((fx + (n1 - .5) * .10 - .665) / .085, 0, 1); vaz = vaz * vaz * (3 - 2 * vaz); neb = np.clip((fbm(fx * 7 + 2, fy * 5) - .36) * 2.2, 0, 1); ceu = np.zeros((H, W, 3)) + (15, 9, 32); ceu = mistura(ceu, (74, 40, 128), neb * .75); ceu = mistura(ceu, (150, 84, 190), np.clip((fbm(fx * 12, fy * 9 + 4) - .6) * 3, 0, 1) * neb * .6)
rn = np.random.default_rng(7)
for _ in range(620):
    x, y, b = int(rn.uniform(.66, 1) * W), int(rn.uniform(0, 1) * H), rn.uniform(.35, 1); s = 2 if rn.random() < .1 else 1; ceu[y:y + s, x:x + s] = mistura(ceu[y:y + s, x:x + s], (255, 246, 226), b)
C = mistura(mar, ceu, vaz)
# sombra e a beirada de rocha do continente
s = nd.gaussian_filter(nd.shift(terraM.astype(float), (16, 7), order=0), 9); C = mistura(C, (6, 10, 24), np.clip(s, 0, 1) * .55)
for k in range(11, 0, -1): m = nd.shift(terraM.astype(float), (k, 0), order=0) > .5; m &= ~terraM; C[m] = (np.array((92, 68, 50)) * (1.18 - k * .066) * (.86 + .3 * n3[m])[:, None])
# o chão: a foto de cada mapa no lugar dela (fora da foto, espelhada)
chao = np.zeros((H, W, 3))
GRAO = nd.gaussian_filter(np.random.default_rng(3).normal(size=(H, W)), 1.1); GRAO /= GRAO.std()
def foto(nome, cx, cy, rx, ry, borda=.06):
    """a foto no lugar dela e a força (some nas beiradas); em volta, só o chão borrado com textura, para não repetir casas"""
    w, h = max(8, round(2 * rx * .78)), max(8, round(2 * ry * .78)); im = Image.open(D + nome + '.webp').convert('RGB').resize((w, h), Image.LANCZOS); u, v = (X - cx) / w + .5, (Y - cy) / h + .5
    ix, iy = lambda q: np.clip((q * w).astype(int), 0, w - 1), lambda q: np.clip((q * h).astype(int), 0, h - 1); A = np.asarray(im.filter(ImageFilter.UnsharpMask(1.2, 90, 1)), float)[iy(v), ix(u)]
    m = .07; miolo = im.crop((round(w * m), round(h * m), round(w * (1 - m)), round(h * (1 - m)))).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(15)).resize((w, h)); B = np.asarray(miolo, float)[iy(np.clip(v + (n2 - .5) * .16, 0, .999)), ix(np.clip(u + (n1 - .5) * .22, 0, .999))] * (1 + (n3 - .5) * .5 + (n2 - .5) * .3 + GRAO * .055)[..., None]
    d = np.minimum.reduce([u, 1 - u, v, 1 - v]); return A, B, np.clip((d - .02 + (n2 - .5) * .03) / borda, 0, 1)
TOM = {'valdora': (1.30, 1.08, .96), 'floresta': (.98, 1.16, 1.0), 'vale': (1.02, 1.0, 1.12), 'praia': (1, 1, 1), 'reino': (1, 1, 1)}
for k, (nome, *_r) in enumerate(TERR): x0, y0, x1, y1 = caixa[k]; m = reg == k; A, B, f = foto(nome, (x0 + x1) / 2 * W, (y0 + y1) / 2 * H, (x1 - x0) / 2 * W, (y1 - y0) / 2 * H); chao[m] = (mistura(B, A, f) * np.array(TOM[nome]))[m]
ruido = lambda q: (lambda z: z / z.std())(nd.gaussian_filter(np.random.default_rng(int(q)).normal(size=(H, W)), q)); alt = ruido(34) * 1.0 + ruido(13) * .28 + ruido(5) * .06 + np.minimum(dentro, 60) / 60 * 1.6; gy, gx = np.gradient(alt); luz = np.clip(1 + (-gx - gy) * 3.4, .74, 1.28); chao = chao * luz[..., None] * 1.06
chao = mistura(chao, (232, 210, 156), np.clip(1 - (dentro + (n3 - .5) * 10) / 11, 0, 1) * .85)
div = np.zeros((H, W), bool); div[:, 1:] |= (reg[:, 1:] != reg[:, :-1]) & terraM[:, 1:] & terraM[:, :-1]; div[1:] |= (reg[1:] != reg[:-1]) & terraM[1:] & terraM[:-1]; dd = nd.distance_transform_edt(~div); chao = mistura(chao, (34, 18, 12), np.clip(1 - dd / 9, 0, 1) * .55); chao = mistura(chao, (255, 226, 150), np.clip(1.6 - dd / 1.3, 0, 1) * .8 * (((X + Y) // 9) % 2))
C = np.where(terraM[..., None], chao, C); C = mistura(C, (40, 24, 14), np.clip(1.5 - np.minimum(dentro + 0, 99) / 1.4, 0, 1) * terraM * .85)
# a Cidade Submersa solta no vazio e o Rio das Memórias no recorte redondo
cx, cy = ARQ[0] * W, ARQ[1] * H; A, B, f = foto('cidade', cx, cy, .135 * W, .225 * H); r = (np.abs((X - cx) / (.1053 * W)) ** 2.6 + np.abs((Y - cy) / (.1755 * H)) ** 2.6) ** (1 / 2.6); C = mistura(C, A * 1.08, np.clip((1.0 - r - (n2 - .5) * .22) / .2, 0, 1) * (~terraM))
cx, cy, ir = INSET[0] * W, INSET[1] * H, INSET[2] * H; r = np.hypot(X - cx, Y - cy); A, B, f = foto('memorias', cx, cy, ir, ir * .8); A = mistura(B, A, f) * 1.25; m = np.clip(ir - r, 0, 1); C = mistura(C, (4, 6, 16), np.clip(1 - np.abs(r - ir - 4) / 22, 0, 1) * .6); C = mistura(C, A * np.clip(1.16 - (r / ir) ** 3 * .5, .4, 1.2)[..., None], m)
for q, l, cor in ((ir, 7, (34, 20, 10)), (ir, 4.2, (212, 158, 70)), (ir - 1.5, 1.1, (255, 236, 178))): C = mistura(C, cor, np.clip(l - np.abs(r - q), 0, 1))
v = np.hypot((fx - .5) * 1.15, fy - .5); C *= np.clip(1.12 - v * v * .95, .5, 1.1)[..., None]; e = np.minimum.reduce([X, Y, W - 1 - X, H - 1 - Y]).astype(float)
for l0, l1, cor in ((0, 13, (28, 16, 8)), (3, 10, (200, 146, 62)), (4.5, 6, (255, 230, 160)), (15, 16.5, (190, 140, 66))): C = mistura(C, cor, np.clip(np.minimum(e - l0 + 1, l1 - e + 1), 0, 1))
im = Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)); im.save(D + 'mundo.webp', quality=82, method=6); print('mundo', im.size, os.path.getsize(D + 'mundo.webp') // 1024, 'KB; dados', os.path.getsize(os.path.join(R, '3d/mundo_dados.js')), 'bytes')
