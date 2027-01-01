# Peças das mulheres esculpidas: corpo, mangas largas, xale, penteados e enfeites. Mesmas medidas do boneco do jogo.
from cara import *
from roupa import *
CAB_ = np.array((0, .020, 1.700))      # de onde saem as linhas do cabelo
_zf = [.80, .90, .985, 1.06, 1.14, 1.22, 1.30, 1.36, 1.41, 1.45]; _rxf = [.170, .168, .160, .145, .153, .171, .180, .166, .118, .074]; _ryf = [.130, .128, .122, .110, .116, .126, .122, .108, .086, .068]
def corpete(busto=.7, passo=.0036, ruga=.0032, sem=2, z0=.90, gordo=0.0):
    """o corpo do vestido, da cintura ao pescoço"""
    V = Barro((-.27, -.24, z0 - .02), (.27, .20, 1.48), passo); X, Y, Z = V.grade(); g = gordo * np.exp(-((Z - 1.02) / .13) ** 2); rx, ry = np.interp(Z, _zf, _rxf) + .06 * g, np.interp(Z, _zf, _ryf) + .09 * g; q = np.sqrt((X / rx) ** 2 + ((Y - .004) / ry) ** 2); V.D = ((q - 1) * np.minimum(rx, ry) * .92).astype(F)
    V.par(lambda l: V.bola((l * .066, -.088, 1.250), (.070, .050 * busto / .7, .062), .055)); V.par(lambda l: V.tubo([(l * .08, 0, 1.392), (l * .198, 0, 1.376)], [.052, .054], .03)); a = np.arctan2(X, -Y)
    V.soma(-ruga * onda(a * 7 + 2 * np.sin(Z * 8), sem, 5) * liso((1.10 - Z) / .10) - ruga * .7 * np.abs(np.sin(Z * 60 + 2 * np.sin(a * 2) + 2.5 * V.ruido(.12, sem, 2))) ** 2 * np.exp(-((Z - 1.05) / .06) ** 2) + .0010 * V.ruido(.03, 3, 3)); V.D = np.maximum(V.D, np.maximum(z0 - Z, Z - 1.452)).astype(F); return V, V.malha()


def manga_larga(l, boca=.100, r0=.064, sem=1, passo=.0030, puxa=.012):
    """manga de sino: fofa no ombro, justa no cotovelo e aberta no punho. Devolve (pano, o fio dourado da boca)"""
    A, B, C = OMBRO * (l, 1, 1), COTOV * (l, 1, 1), PUNHO * (l, 1, 1); zf = C[2] + puxa; E = C + (l * .004, -.004, -.03); lo, hi = np.minimum(np.minimum(A, B), C) - (.13, .13, .05), np.maximum(np.maximum(A, B), C) + (.13, .13, .11); V = Barro(lo, hi, passo); P = [A + (-l * .030, 0, .026), A + (l * .014, 0, -.045), (A + B) / 2 + (l * .005, 0, 0), B, (B * .55 + C * .45), C + (0, 0, .030), E]; R = [r0 * .90, r0 * 1.14, r0 * .98, r0 * .92, boca * .74, boca * .95, boca * 1.02]
    V.tubo(P, R, .012); X, Y, Z = V.grade(); cx, cy = (np.interp(Z, [C[2], B[2], A[2]], [q[k] for q in (C, B, A)]) for k in (0, 1)); g = np.arctan2(Y - cy, (X - cx) * l); bx = 1 - liso((Z - 1.00) / .12)
    V.soma((-.0070 * bx * (.5 + .5 * np.sin(g * 7 + 1.5 * np.sin(g * 2 + sem) + Z * 6)) - .0042 * np.abs(np.sin(Z * 84 + 1.5 * np.sin(g * 2 + sem) + 2.6 * V.ruido(.09, sem, 2))) ** 2.2 * np.exp(-((Z - 1.125) / .055) ** 2) - .0036 * (1 - bx) * np.abs(np.sin(g * 4.5 + Z * 9 + sem)) ** 2 * liso((Z - 1.17) / .08) + .0010 * V.ruido(.03, sem + 5, 3)).astype(F)); fora = V.D.copy(); V.D = np.maximum(V.D, zf - Z).astype(F)
    O = Barro(V.lo, V.lo + (V.n - 1) * V.h, passo); O.D = np.where(Z < B[2] - .035, fora + .0075, 9.0).astype(F); V.D = np.maximum(V.D, -O.D).astype(F); m = V.malha(); W = Barro(V.lo, V.lo + (V.n - 1) * V.h, passo); W.D = fora; c = np.array((np.interp(zf, [C[2], B[2]], [C[0], B[0]]), np.interp(zf, [C[2], B[2]], [C[1], B[1]]), zf + .004)); pts = [tuple(raio(W, c, (math.cos(t) * l, math.sin(t), 0), .17) + (0, 0, .001)) for t in np.linspace(0, 2 * PI, 49)]; return m, cano(pts, [.0062, .0062], 9, 2)
def antebraco(l, r=(.036, .027)):
    """o braço de pele que se vê dentro da manga"""
    B, C = COTOV * (l, 1, 1), PUNHO * (l, 1, 1); V = Barro(np.minimum(B, C) - .07, np.maximum(B, C) + .07, .0026); V.tubo([B + (0, 0, .0), (B + C) / 2, C, C + (C - B) * .10], [r[0], r[0] * .96, r[1], r[1] * .95], .01); v, f, _ = V.malha(); z = np.zeros(len(v), F); return v, f, dict(viva=z, olheira=z, labio=z, oco=z)
def mao_nua(l, jeito, gordo=.92):
    v, f, _ = mao(l, jeito, gordo=gordo); W = PUNHO * (l, 1, 1); z = np.zeros(len(v), F); d = W[2] - v[:, 2]; return v, f, dict(viva=(.22 * np.exp(-((d - .085) / .016) ** 2)).astype(F), olheira=z, labio=z, oco=z)


def xale(V, corpo, e0=64, e1=-8, abre=17, bico=17, bicos=11, o=.012, sem=3, n=46, m=170, grossa=.006, ruga=.006, lado=0):
    """xale de pontas que cai dos ombros. V = um volume vazio do tamanho do tronco, corpo = lista de formas por baixo dele; e0/e1 = altura (graus) de onde sai do pescoço e onde acaba"""
    C0 = np.array((0, .004, 1.290)); a = np.radians(np.linspace(abre, 360 - abre, m)); t = np.linspace(0, 1, n); dente = np.abs(((a * bicos / (2 * PI)) % 1) * 2 - 1); R, D_ = np.zeros((n, m)), np.zeros((n, m, 3))
    for j in range(m):
        fim_ = e1 - bico * (1 - dente[j]) ** 1.2 + lado * np.sin(a[j]) ** 2
        for i in range(n): e = math.radians(e0 + (fim_ - e0) * t[i]); d = np.array((math.sin(a[j]) * math.cos(e), -math.cos(a[j]) * math.cos(e), math.sin(e))); D_[i, j] = d; R[i, j] = np.linalg.norm(raio(V, C0, d, .40, 200) - C0)
    R = ndimage.gaussian_filter(R, (1.6, 2.6), mode='nearest'); f = onda(a * 6.5, sem, 5)[None] * ruga * t[:, None] ** .8 + ruga * .5 * np.sin(t * 15 + 2 * np.sin(a * 3)[:, None].T)[:, :] if False else onda(a * 6.5, sem, 5)[None] * ruga * t[:, None] ** .8; P = C0 + D_ * (R + o + np.maximum(f, -o * .6) + .006 * t[:, None] ** 3)[..., None]; return pano_(P.astype(F), grossa)


def linha(V, dirs, o=.0, n=7):
    """pontos na superfície seguindo direções (azimute, elevação) em graus, a partir do meio da cabeça"""
    Q = curva([tuple(np.array((math.sin(math.radians(a)) * math.cos(math.radians(e)), -math.cos(math.radians(a)) * math.cos(math.radians(e)), math.sin(math.radians(e))))) for a, e in dirs], max(2, n // (len(dirs) - 1))); L = []
    for q in Q: p = raio(V, CAB_, q, .36, 240); k = V.normal(p); L.append((p + k * o, k))
    return [p for p, _ in L], L[len(L) // 2][1]
def argola(l, r=.026, fio=.0036, z=1.604, y=.010): c = np.array((l * .1275, y, z)); t = np.linspace(0, 2 * PI, 25); return cano([tuple(c + np.array((l * .10 * math.cos(q) * r, math.cos(q) * r * .30 * 0 + math.sin(q) * r, math.cos(q) * r - r * .2))) for q in t], [fio, fio], 8, 2)
