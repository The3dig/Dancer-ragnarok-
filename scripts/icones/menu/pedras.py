# As pedras do Templo do Eco e da Torre do Cisma (3d/tex/*.jpg), feitas aqui em 31/12: relevo calculado, luz do alto à esquerda e emenda que não aparece (repete para todos os lados).
#   python3 pedras.py pasta_de_saida [nomes]
import sys, os; import numpy as np; from PIL import Image; from scipy import ndimage as nd
def ruido(N, base, sem, oit=5, ganho=.5, M=None):
    """ruído em camadas que se repete; base = quantas manchas cabem no lado"""
    M = M or N; r = np.random.RandomState(sem); s = np.zeros((M, N)); a = 1.0; t = 0.0
    for k in range(oit):
        bx, by = base * 2 ** k, max(1, int(round(base * 2 ** k * M / N))); T = r.uniform(-1, 1, (by, bx)); Y, X = np.meshgrid(np.arange(M) * by / M, np.arange(N) * bx / N, indexing='ij'); s += a * nd.map_coordinates(T, [Y, X], order=3, mode='grid-wrap'); t += a; a *= ganho
    return s / t
H_ = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)); liso = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)); gw = lambda a, s: nd.gaussian_filter(a, s, mode='wrap')
def fiadas(N, sem, filas, colunas, torto=.012, M=None):
    """parede de blocos: cada fiada com sua altura, cada bloco com sua largura. Devolve distância até a borda (em fração do lado) e o número do bloco"""
    M = M or N; r = np.random.RandomState(sem); Y, X = np.meshgrid(np.arange(M) / N, np.arange(N) / N, indexing='ij'); A = M / N; x = (X + torto * ruido(N, 7, sem + 1, 4, M=M)) % 1; y = (Y + torto * ruido(N, 7, sem + 2, 4, M=M)) % A; h = r.uniform(.8, 1.25, filas); h = np.cumsum(h / h.sum()) * A; h0 = np.concatenate([[0], h]); D, I = np.full((M, N), 9.0), np.zeros((M, N), int); n = 0
    for k in range(filas):
        m = (y >= h0[k]) & (y < h0[k + 1]); c = r.randint(colunas[0], colunas[1] + 1); w = r.uniform(.65, 1.35, c); w = np.cumsum(w / w.sum()); of = r.uniform(); xx = (x + of) % 1; j = np.searchsorted(w, xx); j = np.clip(j, 0, c - 1); w0 = np.concatenate([[0], w]); dx = np.minimum(xx - w0[j], w0[j + 1] - xx); dy = np.minimum(y - h0[k], h0[k + 1] - y); R = .028; qx, qy = R - dx, R - dy; d = R - np.where((qx > 0) & (qy > 0), np.hypot(qx, qy), np.maximum(qx, qy)); D = np.where(m, d, D); I = np.where(m, n + j, I); n += c
    return D, I, n
def lajes(N, sem, n=34, torto=.02):
    """lajota de forma livre (Voronoi que se repete)"""
    r = np.random.RandomState(sem); g = int(np.sqrt(n)); P = np.array([((i + .5 + r.uniform(-.36, .36)) / g, (j + .5 * (i % 2) + r.uniform(-.36, .36)) / g) for i in range(g) for j in range(g)]) % 1; Y, X = np.meshgrid(np.arange(N) / N, np.arange(N) / N, indexing='ij'); x, y = X + torto * ruido(N, 6, sem + 1, 4), Y + torto * ruido(N, 6, sem + 2, 4); L = []
    for k, (a, b) in enumerate(P): dx, dy = (x - b + .5) % 1 - .5, (y - a + .5) % 1 - .5; L.append(np.hypot(dx, dy))
    L = np.stack(L); o = np.argsort(L, 0)[:2]; d1, d2 = np.take_along_axis(L, o[:1], 0)[0], np.take_along_axis(L, o[1:2], 0)[0]; return (d2 - d1) / 2, o[0], len(P)
def pinta(h, cor0, cor1, clara, junta, tom, prof=.035, aceso=None, luz=(-.55, -.62, .56), sujo=None, sem=3, brilho=1.0, fundo=.30):
    """relevo h (1 = face da pedra, 0 = junta) em imagem pintada: luz, sombra funda na junta, quina gasta e mancha"""
    M, N = h.shape; z = h * prof * N; gy, gx = (np.roll(z, -1, 0) - np.roll(z, 1, 0)) / 2, (np.roll(z, -1, 1) - np.roll(z, 1, 1)) / 2; n = np.stack([-gx, -gy, np.ones_like(z)], 2); n /= np.linalg.norm(n, axis=2, keepdims=True); l = np.array(luz); l = l / np.linalg.norm(l); d = np.clip(n @ l, 0, 1); ao = np.clip(1 - 2.2 * np.clip(gw(h, N * .012) - h, 0, 1) - 1.2 * np.clip(gw(h, N * .035) - h, 0, 1), fundo, 1); q = np.clip((h - gw(h, N * .006)) * 5, 0, 1); ma = ruido(N, 5, sem + 40, 6, .55, M) * .5 + .5; fi = ruido(N, 40, sem + 41, 3, .6, M)
    t = np.clip(ma * .7 + tom * .5 + fi * .10, 0, 1)[..., None]; c = np.array(H_(cor0)) * (1 - t) + np.array(H_(cor1)) * t; c = c * (1 - .55 * q[..., None]) + np.array(H_(clara)) * .55 * q[..., None]; k = liso((.34 - h) / .30)[..., None]; c = c * (1 - k) + np.array(H_(junta)) * k
    if sujo: m = (liso((ruido(N, 4, sem + 50, 6, .55, M) - .12) / .3) * sujo[1])[..., None]; c = c * (1 - m) + np.array(H_(sujo[0])) * m
    c = c * (.34 + .86 * d)[..., None] * (ao ** 1.1)[..., None] * brilho + c * .12
    c = c * (1 - k * fundo) + np.array(H_(junta)) * k * fundo * .85   # a junta não vira um contorno preto
    if aceso is not None: e = aceso[0][..., None]; c = c * (1 - .6 * np.clip(e, 0, 1)) + np.array(H_(aceso[1])) * e + np.array(H_(aceso[1])) * gw(aceso[0], N * .010)[..., None] * .55
    return Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8))
def rachas(N, sem, q=.012, M=None): a = np.abs(ruido(N, 3, sem, 4, .42, M) + .012 * ruido(N, 40, sem + 3, 2, .6, M)); b = liso((ruido(N, 3, sem + 7, 2, .5, M) - .12) / .25); return np.clip(1 - a / q, 0, 1) * b
def face(D, I, n, N, sem, chanfro=.016, M=None):
    """altura da face: borda comida, leve inclinação de cada bloco, picotado do ponteiro e racha"""
    r = np.random.RandomState(sem + 9); al = r.uniform(-.14, .10, n)[I]; b = chanfro * (1 + .6 * ruido(N, 12, sem + 20, 4, .6, M)); return liso(D / b) * (.90 + al) + .10 * ruido(N, 14, sem + 21, 5, .62, M) * liso(D / b) + .04 * ruido(N, 60, sem + 22, 2, .6, M) - .42 * rachas(N, sem + 30, .010, M), r.uniform(-.5, .5, n)[I]
T = {}
def piso_templo(): N = 1024; D, I, n = lajes(N, 11, 30); h, t = face(D, I, n, N, 11, .011); v = np.clip(1 - np.abs(D) / .0045, 0, 1) * liso((ruido(N, 4, 77, 4) + .02) / .25); return pinta(h, '#8a857a', '#c4beb0', '#f2ede0', '#6a675e', t, .030, (v * .9, '#2f9fb8'), fundo=.66, sem=11)
def parede_templo(): N = 1024; D, I, n = fiadas(N, 21, 8, (3, 4), .008); h, t = face(D, I, n, N, 21, .010); v = np.clip(1 - np.abs(D) / .004, 0, 1) * liso((ruido(N, 4, 79, 4) - .02) / .25); return pinta(h, '#8c877c', '#c2bcae', '#f0ebde', '#6a675e', t, .028, (v * .8, '#2f9fb8'), fundo=.66, sem=21)
def teto_templo():
    N = 1024; Y, X = np.meshgrid(np.arange(N) / N, np.arange(N) / N, indexing='ij'); g = 6; x, y = np.abs((X * g) % 1 - .5), np.abs((Y * g) % 1 - .5); m = np.maximum(x, y); deg = liso((m - .395) / .02) * .40 + liso((m - .33) / .02) * .30 + liso((m - .26) / .02) * .22; fl = np.hypot((X * g) % 1 - .5, (Y * g) % 1 - .5); a = np.arctan2((Y * g) % 1 - .5, (X * g) % 1 - .5); deg += .22 * liso((.13 + .05 * np.cos(a * 4) - fl) / .03) * (fl > .04); h = deg + .06 * ruido(N, 14, 31, 5) - .30 * rachas(N, 33, .009); i = (np.floor(X * g) + g * np.floor(Y * g)).astype(int); t = np.random.RandomState(4).uniform(-.35, .35, g * g)[i]; e = liso((.035 - np.abs(fl - .02)) / .02) * .8; return pinta(h, '#8a857a', '#c0baac', '#eee9dc', '#565450', t, .040, (e, '#3fb0c4'), fundo=.66, sem=31)
def pedra_templo(): N = 1024; D, I, n = fiadas(N, 41, 8, (4, 6), .010); h, t = face(D, I, n, N, 41, .012); return pinta(h, '#3c3648', '#6c6480', '#b4a8cc', '#1e1a28', t, .034, sem=41, brilho=1.05)
def torre_parede(): N = 1024; D, I, n = fiadas(N, 51, 7, (3, 5), .012); h, t = face(D, I, n, N, 51, .016); return pinta(h, '#5c5a52', '#9a968a', '#dcd6c6', '#2c2a22', t, .040, sujo=('#3a3e30', .5), sem=51)
def torre_piso(): N = 1024; D, I, n = fiadas(N, 61, 6, (3, 5), .016); h, t = face(D, I, n, N, 61, .018); return pinta(h, '#54493c', '#948672', '#d4c6ac', '#2c2216', t, .036, sujo=('#4a2c18', .45), sem=61)
def friso_templo():
    N, M = 1024, 256; Y, X = np.meshgrid((np.arange(M) - M / 2) / 256, np.arange(N) / 256, indexing='ij'); h = .55 + .05 * ruido(N, 20, 71, 5, .55, M); h += .35 * liso((np.abs(Y) - .40) / .02) - .22 * liso((.018 - np.abs(np.abs(Y) - .36)) / .01); u = X % 1 - .5; ol = lambda u, Y, w, k: np.maximum(np.hypot(u, Y - k) - np.hypot(w, k), np.hypot(u, Y + k) - np.hypot(w, k)); d = ol(u, Y, .36, .26); h += .32 * liso((.022 - np.abs(d)) / .012) + .32 * liso((.016 - np.abs(np.hypot(u, Y) - .12)) / .010) + .30 * liso((.05 - np.hypot(u, Y)) / .02); u2 = (X + .5) % 1 - .5
    for s in (-1, 1):
        for k in range(3): h += .26 * liso((.014 - np.abs(Y - s * (.06 + .10 * k) - .05 * np.cos(u2 * 9))) / .010) * (np.abs(u2) < .15 - .035 * k)
    e = liso((.045 - np.hypot(u, Y)) / .02); return pinta(h - .18 * rachas(N, 73, .008, M), '#8a857a', '#c0baac', '#f0ebde', '#4a4844', np.zeros((M, N)), .030, (e * .9, '#38b4c8'), fundo=.66, sem=71)
def porta_templo():
    N = 1024; Y, X = np.meshgrid(1 - 2 * np.arange(N) / N, 2 * np.arange(N) / N - 1, indexing='ij'); h = .60 + .05 * ruido(N, 14, 81, 5); cx = np.maximum(np.abs(X), np.abs(Y)); h += .30 * liso((cx - .86) / .02) - .30 * liso((.014 - np.abs(cx - .83)) / .008); h -= .55 * liso((.010 - np.abs(X)) / .006) + .35 * liso((.008 - np.abs(Y)) / .006) * (np.abs(X) > .62); ol = np.maximum(np.hypot(X, Y - .42) - .78, np.hypot(X, Y + .42) - .78)
    for g in (0, .07): h += .30 * liso((.020 - np.abs(ol + g)) / .012)
    lo = np.abs(X) + np.abs(Y)
    for r_ in (.10, .17, .24): h += .26 * liso((.018 - np.abs(lo - r_)) / .010)
    h += .35 * liso((.06 - lo) / .02); e = liso((.05 - lo) / .02)
    for s in (-1, 1):
        for t in (-1, 1):
            for k in range(6): a = .55 + .16 * k; u, v = s * X - .30 - .055 * k, t * Y - .40 + .02 * k; L = u * np.cos(a) + v * np.sin(a); W = -u * np.sin(a) + v * np.cos(a) + .25 * (L - .15) ** 2; c = liso((.020 * np.clip(1 - np.abs(L - .18) / .22, 0, 1) - np.abs(W)) / .008); h -= .50 * c; e = np.maximum(e, c * .55)
    D, I, n = fiadas(N, 83, 4, (2, 2), .004); h -= .25 * liso((.004 - D) / .003) * (cx < .82); return pinta(h - .30 * rachas(N, 85, .008), '#8c877c', '#c4beb0', '#f2ede0', '#4a4844', np.zeros((N, N)), .030, (e * .9, '#38b4c8'), fundo=.66, sem=81)
T = {k: v for k, v in globals().items() if k in 'piso_templo parede_templo teto_templo pedra_templo torre_parede torre_piso friso_templo porta_templo'.split()}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or T: im = T[k](); im = im.resize((im.width // (1 if k == 'friso_templo' else 2), im.height // (1 if k == 'friso_templo' else 2)), Image.LANCZOS); im.save(f'{sys.argv[1]}/{k}.jpg', quality=86); print(k, im.size)
