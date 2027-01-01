# Cartomante Zaíra, esculpida: a mesma do jogo (cabelo preto comprido, tiara de ouro com a pedra violeta, argolas, colar de contas, vestido violeta, sobressaia vermelha de pontas com moedas e o orbe na mão).
# python3 zaira.py --saida=x.png [--pose=busto --lado= --cy= --vista=] [--so=rosto,cabelo]
import pickle, zlib
from cara import *
from damas import *
import coisas, ossos
CACHE = '/tmp/oficina/zaira'; os.makedirs(CACHE, exist_ok=True)
FICHA = dict(rugas=.0, adunco=.0, magro=.0, corado=1.1, caido=-.45, olho=1.28, nariz=.62, arrebita=1.0, tempora=1.0, poro=.35, rasgo=.93, queixo=.84, boca=1.04, labio=1.22, batom=2.1, nariz_cor=.15, bochecha=.45, fofa=1.0, canto=.0100, sorriso=.9, sobrolho=.10, maxilar=.80, pescoco=.70)


def monta_rosto():
    V, m = cabeca(FICHA); G, P = olhos(); di, bx, li = dentes(); return {'pele': m, 'olhoE': G[0], 'olhoD': G[1], 'palpE': P[0], 'palpD': P[1], 'dente': di, 'dente2': bx, 'lingua': li, 'sobr': arco(V), 'cilio': cilios(FICHA, .0024)}
def arco(V):
    """sobrancelha desenhada, em arco: dois fios grossos que correm do meio para fora"""
    L = []
    for l in LADOS:
        for j in range(2):
            P = []
            for t in np.linspace(0, 1, 9): x = .0135 + (.071 - .010 * j) * t; z = 1.7090 + .0095 * math.sin(min(1, t / .66) * PI / 2) - .0150 * max(0, (t - .66) / .34) ** 1.5 - .0024 * j * (1 - t); p = V.pele(math.degrees(math.atan2(x * l, .125)), z, (0, .0), .22); P.append(p + V.normal(p) * .0012)
            L.append(mecha(P, .0046 - .0008 * j, .0024, V.normal(P[4]), 60 + j + 9 * l, 30, 12, 4, .22, .8, .15))
    return une(L)
def touca():
    """a forma do cabelo na cabeça; S = sem a abertura do rosto (por onde as mechas correm)"""
    V = Barro((-.20, -.20, 1.48), (.20, .24, 1.93), .0032); V.bola((0, .026, 1.742), (.134, .160, .134), .01); V.par(lambda l: V.bola((l * .100, .022, 1.680), (.046, .084, .085), .05)); V.bola((0, .110, 1.640), (.095, .070, .095), .05); V.par(lambda l: V.tubo([(l * .110, .034, 1.67), (l * .113, .062, 1.60), (l * .110, .092, 1.545)], [.040, .034, .018], .04)); R = Barro(V.lo, V.lo + (V.n - 1) * V.h, .0032); R.D = np.full(V.n, 9.0, F); R.bola((0, -.170, 1.640), (.1035, .152, .152), .01); R.bola((0, -.150, 1.50), (.094, .150, .110), .03); S = Barro(V.lo, V.lo + (V.n - 1) * V.h, .0032); S.D = V.D.copy(); V.D = np.maximum(np.maximum(V.D, -R.D), 1.470 - V.grade()[2]).astype(F); return V, S
def monta_cabelo():
    V, S = touca(); v, f, _ = V.malha(); liso_ = lambda v: {'fio': np.full(len(v), .25, F), 'comp': np.full(len(v), .5, F), 'tom': np.full(len(v), .25, F)}; L = [(v, f, liso_(v))]; C = []; rs = np.random.RandomState(7)
    for l in LADOS:      # da risca para os lados, por cima da orelha, e daí para as costas
        for k in range(24):
            t = k / 23; e0 = 31 + 92 * t; d = [(l * (3 if e0 < 90 else 177), e0 if e0 < 90 else 180 - e0), (l * (34 + 40 * t), 21 + 52 * t), (l * (58 + 62 * t), -4 + 54 * t), (l * (82 + 72 * t), -24 + 34 * t)]; p, n = linha(S, d, .0026 + .0018 * (k % 2), 22); a = math.radians(98 + 80 * t); w = lambda r, z, y: np.array((l * math.sin(a) * r * 1.02, max(-math.cos(a) * r, y), z))
            z1 = 1.115 + .030 * abs(math.sin(k * 2.1)); q = [w(.150, 1.545, .050), w(.176, 1.425, .128), w(.192, 1.290, .150), w(.176, z1, .148)]; q = [q_ + rs.uniform(-.004, .004, 3) for q_ in q]; L.append(mecha(p + q[:1], .0135 * rs.uniform(.9, 1.1), .0066, n, 20 * k + (l > 0), 34, 12, 5, .26, .55, .12)) if False else None; C.append(mecha(p[::3] + q, .0165 * rs.uniform(.9, 1.15), .0078, n, 20 * k + (l > 0), 46, 12, 5, .26, .50, .45))
    for k in range(13):      # a nuca
        az = 148 + 64 * k / 12; d = [(az, 86), (az, 62), (az, 34), (az, 6), (az, -22)]; p, n = linha(S, d, .0030 + .0018 * (k % 2), 20); a = math.radians(az); w = lambda r, z, y: np.array((math.sin(a) * r, y, z)); C.append(mecha(p[::3] + [w(.150, 1.53, .165) + rs.uniform(-.004, .004, 3), w(.185, 1.38, .182) + rs.uniform(-.004, .004, 3)], .0175 * rs.uniform(.9, 1.1), .0070, n, 300 + k, 40, 12, 5, .26, .5, .35))
    M = Barro((-.21, .02, 1.14), (.21, .24, 1.62), .0045); M.tubo([(0, .090, 1.60), (0, .140, 1.45), (0, .165, 1.30), (0, .160, 1.17)], [.050, .030, .026, .012], .01); X, Y, Z = M.grade(); M.D = np.full(M.n, 9., F); [M.tubo([(x, .085, 1.60), (x * 1.15, .145 - abs(x) * .18, 1.44), (x * 1.25, .165 - abs(x) * .20, 1.30), (x * 1.1, .160 - abs(x) * .20, 1.18)], [.036, .026, .024, .010], .025) for x in (-.12, -.08, -.04, 0, .04, .08, .12)]; v, f, _ = M.malha(); C.append((v, f, liso_(v))); return {'cabelo': une(L), 'cabelao': une(C)}
def monta_enfeites():
    V, S = touca(); az = np.linspace(-112, 112, 41); D = []
    for a in az: e = 33 - 9 * (abs(a) / 112) ** 1.3 + 2.0 * math.exp(-(a / 14) ** 2); d = np.array((math.sin(math.radians(a)) * math.cos(math.radians(e)), -math.cos(math.radians(a)) * math.cos(math.radians(e)), math.sin(math.radians(e)))); p = raio(S, CAB_, d, .36, 240); D.append(p + S.normal(p) * .0085)
    oc = lambda c, w, h, e: (np.array([(c[0] + w, c[1], c[2]), (c[0] - w, c[1], c[2]), (c[0], c[1], c[2] + h), (c[0], c[1], c[2] - h), (c[0], c[1] - e, c[2]), (c[0], c[1] + e, c[2])], F), np.array([(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)])[:, ::-1], {})
    m = D[20]; lo = [D[20 - 5], D[20 + 5]]; G = Barro(m - (.03, .03, .05), m + (.03, .03, .06), .0014); g = oc(m + (0, -.008, .020), .0190, .0330, .0130); ti = [cano([tuple(p) for p in D], [.0024, .0052, .0056, .0052, .0024], 9, 2)] + [oc(p + (0, -.004, .012), .0092, .0190, .0072) for p in lo] + [cano([tuple(m + (-.024, -.004, .006)), tuple(m + (0, -.009, -.016)), tuple(m + (.024, -.004, .006))], [.0026, .0038, .0026], 8, 6)]
    U = Barro((-.34, -.27, 1.00), (.34, .24, 1.50), .005); X, Y, Z = U.grade(); T_, _ = corpete(.7); U.D = T_.ler(np.stack([X, Y, Z], -1).reshape(-1, 3)).reshape(U.n).astype(F); U.D[Z > 1.45] = .05; U.cone((0, .006, 1.40), (0, .010, 1.49), .070, .060, .01); ou, vi = [], []
    for i in range(13): u = (i - 6) / 6; c = np.array((u * .118, 0, 1.385 - (1 - u * u) * .078)); k = raio(U, (c[0] * .5, .02, c[2] - .0), (c[0] * .5, -.20, 0), .30); (ou if i % 2 else vi).append(globo((c[0], k[1] - .026, c[2]), .0125, 18, 13)[:2] + ({},))
    volta = []      # o cordão das contas sobe pelos ombros e some atrás do pescoço, embaixo do cabelo
    for i in range(-22, 23): u = i / 11; s_ = math.copysign(1, u); c = (u * .118, 1.385 - (1 - u * u) * .078) if abs(u) <= 1 else (s_ * (.118 - .034 * (abs(u) - 1)), 1.385 + .085 * (abs(u) - 1)); y0 = .02 if abs(u) <= 1 else .02 + .05 * (abs(u) - 1); k = raio(U, (c[0] * .5, y0, c[1]), (c[0] * .5, -.20 if abs(u) <= 1 else -.20 + .16 * (abs(u) - 1), 0), .30); volta.append((c[0], k[1] - (.026 if abs(u) <= 1 else .026 - .046 * (abs(u) - 1)), c[1] + (.006 if abs(u) > 1 else 0)))
    return {'tiara': une(ti), 'gema': g, 'brinco': une([argola(l, .034, .0040, 1.590, -.004) for l in LADOS]), 'colar': une(ou), 'contas': une(vi), 'cordao': cano(volta, [.0024, .0024], 7, 2)}
def monta_vestido():
    V, m = corpete(.75); L = {'camisa': m}; U = Barro((-.34, -.27, 1.00), (.34, .24, 1.50), .005); X, Y, Z = U.grade(); U.D = V.ler(np.stack([X, Y, Z], -1).reshape(-1, 3)).reshape(U.n).astype(F); U.D[(Z > 1.45)] = .05; U.par(lambda l: U.tubo([OMBRO * (l, 1, 1) + (-l * .03, 0, .026), OMBRO * (l, 1, 1) + (l * .014, 0, -.045), COTOV * (l, 1, 1) + (0, 0, .03)], [.060, .074, .062], .02)); U.cone((0, .006, 1.40), (0, .010, 1.49), .070, .060, .01); L['xale'] = xale(U, None, 66, -12, 24, 24, 13, .012, sem=5, ruga=.011)
    for l, n in ((1, 'E'), (-1, 'D')): L['manga' + n], L['boca' + n] = manga_larga(l, .102, .064, 3 + l); L['nu' + n] = antebraco(l); L['mao' + n] = mao_nua(l, 'solta', .90)
    t = np.linspace(0, 2 * PI, 33); L['gola'] = cano([(math.sin(a) * .080, -math.cos(a) * .074 + .004, 1.440 - .008 * math.cos(a)) for a in t], [.0085, .0085], 10, 2); return L
def moedas(a=14, b=9):
    P2 = saia(1.000, .440, (.170, .133), (.312, .276), n=70, m=241, so_P=True, dobras=.036, sem=4, larg=11, bico=.115, bicos=10); mo = []
    for z, n, f in ((.905, 16, 0), (.868, 16, .5)):
        i = np.argmin(np.abs(P2[:, 0, 2] - z))
        for q in range(n): j = int((q + f) / n * 240) % 240; p = P2[i, j]; d = np.array((p[0], p[1], 0)); d /= np.linalg.norm(d); mo.append(globo(p + d * .0095, (.0135, .0135, .0135), a, b, tuple(d))[:2] + ({},)); v = mo[-1][0]; c = p + d * .0095; h = (v - c) @ d; mo[-1] = ((v - np.outer(h, d) * .68).astype(F), mo[-1][1], {})
    return une(mo)
def monta_saias():
    k = dict(dobras=.046, sem=4, larg=11); a = (.995, .050, (.158, .121), (.360, .325)); s = saia(*a, n=80, m=240, **k); P = saia(*a, n=80, m=240, so_P=True, **k); b = [tuple(q) for q in P[-1][::4]]; b.append(b[0]); k2 = dict(dobras=.036, sem=4, larg=11, bico=.115, bicos=10); a2 = (1.000, .440, (.170, .133), (.312, .276)); P2 = saia(*a2, n=70, m=241, so_P=True, **k2); b2 = [tuple(q) for q in P2[-1][::3]]; b2.append(b2[0])
    return {'saia': s, 'debrum': cano(b, [.0085, .0085], 8, 2), 'sobre': saia(*a2, n=70, m=240, **k2), 'fio_sobre': cano(b2, [.0062, .0062], 8, 2), 'moedas': moedas(), 'cinto': cinto(.988, .050, .019, .012)}
def monta_sapatos(): return {k + n: q for l, n in ((1, 'E'), (-1, 'D')) for k, q in zip(('bota', 'sola'), botas(l, .17))}
def orbe(m=48, n=34): return globo((0, 0, .088), .080, m, n, (0, 0, 1))[:2] + ({},), torno([(0, -.004), (.040, -.004), (.056, .001), (.054, .008), (.044, .016), (.041, .022), (.050, .030), (.046, .033), (.030, .020)], m, n=1 if m < 30 else 3)
def monta_orbe(): a, b = orbe(); return {'solta_orbe': coisas.leva(a), 'solta_ouro': coisas.leva(b)}
GRUPOS = [monta_rosto, monta_cabelo, monta_enfeites, monta_vestido, monta_saias, monta_sapatos, monta_orbe]
def partes(so=None):
    """as malhas de cada grupo, guardadas em disco: só refaz o grupo cujo código mudou"""
    import inspect; R = {}; aq = os.path.dirname(os.path.abspath(__file__)); le = lambda *a: ''.join(open(os.path.join(aq, q)).read() for q in a); fontes = dict(rosto=('cara.py',), cabelo=('cara.py', 'damas.py'), enfeites=('damas.py',), vestido=('damas.py',), saias=(), sapatos=(), orbe=())
    for g in GRUPOS:
        n = g.__name__[6:]
        if so and n not in so: continue
        q = f'{CACHE}/{n}-{zlib.crc32((le("barro.py", *fontes[n]) + inspect.getsource(g) + (repr(FICHA) + inspect.getsource(arco) if n == "rosto" else "") + (inspect.getsource(touca) if n in ("cabelo", "enfeites") else "") + (inspect.getsource(orbe) if n == "orbe" else "") + (inspect.getsource(saia) + inspect.getsource(moedas) if n == "saias" else "")).encode()):08x}.pkl'
        if not os.path.exists(q): m = g(); pickle.dump({k: (np.asarray(x[0], F), np.asarray(x[1]), x[2] if len(x) > 2 else {}) for k, x in m.items()}, open(q + str(os.getpid()), 'wb')); os.replace(q + str(os.getpid()), q)
        R.update(pickle.load(open(q, 'rb')))
    return R


def m_orbe(f):
    """o orbe: névoa violeta que gira lá dentro, clara no meio"""
    m = Material('orbe'); n = m.barulho(9, 6, .7, 1.6); c = m.mistura(m.faixa(n, .38, .66), cor('#4a1a96'), cor('#b06af0')); c = m.mistura(m.faixa(n, .58, .74, 0, .8), c, cor('#f0d4ff')); return m.liga(m.no('BsdfPrincipled', {'Base Color': c, 'Roughness': .10, 'Emission Color': c, 'Emission Strength': f, 'Coat Weight': 1.0, 'Coat Roughness': .03}).outputs[0])
def materiais(busto=False):
    pele = m_pele('#a8683e', viva='#b8402c', funda='#5e3020', labio='#a01030'); pelo = m_pelo('#08060c', '#241a26', '#54445c', nome='cabelo'); ro = m_pano('#260e5a', '#4a229c', '#8058d0', trama=420, nome='vestido'); xa = m_pano('#140a3c', '#2c1a70', '#5a42a8', trama=300, nome='xale', borda=('#7a5cc4', 'borda', '#a88ae8')); ve = m_pano('#6a0c28', '#b02048', '#e86078', trama=420, nome='sobre'); ou = m_aco('#4a2e0c', '#b8842c', '#ffe49a', nome='ouro') if busto else m_aco('#40260a', '#a87420', '#eec468', nome='ouro'); dente = m_osso(); gm = m_luz('#b860ff', .5 if busto else .9, '#7a24d0', 'gema')
    M = dict(pele=pele, dente=dente, dente2=dente, lingua=m_pele('#a05058', nome='lingua'), sobr=m_pelo('#060408', '#1c141c', '#3a2c38', nome='sobr'), cilio=m_couro('#060308', '#0c0610', '#1a1020', 'cilio'), cabelo=pelo, cabelao=pelo, tiara=ou, gema=gm, brinco=ou, colar=ou, cordao=ou, contas=m_luz('#c080ff', .22 if busto else .45, '#8a48d0', 'contas'), camisa=ro, xale=xa, gola=ou, saia=ro, debrum=ou, sobre=ve, fio_sobre=ou, moedas=ou, cinto=ou, solta_orbe=m_orbe(.55 if busto else 1.0), solta_ouro=ou); ol = m_olho(('#1a0a3c', '#6a3cc0', '#b48af0'), '#ddd2cc')
    for n in 'ED': M.update({'olho' + n: ol, 'palp' + n: pele, 'manga' + n: ro, 'boca' + n: ou, 'nu' + n: pele, 'mao' + n: pele, 'bota' + n: m_couro('#1c100c', '#4a3020', '#8a6448', 'bota'), 'sola' + n: m_couro('#120c0a', '#2a1c14', '#5a4434', 'sola')})
    return M


# ---- para o exporta.py
def _bolinhas(k, n, a=8, b=5): v = partes()[k][0].reshape(n, -1, 3); return une([globo(q.mean(0), (q.max(0) - q.min(0)) / 2, a, b)[:2] + ({},) for q in v])
COTA = dict(pele=2900, dente=130, dente2=130, lingua=40, sobr=240, cilio=120, cabelo=420, cabelao=2300, tiara=300, gema=8, brinco=170, colar=100, contas=100, cordao=130, camisa=560, xale=760, gola=110, saia=1300, debrum=420, sobre=900, fio_sobre=420, moedas=400, cinto=260, solta_orbe=100, solta_ouro=90)
for _n in 'ED': COTA.update({'olho' + _n: 170, 'palp' + _n: 60, 'manga' + _n: 620, 'boca' + _n: 220, 'nu' + _n: 90, 'mao' + _n: 620, 'bota' + _n: 130, 'sola' + _n: 40})
PRONTA = {'olho' + n: (lambda l=l: calota(l)) for l, n in ((1, 'E'), (-1, 'D'))}; PRONTA.update(colar=lambda: _bolinhas('colar', 6), contas=lambda: _bolinhas('contas', 7), moedas=lambda: moedas(8, 4), solta_orbe=lambda: coisas.leva(orbe(20, 13)[0]), solta_ouro=lambda: coisas.leva(orbe(20, 13)[1]), gema=lambda: partes()['gema']); EXTRA = {}; JUNTA = dict(dente=.0016, dente2=.0016, cabelo=.0036, cabelao=.0050, sobr=.0020); CORTA = dict(pele=lambda c: c.z < 1.41 or (c.z > 1.84) or (c.y > .10 and c.z > 1.56))
LIVRE = ('pele', 'dente', 'dente2', 'lingua', 'olhoE', 'olhoD', 'palpE', 'palpD', 'maoE', 'maoD', 'mangaE', 'mangaD', 'nuE', 'nuD', 'solta_orbe', 'gema'); DETALHE = dict(pele=2.9, sobr=2.0, cilio=1.4, olhoE=9, olhoD=9, cabelo=1.0, cabelao=.9, tiara=1.5, gema=2, colar=1.5, contas=1.5, xale=1.1, sobre=.9, saia=.7, botaE=.4, botaD=.4, solaE=.3, solaD=.3, solta_orbe=1.4)
GRUPO = {k: 'par_' + k[:-1] for k in COTA if k[-1] in 'ED'}; GRUPO.update(dente='boca', dente2='boca', lingua='boca', brinco='fios', gola='fios', debrum='fios', fio_sobre='fios', tiara='fios', colar='fios', contas='fios', cordao='fios', bocaE='fios', bocaD='fios'); RAIO = dict(cinto=.010, moedas=.006, pele=.006, boca=.004, par_olho=.003, par_palp=.003, sobr=.004, cilio=.002, cabelo=.007, cabelao=.009, fios=.004, gema=.002, camisa=.010, xale=.010, saia=.012, sobre=.012, solta_orbe=.004, solta_ouro=.005)
PALP = -1.30
def pose(fala=0.0, pisca=0.0, **k):
    s = dict(D=(-.29, 1.12, .29), rD=(-1.45, 0, 1.45), solto=dict(p=(-.275, 1.165, .335), r=(0, 0, 0)), E=(.33, 1.08, .24), rE=(-1.42, 0, -.55), queixo=(.165 * fala, 0, 0), palpD=(PALP * (1 - pisca), 0, 0), palpE=(PALP * (1 - pisca), 0, 0)); s.update(k); return s
BUSTO = dict(apelido='cartomante-zaira', x=-.01, z=1.44, alt=1.14, cima=2, lado=-5, some=.16, pose=dict(E=(.27, 1.18, .30), cabeca=(-.01, -.06, -.02)), fora=(), f_mundo=1.15, exp=.18,
    luzes=[('AREA', (-.9, -1.6, 2.5), 28, '#ffe6c8', .7), ('AREA', (1.1, .9, 2.0), 46, '#b87aff', .5), ('AREA', (-1.2, .9, 1.9), 34, '#ff9a8a', .5), ('AREA', (1.0, -1.7, 1.5), 10, '#e0c8ff', 1.2), ('POINT', (-.27, -.52, 1.28), 1.6, '#b070ff', .06)], boca=(.375, .3375, .65, .5125), olhos=(.325, .2375, .70, .35))


if __name__ == '__main__':
    limpa(); so = arg('so'); P = partes(so.split(',') if so else None); M = materiais(arg('pose') == 'busto'); K = ossos.matrizes(pose(float(arg('fala', '0')), float(arg('pisca', '0')), **(BUSTO['pose'] if arg('pose') == 'busto' else {}))) if arg('pose') != '0' else None; fora = (arg('fora') or '').split(',')
    for k, m in P.items():
        if k not in fora and (K is not None or not k.startswith('palp')): objeto(k, (ossos.posa(k, m[0], K), m[1], m[2]) if K is not None else m, M[k])
    print(sum(len(m[1]) for m in P.values()), 'faces'); c = (float(arg('cx', '0')), 0, float(arg('cy', '1.0'))); v = float(arg('vista', '2.25')); e = float(arg('luz', '1')) * (v / .5) ** 1.1
    luz('AREA', (-1.1, -1.9, c[2] + 1.2), c, 24 * e, '#ffe6c8', .9); luz('AREA', (1.3, 1.2, c[2] + .7), c, 34 * e, '#b87aff', .7); luz('AREA', (-1.4, 1.2, c[2] + .3), c, 24 * e, '#ffb0a0', .7); luz('AREA', (1.5, -1.9, c[2]), c, 10 * e, '#e0c8ff', 1.6); w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = cor('#5a5468'); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    oficina.fotografa(arg('saida'), int(arg('w', '460')), int(arg('h', '820')), c, v, int(arg('am', '16')), float(arg('lado', '0')), float(arg('cima', '3')), 0.0, 'AgX')
