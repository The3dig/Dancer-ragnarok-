# O rosto dos NPCs esculpidos: anatomia de gente por volume, com a ficha de cada um. Medidas em metros do boneco do jogo.
# A boca abre de verdade (fenda entre os lábios e a cavidade com dentes e língua), as pálpebras são peças à parte e o olho gira.
from barro import *
CAB = np.array((0, .0, 1.690))      # meio da cabeça; o osso 'cabeca' do jogo fica em z = 1,50
OLHO = dict(x=.0470, y=-.1000, z=1.6780, r=.0225); BOCA = dict(y=-.128, z=1.5720, larg=.034); DOBRA_QUEIXO = np.array((0, .022, 1.618))      # eixo da mandíbula


def cabeca(f={}, passo=.0017):
    """f = ficha: nariz (1 = médio), adunco, magro, testa, rugas (0 a 1), queixo, boca (largura), labio (grossura), orelha, bochecha"""
    g = lambda k, d: f.get(k, d); na, ad, mg, ru, qx, lb = g('nariz', 1.0), g('adunco', .5), g('magro', .5), g('rugas', .5), g('queixo', 1.0), g('labio', 1.0); bo = g('bochecha', 0.0); sb, mx, pc = g('sobrolho', 1.0), g('maxilar', 1.0), g('pescoco', 1.0); O = OLHO; bl = BOCA['larg'] * g('boca', 1.0); bz = BOCA['z']; cn = g('canto', 0.0); ar = g('arrebita', 0.0)      # nariz de ponte baixa e ponta para cima
    V = Barro((-.165, -.225, 1.395), (.165, .185, 1.885), passo); B, C, T = V.bola, V.cone, V.tubo
    # crânio, face, mandíbula
    B((0, .022, 1.742), (.117, .147, .112), .01); B((0, -.022, 1.655), (.096, .098, .112), .035); B((0, -.045, 1.590), (.070, .076, .070), .03)
    V.par(lambda l: T([(l * .090 * mx, .026, 1.640), (l * .082 * mx, .006, 1.580), (l * .052 * mx, -.060, 1.541), (l * .020, -.098, 1.5265)], [.017 * mx, .021 * mx, .020 * mx, .021], .022)); B((0, -.106, 1.527), (.034 * qx, .025 * qx, .023 * qx), .022)
    V.par(lambda l: B((l * .012, -.1265, 1.525), (.014, .009, .012), .012)); T([(0, .035, 1.36), (0, .030, 1.47), (0, .020, 1.59)], [.066 * pc, .056 * pc, .060 * pc], .02); V.par(lambda l: T([(l * .078 * pc, .040, 1.60), (l * .040 * pc, -.018, 1.47), (l * .014, -.040, 1.40)], [.018 * pc, .017 * pc, .013 * pc], .02)); B((0, -.040, 1.475), (.016 * pc, .016 * pc, .018), .018) if pc > .95 else None
    # maçãs do rosto, sobrolho, têmporas
    V.par(lambda l: B((l * .070, -.082, 1.638), (.032 + .008 * bo, .027 + .012 * bo, .021 + .010 * bo), .026)); V.par(lambda l: T([(l * .010, -.127, 1.7005), (l * .046, -.129, 1.7090), (l * .088, -.088, 1.7010)], [.0105 * sb, .0112 * sb, .0070 * sb], .018)); V.par(lambda l: B((l * .119, -.040, 1.722), (.016, .034, .034), .035, True)); V.par(lambda l: B((l * .092, -.068, 1.596), (.015, .036, .030), .050 * mg + .004, True) if mg > .05 else None)
    if g('fofa', 0): ff = g('fofa', 0); V.par(lambda l: B((l * .060, -.080, 1.588), (.040 * ff, .037 * ff, .038 * ff), .035)); V.par(lambda l: B((l * .034, -.108, 1.556), (.026 * ff, .022 * ff, .022 * ff), .028))      # bochecha cheia
    if g('tempora', 0): tp = g('tempora', 0); V.par(lambda l: B((l * .072, -.058, 1.672), (.030 * tp, .042 * tp, .050 * tp), .030))      # rosto jovem: sem o vão do lado do olho
    # órbitas e nariz
    V.par(lambda l: B((l * .0475, -.152, O['z'] + .001), (.030, .030, .0200), .018, True)); T([(0, -.124 + .002 * ar, 1.694), (0, -.141 + .009 * ar, 1.670), (0, -.158 - .006 * ad + .013 * ar, 1.645), (0, -.172 - .006 * (na - 1) + .010 * ar, 1.622 + .006 * ar)], [.0110 * na, .0112 * na, .0122 * na, .0150 * na], .012)
    if ad > .1: B((0, -.147, 1.663), (.0085, .0105 * ad + .004, .015), .010)
    B((0, -.177 - .010 * (na - 1) + .010 * ar, 1.6165 - .003 * ad + .006 * ar), (.0158 * na, .0165 * na, .0140 * na), .010); V.par(lambda l: B((l * .0165 * na, -.158 + .009 * ar, 1.6135 + .005 * ar), (.0112 * na, .0150, .0105 * na), .007)); V.par(lambda l: B((l * .0085 * na, -.1665 + .010 * ar, 1.6030 + .0055 * ar), (.0052 * na, .0085, .0065), .004, True)); V.par(lambda l: T([(l * .0265 * na, -.158 + .009 * ar, 1.622 + .005 * ar), (l * .0245 * na, -.150 + .009 * ar, 1.606 + .005 * ar)], [.0022, .0022], .006, 10, True))
    if g('batata', 0): bt = g('batata', 0); B((0, -.170, 1.6230), (.0270 * bt, .0235 * bt, .0225 * bt), .012); V.par(lambda l: B((l * .0250, -.157, 1.6150), (.0150, .0150, .0140), .008)); V.par(lambda l: B((l * .0100, -.1690, 1.5995), (.0062, .0090, .0060), .004, True))      # nariz redondo e largo
    # sulco do lábio, lábios, sulco que desce do nariz
    B((0, -.120, 1.585), (.052, .042, .034), .022); T([(-bl * 1.02, -.1275, bz + .0010 + cn), (-bl * .42, -.1530, bz + .0062), (0, -.1565, bz + .0045), (bl * .42, -.1530, bz + .0062), (bl * 1.02, -.1275, bz + .0010 + cn)], [.0035, .0066 * lb, .0060 * lb, .0066 * lb, .0035], .006); T([(-bl * .96, -.1265, bz - .0030 + cn), (-bl * .45, -.1480, bz - .0075), (0, -.1520, bz - .0088), (bl * .45, -.1480, bz - .0075), (bl * .96, -.1265, bz - .0030 + cn)], [.0035, .0076 * lb, .0086 * lb, .0076 * lb, .0035], .006); T([(0, -.166, 1.600), (0, -.162, 1.586)], [.0040, .0034], .006, 8, True); T([(-.020, -.142, 1.5475), (0, -.146, 1.5470), (.020, -.142, 1.5475)], [.004, .006, .004], .012, 8, True)
    if not g('fofa', 0): V.par(lambda l: T([(l * .0290, -.148, 1.612), (l * .0430, -.133, 1.592), (l * .0500, -.112, 1.566)], [.0010, .0014 + .0012 * ru, .0008], .013, 10, True))
    # a boca: a fenda e a cavidade
    X, Y, Z = V.grade(); curva_ = .0022 * (X / bl) ** 2 * g('sorriso', -.4) * -1 - cn * np.clip(np.abs(X) / bl, 0, 1) ** 2.2; fenda = np.maximum(np.maximum(np.abs(Z - bz + curva_) - .0017, np.abs(X) - bl * g('rasgo', .97)), np.maximum(Y + .100, -.1700 - Y)); V.D = np.maximum(V.D, -fenda).astype(F); B((0, -.106, bz - .004), (bl * .93, .032, .0190), .002, True)
    # pálpebras: a casca em volta do olho, cortada em amêndoa
    for l in LADOS:
        c = np.array((l * O['x'], O['y'], O['z'])); B(c, O['r'] + .0042, .0050); u, w, d = (X - c[0]) * l, Z - c[2], Y - c[1]; la = .0232; q = np.clip(np.abs(u + .0005) / la, 0, 1); alto = .0108 * g('olho', 1.0) * (1 - q ** 2.3) - .0012 * q + .0020 * u / la + g('caido', .0) * -.0030 * np.clip(u / la, 0, 1); bx = -.0078 * g('olho', 1.0) * (1 - q ** 2.6) + .0010 * u / la; corte = np.maximum(np.maximum(w - alto, bx - w), np.maximum(np.abs(u + .0005) - la, d + .0040)); V.D = np.maximum(V.D, -corte).astype(F); V.D = np.maximum(V.D, O['r'] + .0006 - np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2)).astype(F)
        B(c + (-l * .0252, -.0080, -.0016), (.0042, .0050, .0036), .003); T([c + (-l * .020, -.0190, .0135), c + (0, -.0245, .0150), c + (l * .024, -.0135, .0105)], [.0011, .0016, .0011], .0030, 8, True)      # carúncula; dobra da pálpebra de cima
        if ru > .1: T([c + (-l * .021, -.0215, -.0095), c + (0, -.0240, -.0165), c + (l * .022, -.0140, -.0125)], [.0010, .0018 * ru + .0006, .0010], .0040, 8, True); B(c + (0, -.0140, -.0165), (.018, .008, .0060 * ru), .007); [T([c + (l * .029, -.010 + .008 * k, .004 - .0085 * k), c + (l * .038, .000 + .010 * k, .008 - .013 * k), c + (l * .046, .014 + .010 * k, .010 - .017 * k)], [.0005, .0008, .0004], .0050 * ru + .0006, 8, True) for k in (0, 1, 2)]
    if ru > .1:      # testa e entre as sobrancelhas
        for k, z in enumerate((1.7340, 1.7520, 1.7690)): T([(-.062, -.106, z + .001), (-.030, -.122, z + .0035), (0, -.126, z), (.030, -.122, z + .0035), (.062, -.106, z + .001)], [.0004, .0009 * ru, .0008 * ru, .0009 * ru, .0004], .0075 * ru, 10, True)
        if g('vinco', 1): V.par(lambda l: T([(l * .0085, -.142, 1.7000), (l * .0105, -.1385, 1.7150), (l * .0080, -.133, 1.7270)], [.0010, .0018 * ru, .0006], .004, 8, True))
    if g('orelha', 1):
        for l in LADOS: B((l * .120, .030, 1.668), (.012, .021, .034), .008, giro=np.array([[1, 0, l * .25], [0, 1, 0], [-l * .25, 0, 1]])); B((l * .1310, .024, 1.669), (.0065, .0125, .0215), .004, True); T([(l * .124, .010, 1.690), (l * .134, .028, 1.700), (l * .135, .046, 1.682), (l * .126, .040, 1.650)], [.0045, .0050, .0048, .0040], .004); B((l * .124, .018, 1.634), (.0075, .010, .010), .006); B((l * .122, .009, 1.660), (.005, .005, .008), .004)
    V.soma((.0007 * V.ruido(.030, 5, 3) * 1.0 + .0004 * V.ruido(.009, 8, 2)) * g('poro', 1.0)); m = V.malha(); v = m[0]; d2 = lambda p, r: np.exp(-(((v - np.array(p)) / np.array(r)) ** 2).sum(1)); par = lambda x, y, z, r: d2((x, y, z), r) + d2((-x, y, z), r)
    dl = np.abs(v[:, 2] - bz - np.where(v[:, 2] > bz, .0035, -.0060)); lab = np.clip(1.25 - dl / (.0062 * (.6 + .4 * lb)), 0, 1) * np.clip(1.15 - (np.abs(v[:, 0]) / bl) ** 3, 0, 1) * (v[:, 1] < -.118); oco = np.clip((1.06 - np.sqrt((v[:, 0] / bl) ** 2 + ((v[:, 1] + .106) / .034) ** 2 + ((v[:, 2] - bz + .004) / .0205) ** 2)) / .10, 0, 1)
    at = {'viva': np.clip(d2((0, -.182, 1.615), (.022, .03, .020)) * g('nariz_cor', .9) + par(.075, -.09, 1.632, (.030, .04, .026)) * .7 + par(.13, .02, 1.66, (.02, .04, .05)) * .5, 0, 1) * g('corado', .6), 'olheira': np.clip(par(O['x'], -.12, 1.664, (.028, .03, .010)) + par(O['x'] - .018, -.12, 1.672, (.012, .02, .012)) * .6 + par(O['x'], -.12, 1.697, (.030, .03, .007)) * .5, 0, 1), 'labio': np.clip(lab, 0, 1) * g('batom', .75), 'oco': np.clip(oco, 0, 1)}
    return V, (m[0], m[1], {k: x.astype(F) for k, x in at.items()})


def olhos():
    """os dois globos, com a córnea; e as pálpebras que fecham (casca fina escondida atrás da de cima)"""
    O = OLHO; G, P = [], []
    for l in LADOS:
        c = np.array((l * O['x'], O['y'], O['z'])); v, f, a = globo(c, O['r'], 56, 40, (l * -.02, -1, -.01)); k = np.clip(1 - a['comp'] / .56, 0, 1); d = (v - c) / O['r']; G.append((v + d * (.0016 * liso(k * 1.6))[:, None], f, a))
        th, ph = np.meshgrid(np.linspace(math.radians(100), math.radians(3), 18), np.linspace(-1.35, 1.35, 30), indexing='ij'); R = O['r'] + .0017; X = np.stack([np.sin(ph) * R, -np.cos(ph) * np.sin(th) * R, np.cos(ph) * np.cos(th) * R], -1) + c; q = oficina.pano(X[::-1]); P.append((q[0], q[1], {}))
    return G, P


def calota(l, n=20, m=9, ate=100):
    """a frente do olho para a versão leve: anéis a partir da pupila, uma ilha só na textura"""
    O = OLHO; c = np.array((l * O['x'], O['y'], O['z'])); R = O['r'] + .0004; v = [c + (0, -R - .0010, 0)]; f = []
    for i in range(1, m + 1): t = math.radians(ate) * i / m; v += [c + np.array((math.sin(a) * math.sin(t), -math.cos(t), math.cos(a) * math.sin(t))) * (R + .0010 * max(0, 1 - i / 3)) for a in np.arange(n) * 2 * PI / n]
    for j in range(n): f.append((0, 1 + (j + 1) % n, 1 + j)); [f.extend([(1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i + 1) * n + j), (1 + i * n + (j + 1) % n, 1 + (i + 1) * n + (j + 1) % n, 1 + (i + 1) * n + j)]) for i in range(m - 1)]
    v, f = np.array(v, F), np.array(f); q = v[f]; no = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); ru = (no * (q.mean(1) - c)).sum(1) < 0; f[ru] = f[ru][:, ::-1]; return v, f, {}
def dentes():
    """arcada de cima (fica) e de baixo (vai com o queixo), e a língua"""
    bz = BOCA['z']; L = {1: [], -1: []}
    for s in (1, -1):
        for k in range(-5, 6):
            a = k * .205; r = .0275; c = (math.sin(a) * r, -.1165 - math.cos(a) * .0225 + .012, bz + s * .0085 - .0015); h = (.0070 if abs(k) < 2 else .0062) * (1.0 if s > 0 else .85); w = .0033 if s > 0 or abs(k) > 1 else .0028; v, f, _ = globo((0, 0, 0), (w, .0026, h), 12, 9); g = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]); L[s].append((v @ g.T + c, f, {}))
    v, f, a = globo((0, -.104, bz - .0145), (.0185, .026, .0065), 24, 16); return une(L[1]), une(L[-1]), (v, f, {})


def sobrancelhas(V, f={}):
    """tufos que saem do sobrolho. brabo > 0 baixa o lado de dentro; cheia = tamanho"""
    br, ch = f.get('brabo', 0.0), f.get('cheia', 1.0); L = []; rs = np.random.RandomState(4)
    for l in LADOS:
        for k in range(30):
            t = (k % 15) / 14; j = k // 15; x = .0125 + .070 * t; z = 1.7055 + .0105 * math.sin(min(1, t * 1.25) * PI * .62) - .013 * max(0, t - .62) - .0075 * br * (1 - t) ** 1.5 + (j - .5) * .0055; a = math.degrees(math.atan2(x * l, .125)); p = V.pele(a, z, (0, .0), .22); n = V.normal(p); q = np.array((l * (.55 + .55 * t), 0, f.get('sobe', .62) - 1.05 * t + rs.uniform(-.12, .12))); q -= n * (q @ n); q /= np.linalg.norm(q); c = (.0195 + .009 * math.sin(t * PI)) * ch * rs.uniform(.85, 1.15)
            na = lambda w, o: (lambda b: b + V.normal(b) * o)(V.pele(math.degrees(math.atan2(w[0], -w[1])), w[2], (0, .0), .22)); L.append(mecha([p - n * .0022, na(p + q * c * .45, .0042 * ch), na(p + q * c, .0014 * ch)], .0040 * ch, .0026 * ch, n, 100 + k + 50 * l, 14, 10, 3, .22, .7, .4))
    return une(L)


def cilios(f={}, grosso=.00115):
    """a linha dos cílios na beirada da pálpebra de cima, com a puxada no canto de fora"""
    O = OLHO; L = []; al = f.get('olho', 1.0)
    for l in LADOS:
        c = np.array((l * O['x'], O['y'], O['z'])); R = O['r'] + .0050; u = np.linspace(-.0215, .0245, 15); q = np.clip(np.abs(u + .0005) / .0232, 0, 1); w = .0108 * al * (1 - q ** 2.3) - .0012 * q + .0020 * u / .0232 + .0006; w = np.where(u > .0200, w + .0016, w); P = np.stack([c[0] + l * u, c[1] - np.sqrt(np.maximum(R * R - u * u - w * w, 1e-6)) - .0004, c[2] + w], -1); L.append(cano([tuple(p) for p in P], [grosso * .5, grosso, grosso * 1.25, grosso * 1.1, grosso * .35], 7, 3))
    return une(L)
def raio(V, C, d, r1=.34, n=260):
    """onde a linha que sai de C na direção d deixa a forma (a última saída)"""
    d = np.asarray(d, float); d = d / np.linalg.norm(d); t = np.linspace(.02, r1, n); s = V.ler(np.asarray(C) + d * t[:, None]); k = np.where((s[:-1] < 0) & (s[1:] >= 0))[0]; k = k[-1] if len(k) else 0; f = s[k] / (s[k] - s[k + 1] + 1e-12); return np.asarray(C) + d * (t[k] + (t[k + 1] - t[k]) * f)
