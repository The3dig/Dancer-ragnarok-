#!/usr/bin/env python3
"""As oito medalhas do rank de aventureiro (31/12), feitas aqui: cada uma é um relevo de verdade (altura por ponto), com a luz de cima à esquerda.
   Quanto maior o rank, mais nobre o metal e mais rica a forma. python3 scripts/medalhas_rank.py [folha.png]   ->   3d/arte/ui/rank_<letra>.webp"""
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
N = 768; SAI = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte', 'ui'); FONTE = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); X = (X - N / 2 + .5) / (N / 2); Y = (Y - N / 2 + .5) / (N / 2); R = np.hypot(X, Y); A = np.arctan2(Y, X); RNG = np.random.default_rng(7)
def suaviza(h, s): fx, fy = np.fft.rfftfreq(N), np.fft.fftfreq(N)[:, None]; return np.fft.irfft2(np.fft.rfft2(h) * np.exp(-2 * (math.pi * s) ** 2 * (fx * fx + fy * fy)), s=(N, N)).astype(np.float32)
def distancia(m, lim=.26):   # distância até a beira de fora, até 'lim' (o resto fica no limite)
    W = int(lim * N / 2); g = np.where(m, np.float32(W), 0); 
    for eixo in (1, -1):
        c = np.zeros(N, np.float32)
        for y in range(N)[::eixo]: c = np.minimum(np.where(m[y], c + 1, 0), W); g[y] = np.minimum(g[y], c)
    g = g * g; d = g.copy()
    for x in range(1, W): d[:, x:] = np.minimum(d[:, x:], g[:, :-x] + x * x); d[:, :-x] = np.minimum(d[:, :-x], g[:, x:] + x * x)
    return np.sqrt(d) / (N / 2)
sua = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mascara(f):
    im = Image.new('L', (N * 2, N * 2), 0); f(ImageDraw.Draw(im)); return np.asarray(im.resize((N, N), Image.LANCZOS), np.float32) / 255
def chanfro(m, larg, alt):   # sobe da beira para dentro, como peça cunhada
    d = distancia(m > .5); return np.where(m > .5, alt * np.sqrt(1 - (1 - np.clip(d / larg, 0, 1)) ** 2), 0)
px = lambda x, y: (N + x * N, N + y * N)
def estrela(n, fora, dentro, gira=0): return mascara(lambda d: d.polygon([px(r * math.cos(a), r * math.sin(a)) for i in range(2 * n) for r, a in [((fora if i % 2 == 0 else dentro), math.pi * i / n + gira - math.pi / 2)]], fill=255))
def letra(t):   # "S+": o S grande e o + pequeno, em cima à direita
    def poe(d, c, tam, x, y): f = ImageFont.truetype(FONTE, int(N * 2 * tam)); q = f.getbbox(c); d.text((N + x * N - (q[0] + q[2]) / 2, N + y * N - (q[1] + q[3]) / 2), c, font=f, fill=255, stroke_width=0 if tam > .4 else 10, stroke_fill=255)
    return mascara(lambda d: poe(d, t, .56, 0, 0) if len(t) == 1 else (poe(d, t[0], .52, -.10, .03), poe(d, t[1], .25, .30, -.17)))
def folhas():
    m = np.zeros((N, N), np.float32); h = np.zeros((N, N), np.float32)
    for lado in (-1, 1):
        for i in range(9):
            a = math.radians(98 + i * 17.5); cx, cy = lado * .80 * math.cos(a - math.pi / 2) if False else lado * .80 * math.sin(math.radians(172 - i * 17.5)), -.80 * math.cos(math.radians(172 - i * 17.5)); t = math.atan2(cy, cx)
            for s in (-1, 1):
                ang = t + math.pi / 2 * -lado + s * .52 * (1 if lado > 0 else 1); ox, oy = cx + .055 * math.cos(ang), cy + .055 * math.sin(ang); u = (X - ox) * math.cos(ang) + (Y - oy) * math.sin(ang); v = -(X - ox) * math.sin(ang) + (Y - oy) * math.cos(ang)
                e = 1 - (u / .098) ** 2 - (v / (.036 * (1 - .45 * np.clip(u / .098, -1, 1)))) ** 2; f = np.where(e > 0, .085 * np.sqrt(np.clip(e, 0, 1)) - .012 * np.exp(-(v / .004) ** 2), 0); h = np.maximum(h, f + (e > 0) * .05 * (.6 + .02 * i)); m = np.maximum(m, (e > 0).astype(np.float32))
    return m, h
# metal: [escuro, meio, claro, brilho]
FERRO = [(28, 27, 32), (92, 92, 102), (168, 170, 182), (232, 236, 246)]; COBRE = [(46, 18, 10), (142, 68, 38), (220, 132, 84), (255, 222, 190)]; BRONZE = [(48, 28, 10), (142, 96, 38), (214, 166, 86), (255, 234, 178)]
PRATA = [(34, 40, 56), (124, 136, 158), (208, 218, 234), (255, 255, 255)]; OURO = [(66, 34, 6), (184, 122, 26), (246, 200, 88), (255, 248, 206)]
def cor(p, t): t = np.clip(t, 0, 1)[..., None] * 3; p = np.array(p, np.float32); i = np.clip(np.floor(t[..., 0]).astype(int), 0, 2); return p[i] + (p[i + 1] - p[i]) * (t - i[..., None])
# rank: [metal do aro, metal da letra, esmalte do fundo, raios, louro, pedras, coroa]
RANKS = {'F': (FERRO, FERRO, (46, 44, 50), None, 0, None, 0), 'E': (COBRE, COBRE, (62, 30, 24), None, 0, None, 0), 'D': (BRONZE, BRONZE, (58, 52, 26), (4, 1., .62, 0), 0, None, 0), 'C': (PRATA, PRATA, (28, 54, 92), (8, .97, .78, 0), 0, None, 0),
    'B': (OURO, OURO, (30, 62, 120), (8, .99, .80, 0), 1, None, 0), 'A': (OURO, OURO, (12, 92, 62), (12, .99, .80, 0), 1, (60, 240, 160), 0), 'S': (OURO, OURO, (76, 28, 134), (16, 1., .80, 0), 1, (196, 110, 255), 0), 'S+': (OURO, PRATA, (132, 12, 26), (12, 1., .74, 0), 1, (255, 70, 60), 1)}
def grao(s, k): g = suaviza(RNG.standard_normal((N, N)).astype(np.float32), s); return g / g.std() * k
def medalha(t):
    aro, let, esm, raio, louro, pedra, coroa = RANKS[t]; rd = .74 if raio or louro else .90; H = np.zeros((N, N), np.float32); M = np.zeros((N, N), np.float32)
    if raio:
        n, fo, de, gi = raio; e = estrela(n, fo, de, gi); d = distancia(e > .5); H = np.where(e > .5, .02 + np.minimum(d * .55, .16), 0); M = np.maximum(M, e)
        if n >= 12: e2 = estrela(n, fo * .90, de * .92, gi + math.pi / n); d2 = distancia(e2 > .5); H = np.maximum(H, np.where(e2 > .5, .01 + np.minimum(d2 * .5, .13), 0)); M = np.maximum(M, e2)
    if louro: fm, fh = folhas(); H = np.where(fm > 0, np.maximum(H, .10 + fh), H); M = np.maximum(M, fm)
    disco = sua(rd + .004, rd - .004, R); H = np.where(R < rd, .13 + .05 * np.sqrt(np.clip(1 - (R / rd) ** 8, 0, 1)), H); M = np.maximum(M, disco)
    q = (R - rd * .925) / (rd * .075); corda = np.where(np.abs(q) < 1, np.sqrt(np.clip(1 - q * q, 0, 1)), 0); H += corda * (.055 + .020 * np.sin(A * 44 + q * 2.2)); q2 = (R - rd * .80) / (rd * .028); H += np.where(np.abs(q2) < 1, .030 * np.sqrt(np.clip(1 - q2 * q2, 0, 1)), 0)
    campo = sua(rd * .775, rd * .765, R); H -= campo * (.055 - .05 * R / rd); risco = .5 + .5 * np.cos(A * 36); H += campo * .0045 * risco * sua(.08, .3, R)
    L = letra(t); H += chanfro(L, .032, .085); L = np.clip(L, 0, 1); P = np.zeros((N, N), np.float32)
    if pedra:
        for a in ([0, 90, 180, 270] if len(t) == 1 else range(0, 360, 60)):
            a = math.radians(a - 90 if not coroa else a - 60); x, y = rd * .925 * math.cos(a), rd * .925 * math.sin(a); e = 1 - ((X - x) ** 2 + (Y - y) ** 2) / .078 ** 2; en = 1 - ((X - x) ** 2 + (Y - y) ** 2) / .10 ** 2; H = np.where(en > 0, .21 + .03 * np.sqrt(np.clip(en, 0, 1)), H); H = np.where(e > 0, .20 + .10 * np.sqrt(np.clip(e, 0, 1)), H); P = np.maximum(P, sua(0, .12, e))
    if coroa:
        c = mascara(lambda d: d.polygon([px(*v) for v in [(-.27, -.60), (-.36, -.93), (-.17, -.78), (0, -1.0), (.17, -.78), (.36, -.93), (.27, -.60), (0, -.555)]], fill=255)); H = np.where(c > .5, .30 + chanfro(c, .05, .08), H); M = np.maximum(M, c); P *= 1 - c
        for x, y in ((-.36, -.93), (0, -.985), (.36, -.93)): e = 1 - ((X - x) ** 2 + (Y - y) ** 2) / .042 ** 2; H = np.where(e > 0, .36 + .06 * np.sqrt(np.clip(e, 0, 1)), H); M = np.maximum(M, sua(0, .1, e))
        e = 1 - (X / .055) ** 2 - ((Y + .70) / .07) ** 2; H = np.where(e > 0, .38 + .07 * np.sqrt(np.clip(e, 0, 1)), H); P = np.maximum(P, sua(0, .12, e)); L *= 1 - c; campo = campo * (1 - c)
    H = suaviza(H + grao(1.6, .0005) + grao(9, .0014), 1.1); gy, gx = np.gradient(H, 2 / N); k = 1.15; nx, ny, nz = -gx * k, -gy * k, np.ones_like(H); n = np.sqrt(nx * nx + ny * ny + 1); nx /= n; ny /= n; nz /= n
    luz = np.array([-.52, -.66, .54]); luz /= np.linalg.norm(luz); dif = np.clip(nx * luz[0] + ny * luz[1] + nz * luz[2], 0, 1); hx, hy, hz = luz[0], luz[1], luz[2] + 1; hn = math.sqrt(hx * hx + hy * hy + hz * hz); esp = np.clip((nx * hx + ny * hy + nz * hz) / hn, 0, 1)
    vale = np.clip((suaviza(H, 11) - H) * 9, 0, 1); ceu = np.clip(.5 - ny * .62 - nx * .22, 0, 1); faixa = np.exp(-((ny * .8 + nx * .3 + .08) / .16) ** 2) * (1 - nz) * 1.1
    tom = .16 + .50 * dif + .30 * (ceu - .5) + .30 * esp ** 14 + .22 * faixa - .48 * vale + grao(5, .020) + .10 * (-Y) * .5
    C = cor(aro, tom); C = C * (1 - L[..., None]) + cor(let, tom + .10) * L[..., None]
    f = (campo * (1 - L))[..., None]; brilho = np.exp(-(((X + .24) / .34) ** 2 + ((Y + .30) / .24) ** 2)); base = np.array(esm, np.float32) * (.62 + .85 * dif + .35 * risco * .4)[..., None] + np.array([255, 250, 240]) * (.17 * brilho + .5 * esp ** 40)[..., None]
    sombra = np.clip((np.roll(suaviza(L, 7), (11, 9), (0, 1)) - L) * .85, 0, 1) * campo; borda = sua(rd * .60, rd * .77, R) * .45; C = C * (1 - f) + base * (1 - borda[..., None]) * f; C *= 1 - (sombra * .62)[..., None]
    if pedra: g = P[..., None]; pc = np.array(pedra, np.float32); C = C * (1 - g) + (pc * (.22 + .95 * np.clip(.5 + ny * .9 + nx * .5, 0, 1))[..., None] + 255 * (esp ** 30)[..., None] * .95) * g
    al = np.clip(M, 0, 1); fora = np.clip(suaviza(np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)), np.float32) / 255, 1.6) * 1.05, 0, 1); C = C * al[..., None] + np.array([22, 12, 6]) * (1 - al[..., None]); sai = np.dstack([np.clip(C, 0, 255), fora * 255]).astype(np.uint8); im = Image.fromarray(sai, 'RGBA'); return im.filter(ImageFilter.UnsharpMask(1.6, 60, 2))
if __name__ == '__main__':
    F = []
    for t in RANKS if not os.environ.get('SO') else [os.environ['SO']]:   # SO=C: só essa medalha
        im = medalha(t); s = os.path.join(SAI, f"rank_{t.lower().replace('+', 'm')}.webp"); im.resize((320, 320), Image.LANCZOS).save(s, quality=88, method=6); im.resize((64, 64), Image.LANCZOS).save(s.replace('.webp', '_p.webp'), quality=90, method=6); F.append(im); print(s, os.path.getsize(s))   # _p: a pequena, do lado do nome
    if len(sys.argv) > 1:
        fo = Image.new('RGB', (4 * 260, 2 * 260 + 50), (46, 24, 12))
        for i, im in enumerate(F): a = im.resize((250, 250), Image.LANCZOS); fo.paste(a, (i % 4 * 260 + 5, i // 4 * 260 + 5), a); a = im.resize((26, 26), Image.LANCZOS); fo.paste(a, (i * 40 + 10, 532), a)
        fo.save(sys.argv[1])
