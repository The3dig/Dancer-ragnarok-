# Corpo, armadura, pano, luvas e botas dos NPCs esculpidos. Tudo na posição de descanso do esqueleto do jogo (3d/gente3d.js, OSSOS).
from barro import *
import placas
OMBRO, COTOV, PUNHO = np.array((.21, 0, 1.385)), np.array((.268, 0, 1.125)), np.array((.292, -.015, .885))
JOELHO = np.array((.108, 0, .47))


def chapa(P, grossa=.010, fio=.009, volta=False, avesso=.45):
    """chapa de metal a partir de uma grade de pontos; o fio da beirada vai no atributo 'grava'"""
    v, f, a = placas.placa(P, grossa, volta, avesso); return v, f, {'grava': (a['borda'] < fio).astype(F)}
def concha(c, R, u0, u1, v0=-80, v1=80, bico=0.0, lado=1, abre=0.0, grossa=.010, fio=.009, n=22, m=40):
    v, f, a = placas.casca(c, R, u0, u1, v0, v1, bico, lado, abre, n, m, grossa); return v, f, {'grava': (a['borda'] < fio).astype(F)}
def pano_(P, grossa=.006, volta=False): v, f, a = placas.placa(P, grossa, volta, .6); return v, f, {'borda': np.clip(1.5 - a['borda'] / .012, 0, 1)}
def onda(x, sem=0, k=5):
    """dobras que não se repetem: soma de senos com fases sorteadas, de -1 a 1"""
    rs = np.random.RandomState(sem); y = 0; p = 0
    for i in range(k): w = .72 ** i; y = y + w * np.sin(x * (1.0 + i * .83 + rs.uniform(-.2, .2)) + rs.uniform(0, 6.28)); p += w
    return y / p * 1.35


# ---------------------------------------------------------------- tronco
_z = [.80, .90, .985, 1.06, 1.14, 1.22, 1.30, 1.36, 1.41, 1.45]; _rx = [.158, .162, .158, .160, .176, .194, .200, .186, .140, .088]; _ry = [.120, .124, .120, .122, .134, .146, .144, .126, .100, .080]
def T(a, z, o=0.0, larg=1.0, gordo=0.0):
    """ponto do tronco: a em graus (0 é a frente, + é a direita de quem olha), o = quanto sai da pele"""
    a, z = np.radians(np.asarray(a, float)), np.asarray(z, float); g = gordo * np.exp(-((z - 1.02) / .13) ** 2) * (.4 + .6 * np.clip(np.cos(a), 0, 1)); rx, ry = np.interp(z, _z, _rx) * larg + g * .06, np.interp(z, _z, _ry) * larg + g * .10; s, c = np.sin(a), np.cos(a); n = np.stack([s / rx, -c / ry, 0 * a + 0 * z], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return np.stack([rx * s, -ry * c + .004, z + 0 * a], -1) + n * np.asarray(o, float)[..., None]
def faixa(a0, a1, z0, z1, o=0.0, n=16, m=70, **k):
    """faixa colada no tronco; z0 (em cima) e z1 podem ser funções do ângulo; o também"""
    a = np.linspace(a0, a1, m); f = lambda q: np.array([q(x) for x in a]) if callable(q) else np.full(m, q); t = np.linspace(0, 1, n)[:, None]; return T(np.broadcast_to(a, (n, m)), f(z0) + (f(z1) - f(z0)) * t, np.broadcast_to(f(o) if callable(o) else np.full(m, o), (n, m)), **k)
def couraca(gordo=0.0, passo=.0036, vinco=.016):
    """a placa do peito e das costas numa peça; devolve (malha, fios da gola, das cavas e da cintura)"""
    V = Barro((-.27, -.24, .93), (.27, .22, 1.47), passo); X, Y, Z = V.grade(); rx, ry = np.interp(Z, _z, _rx) + .013 + gordo * .06 * np.exp(-((Z - 1.02) / .13) ** 2), np.interp(Z, _z, _ry) + .013 + gordo * .10 * np.exp(-((Z - 1.02) / .13) ** 2) * (Y < 0); q = np.sqrt((X / rx) ** 2 + ((Y - .004) / ry) ** 2); V.D = ((q - 1) * np.minimum(rx, ry) * .92).astype(F)
    V.D -= (vinco * np.exp(-(X / .034) ** 2) * (Y < 0) * liso((Z - .96) / .12) * liso((1.43 - Z) / .16)).astype(F); V.D = np.maximum(V.D, np.maximum(.972 - .020 * np.exp(-(X / .07) ** 2) * (Y < 0) - Z, Z - 1.436)).astype(F)
    V.par(lambda l: V.cone((l * .232, 0, 1.30), (l * .232, 0, 1.42), .058, .070, .010, True)); V.cone((0, .0, 1.40), (0, -.02, 1.50), .083, .100, .010, True)      # cavas e decote
    for z, k in ((1.115, .0030), (1.040, .0030)): V.soma(k * np.exp(-((Z - z + .018 * np.exp(-(X / .08) ** 2) * (Y < 0)) / .0045) ** 2))      # dois vincos na barriga
    V.soma(.0009 * V.ruido(.045, 3, 3)); return V, V.malha()
def fio_tronco(pts, r=.0055, o=.016, n=10, **k): P = curva([(a, z, 0) for a, z in pts], n); C = T(P[:, 0], P[:, 1], np.full(len(P), o), **k); return cano([tuple(q) for q in C], [r, r], 9, 1)


def ombreiras(R=(.098, .112, .100), n=4, c=(.196, .002, 1.352), passo=21, abre=.12, fio=.008, grossa=.011):
    """lâminas que se cobrem, de cima para baixo; devolve por lado {lado: [malhas]}"""
    return {l: [concha((c[0] * l, c[1], c[2] - .004 * k), tuple(q * (1.0 + .015 * k) for q in R), -18 + passo * k, -18 + passo * k + passo + 11, -86, 86, 6, l, abre, grossa, fio) for k in range(n)] for l in LADOS}
def manga(l, r=(.064, .056, .050, .045, .040), sem=1, passo=.0032, dobra=.0052):
    """manga comprida de pano, com as rugas do cotovelo"""
    A, B, C = OMBRO * (l, 1, 1), COTOV * (l, 1, 1), PUNHO * (l, 1, 1); lo, hi = np.minimum(np.minimum(A, B), C) - .10, np.maximum(np.maximum(A, B), C) + .10; V = Barro(lo, hi, passo); V.tubo([A + (-l * .035, 0, .028), A + (l * .012, 0, -.040), (A + B) / 2 + (l * .004, 0, 0), B, (B + C) / 2, C + (0, 0, .025)], [r[0] * .92, r[0], r[1], r[2], r[3], r[4]], .012); X, Y, Z = V.grade(); t = Z; g = np.arctan2(Y, (X - np.interp(Z, [.885, 1.125, 1.385], [C[0], B[0], A[0]])) * l)
    V.soma(-dobra * np.abs(np.sin(t * 92 + 1.6 * np.sin(g * 2 + sem) + 3 * V.ruido(.09, sem, 2))) ** 2.2 * (.35 + .65 * np.exp(-((t - 1.125) / .06) ** 2) + .4 * np.exp(-((t - .97) / .04) ** 2)) + .0016 * V.ruido(.03, sem + 5, 3)); V.D = np.maximum(V.D, .900 - Z).astype(F); return V.malha()
def bracadeira(l, z0=1.075, z1=.930, r0=.054, r1=.047, grossa=.010, fio=.008, abre=0):
    """chapa em volta do antebraço"""
    A, B = COTOV * (l, 1, 1), PUNHO * (l, 1, 1); z = np.linspace(z0, z1, 26)[:, None]; a = np.linspace(-PI + abre, PI - abre, 44, endpoint=bool(abre))[None]; k = (A[2] - z) / (A[2] - B[2]); cx, cy = A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k; t = (z0 - z) / (z0 - z1); r = r0 + (r1 - r0) * t + .004 * np.sin(t * PI); bico = .018 * np.maximum(0, np.cos(a)) ** 3 * (1 - t); return chapa(np.stack([cx + l * np.cos(a) * r, cy + np.sin(a) * r * 1.04, z + bico + 0 * a], -1), grossa, fio, not abre)
def cotoveleira(l, r=.056): return concha((COTOV[0] * l + l * .004, .006, COTOV[2]), (r, r * 1.02, r * 1.05), 34, 146, -72, 72, 0, l, 0, .010, .008, 20, 30)


def mao(l, jeito='punho', passo=.0021, gordo=1.0):
    """mão com luva. jeito: 'punho' = fechada em volta de um cabo que corre de trás para a frente; 'solta' = dedos caídos, meio dobrados.
    Medidas a partir do punho: f = para a frente, b = para baixo, m = para dentro (o lado do corpo)"""
    W = PUNHO * (l, 1, 1); P = lambda f, b, m: W + np.array((-l * m, -f, -b)); V = Barro(np.minimum(P(-.07, -.05, -.05), P(.085, .16, .085)), np.maximum(P(-.07, -.05, -.05), P(.085, .16, .085)), passo); g = gordo
    V.tubo([P(0, -.045, 0), P(0, .0, 0), P(0, .025, .002)], [.029 * g, .0245 * g, .026 * g], .01); V.caixa(P(-.001, .050, .002), (.0155 * g, .0375 * g, .033), .014, .016); V.bola(P(.026, .040, .008), (.016 * g, .020 * g, .026), .014); V.bola(P(-.026, .045, .008), (.014 * g, .016 * g, .026), .014)
    for i, (f, c) in enumerate(((.0300, .96), (.0098, 1.04), (-.0106, 1.0), (-.0300, .88))):
        r = .0118 * g * (1 - .06 * i)
        if jeito == 'punho': J = [P(f, .070, .000), P(f * 1.04, .098 * c + .002, -.002), P(f * 1.04, .116 * c, .024), P(f * 1.02, .094 * c, .046), P(f, .068, .040)]
        else: J = [P(f, .070, .000), P(f * 1.10, .104 * c, -.002), P(f * 1.14, .132 * c, .006), P(f * 1.12, .150 * c, .022)]
        for k in range(len(J) - 1): V.cone(J[k], J[k + 1], r * (1.04 - .07 * k), r * (.99 - .07 * k), .0035); V.bola(J[k + 1], r * (1.09 - .07 * k), .003)
        V.bola(P(f, .076, -.006), (.012 * g, .0125 * g, .011), .006)
    J = [P(.022, .018, .010), P(.047, .044, .018), P(.046, .074, .038), P(.026, .090, .056)] if jeito == 'punho' else [P(.022, .018, .010), P(.046, .046, .016), P(.050, .078, .024), P(.044, .102, .030)]
    for k in range(3): V.cone(J[k], J[k + 1], .0145 * g - .0016 * k, .0135 * g - .0018 * k, .005)
    V.soma(.0006 * V.ruido(.02, 7, 3) - .0012 * np.abs(np.sin(V.grade()[2] * 330 + 4 * V.ruido(.05, 2, 1))) ** 5); return V.malha()
def mao_no_cabo(l, passo=.0021, gordo=1.0, desce=.052, frente=.008, cano_=False):
    """mão fechada num cabo que continua o antebraço (martelo, tenaz): o indicador em cima, os nós dos dedos para a frente"""
    W = PUNHO * (l, 1, 1); g = gordo; P = lambda f, b, m: W + np.array((-l * (m - .024), -(b - .085 + frente), f * 1.06 - desce)); V = Barro(W - (.075, .085, .135), W + (.075, .085, .075), passo); V.tubo([W + (0, 0, .055), W + (0, 0, .010), W + (0, .002, -.020)], [.031 * g, .027 * g, .028 * g], .01); V.tubo([W + (0, 0, .070), W + (0, 0, .064), W + (0, 0, .030), W + (0, 0, .004)], [.040, .0445, .0395, .034], .008) if cano_ else None; V.caixa(P(-.002, .052, .002), (.0155 * g, .033, .0375 * g), .014, .016); V.bola(P(.024, .045, .010), (.018 * g, .026, .022 * g), .016)
    for i, (f, c) in enumerate(((.0310, .96), (.0100, 1.04), (-.0110, 1.0), (-.0310, .90))):
        r = .0120 * g * (1 - .05 * i); J = [P(f, .070, .000), P(f * 1.04, .098 * c + .002, -.002), P(f * 1.04, .116 * c, .024), P(f * 1.02, .094 * c, .046), P(f, .068, .040)]
        for k in range(len(J) - 1): V.cone(J[k], J[k + 1], r * (1.04 - .07 * k), r * (.99 - .07 * k), .0035); V.bola(J[k + 1], r * (1.09 - .07 * k), .003)
        V.bola(P(f, .076, -.006), (.011, .0125 * g, .012 * g), .006)
    J = [P(.026, .030, .016), P(.048, .050, .030), P(.046, .082, .046), P(.026, .100, .056)]
    for k in range(3): V.cone(J[k], J[k + 1], .0145 * g - .0016 * k, .0135 * g - .0018 * k, .005)
    V.soma(.0006 * V.ruido(.02, 7, 3)); return V.malha()
def tronco_pano(gordo=.3, passo=.0038, ruga=.004, sem=2, z0=.84):
    """camisa larga: barriga, dobras que descem do ombro e a gola aberta"""
    V = Barro((-.28, -.28, z0 - .02), (.28, .24, 1.48), passo); X, Y, Z = V.grade(); rx, ry = np.interp(Z, _z, _rx) + .008 + gordo * .06 * np.exp(-((Z - 1.02) / .13) ** 2), np.interp(Z, _z, _ry) + .008 + gordo * .10 * np.exp(-((Z - 1.02) / .13) ** 2) * (Y < 0); q = np.sqrt((X / rx) ** 2 + ((Y - .004) / ry) ** 2); V.D = ((q - 1) * np.minimum(rx, ry) * .92).astype(F); a = np.arctan2(X, -Y); V.soma(-ruga * onda(a * 6 + 3 * np.sin(Z * 9), sem, 5) * liso((1.44 - Z) / .05) - ruga * .8 * np.abs(np.sin(Z * 46 + 2.2 * np.sin(a * 2) + 2.5 * V.ruido(.14, sem, 2))) ** 2 * np.exp(-((Z - 1.06) / .09) ** 2) * liso((Z - z0) / .06)); V.par(lambda l: V.tubo([(l * .10, 0, 1.395), (l * .215, 0, 1.375)], [.060, .062], .03)); V.D = np.maximum(V.D, np.maximum(z0 - Z, Z - 1.452)).astype(F); V.cone((0, -.02, 1.43), (0, -.06, 1.52), .062, .080, .014, True); return V.malha()
def no_tronco(linhas, o=.016, gordo=0.0, grossa=.008, pano=True, n=18, m=60):
    """peça colada no tronco (peitilho, tira, bolso). linhas = de cima para baixo: (z, ângulo de um lado, ângulo do outro)"""
    L = curva([tuple(map(float, q)) for q in linhas], n) if len(linhas) > 2 else np.linspace(linhas[0], linhas[1], n); u = np.linspace(0, 1, m)[None]; P = T(L[:, 1:2] + (L[:, 2:3] - L[:, 1:2]) * u, np.broadcast_to(L[:, :1], (len(L), m)), np.full((len(L), m), o), gordo=gordo); return (pano_ if pano else chapa)(P, grossa)
def tira_no_tronco(pts, w=.016, o=.020, gordo=0.0, grossa=.007, n=14):
    """tira de couro que corre pelo tronco: pts = [(ângulo, z)...]"""
    C = curva([(a, z * 100, 0) for a, z in pts], n); c = T(C[:, 0], C[:, 1] / 100, np.full(len(C), o), gordo=gordo); c2 = T(C[:, 0], C[:, 1] / 100, np.full(len(C), o + .01), gordo=gordo); N_ = c2 - c; N_ /= np.linalg.norm(N_, axis=1, keepdims=True); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); W = np.cross(t, N_); u = np.linspace(-1, 1, 7)[None, :, None]; return pano_((c[:, None] + W[:, None] * u * w).astype(F), grossa)


def costas_da_mao(l):
    """placa de metal nas costas da mão, com três lâminas"""
    W = PUNHO * (l, 1, 1); L = []
    for b0, b1, r in ((-.004, .030, .0305), (.022, .052, .0325), (.044, .076, .0325)): t = np.linspace(0, 1, 12)[:, None]; a = np.linspace(-1.12, 1.12, 26)[None]; L.append(chapa(np.stack([W[0] + l * (np.cos(a) * r * .72 - .003) + 0 * t, W[1] + np.sin(a) * r * 1.34 + 0 * t, W[2] - (b0 + (b1 - b0) * t + .006 * np.cos(a * 1.4) * t)], -1), .005, .0042))
    return L


# ---------------------------------------------------------------- pano
def saia(z0=.985, z1=.36, r0=(.168, .128), r1=(.268, .218), dobras=.030, sem=2, abre=0.0, barra=.0, n=60, m=190, grossa=.007, larg=9, so_P=False, bico=.0, bicos=11):
    """saiote ou túnica: pregas que nascem na cintura e abrem na barra. abre = graus de fenda na frente; so_P = só a grade de pontos"""
    a = np.radians(np.linspace(abre, 360 - abre, m, endpoint=bool(abre)))[None]; t = np.linspace(0, 1, n)[:, None]; x = np.concatenate([np.cos(a) * 3, np.sin(a) * 3]); o = onda(a * larg * .55 + .6 * np.sin(a * 2 + t * .8), sem, 5); o = o * np.minimum(1, np.minimum(a, 2 * PI - a) / .35) + (0 if abre else o[:, :1] * 0); p = t ** .75; rx, ry = r0[0] + (r1[0] - r0[0]) * p, r0[1] + (r1[1] - r0[1]) * p; k = dobras * (.16 + .84 * t ** .8); z = z0 + (z1 - z0) * t + barra * t ** 3 * onda(a * 13, sem + 9, 4) + bico * t ** 3 * (1 - np.abs(((a * bicos / (2 * PI)) % 1) * 2 - 1)); P = np.stack([np.sin(a) * (rx + o * k), -np.cos(a) * (ry + o * k) + .004, z + 0 * a], -1); return P if so_P else pano_(P, grossa, not abre)
def capa(z1=.12, larg=1.0, sem=4, rasgo=.10, n=70, m=150, grossa=.007, ang=112):
    """capa pelas costas, dos ombros ao chão, de barra rasgada; o avesso é outra peça (cor de dentro)"""
    u = np.linspace(-1, 1, m)[None]; t = np.linspace(0, 1, n)[:, None]; a = np.radians(180 + u * (ang - 14 * t)); o = onda(u * 9.5 + .5 * t, sem, 5); rx, ry = .205 + (.140 * larg) * t ** .7, .150 + (.175 * larg) * t ** .8; k = .010 + .040 * t ** .9; sobe = np.exp(-(u / .55) ** 2) * .012; dente = np.abs(((u * 5.3 + .35 * np.sin(u * 9)) % 1) * 2 - 1) * .55 + np.abs(((u * 12.7 + .2) % 1) * 2 - 1) * .45; z = 1.425 + sobe + (z1 - 1.425) * t + rasgo * t ** 9 * dente + .012 * t * o
    P = np.stack([np.sin(a) * (rx + o * k), -np.cos(a) * (ry + o * k) + .012 + .05 * t, z], -1); c = P.copy(); d = np.stack([np.sin(a), -np.cos(a), 0 * a], -1) * np.ones((n, 1, 1)); return pano_(P, grossa), pano_(c - d * .021, .003)
def capuz(passo=.0030, sem=4, ponta=.030, larg=1.0):
    """capuz de pano grosso, caído nos ombros. Devolve (malha com 'borda' na beirada, pontos da beirada)"""
    V = Barro((-.30, -.27, 1.27), (.30, .27, 2.00), passo); X, Y, Z = V.grade(); w = larg
    V.bola((0, .022, 1.738), (.158 * w, .178, .168), .02); V.bola((0, .095, 1.800), (.095, .110, .095 + ponta), .06); V.bola((0, .150, 1.72), (.075, .070, .085), .06); V.cone((0, .035, 1.640), (0, .020, 1.500), .142 * w, .150 * w, .05); V.bola((0, .012, 1.440), (.196, .172, .052), .06)      # cabeça, bico, nuca, pescoço e a gola larga nos ombros
    casca0 = V.D + .0215; an = np.arctan2(X, Z - 1.66); ra = np.sqrt(X ** 2 + (Z - 1.66) ** 2)      # as dobras correm da beirada para trás e do pescoço para os ombros
    ga = np.arctan2(X, -(Y - .01)); alto = liso((Z - 1.56) / .10); baixo = 1 - liso((Z - 1.52) / .10); d = .0085 * onda(an * 4.6 + Y * 9, sem, 4) * alto * (.35 + .65 * liso((Y + .10) / .20)) * np.where(Y > .02, liso((ra - .02) / .12), 1) + .0125 * onda(ga * 5.2 + (Z - 1.4) * 5, sem + 3, 4) * baixo; d += .010 * np.sin((Z + .10 * np.abs(X) + .22 * Y) * 62 + 1.4 * V.ruido(.20, sem, 2)) * np.exp(-((Z - 1.515) / .055) ** 2); V.soma(-d + .0022 * V.ruido(.035, sem + 1, 3))
    # a casca segue a forma de fora (nunca rasga); depois a abertura do rosto
    ab = Barro(V.lo, V.lo + (V.n - 1) * V.h, passo); ab.D = np.full(V.n, 9.0, F); ab.bola((0, -.175, 1.660), (.110 * w, .172, .158), .01); ab.bola((0, -.190, 1.500), (.064 * w, .150, .110), .05)
    beira = np.clip(1.6 - np.abs(ab.D) / .0085, 0, 1); V.D -= (.0065 * np.exp(-(ab.D / .010) ** 2)).astype(F); V.D = np.maximum(np.maximum(V.D, -casca0), -ab.D).astype(F); V.D = np.maximum(V.D, 1.400 + .010 * onda(ga * 7, sem + 6, 3) - Z).astype(F); return V.malha({'borda': beira})


def gola(z0=1.405, z1=1.470, r0=.112, r1=.094, grossa=.010): a = np.linspace(0, 2 * PI, 64, endpoint=False)[None]; t = np.linspace(0, 1, 14)[:, None]; r = r0 + (r1 - r0) * t ** .7; return chapa(np.stack([np.sin(a) * r * 1.04, -np.cos(a) * r * .94 + .004, z1 - (z1 - z0) * (1 - t) - .012 * np.maximum(0, np.cos(a)) * (1 - t) - .010 * np.cos(a) * t], -1), grossa, .009, True)
def cinto(z=.975, alto=.046, o=.022, grossa=.010, **k): a = np.linspace(0, 360, 90, endpoint=False); P = np.stack([T(a, np.full(90, q), np.full(90, o), **k) for q in np.linspace(z + alto / 2, z - alto / 2, 9)]); return pano_(P, grossa, True)
def fivela(z=.975, o=.036, h=.030, w=.034, r=.0050): y = T(0, z, o)[1]; return cano([(-w, y + .004, z - h), (-w * 1.05, y + .003, z), (-w, y + .004, z + h), (0, y, z + h * 1.04), (w, y + .004, z + h), (w * 1.05, y + .003, z), (w, y + .004, z - h), (0, y, z - h * 1.04), (-w, y + .004, z - h)], [r, r], 9, 5), cano([(0, y - .002, z + h), (0, y - .007, z)], [r * .8, r * .7], 8, 3)
def botas(l, cano_=.40, passo=.0036, sem=2):
    """bota de couro com rugas no tornozelo; perna de pano por cima vai até o quadril"""
    x = l * .110; V = Barro((x - .10, -.21, -.005), (x + .10, .13, cano_ + .06), passo); V.tubo([(x, .012, cano_), (x, .016, cano_ * .72), (x, .010, .17), (x, .006, .085)], [.066, .067, .050, .050], .02); V.bola((x, .020, .045), (.044, .052, .046), .03); V.bola((x + l * .004, -.060, .036), (.047, .080, .036), .03); V.bola((x + l * .004, -.118, .030), (.042, .046, .028), .02); X, Y, Z = V.grade(); V.soma(-.0042 * np.abs(np.sin(Z * 105 + Y * 40 + 2 * V.ruido(.10, sem, 2))) ** 2.4 * np.exp(-((Z - .135) / .050) ** 2) + .0010 * V.ruido(.03, 3, 3)); V.D = np.maximum(V.D, np.maximum(.012 - Z, Z - cano_)).astype(F)
    S = Barro((x - .10, -.21, -.006), (x + .10, .13, .05), passo * .8); S.bola((x + l * .004, -.075, .010), (.056, .098, .030), .02); S.bola((x, .028, .010), (.050, .058, .030), .02); q = S.grade()[2]; S.D = np.maximum(S.D, np.maximum(-q, q - .020)).astype(F); return V.malha(), S.malha()
def pernas(r=(.092, .070, .060), passo=.005, quad=(.140, .112, .080)):
    V = Barro((-.24, -.16, .30), (.24, .17, 1.00), passo); V.par(lambda l: V.tubo([(l * .080, .004, .93), (l * .100, .004, .74), (l * .108, .004, .47), (l * .110, .008, .34)], [r[0], r[0] * .96, r[1], r[2]], .02)); V.bola((0, .004, .93), quad, .05); X, Y, Z = V.grade(); V.soma(-.0045 * np.abs(np.sin(Z * 70 + X * 30 + 2.4 * V.ruido(.12, 3, 2))) ** 2.2); return V.malha()
def greva(l, z0=.455, z1=.120):
    x = l * .110; t = np.linspace(0, 1, 30)[:, None]; a = np.linspace(-1.75, 1.75, 40)[None]; z = z0 + (z1 - z0) * t; r = np.interp(1 - t, [0, .25, .65, 1], [.060, .058, .076, .073]); q = .010 * np.exp(-(a / .30) ** 2); return [chapa(np.stack([x + np.sin(a) * r, .010 - np.cos(a) * (r + q), z + .020 * np.cos(a) * (1 - t) - .010 * np.cos(a) * t], -1), .009, .009), concha((x, -.006, .474), (.062, .066, .056), 0, 82, -80, 80, 0, 1, 0, .009, .008, 18, 30)]
