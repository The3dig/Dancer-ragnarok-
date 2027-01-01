# O que os NPCs carregam. Origem (0, -.3, 1.2) = onde a mão segura; a peça sobe em z (a mesma origem dos ossos 'solto' e 'solto2' do jogo).
from roupa import *
O_ = np.array((0, -.3, 1.2))
def leva(m, p=(0, 0, 0)): return np.asarray(m[0]) + O_ + np.array(p), m[1], m[2] if len(m) > 2 else {}
def dentro(C, x, z):
    """quais pontos (x, z) caem dentro do contorno fechado C"""
    d = np.zeros(x.shape, bool); n = len(C)
    for i in range(n): (ax, az), (bx, bz) = C[i], C[(i + 1) % n]; d ^= ((az > z) != (bz > z)) & (x < (bx - ax) * (z - az) / (bz - az + 1e-15) + ax)
    return d
def lamina(contorno, grossa=.013, fio=.030, passo=.0016, eixo=1, furo=None):
    """lâmina de contorno livre em (x, z): grossa no meio e afiada na beirada. 'grava' = o gume polido"""
    C = np.array(contorno, float); lo, hi = C.min(0) - .02, C.max(0) + .02; V = Barro((lo[0], -grossa * 1.6, lo[1]), (hi[0], grossa * 1.6, hi[1]), passo); x, z = np.meshgrid(V.eixos[0], V.eixos[2], indexing='ij'); d = np.full(x.shape, 9.0); n = len(C)
    for i in range(n): a, b = C[i], C[(i + 1) % n]; e = b - a; t = np.clip(((x - a[0]) * e[0] + (z - a[1]) * e[1]) / (e @ e + 1e-12), 0, 1); d = np.minimum(d, np.hypot(x - a[0] - e[0] * t, z - a[1] - e[1] * t))
    d = np.where(dentro(C, x, z), d, -d); e = grossa * np.clip(d / fio, 0, 1) ** .9 * .5; V.D = np.maximum(np.abs(V.grade()[1]) - (e[:, None, :] + .0004), -d[:, None, :] * .9).astype(F)
    if furo: X, Y, Z = V.grade(); [setattr(V, 'D', np.maximum(V.D, r - np.hypot(X - a, Z - b)).astype(F)) for a, b, r in furo]
    m = V.malha(); at = ndimage.map_coordinates(d, ((m[0][:, [0, 2]] - V.lo[[0, 2]]) / V.h).T, order=1, mode='nearest'); return m[0], m[1], {'grava': (at < fio * .42).astype(F), 'comp': np.clip(1 - at / fio, 0, 1).astype(F)}


def alabarda():
    """haste, ferro (machado, gancho e ponta), talas com cravos e o couro onde a mão pega. Devolve {parte: malha}"""
    H = Barro((-.03, -.03, -1.20), (.03, .03, .88), .0035); H.cone((0, 0, -1.17), (0, 0, .86), .0170, .0165, 0); X, Y, Z = H.grade(); H.soma(.0012 * np.sin(np.arctan2(Y, X) * 6 + Z * 9 + 3 * H.ruido(.09, 2, 2)) + .0010 * H.ruido(.02, 3, 2)); mad = H.malha()
    b = lambda P, n=8: [tuple(q) for q in curva([(x, 0, z) for x, z in P], n)[:, [0, 2]]]; mach = b([(.010, .745), (.050, .770), (.100, .752), (.150, .690)], 8) + b([(.150, .690), (.186, .770), (.196, .860), (.186, .950), (.150, 1.030)], 10) + b([(.150, 1.030), (.100, .966), (.050, .945), (.010, .972)], 8); ganc = b([(-.008, .930), (-.050, .918), (-.105, .900), (-.158, .838)], 8) + b([(-.158, .838), (-.100, .846), (-.050, .822), (-.008, .800)], 8); pont = b([(-.020, .965), (-.030, 1.010), (-.020, 1.120), (0, 1.300)], 8) + b([(0, 1.300), (.020, 1.120), (.030, 1.010), (.020, .965)], 8)
    A = [lamina(mach, .016, .042, furo=[(.072, .858, .013)]), lamina(ganc, .014, .020), lamina(pont, .018, .020)]; so = Barro((-.05, -.05, .70), (.05, .05, 1.02), .0024); so.cone((0, 0, .735), (0, 0, .985), .0245, .0215, .002); [so.caixa((0, 0, z), (.0275, .0275, .011), .004, .003) for z in (.752, .868, .975)]; X, Y, Z = so.grade(); so.soma(.0006 * so.ruido(.02, 3, 2))
    ta = [chapa(np.stack([np.full((20, 8), 0.) + np.linspace(-.011, .011, 8)[None], np.full((20, 8), s * .0185), np.linspace(.74, .46, 20)[:, None] * np.ones((1, 8))], -1), .004, .003) for s in LADOS]; cr = [globo((0, s * .0225, z), (.0052, .0036, .0052), 10, 7)[:2] + ({},) for s in LADOS for z in (.70, .62, .54, .48)] + [globo((x, s * .029, z), (.0065, .0042, .0065), 10, 7)[:2] + ({},) for s in LADOS for x, z in ((0, .752), (0, .868), (0, .975))]
    a = np.linspace(0, 2 * PI * 15, 420); z = np.linspace(-.17, .17, 420); fita = cano(list(zip(np.cos(a) * .0195, np.sin(a) * .0195, z)), [.0062, .0062], 7, 1); pe = torno([(0, -1.185), (.012, -1.185), (.022, -1.150), (.0225, -1.080), (.019, -1.072)], 20, n=1)
    return {'madeira': leva(mad), 'ferro': leva(une(A + [so.malha()] + ta + [pe])), 'cravo': leva(une(cr)), 'couro': leva(fita)}


def lampiao(z=-.30, det=1.0):
    """lampião de latão com argola, seis colunas e a luz dentro. A argola fica em z = 0 (a mão). det < 1 = a versão leve, com poucas faces"""
    lv = det < 1; M, c_ = (16, 5) if lv else (48, 8); L = [torno([(.0, z), (.066, z), (.068, z + .020), (.050, z + .034), (0, z + .034)] if lv else [(.0, z), (.060, z), (.068, z + .008), (.068, z + .020), (.056, z + .028), (.050, z + .034), (0, z + .034)], M), torno([(0, z + .158), (.052, z + .158), (.070, z + .176), (.040, z + .212), (.014, z + .240), (0, z + .243)] if lv else [(0, z + .158), (.052, z + .158), (.066, z + .166), (.070, z + .178), (.060, z + .186), (.040, z + .212), (.018, z + .232), (.014, z + .242), (0, z + .243)], M)]; r = .054
    for k in range(6):
        a = k * PI / 3 + .52; L.append(cano([(math.cos(a) * r, math.sin(a) * r, z + .026), (math.cos(a) * (r + .004), math.sin(a) * (r + .004), z + .095), (math.cos(a) * r, math.sin(a) * r, z + .166)], [.0042, .0034, .0042], 4 if lv else 8, 1 if lv else 6))
        if not lv: L.append(globo((math.cos(a) * .066, math.sin(a) * .066, z + .014), .0055, 10, 7)[:2] + ({},))
    for q in (.070, .122): b = np.linspace(0, 2 * PI, 13 if lv else 40); L.append(cano(list(zip(np.cos(b) * (r + .003), np.sin(b) * (r + .003), 0 * b + z + q)), [.0026, .0026], 4 if lv else 6, 1))
    b = np.linspace(-.35, PI + .35, 9 if lv else 26); L.append(cano(list(zip(np.cos(b) * .040, 0 * b, np.sin(b) * .034 - .028)), [.0045, .0050, .0045], c_, 1)); L.append(globo((0, 0, z + .246), .009, 7 if lv else 14, 5 if lv else 9)[:2] + ({},)); L += [cano([(s * .040, 0, -.040), (s * .034, 0, z + .222)], [.0036, .0036], 4 if lv else 7, 1 if lv else 4) for s in LADOS]
    vi = torno([(.047, z + .034), (.050, z + .095), (.047, z + .158)], 12 if lv else 30, n=1); R = {'latao': leva(une(L)), 'vidro': leva(vi)}
    if lv: return R
    V = Barro((-.055, -.055, z + .02), (.055, .055, z + .17), .0024); V.cone((0, 0, z + .060), (0, 0, z + .085), .020, .024, .01); V.cone((0, 0, z + .085), (.004, 0, z + .142), .022, .003, .012); X, Y, Z = V.grade(); V.soma(.002 * np.sin(np.arctan2(Y, X) * 3 + Z * 60)); R['chama'] = leva(V.malha()); return R


def cristal(c=(0, -.170, 1.262), w=.021, h=.040, p=.014):
    """pedra lapidada no peito, com quatro garras de metal"""
    c = np.array(c, float); v = [c + (0, -.002, h), c + (w, -.002, .004), c + (0, -.002, -h), c + (-w, -.002, .004)]; t = [c + (0, -p, h * .42), c + (w * .45, -p, .004), c + (0, -p, -h * .42), c + (-w * .45, -p, .004)]; T_ = []
    for i in range(4): j = (i + 1) % 4; T_ += [[v[i], v[j], t[j]], [v[i], t[j], t[i]]]
    T_ += [[t[0], t[1], t[2]], [t[0], t[2], t[3]]]; X = np.array(T_, F).reshape(-1, 3); f = np.arange(len(X)).reshape(-1, 3); n = np.cross(X[f[:, 1]] - X[f[:, 0]], X[f[:, 2]] - X[f[:, 0]]); f = np.where((n[:, 1] > 0)[:, None], f[:, ::-1], f); aro = cano([tuple(q + (q - c) * .10 + (0, .002, 0)) for q in v + v[:1]], [.0045, .0045], 8, 1); garra = [cano([tuple(q + (q - c) * .16), tuple(q + (0, -.007, 0)), tuple(q * .72 + c * .28 + (0, -p * .6, 0))], [.0042, .0036, .0018], 7, 4) for q in v]; return (X, f, {}), une([aro] + garra)
